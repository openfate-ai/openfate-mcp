import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { setTimeout as pause } from 'node:timers/promises';

const { name, version } = JSON.parse(await readFile(new URL('../package.json', import.meta.url)));
const registry = new URL('https://registry.npmjs.org/');
const metadata = new URL(encodeURIComponent(name) + '/' + version, registry);
const deadline = Date.now() + 15 * 60_000;
let lastError;
while (Date.now() < deadline) {
  try {
    const options = { signal: AbortSignal.timeout(15_000) };
    const response = await fetch(metadata, options);
    if (!response.ok) throw new Error('Metadata HTTP ' + response.status);
    const manifest = await response.json();
    if (manifest.name !== name || manifest.version !== version) throw new Error('Unexpected package metadata');
    const tarball = new URL(manifest.dist.tarball);
    if (tarball.origin !== registry.origin) throw new Error('Unexpected tarball origin');
    const file = await fetch(tarball, { signal: AbortSignal.timeout(15_000) });
    if (!file.ok) throw new Error('Tarball HTTP ' + file.status);
    const hash = createHash('sha512').update(Buffer.from(await file.arrayBuffer())).digest('base64');
    if ('sha512-' + hash !== manifest.dist.integrity) throw new Error('Tarball integrity mismatch');
    console.log(name + '@' + version + ' is downloadable. SHA-512 matches the registry metadata.');
    process.exit(0);
  } catch (error) {
    if (error.message !== lastError) console.log('Waiting for ' + name + '@' + version + ': ' + error.message);
    lastError = error.message;
    await pause(10_000);
  }
}
throw new Error(name + '@' + version + ' did not become downloadable within 15 minutes: ' + lastError);
