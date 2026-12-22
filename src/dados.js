// Dados da página que NÃO dependem do idioma: IDs de vídeo, links, durações,
// datas e a ligação entre aulas e encontros. Os textos correspondentes ficam em
// src/i18n/locales/*.js, nas mesmas chaves (número do encontro, slug do módulo,
// id do case) — o teste src/i18n/i18n.test.js confere que nada ficou sem texto.

// Vídeo de apresentação do projeto, exibido ao lado do texto no topo da página.
// É só o ID do vídeo — o trecho final da URL do YouTube.
// https://youtu.be/9oAqu7JxWo8  →  "9oAqu7JxWo8"
// Deixe "" para tirar o vídeo do ar: com a string vazia o bloco não é renderizado
// e o topo volta a ocupar a largura toda.
export const YOUTUBE_ID = "9oAqu7JxWo8";

export const LINKEDIN_URL = "https://br.linkedin.com/in/douglas-adriano-queiroz-ctfl-680b1978";

// Os textos de cada encontro (título, aulas, resumo, tópicos) ficam nos arquivos
// de idioma, em src/i18n/locales/*.js → `encontros["<numero>"]`.
export const ENCONTROS = [
  { numero: "01", id: "j0xPg0aR4Hg", minutos: 63 },
  { numero: "02", id: "ka4T2ZY4Z4I", minutos: 62 },
  { numero: "03", id: "4TVc45X4Bxg", minutos: 72 },
  { numero: "04", id: "ozcOjpgV9uY", minutos: 90 },
  { numero: "05", id: "AK0daIca7Rs", minutos: 88 },
  { numero: "06", id: "9PoCda7gA5A", minutos: 70 },
  { numero: "07", id: "NghZVfJEY28", minutos: 112 },
  { numero: "08", id: "Qr9_Tk8GpDY", minutos: 113 },
  { numero: "09", id: "dEPaOIIlan8", minutos: 133 },
  { numero: "10", id: "0CR00ZmN4Ww", minutos: 115 },
  { numero: "11", id: "4my0yY0i8Jk", minutos: 104 },
  { numero: "12", id: "rwNbHUvoSp0", minutos: 57 },
  { numero: "13", id: "6ANsxl2F4js", minutos: 141 },
  { numero: "14", id: "92JMRRAFD10", minutos: 136 },
  { numero: "15", id: "RWTdtFoKk30", minutos: 66 },
  { numero: "17", id: "tNJ1pnhPU-A", minutos: 102 },
  { numero: "18", id: "4v3jSs8f6mA", minutos: 143 },
  { numero: "19", id: "B20WlBMfR9k", minutos: 116 },
];

// Títulos, rótulos e aulas de cada módulo ficam em locales/*.js → `modulos[slug]`.
export const MODULES = [
  { slug: "01" },
  { slug: "02" },
  { slug: "03" },
  { slug: "04" },
  { slug: "05" },
  { slug: "06" },
  { slug: "bonus" },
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

export const MEETING_RECORDS = {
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
  "19": registroEncontro("19", "2026-12-02", "2026-12-03", "B20WlBMfR9k"),
};

// Textos dos cases (título, projeto, resumo, tópicos e rótulos dos materiais)
// ficam em locales/*.js → `cases[id]`; `resources` aqui guarda só os links, na
// mesma ordem dos rótulos.
export const PRACTICE_CASES = [
  {
    id: "abner-acessibilidade",
    featured: true,
    projectUrl: "https://github.com/douglasqueirozfloripa/projeto-social-garapuvu/tree/main/acessibilidade-garapuvu/testes",
    meetingIds: ["12", "13"],
    resources: ["https://www.linkedin.com/in/abner-matheus-de-andrade/"],
  },
  {
    id: "copa-2026",
    projectUrl: "https://github.com/douglasqueirozfloripa/copa-2026",
    meetingIds: ["01"],
  },
  {
    id: "freelancer360",
    projectUrl: "https://github.com/douglasqueirozfloripa/projeto-social-garapuvu/tree/main/meu-primeiro-app-freelancers-360",
    demoUrl: "https://projeto-social-garapuvu-free360.vercel.app/",
    resources: [
      "https://docs.google.com/document/d/1I7QkdWdVyEXnICIKRAbY_OPcJN40NgJlkY80QUr6dvk/edit?tab=t.0",
      "https://docs.google.com/spreadsheets/d/1Kk3VftDfRDAakWgkgRYM5hBO_Z0oiaBp/edit?gid=1561088078#gid=1561088078",
    ],
    meetingIds: ["03", "04", "07"],
  },
  {
    id: "app-awaken",
    projectUrl: "https://docs.google.com/spreadsheets/d/1X1_N2xd08_yOtsGDEaa3YfPilRMlJo4qbiJRT3Q1Ouw/edit?gid=8834186#gid=8834186",
    meetingIds: ["10"],
  },
  {
    id: "catch-request",
    projectUrl: "https://github.com/douglasqueirozfloripa/garapuvu-catch-request",
    meetingIds: ["05"],
  },
  {
    id: "portfolio-github",
    projectUrl: "https://github.com/douglasqueirozfloripa/portifolio-github",
    meetingIds: ["07"],
  },
  {
    id: "garapuvu-kanban",
    projectUrl: "https://github.com/douglasqueirozfloripa/garapuvu-kanban",
    meetingIds: ["09"],
  },
  {
    id: "qa-guardioes",
    projectUrl: "https://github.com/guardioesdaqualidadedev/landing-page-qa-guardioes",
    meetingIds: ["11", "13", "15"],
  },
  {
    id: "help-us",
    projectUrl: "https://github.com/douglasqueirozfloripa/help_us",
    meetingIds: ["14"],
  },
  {
    id: "ervas-do-brasil",
    projectUrl: "https://github.com/douglasqueirozfloripa/ErvasDoBrasil_2D",
    meetingIds: ["17"],
  },
  {
    id: "ia-na-pratica",
    projectUrl: "https://github.com/douglasqueirozfloripa/ia-na-pratica",
    meetingIds: ["18"],
  },
];

export const LESSON_MEETINGS = {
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

export const LESSON_CITATIONS = {
  "03": {
    1: ["17"],
  },
};

// Números dos cartões do topo; os rótulos ficam em locales/*.js → `stats.itens`.
export const STATS = ["50+", "38", "06", "02"];

// Balanço da turma de 2026 e próximos passos. Os estados distinguem entregas,
// acompanhamento, pendências e itens que ainda precisam de confirmação. Os textos
// ficam em locales/*.js → `marcos.periodos`, na mesma ordem e com o mesmo tamanho.
export const MILESTONES = [
  { items: [{ status: "done" }, { status: "done" }, { status: "done" }] },
  { items: Array.from({ length: 8 }, () => ({ status: "done" })) },
  {
    items: [
      { status: "done" },
      { status: "review" },
      {
        status: "pending",
        challengeUrl: "https://github.com/douglasqueirozfloripa/projeto-social-garapuvu/blob/main/Desafio%20Final/DesafioFinal_QA_Automacao_de_Testes.pdf",
        link: LINKEDIN_URL,
      },
      { status: "done", link: "https://www.youtube.com/watch?v=4v3jSs8f6mA" },
      { status: "done", link: "https://www.youtube.com/watch?v=B20WlBMfR9k" },
      { status: "review" },
    ],
  },
  { items: [{ status: "pending" }, { status: "pending" }, { status: "pending" }] },
  { items: [{ status: "pending" }, { status: "pending" }, { status: "pending" }, { status: "pending" }] },
];

