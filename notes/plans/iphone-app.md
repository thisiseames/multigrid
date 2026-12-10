# MULTIGRID iPhone app — DROPPED (Dec 10)

Not picked: the owner's "4." was about how badly idea 4 missed, not a pick. Paid ($99/yr) ideas are never pitched. Do not build or re-pitch.

(Original plan below, kept for the record.)

Owner picked **4. A real MULTIGRID iPhone app** from the Dec 10 big-bets brainstorm.
No code, no sign-up and no payment until the owner says Go **and** explicitly says yes to the cost.

## What it is

A small native iPhone app around the existing site (it opens multigrid.club full screen, with the same
sync), plus the things only a native app can do:

1. **Live Activities (lock screen + Dynamic Island)**
   - **Your teams live:** United (and the 49ers / Raptors) score, minute and last event, from kick-off to
     full time.
   - **Now playing:** the song or podcast playing in MULTIGRID, with play/pause.
2. **Home-screen widgets**
   - **Continue watching:** the next episode or film, with its picture; tap opens it.
   - **Your teams:** next game or live score.
   - **Tonight:** new episodes of your series and today's games.
3. **Notifications you choose** (all off until you turn them on): kick-off, full time, a new episode of a
   series you're watching, a new release from your artists.

## What it takes (said plainly)

- **Apple Developer Program: $99 US a year**, in the owner's name (Apple requires it). Without it, Live
  Activities that update by push, notifications and TestFlight installs aren't possible; a free Apple ID
  can only install a test build that stops working after 7 days.
- **Xcode on the owner's Intel MacBook.** iPhone apps can only be built and signed on a Mac. I write all the
  code in the repo (`ios/`); the owner opens it in Xcode and presses Run once to install it (about 10
  minutes the first time; I'll give exact steps). Needs a recent macOS that runs current Xcode; I check the
  Mac's version first.
- **A push sender for live scores and notifications:** a scheduled GitHub job (free) that watches the
  scoreboard and sends Apple pushes. The Apple push key is a GitHub secret the owner adds (never in chat).
- **App Store:** not needed. It installs through TestFlight or Xcode for the owner only.

## Cost

$99 US a year (Apple). Everything else $0 (GitHub Actions, the existing free data sources).

## Steps

- [ ] 0. Owner: Go + yes to $99; check the Mac's macOS and Xcode version.
- [ ] 1. `ios/` Xcode project: the app shell (multigrid.club full screen, sync kept), app icon.
- [ ] 2. Widgets: Continue watching, Your teams, Tonight (read the site's public JSON + the synced list).
- [ ] 3. Live Activity for a live United game, started from the app; updates by push from a GitHub job.
- [ ] 4. Now playing Live Activity for music/podcasts.
- [ ] 5. Notifications with a settings screen (all off by default).
- [ ] 6. Owner installs via Xcode/TestFlight; check on the iPhone during a real United game; notes; DONE.
