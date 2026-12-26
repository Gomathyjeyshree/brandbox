// Builds the logo files the site shows from the original artwork (public/brand/brandbox-logo.png).
// Colours are left exactly as they are; the only addition is white inside the cube.
//   brandbox-logo.webp  the full logo
//   brandbox-mark.webp  the cube on its own
// Run: node scripts/make-logo.mjs
import sharp from "sharp";

const W = 1283, H = 299, MARK = 266;
const webp = { quality: 95, alphaQuality: 100 };
const core = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><polygon points="133,45 225,99 225,201 133,253 41,201 41,99" fill="#fff"/></svg>`);

const logo = await sharp(core).composite([{ input: "public/brand/brandbox-logo.png" }]).png().toBuffer();
await sharp(logo).resize(600, 140, { fit: "fill" }).webp(webp).toFile("public/brand/brandbox-logo.webp");
await sharp(await sharp(logo).extract({ left: 0, top: 0, width: MARK, height: H }).png().toBuffer())
  .resize(300, 300, { fit: "contain", background: "#0000" }).webp(webp).toFile("public/brand/brandbox-mark.webp");
