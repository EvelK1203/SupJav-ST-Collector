# SupJav ST Collector user guide

[Back to release archive](README.md) · [Download the v1.2.0 ZIP](releases/EvelK-SupJav-ST-Collector-Firefox-1.2.0.zip?raw=1)

## Install or update in desktop Firefox

1. Download **EvelK-SupJav-ST-Collector-Firefox-1.2.0.zip** and extract it to a folder you can keep. If you downloaded the whole repository, the extension files are inside `extension/`.
2. Enter `about:debugging#/runtime/this-firefox` in the address bar. If an older copy is listed under **Temporary Extensions**, remove it first.
3. Choose **Load Temporary Add-on** and select `manifest.json` in the extracted folder.
4. Open the Extensions menu and pin **SupJav ST Collector** if you want the button on the toolbar. After a Firefox restart, repeat steps 2 and 3. To uninstall, choose **Remove** on the same debugging page.

## First collection

1. Open a SupJav category, search results page or a single numbered post. Wait for the listing to load.
2. Click the collector button. A separate panel opens. Keep it open until you have copied or saved the results.
3. Review the selected editions and uncheck any movies you want to skip. For a first test, leave one selected.
4. Click **Collect selected**. Each post opens in a temporary tab. The collector selects ST and attempts muted playback. It checks each part separately. Let the collector close its own tabs.
5. Click **Copy for JDownloader 2**. Open JDownloader 2, go to **LinkGrabber → Add New Links**, paste the list and continue. If clipboard monitoring already added the links, check LinkGrabber first. If Firefox leaves the text selected, press **Ctrl+C**.
6. For a second listing page, open the collector again from that page. Duplicate removal applies only inside the current panel.

## Choosing editions in v1.2.0

**Select preferred** selects one post for each recognized movie code. Clear it to start a manual selection. The priority is reduced mosaic, English subtitles, 4K, then standard. A combination can break a tie. Chinese subtitles start unchecked even if they are the only option. Posts with no recognized code remain separate.

**Review skipped versions** shows alternate posts with their IDs. Checking one replaces the previous selection for the same code. The classifier uses titles, labels and suffixes. ROE-540 has an explicit mapping for posts 452329 and 451568. If a label looks wrong, choose the alternate before collecting. Once any part is captured, reopen the panel to change that movie’s edition.

## Playback and direct URLs

The collector matches the Streamtape ID to a successful HTTP 200 or 206 response from the media server. A player page alone does not count. In v1.0.0 the output was the player URL. For direct URLs use v1.1.0 or newer.

If automatic playback stalls, enable **Show each video tab so I can press Play** and choose **Retry missed**. Press Play in the visible player within 60 seconds per part. The tab can remain muted. Return to the collector panel to stop the run.

## Controls and troubleshooting

| Control or message | What to do |
| --- | --- |
| Stop | End processing and keep the links already captured in this panel. |
| Retry missed | In v1.2.0 only previously attempted, selected, incomplete posts are retried. Captured parts are kept. Use Collect selected for newly checked posts. |
| Save TXT | Saves one URL per line in `SupJav-ST-links.txt`. The panel does not retain results after closing. |
| Zero posts | Wait for the page to load and launch the collector again from the supported listing. |
| Tab unavailable | Keep temporary tabs open and check the site is reachable in Firefox. |
| No ST server found | Open the post title and verify it offers ST. Other servers are skipped. |
| No ST player or No media response | Try visible playback. The player may have changed or Firefox may have blocked playback. |
| HTTP error or expired link | Check normal playback. Reopen the panel and collect a fresh URL before importing. |

## Permissions and privacy

The extension uses SupJav site access for listings and server selection, Streamtape access for playback, and navigation and web request access to match media responses from tapecontent.net in the temporary tab. Results remain in the panel until you copy or save them. Your clipboard, exported text files and browser history may retain URLs. Avoid posting full media URLs in issue reports.
