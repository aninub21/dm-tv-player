# Contributing to DM-tv

A useful bug report can be as small as a public video link and the remote buttons that reproduce the problem. [Check existing issues](https://github.com/aninub21/dm-tv-player/issues) first. Remove account details, local IPs, QR codes, device IDs and certificates from screenshots and logs.

## Where to make a change

| Path | Responsibility |
| --- | --- |
| [app/tv/](app/tv/) | Tizen widget manifest, screens, styles, remote navigation, catalog queries and local state |
| [index.html](index.html) | GitHub Pages bridge between the TV app and the Dailymotion player |
| [app/player.html](app/player.html) and [app/github/index.html](app/github/index.html) | Local and distributable copies of the bridge |
| [app/host.py](app/host.py) and [app/pairing.py](app/pairing.py) | Optional LAN player host and separate QR pairing backend |
| [app/build-release.py](app/build-release.py) | Creates unsigned packages and checksums |
| [Release workflow](.github/workflows/dm-tv-release.yml) | Tests and publishes versioned assets |

Keep all three bridge copies identical. Installed versions can load the current hosted page, so preserve compatibility with older message formats. Test delayed responses, leaving playback and retry behavior when changing the bridge.

## Run the checks

From the repository root, use a recent Node.js LTS and Python 3.9+ in a POSIX shell. The JavaScript suites use Node's built-in modules.

```sh
cd app
set -e
node --check tv/app.js
for suite in test-*.js; do node "$suite"; done
cmp ../index.html player.html
cmp ../index.html github/index.html
python3 build-release.py
(cd dist && sha256sum -c SHA256SUMS.txt)
```

On macOS, use `shasum -a 256 -c SHA256SUMS.txt` inside `dist` for the last check. For the optional pairing test, run these commands from `app/`. It uses mocked credentials.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install reportlab
.venv/bin/python test_pair.py
```

## Before opening a pull request

- Describe what changed from the viewer's perspective. Include a regression test for a bug when practical.
- Keep every new action reachable with arrows, OK and Back. Check where focus lands after closing a menu or returning from playback.
- For TV testing, try a fresh play, a resume, a channel with multiple rows and a search with spaces. Report which checks ran on hardware and which used simulation.
- Keep generated packages, virtual environments, credentials and signing material out of commits.

## Publishing a version

Maintainers update [release notes](app/RELEASE.md), the in-app version label, the bundled [TV instructions](app/README.txt) and the widget version in [config.xml](app/tv/config.xml) together. Check the bridge URL cache version and its tests if the hosted player changed.

A push to `main` changing the manifest or release workflow triggers **Publish DM-tv**. It runs the JavaScript checks, builds the WGT and ZIP, then publishes both with `SHA256SUMS.txt`. An existing release tag fails the job. Use a fresh version for each app release. Documentation-only edits do not need a widget version bump.

After publishing, verify the [release assets](https://github.com/aninub21/dm-tv-player/releases/latest) and check the Pages deployment if the bridge changed.
