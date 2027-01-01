// Brings the client's own photos into public/gallery: clear names, turned upright, web size, and cropped where a phone
// or GPS camera printed its stamp. Run: node scripts/import-photos.mjs "<folder with About Us, Branding, Events ...>" [photo name ...]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const [from, ...only] = process.argv.slice(2);
const WA = "WhatsApp Image 2026-12-31 at ";
/** name: [file, [left, top, right, bottom] kept, as parts of the photo] */
const PHOTOS = {
  "about-stage-wide": ["About Us/DInesh anna Image.jpg.jpeg"],
  "about-stage-tall": ["About Us/DInesh anna Image 2.jpeg"],

  "act-taco-bell-van": ["Brand Activation/11.jpeg"],
  "act-taco-bell-street": ["Brand Activation/" + WA + "1.18.52 AM1.jpeg", [0, 0, 0.85, 1]],
  "act-taco-bell-highway": ["Brand Activation/" + WA + "1.18.52 AM.jpeg"],
  "act-prince-boards": ["Brand Activation/Photo from Sam(1).jpg", [0, 0, 1, 0.725]],
  "act-prince-boards-street": ["Brand Activation/Photo from Sam(2).jpg", [0, 0.2, 1, 0.825]],
  "act-madhavaram-boards": ["Brand Activation/Photo from Sam(5).jpg", [0, 0, 1, 0.765]],
  "act-madhavaram-boards-close": ["Brand Activation/Photo from Sam(7).jpg", [0, 0, 1, 0.81]],
  "act-milkshake-kiosk": ["Brand Activation/Photo from Sam(10).jpg"],
  "act-campa-team": ["Brand Activation/Photo from Sam(3).jpg"],
  "act-polycab-desk": ["Brand Activation/Photo from Sam(4).jpg"],
  "act-reebok-store": ["Brand Activation/Photo from Sam(6).jpg", [0, 0, 1, 0.64]],
  "act-indusind-promo": ["Brand Activation/Photo from Sam(8).jpg", [0, 0, 1, 0.8]],
  "act-utt-team": ["Brand Activation/Photo from Sam(9).jpg"],
  "act-timeless-homes-team": ["Brand Activation/Photo from Sam.jpg"],
  "act-tata-backdrop": ["Brand Activation/hg.jpeg"],
  "act-tata-backdrop-side": ["Brand Activation/hjj.jpeg"],

  "br-provident-wall": ["Branding/11.jpeg"],
  "br-provident-hoarding": ["Branding/vczx.jpeg"],
  "br-kajaria-studio": ["Branding/" + WA + "12.11.55 AM.jpeg"],
  "br-site-hoardings": ["Branding/aa.jpeg"],
  "br-kajaria-vitronite-wall": ["Branding/cc.jpeg"],
  "br-kajaria-vitronite-slabs": ["Branding/gffgfgf.jpeg", [0, 0, 1, 0.9]],
  "br-kajaria-vitronite-outdoor": ["Branding/kjkjk.jpeg"],
  "br-kajaria-vitronite-pillar": ["Branding/xcxcxz.jpeg", [0, 0, 1, 0.92]],
  "br-kajaria-screen": ["Branding/jhkjhg.jpeg"],
  "br-eternity-letters": ["Branding/cvh.jpeg"],
  "br-eternity-facade": ["Branding/ssdsd.jpeg"],
  "br-uni-terra": ["Branding/gfhgf.jpeg"],
  "br-malabar-tower": ["Branding/ccc.jpeg"],
  "br-malabar-tower-close": ["Branding/uy.jpeg"],
  "br-malabar-bridge": ["Branding/fdsf.jpeg", [0, 0, 1, 0.88]],
  "br-malabar-bridge-close": ["Branding/fasdfas.jpeg"],
  "br-malabar-escalators": ["Branding/zzz.jpeg", [0, 0, 1, 0.88]],
  "br-malabar-mall": ["Branding/hgh.jpeg"],
  "br-malabar-atrium": ["Branding/sddd.jpeg"],
  "br-malabar-arch": ["Branding/jkjk.jpeg"],
  "br-viveks-facade": ["Branding/ghh.jpeg"],
  "br-viveks-building": ["Branding/kkk.jpeg"],
  "br-crocs-facade": ["Branding/lklk.jpeg", [0, 0, 1, 0.9]],
  "br-crocs-counter": ["Branding/kjkj.jpeg"],
  "br-crocs-counter-side": ["Branding/lklklk.jpeg"],
  "br-crocs-checkout": ["Branding/kjkllkj.jpeg", [0, 0, 1, 0.945]],

  "ev-hp-technovision": ["Events/1232.jpeg"],
  "ev-accenture-red-carpet": ["Events/" + WA + "12.27.12 AM.jpeg", [0, 0, 1, 0.89]],
  "ev-melbourne-seminar": ["Events/" + WA + "12.27.12 AM1.jpeg"],
  "ev-dalmia-stage": ["Events/" + WA + "12.27.14 AM.jpeg"],
  "ev-dalmia-hall": ["Events/etew.jpeg"],
  "ev-mufg-awards": ["Events/" + WA + "12.27.14 AMrtre.jpeg"],
  "ev-mufg-dance": ["Events/jewew.jpeg"],
  "ev-mufg-hall": ["Events/rklynrelkn.jpeg"],
  "ev-mufg-lights": ["Events/ere.jpeg"],
  "ev-ada-hall": ["Events/" + WA + "12.27.22 AM.jpeg"],
  "ev-ada-stage": ["Events/hcgfx.jpeg"],
  "ev-ada-photo-booth": ["Events/vbvhj.jpeg"],
  "ev-kirloskar-wide": ["Events/" + WA + "12.27.23 AM.jpeg"],
  "ev-kirloskar-stage": ["Events/dfasd.jpeg"],
  "ev-kirloskar-purple": ["Events/fdsafs.jpeg"],
  "ev-baazar-festive-meet": ["Events/" + WA + "12.27.27 AM.jpeg", [0, 0, 1, 0.88]],
  "ev-malabar-opening": ["Events/bnb.jpeg"],
  "ev-malabar-entrance": ["Events/jhjh.jpeg"],
  "ev-malabar-csr": ["Events/bvb.jpeg"],
  "ev-rigging": ["Events/cbc.jpeg"],
  "ev-led-stage": ["Events/ccghd.jpeg"],
  "ev-brides-standee": ["Events/cvbcbv.jpeg"],
  "ev-brides-standee-outdoor": ["Events/xcc.jpeg"],
  "ev-brides-stage": ["Events/mnmn.jpeg"],
  "ev-brides-audience": ["Events/cxcvx.jpeg"],
  "ev-brides-screening": ["Events/xvxcvc.jpeg"],
  "ev-crif-gala": ["Events/vxnxf.jpeg"],
  "ev-crif-gala-wide": ["Events/cxc.jpeg"],
  "ev-snowflake-audience": ["Events/dfda.jpeg"],
  "ev-snowflake-hall": ["Events/xvbx.jpeg"],
  "ev-snowflake-build-hall": ["Events/fadf.jpeg"],
  "ev-snowflake-build-booth": ["Events/fadsf.jpeg"],
  "ev-volvo-25": ["Events/eee.jpeg", [0, 0, 1, 0.88]],
  "ev-bollywood-night": ["Events/ghghd.jpeg"],
  "ev-bollywood-lights": ["Events/fhh.jpeg"],
  "ev-christmas-band": ["Events/gcghc.jpeg"],
  "ev-christmas-singer": ["Events/xvx.jpeg"],
  "ev-concert-hall": ["Events/ghdhgd.jpeg"],
  "ev-harro-hofliger": ["Events/ghf.jpeg"],
  "ev-schneider-innovation-day": ["Events/hgdhf.jpeg"],
  "ev-tata-corner": ["Events/zddssdf.jpeg"],

  "st-remedies": ["Stalls/1.jpeg"],
  "st-tenco": ["Stalls/2.jpeg"],
  "st-3m": ["Stalls/3.jpeg"],
  "st-elcon": ["Stalls/4.jpeg"],
  "st-tricolite": ["Stalls/5.jpeg"],
  "st-hpl": ["Stalls/6.jpeg"],
  "st-essrl": ["Stalls/7.jpeg"],
  "st-holard": ["Stalls/8.jpeg"],
  "st-dr-reddys": ["Stalls/9.jpeg"],
  "st-u-flex": ["Stalls/" + WA + "12.17.36 AM.jpeg"],
  "st-campa-bison": ["Stalls/" + WA + "12.26.48 AM.jpeg"],
  "st-home-fest-desk": ["Stalls/cdd.jpeg"],
  "st-kvb-front": ["Stalls/kh.jpeg"],
  "st-kvb-square": ["Stalls/jjh.jpeg"],
  "st-kvb-centre": ["Stalls/jh.jpeg"],
  "st-kvb-angle": ["Stalls/gff.jpeg"],
  "st-kvb-corner": ["Stalls/dff.jpeg"],
  "st-kvb-side": ["Stalls/lklkk.jpeg"],
  "st-kvb-open-side": ["Stalls/ffg.jpeg"],
};

mkdirSync("public/gallery", { recursive: true });
const list = Object.entries(PHOTOS).filter(([name]) => !only.length || only.includes(name));
await Promise.all([0, 1, 2, 3].map(async (lane) => {
  for (let i = lane; i < list.length; i += 4) {
    const [name, [file, keep = [0, 0, 1, 1]]] = list[i];
    const { data, info } = await sharp(join(from, file)).rotate().toBuffer({ resolveWithObject: true });
    const [l, t, r, b] = keep;
    await sharp(data)
      .extract({ left: Math.round(l * info.width), top: Math.round(t * info.height), width: Math.floor((r - l) * info.width), height: Math.floor((b - t) * info.height) })
      .resize({ width: 2200, height: 2200, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 84, mozjpeg: true })
      .toFile(`public/gallery/${name}.jpg`);
  }
}));
console.log(`${list.length} photos`);
