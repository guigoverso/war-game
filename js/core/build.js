'use strict';
// ---------- Identificador da versão em teste (regra do CLAUDE.md, 2026-12-14) ----------
// Aparece na pausa (aba Geral, abaixo da posição) para o usuário saber se está testando a entrega mais recente. A sessão que junta e entrega
// troca o valor a cada entrega (formato '<etapa ou feature>-<lote> AAAA-MM-DD HH:MM'); sessões filhas não mexem.
const BUILD_ID = '8.10-C1C2 2026-12-14 00:51';
(function buildShow() { const e = document.getElementById('buildshow'); if (e) e.textContent = BUILD_ID })();
