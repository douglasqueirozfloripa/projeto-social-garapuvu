// lib/fluxo-contratante.js — o FLUXO DE NEGÓCIO do contratante e as MÉTRICAS
// CUSTOMIZADAS que ele alimenta. Usado por custom-quality-gate.js (gate que
// passa) e gate-exigente.js (o mesmo fluxo sob um SLA que reprova): o que muda
// entre os dois não é O QUE medimos, e sim O QUANTO exigimos — os thresholds e
// os asserts extras ficam em cada script.

import http from "k6/http";
import { check } from "k6";
import { Trend, Rate, Counter } from "k6/metrics";
import { BASE_URL, JSON_HEADERS, emailUnico, criarProjeto } from "./helpers.js";

// ---------- MÉTRICAS CUSTOMIZADAS ----------
// Criadas aqui, no carregamento do módulo (o "init context" do k6, único lugar
// onde métricas podem nascer). Os thresholds dos scripts usam estes NOMES.
//
// Trend  = distribuição de valores (min/avg/p90/p95/max). O 'true' liga a
//          formatação de tempo (ms). Ideal para "duração do fluxo".
export const fluxoNegocioDuracao = new Trend("fluxo_negocio_duracao", true);
// Rate   = proporção de verdadeiro/falso (ex.: % de sucesso).
export const loginSucesso = new Rate("login_sucesso");
// Counter = soma acumulada (ex.: total de projetos criados no teste).
export const projetosCriados = new Counter("projetos_criados");

// Uma iteração do fluxo: cadastra um CONTRATANTE (só contratante cria projeto —
// regra RN-04), faz login e cria um projeto marcado com a tag tipo:critico
// (usada pelos thresholds com abortOnFail).
//
//   prefixo        → identifica no e-mail de qual teste veio o dado
//   nome, titulo   → dados do usuário e do projeto
//   checksProjeto  → ASSERTS extras sobre o projeto criado (além do 201 e do id)
//
// Devolve false se o login falhou (a iteração para ali, sem think time).
export function fluxoContratante({ prefixo, nome, titulo, checksProjeto = {} }) {
  const inicio = Date.now();

  const email = emailUnico(prefixo);
  const cad = http.post(
    `${BASE_URL}/usuarios`,
    JSON.stringify({ nome, email, papel: "contratante", senha: "1234" }),
    JSON_HEADERS
  );
  check(cad, { "cadastro contratante → 201": (r) => r.status === 201 });

  // Login — o resultado alimenta a métrica customizada login_sucesso (Rate).
  const log = http.post(`${BASE_URL}/login`, JSON.stringify({ email, senha: "1234" }), JSON_HEADERS);
  const okLogin = check(log, { "login → 200": (r) => r.status === 200 });
  loginSucesso.add(okLogin); // add(true/false) → o k6 calcula a % de sucesso
  if (!okLogin) return false; // sem login não dá para seguir o fluxo

  const proj = criarProjeto(log.json("id"), titulo, { tipo: "critico" });

  // ASSERTS CUSTOMIZADOS: além do status, validamos o CONTEÚDO da resposta.
  const okProj = check(proj, {
    "projeto criado → 201": (r) => r.status === 201,
    "projeto veio com id": (r) => r.json("id") !== undefined,
    ...checksProjeto,
  });
  if (okProj) projetosCriados.add(1); // incrementa o Counter customizado

  // Registra a duração do FLUXO COMPLETO na métrica customizada (Trend).
  fluxoNegocioDuracao.add(Date.now() - inicio);
  return true;
}
