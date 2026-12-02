// globo.js — Matemática do mini globo e filtros das vagas.
//
// Funções PURAS (sem React, sem DOM): por isso ficam na base da pirâmide de
// testes (ver globo.test.js). A página MapaVagas só chama e desenha.
//
// Projeção ORTOGRÁFICA: é a vista de uma esfera "de longe", como uma foto do
// planeta. Fórmulas clássicas (Snyder, "Map Projections", 1987):
//   x = R · cos φ · sen(λ − λ0)
//   y = R · (cos φ0 · sen φ − sen φ0 · cos φ · cos(λ − λ0))
//   o ponto está na face visível quando cos c > 0, com
//   cos c = sen φ0 · sen φ + cos φ0 · cos φ · cos(λ − λ0)
// (λ = longitude, φ = latitude; λ0/φ0 = o ponto que fica no centro da tela)

import { CENTRO_BRASIL } from "./brasil.js";

const RAD = Math.PI / 180;

/**
 * Projeta [lon, lat] no plano do globo.
 * @param {[number, number]} ponto     [longitude, latitude] em graus
 * @param {[number, number]} centro    [lon0, lat0] que fica no meio da tela
 * @param {number} raio                raio do globo, em px
 * @returns {{x:number, y:number, visivel:boolean}} x/y relativos ao centro; y cresce para BAIXO (como no SVG)
 */
export function projetar([lon, lat], [lon0, lat0], raio) {
  const l = lon * RAD, f = lat * RAD, l0 = lon0 * RAD, f0 = lat0 * RAD;
  const cosc = Math.sin(f0) * Math.sin(f) + Math.cos(f0) * Math.cos(f) * Math.cos(l - l0);
  const x = raio * Math.cos(f) * Math.sin(l - l0);
  const y = raio * (Math.cos(f0) * Math.sin(f) - Math.sin(f0) * Math.cos(f) * Math.cos(l - l0));
  return { x, y: -y, visivel: cosc > 0 };
}

/**
 * Inversa da ortográfica: ponto da tela (relativo ao centro, y para baixo) → [lon, lat].
 * Usada para dar zoom NA DIREÇÃO do cursor.
 * @returns {[number, number]|null} null quando o ponto está fora do disco do globo
 */
export function desprojetar(x, y, [lon0, lat0], raio) {
  const yy = -y;
  const rho = Math.hypot(x, yy);
  if (rho > raio) return null;
  if (rho < 1e-9) return [lon0, lat0];
  const c = Math.asin(rho / raio);
  const f0 = lat0 * RAD;
  const lat = Math.asin(Math.cos(c) * Math.sin(f0) + (yy * Math.sin(c) * Math.cos(f0)) / rho);
  const lon = lon0 * RAD + Math.atan2(x * Math.sin(c), rho * Math.cos(c) * Math.cos(f0) - yy * Math.sin(c) * Math.sin(f0));
  return [lon / RAD, lat / RAD];
}

/**
 * Novo centro para dar zoom mantendo `ponto` (quase) parado sob o cursor:
 * o centro anda na direção do ponto uma fração (1 − 1/fator) da distância.
 * @returns {[number, number]}
 */
export function centroAposZoom([lon0, lat0], [lon, lat], fator) {
  const k = 1 - 1 / fator;
  return [lon0 + (lon - lon0) * k, lat0 + (lat - lat0) * k];
}

/**
 * Zoom que enquadra uma caixa [oeste, sul, leste, norte] na tela (com folga).
 * Na ortográfica, 1 radiano perto do centro ≈ `raioBase · zoom` unidades.
 * @returns {number}
 */
export function zoomParaCaixa([o, s, l, n], { tela = 400, raioBase = 165, folga = 1.35, min = 1, max = 12 } = {}) {
  const graus = Math.max(l - o, n - s, 0.5) * folga;
  const z = (tela / raioBase) * (180 / Math.PI) / graus;
  return Math.min(max, Math.max(min, Math.round(z * 10) / 10));
}

const fmt = (n) => Math.round(n * 10) / 10;

/**
 * Converte uma linha de pontos em atributo `d` de <path>, pulando o trecho que
 * cai atrás do globo (cada volta para a frente começa um novo "M").
 * @param {[number, number][]} pontos
 * @param {[number, number]} centro
 * @param {number} raio
 * @param {boolean} [fechar=false] fecha com "Z" (polígono) quando TODOS os pontos estão visíveis
 * @returns {string} "" quando nada aparece
 */
export function caminho(pontos, centro, raio, fechar = false) {
  let d = "";
  let caneta = false; // true = o último ponto foi desenhado
  let todos = true;
  for (const p of pontos) {
    const { x, y, visivel } = projetar(p, centro, raio);
    if (!visivel) { caneta = false; todos = false; continue; }
    d += `${caneta ? "L" : "M"}${fmt(x)},${fmt(y)}`;
    caneta = true;
  }
  return fechar && todos && d ? d + "Z" : d;
}

/**
 * Linhas de latitude/longitude (a "rede" do globo), como atributos `d`.
 * @param {[number, number]} centro
 * @param {number} raio
 * @param {number} [passo=15] espaço entre as linhas, em graus
 * @returns {string[]}
 */
export function graticula(centro, raio, passo = 15) {
  const linhas = [];
  for (let lon = -180; lon < 180; lon += passo) {
    const meridiano = [];
    for (let lat = -90; lat <= 90; lat += 5) meridiano.push([lon, lat]);
    linhas.push(meridiano);
  }
  for (let lat = -90 + passo; lat < 90; lat += passo) {
    const paralelo = [];
    for (let lon = -180; lon <= 180; lon += 5) paralelo.push([lon, lat]);
    linhas.push(paralelo);
  }
  return linhas.map((l) => caminho(l, centro, raio)).filter(Boolean);
}

// Até onde o globo pode girar a partir do centro do Brasil. Com esse limite o
// país inteiro nunca passa para trás da esfera — por isso o contorno dispensa
// recorte no horizonte e o "mini globo" sempre mostra o Brasil.
export const GIRO_MAX = { lon: 35, lat: 28 };

/**
 * Mantém a rotação dentro de GIRO_MAX em torno do Brasil.
 * @param {[number, number]} rotacao [lon0, lat0]
 * @returns {[number, number]}
 */
export function limitarRotacao([lon, lat]) {
  const [cLon, cLat] = CENTRO_BRASIL;
  const prender = (v, c, m) => Math.min(c + m, Math.max(c - m, v));
  return [prender(lon, cLon, GIRO_MAX.lon), prender(lat, cLat, GIRO_MAX.lat)];
}

/**
 * Filtra por área, status, estado e cidade ("todas"/ausente = sem filtro).
 * O estado vem da cidade: `ufDaCidade` traduz id da cidade → sigla.
 * @param {object[]} vagas
 * @param {{area?: string, status?: string, uf?: string|null, cidade?: string|null, ufDaCidade?: (id:string)=>string}} [filtro]
 * @returns {object[]}
 */
export function filtrarVagas(vagas, { area = "todas", status = "todas", uf = null, cidade = null, ufDaCidade = () => null } = {}) {
  return vagas.filter(
    (v) =>
      (area === "todas" || v.area === area) &&
      (status === "todas" || v.status === status) &&
      (!cidade || v.cidade === cidade) &&
      (!uf || ufDaCidade(v.cidade) === uf),
  );
}

/**
 * Agrupa as vagas por cidade (só as cidades que têm vaga), da maior para a menor.
 * Empate: ordem alfabética, para a lista não "pular" entre renderizações.
 * @param {object[]} vagas
 * @param {{id:string, nome:string}[]} cidades
 * @returns {{cidade: object, total: number}[]}
 */
export function agruparPorCidade(vagas, cidades) {
  const contagem = contarGrupos(vagas, (v) => v.cidade);
  return cidades
    .filter((c) => contagem.has(c.id))
    .map((cidade) => ({ cidade, ...contagem.get(cidade.id) }))
    .sort((a, b) => b.total - a.total || a.cidade.nome.localeCompare(b.cidade.nome, "pt-BR"));
}

/**
 * Agrupa por estado (sigla), da maior para a menor; mesmo formato de agruparPorCidade.
 * @param {object[]} vagas
 * @param {{uf:string, nome:string}[]} estados
 * @param {(idCidade:string)=>string} ufDaCidade
 * @returns {{estado: object, total: number, abertas: number, areas: Record<string, number>}[]}
 */
export function agruparPorEstado(vagas, estados, ufDaCidade) {
  const contagem = contarGrupos(vagas, (v) => ufDaCidade(v.cidade));
  return estados
    .filter((e) => contagem.has(e.uf))
    .map((estado) => ({ estado, ...contagem.get(estado.uf) }))
    .sort((a, b) => b.total - a.total || a.estado.uf.localeCompare(b.estado.uf));
}

function contarGrupos(vagas, chave) {
  const mapa = new Map();
  for (const v of vagas) {
    const k = chave(v);
    if (!k) continue;
    let g = mapa.get(k);
    if (!g) { g = { total: 0, abertas: 0, areas: {} }; mapa.set(k, g); }
    g.total += 1;
    if (v.status !== "fechada") g.abertas += 1;
    g.areas[v.area] = (g.areas[v.area] || 0) + 1;
  }
  return mapa;
}

/**
 * Área com mais vagas num grupo (pinta o balão do destaque). Empate: a 1ª da lista.
 * @param {Record<string, number>} areas
 * @param {string[]} ordem
 * @returns {string|null}
 */
export function areaDominante(areas = {}, ordem = []) {
  let melhor = null;
  for (const id of ordem) if ((areas[id] || 0) > (areas[melhor] || 0)) melhor = id;
  return melhor;
}

/**
 * Totais e percentuais de abertas/fechadas. Os dois percentuais SEMPRE somam 100
 * (o arredondamento vai todo para "abertas").
 * @param {{status?: string}[]} vagas
 * @returns {{total:number, abertas:number, fechadas:number, pctAbertas:number, pctFechadas:number}}
 */
export function resumoStatus(vagas) {
  const total = vagas.length;
  const fechadas = vagas.filter((v) => v.status === "fechada").length;
  const abertas = total - fechadas;
  const pctFechadas = total ? Math.round((fechadas / total) * 100) : 0;
  return { total, abertas, fechadas, pctAbertas: total ? 100 - pctFechadas : 0, pctFechadas };
}

/** % de abertas de um grupo (0–100, inteiro). */
export const pctAbertas = ({ total, abertas }) => (total ? Math.round((abertas / total) * 100) : 0);

/**
 * Escolhe, na ordem dada (a mais importante primeiro), quais rótulos cabem sem
 * se sobrepor. Cada item traz a caixa {x, y, w, h} já em unidades da tela.
 * @param {{caixa:{x:number,y:number,w:number,h:number}}[]} itens
 * @param {number} maximo
 * @returns {object[]} os itens aceitos
 */
export function semSobrepor(itens, maximo = Infinity) {
  const aceitos = [];
  const bate = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  for (const it of itens) {
    if (aceitos.length >= maximo) break;
    if (!aceitos.some((o) => bate(o.caixa, it.caixa))) aceitos.push(it);
  }
  return aceitos;
}

/** "9.220" — número com separador de milhar brasileiro. */
export const numeroBR = (n) => n.toLocaleString("pt-BR");

/**
 * Quantas vagas cada área tem (inclui "todas").
 * @param {object[]} vagas
 * @param {{id:string}[]} areas
 * @returns {Record<string, number>}
 */
export function contarPorArea(vagas, areas) {
  const total = { todas: vagas.length };
  for (const a of areas) total[a.id] = vagas.filter((v) => v.area === a.id).length;
  return total;
}

/**
 * Raio do ponto da cidade: área proporcional ao total (raiz) e cresce um pouco
 * com o zoom — de perto os pontos se separam e ficam fáceis de clicar.
 * @param {number} total
 * @param {number} [zoom=1]
 * @returns {number} entre 1,5 e 12
 */
export const raioDoPonto = (total, zoom = 1) =>
  Math.min(12, Math.max(1.5, (1.1 + Math.sqrt(Math.max(0, total)) * 0.3) * Math.pow(zoom, 0.2)));

/** "hoje", "há 1 dia", "há 5 dias". */
export const textoPublicacao = (dias) =>
  dias <= 0 ? "hoje" : `há ${dias} ${dias === 1 ? "dia" : "dias"}`;
