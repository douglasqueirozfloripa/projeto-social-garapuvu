// MapaVagas.jsx — "Vagas no Brasil": mini globo futurista só com o Brasil.
//
// O que a pessoa faz aqui:
//   • filtra por ÁREA (tecnologia, marketing, vendas, eventos, publicidade) e por
//     STATUS (abertas/fechadas) — o resumo mostra o % de cada uma
//   • gira o globo arrastando e dá ZOOM (botões, roda do mouse NA DIREÇÃO do
//     cursor, duplo clique, pinça, teclas + e −)
//   • quanto mais perto, mais detalhe: siglas dos estados → nomes das cidades
//   • escolhe um ESTADO ou uma CIDADE (no mapa ou nas listas) → o globo voa até
//     lá e a lista mostra só as vagas dali
//
// Visual minimalista (inspirado em mapas de densidade): cada cidade é um ponto
// com área proporcional às vagas; só as maiores ganham "balão" com nome,
// quantidade e % de abertas — escolhidas sem sobrepor umas às outras.
//
// Os dados das vagas são FICTÍCIOS (vagas/vagasFake.js) + os projetos reais da
// API + a cópia local (vagas/vagasPublicadas.js). A matemática está em
// vagas/globo.js (funções puras, testadas sem renderizar nada).
//
// Acessibilidade:
//  • O SVG é uma imagem (role="img") com descrição; pontos, balões e estados no
//    desenho são atalho de mouse. Teclado/leitor de tela têm as MESMAS ações nas
//    listas de estados e cidades (botões de verdade).
//  • A área do globo recebe foco e aceita setas (girar) e +/− (zoom).
//  • O giro automático tem botão de pausa (WCAG 2.2.2) e nem começa para quem
//    pediu menos movimento no sistema (prefers-reduced-motion).
//  • A contagem fica num <output>: o leitor anuncia quando o filtro muda.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CENTRO_BRASIL, CIDADES, CIDADE_POR_ID, ESTADOS, ESTADO_POR_UF, caixaDoEstado } from "../vagas/brasil.js";
import { AREAS, VAGAS_FAKE } from "../vagas/vagasFake.js";
import { juntarVagas, lerPublicadas } from "../vagas/vagasPublicadas.js";
import { api } from "../api.js";
import {
  agruparPorCidade, agruparPorEstado, areaDominante, caminho, centroAposZoom, contarPorArea,
  desprojetar, filtrarVagas, graticula, limitarRotacao, numeroBR, pctAbertas, projetar,
  raioDoPonto, resumoStatus, semSobrepor, textoPublicacao, zoomParaCaixa,
} from "../vagas/globo.js";

const TAMANHO = 400;          // viewBox quadrado
const MEIO = TAMANHO / 2;
const RAIO_BASE = 165;
export const ZOOM_MIN = 1;
export const ZOOM_MAX = 40;   // de perto dá para separar as cidades da Grande SP
export const ZOOM_CIDADE = 14; // zoom ao "voar" até uma cidade: ela e as vizinhas ficam legíveis
const POR_PAGINA = 30;
const COR_PONTO = "#9CCC65";  // verde neon do Garapuvu; selecionado fica amarelo
const ORDEM_AREAS = AREAS.map((a) => a.id);

// arredonda para não sobrar 1.0000000000000002 depois de "+" e "−"
const prenderZoom = (z) => Math.round(Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z)) * 1000) / 1000;
const areaPorId = Object.fromEntries(AREAS.map((a) => [a.id, a]));
// projeto publicado sem área (criado antes do campo existir) ainda aparece em "Todas"
const AREA_A_DEFINIR = { id: "", rotulo: "Área a definir", emoji: "📌", cor: "#94A3B8" };
const ufDaCidade = (id) => CIDADE_POR_ID[id]?.uf || null;
const STATUS = [
  { id: "todas", rotulo: "Todas" },
  { id: "aberta", rotulo: "Abertas" },
  { id: "fechada", rotulo: "Fechadas" },
];

// Quantos balões cabem por nível de zoom (o resto vira só ponto).
const baloesPorZoom = (z) => (z < 1.5 ? 4 : z < 4 ? 6 : z < 12 ? 9 : 12);
// De longe só polos grandes merecem balão; de perto, até cidade pequena.
const minimoParaBalao = (z) => (z < 1.5 ? 60 : z < 4 ? 20 : 3);
// Área útil para rótulos (unidades do viewBox, relativas ao centro): fora ficam o
// texto do HUD (topo/rodapé) e a coluna de botões de zoom (direita).
const AREA_ROTULOS = { x0: -MEIO + 4, x1: MEIO - 56, y0: -MEIO + 24, y1: MEIO - 24 };
const cabe = ({ x, y, w, h }) =>
  x >= AREA_ROTULOS.x0 && x + w <= AREA_ROTULOS.x1 && y >= AREA_ROTULOS.y0 && y + h <= AREA_ROTULOS.y1;

// Sem matchMedia (jsdom, navegador antigo) = trata como "sem animação".
const querMenosMovimento = () =>
  typeof window === "undefined" || typeof window.matchMedia !== "function" ||
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ?area=tecnologia na URL abre já filtrado (link compartilhável).
function areaDaUrl() {
  try {
    const a = new URLSearchParams(window.location.search).get("area");
    return a && areaPorId[a] ? a : "todas";
  } catch { return "todas"; }
}

/** Abertas primeiro, depois as mais recentes; publicadas na plataforma no topo. */
function ordenarLista(vagas) {
  return [...vagas].sort(
    (a, b) =>
      (b.publicada ? 1 : 0) - (a.publicada ? 1 : 0) ||
      (a.status === "fechada" ? 1 : 0) - (b.status === "fechada" ? 1 : 0) ||
      a.publicadaHaDias - b.publicadaHaDias,
  );
}

/**
 * @param {object}   props
 * @param {object}   [props.user]              usuário logado (decide o botão de cada vaga)
 * @param {object[]} [props.vagas]             vagas fictícias da demonstração
 * @param {Function} [props.carregarProjetos]  busca os projetos da API (trocável nos testes)
 */
export default function MapaVagas({ user = null, vagas: vagasFake = VAGAS_FAKE, carregarProjetos = api.listarContratos }) {
  const [projetosApi, setProjetosApi] = useState(null); // null = ainda não chegou (ou API fora)
  const [publicadas] = useState(lerPublicadas);
  const [avisoApi, setAvisoApi] = useState("");
  const [area, setArea] = useState(areaDaUrl);
  const [status, setStatus] = useState("todas");
  const [uf, setUf] = useState(null);
  const [cidade, setCidade] = useState(null);
  const [rot, setRot] = useState(CENTRO_BRASIL);
  const [zoom, setZoom] = useState(ZOOM_MIN);
  const [girando, setGirando] = useState(() => !querMenosMovimento());
  const [alvo, setAlvo] = useState(null); // { rot, zoom } para onde o globo está "voando"
  const [sobre, setSobre] = useState(null); // cidade com o mouse em cima
  const [interesses, setInteresses] = useState(() => new Set());
  const [limite, setLimite] = useState(POR_PAGINA);

  const svgRef = useRef(null);
  const sentido = useRef(1);            // giro automático: vai e volta
  const ponteiros = useRef(new Map());  // dedos/mouse ativos (arrastar e pinça)
  const gesto = useRef(null);
  const arrastou = useRef(false);       // distingue clique no ponto de arrasto
  const rotRef = useRef(rot);
  const zoomRef = useRef(zoom);
  rotRef.current = rot;
  zoomRef.current = zoom;

  // ---- projetos reais publicados na plataforma ----
  const recarregar = useCallback(() => {
    let vivo = true;
    Promise.resolve()
      .then(() => carregarProjetos())
      .then((lista) => { if (vivo) { setProjetosApi(Array.isArray(lista) ? lista : []); setAvisoApi(""); } })
      .catch(() => { if (vivo) setAvisoApi("API fora do ar: mostrando só as vagas salvas neste navegador e as fictícias."); });
    return () => { vivo = false; };
  }, [carregarProjetos]);
  useEffect(() => recarregar(), [recarregar]);

  const vagas = useMemo(
    () => juntarVagas({ projetosApi, publicadas, fake: vagasFake, cidades: CIDADES }),
    [projetosApi, publicadas, vagasFake],
  );

  // ---- dados derivados ----
  // o MAPA mostra o país inteiro (área + status); a LISTA ainda recorta estado/cidade
  const vagasMapa = useMemo(() => filtrarVagas(vagas, { area, status }), [vagas, area, status]);
  const pontos = useMemo(() => agruparPorCidade(vagasMapa, CIDADES), [vagasMapa]);
  const porEstado = useMemo(() => agruparPorEstado(vagasMapa, ESTADOS, ufDaCidade), [vagasMapa]);
  const lista = useMemo(
    () => ordenarLista(filtrarVagas(vagas, { area, status, uf, cidade, ufDaCidade })),
    [vagas, area, status, uf, cidade],
  );
  // % abertas/fechadas do recorte atual — sem o filtro de status, senão daria sempre 100%
  const resumo = useMemo(
    () => resumoStatus(filtrarVagas(vagas, { area, uf, cidade, ufDaCidade })),
    [vagas, area, uf, cidade],
  );
  const contagemAreas = useMemo(
    () => contarPorArea(filtrarVagas(vagas, { status, uf, cidade, ufDaCidade }), AREAS),
    [vagas, status, uf, cidade],
  );
  useEffect(() => setLimite(POR_PAGINA), [area, status, uf, cidade]);

  const corPonto = area === "todas" ? COR_PONTO : areaPorId[area].cor;
  const raio = RAIO_BASE * zoom;

  // ---- desenho (recalculado quando gira/dá zoom) ----
  const estadosD = useMemo(
    () => ESTADOS.map((e) => ({ uf: e.uf, d: e.aneis.map((a) => caminho(a, rot, raio, true)).join("") })),
    [rot, raio],
  );
  const contornoD = useMemo(() => estadosD.map((e) => e.d).join(""), [estadosD]);
  const rede = useMemo(() => graticula(rot, raio, zoom >= 4 ? 5 : 10), [rot, raio, zoom]);

  const visiveis = useMemo(() => {
    const dentro = (p) => p.visivel && Math.abs(p.x) < MEIO + 30 && Math.abs(p.y) < MEIO + 30;
    return pontos
      .map((g) => ({ ...g, ...projetar(g.cidade.coord, rot, raio), r: raioDoPonto(g.total, zoom) }))
      .filter(dentro);
  }, [pontos, rot, raio, zoom]);

  // balões (os maiores, sem sobrepor) e, de perto, nomes discretos das cidades
  const { baloes, nomes } = useMemo(() => {
    const prioridade = [...visiveis].sort(
      (a, b) => (b.cidade.id === cidade) - (a.cidade.id === cidade) || b.total - a.total,
    );
    // mínimo relativo: perto de um polo grande, cidade de 5 vagas não "rouba" balão
    const maiorVisivel = visiveis.reduce((m, p) => Math.max(m, p.total), 0);
    const minimo = Math.max(minimoParaBalao(zoom), Math.round(maiorVisivel * 0.08));
    const itensBalao = prioridade
      .filter((p) => p.total >= minimo || p.cidade.id === cidade)
      .map((p) => {
        const largura = Math.max(`${p.cidade.nome} · ${p.cidade.uf}`.length * 4.9, 78);
        return { ...p, caixa: { x: p.x - 13, y: p.y - 46, w: largura + 30, h: 30 } };
      })
      .filter((p) => cabe(p.caixa));
    const escolhidos = semSobrepor(itensBalao, baloesPorZoom(zoom));
    if (zoom < 4) return { baloes: escolhidos, nomes: [] }; // nomes discretos só de perto
    const ids = new Set(escolhidos.map((b) => b.cidade.id));
    const itensNome = prioridade
      .filter((p) => !ids.has(p.cidade.id))
      .map((p) => ({ ...p, caixa: { x: p.x + p.r + 2, y: p.y - 5, w: p.cidade.nome.length * 4.3, h: 10 } }))
      .filter((p) => cabe(p.caixa));
    const aceitos = semSobrepor([...escolhidos, ...itensNome], escolhidos.length + 40);
    return { baloes: escolhidos, nomes: aceitos.filter((p) => !ids.has(p.cidade.id)) };
  }, [visiveis, zoom, cidade]);

  const siglas = useMemo(() => {
    if (zoom < 1.7) return [];
    return ESTADOS
      .filter((e) => e.uf !== "DF" || zoom >= 6) // DF é pequeno e encosta em GO
      .map((e) => ({ uf: e.uf, ...projetar(e.centro, rot, raio) }))
      .filter((p) => p.visivel && Math.abs(p.x) < MEIO && Math.abs(p.y) < MEIO);
  }, [rot, raio, zoom]);

  // ---- animação: giro automático e "voo" até um alvo ----
  useEffect(() => {
    if (!girando && !alvo) return undefined;
    let id;
    const quadro = () => {
      if (alvo) {
        let chegou = false;
        setRot((r) => {
          const n = [r[0] + (alvo.rot[0] - r[0]) * 0.12, r[1] + (alvo.rot[1] - r[1]) * 0.12];
          chegou = Math.abs(n[0] - alvo.rot[0]) < 0.05 && Math.abs(n[1] - alvo.rot[1]) < 0.05;
          return chegou ? alvo.rot : n;
        });
        setZoom((z) => (Math.abs(alvo.zoom - z) < 0.01 ? alvo.zoom : z + (alvo.zoom - z) * 0.12));
        if (chegou) { setZoom(alvo.zoom); setAlvo(null); return; }
      } else {
        setRot(([lon, lat]) => {
          const prox = lon + 0.06 * sentido.current;
          const [limitado] = limitarRotacao([prox, lat]);
          if (limitado !== prox) sentido.current *= -1;
          return [limitado, lat + (CENTRO_BRASIL[1] - lat) * 0.01];
        });
      }
      id = requestAnimationFrame(quadro);
    };
    id = requestAnimationFrame(quadro);
    return () => cancelAnimationFrame(id);
  }, [girando, alvo]);

  /** Leva o globo até rot/zoom: anima, ou pula direto se a pessoa pediu menos movimento. */
  const irPara = useCallback((destRot, destZoom) => {
    const r = limitarRotacao(destRot);
    const z = prenderZoom(destZoom);
    setGirando(false);
    if (querMenosMovimento()) { setRot(r); setZoom(z); setAlvo(null); }
    else setAlvo({ rot: r, zoom: z });
  }, []);

  /**
   * Zoom por um fator. Com `xy` (ponto da tela, relativo ao centro), aproxima NA
   * DIREÇÃO desse ponto — o lugar sob o cursor continua sob o cursor.
   */
  const zoomNoPonto = useCallback((fator, xy = null) => {
    setAlvo(null);
    setGirando(false);
    const z0 = zoomRef.current;
    const z1 = prenderZoom(z0 * fator);
    if (z1 === z0) return;
    if (xy) {
      const p = desprojetar(xy[0], xy[1], rotRef.current, RAIO_BASE * z0);
      if (p) setRot(limitarRotacao(centroAposZoom(rotRef.current, p, z1 / z0)));
    }
    setZoom(z1);
  }, []);

  const girar = useCallback((dLon, dLat) => {
    setAlvo(null);
    setGirando(false);
    setRot(([lon, lat]) => limitarRotacao([lon + dLon, lat + dLat]));
  }, []);

  /** Ponto do evento em unidades do viewBox, relativo ao centro do globo. */
  const pontoDaTela = useCallback((e) => {
    const r = svgRef.current?.getBoundingClientRect();
    if (!r || !r.width) return null;
    const k = TAMANHO / r.width;
    return [(e.clientX - r.left) * k - MEIO, (e.clientY - r.top) * k - MEIO];
  }, []);

  // ---- roda do mouse (listener próprio: o onWheel do React é passivo e não deixa
  //      cancelar a rolagem da página) ----
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return undefined;
    const roda = (e) => { e.preventDefault(); zoomNoPonto(e.deltaY < 0 ? 1.2 : 1 / 1.2, pontoDaTela(e)); };
    svg.addEventListener("wheel", roda, { passive: false });
    return () => svg.removeEventListener("wheel", roda);
  }, [zoomNoPonto, pontoDaTela]);

  // ---- arrastar (1 ponteiro) e pinça (2 ponteiros) ----
  const escala = () => {
    const largura = svgRef.current?.getBoundingClientRect().width || TAMANHO;
    return TAMANHO / largura; // px da tela → unidades do viewBox
  };
  const distancia = () => {
    const [a, b] = [...ponteiros.current.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };

  function aoApertar(e) {
    ponteiros.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    arrastou.current = false;
    gesto.current = ponteiros.current.size === 2 ? { dist: distancia(), zoom } : null;
  }
  function aoMover(e) {
    const antes = ponteiros.current.get(e.pointerId);
    if (!antes) return;
    const agora = { x: e.clientX, y: e.clientY };
    ponteiros.current.set(e.pointerId, agora);
    if (ponteiros.current.size === 2 && gesto.current) {
      arrastou.current = true;
      setAlvo(null); setGirando(false);
      setZoom(prenderZoom(gesto.current.zoom * (distancia() / gesto.current.dist)));
      return;
    }
    const dx = (agora.x - antes.x) * escala();
    const dy = (agora.y - antes.y) * escala();
    if (Math.abs(dx) + Math.abs(dy) > 0.5) arrastou.current = true;
    const grausPorUnidade = 57.3 / (RAIO_BASE * zoom);
    girar(-dx * grausPorUnidade, dy * grausPorUnidade);
  }
  function aoSoltar(e) {
    ponteiros.current.delete(e.pointerId);
    if (ponteiros.current.size < 2) gesto.current = null;
  }

  function aoTeclar(e) {
    const passo = 4 / zoom;
    const acoes = {
      ArrowLeft: () => girar(-passo, 0), ArrowRight: () => girar(passo, 0),
      ArrowUp: () => girar(0, passo), ArrowDown: () => girar(0, -passo),
      "+": () => zoomNoPonto(1.25), "=": () => zoomNoPonto(1.25), "-": () => zoomNoPonto(0.8),
    };
    if (acoes[e.key]) { e.preventDefault(); acoes[e.key](); }
  }

  // ---- seleção ----
  function verBrasil() {
    setCidade(null); setUf(null);
    irPara(CENTRO_BRASIL, ZOOM_MIN);
  }

  function escolherEstado(sigla) {
    if (!sigla || (sigla === uf && !cidade)) { verBrasil(); return; }
    const estado = ESTADO_POR_UF[sigla];
    setUf(sigla); setCidade(null);
    irPara(estado.centro, zoomParaCaixa(caixaDoEstado(estado), { tela: TAMANHO, raioBase: RAIO_BASE, max: ZOOM_MAX }));
  }

  function escolherCidade(id) {
    if (!id) { verBrasil(); return; }
    if (id === cidade) { escolherEstado(uf); return; } // 2º clique: volta para o estado
    const c = CIDADE_POR_ID[id];
    setCidade(id); setUf(c.uf);
    irPara(c.coord, Math.max(zoom, ZOOM_CIDADE));
  }

  function escolherArea(id) {
    setArea(id);
    try {
      const url = new URL(window.location.href);
      if (id === "todas") url.searchParams.delete("area"); else url.searchParams.set("area", id);
      window.history.replaceState(window.history.state, "", url); // mantém o estado da navegação (botão Voltar)
    } catch { /* sem history (testes antigos): o filtro funciona igual */ }
  }

  function alternarInteresse(id) {
    setInteresses((atual) => {
      const novo = new Set(atual);
      if (novo.has(id)) novo.delete(id); else novo.add(id);
      return novo;
    });
  }

  /** Candidatura de verdade (API) numa vaga publicada por um contratante. */
  async function candidatar(vaga) {
    try {
      await api.candidatar(vaga.contratoId, user.id);
      recarregar();
    } catch (e) { setAvisoApi(e.message); }
  }

  const clicouNoMapa = (fn) => () => { if (!arrastou.current) fn(); };

  const cidadeAtual = cidade ? CIDADE_POR_ID[cidade] : null;
  const estadoAtual = uf ? ESTADO_POR_UF[uf] : null;
  const rotuloArea = area === "todas" ? "todas as áreas" : areaPorId[area].rotulo;
  const rotuloStatus = status === "todas" ? "abertas e fechadas" : status === "aberta" ? "só abertas" : "só fechadas";
  const cidadesDoRecorte = (uf ? pontos.filter((p) => p.cidade.uf === uf) : pontos).slice(0, uf ? 30 : 12);
  const totalCidadesUf = uf ? pontos.filter((p) => p.cidade.uf === uf).length : 0;

  return (
    <div className="vagas" data-testid="mapa-vagas">
      <header className="vagas-topo">
        <p className="vagas-sobretitulo" aria-hidden="true">// radar de oportunidades</p>
        <h1 className="vagas-titulo">Vagas no Brasil</h1>
        <p className="vagas-sub">
          Freelas em <b>tecnologia, marketing, vendas, eventos e publicidade</b>. Gire o globo, dê zoom e
          escolha um estado ou uma cidade.
        </p>
        <p className="vagas-aviso" data-testid="aviso-dados-ficticios">
          Protótipo · dados fictícios para demonstração
        </p>
      </header>

      <div className="vagas-filtros" role="group" aria-label="Filtrar por área">
        {[{ id: "todas", rotulo: "Todas", emoji: "🌐" }, ...AREAS].map((a) => (
          <button
            key={a.id}
            type="button"
            className="chip-area"
            aria-pressed={area === a.id}
            data-testid={`filtro-area-${a.id}`}
            style={a.cor ? { "--cor-area": a.cor } : undefined}
            onClick={() => escolherArea(a.id)}
          >
            <span aria-hidden="true">{a.emoji}</span> {a.rotulo}
            <span className="chip-total">{numeroBR(contagemAreas[a.id] ?? 0)}</span>
          </button>
        ))}
      </div>

      <div className="vagas-status">
        <div className="vagas-filtros vagas-filtros-status" role="group" aria-label="Filtrar por status">
          {STATUS.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`chip-area chip-status chip-${s.id}`}
              aria-pressed={status === s.id}
              data-testid={`filtro-status-${s.id}`}
              onClick={() => setStatus(s.id)}
            >
              {s.rotulo}
              <span className="chip-total">
                {numeroBR(s.id === "todas" ? resumo.total : s.id === "aberta" ? resumo.abertas : resumo.fechadas)}
              </span>
            </button>
          ))}
        </div>
        <div className="barra-status" data-testid="resumo-status">
          <p className="barra-status-texto">
            <span className="txt-aberta"><b>{resumo.pctAbertas}%</b> abertas</span>
            {" · "}
            <span className="txt-fechada"><b>{resumo.pctFechadas}%</b> fechadas</span>
          </p>
          <div className="barra-status-trilho" aria-hidden="true">
            <span className="barra-status-aberta" style={{ width: `${resumo.pctAbertas}%` }} />
          </div>
        </div>
      </div>

      <div className="vagas-grade">
        <section className="holo" aria-labelledby="titulo-globo">
          <h2 id="titulo-globo" className="sr-only">Globo de vagas</h2>

          {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
          <div
            className="holo-palco"
            tabIndex={0}
            aria-label="Área do globo: setas giram, mais e menos dão zoom"
            onKeyDown={aoTeclar}
            data-testid="globo-palco"
          >
            <div className="hud hud-se" aria-hidden="true">BR-GRID · {porEstado.length} UF</div>
            <div className="hud hud-sd" aria-hidden="true" data-testid="hud-zoom">ZOOM {zoom.toFixed(1)}×</div>
            <div className="hud hud-ie" aria-hidden="true">
              LAT {rot[1].toFixed(1)}° · LON {rot[0].toFixed(1)}°
            </div>
            <div className="hud hud-id" aria-hidden="true">{numeroBR(vagasMapa.length)} VAGAS</div>

            <svg
              ref={svgRef}
              className="globo"
              viewBox={`0 0 ${TAMANHO} ${TAMANHO}`}
              role="img"
              aria-label={`Globo do Brasil com ${porEstado.length} estados e ${pontos.length} cidades com vagas de ${rotuloArea}.`}
              data-testid="globo"
              data-animando={alvo ? "sim" : "nao"}
              onPointerDown={aoApertar}
              onPointerMove={aoMover}
              onPointerUp={aoSoltar}
              onPointerCancel={aoSoltar}
              onPointerLeave={aoSoltar}
              onDoubleClick={(e) => zoomNoPonto(2, pontoDaTela(e))}
            >
              <defs>
                <radialGradient id="globo-oceano" cx="40%" cy="35%" r="75%">
                  <stop offset="0%" stopColor="#1E5128" />
                  <stop offset="60%" stopColor="#0C2A13" />
                  <stop offset="100%" stopColor="#050F07" />
                </radialGradient>
                <radialGradient id="globo-atmosfera" cx="50%" cy="50%" r="50%">
                  <stop offset="80%" stopColor="#9CCC65" stopOpacity="0" />
                  <stop offset="92%" stopColor="#9CCC65" stopOpacity=".35" />
                  <stop offset="100%" stopColor="#9CCC65" stopOpacity="0" />
                </radialGradient>
                <filter id="globo-neon" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="2.5" result="b" />
                  <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
                {/* o recorte é usado dentro do <g> já transladado para o centro: por isso cx=cy=0 */}
                <clipPath id="globo-esfera"><circle cx={0} cy={0} r={raio} /></clipPath>
              </defs>

              {/* brilho da atmosfera só cabe na tela sem zoom */}
              {zoom < 1.4 && <circle cx={MEIO} cy={MEIO} r={raio * 1.12} fill="url(#globo-atmosfera)" />}
              <circle cx={MEIO} cy={MEIO} r={raio} fill="url(#globo-oceano)" />

              <g transform={`translate(${MEIO} ${MEIO})`}>
                <g clipPath="url(#globo-esfera)">
                  {rede.map((d, i) => <path key={i} d={d} className="globo-rede" />)}
                  {/* contorno do país: traço grosso POR BAIXO dos estados — os estados
                      (opacos) cobrem as divisas internas e só a borda externa brilha */}
                  <path d={contornoD} className="globo-pais" filter="url(#globo-neon)" data-testid="globo-brasil" />
                  {estadosD.map((e) => (
                    <path
                      key={e.uf}
                      d={e.d}
                      className={`globo-estado${e.uf === uf ? " ativo" : ""}`}
                      aria-hidden="true"
                      data-testid={`mapa-estado-${e.uf}`}
                      onClick={clicouNoMapa(() => escolherEstado(e.uf))}
                    />
                  ))}
                </g>

                {siglas.map((s) => (
                  <text key={s.uf} className={`globo-uf${s.uf === uf ? " ativo" : ""}`} x={s.x.toFixed(1)} y={s.y.toFixed(1)} aria-hidden="true">
                    {s.uf}
                  </text>
                ))}

                {visiveis.map((p) => {
                  const ativo = p.cidade.id === cidade;
                  return (
                    <g
                      key={p.cidade.id}
                      className={`ponto${ativo ? " ativo" : ""}`}
                      transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`}
                      style={{ "--cor-ponto": corPonto }}
                      aria-hidden="true"
                      data-testid={`pino-${p.cidade.id}`}
                      onClick={clicouNoMapa(() => escolherCidade(p.cidade.id))}
                      onPointerEnter={() => setSobre(p.cidade.id)}
                      onPointerLeave={() => setSobre(null)}
                    >
                      <circle className="ponto-alvo" r={Math.max(p.r, 5)} />
                      <circle className="ponto-nucleo" r={p.r} />
                    </g>
                  );
                })}

                {nomes.map((p) => (
                  <text key={p.cidade.id} className="globo-cidade" x={(p.x + p.r + 2).toFixed(1)} y={p.y.toFixed(1)} dy="0.35em" aria-hidden="true">
                    {p.cidade.nome}
                  </text>
                ))}

                {baloes.map((p) => {
                  const dom = areaPorId[areaDominante(p.areas, ORDEM_AREAS)] || AREAS[0];
                  const ativo = p.cidade.id === cidade || p.cidade.id === sobre;
                  return (
                    <g
                      key={p.cidade.id}
                      className={`balao${ativo ? " ativo" : ""}`}
                      transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`}
                      style={{ "--cor-balao": dom.cor }}
                      aria-hidden="true"
                      data-testid={`balao-${p.cidade.id}`}
                      onClick={clicouNoMapa(() => escolherCidade(p.cidade.id))}
                    >
                      <line className="balao-haste" x1="0" y1={-p.r} x2="0" y2="-22" />
                      <circle className="balao-ponta" r="2" />
                      <circle className="balao-anel" cy="-33" r="11" />
                      <text className="balao-emoji" y="-33" dy="0.35em">{dom.emoji}</text>
                      <text className="balao-nome" x="15" y="-37">{`${p.cidade.nome} · ${p.cidade.uf}`.toUpperCase()}</text>
                      <text className="balao-info" x="15" y="-27">
                        {numeroBR(p.total)} {p.total === 1 ? "vaga" : "vagas"} · {pctAbertas(p)}% abertas
                      </text>
                    </g>
                  );
                })}
              </g>

              {/* anel de "scanner" girando em volta do globo */}
              {zoom < 1.4 && <circle cx={MEIO} cy={MEIO} r={raio + 14} className="globo-scanner" />}
            </svg>

            <div className="holo-controles">
              <button type="button" className="holo-btn" onClick={() => zoomNoPonto(1.6)} disabled={zoom >= ZOOM_MAX} data-testid="zoom-mais" aria-label="Aproximar (zoom in)">+</button>
              <button type="button" className="holo-btn" onClick={() => zoomNoPonto(1 / 1.6)} disabled={zoom <= ZOOM_MIN} data-testid="zoom-menos" aria-label="Afastar (zoom out)">−</button>
              <button type="button" className="holo-btn" onClick={verBrasil} data-testid="centralizar" aria-label="Centralizar no Brasil">⌖</button>
              <button
                type="button"
                className="holo-btn"
                onClick={() => { setAlvo(null); setGirando((g) => !g); }}
                aria-pressed={girando}
                data-testid="giro-automatico"
                aria-label={girando ? "Pausar giro automático" : "Ligar giro automático"}
              >
                {girando ? "❚❚" : "▶"}
              </button>
            </div>
          </div>

          <h3 className="holo-subtitulo">Estados</h3>
          <ul className="estados-lista">
            {porEstado.map((g) => (
              <li key={g.estado.uf}>
                <button
                  type="button"
                  className="estado-btn"
                  aria-pressed={g.estado.uf === uf}
                  aria-label={`${g.estado.nome}: ${numeroBR(g.total)} vagas, ${pctAbertas(g)}% abertas`}
                  data-testid={`estado-${g.estado.uf}`}
                  onClick={() => escolherEstado(g.estado.uf)}
                >
                  <span className="estado-uf">{g.estado.uf}</span>
                  <span className="estado-total">{numeroBR(g.total)}</span>
                  <span className="estado-pct" aria-hidden="true">{pctAbertas(g)}%</span>
                </button>
              </li>
            ))}
          </ul>

          <h3 className="holo-subtitulo">
            {estadoAtual ? `Cidades em ${estadoAtual.nome}` : "Principais cidades"}
          </h3>
          <ul className="cidades-lista">
            {cidadesDoRecorte.map(({ cidade: c, total, abertas }) => (
              <li key={c.id}>
                <button
                  type="button"
                  className="cidade-btn"
                  aria-pressed={c.id === cidade}
                  data-testid={`cidade-${c.id}`}
                  onClick={() => escolherCidade(c.id)}
                >
                  {c.nome} <span className="uf">{c.uf}</span>
                  <span className="cidade-total">
                    {numeroBR(total)} · {pctAbertas({ total, abertas })}%
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {uf && totalCidadesUf > cidadesDoRecorte.length && (
            <p className="cidades-mais">+ {totalCidadesUf - cidadesDoRecorte.length} cidades menores no mapa</p>
          )}
        </section>

        <section className="vagas-lista-secao" aria-labelledby="titulo-lista">
          <div className="vagas-lista-topo">
            <h2 id="titulo-lista" className="vagas-lista-titulo">
              {cidadeAtual ? `${cidadeAtual.nome} · ${cidadeAtual.uf}` : estadoAtual ? estadoAtual.nome : "Todo o Brasil"}
            </h2>
            <output className="vagas-contagem" data-testid="contagem-vagas">
              {numeroBR(lista.length)} {lista.length === 1 ? "vaga" : "vagas"} · {rotuloArea} · {rotuloStatus}
            </output>
            {(cidadeAtual || estadoAtual) && (
              <button type="button" className="link-holo" onClick={verBrasil} data-testid="limpar-cidade">
                Ver o Brasil inteiro
              </button>
            )}
          </div>

          {avisoApi && <p className="vagas-alerta" role="alert" data-testid="aviso-api">{avisoApi}</p>}

          {lista.length === 0 ? (
            <p className="vagas-vazio" data-testid="vagas-vazio">
              Nenhuma vaga de {rotuloArea} {cidadeAtual ? `em ${cidadeAtual.nome}` : estadoAtual ? `em ${estadoAtual.nome}` : ""} por enquanto.
            </p>
          ) : (
            <>
              <ul className="vagas-cards">
                {lista.slice(0, limite).map((v) => {
                  const a = areaPorId[v.area] || AREA_A_DEFINIR;
                  const c = CIDADE_POR_ID[v.cidade];
                  const fechada = v.status === "fechada";
                  return (
                    <li
                      key={v.id}
                      className={`vaga-card${v.publicada ? " publicada" : ""}${fechada ? " fechada" : ""}`}
                      data-testid="vaga-card"
                      data-vaga={v.id}
                      style={{ "--cor-area": a.cor }}
                    >
                      <div className="vaga-linha">
                        <span className="vaga-area"><span aria-hidden="true">{a.emoji}</span> {a.rotulo}</span>
                        <span className={`vaga-status ${fechada ? "fechada" : "aberta"}`} data-testid="status-vaga">
                          {fechada ? "Fechada" : "Aberta"}
                        </span>
                        {v.publicada && <span className="vaga-selo" data-testid="selo-publicada">Publicada na plataforma</span>}
                        <span className="vaga-data">{textoPublicacao(v.publicadaHaDias)}</span>
                      </div>
                      <h3 className="vaga-titulo">{v.titulo}</h3>
                      <p className="vaga-meta">
                        {v.empresa} · {c ? `${c.nome}/${c.uf}` : "Local a definir"} · {v.modalidade}
                      </p>
                      {v.descricao && <p className="vaga-descricao">{v.descricao}</p>}
                      <p className="vaga-valor">{v.valor}</p>
                      {v.habilidades.length > 0 && (
                        <ul className="vaga-tags" aria-label="Habilidades">
                          {v.habilidades.map((h) => <li key={h}>{h}</li>)}
                        </ul>
                      )}
                      <AcaoDaVaga
                        vaga={v}
                        user={user}
                        interessado={interesses.has(v.id)}
                        aoInteressar={() => alternarInteresse(v.id)}
                        aoCandidatar={candidatar}
                      />
                    </li>
                  );
                })}
              </ul>
              {lista.length > limite && (
                <button
                  type="button"
                  className="mostrar-mais"
                  data-testid="mostrar-mais"
                  onClick={() => setLimite((l) => l + POR_PAGINA)}
                >
                  Mostrar mais {Math.min(POR_PAGINA, lista.length - limite)} de {numeroBR(lista.length - limite)} restantes
                </button>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}

/**
 * O botão de cada cartão depende de QUEM olha, do STATUS e de ONDE a vaga veio:
 *  • vaga do próprio contratante logado → só o selo "Seu projeto"
 *  • vaga fechada → "Vaga encerrada" (sem ação)
 *  • vaga publicada (existe na API) + freelancer → candidatura de verdade
 *  • demais (fictícia, ou só na cópia local) → "Tenho interesse" (demonstração)
 */
function AcaoDaVaga({ vaga, user, interessado, aoInteressar, aoCandidatar }) {
  if (vaga.publicada && user && vaga.contratanteId === user.id)
    return <span className="vaga-seu" data-testid={`seu-projeto-${vaga.id}`}>Seu projeto</span>;

  if (vaga.status === "fechada")
    return <span className="vaga-encerrada" data-testid={`encerrada-${vaga.id}`}>Vaga encerrada</span>;

  if (vaga.publicada && vaga.naApi && user?.papel === "freelancer") {
    const ja = vaga.candidatos.includes(user.id);
    return (
      <button
        type="button"
        className={`vaga-interesse${ja ? " marcado" : ""}`}
        disabled={ja}
        data-testid={`candidatar-${vaga.id}`}
        onClick={() => aoCandidatar(vaga)}
      >
        {ja ? "✓ Candidatura enviada" : "Candidatar-se"}
      </button>
    );
  }

  return (
    <button
      type="button"
      className={`vaga-interesse${interessado ? " marcado" : ""}`}
      aria-pressed={interessado}
      data-testid={`interesse-${vaga.id}`}
      onClick={aoInteressar}
    >
      {interessado ? "✓ Interesse enviado" : "Tenho interesse"}
    </button>
  );
}
