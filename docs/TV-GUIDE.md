# DM-tv on Samsung TV

[Project home](../README.md) · [Downloads](https://github.com/aninub21/dm-tv-player/releases/latest) · [Samsung installation FAQ](https://developer.samsung.com/smarttv/develop/faq/tizen-studio.html)

## First launch

If installation fails, check the certificate profile includes your TV's device ID and that the connected TV permits installation. An in-place update needs the original author certificate. Uninstalling can remove history and preferences.

On Home, move **Right** from the sidebar to enter the shelves. Move back to the sidebar to expand its labels. **Settings → Remote guide** has a quick reference.

## Search and channels

- Press **OK** on Search. Use **Clear** for the whole query, backspace for one character, or **TV keys** for the system keyboard. Tune live results under **Settings → Search & keyboard**.
- With the keyboard closed, **Right** from Search goes to **Categories**. Press **Right** again for **Sort by**.
- Try `hum tv`, `HUM-TV` or `humtv`. To jump straight to a profile, enter `@arydigitalofficial` or a Dailymotion channel URL and choose **Done**.
- A check mark reflects Dailymotion's verification flag. Verification alone does not establish who owns a show. Other uploaders can appear below prioritized results.
- Hold **OK** on a video card to open the uploader. During playback, choose **↓ → Channel** to leave the player and view the channel.

## Series and episodes

Open a channel and choose **Series**. The default scan starts when you enter the channel. **Settings → Series & storage** lets you defer it until you open Series.

The scanner uses overlapping date ranges to read large catalogs and counts each upload ID once. The count can pause near 1,000 while results overlap. Stay on the channel while it scans. **More videos** loads cards in Uploads independently of the series scan.

- **Retry** resumes an interrupted scan. **Refresh** checks again after completion. Leaving the channel cancels the active scan.
- **Extras** collects recognized promos and clips. Inconsistent titles can split a show. A gap means an episode number was missing from the indexed results.
- **Play all** starts at the first indexed episode and stops at a gap. It uses the current list, so wait for the scan to finish for the broadest coverage. **Back** cancels the queue.
- Clearing the series cache keeps History and My List. Generated series exist locally and do not create playlists on Dailymotion.

## Quality and resume

**Settings → Video defaults** sets your preferred quality. **Playback stats** shows the resolution reported by the player when available. A 1080p preference can coexist with a 480p stream while the player loads.

| Symptom | Try this |
| --- | --- |
| Only 480p appears at first | Keep **↑ → Quality** open briefly. If higher options never appear, choose **Reload qualities** to reopen at the current position. |
| Resume fails | Allow the automatic retry to finish. Some errors trigger one reload on Auto. If it still fails, try starting from the beginning and check another upload. |
| Progress is missing | Check **Settings → Watch history**. Pausing history also stops progress updates. |
| Captions are unavailable | Check another upload. The player can only offer tracks the source supplies. |
| Preview looks softer than playback | **Max HD** uses still images up to 1080p. The preview setting is independent of stream quality. |
| The player reports an embed error | Restore **Settings → Player host → GitHub Pages** and try another video. An uploader can restrict embedding. |

If the issue repeats, [report it](https://github.com/aninub21/dm-tv-player/issues/new/choose) with the app version, TV model, firmware, public video link and the exact error. Mention whether it happened on first play or resume.

## Optional hosting

Follow the [self-hosting guide](SELF-HOSTING.md) for GitHub Pages, Cloudflare Pages, custom domains, Android and home servers.

If the default player page is unreachable, extract the **versioned release ZIP** on a computer with Python 3. From the folder containing `player.html`, run the following command on a trusted home network.

```sh
python3 host.py
```

Windows users can also run `Start-TV.cmd`. Leave the process running. On the TV, go to **Settings → Player host**, enter the host's private IPv4 address and select **Save player**. The server listens on port 8787 and serves `/player.html`. Keep it on your LAN. The videos still stream from Dailymotion. Switch back to **GitHub Pages** before stopping the server with Ctrl+C.

**Link phone** is separate. QR pairing requires a trusted HTTPS backend with authorized Dailymotion credentials. The optional [pairing script](../app/pairing.py) reads `PUBLIC_URL`, `DM_CLIENT_ID` and `DM_CLIENT_SECRET` on the server. Keep secrets off GitHub, the TV and the player page. Only link to a server you trust.
