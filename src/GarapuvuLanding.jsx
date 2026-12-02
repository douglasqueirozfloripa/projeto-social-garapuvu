import React, { useState, useEffect, useRef } from "react";
import { track } from "./firebase.js";
import useVisitorCount from "./useVisitorCount.js";
import heroBg from "./assets/garapuvu-hero.jpg";

// ─────────────────────────────────────────────────────────────
// Projeto Social Garapuvu 2026 — Landing Page
//
// O rastreamento de eventos (track) é feito via Firebase Analytics —
// veja src/firebase.js. Quando o Analytics não está disponível (SSR,
// navegador sem suporte), o track faz no-op seguro com log no console.
// ─────────────────────────────────────────────────────────────

// Redes sociais do projeto e do instrutor.
const INSTAGRAM_URL = "https://www.instagram.com/projetogarapuvu/";
const LINKEDIN_URL = "https://br.linkedin.com/in/douglas-adriano-queiroz-ctfl-680b1978";
const GITHUB_URL = "https://github.com/douglasqueirozfloripa/projeto-social-garapuvu";
const YOUTUBE_URL = "https://www.youtube.com/@ProjetoGarapuvuFloripa";

// Vídeo de apresentação do projeto, exibido ao lado do texto no topo da página.
// É só o ID do vídeo — o trecho final da URL do YouTube.
// https://youtu.be/9oAqu7JxWo8  →  "9oAqu7JxWo8"
// Deixe "" para tirar o vídeo do ar: com a string vazia o bloco não é renderizado
// e o topo volta a ocupar a largura toda.
const YOUTUBE_ID = "9oAqu7JxWo8";

// ─── Encontros gravados ──────────────────────────────────────────────────
// Playlist "Trilha de Testes e Desenvolvimento de Software com apoio da IA",
// no canal do projeto. Os vídeos ficam aqui só pelo ID — o trecho final da URL:
// https://youtu.be/j0xPg0aR4Hg  →  "j0xPg0aR4Hg"
//
// Para publicar o próximo encontro, acrescente um objeto no FIM da lista. A
// seção se ajusta sozinha (numeração, contagem e total de horas saem daqui).
const PLAYLIST_ID = "PLcGnsisXdbAc";
const PLAYLIST_URL = `https://www.youtube.com/playlist?list=${PLAYLIST_ID}`;

const ENCONTROS = [
  {
    numero: "01",
    id: "j0xPg0aR4Hg",
    title: "Guia de Estudos, Fundamentos de Testes e preparação do ambiente",
    aulas: "Aulas 00 · 0.1 · 01",
    minutos: 63,
    resumo:
      "Abertura da trilha: o guia de estudos e os links do projeto, a preparação do ambiente de desenvolvimento no Windows e no macOS e a primeira aula de teoria — o que é testar, por que testar, os sete princípios e o processo de teste do CTFL 4.0.",
    topics: ["Guia de estudos", "Preparação do ambiente", "Princípios de teste", "CTFL 4.0"],
  },
  {
    numero: "02",
    id: "ka4T2ZY4Z4I",
    title: "Modelos ágeis, Teste Estático e análise de código",
    aulas: "Aulas 02 · 03",
    minutos: 62,
    resumo:
      "Onde o teste entra no ciclo de desenvolvimento: modelos sequenciais e iterativos, o Manifesto Ágil, DevOps e pipelines de CI/CD. Na segunda metade, teste estático — revisões, inspeções e análise de código — e por que achar o defeito no documento custa menos que achar no software rodando.",
    topics: ["Modelos de desenvolvimento", "Ágil e DevOps", "CI/CD", "Teste estático", "Revisões"],
  },
  {
    numero: "03",
    id: "4TVc45X4Bxg",
    title: "Meu primeiro app com IA — FreeLancer360 (backend + frontend)",
    aulas: "Prática · Módulos 2 e 3",
    minutos: 72,
    resumo:
      "Mão na massa do começo ao fim: o FreeLancer360 construído do zero — backend e frontend — escrevendo o aplicativo por prompts de IA dentro do Visual Studio Code. É o encontro que mostra o fluxo completo: descrever o requisito, gerar o código, rodar, testar e ajustar.",
    topics: ["Meu primeiro app", "Prompts com IA", "Backend", "Frontend", "FreeLancer360"],
  },
  {
    numero: "04",
    id: "ozcOjpgV9uY",
    title: "Níveis e tipos de teste + técnicas de caixa preta e branca",
    aulas: "Aulas 04 · 05",
    minutos: 90,
    resumo:
      "Os quatro níveis de teste — componente, integração, sistema e aceitação — e os tipos: funcional, não funcional, de confirmação e de regressão. Depois, as técnicas aplicadas: partição de equivalência, valor limite, tabela de decisão e transição de estados; cobertura de comandos e decisões; e teste baseado em experiência.",
    topics: ["Níveis de teste", "Tipos de teste", "Caixa preta", "Caixa branca", "Baseado em experiência"],
  },
  {
    numero: "05",
    id: "AK0daIca7Rs",
    title: "Segurança e boas práticas — projeto Catch Request",
    aulas: "Prática · Módulo Bônus",
    minutos: 88,
    resumo:
      "Quatro ferramentas rodando sobre o código real do projeto Catch Request: ESLint para qualidade de código, SonarQube para análise estática, OWASP ZAP para varredura de vulnerabilidades e Lighthouse para performance e boas práticas web.",
    topics: ["Segurança", "ESLint", "SonarQube", "OWASP ZAP", "Lighthouse", "Catch Request"],
  },
  {
    numero: "06",
    id: "9PoCda7gA5A",
    title: "Quality Gate no Sonar + testes de design (acessibilidade e UX/UI)",
    aulas: "Aula 06 · Prática",
    minutos: 70,
    resumo:
      "Fechando o ciclo do Sonar com o Quality Gate: quando a esteira barra o código e o que fazer com a dívida técnica. Na sequência, os testes de design — acessibilidade, usabilidade e avaliação de UX/UI, o tipo de teste que olha para a pessoa que usa o software.",
    topics: ["Quality Gate", "SonarQube", "Acessibilidade", "Usabilidade", "UX/UI"],
  },
  {
    numero: "07",
    id: "NghZVfJEY28",
    title: "Gerenciamento e estimativa de testes + rastreabilidade",
    aulas: "Aulas 07 · 11",
    minutos: 112,
    resumo:
      "O encontro mais longo da trilha. Gerenciamento de teste: planejamento, estratégia, estimativas, riscos e monitoramento do progresso. Na parte prática, testes funcionais e a matriz de rastreabilidade, ligando requisito → caso de teste → defeito com os exemplos do próprio projeto.",
    topics: ["Planejamento", "Estimativas", "Riscos", "Testes funcionais", "Rastreabilidade"],
  },
  {
    numero: "08",
    id: "Qr9_Tk8GpDY",
    title: "Ferramentas, performance e Planning Poker + abertura e documentação de bugs",
    aulas: "Ferramentas de mercado · prática",
    minutos: 113,
    resumo:
      "Apresentação de ferramentas e práticas de QA, avaliação de performance, estimativa colaborativa com Planning Poker e abertura e documentação de bugs.",
    topics: ["Ferramentas de QA", "Performance", "Planning Poker", "Bug report"],
  },
  {
    numero: "09",
    id: "dEPaOIIlan8",
    title: "KPIs de qualidade, testes de mutação, Scrum, Kanban e Dragon Dreaming",
    aulas: "Métricas · exemplos de métodos ágeis",
    minutos: 133,
    resumo:
      "Discussão sobre indicadores de qualidade e testes de mutação; Scrum e Kanban aparecem como exemplos e citações, junto de Dragon Dreaming, sem constituir uma aula isolada.",
    topics: ["KPIs", "Testes de mutação", "Scrum como exemplo", "Kanban como exemplo", "Dragon Dreaming"],
  },
  {
    numero: "10",
    id: "0CR00ZmN4Ww",
    title: "Testes mobile (Android e iOS) + primeiro aplicativo Flutter",
    aulas: "Prática mobile",
    minutos: 115,
    resumo:
      "Encontro sobre testes mobile em Android e iOS e apresentação de um primeiro aplicativo Flutter. No balanço do curso, os testes mobile do site ficam descritos somente como validação de responsividade.",
    topics: ["Android", "iOS", "Flutter", "Responsividade"],
  },
  {
    numero: "11",
    id: "4my0yY0i8Jk",
    title: "Testes de interface com Playwright + site da Comunidade QA Guardiões",
    aulas: "Playwright · projeto da comunidade",
    minutos: 104,
    resumo:
      "Construção e validação da landing page e do playground da comunidade. As anotações comparam Playwright, Cypress e Selenium e registram a execução de testes end-to-end.",
    topics: ["Playwright", "Cypress", "Selenium", "Testes E2E", "Firebase"],
  },
  {
    numero: "12",
    id: "rwNbHUvoSp0",
    title: "Acessibilidade com Abner — testes exploratórios com NVDA",
    aulas: "Acessibilidade · prática",
    minutos: 57,
    resumo:
      "Com Abner Matheus de Andrade, o grupo testou o site com teclado e leitor de tela, identificou barreiras de foco e navegação e avaliou uma ferramenta automatizada baseada em diretrizes WCAG.",
    topics: ["Abner", "Acessibilidade", "NVDA", "Teste exploratório", "WCAG"],
  },
  {
    numero: "13",
    id: "6ANsxl2F4js",
    title: "Playwright, legendas e voz simulando NVDA: melhorias de usabilidade",
    aulas: "Playwright · leitor de tela",
    minutos: 141,
    resumo:
      "Continuação do trabalho iniciado com Abner: testes Playwright simulam a navegação do NVDA e geram vídeos com áudio e legendas explicativas dos passos, apoiando a validação de acessibilidade e usabilidade.",
    topics: ["Playwright", "NVDA simulado", "Legendas", "Usabilidade"],
  },
  {
    numero: "14",
    id: "92JMRRAFD10",
    title: "MVP HelpUs: acessibilidade e testes com Playwright",
    aulas: "Projeto Acessa Aí · Flutter",
    minutos: 136,
    resumo:
      "Criação do protótipo do HelpUs/Acessa Aí com foco em acessibilidade, localização e navegação. O encontro registra testes funcionais e automatizados com Playwright.",
    topics: ["HelpUs", "Flutter", "Playwright", "Acessibilidade"],
  },
  {
    numero: "15",
    id: "RWTdtFoKk30",
    title: "Certificado da Comunidade QA Guardiões: acessibilidade, IA e testes que falam",
    aulas: "Playground · certificado",
    minutos: 66,
    resumo:
      "Revisão do playground de QA, dos desafios e das evidências necessárias para o certificado, com melhorias de acessibilidade e automação de testes.",
    topics: ["Playground", "Certificado", "Acessibilidade", "IA", "Playwright"],
  },
  {
    numero: "17",
    id: "tNJ1pnhPU-A",
    title: "Versão beta do jogo 2D Ervas do Brasil, feito com Unity",
    aulas: "Game QA · playtest",
    minutos: 102,
    resumo:
      "Apresentação e playtest de um jogo educativo sobre plantas medicinais e saúde. A exploração do protótipo levantou defeitos funcionais e melhorias de interface e mecânicas.",
    topics: ["Unity", "Game QA", "Playtest", "Saúde", "Cursor"],
  },
  {
    numero: "18",
    id: "4v3jSs8f6mA",
    title: "Salesforce na prática: arquitetura, QA, campos customizados e IA com Claude",
    aulas: "Salesforce · QA com IA",
    minutos: 143,
    resumo:
      "Introdução prática ao CRM, à arquitetura de dados, à validação de campos e ao planejamento de testes. O encontro também registra o uso de Claude para estruturar um exemplo de CRM e Apex.",
    topics: ["Salesforce", "QA", "Claude", "Apex", "Testes funcionais"],
  },
];

// "63" → "1h03"; "47" → "47min". Usado nos cartões e no total da seção.
function formatarDuracao(minutos) {
  if (minutos < 60) return `${minutos}min`;
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return m === 0 ? `${h}h` : `${h}h${String(m).padStart(2, "0")}`;
}

// "63" → "1 hora e 3 minutos". É o que o leitor de tela fala no lugar de "1h03",
// que o NVDA leria letra por letra.
function duracaoPorExtenso(minutos) {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  const partes = [];
  if (h) partes.push(`${h} ${h === 1 ? "hora" : "horas"}`);
  if (m) partes.push(`${m} ${m === 1 ? "minuto" : "minutos"}`);
  return partes.join(" e ");
}

// Duração visível abreviada ("1h03") + versão por extenso só para leitor de tela.
function Duracao({ minutos }) {
  return (
    <>
      <span aria-hidden="true">{formatarDuracao(minutos)}</span>
      <span className="gp-sr-only">{duracaoPorExtenso(minutos)}</span>
    </>
  );
}

// Aviso lido pelo leitor de tela em todo link que abre outra aba (WCAG 3.2.5).
function AvisoNovaAba({ texto = "abre em nova aba" }) {
  return <span className="gp-sr-only"> ({texto})</span>;
}

// Respeita quem pediu menos animação no sistema: sem rolagem suave.
function comportamentoDeRolagem() {
  if (typeof window === "undefined") return "auto";
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

// Contato via WhatsApp — formato internacional: 55 (Brasil) + 48 (DDD) + número.
const WHATSAPP_NUMBER = "5548999886724";
const WHATSAPP_MESSAGE =
  "Olá! Tenho interesse no Projeto Social Garapuvu 2026 e gostaria de saber como participar.";

// Abre uma nova conversa no WhatsApp (Web no desktop, app no celular) com a
// mensagem já preenchida, e registra o evento no Analytics.
function openWhatsApp(eventName) {
  track(eventName);
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
  if (typeof window !== "undefined") {
    window.open(url, "_blank", "noopener,noreferrer");
  }
}

// Leva até uma seção da página e registra o evento. Além de rolar, MOVE O FOCO
// para o título da seção: sem isso o foco (e o cursor virtual do NVDA) ficava
// no botão do topo, e a próxima tecla continuava a leitura lá de cima.
function irParaSecao(event, id, tituloId, eventName) {
  event.preventDefault();
  track(eventName);
  if (typeof document === "undefined") return;
  document.getElementById(id)?.scrollIntoView({ behavior: comportamentoDeRolagem(), block: "start" });
  document.getElementById(tituloId)?.focus({ preventScroll: true });
}

// ─── Tema ────────────────────────────────────────────────────────────────
// A paleta virou variáveis CSS (ver THEME_CSS abaixo) para o site inteiro poder
// alternar entre escuro e claro sem re-renderizar nada: o React só troca o
// atributo `data-theme` no <html> e o navegador resolve o resto.
//
// Os nomes aqui são SEMÂNTICOS (o que a cor faz), não literais (que cor é).
// Antes, `ink` acumulava três papéis diferentes — texto, fundo das faixas
// escuras e texto sobre o dourado — que no modo escuro precisam divergir.
const COLORS = {
  // Superfícies e texto — mudam com o tema.
  page: "var(--gp-page)",           // fundo geral da página
  surface: "var(--gp-surface)",     // fundo dos cartões
  surfaceAlt: "var(--gp-surface-alt)", // blocos de aviso
  border: "var(--gp-border)",       // bordas e divisórias
  text: "var(--gp-text)",           // texto principal sobre a página
  textSoft: "var(--gp-text-soft)",  // parágrafos de apoio
  muted: "var(--gp-muted)",         // legendas e textos discretos
  branch: "var(--gp-branch)",       // traço do galho desenhado (Branch)
  leaf: "var(--gp-leaf)",           // verde-folha (marcos concluídos)
  bloom: "var(--gp-bloom)",         // ouro da floração — ação e destaque
  bloomDeep: "var(--gp-bloom-deep)", // âmbar de TEXTO — números, legendas e títulos secundários
  bloomWarm: "var(--gp-bloom-warm)", // âmbar DECORATIVO — gradiente do CTA e miolo da flor

  // Faixas escuras (hero, currículo, rodapé) e o dourado são âncoras da marca:
  // ficam escuras/douradas nos DOIS temas, então estas cores não variam.
  band: "var(--gp-band)",           // fundo das faixas escuras
  bandRgb: "var(--gp-band-rgb)",    // mesma cor em canal, para gradientes com alfa
  onBand: "#FBF7EE",                // texto sobre as faixas escuras
  onBandBody: "#C9D4E4",            // parágrafo sobre faixa escura
  onBandCaption: "#9FB0C6",         // legenda sobre faixa escura
  onBandFooter: "#8DA0BA",          // texto do rodapé
  onBloom: "#0E1F38",               // texto sobre o dourado (botões, CTA)
  mist: "#92A4BE",                  // texto discreto sobre faixa escura
};

// Onde a preferência de tema fica guardada no navegador.
const THEME_KEY = "gp_theme";

// Escuro é o padrão: é o `:root`. O claro entra só quando a pessoa troca no
// botão do topo, que grava `data-theme="light"` no <html>.
const THEME_CSS = `
  :root {
    --gp-page: #0A1728;
    --gp-surface: #16304F;
    --gp-surface-alt: #1B3A5E;
    --gp-border: #22405F;
    --gp-text: #EAF1FA;
    --gp-text-soft: #C2D2E6;
    --gp-muted: #93A9C4;
    --gp-branch: #C08A4A;
    --gp-leaf: #6FBF8B;
    --gp-bloom: #F2B705;
    --gp-bloom-deep: #F0A020;
    --gp-bloom-warm: #E08A00;
    /* Faixas um tom ACIMA do fundo: no escuro, é o contraste entre elas e a
       página que mantém o ritmo de seções que o tema claro faz com bege x azul. */
    --gp-band: #102944;
    --gp-band-rgb: 16, 41, 68;
    --gp-card-shadow: 0 10px 30px rgba(0,0,0,.28);
  }

  :root[data-theme="light"] {
    --gp-page: #FBF7EE;
    --gp-surface: #FFFFFF;
    --gp-surface-alt: #F0E9DA;
    --gp-border: #F0E9DA;
    --gp-text: #0E1F38;
    --gp-text-soft: #1B3357;
    --gp-muted: #5B4636;
    --gp-branch: #5B4636;
    --gp-leaf: #3E6B4F;
    --gp-bloom: #F2B705;
    --gp-bloom-deep: #8F5000;  /* escurecido de #A85F00: 4,5:1 também sobre o bege das tags */
    --gp-bloom-warm: #E08A00;
    --gp-band: #0E1F38;
    --gp-band-rgb: 14, 31, 56;
    --gp-card-shadow: none;
  }
`;

// `n` é o rótulo exibido ("Módulo 01", "Módulo Bônus"); `slug` é o que vai para o
// Analytics — o GA4 só aceita nomes de evento com letras, números e underscore.
const MODULES = [
  {
    n: "01",
    slug: "01",
    title: "Fundamentos de Testes de Software",
    tag: "CTFL · Certified Tester Foundation Level",
    lessons: [
      "Fundamentos, riscos e estratégias de teste",
      "Modelos de desenvolvimento, ágil, DevOps e CI/CD",
      "Teste estático, revisões e análise de código",
      "Níveis e tipos de testes",
      "Técnicas de caixa preta, branca e por experiência",
      "Testes de design: acessibilidade, usabilidade e UX/UI",
      "Gerenciamento, planejamento e estimativas de teste",
      "Ferramentas, performance e Planning Poker",
      "Pirâmide de testes, métricas e KPIs de qualidade (com exemplos de Scrum, Kanban e Dragon Dreaming)",
    ],
  },
  {
    n: "02",
    slug: "02",
    title: "Prática em Testes de Software",
    tag: "Mão na massa: do primeiro caso de teste à publicação de um app",
    lessons: [
      "Testes funcionais e rastreabilidade",
      "Testes exploratórios e session-based testing",
      "Testes automatizados E2E",
      "Testes de API (Postman / Insomnia)",
      "Testes de layout e cross-browser",
      "Testes de usabilidade e heurísticas de Nielsen",
      "Meu primeiro app: deploy e versionamento",
      "GitHub, frameworks e boas práticas",
      "Currículo, LinkedIn e portfólio",
      "Simulados e certificação CTFL",
    ],
  },
  {
    n: "03",
    slug: "03",
    title: "Inteligência Artificial e Cursor IDE",
    tag: "O módulo mais moderno: desenvolver e testar com apoio de IA",
    lessons: [
      "Introdução à IA generativa (ChatGPT, Claude e outras)",
      "Cursor IDE: o editor do futuro",
      "Programação assistida por IA",
      "Testes automatizados com IA",
      "IA para documentação e qualidade",
      "Projeto prático: IA + Testes ponta a ponta",
    ],
  },
  {
    n: "04",
    slug: "04",
    title: "Data Science e Testes",
    tag: "Dados, Python e pytest — testar além da interface",
    lessons: [
      "Introdução a Data Science e testes",
      "Testes com Python e pytest",
      "Qualidade e validação de dados",
      "Automação: unit, API e interface",
      "Desafio final de Data Science (Churn)",
    ],
  },
  {
    n: "05",
    slug: "05",
    title: "Produção Musical com IA e Visão de QA",
    tag: "Garapuvu SoundLab · trilha anunciada para 2027",
    lessons: [
      "Projeto-piloto: composição original de reggae e planejamento da produção",
      "Som, percepção e envelope ADSR",
      "Notas, escalas, acordes e leitura de teclado",
      "Ritmo, pulso, compasso, andamento e groove",
      "Arranjo: instrumentos, estrutura e espaço para as vozes",
      "Setup do GarageBand, gravação e organização dos takes",
      "Mixagem, exportação, escuta crítica e critérios de aceite",
      "IA responsável e POC de testes de interface web",
    ],
  },
  {
    n: "06",
    slug: "06",
    title: "Salesforce e QA",
    tag: "Salesforce por dentro · trilha proposta para 2027",
    lessons: [
      "Ecossistema Salesforce: CRM, produtos, orgs, objetos e registros",
      "Trailhead: Trails, badges, certificações, carreiras e ambientes de prática",
      "Administração: modelo de dados, qualidade, Flow e permissões",
      "Desenvolvimento: Apex, SOQL, LWC, integrações e limites da plataforma",
      "Estratégia de QA: risco, rastreabilidade, segurança e pirâmide de testes",
      "Testes Apex: dados isolados, assertivas, volume e cobertura",
      "Testes de API REST: autorização, contrato, dados, erros e evidências",
      "Testes de interface: Jest para LWC e Playwright em uma POC Lightning",
      "Regressão, CI/CD, capstone e portfólio",
    ],
  },
  {
    n: "Bônus",
    slug: "bonus",
    title: "Mercado",
    tag: "O que o mercado cobra no dia a dia de QA",
    lessons: [
      "SQL e validação de dados — previsto para 2027",
      "Ferramentas de mercado",
      "Testes mobile",
      "Abertura e documentação de bugs",
      "Segurança de software",
      "Introdução à ferramenta Salesforce",
    ],
  },
];

const registroEncontro = (id, encontro, publicacao, videoId, documentoId, tab = "") => ({
  id,
  encontro,
  publicacao,
  videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
  anotacoesUrl: documentoId
    ? `https://docs.google.com/document/d/${documentoId}/edit${tab}`
    : null,
});

const MEETING_RECORDS = {
  "01": registroEncontro("01", "2026-06-24", "2026-07-16", "j0xPg0aR4Hg", "13EFDQ8Kpl3xKbSnjJ5vJEj622qhxaJxUT9Xd2s9irqA", "?tab=t.jexvx887n29r"),
  "02": registroEncontro("02", "2026-07-01", "2026-07-16", "ka4T2ZY4Z4I", "1lhOatY-BKWL54_8YUmaFbBNV-UZVxETfgdziEdejRJw", "?tab=t.pfzppllc12i8"),
  "03": registroEncontro("03", "2026-07-08", "2026-07-16", "4TVc45X4Bxg", "1rdcRQGXluCgA4B-6CbrFqSp5ijEqByk4XRz9EwAqKTI", "?tab=t.yyqbvsz2aw1g"),
  "04": registroEncontro("04", "2026-07-15", "2026-07-16", "ozcOjpgV9uY", "1v36-vESilel5LS7ilzn4n9XsjX3I-sJnM0ZrQiO-oiY", "?tab=t.x35k0dm9qztr"),
  "05": registroEncontro("05", "2026-07-22", "2026-07-23", "AK0daIca7Rs", "13q6y2gH_uS7b7leriQf24Y8Rj7LDLw4EXSVy8eKa33k", "?tab=t.iaryg7wmw6n7"),
  "06": registroEncontro("06", "2026-07-29", "2026-07-30", "9PoCda7gA5A", "1_hHixb7BjJKVN1cEX2SQF_FJgD-3zx3eurRuP_jWk-0", "?tab=t.9tdog1ejluhu"),
  "07": registroEncontro("07", "2026-08-05", "2026-08-06", "NghZVfJEY28", "17VSYP8pfZIusA4f4ezxy15tMMATbIWiRVrX22lIofO8", "?tab=t.ykolu0yl262x"),
  "08": registroEncontro("08", "2026-08-12", "2026-08-13", "Qr9_Tk8GpDY", "1StJcq5WjRlCQ9BTeKOl49NgMkjIviGCuCEU0jIKhL3g", "?tab=t.wjujj4n2srxa"),
  "09": registroEncontro("09", "2026-08-19", "2026-08-20", "dEPaOIIlan8"),
  "10": registroEncontro("10", "2026-08-26", "2026-08-27", "0CR00ZmN4Ww", "1OzyMOvJeRfix-jpYYHjhjG_WLHhtsaam5oPnPZ37dQg"),
  "11": registroEncontro("11", "2026-09-09", "2026-09-10", "4my0yY0i8Jk", "1h1jKwPCNWgPr68_8Gbm7q_6_uUHTG9SvgQvsbtjJgGg"),
  "12": registroEncontro("12", "2026-09-15", "2026-09-16", "rwNbHUvoSp0", "1fjoh5CCVyDgpUtmrJLHb2Hfj2YDagFA_lApWDqSZbRM"),
  "13": registroEncontro("13", "2026-09-23", "2026-09-24", "6ANsxl2F4js", "1Ad9IoSfJMIdrB60FTotz_2X_0a8Px3oS_3mW0NYMMdo"),
  "14": registroEncontro("14", "2026-09-30", "2026-10-03", "92JMRRAFD10", "1jbO4rqg1QkhVivqj9Pbyv1lxwcOlpr2Asi2AWELy5lo"),
  "15": registroEncontro("15", "2026-10-14", "2026-10-15", "RWTdtFoKk30", "1DotydamHtd3bYGLYJec3pCzV73WiwxVi8j8breiWcN4"),
  "17": registroEncontro("17", "2026-10-28", "2026-10-29", "tNJ1pnhPU-A", "1qiYHfPTj2uuJPyR6H5fJMu26m3G-NJW6Nj8hGitPM2c"),
  "18": registroEncontro("18", "2026-11-18", "2026-11-19", "4v3jSs8f6mA", "11XbG7UqW_YQUYTvKw5EGXTNdWn78Uyqie10DzPE8niQ"),
};

const PRACTICE_CASES = [
  {
    id: "abner-acessibilidade",
    featured: true,
    title: "Acessibilidade com Abner — testes narrados e legendados",
    project: "Suíte Playwright de testes de acessibilidade",
    projectUrl: "https://github.com/douglasqueirozfloripa/projeto-social-garapuvu/tree/main/acessibilidade-garapuvu/testes",
    meetingIds: ["12", "13"],
    resources: [
      {
        label: "LinkedIn de Abner Matheus de Andrade",
        url: "https://www.linkedin.com/in/abner-matheus-de-andrade/",
      },
    ],
    summary: "A avaliação manual de Abner com teclado e leitor de tela revelou barreiras de foco e navegação. No encontro seguinte, os aprendizados viraram testes Playwright/BDD com vídeos de execução, áudio simulado e legendas explicando os passos do teste.",
    topics: ["Acessibilidade", "NVDA", "Playwright", "Áudio e legendas", "WCAG"],
  },
  {
    id: "copa-2026",
    title: "Copa 2026 — simulação e testes funcionais",
    project: "Copa 2026",
    projectUrl: "https://github.com/douglasqueirozfloripa/copa-2026",
    meetingIds: ["01"],
    summary: "Na abertura, o simulador de placares foi usado para demonstrar entradas, resultados e depuração de valores inválidos.",
    topics: ["Testes funcionais", "Entradas inválidas", "Depuração"],
  },
  {
    id: "freelancer360",
    title: "FreeLancer360 — técnicas e exploração em um app real",
    project: "Pasta do FreeLancer360 no repositório do projeto",
    projectUrl: "https://github.com/douglasqueirozfloripa/projeto-social-garapuvu/tree/main/meu-primeiro-app-freelancers-360",
    demoUrl: "https://projeto-social-garapuvu-free360.vercel.app/",
    resources: [
      {
        label: "Exemplos de plano de teste",
        url: "https://docs.google.com/document/d/1I7QkdWdVyEXnICIKRAbY_OPcJN40NgJlkY80QUr6dvk/edit?tab=t.0",
      },
      {
        label: "Matriz de rastreabilidade",
        url: "https://docs.google.com/spreadsheets/d/1Kk3VftDfRDAakWgkgRYM5hBO_Z0oiaBp/edit?gid=1561088078#gid=1561088078",
      },
    ],
    meetingIds: ["03", "04", "07"],
    summary: "O app foi criado com apoio de IA e usado para testar fluxos funcionais, técnicas de caixa preta e branca, exploração manual, casos de teste e rastreabilidade.",
    topics: ["Caixa preta", "Caixa branca", "Por experiência", "Exploratório", "Funcional"],
  },
  {
    id: "app-awaken",
    title: "App Awaken — testes mobile em gamificação de exercícios",
    project: "Plano de testes do Awaken Mobile (iOS e Android)",
    projectUrl: "https://docs.google.com/spreadsheets/d/1X1_N2xd08_yOtsGDEaa3YfPilRMlJo4qbiJRT3Q1Ouw/edit?gid=8834186#gid=8834186",
    meetingIds: ["10"],
    summary: "No encontro 10, o grupo explorou o app de treino gamificado de um colega e registrou achados para acompanhamento. A planilha estrutura 111 casos de teste para seis jornadas mobile; ela é um plano de cobertura, não uma afirmação de que todos os casos foram executados.",
    topics: ["Testes exploratórios", "Mobile", "Gamificação fitness", "iOS", "Android"],
  },
  {
    id: "catch-request",
    title: "Catch Request — segurança e qualidade estática",
    project: "Garapuvu Catch Request",
    projectUrl: "https://github.com/douglasqueirozfloripa/garapuvu-catch-request",
    meetingIds: ["05"],
    summary: "Análise de requisições e verificação do projeto com ESLint, Sonar, Gitleaks e OWASP ZAP, discutindo qualidade de código e proteção de dados.",
    topics: ["ESLint", "Sonar", "Gitleaks", "OWASP ZAP"],
  },
  {
    id: "portfolio-github",
    title: "Portfólio técnico e colaboração no GitHub",
    project: "Portfólio GitHub",
    projectUrl: "https://github.com/douglasqueirozfloripa/portifolio-github",
    meetingIds: ["07"],
    summary: "As anotações do encontro 07 registram discussão sobre frameworks, colaboração em repositórios e construção de portfólios. Em acompanhamento posterior, dois alunos publicaram seus portfólios usando GitHub e Vercel; o repositório acima é material do projeto, não os portfólios individuais.",
    topics: ["GitHub", "Pull requests", "Portfólio"],
  },
  {
    id: "garapuvu-kanban",
    title: "Garapuvu Kanban — organização do trabalho",
    project: "Garapuvu Kanban",
    projectUrl: "https://github.com/douglasqueirozfloripa/garapuvu-kanban",
    meetingIds: ["09"],
    summary: "Scrum e Kanban aparecem como referências na conversa sobre qualidade e organização ágil; o repositório materializa o quadro didático do projeto.",
    topics: ["Scrum como exemplo", "Kanban como exemplo", "Fluxo de trabalho"],
  },
  {
    id: "qa-guardioes",
    title: "Comunidade QA Guardiões — site e playground",
    project: "Landing page QA Guardiões",
    projectUrl: "https://github.com/guardioesdaqualidadedev/landing-page-qa-guardioes",
    meetingIds: ["11", "13", "15"],
    summary: "Case da primeira comunidade atendida: site e playground para praticar testes manuais e automatizados, com sessões de Playwright, Cypress, Selenium, acessibilidade e certificado.",
    topics: ["Playwright", "Cypress", "Selenium", "Playground", "Certificado"],
  },
  {
    id: "help-us",
    title: "HelpUs / Acessa Aí — MVP de acessibilidade",
    project: "HelpUS",
    projectUrl: "https://github.com/douglasqueirozfloripa/help_us",
    meetingIds: ["14"],
    summary: "Prototipação de um app de apoio a pessoas com deficiência em eventos, com localização e fluxos de ajuda; a sessão explorou testes funcionais e acessibilidade com Playwright.",
    topics: ["Flutter", "Playwright", "Acessibilidade", "MVP"],
  },
  {
    id: "ervas-do-brasil",
    title: "Ervas do Brasil — QA em jogo educativo com tema de saúde",
    project: "Ervas do Brasil 2D",
    projectUrl: "https://github.com/douglasqueirozfloripa/ErvasDoBrasil_2D",
    meetingIds: ["17"],
    summary: "O encontro de 28/10 apresentou uma versão beta e um playtest que revelou bugs funcionais. O repositório documenta a evolução do jogo Unity sobre plantas medicinais e saúde, com 239 testes unitários, 38 testes de interface e lint.",
    topics: ["Unity", "Gamificação em saúde", "Playtest", "NUnit", "Lint"],
  },
  {
    id: "ia-na-pratica",
    title: "IA na Prática — experimentos de desenvolvimento com IA",
    project: "IA na Prática",
    projectUrl: "https://github.com/douglasqueirozfloripa/ia-na-pratica",
    meetingIds: ["18"],
    summary: "O encontro de Salesforce usou Claude para planejar um CRM de demonstração e seus testes. Este repositório é material complementar com experimentos de apps assistidos por IA, não o CRM criado na reunião.",
    topics: ["Claude", "IA aplicada", "Testes", "Acessibilidade"],
  },
];

const LESSON_MEETINGS = {
  "01": {
    0: ["01"],
    1: ["02"],
    2: ["02", "05", "06"],
    3: ["04"],
    4: ["04"],
    5: ["06", "12", "13"],
    6: ["07"],
    7: ["05", "08"],
    8: ["09"],
  },
  "02": {
    0: ["04", "07", "10"],
    1: ["04", "07", "10"],
    2: ["11", "13"],
    4: ["10"],
    6: ["03", "14"],
    7: ["07"],
    8: ["07"],
  },
  "03": {
    0: ["18"],
    2: ["18"],
    3: ["18"],
    4: ["17"],
    5: ["11"],
  },
  bonus: {
    1: ["08"],
    2: ["10"],
    3: ["08"],
    4: ["05"],
    5: ["18"],
  },
};

const LESSON_CITATIONS = {
  "03": {
    1: ["17"],
  },
};

function formatarDataISO(data) {
  return data.split("-").reverse().join("/");
}

const STATS = [
  { value: "50+", label: "e-mails conectados ao Meet*" },
  { value: "37", label: "aulas e práticas, incluindo introdução ao Salesforce" },
  { value: "06", label: "módulos numerados" },
  { value: "02", label: "novas trilhas para 2027" },
];

const HOWITWORKS = [
  ["Encontros", "Quartas-feiras, das 18h às 20h"],
  ["Plataforma", "Aulas remotas via Google Meet"],
  ["Inscrição", "Basta ter um e-mail e um computador com internet"],
  ["Suporte", "Professores disponíveis durante a semana"],
  ["Origem", "Florianópolis, Santa Catarina — e agora em todo o Brasil"],
  ["Idade mínima", "16 anos (com autorização dos pais)"],
];

const OBJECTIVES = [
  ["Capacitação", "Capacitar profissionais que atuam ou desejam atuar na área de tecnologia."],
  ["Integração", "Integrar profissionais e mentores no processo de tutoria."],
  ["Conexão com o mercado", "Aproximar empresas do projeto, criando um banco de profissionais capacitados."],
  ["Desenvolvimento nacional", "Ajudar no desenvolvimento tecnológico e sustentável do Brasil."],
  ["Multiplicação", "Disseminar conhecimento e formar novos tutores e professores."],
  ["Impacto social", "Abrir portas da tecnologia para pessoas de qualquer origem ou país."],
];

// Balanço da turma de 2026 e próximos passos. Os estados distinguem entregas,
// acompanhamento, pendências e itens que ainda precisam de confirmação.
const MILESTONES = [
  {
    period: "Junho 2026 — Início",
    items: [
      { t: "Primeira turma de 2026 iniciada", status: "done" },
      { t: "Encontros remotos semanais pelo Google Meet", status: "done" },
      { t: "Conteúdo de IA integrado à trilha", status: "done" },
    ],
  },
  {
    period: "2026 — entregas realizadas",
    items: [
      { t: "Módulos 1–4 estruturados, com materiais e desafio de Data Science", status: "done" },
      { t: "Encontros do Meet combinaram temas de QA, segurança, API, performance, acessibilidade e IA", status: "done" },
      { t: "Testes mobile abordados somente como validação de responsividade", status: "done" },
      { t: "Primeiro case de comunidade atendida: site QA Guardiões e prática de QA no protótipo/playground", status: "done" },
      { t: "Projetos práticos: comunidade QA, apps Flutter, Acessa Aí e jogo Ervas do Brasil", status: "done" },
      { t: "Playtest do jogo virou backlog, correções e nova rodada de testes", status: "done" },
      { t: "Dois alunos trabalharam GitHub/LinkedIn e publicaram portfólios com Vercel", status: "done" },
      { t: "Dois notebooks foram doados para dois alunos de Santa Catarina", status: "done" },
    ],
  },
  {
    period: "2026 — alcance e pendências",
    items: [
      { t: "Mais de 50 e-mails conectados ao Meet; indicador de alcance, não de concluintes", status: "done" },
      { t: "Meta de 30 formados: confirmar o total de concluintes ao fechar o ano", status: "review" },
      {
        t: "Certificado final: nenhum aluno concluiu até agora. Quem concluir o desafio receberá certificado emitido pelo instrutor",
        detail: "O desafio de QA pede três repositórios públicos em uma semana: automação de interface do SauceDemo com Cypress e Robot Framework; testes GET e POST na API JSONPlaceholder; e pipelines de CI no GitHub Actions. Também inclui cenários BDD, execução manual gravada e evidências.",
        challengeUrl: "https://github.com/douglasqueirozfloripa/projeto-social-garapuvu/blob/main/Desafio%20Final/DesafioFinal_QA_Automacao_de_Testes.pdf",
        challengeLinkText: "Ler o enunciado completo do desafio de QA (PDF)",
        link: LINKEDIN_URL,
        linkText: "Douglas Adriano Queiroz no LinkedIn",
        status: "pending",
      },
      {
        t: "Salesforce: aula de 18/11/2026 concluída; gravação publicada no YouTube",
        link: "https://www.youtube.com/watch?v=4v3jSs8f6mA",
        linkText: "Assistir ao vídeo do encontro 18",
        status: "done",
      },
      { t: "GarageBand com olhar de QA: encontro de hoje (02/12/2026); ainda sem gravação", status: "inProgress" },
      { t: "Parcerias com empresas: confirmar quais foram formalizadas", status: "review" },
    ],
  },
  {
    period: "Julho 2027 — objetivos",
    items: [
      { t: "Formar 50 pessoas", status: "pending" },
      { t: "Programa de mentoria", status: "pending" },
      { t: "Evento de formatura presencial", status: "pending" },
    ],
  },
  {
    period: "2027 — novas trilhas e conteúdos",
    items: [
      { t: "Módulo 5 — Garapuvu SoundLab: Produção Musical e QA com IA", status: "pending" },
      { t: "Módulo 6 — Salesforce, Trailhead e QA com testes de API e interface", status: "pending" },
      { t: "Validar calendário, fontes e escopo das trilhas com a turma", status: "pending" },
      { t: "Conteúdo de SQL previsto para 2027", status: "pending" },
    ],
  },
];

const CHECKLIST_STATUS = {
  done: { symbol: "✓", label: "concluído", color: COLORS.leaf },
  inProgress: { symbol: "◐", label: "em acompanhamento", color: COLORS.bloom },
  pending: { symbol: "→", label: "pendente", color: COLORS.bloom },
  review: { symbol: "!", label: "a confirmar", color: COLORS.bloom },
};

// Hook simples para revelar elementos no scroll
function useReveal() {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setShown(true); return; }
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setShown(true); io.disconnect(); } },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, shown, setShown];
}

function Reveal({ children, delay = 0, as: Tag = "div", style, onFocus, ...rest }) {
  const [ref, shown, setShown] = useReveal();
  return (
    <Tag
      ref={ref}
      // Se o foco do teclado chegar antes da animação (Tab rápido, leitor de
      // tela), revela na hora: nada de foco num elemento ainda invisível.
      onFocus={(e) => { setShown(true); onFocus?.(e); }}
      style={{
        ...style,
        opacity: shown ? 1 : 0,
        transform: shown ? "translateY(0)" : "translateY(18px)",
        transition: `opacity .7s cubic-bezier(.2,.7,.2,1) ${delay}s, transform .7s cubic-bezier(.2,.7,.2,1) ${delay}s`,
      }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

// Galho com flores do garapuvu — assinatura visual
function Branch({ blooms = 5, flip = false }) {
  return (
    <svg viewBox="0 0 200 80" width="100%" height="100%" aria-hidden="true"
      style={{ transform: flip ? "scaleX(-1)" : "none", overflow: "visible" }}>
      <path d="M5 70 Q 70 60 110 35 T 195 12" fill="none" stroke={COLORS.branch} strokeWidth="3" strokeLinecap="round" />
      <path d="M60 62 Q 80 50 70 38" fill="none" stroke={COLORS.branch} strokeWidth="2" strokeLinecap="round" />
      <path d="M130 28 Q 150 30 150 16" fill="none" stroke={COLORS.branch} strokeWidth="2" strokeLinecap="round" />
      {Array.from({ length: blooms }).map((_, i) => {
        const t = i / (blooms - 1);
        const x = 5 + t * 190;
        const y = 70 - t * 58 - Math.sin(t * Math.PI) * 6;
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse key={a} cx="0" cy="-5" rx="2.4" ry="5"
                fill={COLORS.bloom} transform={`rotate(${a})`} opacity="0.95" />
            ))}
            <circle r="2.2" fill={COLORS.bloomWarm} />
          </g>
        );
      })}
    </svg>
  );
}

// Total de visitantes que já acessaram, exibido ao lado da marca no topo.
// Pílula discreta sobre o fundo escuro do hero.
function VisitorCount() {
  const count = useVisitorCount();
  if (count == null) return null; // ainda carregando ou indisponível

  const formatted = count.toLocaleString("pt-BR");

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 7,
        padding: "5px 12px",
        borderRadius: 999,
        background: "rgba(255,255,255,.08)",
        boxShadow: "inset 0 0 0 1px rgba(255,255,255,.14)",
        fontSize: 12.5,
        fontWeight: 600,
        color: COLORS.onBand,
        lineHeight: 1,
        whiteSpace: "nowrap",
      }}
    >
      <span aria-hidden="true" style={{ fontSize: 13 }}>👁️</span>
      <strong style={{ color: COLORS.bloom }}>{formatted}</strong>
      <span style={{ color: COLORS.mist }}>{count === 1 ? "visita" : "visitas"}</span>
    </span>
  );
}

// Links para as redes sociais — registra o clique no Analytics e abre em nova aba.
function SocialLinks() {
  const links = [
    {
      href: INSTAGRAM_URL,
      label: "Instagram do Projeto Garapuvu",
      event: "social_instagram",
      icon: (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="17.2" cy="6.8" r="1.2" fill="currentColor" />
        </svg>
      ),
    },
    {
      href: YOUTUBE_URL,
      label: "Canal do Projeto Garapuvu no YouTube",
      event: "social_youtube",
      icon: (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
          <path d="M21.6 7.2c-.23-1.7-.94-2.36-2.62-2.5C16.9 4.5 14.6 4.4 12 4.4s-4.9.1-6.98.3c-1.68.14-2.4.8-2.62 2.5C2.2 8.4 2.1 10 2.1 12s.1 3.6.3 4.8c.22 1.7.94 2.36 2.62 2.5 2.08.2 4.38.3 6.98.3s4.9-.1 6.98-.3c1.68-.14 2.4-.8 2.62-2.5.2-1.2.3-2.8.3-4.8s-.1-3.6-.3-4.8zM10 15.5v-7l6 3.5-6 3.5z" />
        </svg>
      ),
    },
    {
      href: LINKEDIN_URL,
      label: "LinkedIn de Douglas Adriano Queiroz",
      event: "social_linkedin",
      icon: (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
          <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3V9zm6 0h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.4c0-1.29-.02-2.95-1.8-2.95-1.8 0-2.08 1.4-2.08 2.85V21H9V9z" />
        </svg>
      ),
    },
    {
      href: GITHUB_URL,
      label: "Repositório do Projeto Garapuvu no GitHub",
      event: "social_github",
      icon: (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
          <path d="M12 1.5a10.5 10.5 0 0 0-3.32 20.47c.53.1.72-.23.72-.5v-1.8c-2.92.63-3.54-1.4-3.54-1.4-.48-1.22-1.17-1.55-1.17-1.55-.95-.65.07-.64.07-.64 1.06.08 1.61 1.09 1.61 1.09.94 1.6 2.46 1.14 3.06.87.1-.68.37-1.14.67-1.4-2.33-.27-4.78-1.17-4.78-5.19 0-1.15.41-2.09 1.08-2.82-.11-.27-.47-1.34.1-2.79 0 0 .88-.28 2.88 1.08a9.9 9.9 0 0 1 5.24 0c2-1.36 2.88-1.08 2.88-1.08.57 1.45.21 2.52.1 2.79.67.73 1.08 1.67 1.08 2.82 0 4.03-2.46 4.92-4.8 5.18.38.33.71.97.71 1.96v2.9c0 .28.19.61.73.5A10.5 10.5 0 0 0 12 1.5z" />
        </svg>
      ),
    },
  ];

  return (
    <nav aria-label="Redes sociais">
      <ul role="list" className="gp-list-reset" style={{ display: "inline-flex", gap: 14, marginBottom: 18 }}>
        {links.map((l) => (
          <li key={l.event}>
            <a
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              // O aria-label substitui o conteúdo do link, então o aviso de nova aba
              // precisa estar nele.
              aria-label={`${l.label} (abre em nova aba)`}
              title={l.label}
              onClick={() => track(l.event)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: 42,
                height: 42,
                borderRadius: 999,
                color: COLORS.onBand,
                background: "rgba(255,255,255,.07)",
                boxShadow: "inset 0 0 0 1px rgba(255,255,255,.16)",
                transition: "color .2s, background .2s, transform .15s",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.color = COLORS.onBloom; e.currentTarget.style.background = COLORS.bloom; e.currentTarget.style.transform = "translateY(-2px)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = COLORS.onBand; e.currentTarget.style.background = "rgba(255,255,255,.07)"; e.currentTarget.style.transform = "none"; }}
            >
              {l.icon}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

// Vídeo de apresentação exibido ao lado do texto no topo da página.
// Sem YOUTUBE_ID preenchido não renderiza nada — veja a constante no topo do arquivo.
function HeroVideo() {
  const tracked = useRef(false);

  if (!YOUTUBE_ID) return null;

  // O iframe não avisa quando a pessoa dá play (isso exigiria carregar a IFrame API
  // do YouTube). Registramos o primeiro clique sobre o player como aproximação.
  const handleFirstClick = () => {
    if (tracked.current) return;
    tracked.current = true;
    track("hero_video");
  };

  return (
    <Reveal
      delay={0.12}
      onClick={handleFirstClick}
      style={{
        gridArea: "video",
        alignSelf: "center",
        width: "100%",
        aspectRatio: "16 / 9",
        borderRadius: 18,
        overflow: "hidden",
        background: "rgba(0,0,0,.35)",
        boxShadow: "inset 0 0 0 1px rgba(255,255,255,.16), 0 18px 44px rgba(0,0,0,.32)",
      }}
    >
      <iframe
        // Domínio sem cookies de rastreio do YouTube — mais amigável à LGPD.
        src={`https://www.youtube-nocookie.com/embed/${YOUTUBE_ID}`}
        title="Vídeo de apresentação do Projeto Social Garapuvu"
        allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        style={{ width: "100%", height: "100%", border: "none", display: "block" }}
      />
    </Reveal>
  );
}

// ─── Seção "Encontros gravados" ──────────────────────────────────────────
// A ideia é a pessoa assistir sem sair da landing: um player fixo à esquerda e
// a lista de encontros à direita. Clicar num item troca o vídeo do player (com
// autoplay) em vez de abrir o YouTube — por isso o `key` no iframe, que força a
// remontagem quando o ID muda.
function EncontrosSection() {
  const [atual, setAtual] = useState(0);
  // Só damos autoplay depois do primeiro clique: no carregamento da página o
  // player fica parado, esperando a pessoa decidir.
  const [autoplay, setAutoplay] = useState(false);
  const playerRef = useRef(null);
  const moldura = useRef(null);
  // Marca que o player deve receber o foco na próxima renderização. Só depois
  // de uma escolha na lista — no carregamento da página o foco não é roubado.
  const focarPlayer = useRef(false);

  const encontro = ENCONTROS[atual];
  const registro = MEETING_RECORDS[encontro.numero];
  const totalMinutos = ENCONTROS.reduce((soma, e) => soma + e.minutos, 0);

  // Depois da escolha, o foco vai para a MOLDURA do player, não para o iframe.
  // O iframe é remontado a cada troca (key) e fica carregando o YouTube; com o
  // foco dentro dele, o Tab/Shift+Tab se perdia e voltava para o topo da página.
  // A moldura é estável: o NVDA anuncia o encontro, o Tab entra nos controles
  // do vídeo e o Shift+Tab volta para o conteúdo anterior da página.
  useEffect(() => {
    if (!focarPlayer.current) return;
    focarPlayer.current = false;
    moldura.current?.focus({ preventScroll: true });
  }, [atual]);

  const escolher = (i) => {
    if (i === atual) {
      moldura.current?.focus();
      return;
    }
    focarPlayer.current = true;
    setAtual(i);
    setAutoplay(true);
    track("encontro_" + ENCONTROS[i].numero);
    // No celular a lista fica embaixo do player: sem este scroll a pessoa
    // clicaria e não veria o vídeo trocar.
    if (typeof window !== "undefined" && window.innerWidth <= 920) {
      playerRef.current?.scrollIntoView({ behavior: comportamentoDeRolagem(), block: "center" });
    }
  };

  const src =
    `https://www.youtube-nocookie.com/embed/${encontro.id}` +
    `?rel=0&modestbranding=1${autoplay ? "&autoplay=1" : ""}`;

  return (
    <section id="encontros" aria-labelledby="encontros-titulo" className="gp-wrap" style={{ paddingTop: 90, paddingBottom: 40, scrollMarginTop: 24 }}>
      <Reveal as="p" className="gp-eyebrow" style={{ color: COLORS.bloomDeep }}>
        Encontros gravados
      </Reveal>
      {/* tabIndex -1: recebe o foco quando a pessoa usa "Assistir as aulas" no topo. */}
      <Reveal as="h2" id="encontros-titulo" tabIndex={-1} delay={0.05} className="gp-display"
        style={{ fontSize: "clamp(1.9rem, 5.2vw, 2.5rem)", fontWeight: 900, margin: "10px 0 12px" }}>
        Perdeu uma aula? Assista aqui mesmo.
      </Reveal>
      <Reveal as="p" delay={0.08}
        style={{ color: COLORS.textSoft, maxWidth: 640, margin: "0 0 34px", fontSize: 16.5, lineHeight: 1.6 }}>
        {ENCONTROS.length} encontros já publicados — <Duracao minutos={totalMinutos} /> de aula, com
        teoria do CTFL e prática em projetos reais. Escolha um na lista e o vídeo
        abre nesta página.
      </Reveal>

      <div className="gp-encontros" style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 28, alignItems: "start" }}>
        {/* ── Player + resumo do encontro selecionado ── */}
        <div ref={playerRef}>
          <div
            ref={moldura}
            tabIndex={-1}
            role="group"
            aria-label={`Player de vídeo: Encontro ${encontro.numero} — ${encontro.title}`}
            aria-describedby="player-dica"
            style={{
              position: "relative",
              width: "100%",
              aspectRatio: "16 / 9",
              borderRadius: 18,
              overflow: "hidden",
              background: "#000",
              boxShadow: "0 18px 44px rgba(0,0,0,.28)",
            }}>
            <span id="player-dica" className="gp-sr-only">Tab leva ao atalho para pular o vídeo e, em seguida, aos controles dele.</span>
            {/* Com o vídeo tocando, o YouTube deixa dezenas de controles no caminho do
                Tab. O atalho aparece no foco e leva direto ao resumo do encontro. */}
            <a
              href="#encontro-resumo-titulo"
              className="gp-pular"
              onClick={(e) => {
                e.preventDefault();
                document.getElementById("encontro-resumo-titulo")?.focus();
              }}
            >
              Pular o vídeo
            </a>
            {/* Sem loading="lazy": com ele, o NVDA chegava ao quadro antes de o
                player carregar e não encontrava os controles do vídeo. */}
            <iframe
              key={encontro.id}
              src={src}
              title={`Vídeo do YouTube: Encontro ${encontro.numero} — ${encontro.title}`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              style={{ width: "100%", height: "100%", border: "none", display: "block" }}
            />
          </div>

          <div className="gp-card" style={{ padding: "24px 26px", marginTop: 18 }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap", fontSize: 12.5, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: COLORS.bloomDeep }}>
              <span>Encontro {encontro.numero}</span>
              <span style={{ color: COLORS.muted, fontWeight: 600 }}>{encontro.aulas}</span>
              <span style={{ color: COLORS.muted, fontWeight: 600 }}><span aria-hidden="true">· </span><Duracao minutos={encontro.minutos} /></span>
            </div>

            {/* tabIndex -1: destino do atalho "Pular o vídeo". */}
            <h3 id="encontro-resumo-titulo" tabIndex={-1} className="gp-display" style={{ fontSize: "clamp(1.25rem, 3.4vw, 1.6rem)", fontWeight: 900, margin: "10px 0 12px", lineHeight: 1.15 }}>
              {encontro.title}
            </h3>

            <div className="gp-encontro-datas">
              <span className="gp-lesson-status">
                <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
                  <path d="m3.5 10.5 4 4 9-9" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Encontro realizado
              </span>
              <span className="gp-lesson-record-meta">
                Encontro <time dateTime={registro.encontro}>{formatarDataISO(registro.encontro)}</time>
                {" · vídeo publicado em "}
                <time dateTime={registro.publicacao}>{formatarDataISO(registro.publicacao)}</time>
              </span>
            </div>

            <p style={{ fontSize: 15.5, lineHeight: 1.65, color: COLORS.textSoft, margin: 0 }}>
              {encontro.resumo}
            </p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 18 }}>
              {encontro.topics.map((t) => (
                <span key={t} style={{
                  fontSize: 12.5,
                  fontWeight: 600,
                  padding: "5px 12px",
                  borderRadius: 999,
                  color: COLORS.bloomDeep,
                  background: COLORS.surfaceAlt,
                }}>
                  {t}
                </span>
              ))}
            </div>

            <a
              href={`https://www.youtube.com/watch?v=${encontro.id}&list=${PLAYLIST_ID}`}
              target="_blank"
              rel="noopener noreferrer"
              className="gp-link"
              onClick={() => track("encontro_youtube")}
              // padding vertical: área de toque de pelo menos 24px de altura (WCAG 2.5.8).
              style={{ display: "inline-block", marginTop: 14, padding: "4px 0", fontSize: 14, fontWeight: 700, textDecoration: "none" }}
            >
              Abrir no YouTube <span aria-hidden="true">↗</span>
              <AvisoNovaAba />
            </a>
            {registro.anotacoesUrl && (
              <a className="gp-lesson-iconlink" href={registro.anotacoesUrl}
                target="_blank" rel="noopener noreferrer"
                aria-label={`Ler as anotações do encontro de ${formatarDataISO(registro.encontro)} (abre em nova aba)`}
                title="Anotações do Gemini">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M6 3.75h8l4 4v12.5H6z" />
                  <path d="M14 3.75v4h4M9 12h6M9 15.5h6" />
                </svg>
              </a>
            )}
          </div>
        </div>

        {/* ── Lista das trilhas disponíveis ── */}
        <div>
          {/* A altura acompanha a coluna do player; a lista completa rola sem
              esticar a seção em telas maiores. */}
          <h3 className="gp-sr-only">Escolha um encontro</h3>
          <ul role="list" className="gp-playlist gp-list-reset" style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 700, overflowY: "auto", paddingRight: 4 }}>
            {ENCONTROS.map((e, i) => {
              const ativo = i === atual;
              return (
                <li key={e.id}>
                  <button
                    type="button"
                    onClick={() => escolher(i)}
                    aria-current={ativo ? "true" : undefined}
                    className="gp-epitem"
                    style={{
                      display: "grid",
                      gridTemplateColumns: "38px 1fr",
                      gap: 12,
                      alignItems: "start",
                      textAlign: "left",
                      width: "100%",
                      cursor: "pointer",
                      border: `1px solid ${ativo ? "transparent" : COLORS.border}`,
                      borderRadius: 14,
                      padding: "13px 15px",
                      fontFamily: "inherit",
                      background: ativo ? COLORS.bloom : COLORS.surface,
                      color: ativo ? COLORS.onBloom : COLORS.text,
                      transition: "background .2s, border-color .2s, transform .15s",
                    }}
                  >
                    <span className="gp-display" style={{ fontSize: 17, fontWeight: 900, opacity: ativo ? 0.85 : 0.8, paddingTop: 1 }}>
                      <span className="gp-sr-only">Encontro </span>
                      {e.numero}
                      <span className="gp-sr-only">:</span>
                    </span>
                    <span>
                      <span style={{ display: "block", fontSize: 14.5, fontWeight: 600, lineHeight: 1.35 }}>
                        {e.title}
                      </span>
                      <span style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        marginTop: 6,
                        fontSize: 12,
                        fontWeight: 600,
                        color: ativo ? COLORS.onBloom : COLORS.muted,
                        opacity: ativo ? 0.8 : 1,
                      }}>
                        <span aria-hidden="true">{ativo ? "▶" : "▷"}</span>
                        <span className="gp-sr-only">, </span>
                        <Duracao minutos={e.minutos} />
                        <span aria-hidden="true">·</span>
                        <span className="gp-sr-only">, </span>
                        {e.aulas}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <a
            href={PLAYLIST_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("playlist_youtube")}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 9,
              marginTop: 12,
              padding: "13px 18px",
              borderRadius: 14,
              fontSize: 14,
              fontWeight: 700,
              textDecoration: "none",
              color: COLORS.text,
              border: `1px solid ${COLORS.border}`,
              background: COLORS.surface,
            }}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
              <path d="M21.6 7.2c-.23-1.7-.94-2.36-2.62-2.5C16.9 4.5 14.6 4.4 12 4.4s-4.9.1-6.98.3c-1.68.14-2.4.8-2.62 2.5C2.2 8.4 2.1 10 2.1 12s.1 3.6.3 4.8c.22 1.7.94 2.36 2.62 2.5 2.08.2 4.38.3 6.98.3s4.9-.1 6.98-.3c1.68-.14 2.4-.8 2.62-2.5.2-1.2.3-2.8.3-4.8s-.1-3.6-.3-4.8zM10 15.5v-7l6 3.5-6 3.5z" />
            </svg>
            Ver a playlist completa no YouTube
            <AvisoNovaAba />
          </a>
        </div>
      </div>
    </section>
  );
}

function PracticeCasesSection() {
  return (
    <section id="cases-praticos" aria-labelledby="cases-praticos-titulo" className="gp-wrap"
      style={{ paddingTop: 70, paddingBottom: 40 }}>
      <Reveal as="p" className="gp-eyebrow" style={{ color: COLORS.bloomDeep }}>
        Prática real · cases e encontros
      </Reveal>
      <Reveal as="h2" id="cases-praticos-titulo" delay={0.05} className="gp-display"
        style={{ fontSize: "clamp(1.9rem, 5.2vw, 2.5rem)", fontWeight: 900, margin: "10px 0 16px" }}>
        Conceitos de QA aplicados em projetos
      </Reveal>
      <p style={{ color: COLORS.textSoft, maxWidth: 820, margin: "0 0 16px", fontSize: 15.5, lineHeight: 1.65 }}>
        Esta seção complementa o currículo com projetos e práticas citados nos encontros.
        O status concluído confirma que o encontro aconteceu; não significa que todas as
        funcionalidades do projeto estejam finalizadas. O repositório central do curso está disponível em{" "}
        <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="gp-pratica-repositorio">
          Projeto Social Garapuvu no GitHub <AvisoNovaAba />
        </a>
      </p>

      <div className="gp-pratica-grid">
        {PRACTICE_CASES.map((item, index) => (
          <Reveal key={item.id} as="article" data-case={item.id}
            data-featured={item.featured ? "true" : undefined} delay={(index % 2) * 0.06}
            className={`gp-card gp-pratica-card${item.featured ? " gp-pratica-card--destaque" : ""}`}
            style={{ padding: "22px 20px" }}>
            {item.featured && <span className="gp-pratica-destaque">Case em destaque</span>}
            <h3 style={{ fontSize: 18, fontWeight: 700, lineHeight: 1.35, margin: 0 }}>
              {item.title}
            </h3>
            <p style={{ color: COLORS.textSoft, fontSize: 14.5, lineHeight: 1.55, margin: 0 }}>
              {item.summary}
            </p>
            <ul role="list" className="gp-list-reset" style={{ display: "flex", flexWrap: "wrap", gap: 6, margin: 0 }}>
              {item.topics.map((topic) => (
                <li key={topic} style={{
                  fontSize: 12,
                  fontWeight: 600,
                  padding: "4px 9px",
                  borderRadius: 999,
                  color: COLORS.bloomDeep,
                  background: COLORS.surfaceAlt,
                }}>
                  {topic}
                </li>
              ))}
            </ul>
            <div style={{ minWidth: 0 }}>
              <span style={{ fontSize: 13, color: COLORS.muted }}>Projeto: </span>
              <a href={item.projectUrl} target="_blank" rel="noopener noreferrer" className="gp-pratica-repositorio">
                {item.project} <AvisoNovaAba />
              </a>
              {item.demoUrl && (
                <a href={item.demoUrl} target="_blank" rel="noopener noreferrer" className="gp-pratica-repositorio">
                  Abrir demonstração do FreeLancer360 <AvisoNovaAba />
                </a>
              )}
            </div>
            {item.resources?.length > 0 && (
              <ul role="list" aria-label="Materiais de teste" className="gp-list-reset"
                style={{ display: "grid", gap: 4, margin: 0 }}>
                {item.resources.map((resource) => (
                  <li key={resource.url}>
                    <a href={resource.url} target="_blank" rel="noopener noreferrer" className="gp-pratica-repositorio">
                      {resource.label} <AvisoNovaAba />
                    </a>
                  </li>
                ))}
              </ul>
            )}
            <ul role="list" className="gp-pratica-encontros">
              {item.meetingIds.map((meetingId) => {
                const record = MEETING_RECORDS[meetingId];
                const dateEncontro = formatarDataISO(record.encontro);
                return (
                  <li className="gp-pratica-encontro" key={meetingId}>
                    <span className="gp-pratica-encontro-info">
                      <span className="gp-lesson-status">
                        <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
                          <path d="m3.5 10.5 4 4 9-9" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        Concluído
                      </span>
                      <span className="gp-lesson-record-meta">
                        Encontro <time dateTime={record.encontro}>{dateEncontro}</time>
                      </span>
                    </span>
                    <span className="gp-lesson-actions">
                      <a className="gp-lesson-iconlink" href={record.videoUrl}
                        target="_blank" rel="noopener noreferrer"
                        aria-label={`Assistir ao vídeo do encontro de ${dateEncontro} no YouTube (abre em nova aba)`}
                        title="Vídeo no YouTube">
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
                          <path d="M21.6 7.2c-.23-1.7-.94-2.36-2.62-2.5C16.9 4.5 14.6 4.4 12 4.4s-4.9.1-6.98.3c-1.68.14-2.4.8-2.62 2.5C2.2 8.4 2.1 10 2.1 12s.1 3.6.3 4.8c.22 1.7.94 2.36 2.62 2.5 2.08.2 4.38.3 6.98.3s4.9-.1 6.98-.3c1.68-.14 2.4-.8 2.62-2.5.2-1.2.3-2.8.3-4.8s-.1-3.6-.3-4.8zM10 15.5v-7l6 3.5-6 3.5z" />
                        </svg>
                      </a>
                      {record.anotacoesUrl && (
                        <a className="gp-lesson-iconlink" href={record.anotacoesUrl}
                          target="_blank" rel="noopener noreferrer"
                          aria-label={`Ler as anotações da IA do encontro de ${dateEncontro} (abre em nova aba)`}
                          title="Anotações da IA">
                          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M6 3.75h8l4 4v12.5H6z" />
                            <path d="M14 3.75v4h4M9 12h6M9 15.5h6" />
                          </svg>
                        </a>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

// Lê a preferência salva. Sem nada gravado, o padrão é o escuro — quem quiser
// claro troca no botão e a escolha fica valendo nas próximas visitas.
function temaInicial() {
  if (typeof window === "undefined") return "dark";
  try {
    const salvo = window.localStorage.getItem(THEME_KEY);
    if (salvo === "light" || salvo === "dark") return salvo;
  } catch {
    /* localStorage bloqueado (modo privado) — segue no padrão. */
  }
  return "dark";
}

// Botão do topo que alterna entre os temas. Mostra o ícone e o NOME do modo
// para onde o clique leva — sol/“Dia” quando está escuro, lua/“Noturno” quando
// está claro — para não deixar dúvida sobre o que o botão faz.
function ThemeToggle({ theme, onToggle }) {
  const escuro = theme === "dark";
  const destino = escuro ? "Dia" : "Noturno";
  const rotulo = escuro ? "Mudar para o tema claro (dia)" : "Mudar para o tema escuro (noturno)";

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={rotulo}
      title={rotulo}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 7,
        height: 38,
        padding: "0 14px 0 12px",
        borderRadius: 999,
        border: "none",
        cursor: "pointer",
        fontFamily: "inherit",
        fontSize: 12,
        fontWeight: 700,
        letterSpacing: "0.12em",
        textTransform: "uppercase",
        whiteSpace: "nowrap",
        color: COLORS.onBand,
        background: "rgba(255,255,255,.08)",
        boxShadow: "inset 0 0 0 1px rgba(255,255,255,.16)",
        transition: "color .2s, background .2s",
      }}
      onMouseEnter={(e) => { e.currentTarget.style.color = COLORS.onBloom; e.currentTarget.style.background = COLORS.bloom; }}
      onMouseLeave={(e) => { e.currentTarget.style.color = COLORS.onBand; e.currentTarget.style.background = "rgba(255,255,255,.08)"; }}
    >
      {escuro ? (
        // Sol — clicar leva ao tema claro.
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4.2" />
          <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4" />
        </svg>
      ) : (
        // Lua — clicar leva ao tema escuro.
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
          <path d="M21 14.2a8.6 8.6 0 0 1-11.2-11 8.8 8.8 0 1 0 11.2 11z" />
        </svg>
      )}
      <span aria-hidden="true">{destino}</span>
    </button>
  );
}

export default function GarapuvuLanding() {
  const [openModule, setOpenModule] = useState(0);
  const [theme, setTheme] = useState(temaInicial);
  // Texto da região ao vivo: o que o leitor de tela anuncia depois de uma ação
  // que não move o foco (hoje, a troca de tema).
  const [aviso, setAviso] = useState("");
  const abasRef = useRef([]);

  const selecionarModulo = (i) => {
    setOpenModule(i);
    track("modulo_" + MODULES[i].slug);
  };

  // Acordeão da WAI-ARIA: Tab passa por todos os módulos e pelo conteúdo do que
  // estiver aberto; Enter/Espaço abrem um módulo. As setas ↑/↓ (e Home/End) são
  // um atalho para pular direto entre os botões dos módulos.
  const navegarModulos = (e, i) => {
    const n = MODULES.length;
    let j;
    switch (e.key) {
      case "ArrowDown": j = (i + 1) % n; break;
      case "ArrowUp": j = (i - 1 + n) % n; break;
      case "Home": j = 0; break;
      case "End": j = n - 1; break;
      default: return;
    }
    e.preventDefault();
    abasRef.current[j]?.focus();
  };

  // O tema vive no <html>, não neste componente: assim as variáveis CSS valem
  // para a página toda (inclusive a cor de fundo atrás do conteúdo, no bounce
  // do scroll) e a barra do navegador no celular acompanha.
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#0A1728" : "#0E1F38");
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* ignora — a troca vale para esta sessão mesmo sem poder salvar. */
    }
  }, [theme]);

  const alternarTema = () => {
    const proximo = theme === "dark" ? "light" : "dark";
    setTheme(proximo);
    setAviso(proximo === "light" ? "Tema claro ativado" : "Tema escuro ativado");
    track("tema_" + proximo);
  };

  return (
    <div style={{ background: COLORS.page, color: COLORS.text, minHeight: "100vh", fontFamily: "'Inter', system-ui, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,900&family=Inter:wght@400;500;600;700&display=swap');
        ${THEME_CSS}
        * { box-sizing: border-box; }
        html, body { background: ${COLORS.page}; }
        /* Suaviza a troca de tema, mas respeita quem pediu menos animação. */
        @media (prefers-reduced-motion: no-preference) {
          body, .gp-card, .gp-modtab { transition: background-color .25s ease, color .25s ease, border-color .25s ease; }
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            animation-delay: 0.01ms !important;
            transition-duration: 0.01ms !important;
            transition-delay: 0s !important;
            scroll-behavior: auto !important;
          }
        }
        html, body { margin: 0; overflow-x: hidden; max-width: 100%; }
        img, video { max-width: 100%; height: auto; }
        .gp-wrap { max-width: 1120px; margin: 0 auto; padding: 0 24px; }
        .gp-display { font-family: 'Fraunces', Georgia, serif; line-height: 1.02; letter-spacing: -0.02em; }
        .gp-eyebrow { font-size: 12px; font-weight: 700; letter-spacing: 0.22em; text-transform: uppercase; }
        .gp-btn { cursor: pointer; border: none; font-family: inherit; font-weight: 700;
          border-radius: 999px; padding: 15px 30px; font-size: 15px; transition: transform .15s, box-shadow .15s; }
        .gp-btn:hover { transform: translateY(-2px); box-shadow: 0 12px 30px rgba(240,138,0,.35); }
        .gp-btn:focus-visible { outline: 3px solid ${COLORS.bloom}; outline-offset: 3px; }
        .gp-lesson { display: grid; grid-template-columns: 34px 1fr; gap: 14px; align-items: start;
          padding: 11px 0; border-bottom: 1px solid ${COLORS.border}; }
        .gp-lesson:last-child { border-bottom: none; }
        .gp-lesson-content { min-width: 0; }
        .gp-lesson-title { display: block; font-size: 15.5px; line-height: 1.4; }
        .gp-lesson-records { display: grid; gap: 4px; list-style: none; margin: 8px 0 0; padding: 0; }
        .gp-lesson-record { display: flex; flex-wrap: wrap; align-items: center; gap: 5px 12px;
          font-size: 13px; line-height: 1.4; }
        .gp-lesson-status { display: inline-flex; align-items: center; gap: 5px; color: ${COLORS.bloomDeep}; font-weight: 700; }
        .gp-lesson-citation { color: ${COLORS.muted}; font-size: 12.5px; font-weight: 600; }
        .gp-lesson-record-meta { color: ${COLORS.muted}; }
        .gp-lesson-actions { display: inline-flex; align-items: center; gap: 4px; }
        .gp-lesson-iconlink { display: inline-flex; align-items: center; justify-content: center;
          width: 32px; height: 32px; border-radius: 8px; color: ${COLORS.text}; }
        .gp-lesson-iconlink:hover { background: ${COLORS.surfaceAlt}; }
        .gp-encontro-datas { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; margin-bottom: 12px; }
        .gp-pratica-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; }
        .gp-pratica-card { display: flex; min-width: 0; flex-direction: column; gap: 12px; overflow-wrap: anywhere; }
        .gp-pratica-card--destaque { border: 2px solid ${COLORS.bloomDeep}; }
        .gp-pratica-destaque { width: fit-content; padding: 4px 9px; border-radius: 999px;
          color: ${COLORS.bloomDeep}; background: ${COLORS.surfaceAlt}; font-size: 12px;
          font-weight: 800; letter-spacing: .04em; text-transform: uppercase; }
        .gp-pratica-repositorio { display: flex; flex-wrap: wrap; align-items: center; gap: 4px;
          width: fit-content; max-width: 100%; min-height: 32px; overflow-wrap: anywhere;
          color: ${COLORS.bloomDeep}; font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }
        .gp-pratica-encontros { display: grid; gap: 8px; list-style: none; margin: auto 0 0; padding: 12px 0 0;
          border-top: 1px solid ${COLORS.border}; }
        .gp-pratica-encontro { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
          gap: 4px 10px; font-size: 13px; line-height: 1.4; }
        .gp-pratica-encontro-info { display: flex; min-width: 0; flex-wrap: wrap; align-items: center; gap: 4px 10px; }
        .gp-num { font-family: 'Fraunces', serif; font-weight: 600; color: ${COLORS.bloomDeep}; font-size: 15px; padding-top: 1px; }
        /* Duas colunas: botões na 1ª (uma linha cada) e o conteúdo aberto na 2ª,
           ocupando todas as linhas. A última linha (1fr) absorve a altura extra
           do conteúdo, para os botões não se espaçarem. */
        .gp-modlayout { display: grid; grid-template-columns: 320px 1fr; column-gap: 40px; row-gap: 10px;
          grid-template-rows: repeat(${MODULES.length}, auto) 1fr; align-items: start; }
        .gp-modhead { grid-column: 1; }
        .gp-modpainel { grid-column: 2; grid-row: 1 / -1; }
        .gp-modtab { cursor: pointer; text-align: left; width: 100%; background: none; border: none;
          font-family: inherit; padding: 18px 20px; border-radius: 16px; }
        .gp-modtab:focus-visible { outline: 3px solid ${COLORS.bloom}; outline-offset: 2px; }
        .gp-card { background: ${COLORS.surface}; border: 1px solid ${COLORS.border};
          border-radius: 18px; box-shadow: var(--gp-card-shadow); }
        a.gp-link { color: ${COLORS.bloomDeep}; }
        .gp-grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
        .gp-row2 { display: grid; grid-template-columns: 150px 1fr; gap: 16px; }

        /* Lista de encontros: hover só onde há mouse, para o toque no celular
           não deixar o item "grudado" no estado de hover. */
        @media (hover: hover) {
          .gp-epitem:hover { border-color: ${COLORS.bloom} !important; transform: translateY(-2px); }
        }
        .gp-epitem:focus-visible { outline: 3px solid ${COLORS.bloom}; outline-offset: 2px; }

        /* ── Acessibilidade ── */
        /* Texto só para leitor de tela: some da tela, continua na árvore de acessibilidade. */
        .gp-sr-only { position: absolute !important; width: 1px; height: 1px; padding: 0; margin: -1px;
          overflow: hidden; clip: rect(0 0 0 0); clip-path: inset(50%); white-space: nowrap; border: 0; }
        .gp-list-reset { list-style: none; margin: 0; padding: 0; }
        /* Contorno de foco em TODO elemento focável (links, ícones, tema, player),
           não só nos botões que já tinham regra própria. */
        :focus-visible { outline: 3px solid ${COLORS.bloom}; outline-offset: 3px; }
        /* O player fica num wrapper com overflow hidden: o contorno vai para dentro. */
        iframe:focus-visible { outline-offset: -3px; }
        /* No CTA dourado, contorno dourado não apareceria. */
        .gp-cta :focus-visible { outline-color: ${COLORS.onBloom}; }
        a.gp-btn { display: inline-block; text-decoration: none; text-align: center; }
        /* Atalho "Pular o vídeo": fora da tela até receber o foco do teclado. */
        .gp-pular { position: absolute; left: 12px; top: 12px; z-index: 2; padding: 10px 16px;
          border-radius: 999px; font-weight: 700; font-size: 14px; text-decoration: none;
          background: ${COLORS.bloom}; color: ${COLORS.onBloom}; transform: translateY(-200%); }
        .gp-pular:focus { position: fixed; left: 12px; top: 12px; z-index: 20;
          transform: none; outline-color: ${COLORS.onBand}; }
        .gp-playlist { scrollbar-width: thin; scrollbar-color: ${COLORS.border} transparent; }
        .gp-playlist::-webkit-scrollbar { width: 8px; }
        .gp-playlist::-webkit-scrollbar-thumb { background: ${COLORS.border}; border-radius: 999px; }
        .gp-playlist::-webkit-scrollbar-track { background: transparent; }

        .gp-herolayout { display: grid; grid-template-columns: 1fr; grid-template-areas: "texto" "acoes"; }
        .gp-herolayout--video { grid-template-columns: 1fr 420px; column-gap: 48px;
          grid-template-areas: "texto video" "acoes video"; }

        /* ── Tablet ── */
        @media (max-width: 920px) {
          /* Uma coluna só: texto, vídeo e botões, na mesma ordem do Tab. */
          .gp-herolayout--video { grid-template-columns: 1fr; row-gap: 32px;
            grid-template-areas: "texto" "video" "acoes"; }
          /* Player em cima, lista embaixo — e a lista deixa de rolar sozinha,
             para não criar uma segunda rolagem dentro da página. */
          .gp-encontros { grid-template-columns: 1fr !important; }
          .gp-playlist { max-height: none !important; }
          .gp-grid3 { grid-template-columns: 1fr 1fr !important; }
          /* Uma coluna: cada módulo com o conteúdo logo abaixo (acordeão). */
          .gp-modlayout { grid-template-columns: 1fr; grid-template-rows: none; }
          .gp-modhead, .gp-modpainel { grid-column: 1 !important; grid-row: auto !important; }
        }

        /* ── Celular ── */
        @media (max-width: 760px) {
          .gp-wrap { padding: 0 18px; }
          .gp-grid2 { grid-template-columns: 1fr !important; }
          .gp-grid3 { grid-template-columns: 1fr !important; }
          .gp-pratica-grid { grid-template-columns: 1fr; }
          .gp-stats { grid-template-columns: 1fr 1fr !important; }
          .gp-row2 { grid-template-columns: 1fr !important; gap: 2px !important; padding: 12px 0 !important; }
        }

        /* ── Celular pequeno ── */
        @media (max-width: 400px) {
          .gp-btn { width: 100%; }
        }
        @media (max-width: 320px) {
          .gp-stats { grid-template-columns: 1fr !important; }
        }
      `}</style>

      {/* Região ao vivo: anuncia ao leitor de tela ações que não mudam o foco. */}
      <div className="gp-sr-only" role="status" aria-live="polite">{aviso}</div>

      {/* Conteúdo principal (landmark "main"). Começa no topo para o h1 ficar
          dentro dele — o NVDA chega aqui com a tecla D ou Q. */}
      <main id="conteudo-principal">

        {/* HERO */}
        <div style={{ background: COLORS.band, color: COLORS.onBand, position: "relative", overflow: "hidden" }}>
          {/* Imagem de fundo (garapuvu florido) — espelhada para jogar as flores
              para a direita, longe do texto à esquerda. Por ser CSS, não tem alt:
              o role="img" + aria-label dá a ela uma descrição para o leitor de tela. */}
          <div
            role="img"
            aria-label="Árvore de garapuvu florida, com flores amarelas"
            style={{ position: "absolute", inset: 0,
              backgroundImage: `url(${heroBg})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              transform: "scaleX(-1)" }} />
          {/* Overlay escuro: forte à esquerda (texto legível) e suave à direita
              (deixa as flores aparecerem), com leve escurecida geral. */}
          <div aria-hidden="true" style={{ position: "absolute", inset: 0,
            background: `linear-gradient(90deg, ${COLORS.band} 0%, rgba(${COLORS.bandRgb},.82) 38%, rgba(${COLORS.bandRgb},.45) 70%, rgba(${COLORS.bandRgb},.2) 100%)` }} />
          <div aria-hidden="true" style={{ position: "absolute", inset: 0,
            background: `linear-gradient(to top, ${COLORS.band} 0%, transparent 28%)` }} />
          <div className="gp-wrap" style={{ position: "relative", paddingTop: 40, paddingBottom: 64 }}>
            {/* Barra do topo: marca, visitas e tema. Não é <nav> — não tem links. */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 70, gap: 12, flexWrap: "wrap" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 12 }}>
                <span className="gp-display" style={{ fontWeight: 900, fontSize: 22 }}>
                  Garapuvu<span style={{ color: COLORS.bloom }}>.</span>
                </span>
                <VisitorCount />
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 14 }}>
                <span className="gp-eyebrow" style={{ color: COLORS.mist }}>Turma 2026</span>
                <ThemeToggle theme={theme} onToggle={alternarTema} />
              </span>
            </div>

            {/* Texto à esquerda; o vídeo (quando publicado) entra na coluna da direita.
                Sem YOUTUBE_ID o grid vira coluna única e o topo fica como antes.

                Ordem no HTML: texto → vídeo → botões. É ela que define a ordem do
                Tab e da leitura do NVDA: o vídeo de apresentação vem antes de
                "Quero participar". As áreas do grid (ver .gp-herolayout no CSS)
                mantêm o vídeo visualmente na coluna da direita no desktop. */}
            <div className={"gp-herolayout" + (YOUTUBE_ID ? " gp-herolayout--video" : "")}>
              <div style={{ gridArea: "texto" }}>
                <Reveal as="p" className="gp-eyebrow" style={{ color: COLORS.bloom, marginBottom: 22 }}>
                  <span aria-hidden="true">● </span>Projeto Social · 100% gratuito · remoto
                </Reveal>

                <Reveal delay={0.05}>
                  <h1 className="gp-display gp-hero-h1" style={{ fontSize: "clamp(2.4rem, 8vw, 4.75rem)", fontWeight: 900, margin: 0, maxWidth: 880 }}>
                    Aprender tecnologia de graça, de{" "}
                    <span style={{ color: COLORS.bloom, fontStyle: "italic" }}>qualquer lugar</span> do mundo.
                  </h1>
                </Reveal>

                <Reveal delay={0.12}>
                  <p style={{ fontSize: 19, lineHeight: 1.6, color: COLORS.onBandBody, maxWidth: 620, marginTop: 26 }}>
                    Desde 2020, o Garapuvu ensina lógica de programação, desenvolvimento e
                    testes de software — e, agora, Inteligência Artificial e Data Science
                    aplicados. De Florianópolis a outros estados do Brasil, e até outros países.
                  </p>
                </Reveal>
              </div>

              <HeroVideo />

              <div style={{ gridArea: "acoes" }}>
                <Reveal delay={0.18} style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 34 }}>
                  <button type="button" className="gp-btn" onClick={() => openWhatsApp("hero_inscrever")}
                    style={{ background: COLORS.bloom, color: COLORS.onBloom, cursor: "pointer" }}>
                    Quero participar <span aria-hidden="true">→</span>
                    <AvisoNovaAba texto="abre o WhatsApp em nova aba" />
                  </button>
                  {/* Estes dois levam a outra parte da página, então são LINKS (o NVDA
                      lê "link, na mesma página") — e movem o foco junto com a rolagem. */}
                  <a href="#encontros" className="gp-btn" onClick={(e) => irParaSecao(e, "encontros", "encontros-titulo", "hero_encontros")}
                    style={{ background: "rgba(255,255,255,.1)", color: COLORS.onBand, boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,.3)" }}>
                    <span aria-hidden="true">▶ </span>Assistir as aulas
                  </a>
                  <a href="#conteudo" className="gp-btn" onClick={(e) => irParaSecao(e, "conteudo", "conteudo-titulo", "hero_conteudo")}
                    style={{ background: "transparent", color: COLORS.onBand, boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,.3)" }}>
                    Ver o conteúdo
                  </a>
                </Reveal>

                <div style={{ height: 70, marginTop: 36, maxWidth: 520 }}>
                  <Branch blooms={6} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* STATS */}
        <section aria-label="Números do projeto" className="gp-wrap" style={{ marginTop: -34, position: "relative", zIndex: 2 }}>
          <ul role="list" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }} className="gp-stats gp-list-reset">
            {STATS.map((s, i) => (
              <Reveal as="li" key={s.label} delay={i * 0.06} className="gp-card"
                style={{ padding: "26px 20px", textAlign: "center" }}>
                <div className="gp-display" style={{ fontSize: "clamp(2rem, 6vw, 2.625rem)", fontWeight: 900, color: COLORS.bloomDeep }}>{s.value}</div>
                <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: COLORS.muted, marginTop: 4 }}>
                  {s.label}
                </div>
              </Reveal>
            ))}
          </ul>
          <p style={{ fontSize: 12, color: COLORS.muted, margin: "10px 0 0", textAlign: "right" }}>
            * E-mails conectados ao Meet não representam necessariamente alunos únicos ou concluintes.
          </p>
        </section>

        {/* COMO FUNCIONA */}
        <section aria-labelledby="como-funciona-titulo" className="gp-wrap" style={{ paddingTop: 90, paddingBottom: 30 }}>
          <Reveal as="p" className="gp-eyebrow" style={{ color: COLORS.bloomDeep }}>Como funciona</Reveal>
          <Reveal as="h2" id="como-funciona-titulo" delay={0.05} className="gp-display" style={{ fontSize: "clamp(1.9rem, 5.2vw, 2.5rem)", fontWeight: 900, margin: "10px 0 36px" }}>
            Um encontro por semana. O ano inteiro com você.
          </Reveal>
          {/* Lista de definição: o NVDA lê cada par como termo + descrição. */}
          <dl style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 56px", margin: 0 }} className="gp-grid2">
            {HOWITWORKS.map(([k, v], i) => (
              <Reveal key={k} delay={i * 0.05} className="gp-row2"
                style={{ padding: "16px 0", borderTop: `1px solid ${COLORS.border}` }}>
                <dt style={{ fontWeight: 700, color: COLORS.bloomDeep }}>{k}</dt>
                <dd style={{ color: COLORS.textSoft, margin: 0 }}>{v}</dd>
              </Reveal>
            ))}
          </dl>
          <Reveal className="gp-card" delay={0.1}
            style={{ marginTop: 28, padding: "18px 22px", background: COLORS.surfaceAlt, borderColor: "transparent", fontSize: 14.5, color: COLORS.muted }}>
            <strong style={{ color: COLORS.text }}>Importante:</strong> participantes a partir de 16 anos são bem-vindos
            mediante autorização dos pais ou responsáveis. Qualquer nacionalidade pode participar.
          </Reveal>
        </section>

        {/* CURRÍCULO — assinatura: módulos como ramos */}
        <section id="conteudo" aria-labelledby="conteudo-titulo" style={{ background: COLORS.band, color: COLORS.onBand, marginTop: 70, scrollMarginTop: 24 }}>
          <div className="gp-wrap" style={{ paddingTop: 80, paddingBottom: 80 }}>
            <Reveal as="p" className="gp-eyebrow" style={{ color: COLORS.bloom }}>Planejamento do curso 2026–2027</Reveal>
            {/* tabIndex -1: recebe o foco quando a pessoa usa "Ver o conteúdo" no topo. */}
            <Reveal as="h2" id="conteudo-titulo" tabIndex={-1} delay={0.05} className="gp-display" style={{ fontSize: "clamp(1.9rem, 5.4vw, 2.625rem)", fontWeight: 900, margin: "10px 0 8px" }}>
              Seis módulos, do fundamento à <span style={{ color: COLORS.bloom, fontStyle: "italic" }}>Inteligência Artificial</span>, aos dados e às novas trilhas.
            </Reveal>
            <p style={{ color: COLORS.onBandCaption, marginBottom: 40, maxWidth: 560 }}>
              O catálogo de 2026 reúne 36 aulas e práticas. O tema Mercado inclui uma introdução à ferramenta Salesforce;
              os demais conteúdos foram trabalhados em encontros do Meet. SQL fica planejado para 2027.
              Para 2027, anunciamos duas novas trilhas: Produção Musical e Salesforce com QA.
            </p>

            {/* Acordeão: no HTML, cada botão de módulo vem seguido do próprio
                conteúdo. É essa a ordem do Tab e do NVDA: Módulo 01 → aulas do 01 →
                Módulo 02 → ... O grid (ver .gp-modlayout no CSS) mantém o visual de
                duas colunas no desktop: botões à esquerda, conteúdo à direita. */}
            <div className="gp-modlayout">
              {MODULES.map((m, i) => {
                const active = i === openModule;
                return (
                  <React.Fragment key={m.n}>
                    <h3 className="gp-modhead" style={{ margin: 0, gridRow: i + 1 }}>
                      <button type="button" className="gp-modtab"
                        ref={(el) => { abasRef.current[i] = el; }}
                        id={`modulo-botao-${m.slug}`}
                        aria-expanded={active}
                        aria-controls={`modulo-painel-${m.slug}`}
                        onClick={() => selecionarModulo(i)}
                        onKeyDown={(e) => navegarModulos(e, i)}
                        style={{ background: active ? COLORS.bloom : "rgba(255,255,255,.05)", color: active ? COLORS.onBloom : COLORS.onBand }}>
                        <span className="gp-display" style={{ display: "block", fontSize: 13, fontWeight: 600, opacity: active ? 0.9 : 0.85 }}>Módulo {m.n}</span>
                        <span className="gp-display" style={{ display: "block", fontSize: 21, fontWeight: 900, lineHeight: 1.1, marginTop: 4 }}>{m.title}</span>
                      </button>
                    </h3>

                    {/* aulas do módulo — só o aberto aparece */}
                    <div className="gp-card gp-modpainel" id={`modulo-painel-${m.slug}`} role="region" tabIndex={0}
                      aria-labelledby={`modulo-botao-${m.slug}`}
                      hidden={!active}
                      style={{ padding: "30px 32px", background: COLORS.surface, color: COLORS.text }}>
                      <p style={{ fontSize: 14, color: COLORS.muted, fontStyle: "italic", margin: "0 0 18px" }}>
                        {m.tag}
                      </p>
                      <ol role="list" className="gp-list-reset">
                        {m.lessons.map((l, j) => {
                          const meetingIds = LESSON_MEETINGS[m.slug]?.[j] ?? [];
                          const citationIds = LESSON_CITATIONS[m.slug]?.[j] ?? [];
                          const evidence = [
                            ...meetingIds.map((meetingId) => ({ meetingId, status: "Concluído" })),
                            ...citationIds.map((meetingId) => ({ meetingId, status: "Citado em encontro; sem aula prática dedicada" })),
                          ];
                          return (
                            <li className="gp-lesson" key={j}>
                              <span className="gp-num" aria-hidden="true">{String(j + 1).padStart(2, "0")}</span>
                              <div className="gp-lesson-content">
                                <span className="gp-lesson-title">{l}</span>
                                {evidence.length > 0 && (
                                  <ul className="gp-lesson-records">
                                    {evidence.map(({ meetingId, status }) => {
                                      const record = MEETING_RECORDS[meetingId];
                                      const dateEncontro = formatarDataISO(record.encontro);
                                      const datePublicacao = formatarDataISO(record.publicacao);
                                      const prefix = `aula-${m.slug}-${j}-encontro-${record.id}`;
                                      return (
                                        <li className="gp-lesson-record" key={record.id}>
                                          {status === "Concluído" ? (
                                            <span className="gp-lesson-status">
                                              <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
                                                <path d="m3.5 10.5 4 4 9-9" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                                              </svg>
                                              Concluído
                                            </span>
                                          ) : (
                                            <span className="gp-lesson-citation">{status}</span>
                                          )}
                                          <span className="gp-lesson-record-meta">
                                            Encontro <time dateTime={record.encontro}>{dateEncontro}</time>
                                            {" · vídeo publicado em "}
                                            <time dateTime={record.publicacao}>{datePublicacao}</time>
                                          </span>
                                          <span className="gp-lesson-actions">
                                            <a id={`${prefix}-video`} className="gp-lesson-iconlink"
                                              href={record.videoUrl} target="_blank" rel="noopener noreferrer"
                                              aria-label={`Assistir ao vídeo do encontro de ${dateEncontro} no YouTube (abre em nova aba)`}
                                              title="Vídeo no YouTube">
                                              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
                                                <path d="M21.6 7.2c-.23-1.7-.94-2.36-2.62-2.5C16.9 4.5 14.6 4.4 12 4.4s-4.9.1-6.98.3c-1.68.14-2.4.8-2.62 2.5C2.2 8.4 2.1 10 2.1 12s.1 3.6.3 4.8c.22 1.7.94 2.36 2.62 2.5 2.08.2 4.38.3 6.98.3s4.9-.1 6.98-.3c1.68-.14 2.4-.8 2.62-2.5.2-1.2.3-2.8.3-4.8s-.1-3.6-.3-4.8zM10 15.5v-7l6 3.5-6 3.5z" />
                                              </svg>
                                            </a>
                                            {record.anotacoesUrl && (
                                              <a id={`${prefix}-anotacoes`} className="gp-lesson-iconlink"
                                                href={record.anotacoesUrl} target="_blank" rel="noopener noreferrer"
                                                aria-label={`Ler as anotações da IA do encontro de ${dateEncontro} (abre em nova aba)`}
                                                title="Anotações da IA">
                                                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                                  <path d="M6 3.75h8l4 4v12.5H6z" />
                                                  <path d="M14 3.75v4h4M9 12h6M9 15.5h6" />
                                                </svg>
                                              </a>
                                            )}
                                          </span>
                                        </li>
                                      );
                                    })}
                                  </ul>
                                )}
                              </div>
                            </li>
                          );
                        })}
                      </ol>
                    </div>
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </section>

        {/* ENCONTROS GRAVADOS */}
        <EncontrosSection />

        {/* CASES PRÁTICOS */}
        <PracticeCasesSection />

        {/* OBJETIVOS */}
        <section aria-labelledby="objetivos-titulo" className="gp-wrap" style={{ paddingTop: 90, paddingBottom: 30 }}>
          <Reveal as="p" className="gp-eyebrow" style={{ color: COLORS.bloomDeep }}>Objetivos</Reveal>
          <Reveal as="h2" id="objetivos-titulo" delay={0.05} className="gp-display" style={{ fontSize: "clamp(1.9rem, 5.2vw, 2.5rem)", fontWeight: 900, margin: "10px 0 40px" }}>
            Por que o Garapuvu existe
          </Reveal>
          <div className="gp-grid3">
            {OBJECTIVES.map(([t, d], i) => (
              <Reveal key={t} delay={(i % 3) * 0.06} className="gp-card" style={{ padding: "24px 22px" }}>
                <div aria-hidden="true" style={{ width: 28, height: 4, borderRadius: 4, background: COLORS.bloom, marginBottom: 14 }} />
                <h3 style={{ fontSize: 18, fontWeight: 700, margin: "0 0 8px" }}>{t}</h3>
                <p style={{ fontSize: 14.5, lineHeight: 1.55, color: COLORS.textSoft, margin: 0 }}>{d}</p>
              </Reveal>
            ))}
          </div>
        </section>

        {/* MARCOS */}
        <section aria-labelledby="marcos-titulo" className="gp-wrap" style={{ paddingTop: 70, paddingBottom: 40 }}>
          <Reveal as="p" className="gp-eyebrow" style={{ color: COLORS.bloomDeep }}>Balanço 2026 · próximos passos 2027</Reveal>
          <Reveal as="h2" id="marcos-titulo" delay={0.05} className="gp-display" style={{ fontSize: "clamp(1.9rem, 5.2vw, 2.5rem)", fontWeight: 900, margin: "10px 0 40px" }}>
            O ano, ramo a ramo
          </Reveal>
          <p style={{ color: COLORS.textSoft, maxWidth: 760, margin: "-20px 0 28px", fontSize: 14.5, lineHeight: 1.55 }}>
            Checklist consolidado a partir dos vídeos públicos, dos materiais do projeto, do resumo do Meet de 1º de dezembro
            e das informações da coordenação. A contagem do Meet mede alcance, não certificação.
            {" "}
            <a href="https://www.youtube.com/channel/UCST9VOQUtVUC2A2enxcJsQQ" target="_blank" rel="noopener noreferrer"
              style={{ color: COLORS.bloomDeep, fontWeight: 700 }}>
              Ver o canal do Projeto Garapuvu
              <AvisoNovaAba />
            </a>.
          </p>
          <div className="gp-grid3">
            {MILESTONES.map((m, i) => (
              <Reveal key={m.period} delay={i * 0.08} className="gp-card" style={{ padding: "26px 24px" }}>
                <h3 className="gp-display" style={{ fontSize: 20, fontWeight: 900, color: COLORS.bloomDeep, margin: "0 0 16px" }}>
                  {m.period}
                </h3>
                <ul role="list" className="gp-list-reset">
                  {m.items.map((it) => {
                    const state = CHECKLIST_STATUS[it.status];
                    return (
                      <li key={it.t} style={{ display: "flex", gap: 10, padding: "8px 0", fontSize: 14.5, color: COLORS.textSoft }}>
                        <span aria-hidden="true" style={{ color: state.color, fontWeight: 700 }}>
                          {state.symbol}
                        </span>
                        <div>
                          {it.t}
                          {it.detail && (
                            <p style={{ color: COLORS.textSoft, margin: "6px 0", lineHeight: 1.55 }}>
                              {it.detail}
                            </p>
                          )}
                          {it.challengeUrl && (
                            <a href={it.challengeUrl} target="_blank" rel="noopener noreferrer"
                              style={{ color: COLORS.bloomDeep, fontWeight: 700 }}>
                              {it.challengeLinkText} <AvisoNovaAba />
                            </a>
                          )}
                          {it.link && (
                            <>
                              {" "}
                              <a href={it.link} target="_blank" rel="noopener noreferrer"
                                style={{ color: COLORS.bloomDeep, fontWeight: 700 }}>
                                {it.linkText} <AvisoNovaAba />
                              </a>.
                            </>
                          )}
                          <span className="gp-sr-only"> ({state.label})</span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </Reveal>
            ))}
          </div>
          <Reveal as="article" className="gp-card" style={{ marginTop: 24, padding: "26px 24px" }}>
            <h3 id="case-comunidade-titulo" className="gp-display"
              style={{ fontSize: 20, fontWeight: 900, color: COLORS.bloomDeep, margin: "0 0 12px" }}>
              Case do projeto: Comunidade QA Guardiões
            </h3>
            <p style={{ color: COLORS.textSoft, fontSize: 15, lineHeight: 1.55, maxWidth: 850, margin: "0 0 16px" }}>
              O Projeto Social Garapuvu construiu o site da Comunidade QA Guardiões como seu primeiro
              case de comunidade atendida. O protótipo e o playground apoiaram práticas de QA e abertura de bugs.
            </p>
            <p style={{ color: COLORS.textSoft, fontSize: 14.5, lineHeight: 1.55, maxWidth: 850, margin: "0 0 16px" }}>
              O playground também oferece um certificado próprio: a pessoa deve concluir os 12 desafios e
              enviar vídeos comprovando o resultado esperado de cada um. Após a conferência das evidências,
              recebe um certificado PDF da comunidade com carga horária, código de verificação e conteúdo programático.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 18 }}>
              <a href="https://comunidade-qa-guardioes.firebaseapp.com/" target="_blank" rel="noopener noreferrer"
                style={{ color: COLORS.bloomDeep, fontWeight: 700, display: "inline-flex", alignItems: "center", minHeight: 24 }}>
                Visitar o site da Comunidade QA Guardiões
                <AvisoNovaAba />
              </a>
              <a href="https://comunidade-qa-guardioes.firebaseapp.com/playground" target="_blank" rel="noopener noreferrer"
                style={{ color: COLORS.bloomDeep, fontWeight: 700, display: "inline-flex", alignItems: "center", minHeight: 24 }}>
                Acessar o playground de QA
                <AvisoNovaAba />
              </a>
            </div>
          </Reveal>
        </section>

        {/* CTA */}
        <section aria-labelledby="cta-titulo" className="gp-wrap" style={{ paddingTop: 50, paddingBottom: 90 }}>
          <Reveal className="gp-cta" style={{ background: `linear-gradient(120deg, ${COLORS.bloomWarm}, ${COLORS.bloom})`,
            borderRadius: 28, padding: "56px 40px", textAlign: "center", color: COLORS.onBloom, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", right: 10, top: 10, width: 180, height: 90, opacity: 0.85 }}>
              <Branch blooms={5} flip />
            </div>
            <h2 id="cta-titulo" className="gp-display" style={{ fontSize: "clamp(1.8rem, 5vw, 2.375rem)", fontWeight: 900, margin: 0, position: "relative" }}>
              Quer fazer parte do projeto?
            </h2>
            <p style={{ maxWidth: 520, margin: "14px auto 28px", fontSize: 17, fontWeight: 500, position: "relative" }}>
              Conheça o conteúdo das aulas e inscreva-se na próxima turma. Basta um
              e-mail e um computador com internet.
            </p>
            <button type="button" className="gp-btn" onClick={() => openWhatsApp("cta_inscrever")}
              style={{ background: COLORS.onBloom, color: COLORS.bloom, position: "relative", cursor: "pointer" }}>
              Saiba mais e participe <span aria-hidden="true">→</span>
              <AvisoNovaAba texto="abre o WhatsApp em nova aba" />
            </button>
          </Reveal>
        </section>

      </main>

      {/* FOOTER */}
      <footer style={{ background: COLORS.band, color: COLORS.onBandFooter, textAlign: "center", padding: "34px 24px", fontSize: 14 }}>
        <div className="gp-display" style={{ color: COLORS.onBand, fontWeight: 900, fontSize: 18, marginBottom: 6 }}>
          Garapuvu<span style={{ color: COLORS.bloom }}>.</span>
        </div>
        <SocialLinks />
        Projeto Social Garapuvu 2026 · Instrutor: Douglas Adriano Queiroz<br />
        Feito para a comunidade de tecnologia — de Florianópolis para o mundo.
      </footer>
    </div>
  );
}
