<p align="center">
  <img src="app/tv/icon.png" width="94" height="94" alt="DM-tv app icon">
</p>
<h1 align="center">DM-tv</h1>
<p align="center">Browse Dailymotion on Samsung Tizen TVs, find a series, and pick up where you left off with your remote.</p>
<p align="center">
  <a href="https://github.com/aninub21/dm-tv-player/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/aninub21/dm-tv-player?style=flat-square&amp;color=ff3155"></a>
  <a href="https://github.com/aninub21/dm-tv-player/actions/workflows/dm-tv-release.yml"><img alt="Publish DM-tv" src="https://github.com/aninub21/dm-tv-player/actions/workflows/dm-tv-release.yml/badge.svg"></a>
</p>
<p align="center">
  <a href="https://github.com/aninub21/dm-tv-player/releases/latest"><strong>Download for Samsung TV</strong></a> ·
  <a href="docs/TV-GUIDE.md">TV guide</a> ·
  <a href="docs/SELF-HOSTING.md">Self-hosting</a> ·
  <a href="CONTRIBUTING.md">Contribute</a> ·
  <a href="https://github.com/aninub21/dm-tv-player/issues/new/choose">Report an issue</a>
</p>

DM-tv is an independent, unofficial Tizen web app. It uses Dailymotion's public catalog and embedded player. You can browse public videos without signing in or running a server on your phone.

## Install or update

Open the [latest release](https://github.com/aninub21/dm-tv-player/releases/latest) and expand **Assets**. Pick one WGT.

| File ending | When to use it |
| --- | --- |
| **`-unsigned.wgt`** | Recommended for Apps2Samsung or your own Samsung signing profile. Your installer must sign it. |
| **`-generic-signed.wgt`** | Experimental build with the Tizen SDK default development profile. Only works on devices that accept generic signing. |
| **`.zip`** | Source, tests, optional hosting tools and the unsigned widget. |

1. **Updating?** Keep the same author certificate. If you previously signed the app yourself, keep using the unsigned file with your existing profile. Back up your installer before updating.
2. Enable Developer Mode and [connect your TV](https://developer.samsung.com/smarttv/develop/getting-started/using-sdk/tv-device.html). For device-specific signing, create a [Samsung certificate profile](https://developer.samsung.com/smarttv/develop/tools/additional-tools/vscode/creating-certificates.html) for your TV.
3. Install the chosen widget with your Tizen deployment tool. If generic signing is rejected, use the unsigned file with your Samsung profile.
4. Launch **DM-tv** on the TV. Leave **Settings → Player host** on **GitHub Pages** for normal playback.

> The generic signature is shared SDK development material. Verify the release checksums before installing. The [hosted player](https://aninub21.github.io/dm-tv-player/) is a component the installed app loads during playback. Opening that URL alone won't show the TV interface.

## Host your own player

The default host works without a personal server. To use your own copy, extract the release ZIP and publish `player.html` at the root of your site. In **Settings → Player host**, enter only the HTTPS origin and choose **Save player**. For example, test `https://octocat.github.io/player.html` in a browser and save `https://octocat.github.io` on the TV.

- **[GitHub Pages walkthrough](docs/SELF-HOSTING.md#github-pages)** — create a `USERNAME.github.io` site. A regular fork's project path won't fit the v23 custom host field.
- **[Cloudflare Pages](docs/SELF-HOSTING.md#cloudflare-pages)** or **[your own domain and web server](docs/SELF-HOSTING.md#custom-domain-or-web-server)** — use a dedicated HTTPS hostname.
- **[Android with Termux](docs/SELF-HOSTING.md#android-with-termux)** or **[computer and Raspberry Pi](docs/SELF-HOSTING.md#computer-or-raspberry-pi)** — run the included LAN server and save just its private IP.

See the [full hosting guide](docs/SELF-HOSTING.md) for setup, testing, updates and switching back. Videos still stream from Dailymotion.

## Find a show and watch it

Search for **hum tv** or enter **@humtv** and choose **Done** to open the channel directly. Move right from **Uploads** to **Series**. Choose a show, then pick an episode or select **Play all**. DM-tv groups numbered uploads as the scan runs and flags missing episode numbers.

| What you want to do | Where to go |
| --- | --- |
| Discover videos | Browse Home shelves or open **Categories** for music, sports, news, dramas and more. |
| Find a channel | Live search prioritizes verified profiles. Hold **OK** on any video card to visit its uploader. |
| Change the order | Choose **Sort by** next to Categories. Separate preferences cover search, channels, episodes and your library. |
| Resume later | **Continue watching**, **History** and **My List** are stored on the TV. |
| Adjust playback | Choose speed, picture fit, captions, repeat or a preferred quality up to 2160p where available. |
| Customize the TV experience | Set preview behavior, animation, keyboard, next-episode countdown and a sleep timer in **Settings**. |

## Remote controls

| Button | While browsing | While watching |
| --- | --- | --- |
| **OK** | Open the selected item | Play or pause |
| **← / →** | Move across cards or tabs | Jump 10 seconds back or forward |
| **↑** | Move up a row | Open playback settings |
| **↓** | Move down a row | Show controls, then suggestions |
| **Back / Return** | Go back. Home asks before exiting. | Close settings or description first, otherwise return directly to browsing |

## Playback and privacy

- **Quality starts at 480p?** The player can report more resolutions after startup. Open **↑ → Quality → Reload qualities** if the list stays incomplete. See the [playback guide](docs/TV-GUIDE.md#quality-and-resume) for resume errors and playback stats.
- **Missing videos?** Availability depends on the uploader, region, embedding permissions and device. DM-tv cannot guarantee a complete catalog or 4K playback.
- **Local data** includes history, resume positions, saved videos, preferences and cached series. Searches and playback still make network requests to Dailymotion and the configured player host.
- **QR pairing** requires a separately configured HTTPS service. The public player page provides no account service. See [optional hosting](docs/TV-GUIDE.md#optional-hosting).

## Build from source

Use Python 3.9 or newer. The packager uses the standard library.

```sh
git clone https://github.com/aninub21/dm-tv-player.git
cd dm-tv-player/app
python3 build-release.py
```

Find the unsigned WGT, ZIP and SHA-256 checksums in `app/dist/`. GitHub Actions adds the generic build separately. See [Contributing](CONTRIBUTING.md) for the test commands, source layout and release process.

## Project status

See [release history](https://github.com/aninub21/dm-tv-player/releases) for changes and [open issues](https://github.com/aninub21/dm-tv-player/issues) for reports. Automated checks simulate remote input and player events. Hardware compatibility varies by TV model and firmware.

DM-tv is unaffiliated with Samsung and Dailymotion. Videos remain the property of their respective rights holders. This repository currently has no open-source license.
