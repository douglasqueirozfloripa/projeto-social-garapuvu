// Idiomas do site e regras de detecção. Tudo aqui é função pura (sem React,
// sem window), para poder ser testado em src/i18n/i18n.test.js.

export const IDIOMA_PADRAO = "pt";

// Onde a escolha fica guardada no navegador. A primeira chave guarda o idioma;
// a segunda marca que a localização já foi pedida uma vez, para o navegador não
// perguntar de novo a cada visita a quem recusou.
export const CHAVE_IDIOMA = "gp_lang";
export const CHAVE_LOCAL_PEDIDO = "gp_lang_geo";

// `codigo` é o código interno (nome do arquivo em locales/); `bcp47` vai no
// atributo lang do <html> e na formatação de datas e números; `bandeira` é o
// país cuja bandeira aparece no seletor.
export const IDIOMAS = [
  { codigo: "pt", bcp47: "pt-BR", nome: "Português", bandeira: "br", pais: "Brasil" },
  { codigo: "pt-gw", bcp47: "pt-GW", nome: "Português da Guiné-Bissau", bandeira: "gw", pais: "Guiné-Bissau" },
  { codigo: "pov", bcp47: "pov-GW", nome: "Kriol di Guiné", bandeira: "gw", pais: "Guiné-Bissau" },
  { codigo: "pt-pt", bcp47: "pt-PT", nome: "Português de Portugal", bandeira: "pt", pais: "Portugal" },
  { codigo: "en", bcp47: "en-US", nome: "English", bandeira: "us", pais: "Estados Unidos" },
  { codigo: "es", bcp47: "es", nome: "Español", bandeira: "es", pais: "Espanha" },
  { codigo: "zh", bcp47: "zh-CN", nome: "中文", bandeira: "cn", pais: "China" },
  { codigo: "hi", bcp47: "hi-IN", nome: "हिन्दी", bandeira: "in", pais: "Índia" },
];

export const CODIGOS = IDIOMAS.map((i) => i.codigo);

export function dadosDoIdioma(codigo) {
  return IDIOMAS.find((i) => i.codigo === codigo) ?? IDIOMAS[0];
}

export function idiomaValido(codigo) {
  return CODIGOS.includes(codigo);
}

// País (ISO 3166-1 alfa-2) → idioma do site. Países fora da lista caem no inglês,
// que é a língua franca mais provável para quem não fala nenhuma das outras.
const PAISES = {
  "pt-gw": ["GW"],
  "pt-pt": ["PT"],
  pt: ["BR", "AO", "MZ", "CV", "ST", "TL"],
  en: [
    "DZ", "BJ", "BW", "BF", "BI", "CM", "TD", "KM", "CG", "CD", "CI", "DJ",
    "EG", "ER", "SZ", "ET", "GA", "GM", "GH", "GN", "KE", "LS", "LR", "LY",
    "MG", "MW", "ML", "MR", "MU", "MA", "NA", "NE", "NG", "RW", "SC", "SL",
    "SO", "ZA", "SS", "SD", "TZ", "TG", "TN", "UG", "ZM", "ZW",
  ],
  es: [
    "ES", "MX", "AR", "CO", "CL", "PE", "VE", "EC", "GT", "CU", "BO", "DO", "HN",
    "PY", "SV", "NI", "CR", "PA", "UY", "PR", "GQ",
  ],
  zh: ["CN", "TW", "HK", "MO"],
  hi: ["IN"],
};

export function idiomaDoPais(pais) {
  if (!pais || typeof pais !== "string") return null;
  const codigo = pais.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(codigo)) return null;
  for (const [idioma, lista] of Object.entries(PAISES)) {
    if (lista.includes(codigo)) return idioma;
  }
  return "en";
}

// Primeiro idioma do navegador que o site sabe falar ("pt-PT" → pt, "es-419" → es,
// "zh-TW" → zh). Devolve null se nenhum servir — aí vale o padrão.
export function idiomaDoNavegador(linguas) {
  const lista = Array.isArray(linguas) ? linguas : [linguas];
  for (const lingua of lista) {
    if (typeof lingua !== "string") continue;
    const normalizada = lingua.trim().toLowerCase().replace(/_/g, "-");
    if (normalizada === "pt-gw" || normalizada.startsWith("pt-gw-")) return "pt-gw";
    if (normalizada === "pov-gw" || normalizada.startsWith("pov-")) return "pov";
    if (normalizada === "pt-pt" || normalizada.startsWith("pt-pt-")) return "pt-pt";
    const base = normalizada.split("-")[0];
    if (idiomaValido(base)) return base;
  }
  return null;
}

// Ordem de decisão no carregamento: escolha salva → idioma do navegador → padrão.
// A localização (que depende de permissão) só entra depois, de forma assíncrona.
export function idiomaInicial({ salvo, linguas } = {}) {
  if (idiomaValido(salvo)) return salvo;
  return idiomaDoNavegador(linguas) ?? IDIOMA_PADRAO;
}

// Coordenadas arredondadas (1 casa ≈ 11 km): basta para saber o país e evita
// enviar a posição exata a um serviço externo.
export function arredondarCoordenada(valor) {
  return Math.round(Number(valor) * 10) / 10;
}

export const URL_GEOCODIFICACAO = "https://api.bigdatacloud.net/data/reverse-geocode-client";

export function urlGeocodificacao(latitude, longitude) {
  const lat = arredondarCoordenada(latitude);
  const lon = arredondarCoordenada(longitude);
  return `${URL_GEOCODIFICACAO}?latitude=${lat}&longitude=${lon}&localityLanguage=en`;
}
