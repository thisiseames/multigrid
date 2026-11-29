# Channel X-Ray for Twitch and Kick — plan — DONE, live Nov 29

Any agent can pick this up: do the steps in order, tick each box, commit + push after each step
(push loop: notes/history.md; rules: notes/owner-rules.md "Same feature, every place it makes sense", AGENTS.md).

## What it is
X-Ray on a Twitch channel or Kick channel tile shows the channel, not a TV show:
- **The channel:** banner, avatar, display name, verified mark, followers, account age and bio.
- **On air:** when live, the stream title, category, viewers and start time.
- **Offline:** the last stream title and date when the platform supplies it; otherwise just "Offline right now."
- **Recent clips:** up to six recent public clips with picture, length and date.
- A clip plays in the same tile. On the laptop X-Ray stays open with a **Back to live** arrow; on the phone
  the sheet closes so the clip is visible, and **Back to live** is in the toast and the tile's ••• sheet.
  Reopening X-Ray on the clip tile still shows the channel card and **Back to live**.

Nothing is invented: a missing follower count, bio, banner, last stream or clip list is hidden, not filled
with a zero or a placeholder. The same X-Ray column/sheet is used; there is no new tab or screen.

## Running cost: $0 a month
- Twitch profile, follower count and recent clips: Twitch's public web GraphQL, read in the browser. It needs
  no login and no personal key; the public client id is the one Twitch's own web page uses.
- Twitch live status, avatar and last broadcast: `api.ivr.fi`, already used by the Live menu and tiles.
- Kick channel details: Kick's public channel JSON through `r.jina.ai`, already used for Kick status.
- Kick clips: Kick's public `/clips` JSON through the same reader. The clip URL is the direct HLS stream the
  native player already plays.
- Pictures come from Twitch's and Kick's public image hosts. No new service, key, quota or paid plan.

## Researched (Nov 29)
- Before this, a Twitch/Kick channel tile went through `xrayShow`, so the channel name was looked up as a TV
  show (TVmaze/IMDb) and the result was empty or wrong.
- `api.ivr.fi/v2/twitch/user?login=` already returns `bio`, `banner`, `createdAt`, `roles.isPartner` and
  `lastBroadcast`; `followers` is null there. The current parser dropped all of these.
- Twitch's public GraphQL (`https://gql.twitch.tv/gql`) answers from the browser with CORS enabled and returns
  `followers.totalCount`, `bannerImageURL`, `profileImageURL`, `createdAt`, description and clips. The clips
  field accepts `criteria:{period:LAST_WEEK}`, so "Recent clips" means the last week, not all-time popular.
- Twitch clips are normal Twitch clip pages/embeds, so they play in a tile but keep Twitch's existing limits:
  no pause/seek, and mute reloads them without the extension.
- Kick's channel JSON has `followers_count`, `banner_image` / `offline_banner_image`, `verified` and
  `user.bio` / `user.profile_pic`. It has no last-stream field, so that section stays hidden on Kick.
- Kick's `/api/v2/channels/<slug>/clips` returns `clip_url` (HLS), `thumbnail_url`, `duration` and
  `created_at`; `r.jina.ai` wraps the JSON in text, so the parser reads from the first `{` to the last `}`.

## My defaults (each: change it?)
1. **Which tiles:** a Twitch channel tile and any Kick channel tile. Twitch VODs and clips keep their old
   X-Ray path. The laptop gets an **X-Ray** strip button on these tiles; the hover card and the phone's
   ••• → X-Ray use the same panel.
2. **Sources split by what each does best:** live status and last broadcast from `api.ivr.fi`; identity,
   followers, banner and Twitch clips from Twitch's public GraphQL. If GraphQL is busy, the card still shows
   live status and hides the missing fields and clips.
3. **Recent means:** Twitch's last seven days, newest first, six at most. Kick's latest public clips, newest
   first, six at most. A failed clip read hides the section; it never shows an empty "Recent clips" heading.
4. **Order in the card:** channel identity → live now or channel/offline → last stream (offline, when known)
   → recent clips. Matches the existing X-Ray hierarchy: identity, then current state, then extra material.
5. **Clip behavior:** replace the channel in the same tile, keeping the original tile id, title, favourite and
   Back to live state. The channel comes back in that same tile. No new tile is added.
6. **Phone:** close the sheet when a clip starts, because the sheet would cover the clip. The toast's
   **Back to live** lasts seven seconds; the ••• sheet keeps **Back to live** until the channel returns, and
   reopening X-Ray on the clip tile restores the channel card.
7. **Verified:** a small white check beside the name for Twitch partners and verified Kick channels. The word
   "Partner"/"Verified" is not repeated in the meta line.

## How I'll verify
- Unit tests: Twitch profile parser (bio, followers, banner, avatar, createdAt, verified partner, clips newest
  first, bad/non-https clip dropped); Twitch status keeps bio/banner/followers/createdAt/partner/lastStream;
  Kick status keeps bio/followers/banner/verified; Kick clips parse through the reader wrapper, newest first,
  and drop non-https clip URLs.
- Real Chrome at 1440 and 390, locally then on multigrid.club:
  - HasanAbi Twitch tile → X-Ray card with banner, avatar, check, 3.1M followers, bio, live title/category/
    viewers/start, six clips. Play one → it replaces the tile; **Back to live** returns; on the phone the
    sheet closes and the toast and ••• sheet both return.
  - xQc Kick tile (offline) → banner, avatar, check, 1.9M followers, bio, "Offline right now", six clips.
    Play a Kick clip → the native HLS player replaces the tile; Back to live returns.
  - A channel with no clips still gets the channel card; a failed profile/clip read hides only that section.
  - No periwinkle, no overlap with the Twitch player, phone sheet scrolls to the last clip.

## Steps (tick + commit + push each)
- [x] 1. `src/twitch.js`: keep the profile fields already in `api.ivr.fi`; add `twitchProfile` / `readTwitchProfile`
       for identity, followers, banner and last week's clips. Tests.
- [x] 2. `src/kick.js`: keep bio/followers/banner/verified in status; add `kickClips` / `readKickClips`. Tests.
- [x] 3. `src/app.js`: branch Twitch channels and Kick channels to `xrayChannel` before TVmaze/IMDb; build the
       identity/status/last-stream/clip sections; add the clip replace and Back to live paths (desktop arrow,
       phone toast, ••• row, reopen on the clip tile). `src/grid-view.js`: X-Ray strip button on these tiles.
- [x] 4. `styles.css`: full-width channel banner and verified mark; reuse the existing channel row and clip list.
- [x] 5. Check at 1440 and 390 locally; full test suite; push; verify live; notes (history, product-map); plan DONE.

## Gotchas found while building
- The X-Ray branch must come before `xrayShow`; otherwise the channel name is treated as a show or film.
- `xrayAvailable` already allows Twitch and Kick (it only blocks TikTok/Bluesky/Shorts/channel feeds), so the
  tile menu needed no new gate. The laptop strip button is separate because these tiles have no X-Ray button.
- Twitch's `api.ivr.fi` follower field is null. Use GraphQL for followers; do not show `0 followers`.
- Twitch clips without `criteria:{period:LAST_WEEK}` returned old popular clips (2020). The criteria keeps the
  strip genuinely recent, and the parser sorts newest first.
- Kick's channel JSON is wrapped by `r.jina.ai`, and its bio is at `user.bio`, not top level.
- The phone sheet covers the tile, so leaving it open after a clip tap hides the clip and blocks the toast.
  Close it after the clip has started, and keep Back to live in the toast and the ••• sheet.
- Back to live belongs to one tile. Opening X-Ray for another tile clears it, and replacing that tile with a
  different stream clears it so a stale channel cannot come back.
- The card waits for the profile and clips before drawing. Warm caches open immediately; a cold Kick clip read
  through the reader is the slowest part (about 7 s on the test machine).

## Verified live (multigrid.club, Nov 29, 1440 + 390)
- Twitch HasanAbi at 1440: banner, avatar, partner check, 3.1M followers, bio, live title/category/
  30k watching/start, six clips newest first. A clip replaced the tile; the X-Ray **Back to live** arrow
  returned the channel.
- Twitch HasanAbi on the phone: the sheet closed when a clip started, the toast's **Back to live** returned,
  the ••• sheet showed **Back to live**, and reopening X-Ray showed the channel card with its own back arrow.
- Kick xQc (offline) at 390: banner, avatar, verified check, 1.9M followers, bio, "Offline right now", six
  clips. A Kick clip played in the native HLS player and **Back to live** returned the channel.
- Twitch Riot Games (offline) at 1440 and 390: 7.4M followers, bio, "Offline right now", **Last stream**
  "GEN vs BLG | WORLDS 2026 | Finals · Nov 14", six recent clips.
- 677 tests pass. Live at 3ddc00b.
