'use strict';
// ---------- Galeria dos cenários do mundo novo (como cenarios-pois.html; Node puro, só para desenvolvimento) ----------
// Gera cenarios-mundo.html na raiz com um cartão NUMERADO por cenário de MUNDO_SCN (js/ui/mundoscn.js): número, título, descrição e link para abrir o cenário no jogo
// (?mundo=1&auto=1&mute=1&seed=11&...). Sem fotos (pedido do usuário, 2026-12-03). Cenário novo = linha nova em MUNDO_SCN, e rodar de novo.
// Uso: cd tests && node cenarios-mundo.js
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..'), src = fs.readFileSync(path.join(ROOT, 'js/ui/mundoscn.js'), 'utf8');
const list = vm.runInNewContext('(' + src.match(/const MUNDO_SCN = (\[[\s\S]*?\n\]);/)[1] + ')'), base = vm.runInNewContext(src.match(/const MUNDO_SCN_BASE = ('[^']*');/)[1]);
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const html = `<!DOCTYPE html>
<html lang="pt-BR"><head><base href="../"><meta charset="utf-8"><title>Cenários do mundo novo</title>
<style>
body{font-family:sans-serif;background:#1d2128;color:#e8e8e8;margin:20px}h1{font-size:20px}p{max-width:960px;color:#b8c0cc}
.g{display:flex;flex-wrap:wrap;gap:14px}.c{width:420px;background:#2a303a;border-radius:6px;padding:10px 12px}
.c b.n{display:inline-block;min-width:30px;margin-right:6px;padding:2px 6px;border-radius:4px;background:#ffd24a;color:#1d2128;text-align:center}
.c a{color:#ffd24a;font-weight:bold}.c small{color:#9aa4b2;word-break:break-all}
</style></head><body>
<h1>Cenários do mundo novo (?mundo=1)</h1>
<p>Cada cartão (numerado) abre o jogo já no estado a testar (precisa de servidor estático: <code>python -m http.server 8123</code> e abrir <code>http://localhost:8123/cenarios-mundo.html</code>).
Todos têm o modo criativo ligado (<code>auto=1</code>); os de morte usam <code>mortal=1</code> (sem o modo deus). Os parâmetros estão no comentário de <code>js/ui/mundoscn.js</code>.
Gerada por <code>cd tests &amp;&amp; node cenarios-mundo.js</code>.</p>
<div class="g">${list.map((s, i) => `<div class="c"><p><b class="n">${i + 1}</b><a href="index.html?${base + s.q}">${esc(s.t)}</a><br>${esc(s.d)}<br><small>?${base + s.q}</small></p></div>`).join('')}</div></body></html>
`;
fs.writeFileSync(path.join(ROOT, 'cenarios', 'cenarios-mundo.html'), html);
console.log('gerado cenarios-mundo.html com ' + list.length + ' cenários numerados');
