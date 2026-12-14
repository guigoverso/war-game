'use strict';
// ---------- Bandeira da mini-facção local e do bando (feature 17, T3; só no mundo novo) ----------
// Mesma grade 32x20 das bandeiras de facção (factions.js: FAC_FLAGS, facDraw), mas com fundo creme (mini-facção) ou preto (bandidos) e o emblema em tom apagado
// (cores em MINIFAC.flagMini/flagBand, minifac-modifiers.js). Nenhuma facção usa branco nem preto, então a bandeira nunca se confunde com a de uma facção.

// Pixels da bandeira: o desenho `idx` de FAC_FLAGS na cor `fg` sobre o fundo (-1).
function mfFlagPx(idx, fg) {
  const a = new Array(FAC_W * FAC_H).fill(-1);
  FAC_FLAGS[idx % FAC_FLAGS.length].forEach((row, y) => {
    for (let x = 0; x < 8; x++) if (row[x] === '#') for (let dy = 0; dy < 4; dy++) for (let dx = 0; dx < 4; dx++) a[(y * 4 + dy) * FAC_W + x * 4 + dx] = fg;
  });
  return a;
}
const MF_FLAG_CACHE = {};
// Endereço da imagem da bandeira da ficha `m` (mfOf): a do bando se `bandido`, senão a da mini-facção. `cell` = pixels por quadrinho (padrão 2).
function mfFlagURL(m, bandido, cell) {
  cell = cell || 2; const C = bandido ? MINIFAC.flagBand : MINIFAC.flagMini, idx = bandido ? m.fb : m.fl, k = (bandido ? 'b' : 'm') + idx + ':' + cell;
  if (MF_FLAG_CACHE[k]) return MF_FLAG_CACHE[k];
  const cv = document.createElement('canvas'); cv.width = FAC_W * cell; cv.height = FAC_H * cell;
  facDraw(cv.getContext('2d'), mfFlagPx(idx, C.fg), C.bg, cell);
  return (MF_FLAG_CACHE[k] = cv.toDataURL());
}
// Dono mostrado na caixa de informações do tile (mapa mundi) quando o tile é neutro ou de bandidos e tem mini-facção: {name, flag}; null se não tem.
function mfOwnerInfo(G, id) {
  const f = mfInfo(G, id); if (!f) return null;
  const o = tileOwner(wtKey(id), null); if (!mfActiveOwner(o)) return null;
  return { name: f.bandido ? txtMfOwnerBand(f) : txtMfOwnerMini(f), flag: mfFlagURL(f, f.bandido, 2) };
}
