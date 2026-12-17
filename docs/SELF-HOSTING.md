# Host your own DM-tv player

[README](../README.md) · [TV guide](TV-GUIDE.md) · [Releases](https://github.com/aninub21/dm-tv-player/releases)

DM-tv already includes a working player host. Follow this guide if you want control over the player page or a backup when the default site is unreachable. **No app rebuild or re-signing is needed** for the options below on v23.

You host one small HTML page. The TV app still runs on your Samsung TV, and Dailymotion still supplies the catalog, player SDK and streams. Internet access and embedding permissions still apply. QR pairing needs a [separate service](TV-GUIDE.md#optional-hosting).

| Option | Choose it when | Example value to save on the TV |
| --- | --- | --- |
| [GitHub Pages](#github-pages) | You have a GitHub account and want a public page without an always-on computer | `https://octocat.github.io` |
| [Cloudflare Pages](#cloudflare-pages) | You want to upload files without managing a Git repository | `https://my-dm-player.pages.dev` |
| [Custom domain or web server](#custom-domain-or-web-server) | You control a domain, static host or VPS | `https://tv.example.com` |
| [Android with Termux](#android-with-termux) | You want a temporary host on home Wi-Fi | `192.168.1.20` |
| [Computer or Raspberry Pi](#computer-or-raspberry-pi) | You have a machine running on your home network | `192.168.1.30` |

## Get the files

1. Open the [release matching your installed version](https://github.com/aninub21/dm-tv-player/releases). Under **Assets**, download the versioned ZIP, for example [DM-tv-v23.zip](https://github.com/aninub21/dm-tv-player/releases/download/v23/DM-tv-v23.zip).
2. Extract the ZIP. Locate **`player.html`** at the top level. In a source checkout the same file is [app/player.html](../app/player.html).
3. For a new public site, create an empty folder and put `player.html` in it. Copy `github/index.html` from the extracted ZIP into that folder as `index.html`. Both files should sit side by side. The second file gives your site a landing page. On an existing site, keep your current homepage and add only `player.html`.

Publish only these static files. Keep signing certificates, passwords, OAuth secrets, pairing scripts and the rest of your downloads out of the public folder. Anyone with the public URL can open the page.

## GitHub Pages

For a GitHub Free account, use a public repository. On a phone, open GitHub in a browser and switch to desktop view if repository settings are hidden.

1. Sign in and select [New repository](https://github.com/new). Set the owner to your account. Name the repository **`YOUR-USERNAME.github.io`**, replacing `YOUR-USERNAME` with your actual GitHub username. For example, the account `octocat` would use `octocat.github.io`. Choose **Public**, add a README to create the default branch, and select **Create repository**.
2. If you already have this repository, use it instead. Check **Settings → Pages** for its publishing folder. For an existing site with a build workflow, add `player.html` to the static files that end up at the published root. Preserve the current deployment settings and homepage.
3. For a new repository, choose **Add file → Upload files**. Select `player.html` and `index.html` directly, without their parent folder. Commit to `main`.
4. Open **Settings → Pages → Build and deployment**. Under **Source**, select **Deploy from a branch**. Choose **main** and **/(root)**, then **Save**.
5. Wait for the Pages deployment to finish in **Actions**. Open `https://YOUR-USERNAME.github.io/player.html`. Check for **Player page is online**. If your site redirects to a custom domain, use that final domain in the next step.
6. On the TV, [save the host](#connect-the-tv) as `https://YOUR-USERNAME.github.io`. Leave off `/player.html`.

> **Why doesn't a normal fork work directly?** A project site usually lives at `https://YOUR-USERNAME.github.io/dm-tv-player/`. The v23 custom field accepts only the HTTPS origin and adds `/player.html` itself. A project subfolder will be rejected. The built-in GitHub Pages button has a special URL for the original project. For a separate project repository, use a dedicated custom subdomain with `player.html` at its root, or use Cloudflare Pages.

[GitHub Pages quickstart](https://docs.github.com/en/pages/quickstart) · [Publishing source settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Cloudflare Pages

1. Prepare the two-file folder from [Get the files](#get-the-files). Keep both files at the top level.
2. Open [Workers & Pages](https://dash.cloudflare.com/) in the Cloudflare dashboard. Select **Create application → Get started → Drag and drop your files** under Pages.
3. Choose a project name, upload the folder and select **Deploy site**. Use the production hostname Cloudflare assigns.
4. Open `https://my-dm-player.pages.dev/player.html` with your actual hostname. If it redirects to an extensionless path on the same host, check that the player landing page appears.
5. [Connect the TV](#connect-the-tv) using the production origin, for example `https://my-dm-player.pages.dev`. For updates, create a new production deployment in that same project.

[Cloudflare Direct Upload instructions](https://developers.cloudflare.com/pages/get-started/direct-upload/)

## Custom domain or web server

**GitHub Pages with your own subdomain**

1. Use a repository publishing the two files at the root. In **Settings → Pages → Custom domain**, enter a subdomain you own, such as `tv.example.com`, and save. Use a dedicated site if changing the domain would affect an existing website.
2. At your DNS provider, create a **CNAME** for `tv` pointing to `YOUR-USERNAME.github.io` without a protocol or repository path.
3. Wait for DNS and the HTTPS certificate to be ready. Enable **Enforce HTTPS** when available. Follow [GitHub's custom domain guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) for verification and DNS details.
4. Test `https://tv.example.com/player.html` and save `https://tv.example.com` on the TV.

**Existing web hosting, NAS or VPS**

Upload `player.html` to the domain's web root using your hosting panel or static web server. Serve it as HTML over HTTPS on the standard port with a certificate trusted by your TV. Use a dedicated hostname if your main site blocks embedded pages. The TV must be able to load the page in a frame without a login prompt, browser challenge or redirect to another domain. Do not weaken protections on an unrelated site.

## Android with Termux

Extract the versioned ZIP. Copy just `host.py` and `player.html` into your phone's **Download** folder. Install [Termux](https://github.com/termux/termux-app#installation), allow storage access when prompted and run the following commands.

```sh
pkg install python
termux-setup-storage
mkdir -p ~/dmplayer
cp ~/storage/downloads/host.py ~/storage/downloads/player.html ~/dmplayer/
python ~/dmplayer/host.py
```

A terminal that stays open waiting for requests is normal. Find the phone's IPv4 address in Wi-Fi details. Test `http://192.168.1.20:8787/player.html` from another device on the same network, substituting the phone's IP. [Save just the IP](#connect-the-tv) on the TV. Keep Termux running. Press **Ctrl+C** to stop. To start again, run only the last command.

## Computer or Raspberry Pi

1. Install Python 3 and extract the versioned ZIP. Keep `host.py` and `player.html` together.
2. On Windows, double-click `Start-TV.cmd`. On macOS, Linux or Raspberry Pi, open a terminal in the extracted folder and run `python3 host.py`.
3. Find the host's private IPv4 address in network settings. From another device on the same network, open `http://192.168.1.30:8787/player.html` using that address. The server intentionally returns 404 for `/`.
4. [Save just the IP](#connect-the-tv). Leave the host awake and the process running. **Ctrl+C** stops the server.

Both local methods use plain HTTP on port 8787. Use a trusted home network. Keep the port off the public internet. A guest network or client isolation may block communication between devices.

## Connect the TV

1. Open **DM-tv → Settings → Player host**. Select the editable address field, replace its contents and press **Done**.
2. For a public site, type only the HTTPS origin, such as `https://tv.example.com`. For a local host, type only its private IPv4 address, such as `192.168.1.20`. Do not enter a path, port, video ID or query string.
3. Select **Save player**. Return to the catalog and open a video. Test **OK** to pause and **Right** to seek. A browser showing the landing page confirms reachability only.
4. To restore the default, choose **Settings → Player host → GitHub Pages**. **Phone backup** recalls the last saved LAN address.

## Troubleshooting and updates

| Symptom | What to check |
| --- | --- |
| The TV rejects the address | Use an HTTPS hostname or a bare private IPv4 address. Avoid repository paths and `:8787` in the TV field. |
| The homepage works but playback fails | Visit the exact `/player.html` URL. Check lowercase spelling, publishing folder and whether the host returns HTML instead of a login or 404 page. |
| The page loads but controls do nothing | Use the final HTTPS hostname after redirects. The app checks the origin of player messages. |
| LAN playback stops later | Check for a new IP, a sleeping laptop, Android stopping Termux, or a firewall blocking local TCP port 8787. |
| Only some videos fail | Try the default host and another public upload. Hosting the player yourself does not override content restrictions. |
| A new app version behaves differently | Copy the matching release's player files to the same location. Restart `host.py` after replacing the file since it reads the page at startup. |

Self-hosted copies do not automatically follow the upstream release. Keep a backup of the last working player file so you can restore it if needed.
