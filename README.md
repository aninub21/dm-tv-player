# DM-tv for Samsung Tizen

[Latest release](https://github.com/aninub21/dm-tv-player/releases/latest) · [All releases](https://github.com/aninub21/dm-tv-player/releases) · [TV guide](app/README.txt)

Download the unsigned WGT and sign it with your Samsung TV certificate profile. Use the same author certificate for in-place updates. The ZIP includes the WGT, TV source, tests and optional hosting tools.

This unofficial client uses Dailymotion. Playback and available videos depend on the provider and device. The root index.html is the hosted player bridge used by installed clients.

## Publishing an update

Update the source under app, write app/RELEASE.md and increment the widget version in app/tv/config.xml in the same push to main. GitHub Actions runs the JavaScript checks, packages the app and publishes a GitHub Release with a WGT, ZIP and SHA256SUMS.txt. Use a new version for every release. Keep signing keys and account data off GitHub.

For local packaging, run python3 build-release.py from app. Generated files go to app/dist.
