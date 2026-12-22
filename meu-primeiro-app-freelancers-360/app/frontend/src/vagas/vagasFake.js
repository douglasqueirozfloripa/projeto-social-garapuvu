// vagasFake.js — Vagas FICTÍCIAS para a demonstração do mapa.
//
// Duas partes:
//  • VAGAS_DESTAQUE: 42 vagas escritas à mão, com descrição caprichada
//  • gerarVagas(): milhares de vagas geradas com sorteio de SEMENTE FIXA — a
//    quantidade por cidade vem de geoBrasil.js. Mesma semente = mesmos dados
//    em toda execução (testes estáveis), sem guardar um arquivo enorme.
//
// Empresas, valores e descrições foram inventados: qualquer semelhança com
// empresa real é coincidência. Quando houver backend de vagas, esta lista sai e
// a página passa a ler da API — o formato de cada item é o contrato esperado.
//
// Só cinco áreas entram na plataforma (ver AREAS): tecnologia, marketing,
// vendas, eventos e publicidade.

import { CIDADES } from "./geoBrasil.js";

/** Áreas atendidas. `cor` pinta o pino do globo quando a área está filtrada. */
export const AREAS = [
  { id: "tecnologia", rotulo: "Tecnologia", emoji: "💻", cor: "#D4E157" },
  { id: "marketing", rotulo: "Marketing", emoji: "📣", cor: "#AB47BC" },
  { id: "vendas", rotulo: "Vendas", emoji: "🤝", cor: "#26A69A" },
  { id: "eventos", rotulo: "Eventos", emoji: "🎪", cor: "#FFA726" },
  { id: "publicidade", rotulo: "Publicidade", emoji: "🎨", cor: "#EC407A" },
];

// v(id, título, empresa, área, cidade, modalidade, valor, dias, habilidades)
// As vagas "em destaque" escritas à mão estão todas ABERTAS.
const v = (id, titulo, empresa, area, cidade, modalidade, valor, publicadaHaDias, habilidades) =>
  ({ id, titulo, empresa, area, cidade, modalidade, valor, publicadaHaDias, habilidades, status: "aberta" });

/** 42 vagas escritas à mão (aparecem primeiro em cada cidade). */
export const VAGAS_DESTAQUE = [
  // ---- São Paulo ----
  v("v01", "Dev Front-end React", "Lagoa Studio", "tecnologia", "sao-paulo", "Híbrido", "R$ 9.000 – 12.000", 1, ["React", "TypeScript", "Testes"]),
  v("v02", "QA Analyst (Playwright)", "Pinhão Software", "tecnologia", "sao-paulo", "Remoto", "R$ 7.500 – 10.000", 3, ["Playwright", "CI", "API"]),
  v("v03", "Analista de Performance (Ads)", "Jangada Marketing", "marketing", "sao-paulo", "Presencial", "R$ 6.000 – 8.000", 2, ["Meta Ads", "Google Ads", "GA4"]),
  v("v04", "Executivo(a) de Contas B2B", "Sertão Vendas & Co.", "vendas", "sao-paulo", "Híbrido", "R$ 5.000 + comissão", 5, ["SaaS", "CRM", "Prospecção"]),
  v("v05", "Diretor(a) de Arte", "Ilha Criativa", "publicidade", "sao-paulo", "Presencial", "R$ 8.000 – 11.000", 4, ["Branding", "Figma", "Campanhas"]),
  v("v06", "Produtor(a) de Eventos Corporativos", "Candango Produções", "eventos", "sao-paulo", "Presencial", "R$ 4.500 / evento", 6, ["Fornecedores", "Cronograma", "Orçamento"]),
  v("v07", "Engenheiro(a) de Dados", "Açaí Digital", "tecnologia", "sao-paulo", "Remoto", "R$ 12.000 – 15.000", 8, ["Python", "SQL", "Airflow"]),
  v("v08", "Redator(a) Publicitário(a)", "Rio Vermelho Mídia", "publicidade", "sao-paulo", "Híbrido", "R$ 5.500 – 7.000", 9, ["Copy", "Conceito", "Social"]),

  // ---- Rio de Janeiro ----
  v("v09", "Social Media Sênior", "Jangada Marketing", "marketing", "rio-de-janeiro", "Híbrido", "R$ 5.000 – 6.500", 1, ["Instagram", "TikTok", "Calendário"]),
  v("v10", "Coordenador(a) de Produção de Festival", "Maré Alta Eventos", "eventos", "rio-de-janeiro", "Presencial", "R$ 9.000 / projeto", 3, ["Palco", "Credenciamento", "Equipe"]),
  v("v11", "Dev Mobile (React Native)", "Lagoa Studio", "tecnologia", "rio-de-janeiro", "Remoto", "R$ 10.000 – 13.000", 7, ["React Native", "Expo", "APIs"]),
  v("v12", "Atendimento de Agência", "Ilha Criativa", "publicidade", "rio-de-janeiro", "Presencial", "R$ 4.800 – 6.000", 10, ["Briefing", "Relacionamento", "Prazos"]),

  // ---- Belo Horizonte ----
  v("v13", "Dev Back-end Node.js", "Pinhão Software", "tecnologia", "belo-horizonte", "Híbrido", "R$ 9.500 – 12.500", 2, ["Node", "Express", "PostgreSQL"]),
  v("v14", "SDR — Pré-vendas", "Sertão Vendas & Co.", "vendas", "belo-horizonte", "Remoto", "R$ 3.200 + bônus", 4, ["Cadência", "Ligação", "CRM"]),
  v("v15", "Analista de Inbound", "Ipê Comunicação", "marketing", "belo-horizonte", "Híbrido", "R$ 4.500 – 6.000", 12, ["SEO", "E-mail", "Automação"]),

  // ---- Florianópolis ----
  v("v16", "QA Automação (Cypress/Playwright)", "Ponta das Canas Tech", "tecnologia", "florianopolis", "Híbrido", "R$ 8.000 – 11.000", 1, ["Playwright", "JS", "BDD"]),
  v("v17", "Dev Full Stack", "Ponta das Canas Tech", "tecnologia", "florianopolis", "Remoto", "R$ 10.000 – 14.000", 2, ["React", "Node", "Docker"]),
  v("v18", "Produtor(a) de Eventos de Tecnologia", "Candango Produções", "eventos", "florianopolis", "Presencial", "R$ 5.000 / evento", 5, ["Meetups", "Patrocínio", "Logística"]),
  v("v19", "Growth Marketing", "Açaí Digital", "marketing", "florianopolis", "Remoto", "R$ 7.000 – 9.500", 6, ["Experimentos", "Funil", "SQL"]),
  v("v20", "Customer Success / Upsell", "Ponta das Canas Tech", "vendas", "florianopolis", "Híbrido", "R$ 4.500 + comissão", 11, ["Onboarding", "Retenção", "SaaS"]),

  // ---- Porto Alegre ----
  v("v21", "Designer de Campanhas", "Pampa Criação", "publicidade", "porto-alegre", "Híbrido", "R$ 5.000 – 7.000", 3, ["Photoshop", "Motion", "OOH"]),
  v("v22", "Representante Comercial", "Pampa Criação", "vendas", "porto-alegre", "Presencial", "R$ 3.500 + comissão", 9, ["Varejo", "Negociação", "Rota"]),

  // ---- Curitiba ----
  v("v23", "Dev Java / Spring", "Pinhão Software", "tecnologia", "curitiba", "Híbrido", "R$ 10.000 – 13.000", 2, ["Java", "Spring", "Kafka"]),
  v("v24", "Analista de CRM", "Ipê Comunicação", "marketing", "curitiba", "Remoto", "R$ 5.500 – 7.000", 7, ["Segmentação", "Réguas", "BI"]),
  v("v25", "Cerimonialista", "Maré Alta Eventos", "eventos", "curitiba", "Presencial", "R$ 2.500 / evento", 13, ["Roteiro", "Protocolo", "Equipe"]),

  // ---- Brasília ----
  v("v26", "Gerente de Contas Governo", "Sertão Vendas & Co.", "vendas", "brasilia", "Presencial", "R$ 8.000 + comissão", 4, ["Licitações", "B2G", "Propostas"]),
  v("v27", "Produção de Congresso", "Candango Produções", "eventos", "brasilia", "Presencial", "R$ 7.000 / projeto", 6, ["Congressos", "Credenciamento", "Fornecedores"]),
  v("v28", "Analista de Segurança (AppSec)", "Açaí Digital", "tecnologia", "brasilia", "Remoto", "R$ 11.000 – 14.000", 10, ["OWASP", "Pentest", "SAST"]),

  // ---- Goiânia ----
  v("v29", "Mídia Programática", "Cerrado Mídia", "publicidade", "goiania", "Remoto", "R$ 6.000 – 8.000", 5, ["DSP", "Mídia", "Relatórios"]),
  v("v30", "Promotor(a) de Feira Agro", "Cerrado Mídia", "eventos", "goiania", "Presencial", "R$ 1.800 / feira", 8, ["Estande", "Abordagem", "Leads"]),

  // ---- Salvador ----
  v("v31", "Produtor(a) de Carnaval / Trio", "Maré Alta Eventos", "eventos", "salvador", "Presencial", "R$ 6.500 / temporada", 2, ["Trio", "Artistas", "Segurança"]),
  v("v32", "Social Media Turismo", "Dendê Conteúdo", "marketing", "salvador", "Híbrido", "R$ 4.000 – 5.500", 6, ["Reels", "Turismo", "Influência"]),
  v("v33", "Redator(a) de Campanhas", "Dendê Conteúdo", "publicidade", "salvador", "Remoto", "R$ 4.500 – 6.000", 14, ["Roteiro", "Rádio", "Digital"]),

  // ---- Recife ----
  v("v34", "Dev Python (Porto Digital)", "Mangue Code", "tecnologia", "recife", "Híbrido", "R$ 8.500 – 11.000", 1, ["Python", "Django", "AWS"]),
  v("v35", "Inside Sales", "Mangue Code", "vendas", "recife", "Remoto", "R$ 3.800 + comissão", 4, ["Demo", "Pipeline", "Fechamento"]),
  v("v36", "UX Writer", "Mangue Code", "tecnologia", "recife", "Remoto", "R$ 6.500 – 8.500", 9, ["Microcopy", "Pesquisa", "Figma"]),

  // ---- Fortaleza ----
  v("v37", "Analista de Tráfego Pago", "Jangada Marketing", "marketing", "fortaleza", "Remoto", "R$ 4.000 – 6.000", 3, ["Ads", "Pixel", "Relatórios"]),
  v("v38", "Vendedor(a) de Varejo Digital", "Jangada Marketing", "vendas", "fortaleza", "Presencial", "R$ 2.800 + comissão", 7, ["WhatsApp", "Atendimento", "Metas"]),

  // ---- Belém ----
  v("v39", "Produção de Festival Gastronômico", "Açaí Digital", "eventos", "belem", "Presencial", "R$ 5.500 / projeto", 5, ["Gastronomia", "Expositores", "Logística"]),
  v("v40", "Designer de Marca Regional", "Açaí Digital", "publicidade", "belem", "Remoto", "R$ 4.500 – 6.500", 12, ["Identidade", "Embalagem", "Ilustração"]),

  // ---- Manaus ----
  v("v41", "Dev Embarcados / IoT", "Floresta Labs", "tecnologia", "manaus", "Presencial", "R$ 9.000 – 12.000", 4, ["C", "IoT", "Linux"]),
  v("v42", "Key Account Indústria", "Floresta Labs", "vendas", "manaus", "Híbrido", "R$ 7.000 + comissão", 11, ["Indústria", "B2B", "Contratos"]),
];

// ---------- gerador (dados de volume) ----------

/** Sorteio determinístico (mulberry32): mesma semente → mesma sequência. */
export function criarSorteio(semente) {
  let a = semente >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const MODELOS = {
  tecnologia: {
    peso: 32,
    titulos: ["Dev Front-end", "Dev Back-end", "Dev Full Stack", "QA Analyst", "Analista de Dados", "DevOps / SRE", "Dev Mobile", "UX/UI Designer", "Product Owner", "Suporte N2"],
    habilidades: ["React", "Node", "Java", "Python", "SQL", "Playwright", "AWS", "Docker", "Figma", "Scrum"],
    faixa: [4, 16],
  },
  marketing: {
    peso: 20,
    titulos: ["Social Media", "Analista de Performance", "Growth Marketing", "Analista de SEO", "Analista de CRM", "Produtor(a) de Conteúdo"],
    habilidades: ["Meta Ads", "Google Ads", "GA4", "SEO", "E-mail", "Reels", "Copy"],
    faixa: [3, 9],
  },
  vendas: {
    peso: 22,
    titulos: ["SDR", "Executivo(a) de Contas", "Inside Sales", "Customer Success", "Representante Comercial", "Key Account"],
    habilidades: ["CRM", "Prospecção", "Negociação", "SaaS", "B2B", "Metas"],
    faixa: [2.5, 9],
  },
  eventos: {
    peso: 12,
    titulos: ["Produtor(a) de Eventos", "Cerimonialista", "Coordenador(a) de Feira", "Promotor(a) de Eventos", "Técnico(a) de Palco"],
    habilidades: ["Logística", "Fornecedores", "Credenciamento", "Orçamento", "Montagem"],
    faixa: [1.5, 8],
  },
  publicidade: {
    peso: 14,
    titulos: ["Diretor(a) de Arte", "Redator(a) Publicitário(a)", "Designer Gráfico", "Atendimento de Agência", "Mídia Programática", "Motion Designer"],
    habilidades: ["Branding", "Photoshop", "Motion", "Campanhas", "Mídia", "Conceito"],
    faixa: [3, 10],
  },
};
const EMPRESAS = [
  "Lagoa Studio", "Pinhão Software", "Jangada Marketing", "Sertão Vendas & Co.", "Ilha Criativa", "Candango Produções",
  "Açaí Digital", "Rio Vermelho Mídia", "Maré Alta Eventos", "Ipê Comunicação", "Ponta das Canas Tech", "Pampa Criação",
  "Cerrado Mídia", "Dendê Conteúdo", "Mangue Code", "Floresta Labs", "Araucária Dados", "Caatinga Commerce",
  "Garoa Growth", "Restinga Design", "Coqueiral Vendas", "Serra Azul Eventos", "Tucano Ads", "Baobá Sistemas",
];
const MODALIDADES = ["Remoto", "Híbrido", "Presencial"];
const ORDEM_AREAS = AREAS.map((a) => a.id);
const PESO_TOTAL = ORDEM_AREAS.reduce((t, id) => t + MODELOS[id].peso, 0);

const brl = (mil) => `R$ ${Math.round(mil * 1000).toLocaleString("pt-BR")}`;

/**
 * Gera as vagas de volume de cada cidade (`cidade.vagas` menos as em destaque dali).
 * Vagas mais antigas têm mais chance de já estarem FECHADAS (≈ 40% no total).
 * @param {{id:string, vagas:number}[]} [cidades=CIDADES]
 * @param {number} [semente=2026]
 * @param {object[]} [destaque=VAGAS_DESTAQUE]
 * @returns {object[]}
 */
export function gerarVagas(cidades = CIDADES, semente = 2026, destaque = VAGAS_DESTAQUE) {
  const sortear = criarSorteio(semente);
  const escolher = (lista) => lista[Math.floor(sortear() * lista.length)];
  const jaTem = {};
  for (const d of destaque) jaTem[d.cidade] = (jaTem[d.cidade] || 0) + 1;

  const vagas = [];
  for (const cidade of cidades) {
    const quantas = Math.max(0, cidade.vagas - (jaTem[cidade.id] || 0));
    for (let i = 0; i < quantas; i += 1) {
      let r = sortear() * PESO_TOTAL;
      // r < PESO_TOTAL e os pesos são inteiros: alguma área SEMPRE zera o r.
      const area = ORDEM_AREAS.find((id) => (r -= MODELOS[id].peso) < 0);
      const m = MODELOS[area];
      const dias = Math.floor(sortear() * 46);
      const minimo = m.faixa[0] + sortear() * (m.faixa[1] - m.faixa[0]);
      const habilidades = [...new Set([escolher(m.habilidades), escolher(m.habilidades), escolher(m.habilidades)])];
      vagas.push({
        id: `g-${cidade.id}-${i}`,
        titulo: escolher(m.titulos),
        empresa: escolher(EMPRESAS),
        area,
        cidade: cidade.id,
        modalidade: escolher(MODALIDADES),
        valor: `${brl(minimo)} – ${brl(minimo * 1.35)}`,
        publicadaHaDias: dias,
        habilidades,
        status: sortear() < 0.12 + (dias / 45) * 0.56 ? "fechada" : "aberta",
      });
    }
  }
  return vagas;
}

/** Tudo o que a demonstração mostra: destaque primeiro, depois o volume gerado. */
export const VAGAS_FAKE = [...VAGAS_DESTAQUE, ...gerarVagas()];
