# Home banner film

The home page banner is a 3D scene rendered to still frames. The site only plays the frames
(`public/film/home-1/`, played by `src/components/site/FilmHero.tsx`); nothing here runs on the site.

| File | What it holds |
| --- | --- |
| `src/art.js` | Logo, LED wall, van wrap, stall graphics, walker board. **Change text here.** |
| `src/stage.js`, `src/stall.js`, `src/street.js` | The three scenes: objects, light, camera path, timing |
| `src/engine.js` | The renderer (each frame is the average of 28 samples) |
| `render.cjs`, `capture.cjs`, `encode.mjs` | Render all frames, render single frames, make the WebP files |

## Rendering again

Work in this folder. It needs Chrome, Node and a graphics card; all frames take about 20 minutes.

1. `npm init -y && npm i three@0.170` (kept out of the site's own packages)
2. Fill `assets/`:
   - `assets/hdri/`: `shanghai_riverside.hdr`, `dancing_hall.hdr`, `wide_street_01.hdr` (4k, polyhaven.com)
   - `assets/tex/`: `brushed_concrete`, `asphalt_02`, `concrete_floor_worn_001` as `<name>_diff.jpg`, `_nor_gl.jpg`, `_rough.jpg` (2k, polyhaven.com)
   - `assets/ph/`: `node get-models.cjs potted_plant_01 potted_plant_02 modern_arm_chair_01 modern_coffee_table_01`
   - `assets/av/`, `assets/anim/`: `get-people.cjs` (needs ffmpeg), with the names used in the three scene files
   - `assets/van/van.glb`: the truck model credited below
   - `assets/font/pjs.ttf`: Plus Jakarta Sans variable font
3. Test one frame: `node capture.cjs 1600 900 28 test stage:0.8` (saved in `out/test/`)
4. `node render.cjs desk` and `node render.cjs phone`. Frames that exist are skipped; delete the ones you want again.
5. From the project root: `node scripts/banner-film/encode.mjs scripts/banner-film/out`. Browsers keep the frames for a year,
   so use a new folder name (`home-2`) here and in `FilmHero.tsx` when the film changes.

## Credits and licences

- "LCT 3000 '07 - Low poly model" by Daniel Zhabotinsky, CC BY 4.0, changed (repainted, branded):
  https://sketchfab.com/3d-models/lct-3000-07-low-poly-model-3be03b6a43aa41898c9ca806b8787052 . This licence **requires the credit**; it is in `public/film/credits.txt`.
- People and motions: Microsoft Rocketbox, MIT licence.
- Surroundings, ground textures, furniture, plants: Poly Haven, CC0.
- Plus Jakarta Sans: SIL Open Font License.
