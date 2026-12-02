// vagasPublicadas.js — Projetos publicados pelo usuário viram VAGAS no mapa.
//
// De onde vem cada vaga do "Vagas no Brasil":
//   1. projetos ABERTOS da API (qualquer contratante: é o que o freelancer vê)
//   2. cópia no localStorage dos projetos que ESTE navegador publicou
//   3. as vagas fictícias da demonstração (vagasFake.js)
//
// Por que a cópia no localStorage? O backend guarda tudo em MEMÓRIA: reiniciou
// o servidor (ou a função serverless da Vercel "esfriou"), os projetos somem.
// Com a cópia local, a vaga continua no mapa para quem a publicou. Quando a
// API tem o projeto, a API vence (é a fonte da verdade: status, candidatos).
//
// Ao EXCLUIR o projeto, a cópia local também sai (ver Projetos.jsx).

const CHAVE = "freelavalia_vagas_publicadas";
const DIA_MS = 24 * 60 * 60 * 1000;

const storage = () => (typeof window !== "undefined" ? window.localStorage : undefined);

/**
 * Lê as vagas publicadas neste navegador. Nunca lança erro: dado corrompido ou
 * localStorage indisponível (modo privado) viram lista vazia.
 * @returns {object[]}
 */
export function lerPublicadas() {
  try {
    const lista = JSON.parse(storage()?.getItem(CHAVE) || "[]");
    return Array.isArray(lista) ? lista : [];
  } catch { return []; }
}

function gravar(lista) {
  try { storage()?.setItem(CHAVE, JSON.stringify(lista)); } catch { /* cota cheia/modo privado: segue sem cópia */ }
}

/**
 * Cria ou atualiza (pelo contratoId) a cópia local de um projeto publicado.
 * Mantém a data da primeira publicação ao editar.
 * @param {{id:number, titulo:string, descricao?:string, area?:string, cidade?:string, contratanteId:number}} projeto
 * @param {{nome?:string}} [dono] quem publicou (vira a "empresa" do cartão)
 * @param {number} [agora=Date.now()]
 * @returns {object[]} a lista gravada
 */
export function salvarPublicada(projeto, dono = {}, agora = Date.now()) {
  const lista = lerPublicadas();
  const antiga = lista.find((p) => p.contratoId === projeto.id);
  const item = {
    contratoId: projeto.id,
    titulo: projeto.titulo,
    descricao: projeto.descricao || "",
    area: projeto.area || "",
    cidade: projeto.cidade || "",
    contratanteId: projeto.contratanteId,
    empresa: dono.nome || antiga?.empresa || "",
    criadaEm: antiga?.criadaEm ?? agora,
  };
  const nova = antiga ? lista.map((p) => (p.contratoId === projeto.id ? item : p)) : [item, ...lista];
  gravar(nova);
  return nova;
}

/**
 * Remove a cópia local de um projeto (usado ao excluir).
 * @param {number} contratoId
 * @returns {object[]} a lista gravada
 */
export function removerPublicada(contratoId) {
  const nova = lerPublicadas().filter((p) => p.contratoId !== Number(contratoId));
  gravar(nova);
  return nova;
}

const semAcento = (t) => (t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/**
 * Descobre a cidade do mapa a partir de um endereço livre ("Florianópolis/SC").
 * `cidades` deve vir da maior para a menor (como CIDADES): no plano B, a maior vence.
 * @param {string} endereco
 * @param {{id:string, nome:string}[]} cidades
 * @returns {string} id da cidade, ou "" se nenhuma bater
 */
export function cidadeDoEndereco(endereco, cidades) {
  const alvo = semAcento(endereco);
  if (!alvo) return "";
  // o nome MAIS LONGO que aparece vence: "São José dos Campos" antes de "São José"
  let melhor = null;
  for (const c of cidades) {
    const nome = semAcento(c.nome);
    if (alvo.includes(nome) && (!melhor || nome.length > semAcento(melhor.nome).length)) melhor = c;
  }
  if (melhor) return melhor.id;
  // plano B: sigla do estado no fim ("Floripa/SC", "Centro - PE") → maior cidade do estado
  const uf = (endereco || "").match(/[/,-]\s*([A-Za-z]{2})\s*$/)?.[1]?.toUpperCase();
  return (uf && cidades.find((c) => c.uf === uf)?.id) || "";
}

/**
 * Projeto (da API ou da cópia local) → vaga no formato que o mapa desenha.
 * @returns {object}
 */
function paraVaga(p, { contratoId, naApi, cidades, agora }) {
  const criadaEm = p.criadaEm ?? agora;
  return {
    id: `proj-${contratoId}`,
    contratoId,
    titulo: p.titulo,
    empresa: p.empresa || `Contratante #${p.contratanteId}`,
    contratanteId: p.contratanteId,
    area: p.area || "",
    cidade: p.cidade || cidadeDoEndereco(p.endereco, cidades),
    modalidade: "A combinar",
    valor: "Valor a combinar",
    publicadaHaDias: Math.max(0, Math.floor((agora - criadaEm) / DIA_MS)),
    habilidades: [],
    descricao: p.descricao || "",
    candidatos: p.candidatos || [],
    // projeto "aberto" = vaga ABERTA; já selecionado/em andamento/concluído = FECHADA.
    // A cópia local não sabe o status: conta como aberta até a API dizer o contrário.
    status: !p.status || p.status === "aberto" ? "aberta" : "fechada",
    publicada: true, // veio da plataforma (não é vaga fictícia)
    naApi,           // existe no backend agora? (só assim dá para se candidatar)
  };
}

/**
 * Junta as três fontes numa lista só: publicadas primeiro, fictícias depois.
 *  • da API entram TODOS os projetos: "aberto" vira vaga aberta; os que já têm
 *    freelancer (em aprovação/andamento/concluído) contam como vaga FECHADA
 *  • a cópia local só entra se a API NÃO conhece o projeto (mesmo id e título) —
 *    se conhece, a API decide (inclusive o status)
 * @param {{projetosApi?: object[]|null, publicadas?: object[], fake?: object[], cidades: object[], agora?: number}} fontes
 * @returns {object[]}
 */
export function juntarVagas({ projetosApi = [], publicadas = [], fake = [], cidades, agora = Date.now() }) {
  const api = projetosApi || [];
  const locaisPorId = new Map(publicadas.map((p) => [p.contratoId, p]));
  const conhecidoNaApi = (local) => api.some((p) => p.id === local.contratoId && p.titulo === local.titulo);

  const daApi = api
    .map((p) => {
      const local = locaisPorId.get(p.id);
      const mesmo = local && local.titulo === p.titulo;
      return paraVaga(
        { ...p, empresa: mesmo ? local.empresa : "", criadaEm: mesmo ? local.criadaEm : undefined },
        { contratoId: p.id, naApi: true, cidades, agora },
      );
    });

  const soLocais = publicadas
    .filter((p) => !conhecidoNaApi(p))
    .map((p) => paraVaga(p, { contratoId: p.contratoId, naApi: false, cidades, agora }));

  return [...daApi, ...soLocais, ...fake];
}
