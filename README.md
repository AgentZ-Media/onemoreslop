# One More Slop

A bilingual browser clicker about filling the internet with AI-generated posts. Start with one prompt, spend likes on upgrades, and try to find the Generate button as your feed takes over. A full first round takes roughly 31–38 minutes of active play in the pacing simulations. With decisions and estimated reading time, the 1–2 taps per second scenarios run about 38–43 minutes.

![One More Slop](public/share.png)

## Run locally

Use Node.js 24 and npm. No API keys, database or accounts are needed.

```sh
npm ci
npm run dev
```

- `npm test` runs the deterministic gameplay, save validation and pacing tests.
- `npm run build` type-checks and produces the static site in `dist/`.
- `npm run preview` serves the production build locally.
- `npm run test:ui` checks the production build in headless Chrome with touch emulation and twelve viewport sizes. It uses an installed Chrome. To test WebKit, run `npx playwright-core install webkit` and `npm run test:ui -- --webkit`.
- `npm run art` rebuilds the pixel art, favicon and social preview from `scripts/art.mjs`.

The development server has isolated test links. Append `?demo=musik`, `?demo=gesichtsbuch`, `?demo=shrimp`, `?demo=business`, `?demo=video`, `?demo=bot`, `?demo=finale` or `?demo=1` through `?demo=5` to a language URL. These runs do not read or change your saved game. Production builds omit the shortcuts.

## Game and content

The economy and versioned save format are in `src/engine.ts`. Hidden tabs and open dialogs pause the simulation. The start screen lets players choose a local save (default) or a memory-only run. A local run saves on the first generation, on key actions, periodically, and when leaving the page. Turning saving off removes the entry. No prompt text is included in saves. The prompt matches prepared images in the current era locally. It never calls a model.

The root URL chooses a supported browser language, falling back to English. `/de/` and `/en/` are explicit, indexable entries. UI copy lives in `src/i18n.ts`, image descriptions in `src/captions.ts`, upgrade copy in `src/engine.ts`, and the late-game cards in `src/takeover.ts`. For another locale, extend these dictionaries, the metadata in `vite.config.mjs`, language links and sitemap, and supply localized legal pages.

The 57 scheduled encounters in `src/agenda.ts` include the missing cat arc, verification puzzles, business posts, short videos, a music release, and fictional engagement bait. The inbox replays encounters without repeating the reward. Holding the button generates up to two taps per second and stops at interruptions. A deliberate final tap is required. `src/stories.ts` contains messages and questions, `src/reactions.ts` the follow-up prompts and reactions.

Speech is a separate choice. Add an event set to `public/audio/<language>/` and register its directory in `src/sound.ts`. Both current interfaces use the German recording, with subtitles in the selected language. Photos, audio and video are requested only as they appear.

## Static hosting

Build with `npm ci && npm run build`. Serve only `dist/` as Cloudflare static assets with directory index pages, the included 404 page and `_headers`. Preserve the language-specific HTML rather than rewriting all URLs to the root. No Worker code or runtime secrets are needed.

Before a public launch, confirm the operator details, any applicable identification numbers, the processing agreement, retention and cookie settings. Leave analytics, third-party scripts and automatic email obfuscation disabled. Test the live headers, social preview, inline video, audio, downloads and sharing on real iOS and Android devices inside the target social apps.

## Licenses and credits

The source code is MIT licensed. The pre-generated media and the AgentZ Media and One More Slop branding are outside the software license. The simulated feed uses original AI-generated stills, Muse Video clips with fictional characters, German Inworld speech and the original vocal track “Lord of the Fjord” generated using ElevenLabs Music v2 through Higgsfield. The short-form edit includes burned-in English lyrics. No live generation runs during play.

DM Sans and Jersey 10 are bundled locally under the SIL Open Font License. See the [DM Sans notice](public/fonts/dm-sans-license.txt) and [Jersey 10 notice](public/fonts/jersey-10-license.txt).
