// Lê legendas .srt e .vtt: [{ s, e, t }] em segundos, em ordem e sem uma por cima da outra.
const fs = require("fs");

function lerLegenda(texto) {
  const seg = (h, m, s, ms) => Number(h || 0) * 3600 + Number(m) * 60 + Number(s) + Number(String(ms).padEnd(3, "0")) / 1000;
  const HORA = /^(?:(\d+):)?(\d{1,2}):(\d{2})[,.](\d{1,3})\s*-->\s*(?:(\d+):)?(\d{1,2}):(\d{2})[,.](\d{1,3})/;
  const out = [];
  for (const bloco of String(texto).replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").split(/\n[ \t]*\n/)) {
    const l = bloco.split("\n"), i = l.findIndex((x) => HORA.test(x.trim()));
    if (i < 0) continue;
    const m = HORA.exec(l[i].trim());
    const t = l.slice(i + 1).join("\n").replace(/<[^>\n]*>|\{\\[^}]*\}/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").trim();
    const s = seg(m[1], m[2], m[3], m[4]), e = seg(m[5], m[6], m[7], m[8]);
    if (t && e > s) out.push({ s, e, t });
  }
  out.sort((a, b) => a.s - b.s);
  out.forEach((c, i) => { if (out[i + 1]) c.e = Math.min(c.e, out[i + 1].s); });
  return out.filter((c) => c.e - c.s > 0.05);
}
// legendas antigas costumam vir na codificação do Windows, não em UTF-8
function abrirLegenda(file) {
  const b = fs.readFileSync(file);
  let t;
  if (b[0] === 0xff && b[1] === 0xfe) t = b.toString("utf16le");
  else { try { t = new TextDecoder("utf-8", { fatal: true }).decode(b); } catch { t = new TextDecoder("windows-1252").decode(b); } }
  return lerLegenda(t);
}
module.exports = { lerLegenda, abrirLegenda };
