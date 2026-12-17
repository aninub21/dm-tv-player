DM-tv 23   /   Samsung Tizen
Unsigned development build. Sign or re-sign the WGT with your TV profile. Use the same author as the previous version for an in-place update. Back up your previous installer. Existing storage is reused if the TV preserves it.

Quality and resume
Use GitHub Pages for the updated player, or update player.html on the local fallback. The original cloud backup may run older code. Preferred quality applies when offered. Playback stats show the reported stream resolution when available. If the list stays incomplete, open playback Settings and choose Quality > Reload qualities. This reloads the player at the current time. Resume retries seek failures before writing progress. Some connection errors trigger one retry with Auto for the current session only.

Sort by and preferences
From Search, press Right twice for Sort by. Use Up or Down and OK to save an order on this TV. Back cancels. Settings includes Browse order, Channel & series order and Library order. Library order also includes Reset all sort orders. Saved orders do not change the underlying history, watch list or playback queue. Home order changes the main video row. Category and channel uploads request the selected order from Dailymotion. Search sorts the videos loaded so far within each row. Channel matches keep verified accounts first. Series and episode results can move as the channel scan finds more uploads.

Settings also includes countdown duration, picture fit, preferred captions when supported, playback stats, keyboard choice, live search delay and the option to wait for Series before scanning. Clear series cache requires a second OK and leaves history intact. The default scan still starts on channel open.

Remote keyboard and channel search
Select Search and press OK. Choose Clear to erase the full query, or use the backspace key for one character. From Q, pressing Up twice reaches Clear. Done closes the keyboard and runs the search. Back closes the keyboard. TV keys opens the system keyboard for other languages. When the keyboard is closed and the query contains text, Left from Search selects Clear and Right selects Categories. Clear never deletes watch history.

Try hum tv, humtv or HUM-TV to match @humtv. Verified channel matches appear first, even ahead of an exact unverified name or handle. Within the verified row, exact handles take priority. Unverified accounts and accounts without a verification flag remain available below. A check mark represents the verification flag returned by Dailymotion. Enter @humtv and press Done to open the channel directly. ARY Digital maps to @arydigitalofficial. Availability depends on public channel data.

Broadcaster-first search
Type a show title to see matching publisher profiles, series shortcuts, broadcaster uploads, verified matches and other results when available. Select the title to browse episodes or Play all to start at the first indexed episode and continue until a gap. Play all starts each selected episode from the beginning and overrides automatic next-episode preferences for that queue. Back cancels the queue. Opening a series shortcut also starts a full channel scan. Play all starts with the episodes currently available.

Exact handles humtv, arydigitalofficial and geotv receive priority on relevant queries. GreenEntertainmentTVofficial requires a verified flag too. Verified uploaders can be unrelated to a show's rights holder. Title associations are included for Kabhi Main Kabhi Tum, Mere Humsafar, Ishq Murshid, Meem Se Mohabbat and Jaan Nisar. Additional shows use title matching and uploader metadata. Search requests up to 40 public videos per page and checks matching broadcaster catalogs on the first page. Coverage depends on public results, metadata and availability. No uploads are hidden solely because a channel is unverified.

Series on every channel
Open a channel, move Right from Uploads to Series and press OK. Select a show for its numbered episodes. The app highlights a saved position or the next indexed episode after a completed one. Extras groups matching numbered promos and clips. Back returns to the series list, then Uploads. Auto scan is the default. Opening a channel starts checking its public uploads, even before you enter Series. The scan starts a new date range after 950 results when more are available. This keeps each query within the legacy API's 1,000-result limit. The scanner overlaps timestamps and counts each upload ID once. If creation times arrive out of order it splits the date range and checks both parts. The counter may hold steady while it checks overlapping results. Scan complete indicates the end of the returned ranges. A filter error or repeated page shows a retry prompt.
Reference https://developers.dailymotion.com/v0/docs/browse-large-video-catalog
 Leaving a channel cancels its scan. Reopening checks for new uploads from page one. The app updates episode counts and keeps the selected card in focus when available. More videos displays another set of cards without controlling the scan.

Temporary errors are retried automatically. If the service repeats a page or remains unavailable, use Retry on the Series tab to resume at the interrupted page. Refresh starts a new scan after completion. The scan covers only the pages the service makes available. The app attempts to cache the last three channels locally, shrinking the saved copy if storage is limited. The active list can still include more episodes than the saved copy.

Grouping depends on titles, owner IDs and episode numbers. A gap means the number was absent from the indexed results. Duplicates favor the longer video. Inconsistent names, partial uploads, missing numbers and provider limits can produce incomplete or incorrect groups. These lists exist only inside DM-tv. No account changes are made.

The left menu expands on focus. Move Up or Down to select a shortcut and press OK. Move Right into the feed to collapse it. Search opens the search field. Press Up from Search to reach the account button.

In Settings, use Up and Down to choose a section, Right or OK to enter it and OK to cycle values. Left or Back returns to the section list. Back again returns to the menu. Video defaults use the last selected quality and speed when supported by the host. Sleep timer stops playback at the selected interval without powering off the TV. A new session resets the timer. History pause keeps existing entries and stops new writes. Hide Continue watching independently. Select Clear watch history twice to confirm.

Home shows trending uploads, resume history and category shelves. The 17 Dailymotion categories come from the public catalog. The extra Dramas filter uses a Pakistani drama search. Some rows may be empty or delayed. Category buttons open more results. The app requests display names, then falls back to username or owner ID for incomplete metadata. The Kids category is a catalog filter, not a parental control.

Use Right from Home to enter the rows. Select Categories at the top to reveal filters. From the search field, press Right to select Categories. During text entry the arrows still move the cursor. Finish typing with Done first.

Settings > Previews cycles through Max HD, Filmstrip and Off. Max HD animates the best available stills up to 1080p after a short delay. First frames vary by upload. Filmstrip cycles through lower resolution frames when available. The seek bar still uses the filmstrip. Existing disabled previews stay off.

Press Back during playback to return to your last screen, including when the playback toolbar or suggestions are visible. An open settings menu or description closes first. Back at the Home root asks whether to exit. Select Cancel or press Back to stay.

OK plays or pauses. Left and Right seek 10 seconds. Down opens the toolbar with Play or Pause selected. Press Down again for suggestions when available. Choose with Left and Right and apply with OK. Up from playback opens Settings beside the video. Use Up and Down to highlight an option, OK to open it and OK to apply. Repeat and Playback stats are toggles. Return closes a menu first and then exits playback. The stream controls include speed, subtitle track when supplied, quality, picture mode, restart, My List and next-episode matching. Your TV controls volume.
History, My List, preferences and resume positions stay on the device.

GitHub Pages is the default player host. The previous online player is available as a backup. No new login service is included. If the online page is unavailable, the included player.html can be served as in v7 using the phone or laptop host on your trusted local network. Settings > Player host accepts the phone IP. For local Windows hosting use Python 3 and Start-TV.cmd. The optional pairing script requires a separate HTTPS server and authorized credentials. Do not put credentials in the TV package.

V23 verification used simulations. Playback depends on provider availability and TV support. No physical Samsung TV test.
Developer checks run from this folder with Node (test-remote.js and test-player.js) and Python with reportlab (test_pair.py). These use mock API and player responses.

Live search and channels
Select Search and press OK to edit. Type a name to see profiles and videos after a short pause. Select a profile to see its uploads. Enter @humtv or https://www.dailymotion.com/humtv and press Done to open the channel directly. For an individual video, tap OK for playback or hold OK for 0.65 seconds to go to the uploader. While watching, use Down > Channel. Channel navigation leaves playback. Access to public profiles does not require pairing.

GitHub Pages
Only github/index.html is meant for public hosting. Player URL https://aninub21.github.io/dm-tv-player/ is selected by default. Settings > GitHub Pages restores it. Original player restores the prior host. No secrets or viewer data should be committed. Video playback uses Dailymotion and remains subject to provider policies.

Channel uploads use a four-column grid. Down and Up move one row. The More videos button appears below the final loaded row when another page exists. Home shelves remain horizontal.
