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

## The choice: Supabase, in Stockholm

| | Supabase (first choice) | Cloudflare Workers + D1 (second) |
|---|---|---|
| How it feels | A grown-up types an e-mail address and gets a six-digit code | A long family code, no e-mail at all |
| Free | 50,000 users a month, 500 MB, 5 GB traffic, 2 projects | 5 GB in all, 500 MB in each database |
| Personal data | The grown-up's e-mail address and the saves | Only the saves, which can be encrypted |
| If the code is lost | A new code by e-mail | The copy is gone |
| Work for us | Little: login and access rules exist | We write and guard the server ourselves |
| Weak side | **Paused after about a week with little use**; the owner presses Resume, within a year. No automatic backups; the saves on each device remain the original. Needs a mail provider and a domain | A discretionary open-source programme |

Neither gives open-source projects anything extra that we could confirm; the free level is the same for all. Set aside: Firebase (login only in the
USA), Appwrite (pauses too, and its open-source plan wants 100 stars), Neon (login across two web addresses is not supported yet).

How far 500 MB goes: a save grows with its history, up to 6,000 answers or about 250 KB [worked out]. Send a shortened history to the server.

Sources: [prices](https://supabase.com/pricing), [pausing](https://supabase.com/docs/guides/platform/free-project-pausing),
[regions](https://supabase.com/docs/guides/platform/regions), [own mail provider](https://supabase.com/docs/guides/auth/auth-smtp),
[D1 limits](https://developers.cloudflare.com/d1/platform/limits/), [Neon's plan](https://neon.com/docs/auth/roadmap),
[Appwrite for open source](https://appwrite.io/docs/advanced/platform/oss), [Firebase and privacy](https://firebase.google.com/support/privacy).

## What only the owner can do

1. Decide: is it acceptable to hold parents' e-mail addresses so that a lost login can be recovered? If not, take the second choice.
2. Settle the web address first. Saved games and logins belong to it.
3. Create the account, read and accept the terms, turn on two-step login. Make a project in **North EU (Stockholm)**; it cannot be moved later.
4. Ask Supabase in writing whether a hobby project and a children's game with parent accounts are fine on the free level.
5. Choose a mail provider and connect a domain. Change the mail templates so that they show the code instead of a link.
6. Run `server/supabase.sql` and look at the Security Advisor.
7. Hand over two things only: the project's address and the **publishable** key (`sb_publishable_...`). Never the secret key or a password.

## What must hold when we connect it

- Off until a grown-up turns it on, on each device: `KV.service({ id: 'sync', ... })` and `KV.may('sync')`. Not one request before that. The game is complete without it.
- Only a grown-up has an account. A box that is not ticked beforehand: "I am their parent or guardian and agree that their progress is stored". Children
  under 13 need that consent [in Sweden](https://www.imy.se/verksamhet/dataskydd/det-har-galler-enligt-gdpr/introduktion-till-gdpr/personuppgifter/personuppgifter-om-barn/), elsewhere in the EU up to 16,
  and in South Africa [under 18](https://inforegulator.org.za/). So we ask for a guardian's consent for every child.
- A short privacy notice before signing up. Buttons for: download everything, delete one player, delete the account. Local play goes on afterwards.
- Stored: a random id and the save **without `name`**. The name stays on the device, as the grown-ups' page promises; `merge` keeps the local one, and a
  new device asks for it. Never a surname, birth date, photo, voice or school. No analytics.
- Sent when a session ends or every few minutes. Update only if `rev` is the one last seen, otherwise fetch, merge and try again.
- A player this device has seen on the server and who is now missing there was deleted: stop sending that player, keep the local copy, and never put it
  back unless a grown-up asks.
- Restarts are compared by the clock of each device. Measure each device's difference from the server's time first, and use it for new history rows and `since`.
- Deleting the account calls `delete_account()`, which also removes the e-mail address. Try it with the two test accounts.
- Before other families are invited: two test accounts, and family A cannot read, change or delete anything of family B.
- This list is practical advice, not legal advice.
