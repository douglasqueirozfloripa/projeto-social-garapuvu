// brasil.js — Geografia do mini globo: estados, cidades e o ponto de vista padrão.
//
// Os dados brutos ficam em geoBrasil.js (gerado por script a partir de bases
// públicas). Aqui ficam só os atalhos que a tela e os testes usam.
import { CIDADES, ESTADOS } from "./geoBrasil.js";

export { CIDADES, ESTADOS };

// Ponto de onde o globo "olha" por padrão: o meio do país.
export const CENTRO_BRASIL = [-52, -14];

/** Acesso rápido por id/sigla (O(1)). */
export const CIDADE_POR_ID = Object.fromEntries(CIDADES.map((c) => [c.id, c]));
export const ESTADO_POR_UF = Object.fromEntries(ESTADOS.map((e) => [e.uf, e]));

/**
 * Caixa [oeste, sul, leste, norte] de um estado, para enquadrar o zoom nele.
 * @param {{aneis: [number, number][][]}} estado
 * @returns {[number, number, number, number]}
 */
export function caixaDoEstado(estado) {
  let o = Infinity, s = Infinity, l = -Infinity, n = -Infinity;
  for (const anel of estado.aneis) {
    for (const [lon, lat] of anel) {
      o = Math.min(o, lon); l = Math.max(l, lon);
      s = Math.min(s, lat); n = Math.max(n, lat);
    }
  }
  return [o, s, l, n];
}
