"""Restore or verify the SDK runtime files shipped with the npm and desktop distributions."""

import argparse
import hashlib
import io
import json
import tarfile
import urllib.request
from pathlib import Path, PurePosixPath

ROOT = Path(__file__).resolve().parents[1]
ENGINES = (
    ("ziwei", "ziwei-engine", "0.1.2", "e4296a00e6d723ef6951d88cb870665a445946c7f649c5a2a9067776b97cfa5c"),
    ("western", "astrology-engine", "0.1.0", "72cd263c3597ac7c2d0b7594475c58a70b5fe9f2ee7c854dc0e4a9b8469d8efa"),
)


def sdk_files(name, version, digest, archive_dir):
    filename = f"openfate-{name}-{version}.tgz"
    if archive_dir:
        archive = (archive_dir / filename).read_bytes()
    else:
        url = f"https://github.com/openfate-ai/{name}/releases/download/v{version}/{filename}"
        with urllib.request.urlopen(url, timeout=45) as response:
            archive = response.read()
    if hashlib.sha256(archive).hexdigest() != digest:
        raise ValueError(f"Release checksum mismatch for {name}.")
    files = {}
    with tarfile.open(fileobj=io.BytesIO(archive), mode="r:gz") as package:
        for member in package:
            parts = PurePosixPath(member.name).parts
            if not member.isfile() or len(parts) < 2 or parts[0] != "package" or ".." in parts:
                continue
            relative = Path(*parts[1:])
            if parts[1] in {"src", "vendor"} or str(relative) in {"package.json", "LICENSE", "NOTICE.md"}:
                files[relative] = package.extractfile(member).read()
    manifest = json.loads(files[Path("package.json")])
    if manifest["name"] != f"@openfate/{name}" or manifest["version"] != version:
        raise ValueError(f"Unexpected release manifest for {name}.")
    return files, manifest


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--verify", action="store_true", help="Compare the source tree with the signed-off archives.")
    parser.add_argument("--archive-dir", type=Path, help="Use downloaded release archives for offline verification.")
    args = parser.parse_args()
    server_dependencies = json.loads((ROOT / "package.json").read_text())["dependencies"]
    for slug, name, version, digest in ENGINES:
        files, manifest = sdk_files(name, version, digest, args.archive_dir)
        for dependency, expected in manifest["dependencies"].items():
            if server_dependencies.get(dependency) != expected:
                raise ValueError(f"{name} needs {dependency}@{expected}. Check the server package manifest.")
        target = ROOT / "engines" / slug
        if args.verify:
            present = {p.relative_to(target): p.read_bytes() for p in target.rglob("*") if p.is_file()}
            if present != files:
                raise SystemExit(f"The {slug} runtime differs from its release.")
        else:
            for relative, data in files.items():
                destination = target / relative
                destination.parent.mkdir(parents=True, exist_ok=True)
                destination.write_bytes(data)
        print(f"{name}@{version} · {len(files)} runtime, declaration and license files")
