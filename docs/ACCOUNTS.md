# Names, accounts and tables

State on 26 December 2026. Names and tables are done. Accounts are prepared but not connected: that needs choices and steps only the owner can take.

## What exists

- **Names.** Asked for when a player is made, never required, never spoken aloud, never sent. Several players share a device.
- **Tables.** `data/keys.json` lists every key: name in each language, area, typical age, what it needs, what it opens, whether it is built. Made
  by `python tools/tables.py`. It belongs in a file and not in a database: it is the same for everybody, works offline and costs nothing. The game
  itself works the same tables out in 1 to 5 ms at the start [measured], so reading them from a file would not make it faster.
- **Moving a player by hand.** Backup file or code, on the grown-ups' page.
- **Merging.** `KV.Engine.merge(a, b)` makes one player out of two devices: keys on either side count, history is kept, a restart counts for both,
  unless it is undone.
  Tested in `tests.html#merge`. Any storage service can use it.
- **The server side as a draft.** `server/supabase.sql`: two tables with access rules. Never run yet.

## Privacy first: only the family can read what is stored

Decided by the owner on 26 December 2026: good privacy guarantees from the start. So saves are locked on the device **before** they are sent, with a key
that never reaches any server. Whoever runs the storage, we included, sees only noise. Merging two devices already happens in the game, so the
server never needs to read anything.

**How several devices share one key.** This is a solved problem; Firefox Sync and Excalidraw work on the same principles.

1. The first device makes a random **family code**, for example `7KQ2-M9XD-...` (28 signs, about 137 bits, never chosen by a person).
2. From the code the device works out three things that cannot be worked out from each other (HKDF, with a different label for each): an **address** that
   says where the save lies, a **pass** that proves the right to change it, and the **key** that locks it (AES-GCM, 256 bits).
3. The server gets the address, the pass (it keeps only a hash of it) and the locked save. Never the code, never the key.
4. A second device scans a QR code on the first one, or somebody types the code. It works out the same three things, fetches, unlocks and merges.
   In a QR link the code stands after `#`, a part of the address that browsers do not send. The game removes it from the address bar at once.

Tried on 26 December in Edge and Chrome with what the browser has built in, no library: a made-up, irregular history of 6,000 answers went from 256 KB to 53 KB
(packed, then locked) in about 20 ms, and opened in 7 ms on a second "device". Another family's code, one changed bit, and a save moved to another player were all
refused. It is a trial outside the game, not part of it yet.

**What the family must know, in plain words**

- **Whoever has the code can read and change the saves.** Keep it like a house key.
- **Nobody can recover a lost code, not even we.** As long as one device still has the players, it can make a new code. The start offers a card to print and
  a backup file. If every device, the card and the backups are gone, so is the progress.
- **A lost or sold device:** make a new code on another one. The saves are locked again under the new key and the old copy is deleted.

**What encryption does not hide or solve, and we say so**

- The storage service still sees the internet address, the times, roughly how large a save is (rounded up to steps of 4 KB) and how many there are.
- The page itself is what does the locking. Somebody who took over the page could change it. So: open source, no code from other sites, and
  the page and the storage at two different companies.
- A device that is unlocked shows everything, just as today: the saves and the code lie on it.
- Locked data about a child may still count as personal data; the rules on this are being revised in the EU. We treat it as such: notice, consent, delete.

Later, for comfort: unlocking with a passkey (face, finger or PIN) instead of typing the code. The browser part it needs (WebAuthn PRF) works in some
combinations of device and browser and not in others, so it may be added beside the code but never replace it.

Sources: [Firefox Sync](https://hacks.mozilla.org/2018/11/firefox-sync-privacy/), [Excalidraw](https://plus.excalidraw.com/blog/end-to-end-encryption),
[passkeys and PRF](https://www.corbado.com/blog/passkeys-prf-webauthn), [the EU court on pseudonymised data](https://www.cliffordchance.com/insights/resources/blogs/talking-tech/en/articles/2025/09/pseudonymized-data-after-edps-v-srb.html).

## How a family adds a device: three ways

Asked for by the owner on 26 December: friendly, safe, and as cheap as possible for now. The saves are locked in the same way in all three.

| | 1. A parent device (proposed) | 2. A parent device with a passkey | 3. E-mail login |
|---|---|---|---|
| What the grown-up does | Holds the family key on their phone or computer. Shows a QR code; the child's device scans it and is in | The same, but face, finger or PIN brings the key to their other devices | Types an address, then a six-digit code, **and** still needs the family key to unlock the saves |
| If the parent device is lost | Any other device of the family, or the printed card | The passkey itself, where it is copied between the grown-up's devices; otherwise as in 1 | A new login by e-mail; the saves still need another device or the card |
| Cost | Nothing at our size | Nothing at our size | A domain each year and a mail service |
| We store | Locked saves | Locked saves | Locked saves and parents' addresses |
| Weak side | The card must be kept | Does not work on every device and browser yet | Most work, most personal data |

**Proposed: 1 now, 2 as an extra when it works widely, 3 only if families ask for it.** "Parent device" means the one that shows the code, opened with the same press and
hold as the grown-ups' page. Honestly: that keeps small children out, not a determined older one, so the page asks before anything is removed or the code is changed.

## Which service: Cloudflare now looks better than Supabase

Supabase came first because a lost login could be recovered by e-mail. With saves only the family can read, e-mail brings back the login but not the
content, so that advantage is gone, while the addresses, the mail provider and the weekly pause remain. **Proposed: Cloudflare Workers with a D1
database locked to the EU** (`--jurisdiction=eu`, which can only be set when it is made), a family code and no e-mail. The owner has not decided yet.
The server becomes very small: fetch, store and delete a locked parcel at an address, with a limit on how often and how much.

| | Supabase | Cloudflare Workers + D1 (proposed) |
|---|---|---|
| How it feels | A grown-up types an e-mail address and gets a six-digit code | A long family code, no e-mail at all |
| Free | 50,000 users a month, 500 MB, 5 GB traffic, 2 projects | 5 GB in all, 500 MB in each database, 100,000 requests and 100,000 written rows a day |
| Personal data | The grown-up's e-mail address, and locked saves | Only locked saves |
| If the code is lost | A new login by e-mail, but the saves stay locked without the family code | A device that still has the players makes a new code; otherwise gone |
| Work for us | Little: login and access rules exist | We write and guard the server ourselves |
| Weak side | **Paused after about a week with little use**; the owner presses Resume, within a year. No automatic backups; the saves on each device remain the original. Needs a mail provider and a domain | When a daily limit is reached, saving stops until midnight UTC; the game goes on. We must stop abuse ourselves |

Neither gives open-source projects anything extra that we could confirm; the free level is the same for all. Set aside: Firebase (login only in the
USA), Appwrite (pauses too, and its open-source plan wants 100 stars), Neon (login across two web addresses is not supported yet).

How far 500 MB goes: the longest save, 6,000 answers, is about 53 KB when packed and locked [measured], so roughly 9,000 such players in each database [worked out].

Sources: [prices](https://supabase.com/pricing), [pausing](https://supabase.com/docs/guides/platform/free-project-pausing),
[regions](https://supabase.com/docs/guides/platform/regions), [own mail provider](https://supabase.com/docs/guides/auth/auth-smtp),
[D1 limits](https://developers.cloudflare.com/d1/platform/limits/), [D1 prices](https://developers.cloudflare.com/d1/platform/pricing/), [D1 in the EU](https://developers.cloudflare.com/d1/configuration/data-location/), [Neon's plan](https://neon.com/docs/auth/roadmap),
[Appwrite for open source](https://appwrite.io/docs/advanced/platform/oss), [Firebase and privacy](https://firebase.google.com/support/privacy).

## What only the owner can do

1. Decide between the three ways above. The first two fit Cloudflare, the third Supabase. Saves are locked either way.
2. Settle the web address first. Saved games belong to it.
3. Then create the account, read and accept the terms, turn on two-step login. **Not needed yet**: the game's part is built and tested first.
4. Look at the terms for a free children's game, and ask in writing if anything is unclear.
5. Set the server up from the instructions that will come with it. Never hand over a password or a secret key.

If it becomes Supabase after all: a project in North EU (Stockholm), a mail provider and a domain, and `server/supabase.sql` changed so that it stores locked
parcels instead of readable saves.

## What must hold when we connect it

- Off until a grown-up turns it on, on each device: `KV.service({ id: 'sync', ... })` and `KV.may('sync')`. Not one request before that. The game is complete without it.
- Nothing readable leaves the device. A test checks that what is sent contains neither the code, the key, a name nor any readable word.
- Only a grown-up turns it on. A box that is not ticked beforehand: "I am their parent or guardian and agree that their progress is stored". Children
  under 13 need that consent [in Sweden](https://www.imy.se/verksamhet/dataskydd/det-har-galler-enligt-gdpr/introduktion-till-gdpr/personuppgifter/personuppgifter-om-barn/), elsewhere in the EU up to 16,
  and in South Africa [under 18](https://inforegulator.org.za/). So we ask for a guardian's consent for every child.
- A short privacy notice before signing up. Buttons for: show the code, make a new code, download everything, delete one player, delete everything. Local play goes on afterwards.
- Stored: an address made from the code, and locked parcels. The save inside is sent **without `name`**: the name stays on the device, as the grown-ups'
  page promises; `merge` keeps the local one, and a new device asks for it. Never a surname, birth date, photo, voice or school. No analytics.
- Sent when a session ends or every few minutes. Update only if `rev` is the one last seen, otherwise fetch, merge and try again.
- A player this device has seen on the server and who is now missing there was deleted: stop sending that player, keep the local copy, and never put it
  back unless a grown-up asks.
- Restarts are compared by the clock of each device. Measure each device's difference from the server's time first, and use it for new history rows and `since`.
- Restarts and undos that cross on two devices do not always end up the same. `verify.html#laws` goes through every short sequence and keeps the four
  laws that fail marked OPEN: a restart that was cleared may let a key come back, an undo on one device may not reach the other, and fetching after a
  restart takes the undo away. Merging without crossing restarts holds in every case. Mend these four before syncing is switched on.
- Deleting is real: the parcels go at once. A parcel nobody has fetched or changed for a long time (say two years) goes by itself, and the notice says so.
- Before other families are invited: two test families, and A cannot read, change or delete anything of B. Somebody who knows cryptography reads the code.
- This list is practical advice, not legal advice.
