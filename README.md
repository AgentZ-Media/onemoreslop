# One More Slop

One button, one AI, 8.3 billion people online. Press it and see how many are left. A bilingual (German and English) browser game about AI slop: **[onemoreslop.com](https://onemoreslop.com)**

![One More Slop](public/share.jpg)

You order pictures, pictures bring likes, likes buy more fingers. Every upgrade drives another group of people off the internet. Somewhere along the way an assistant called Kai moves in, and then he starts building websites. Four endings, about 20 to 30 minutes, no account.

## Run locally

Node.js 24 and npm. No API keys, no database, no framework: TypeScript, CSS and Vite.

```sh
npm ci
npm run dev
```

- `npm run build` type-checks and writes the static site to `dist/`, with `/de/` and `/en/` as pages of their own.
- `npm test` plays the first act like an impatient person, in an installed headless Chrome while the dev server runs. Options: `-- --mobile`, `--shots=folder`, `--at=nudel --film=0.5`.
- The dev server accepts `?s=4` (speed), `?l=1000` (likes), `?at=<upgrade>`, `?at=tip`, `?at=act2`, `?end=gut|viel|kai|weg` and `?lang=en`.

## Where things are

| | |
|---|---|
| `src/data.ts` | Pictures, upgrades, prices, spoken lines |
| `src/main.ts` | The machine: button, pictures, shop |
| `src/shows.ts` | What happens when something is bought |
| `src/crowd.ts` | The people. All of them |
| `src/feed.ts`, `comment.ts`, `chats.ts`, `people.ts` | Three platforms, their comments, and gravity |
| `src/answers.ts` | The chatbot |
| `src/pile.ts`, `noodles.ts` | Everything that can be thrown or pulled |
| `src/kai.ts`, `creature.ts` | Kai |
| `src/act2.ts`, `agent.ts`, `sites.ts`, `tree.ts` | The second act |
| `src/ends.ts`, `poster.ts` | The endings and the picture to share |

Texts sit next to the code that uses them, as `tr('Deutsch', 'English')`.

Pictures, voices and sounds were generated beforehand and are part of the repository. The scripts in `scripts/` recreate them and cost credits. Nothing is generated while playing. No input leaves the browser, and the save stays in its local storage.

## Hosting

Static files on Cloudflare Workers, see `wrangler.jsonc`. `server/index.js` only redirects to one address and serves videos in pieces for Safari. `npm run deploy` builds and publishes.

## Licenses

The code is MIT licensed. Generated media and the AgentZ Media and One More Slop branding are not covered by it. The fonts Bagel Fat One, Schibsted Grotesk, Bricolage Grotesque, JetBrains Mono and Grand Hotel are bundled under the SIL Open Font License, see `public/fonts/`.
