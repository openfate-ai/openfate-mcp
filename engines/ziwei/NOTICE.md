# Calculation sources

Palace and star placement use SylarLong's iztro 2.5.8 under the MIT license (https://github.com/SylarLong/iztro). The equation of time uses OpenFate's MIT-licensed true-solar-time 4.0.2 (https://github.com/openfate-ai/true-solar-time). Dependency licenses accompany their respective packages. The public profile uses iztro's Zhongzhou placement algorithm and the published package's default transformation table. The sample birth inputs are synthetic.

The package includes the unchanged JavaScript, locale data and MIT license from iztro 2.5.8 under `vendor/iztro`. OpenFate pins i18next 26.7.2 for translations. Run `python3 scripts/prepare-iztro.py --verify` to compare every included upstream file against the original npm archive.
