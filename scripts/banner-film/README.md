# Home banner film

The home page banner is a 3D scene rendered to frames and joined into one looping video per screen shape
(`public/film/home-2/`, played by `src/components/site/FilmHero.tsx`); nothing here runs on the site.

| File | What it holds |
| --- | --- |
| `src/art.js` | Logo, LED wall, stall graphics, arch, flags, walker board. **Change text here.** |
| `src/stage.js`, `src/stall.js`, `src/street.js` | The three scenes: objects, light, camera path |
| `src/timing.js` | Seconds per scene. The chapter times in `FilmHero.tsx` follow from these |
| `src/social.html` | The closing scene: the phone feed for Digital Marketing |
| `src/engine.js` | The renderer (each frame is the average of several samples, 12 by default) |
| `render.cjs`, `capture.cjs`, `encode.mjs` | Render all frames, render single frames, make the videos |

## Rendering again

Work in this folder. It needs Chrome, Node and a graphics card; all frames take one to two hours on a laptop.

1. `npm init -y && npm i three@0.170` (kept out of the site's own packages)
2. Fill `assets/`:
   - `assets/hdri/`: `shanghai_riverside.hdr`, `dancing_hall.hdr`, `wide_street_01.hdr` (4k, polyhaven.com)
   - `assets/tex/`: `brushed_concrete`, `asphalt_02`, `concrete_floor_worn_001` as `<name>_diff.jpg`, `_nor_gl.jpg`, `_rough.jpg` (2k, polyhaven.com)
   - `assets/ph/`: `node get-models.cjs potted_plant_01 potted_plant_02 modern_arm_chair_01 modern_coffee_table_01`
   - `assets/av/`, `assets/anim/`: `get-people.cjs` (needs ffmpeg), with the names used in the three scene files
   - `assets/font/pjs.ttf`: Plus Jakarta Sans variable font
3. Test one frame: `node capture.cjs 1600 900 12 test stage:0.8` (saved in `out/test/`)
4. `node render.cjs desk` and `node render.cjs phone`. Frames that exist are skipped; delete the ones you want again.
5. `node social.cjs` renders the phone feed.
6. From the project root: `node scripts/banner-film/encode.mjs scripts/banner-film/out <path to ffmpeg>`. Browsers keep the
   videos for a year, so use a new folder name (`home-3`) there and in `FilmHero.tsx` when the film changes.

## Credits and licences

- People and motions: Microsoft Rocketbox, MIT licence.
- Surroundings, ground textures, furniture, plants: Poly Haven, CC0.
- Plus Jakarta Sans: SIL Open Font License.
