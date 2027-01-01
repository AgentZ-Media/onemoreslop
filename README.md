# One More Slop

One button, one AI, 8.3 billion people online. Press it and see how many are left. A bilingual (German and English) browser game about AI slop: **[onemoreslop.com](https://onemoreslop.com)**

![One More Slop](public/share.jpg)

You order pictures, pictures bring likes, likes buy more fingers. Every upgrade drives another group of people off the internet. Down in the cellar the graphics cards pile up. An assistant called Kai grows a skill tree inside his head, builds websites, shoots videos, makes games and has opinions about all of it. 16 endings, and after each of them the next model starts, stronger and slightly different. A few hours for the first one, no account.

## Run locally

Node.js 24 and npm. No API keys, no framework, and a database only if you want statistics: TypeScript, CSS and Vite.

```sh
npm ci
npm run dev
```

- `npm run build` type-checks and writes the static site to `dist/`, with `/de/` and `/en/` as pages of their own.
- `npm test` lets 6 impatient robots press everything they can see, in an installed headless Chrome while the dev server runs (`PORT=5173`). Own starting points: `node tests/monkey.mjs "?at=kram" "?at=video-in&lang=en|phone"`.
- The dev server accepts `?fresh=1` (new game without touching the save), `?s=4` (speed), `?l=1000` (likes), `?at=<upgrade>` (right before that purchase), `?at=keller-in|web-in|video-in|spiel-in` (inside an area), `?end=<ending>`, `?stats=1` and `?lang=en`.

## Where things are

| | |
|---|---|
| `src/eco.ts`, `goods*.ts`, `skills.ts` | The arithmetic, upgrades, skills. No page in here, the tests read it in plain node |
| `src/data.ts`, `pics.ts`, `deck.ts`, `facts.ts` | Pictures, their texts and mistakes, and which one comes next |
| `src/main.ts`, `shows.ts`, `stagings.ts` | The first area: button, pictures, what happens after a purchase |
| `src/hub.ts`, `shop.ts` | Doors between the areas, income, the shop |
| `src/brain.ts`, `gym.ts` | The skill tree in Kai's head and the training room between 2 models |
| `src/keller*.ts`, `act2.ts` and `wall.ts`, `video*.ts`, `spiel.ts` and `spiele/` | Cellar, websites, videos, games |
| `src/film.ts`, `beats.ts`, `mail.ts` | The silent film at the start, decisions, letters |
| `src/feed.ts`, `apps/`, `people.ts` | The platforms and everybody on them |
| `src/ways.ts`, `exit.ts`, `end/` | When which ending is open, the corridor, the endings |
| `src/audio.ts` | Voices wait for each other, music, noises |
| `src/marks.ts`, `small.ts` | Speed: classes on the body instead of `body:has(...)`, small copies of pictures unpacked in the background. Please keep both habits |

Texts sit next to the code that uses them, as `tr('Deutsch', 'English')`.

Pictures, voices and sounds were generated beforehand and are part of the repository. The scripts in `scripts/` recreate them and cost credits. Nothing is generated while playing. No text input leaves the browser, and the save stays in its local storage.

## Hosting

Static files on Cloudflare Workers, see `wrangler.jsonc`. `server/index.js` redirects to one address, serves videos in pieces for Safari, gives shared links a preview of their own and keeps the statistics. `npm run deploy` builds and publishes.

## Statistics

Anonymous totals: a number per day, event and language, in one D1 table (`server/schema.sql`). No cookies, no identifiers, no IP addresses, no single visits. What may be counted stands in `server/keys.ts`; the browser part is `src/stats.ts` and stays silent for Do Not Track, Global Privacy Control and the switch on the privacy page. There is no admin area, only a tool.

They run with the next deploy. The database `onemoreslop` is stored in the EU and already has its table. Play for a minute after a deploy, then `npm run stats`. To run a copy of your own, put your own database into `wrangler.jsonc`:

1. `npx wrangler login`
2. `npx wrangler d1 create onemoreslop --jurisdiction eu`, then put the printed id into `wrangler.jsonc`.
3. `npx wrangler d1 execute onemoreslop --remote --file server/schema.sql`
4. `npm run deploy`

Without the 3 lines below “Statistics” in `wrangler.jsonc` the site works as well, and nothing is counted.

`npm run stats` prints today, 7 days and the total, how far new players get, endings, decisions, and how many people arrived through each shared link. `-- --all` prints whole lists, `-- --html` also writes `.media/stats.html`, `-- --local` reads the local test database.

- **Links.** `/de/?ende=gut` and `/en/?end=gut` belong to an ending, `?bild=` and `?pic=` to a picture, `?seite=1` and `?page=1` to the game itself. Opening one is counted, then the parameter leaves the address.
- **New visitors** are those without a save. Whoever leaves before the first picture or starts over counts as new again. A page that was open within the last 30 minutes is the same visit.
- **Abuse.** The server only accepts reports from its own pages, only known keys, and at most as much as a person can do in a minute. Cloudflare's rate limiter allows 60 reports per address and minute; the address stays in its memory for that minute and is never stored. Somebody determined can still inflate the numbers. That is the price of not knowing who anybody is.
- **After 2 years** a monthly job deletes old days.
- **New content.** `npm run build` reads the ids of offers, skills, endings and pictures from the game. New decisions have to be added to `beats` in `server/keys.ts`. `?stats=1` on the dev server prints what would be sent and warns about unknown keys.

## Licenses

The code is MIT licensed. Generated media and the AgentZ Media and One More Slop branding are not covered by it. The sounds and the 2 pieces of music listed in `.gitignore` are licensed from Envato and may not be passed on as files, so they are not in this repository. A clone runs without them, those moments are just silent. `npm run deploy` stops when they are missing. The fonts Bagel Fat One, Schibsted Grotesk, Bricolage Grotesque, JetBrains Mono and Grand Hotel are bundled under the SIL Open Font License, see `public/fonts/`.
