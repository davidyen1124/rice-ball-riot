# Development

Vite + TypeScript + three.js, no framework. Dev 5320, preview 5321.

| File | What |
|---|---|
| `src/ink.ts` | the press: G-buffer → halftone, ink lines, backgrounds, focus lines |
| `src/stage.ts` | set, cast, camera, inset panels, grips |
| `src/rig.ts`, `src/poses.ts` | skinned people, IK arms, `grab` (the object leads) and `carry` (the hand leads) |
| `src/kitchen.ts`, `src/props.ts`, `src/balls.ts`, `src/fx.ts` | things, 湯圓 physics, flour, steam, water, 3D sound words |
| `src/story.ts` | the eight chapters | 
| `src/show.ts` | waits, speech, touch, pokes, kept panels |
| `src/ui.ts` | balloons, button, cards, contents |
| `src/comic.ts` | the last page |
| `src/sound.ts` | voices with lip levels, music, recorded and synthesized effects |

**People:** `node Tools/people.mjs [name]` sculpts chef, Grandma, dough mask and so on as distance fields → `public/m/*.bin`.
**Art:** `art/manifest.mjs` + `Tools/art.mjs`; originals in `art/raw`.
**Voices:** text in `Tools/lines.mjs`, casting and cuts in `Tools/cast.json`, `node Tools/voices.mjs`. The key is read from the home config at build time and is never in this repo.
- eleven_v4 often says a short line twice. Transcribe every new clip and compare it with the text before shipping it.
**Crowd:** `node Tools/crowd.mjs` stacks 50 voices → `public/audio/v/crowd.m4a`.
**Fonts:** run `zsh Tools/fonts.sh` after any change of words; `npm run check` fails if a character is missing.
**Link picture and icons:** `node Tools/cover.mjs`, from the page itself.
**Looking:** `node Tools/play.mjs <chapter> 402x712@2` plays a chapter and saves the pictures; `node Tools/look.mjs` poses the stage.

**Hosting:** Cloudflare Pages, project `riceballriot`, connected to this repository. Every push to `main` runs `npm run check && npm run build` there and publishes `dist/`; if either fails, the last good version stays up. `.node-version` picks the Node version. `public/_headers` keeps the site out of search engines; remove that line, the robots meta tag and `robots.txt` to be found.

**Not in the repository** (`.gitignore`): the voice takes and music drafts (`.local/`), the full typeface (`art/fonts/goround.ttf`, [Chiron GoRound TC](https://github.com/chiron-fonts/chiron-go-round-tc)) and the Python for `Tools/fonts.sh` (`.venv/` with fontTools and brotli). You only need them to change words, voices or music.
