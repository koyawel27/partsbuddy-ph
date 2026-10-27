const opentype = require("./opentype.min.js");
const fs = require("fs");
const font = opentype.loadSync(__dirname + "/YoungSerif-Regular.ttf");
const out = { upm: font.unitsPerEm, asc: font.ascender, desc: font.descender, glyphs: {} };
for (const ch of "meron") {
  const g = font.charToGlyph(ch);
  const p = g.getPath(0, 0, font.unitsPerEm);
  const bb = p.getBoundingBox();
  out.glyphs[ch] = { adv: g.advanceWidth, d: p.toPathData(2), bb };
}
// kerning pairs
out.kern = {};
for (const pair of ["me","er","ro","on"]) out.kern[pair] = font.getKerningValue(font.charToGlyph(pair[0]), font.charToGlyph(pair[1]));
out.xh = font.tables.os2.sxHeight;
fs.writeFileSync(__dirname + "/youngserif-meron.json", JSON.stringify(out));
console.log(out.upm, out.xh, out.kern, Object.entries(out.glyphs).map(([k,v])=>k+":"+v.adv+" "+JSON.stringify(v.bb)).join("\n"));
