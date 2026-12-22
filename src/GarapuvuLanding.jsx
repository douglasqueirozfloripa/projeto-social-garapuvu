import React, { useState, useEffect, useLayoutEffect, useRef } from "react";
import { track } from "./firebase.js";
import useVisitorCount from "./useVisitorCount.js";
import heroBg from "./assets/hero-arvore-neural.svg";
import { IdiomaProvider, useIdioma } from "./i18n/IdiomaContext.jsx";
import { IDIOMAS, dadosDoIdioma } from "./i18n/idiomas.js";
import { formatar, plural, duracaoCurta, duracaoExtenso } from "./i18n/formatar.js";
import Bandeira from "./i18n/Bandeira.jsx";
import {
  ENCONTROS, MODULES, PRACTICE_CASES, MEETING_RECORDS, LESSON_MEETINGS, LESSON_CITATIONS,
  STATS, MILESTONES, LINKEDIN_URL,
} from "./dados.js";

// ─────────────────────────────────────────────────────────────
// Projeto Social Garapuvu 2026 — Landing Page
//
// O rastreamento de eventos (track) é feito via Firebase Analytics —
// veja src/firebase.js. Quando o Analytics não está disponível (SSR,
// navegador sem suporte), o track faz no-op seguro com log no console.
// ─────────────────────────────────────────────────────────────

// Redes sociais do projeto e do instrutor.
const INSTAGRAM_URL = "https://www.instagram.com/projetogarapuvu/";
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
// no canal do projeto. Os vídeos ficam em src/dados.js (ENCONTROS) só pelo ID —
// o trecho final da URL: https://youtu.be/j0xPg0aR4Hg  →  "j0xPg0aR4Hg"
//
// Para publicar o próximo encontro, acrescente um objeto no FIM de ENCONTROS
// (src/dados.js) e o texto em `encontros["NN"]` de cada idioma
// (src/i18n/locales/*.js). A seção se ajusta sozinha (numeração, contagem e
// total de horas saem dali).
const PLAYLIST_ID = "PLcGnsisXdbAc";
const PLAYLIST_URL = `https://www.youtube.com/playlist?list=${PLAYLIST_ID}`;

// Duração visível abreviada ("1h03") + versão por extenso só para leitor de tela
// ("1 hora e 3 minutos"), que o NVDA leria letra por letra na forma curta.
function Duracao({ minutos }) {
  const { t, bcp47 } = useIdioma();
  return (
    <>
      <span aria-hidden="true">{duracaoCurta(minutos, t)}</span>
      <span className="gp-sr-only">{duracaoExtenso(minutos, t, bcp47)}</span>
    </>
  );
}

// Aviso lido pelo leitor de tela em todo link que abre outra aba (WCAG 3.2.5).
function AvisoNovaAba({ texto }) {
  const { t } = useIdioma();
  return <span className="gp-sr-only"> ({texto ?? t.comum.novaAba})</span>;
}

// Respeita quem pediu menos animação no sistema: sem rolagem suave.
function comportamentoDeRolagem() {
  if (typeof window === "undefined") return "auto";
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

// Contato via WhatsApp — formato internacional: 55 (Brasil) + 48 (DDD) + número.
const WHATSAPP_NUMBER = "5548999886724";

// Abre uma nova conversa no WhatsApp (Web no desktop, app no celular) com a
// mensagem já preenchida no idioma da página, e registra o evento no Analytics.
function openWhatsApp(eventName, mensagem) {
  track(eventName);
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(mensagem)}`;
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

// `slug` identifica o módulo nos textos e no Analytics — o GA4 só aceita nomes
// de evento com letras, números e underscore.
// Ícones em SVG (e não ✓ ◐ → ! como texto): cada caractere tem largura e altura
// próprias na fonte e ficavam desalinhados. Todos usam a mesma caixa de 18×18.
const CHECKLIST_STATUS = {
  done: {
    color: COLORS.leaf,
    icone: <path d="m4 10.5 4 4 8-9" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />,
  },
  inProgress: {
    color: COLORS.bloom,
    icone: (
      <>
        <circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M10 3a7 7 0 0 1 0 14z" fill="currentColor" />
      </>
    ),
  },
  pending: {
    color: COLORS.bloom,
    icone: <path d="M4 10h11m-4.5-4.5L15 10l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />,
  },
  review: {
    color: COLORS.bloom,
    icone: (
      <>
        <path d="M10 4v7.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        <circle cx="10" cy="15.6" r="1.6" fill="currentColor" />
      </>
    ),
  },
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
  const { t, bcp47, numero } = useIdioma();
  if (count == null) return null; // ainda carregando ou indisponível

  const formatted = numero(count);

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
      <span style={{ color: COLORS.mist }}>{plural(t.comum.visitas, count, bcp47)}</span>
    </span>
  );
}

// Links para as redes sociais — registra o clique no Analytics e abre em nova aba.
function SocialLinks() {
  const { t } = useIdioma();
  const links = [
    {
      href: INSTAGRAM_URL,
      label: t.social.instagram,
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
      label: t.social.youtube,
      event: "social_youtube",
      icon: (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
          <path d="M21.6 7.2c-.23-1.7-.94-2.36-2.62-2.5C16.9 4.5 14.6 4.4 12 4.4s-4.9.1-6.98.3c-1.68.14-2.4.8-2.62 2.5C2.2 8.4 2.1 10 2.1 12s.1 3.6.3 4.8c.22 1.7.94 2.36 2.62 2.5 2.08.2 4.38.3 6.98.3s4.9-.1 6.98-.3c1.68-.14 2.4-.8 2.62-2.5.2-1.2.3-2.8.3-4.8s-.1-3.6-.3-4.8zM10 15.5v-7l6 3.5-6 3.5z" />
        </svg>
      ),
    },
    {
      href: LINKEDIN_URL,
      label: t.social.linkedin,
      event: "social_linkedin",
      icon: (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
          <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3V9zm6 0h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.4c0-1.29-.02-2.95-1.8-2.95-1.8 0-2.08 1.4-2.08 2.85V21H9V9z" />
        </svg>
      ),
    },
    {
      href: GITHUB_URL,
      label: t.social.github,
      event: "social_github",
      icon: (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
          <path d="M12 1.5a10.5 10.5 0 0 0-3.32 20.47c.53.1.72-.23.72-.5v-1.8c-2.92.63-3.54-1.4-3.54-1.4-.48-1.22-1.17-1.55-1.17-1.55-.95-.65.07-.64.07-.64 1.06.08 1.61 1.09 1.61 1.09.94 1.6 2.46 1.14 3.06.87.1-.68.37-1.14.67-1.4-2.33-.27-4.78-1.17-4.78-5.19 0-1.15.41-2.09 1.08-2.82-.11-.27-.47-1.34.1-2.79 0 0 .88-.28 2.88 1.08a9.9 9.9 0 0 1 5.24 0c2-1.36 2.88-1.08 2.88-1.08.57 1.45.21 2.52.1 2.79.67.73 1.08 1.67 1.08 2.82 0 4.03-2.46 4.92-4.8 5.18.38.33.71.97.71 1.96v2.9c0 .28.19.61.73.5A10.5 10.5 0 0 0 12 1.5z" />
        </svg>
      ),
    },
  ];

  return (
    <nav aria-label={t.social.nav}>
      <ul role="list" className="gp-list-reset" style={{ display: "inline-flex", gap: 14, marginBottom: 18 }}>
        {links.map((l) => (
          <li key={l.event}>
            <a
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              // O aria-label substitui o conteúdo do link, então o aviso de nova aba
              // precisa estar nele.
              aria-label={`${l.label} (${t.comum.novaAba})`}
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
  const { t } = useIdioma();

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
        title={t.hero.video}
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

  const { t, data } = useIdioma();
  const base = ENCONTROS[atual];
  const encontro = { ...base, ...t.encontros[base.numero] };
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
        {t.encontrosSecao.eyebrow}
      </Reveal>
      <Reveal as="h2" id="encontros-titulo" delay={0.05} className="gp-display"
        style={{ fontSize: "clamp(1.9rem, 5.2vw, 2.5rem)", fontWeight: 900, margin: "10px 0 12px" }}>
        {t.encontrosSecao.titulo}
      </Reveal>
      <Reveal as="p" delay={0.08}
        style={{ color: COLORS.textSoft, maxWidth: 640, margin: "0 0 34px", fontSize: 16.5, lineHeight: 1.6 }}>
        {formatar(t.encontrosSecao.intro, { n: ENCONTROS.length, duracao: <Duracao minutos={totalMinutos} /> })}
      </Reveal>

      <div className="gp-encontros" style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 28, alignItems: "start" }}>
        {/* ── Player + resumo do encontro selecionado ── */}
        <div ref={playerRef}>
          <div
            ref={moldura}
            tabIndex={-1}
            role="group"
            aria-label={formatar(t.encontrosSecao.player, { numero: encontro.numero, titulo: encontro.title })}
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
            <span id="player-dica" className="gp-sr-only">{t.encontrosSecao.playerDica}</span>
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
              {t.encontrosSecao.pular}
            </a>
            {/* Sem loading="lazy": com ele, o NVDA chegava ao quadro antes de o
                player carregar e não encontrava os controles do vídeo. */}
            <iframe
              key={encontro.id}
              src={src}
              title={formatar(t.encontrosSecao.iframe, { numero: encontro.numero, titulo: encontro.title })}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              style={{ width: "100%", height: "100%", border: "none", display: "block" }}
            />
          </div>

          <div className="gp-card" style={{ padding: "24px 26px", marginTop: 18 }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap", fontSize: 12.5, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", color: COLORS.bloomDeep }}>
              <span>{formatar(t.encontrosSecao.numero, { numero: encontro.numero })}</span>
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
                {t.encontrosSecao.realizado}
              </span>
              <span className="gp-lesson-record-meta">
                {formatar(t.registro.datas, {
                  encontro: <time dateTime={registro.encontro}>{data(registro.encontro)}</time>,
                  publicacao: <time dateTime={registro.publicacao}>{data(registro.publicacao)}</time>,
                })}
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

            {/* Link e ícone de anotações na mesma linha, centralizados na vertical. */}
            <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 6, marginTop: 14 }}>
            <a
              href={`https://www.youtube.com/watch?v=${encontro.id}&list=${PLAYLIST_ID}`}
              target="_blank"
              rel="noopener noreferrer"
              className="gp-link"
              onClick={() => track("encontro_youtube")}
              // padding vertical: área de toque de pelo menos 24px de altura (WCAG 2.5.8).
              style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "4px 0", fontSize: 14, fontWeight: 700, textDecoration: "none" }}
            >
              {t.encontrosSecao.abrirYoutube} <span aria-hidden="true">↗</span>
              <AvisoNovaAba />
            </a>
            {registro.anotacoesUrl && (
              <a className="gp-lesson-iconlink" href={registro.anotacoesUrl}
                target="_blank" rel="noopener noreferrer"
                aria-label={formatar(t.registro.anotacoes, { data: data(registro.encontro) })}
                title={t.registro.anotacoesTitulo}>
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M6 3.75h8l4 4v12.5H6z" />
                  <path d="M14 3.75v4h4M9 12h6M9 15.5h6" />
                </svg>
              </a>
            )}
            </div>
          </div>
        </div>

        {/* ── Lista das trilhas disponíveis ── */}
        <div>
          {/* A altura acompanha a coluna do player; a lista completa rola sem
              esticar a seção em telas maiores. */}
          <h3 className="gp-sr-only">{t.encontrosSecao.escolha}</h3>
          <ul role="list" className="gp-playlist gp-list-reset" style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 700, overflowY: "auto", paddingRight: 4 }}>
            {ENCONTROS.map((item, i) => {
              const e = { ...item, ...t.encontros[item.numero] };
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
                      <span className="gp-sr-only">{t.encontrosSecao.itemPrefixo} </span>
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
            {t.encontrosSecao.playlist}
            <AvisoNovaAba />
          </a>
        </div>
      </div>
    </section>
  );
}

function PracticeCasesSection() {
  const { t, data } = useIdioma();
  const tc = t.casesSecao;
  return (
    <section id="cases-praticos" aria-labelledby="cases-praticos-titulo" className="gp-wrap"
      style={{ paddingTop: 70, paddingBottom: 40 }}>
      <Reveal as="p" className="gp-eyebrow" style={{ color: COLORS.bloomDeep }}>
        {tc.eyebrow}
      </Reveal>
      <Reveal as="h2" id="cases-praticos-titulo" delay={0.05} className="gp-display"
        style={{ fontSize: "clamp(1.9rem, 5.2vw, 2.5rem)", fontWeight: 900, margin: "10px 0 16px" }}>
        {tc.titulo}
      </Reveal>
      <p style={{ color: COLORS.textSoft, maxWidth: 820, margin: "0 0 16px", fontSize: 15.5, lineHeight: 1.65 }}>
        {formatar(tc.intro, {
          link: (
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="gp-pratica-repositorio">
              {tc.repositorio} <AvisoNovaAba />
            </a>
          ),
        })}
      </p>

      <div className="gp-pratica-grid">
        {PRACTICE_CASES.map((base, index) => {
          const textos = t.cases[base.id];
          const item = { ...base, ...textos };
          return (
          <Reveal key={item.id} as="article" data-case={item.id}
            data-featured={item.featured ? "true" : undefined} delay={(index % 2) * 0.06}
            className={`gp-card gp-pratica-card${item.featured ? " gp-pratica-card--destaque" : ""}`}
            style={{ padding: "22px 20px" }}>
            {item.featured && <span className="gp-pratica-destaque">{tc.destaque}</span>}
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
              <span style={{ fontSize: 13, color: COLORS.muted }}>{tc.projeto} </span>
              <a href={item.projectUrl} target="_blank" rel="noopener noreferrer" className="gp-pratica-repositorio">
                {item.project} <AvisoNovaAba />
              </a>
              {item.demoUrl && (
                <a href={item.demoUrl} target="_blank" rel="noopener noreferrer" className="gp-pratica-repositorio">
                  {tc.demo} <AvisoNovaAba />
                </a>
              )}
            </div>
            {base.resources?.length > 0 && (
              <ul role="list" aria-label={tc.materiais} className="gp-list-reset"
                style={{ display: "grid", gap: 4, margin: 0 }}>
                {base.resources.map((url, i) => (
                  <li key={url}>
                    <a href={url} target="_blank" rel="noopener noreferrer" className="gp-pratica-repositorio">
                      {textos.resources[i]} <AvisoNovaAba />
                    </a>
                  </li>
                ))}
              </ul>
            )}
            <ul role="list" className="gp-pratica-encontros">
              {item.meetingIds.map((meetingId) => {
                const record = MEETING_RECORDS[meetingId];
                const dateEncontro = data(record.encontro);
                return (
                  <li className="gp-pratica-encontro" key={meetingId}>
                    <span className="gp-pratica-encontro-info">
                      <span className="gp-lesson-status">
                        <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
                          <path d="m3.5 10.5 4 4 9-9" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        {t.curriculo.concluido}
                      </span>
                      <span className="gp-lesson-record-meta">
                        {formatar(t.registro.data, { encontro: <time dateTime={record.encontro}>{dateEncontro}</time> })}
                      </span>
                    </span>
                    <span className="gp-lesson-actions">
                      <a className="gp-lesson-iconlink" href={record.videoUrl}
                        target="_blank" rel="noopener noreferrer"
                        aria-label={formatar(t.registro.video, { data: dateEncontro })}
                        title={t.registro.videoTitulo}>
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
                          <path d="M21.6 7.2c-.23-1.7-.94-2.36-2.62-2.5C16.9 4.5 14.6 4.4 12 4.4s-4.9.1-6.98.3c-1.68.14-2.4.8-2.62 2.5C2.2 8.4 2.1 10 2.1 12s.1 3.6.3 4.8c.22 1.7.94 2.36 2.62 2.5 2.08.2 4.38.3 6.98.3s4.9-.1 6.98-.3c1.68-.14 2.4-.8 2.62-2.5.2-1.2.3-2.8.3-4.8s-.1-3.6-.3-4.8zM10 15.5v-7l6 3.5-6 3.5z" />
                        </svg>
                      </a>
                      {record.anotacoesUrl && (
                        <a className="gp-lesson-iconlink" href={record.anotacoesUrl}
                          target="_blank" rel="noopener noreferrer"
                          aria-label={formatar(t.registro.anotacoesIA, { data: dateEncontro })}
                          title={t.registro.anotacoesIATitulo}>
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
          );
        })}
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
  const { t } = useIdioma();
  const escuro = theme === "dark";
  const destino = escuro ? t.tema.dia : t.tema.noite;
  const rotulo = escuro ? t.tema.paraClaro : t.tema.paraEscuro;

  return (
    <button
      type="button"
      className="gp-tema-botao"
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

// Seletor de idioma no topo: um botão com a bandeira do idioma atual abre a
// lista dos idiomas disponíveis (bandeira + nome no próprio idioma) e a opção de
// detectar pelo local. Padrão "disclosure" da WAI-ARIA: Esc fecha e devolve o
// foco ao botão; ↑/↓ andam entre as opções.
const MENU_IDIOMAS_LARGURA = 250;
const MENU_IDIOMAS_FOLGA = 14; // distância mínima do menu às bordas da tela (px)

function SeletorIdioma() {
  const { idioma, t, definirIdioma, detectarPorLocal, detectando } = useIdioma();
  const [aberto, setAberto] = useState(false);
  const raiz = useRef(null);
  const botao = useRef(null);
  const atual = dadosDoIdioma(idioma);
  // Deslocamento horizontal do menu (px, relativo à raiz) e sua largura,
  // medidos ao abrir — ver o useLayoutEffect abaixo.
  const [posicao, setPosicao] = useState(null);

  const opcoes = () => Array.from(raiz.current?.querySelectorAll("[data-opcao-idioma]") ?? []);

  // O menu prefere alinhar a borda direita à do botão. No celular a barra do
  // topo quebra em duas linhas e o botão fica perto da borda esquerda: um menu
  // de 250 px ancorado à direita sairia pela esquerda da tela (cortado pelo
  // overflow-x hidden da página). Então, ao abrir, mede-se onde o botão está e
  // o menu é deslocado para caber na tela, com folga de cada lado; em telas
  // mais estreitas que isso ele encolhe. Layout effect: a posição entra antes
  // da pintura, sem o menu "pular". Recalcula ao girar o aparelho.
  useLayoutEffect(() => {
    if (!aberto) return;
    const medir = () => {
      const caixa = raiz.current?.getBoundingClientRect();
      if (!caixa) return;
      const tela = document.documentElement.clientWidth;
      const largura = Math.min(MENU_IDIOMAS_LARGURA, tela - MENU_IDIOMAS_FOLGA * 2);
      const ideal = caixa.right - largura;
      const esquerda = Math.min(Math.max(ideal, MENU_IDIOMAS_FOLGA), tela - MENU_IDIOMAS_FOLGA - largura);
      setPosicao({ left: esquerda - caixa.left, width: largura });
    };
    medir();
    window.addEventListener("resize", medir);
    return () => window.removeEventListener("resize", medir);
  }, [aberto]);

  // Ao abrir, o foco vai para o idioma atual.
  useEffect(() => {
    if (!aberto) return;
    opcoes().find((el) => el.getAttribute("aria-current") === "true")?.focus();
    const fecharFora = (e) => { if (!raiz.current?.contains(e.target)) setAberto(false); };
    document.addEventListener("pointerdown", fecharFora);
    return () => document.removeEventListener("pointerdown", fecharFora);
  }, [aberto]);

  const fechar = () => { setAberto(false); botao.current?.focus(); };

  const teclas = (e) => {
    if (e.key === "Escape") { e.preventDefault(); fechar(); return; }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const lista = opcoes();
    const i = lista.indexOf(document.activeElement);
    const j = e.key === "Home" ? 0
      : e.key === "End" ? lista.length - 1
      : e.key === "ArrowDown" ? (i + 1) % lista.length
      : (i - 1 + lista.length) % lista.length;
    lista[j]?.focus();
  };

  // Setas, Home, End e Esc só valem com o menu aberto. O ouvinte fica no
  // contêiner (não no JSX) porque a div não é um elemento interativo.
  useEffect(() => {
    const el = raiz.current;
    if (!aberto || !el) return undefined;
    el.addEventListener("keydown", teclas);
    return () => el.removeEventListener("keydown", teclas);
  });

  const escolher = (codigo) => {
    definirIdioma(codigo);
    track("idioma_" + codigo);
    fechar();
  };

  const estiloOpcao = (ativo) => ({
    display: "flex", alignItems: "center", gap: 10, width: "100%", minHeight: 40,
    padding: "8px 12px", border: "none", borderRadius: 10, cursor: "pointer",
    fontFamily: "inherit", fontSize: 14.5, fontWeight: ativo ? 700 : 500, textAlign: "left",
    color: ativo ? COLORS.onBloom : COLORS.text,
    background: ativo ? COLORS.bloom : "transparent",
  });

  return (
    <div ref={raiz} style={{ position: "relative" }}>
      <button
        ref={botao}
        type="button"
        className="gp-idioma-botao"
        data-idioma={idioma}
        aria-expanded={aberto}
        aria-controls="menu-idiomas"
        aria-label={formatar(t.idioma.botao, { idioma: atual.nome })}
        title={formatar(t.idioma.botao, { idioma: atual.nome })}
        onClick={() => setAberto((v) => !v)}
        style={{
          display: "inline-flex", alignItems: "center", gap: 8, height: 38, padding: "0 12px",
          borderRadius: 999, border: "none", cursor: "pointer", fontFamily: "inherit",
          fontSize: 12, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase",
          color: COLORS.onBand, background: "rgba(255,255,255,.08)",
          boxShadow: "inset 0 0 0 1px rgba(255,255,255,.16)",
        }}
      >
        <Bandeira pais={atual.bandeira} largura={22} />
        <span aria-hidden="true">{atual.codigo}</span>
        <svg viewBox="0 0 12 12" width="10" height="10" aria-hidden="true"
          style={{ transform: aberto ? "rotate(180deg)" : "none", transition: "transform .2s" }}>
          <path d="M2 4.5 6 8.5 10 4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <div
        id="menu-idiomas"
        hidden={!aberto}
        className="gp-idioma-menu"
        style={{
          position: "absolute", top: "calc(100% + 8px)", zIndex: 20,
          left: posicao ? posicao.left : "auto", right: posicao ? "auto" : 0,
          width: posicao ? posicao.width : MENU_IDIOMAS_LARGURA,
          padding: 8, borderRadius: 14, background: COLORS.surface, color: COLORS.text,
          boxShadow: "0 18px 40px rgba(0,0,0,.35)", border: `1px solid ${COLORS.border}`,
        }}
      >
        <p id="menu-idiomas-titulo" style={{ margin: "4px 8px 8px", fontSize: 12, fontWeight: 700, color: COLORS.muted }}>
          {t.idioma.menu}
        </p>
        <ul role="list" aria-labelledby="menu-idiomas-titulo" className="gp-list-reset" style={{ display: "grid", gap: 2 }}>
          {IDIOMAS.map((op) => {
            const ativo = op.codigo === idioma;
            return (
              <li key={op.codigo}>
                <button type="button" data-opcao-idioma={op.codigo} lang={op.bcp47}
                  aria-current={ativo ? "true" : undefined}
                  onClick={() => escolher(op.codigo)}
                  className="gp-idioma-opcao" style={estiloOpcao(ativo)}>
                  <Bandeira pais={op.bandeira} largura={24} />
                  <span style={{ flex: 1 }}>{op.nome}</span>
                  {ativo && <span aria-hidden="true">✓</span>}
                </button>
              </li>
            );
          })}
        </ul>
        <div style={{ borderTop: `1px solid ${COLORS.border}`, marginTop: 6, paddingTop: 6 }}>
          <button type="button" data-opcao-idioma="local" disabled={detectando}
            onClick={() => { track("idioma_localizacao"); setAberto(false); botao.current?.focus(); detectarPorLocal(); }}
            className="gp-idioma-opcao" style={{ ...estiloOpcao(false), fontSize: 13.5 }}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" />
              <circle cx="12" cy="10" r="2.4" />
            </svg>
            <span>{detectando ? t.idioma.detectando : t.idioma.usarLocal}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function GarapuvuLanding() {
  const { t, idioma, aviso: avisoIdioma, data } = useIdioma();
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

  // Uma região ao vivo só, para tema e idioma: o leitor de tela anuncia a
  // última ação, sem duas regiões competindo.
  useEffect(() => {
    if (avisoIdioma) setAviso(avisoIdioma);
  }, [avisoIdioma]);

  const alternarTema = () => {
    const proximo = theme === "dark" ? "light" : "dark";
    setTheme(proximo);
    setAviso(proximo === "light" ? t.tema.claroAtivado : t.tema.escuroAtivado);
    track("tema_" + proximo);
  };

  return (
    <div style={{ background: COLORS.page, color: COLORS.text, minHeight: "100vh", fontFamily: "'Inter', 'Noto Sans SC', 'Noto Sans Devanagari', system-ui, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,900&family=Inter:wght@400;500;600;700&family=Noto+Sans+Devanagari:wght@400;600;700;900&family=Noto+Sans+SC:wght@400;500;700;900&display=swap');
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
        .gp-display { font-family: 'Fraunces', 'Noto Sans SC', 'Noto Sans Devanagari', Georgia, serif; line-height: 1.02; letter-spacing: -0.02em; }
        /* Chinês e hindi: os títulos usam a fonte sem serifa do próprio sistema de
           escrita, com mais entrelinha (a Fraunces não tem esses glifos, e as
           matras do devanágari ficam cortadas com line-height 1.02). Sem itálico
           falso, sem espaçamento negativo e sem caixa alta (que não existe nelas). */
        :lang(zh) .gp-display, :lang(hi) .gp-display { line-height: 1.3; letter-spacing: 0; }
        :lang(zh) .gp-destaque, :lang(hi) .gp-destaque { font-style: normal !important; }
        :lang(zh) .gp-eyebrow, :lang(hi) .gp-eyebrow { letter-spacing: 0.06em; }
        :lang(hi) body, :lang(hi) p, :lang(hi) dd, :lang(hi) li { line-height: 1.75; }
        :lang(zh) p, :lang(zh) dd, :lang(zh) li { line-height: 1.75; }
        .gp-idioma-opcao:hover:not([aria-current]) { background: ${COLORS.surfaceAlt} !important; }
        .gp-idioma-opcao:focus-visible, .gp-idioma-botao:focus-visible { outline: 3px solid ${COLORS.bloom}; outline-offset: 2px; }
        .gp-idioma-opcao:disabled { opacity: .7; cursor: progress !important; }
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
          /* Uma coluna só: texto, botões e vídeo, na mesma ordem do Tab. */
          .gp-herolayout--video { grid-template-columns: 1fr; row-gap: 32px;
            grid-template-areas: "texto" "acoes" "video"; }
          /* O row-gap já separa do texto, e o raminho sai para o vídeo vir logo
             depois dos botões. */
          .gp-herolayout--video .gp-hero-acoes { margin-top: 0 !important; }
          .gp-herolayout--video .gp-hero-galho { display: none; }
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
          /* Barra do topo: quando turma, idioma e tema quebram para a 2ª linha,
             ficam à direita (o space-between os deixaria colados à esquerda) e,
             se ainda não couberem, quebram entre si em vez de espremer o texto. */
          .gp-topo-acoes { margin-left: auto; flex-wrap: wrap; justify-content: flex-end; gap: 10px 12px !important; }
          .gp-turma { white-space: nowrap; }
          .gp-grid2 { grid-template-columns: 1fr !important; }
          .gp-grid3 { grid-template-columns: 1fr !important; }
          .gp-pratica-grid { grid-template-columns: 1fr; }
          .gp-stats { grid-template-columns: 1fr 1fr !important; }
          .gp-row2 { grid-template-columns: 1fr !important; gap: 2px !important; padding: 12px 0 !important; }
          /* No celular o texto ocupa a largura toda, por cima da árvore: o fundo
             fica bem mais discreto para o texto (inclusive o dourado) ter contraste. */
          .gp-hero-fundo { opacity: .32; }
          /* Currículo: menos moldura em volta das aulas, para o texto usar a tela. */
          .gp-modpainel { padding: 22px 18px !important; }
          .gp-lesson { grid-template-columns: 26px 1fr; gap: 10px; }
        }

        /* ── Celular: a barra do topo vira duas linhas — marca e visitas em
           cima; "Turma 2026" à esquerda e os botões de idioma e tema à direita. ── */
        @media (max-width: 640px) {
          .gp-topo-acoes { flex-basis: 100%; }
          .gp-turma { margin-right: auto; }
        }

        /* ── Celular estreito: o número da aula vai para cima do título e o
           texto da aula ocupa a largura toda do cartão. ── */
        @media (max-width: 480px) {
          .gp-wrap { padding: 0 14px; }
          /* Controles do topo mais compactos, para turma, idioma e tema caberem
             numa linha só em telas de 360 px. */
          .gp-topo-acoes { gap: 10px !important; }
          .gp-turma { font-size: 11.5px; letter-spacing: .14em; }
          .gp-idioma-botao { padding: 0 10px !important; gap: 6px !important; }
          .gp-tema-botao { padding: 0 12px 0 10px !important; gap: 6px !important; letter-spacing: .08em !important; }
          .gp-modpainel { padding: 18px 16px !important; border-radius: 14px; }
          .gp-lesson { grid-template-columns: 1fr; gap: 2px; padding: 14px 0; }
          .gp-lesson .gp-num { font-size: 13px; letter-spacing: .04em; }
          .gp-lesson-title { font-size: 16px; }
          .gp-lesson-record { gap: 2px 10px; }
          /* Ícones na mesma linha do "Concluído" (à direita) e as datas embaixo:
             uma linha a menos por encontro. Só muda o visual; o Tab segue o HTML. */
          .gp-lesson-actions { order: 1; margin-left: auto; }
          .gp-lesson-record-meta { order: 2; flex-basis: 100%; }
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
          {/* Imagem de fundo: a "árvore neural" (o garapuvu cujos galhos formam uma
              rede neural), desenhada à direita, longe do texto. A animação acontece
              uma vez e para (< 5 s). Por ser CSS, não tem alt: o role="img" +
              aria-label dá a ela uma descrição para o leitor de tela. */}
          <div
            role="img"
            aria-label={t.hero.imagem}
            className="gp-hero-fundo"
            style={{ position: "absolute", inset: 0,
              backgroundImage: `url(${heroBg})`,
              backgroundSize: "cover",
              // a árvore está a ~72% da largura do desenho: no celular ela continua à vista
              backgroundPosition: "72% center" }} />
          {/* Overlay escuro: forte à esquerda (texto legível) e suave à direita
              (deixa as flores aparecerem), com leve escurecida geral. */}
          <div aria-hidden="true" style={{ position: "absolute", inset: 0,
            background: `linear-gradient(90deg, ${COLORS.band} 0%, rgba(${COLORS.bandRgb},.82) 38%, rgba(${COLORS.bandRgb},.45) 70%, rgba(${COLORS.bandRgb},.2) 100%)` }} />
          <div aria-hidden="true" style={{ position: "absolute", inset: 0,
            background: `linear-gradient(to top, ${COLORS.band} 0%, transparent 28%)` }} />
          <div className="gp-wrap" style={{ position: "relative", paddingTop: 40, paddingBottom: 64 }}>
            {/* Barra do topo: marca, visitas e tema. Não é <nav> — não tem links. */}
            <div className="gp-topo" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 70, gap: 12, flexWrap: "wrap" }}>
              <span className="gp-topo-marca" style={{ display: "inline-flex", alignItems: "center", gap: 12 }}>
                <span className="gp-display" style={{ fontWeight: 900, fontSize: 22 }}>
                  Garapuvu<span style={{ color: COLORS.bloom }}>.</span>
                </span>
                <VisitorCount />
              </span>
              <span className="gp-topo-acoes" style={{ display: "inline-flex", alignItems: "center", gap: 14 }}>
                <span className="gp-eyebrow gp-turma" style={{ color: COLORS.mist }}>{t.hero.turma}</span>
                <SeletorIdioma />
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
                  <span aria-hidden="true">● </span>{t.hero.eyebrow}
                </Reveal>

                <Reveal delay={0.05}>
                  <h1 className="gp-display gp-hero-h1" style={{ fontSize: "clamp(2.4rem, 8vw, 4.75rem)", fontWeight: 900, margin: 0, maxWidth: 880 }}>
                    {formatar(t.hero.titulo, {
                      destaque: <span className="gp-destaque" style={{ color: COLORS.bloom, fontStyle: "italic" }}>{t.hero.tituloDestaque}</span>,
                    })}
                  </h1>
                </Reveal>

                <Reveal delay={0.12}>
                  <p style={{ fontSize: 19, lineHeight: 1.6, color: COLORS.onBandBody, maxWidth: 620, marginTop: 26 }}>
                    {t.hero.texto}
                  </p>
                  {/* Fora do português, avisa logo no topo que as aulas são em português. */}
                  {idioma !== "pt" && (
                    <p className="gp-aviso-idioma" style={{ display: "inline-flex", alignItems: "center", gap: 10, marginTop: 18, padding: "8px 14px",
                      borderRadius: 12, background: "rgba(255,255,255,.08)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.16)",
                      color: COLORS.onBand, fontSize: 14.5, fontWeight: 600, maxWidth: 620 }}>
                      <Bandeira pais="br" largura={22} />
                      {t.idioma.avisoAulas}
                    </p>
                  )}
                </Reveal>
              </div>

              {/* Botões ANTES do vídeo no HTML: no celular eles aparecem logo abaixo do
                  texto, e o Tab e o leitor de tela seguem essa mesma ordem. */}
              <div style={{ gridArea: "acoes" }}>
                <Reveal delay={0.18} className="gp-hero-acoes" style={{ display: "flex", gap: 14, flexWrap: "wrap", marginTop: 34 }}>
                  {/* "Conheça os cursos" leva a outra parte da página, então é LINK (o NVDA
                      lê "link, na mesma página") — e move o foco junto com a rolagem. */}
                  <a href="#conteudo" className="gp-btn" onClick={(e) => irParaSecao(e, "conteudo", "conteudo-titulo", "hero_conteudo")}
                    style={{ background: "rgba(255,255,255,.1)", color: COLORS.onBand, boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,.3)" }}>
                    {t.hero.conteudo}
                  </a>
                  <button type="button" className="gp-btn" onClick={() => openWhatsApp("hero_inscrever", t.comum.whatsappMensagem)}
                    style={{ background: COLORS.bloom, color: COLORS.onBloom, cursor: "pointer" }}>
                    {t.hero.participar} <span aria-hidden="true">→</span>
                    <AvisoNovaAba texto={t.comum.novaAbaWhatsApp} />
                  </button>
                </Reveal>

                <div className="gp-hero-galho" style={{ height: 70, marginTop: 36, maxWidth: 520 }}>
                  <Branch blooms={6} />
                </div>
              </div>

              <HeroVideo />
            </div>
          </div>
        </div>

        {/* STATS */}
        <section aria-label={t.stats.rotulo} className="gp-wrap" style={{ marginTop: -34, position: "relative", zIndex: 2 }}>
          <ul role="list" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }} className="gp-stats gp-list-reset">
            {STATS.map((valor, i) => ({ value: valor, label: t.stats.itens[i] })).map((s, i) => (
              <Reveal as="li" key={i} delay={i * 0.06} className="gp-card"
                style={{ padding: "26px 20px", textAlign: "center" }}>
                <div className="gp-display" style={{ fontSize: "clamp(2rem, 6vw, 2.625rem)", fontWeight: 900, color: COLORS.bloomDeep }}>{s.value}</div>
                <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: COLORS.muted, marginTop: 4 }}>
                  {s.label}
                </div>
              </Reveal>
            ))}
          </ul>
          <p style={{ fontSize: 12, color: COLORS.muted, margin: "10px 0 0", textAlign: "right" }}>
            {t.stats.nota}
          </p>
        </section>

        {/* COMO FUNCIONA */}
        <section aria-labelledby="como-funciona-titulo" className="gp-wrap" style={{ paddingTop: 90, paddingBottom: 30 }}>
          <Reveal as="p" className="gp-eyebrow" style={{ color: COLORS.bloomDeep }}>{t.comoFunciona.eyebrow}</Reveal>
          <Reveal as="h2" id="como-funciona-titulo" delay={0.05} className="gp-display" style={{ fontSize: "clamp(1.9rem, 5.2vw, 2.5rem)", fontWeight: 900, margin: "10px 0 36px" }}>
            {t.comoFunciona.titulo}
          </Reveal>
          {/* Lista de definição: o NVDA lê cada par como termo + descrição. */}
          <dl style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 56px", margin: 0 }} className="gp-grid2">
            {t.comoFunciona.itens.map(([k, v], i) => (
              <Reveal key={i} delay={i * 0.05} className="gp-row2"
                style={{ padding: "16px 0", borderTop: `1px solid ${COLORS.border}` }}>
                <dt style={{ fontWeight: 700, color: COLORS.bloomDeep }}>{k}</dt>
                <dd style={{ color: COLORS.textSoft, margin: 0 }}>{v}</dd>
              </Reveal>
            ))}
          </dl>
          <Reveal className="gp-card" delay={0.1}
            style={{ marginTop: 28, padding: "18px 22px", background: COLORS.surfaceAlt, borderColor: "transparent", fontSize: 14.5, color: COLORS.muted }}>
            <strong style={{ color: COLORS.text }}>{t.comoFunciona.importante}</strong> {t.comoFunciona.importanteTexto}
          </Reveal>
        </section>

        {/* CURRÍCULO — assinatura: módulos como ramos */}
        <section id="conteudo" aria-labelledby="conteudo-titulo" style={{ background: COLORS.band, color: COLORS.onBand, marginTop: 70, scrollMarginTop: 24 }}>
          <div className="gp-wrap" style={{ paddingTop: 80, paddingBottom: 80 }}>
            <Reveal as="p" className="gp-eyebrow" style={{ color: COLORS.bloom }}>{t.curriculo.eyebrow}</Reveal>
            {/* tabIndex -1: recebe o foco quando a pessoa usa "Conheça os cursos" no topo. */}
            <Reveal as="h2" id="conteudo-titulo" tabIndex={-1} delay={0.05} className="gp-display" style={{ fontSize: "clamp(1.9rem, 5.4vw, 2.625rem)", fontWeight: 900, margin: "10px 0 8px" }}>
              {formatar(t.curriculo.titulo, {
                destaque: <span className="gp-destaque" style={{ color: COLORS.bloom, fontStyle: "italic" }}>{t.curriculo.tituloDestaque}</span>,
              })}
            </Reveal>
            <p style={{ color: COLORS.onBandCaption, marginBottom: 40, maxWidth: 560 }}>
              {t.curriculo.texto}
            </p>

            {/* Acordeão: no HTML, cada botão de módulo vem seguido do próprio
                conteúdo. É essa a ordem do Tab e do NVDA: Módulo 01 → aulas do 01 →
                Módulo 02 → ... O grid (ver .gp-modlayout no CSS) mantém o visual de
                duas colunas no desktop: botões à esquerda, conteúdo à direita. */}
            <div className="gp-modlayout">
              {MODULES.map((base, i) => {
                const m = { ...base, ...t.modulos[base.slug] };
                const active = i === openModule;
                return (
                  <React.Fragment key={m.slug}>
                    <h3 className="gp-modhead" style={{ margin: 0, gridRow: i + 1 }}>
                      <button type="button" className="gp-modtab"
                        ref={(el) => { abasRef.current[i] = el; }}
                        id={`modulo-botao-${m.slug}`}
                        aria-expanded={active}
                        aria-controls={`modulo-painel-${m.slug}`}
                        onClick={() => selecionarModulo(i)}
                        onKeyDown={(e) => navegarModulos(e, i)}
                        style={{ background: active ? COLORS.bloom : "rgba(255,255,255,.05)", color: active ? COLORS.onBloom : COLORS.onBand }}>
                        <span className="gp-display" style={{ display: "block", fontSize: 13, fontWeight: 600, opacity: active ? 0.9 : 0.85 }}>{m.rotulo}</span>
                        <span className="gp-display" style={{ display: "block", fontSize: 21, fontWeight: 900, lineHeight: 1.1, marginTop: 4 }}>{m.title}</span>
                      </button>
                    </h3>

                    {/* aulas do módulo — só o aberto aparece */}
                    <div className="gp-card gp-modpainel" id={`modulo-painel-${m.slug}`} role="region" tabIndex={0} /* NOSONAR: painel rolável precisa de foco pelo teclado (axe scrollable-region-focusable) */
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
                            ...meetingIds.map((meetingId) => ({ meetingId, concluido: true })),
                            ...citationIds.map((meetingId) => ({ meetingId, concluido: false })),
                          ];
                          return (
                            <li className="gp-lesson" key={j}>
                              <span className="gp-num" aria-hidden="true">{String(j + 1).padStart(2, "0")}</span>
                              <div className="gp-lesson-content">
                                <span className="gp-lesson-title">{l}</span>
                                {evidence.length > 0 && (
                                  <ul className="gp-lesson-records">
                                    {evidence.map(({ meetingId, concluido }) => {
                                      const record = MEETING_RECORDS[meetingId];
                                      const dateEncontro = data(record.encontro);
                                      const datePublicacao = data(record.publicacao);
                                      const prefix = `aula-${m.slug}-${j}-encontro-${record.id}`;
                                      return (
                                        <li className="gp-lesson-record" key={record.id}>
                                          {concluido ? (
                                            <span className="gp-lesson-status">
                                              <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
                                                <path d="m3.5 10.5 4 4 9-9" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                                              </svg>
                                              {t.curriculo.concluido}
                                            </span>
                                          ) : (
                                            <span className="gp-lesson-citation">{t.curriculo.citado}</span>
                                          )}
                                          <span className="gp-lesson-record-meta">
                                            {formatar(t.registro.datas, {
                                              encontro: <time dateTime={record.encontro}>{dateEncontro}</time>,
                                              publicacao: <time dateTime={record.publicacao}>{datePublicacao}</time>,
                                            })}
                                          </span>
                                          <span className="gp-lesson-actions">
                                            <a id={`${prefix}-video`} className="gp-lesson-iconlink"
                                              href={record.videoUrl} target="_blank" rel="noopener noreferrer"
                                              aria-label={formatar(t.registro.video, { data: dateEncontro })}
                                              title={t.registro.videoTitulo}>
                                              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
                                                <path d="M21.6 7.2c-.23-1.7-.94-2.36-2.62-2.5C16.9 4.5 14.6 4.4 12 4.4s-4.9.1-6.98.3c-1.68.14-2.4.8-2.62 2.5C2.2 8.4 2.1 10 2.1 12s.1 3.6.3 4.8c.22 1.7.94 2.36 2.62 2.5 2.08.2 4.38.3 6.98.3s4.9-.1 6.98-.3c1.68-.14 2.4-.8 2.62-2.5.2-1.2.3-2.8.3-4.8s-.1-3.6-.3-4.8zM10 15.5v-7l6 3.5-6 3.5z" />
                                              </svg>
                                            </a>
                                            {record.anotacoesUrl && (
                                              <a id={`${prefix}-anotacoes`} className="gp-lesson-iconlink"
                                                href={record.anotacoesUrl} target="_blank" rel="noopener noreferrer"
                                                aria-label={formatar(t.registro.anotacoesIA, { data: dateEncontro })}
                                                title={t.registro.anotacoesIATitulo}>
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
          <Reveal as="p" className="gp-eyebrow" style={{ color: COLORS.bloomDeep }}>{t.objetivos.eyebrow}</Reveal>
          <Reveal as="h2" id="objetivos-titulo" delay={0.05} className="gp-display" style={{ fontSize: "clamp(1.9rem, 5.2vw, 2.5rem)", fontWeight: 900, margin: "10px 0 40px" }}>
            {t.objetivos.titulo}
          </Reveal>
          <div className="gp-grid3">
            {t.objetivos.itens.map(([titulo, d], i) => (
              <Reveal key={i} delay={(i % 3) * 0.06} className="gp-card" style={{ padding: "24px 22px" }}>
                <div aria-hidden="true" style={{ width: 28, height: 4, borderRadius: 4, background: COLORS.bloom, marginBottom: 14 }} />
                <h3 style={{ fontSize: 18, fontWeight: 700, margin: "0 0 8px" }}>{titulo}</h3>
                <p style={{ fontSize: 14.5, lineHeight: 1.55, color: COLORS.textSoft, margin: 0 }}>{d}</p>
              </Reveal>
            ))}
          </div>
        </section>

        {/* MARCOS */}
        <section aria-labelledby="marcos-titulo" className="gp-wrap" style={{ paddingTop: 70, paddingBottom: 40 }}>
          <Reveal as="p" className="gp-eyebrow" style={{ color: COLORS.bloomDeep }}>{t.marcos.eyebrow}</Reveal>
          <Reveal as="h2" id="marcos-titulo" delay={0.05} className="gp-display" style={{ fontSize: "clamp(1.9rem, 5.2vw, 2.5rem)", fontWeight: 900, margin: "10px 0 40px" }}>
            {t.marcos.titulo}
          </Reveal>
          <p style={{ color: COLORS.textSoft, maxWidth: 760, margin: "-20px 0 28px", fontSize: 14.5, lineHeight: 1.55 }}>
            {t.marcos.intro}
            {" "}
            <a href="https://www.youtube.com/channel/UCST9VOQUtVUC2A2enxcJsQQ" target="_blank" rel="noopener noreferrer"
              style={{ color: COLORS.bloomDeep, fontWeight: 700 }}>
              {t.marcos.canal}
              <AvisoNovaAba />
            </a>.
          </p>
          <div className="gp-grid3">
            {MILESTONES.map((base, i) => {
              const textos = t.marcos.periodos[i];
              const m = { period: textos.period, items: base.items.map((it, j) => ({ ...it, ...textos.items[j] })) };
              return (
              <Reveal key={i} delay={i * 0.08} className="gp-card" style={{ padding: "26px 24px" }}>
                <h3 className="gp-display" style={{ fontSize: 20, fontWeight: 900, color: COLORS.bloomDeep, margin: "0 0 16px" }}>
                  {m.period}
                </h3>
                <ul role="list" className="gp-list-reset">
                  {m.items.map((it, j) => {
                    const state = CHECKLIST_STATUS[it.status];
                    return (
                      <li key={j} style={{ display: "flex", gap: 10, padding: "8px 0", fontSize: 14.5, lineHeight: 1.5, color: COLORS.textSoft }}>
                        {/* Caixa da altura da 1ª linha: o ícone fica centrado nela,
                            seja qual for o tamanho do texto ao lado. */}
                        <span aria-hidden="true" data-estado={it.status} style={{ color: state.color, flexShrink: 0, width: 18, height: "1.5em",
                          display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                          <svg viewBox="0 0 20 20" width="18" height="18">{state.icone}</svg>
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
                              {it.challengeLinkText}<AvisoNovaAba />
                            </a>
                          )}
                          {it.link && (
                            <>
                              {" "}
                              <a href={it.link} target="_blank" rel="noopener noreferrer"
                                style={{ color: COLORS.bloomDeep, fontWeight: 700 }}>
                                {it.linkText}<AvisoNovaAba />
                              </a>.
                            </>
                          )}
                          <span className="gp-sr-only"> ({t.marcos.status[it.status]})</span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </Reveal>
              );
            })}
          </div>
          <Reveal as="article" className="gp-card" style={{ marginTop: 24, padding: "26px 24px" }}>
            <h3 id="case-comunidade-titulo" className="gp-display"
              style={{ fontSize: 20, fontWeight: 900, color: COLORS.bloomDeep, margin: "0 0 12px" }}>
              {t.marcos.comunidade.titulo}
            </h3>
            <p style={{ color: COLORS.textSoft, fontSize: 15, lineHeight: 1.55, maxWidth: 850, margin: "0 0 16px" }}>
              {t.marcos.comunidade.p1}
            </p>
            <p style={{ color: COLORS.textSoft, fontSize: 14.5, lineHeight: 1.55, maxWidth: 850, margin: "0 0 16px" }}>
              {t.marcos.comunidade.p2}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 18 }}>
              <a href="https://comunidade-qa-guardioes.firebaseapp.com/" target="_blank" rel="noopener noreferrer"
                style={{ color: COLORS.bloomDeep, fontWeight: 700, display: "inline-flex", alignItems: "center", minHeight: 24 }}>
                {t.marcos.comunidade.site}
                <AvisoNovaAba />
              </a>
              <a href="https://comunidade-qa-guardioes.firebaseapp.com/playground" target="_blank" rel="noopener noreferrer"
                style={{ color: COLORS.bloomDeep, fontWeight: 700, display: "inline-flex", alignItems: "center", minHeight: 24 }}>
                {t.marcos.comunidade.playground}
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
              {t.cta.titulo}
            </h2>
            <p style={{ maxWidth: 520, margin: "14px auto 28px", fontSize: 17, fontWeight: 500, position: "relative" }}>
              {t.cta.texto}
            </p>
            <button type="button" className="gp-btn" onClick={() => openWhatsApp("cta_inscrever", t.comum.whatsappMensagem)}
              style={{ background: COLORS.onBloom, color: COLORS.bloom, position: "relative", cursor: "pointer" }}>
              {t.cta.botao} <span aria-hidden="true">→</span>
              <AvisoNovaAba texto={t.comum.novaAbaWhatsApp} />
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
        {t.rodape.creditos}<br />
        {t.rodape.lema}
      </footer>
    </div>
  );
}

// O provedor de idioma envolve a página inteira: todo componente lê os textos
// com useIdioma().
export default function GarapuvuLandingComIdiomas() {
  return (
    <IdiomaProvider>
      <GarapuvuLanding />
    </IdiomaProvider>
  );
}
