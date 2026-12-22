// custom-quality-gate.js — QUALITY GATE CUSTOMIZADO + ASSERTS CUSTOMIZADOS.
//
// O k6 já traz métricas prontas (http_req_duration, http_req_failed...). Mas
// muitas vezes o que importa é uma métrica DE NEGÓCIO: "quanto tempo leva o
// fluxo completo do contratante?", "qual a taxa de login bem-sucedido?",
// "quantos projetos conseguimos criar?". Aqui nós:
//   1) criamos MÉTRICAS CUSTOMIZADAS (Trend, Rate, Counter);
//   2) definimos THRESHOLDS sobre elas (o "quality gate" customizado);
//   3) escrevemos ASSERTS customizados com check() (inclusive no corpo JSON);
//   4) usamos abortOnFail para DERRUBAR o teste se a app degradar de vez.
//
// Rodar:  k6 run custom-quality-gate.js

import { sleep } from "k6";
import { fluxoContratante } from "./lib/fluxo-contratante.js";
import { relatorio, TREND_STATS } from "./lib/report.js";

// ---------- 1) MÉTRICAS CUSTOMIZADAS ----------
// Ficam em lib/fluxo-contratante.js (compartilhadas com o gate-exigente.js):
//   fluxo_negocio_duracao (Trend)  → duração do fluxo completo
//   login_sucesso         (Rate)   → % de logins bem-sucedidos
//   projetos_criados      (Counter)→ total de projetos criados no teste

export const options = {
  // Garante que o resumo (e o relatório) tragam p(90), p(95) e p(99).
  summaryTrendStats: TREND_STATS,
  vus: 10,
  duration: "1m",

  // ---------- 2) O QUALITY GATE (padrão + customizado) ----------
  thresholds: {
    // Gate PADRÃO do k6:
    http_req_failed: ["rate<0.02"], // < 2% de falhas de rede/HTTP

    // Gate CUSTOMIZADO, sobre as métricas que criamos acima:
    fluxo_negocio_duracao: ["p(95)<2000"], // 95% dos fluxos completos em < 2s
    login_sucesso: ["rate>0.98"],          // > 98% de logins bem-sucedidos
    projetos_criados: ["count>50"],        // ao menos 50 projetos no teste todo

    // Gate com ABORT: se a criação de projeto (requisição marcada com a tag
    // tipo:critico) passar de 1s no p95, o teste é ABORTADO na hora — evita
    // gastar tempo martelando um sistema que já degradou. O delayAbortEval
    // dá 10s de aquecimento antes de começar a avaliar.
    "http_req_duration{tipo:critico}": [
      { threshold: "p(95)<1000", abortOnFail: true, delayAbortEval: "10s" },
    ],
  },
};

export default function () {
  // O fluxo (cadastro → login → projeto crítico) alimenta as métricas acima.
  const seguiu = fluxoContratante({
    prefixo: "qg_contratante",
    nome: "QG",
    titulo: "Projeto de carga",
    // ---------- 3) ASSERTS CUSTOMIZADOS ----------
    // Além do status e do id (já conferidos no fluxo), validamos o CONTEÚDO
    // da resposta — asserts de negócio.
    checksProjeto: {
      "status inicial = aberto": (r) => r.json("status") === "aberto",
      "destaque começa desligado": (r) => r.json("destaque") === false,
    },
  });

  if (!seguiu) return; // login falhou: encerra a iteração

  sleep(1);
}

// ---------- RELATÓRIO ----------
// O k6 chama handleSummary() ao final do teste. Devolvemos o HTML (+ JSON) que
// será gravado em performance-k6/reports/custom-quality-gate.html
export function handleSummary(data) {
  return relatorio(data, "custom-quality-gate");
}
