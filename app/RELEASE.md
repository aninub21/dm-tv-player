## DM-tv v23 for Samsung Tizen

- Refresh the open Quality menu as the player reports more resolutions. Apply the preferred quality when it becomes available, even after startup.
- Add 1440p and 2160p preferences. Playback stats use the reported stream quality when available.
- Select **Quality → Reload qualities** to reopen the video at the current position if the list stays incomplete.
- Wait for a resume seek to land before changing quality or writing progress. Retry failed seeks and allow one recovery on Auto for selected network or resume errors without overwriting the saved quality.

Use GitHub Pages as the player host for these changes. Resolution availability depends on the video, provider and device. Download the unsigned WGT and sign with the same Samsung author profile for an update. The ZIP includes the app source and tests.

Tested with simulated player and remote events. No physical TV playback test.
