// @vitest-environment jsdom
// Testes de unidade da landing (GarapuvuLanding.jsx) com Testing Library.
//
// A suíte de acessibilidade (acessibilidade-garapuvu/, Playwright) testa a
// página publicada de ponta a ponta. Aqui o foco é o comportamento de cada parte
// em isolamento e rápido: tema, seletor de idioma, acordeão dos módulos,
// encontros gravados, botões do WhatsApp e o rastreamento de eventos.
//
//   npm test

import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { track, contagem } = vi.hoisted(() => ({ track: vi.fn(), contagem: { valor: 1234 } }));
vi.mock("./firebase.js", () => ({ track }));
vi.mock("./useVisitorCount.js", () => ({ default: () => contagem.valor }));

import GarapuvuLanding from "./GarapuvuLanding.jsx";
import { ENCONTROS, MODULES } from "./dados.js";

// ── Ambiente: o jsdom não tem matchMedia, IntersectionObserver nem scrollIntoView ──
let menosMovimento = true;
let observadores = [];

class ObservadorFalso {
  constructor(callback) {
    this.callback = callback;
    this.desconectado = false;
    observadores.push(this);
  }
  observe() {}
  disconnect() { this.desconectado = true; }
  disparar(isIntersecting) { act(() => this.callback([{ isIntersecting }])); }
}

beforeEach(() => {
  menosMovimento = true;
  observadores = [];
  window.localStorage.clear();
  // Idioma já escolhido: sem isso o provedor pediria a localização na 1ª visita.
  window.localStorage.setItem("gp_lang", "pt");
  window.matchMedia = vi.fn((query) => ({
    matches: query.includes("reduce") ? menosMovimento : false,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  window.IntersectionObserver = ObservadorFalso;
  Element.prototype.scrollIntoView = vi.fn();
  window.open = vi.fn();
  contagem.valor = 1234;
  track.mockClear();
  document.head.innerHTML = '<meta name="theme-color" content=""><meta name="description" content="">';
  delete document.documentElement.dataset.theme;
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const abrir = () => {
  const usuario = userEvent.setup();
  render(<GarapuvuLanding />);
  return usuario;
};

describe("página", () => {
  it("renderiza as seções principais em português", () => {
    abrir();
    expect(document.documentElement.lang).toBe("pt-BR");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("apoio e prática");
    expect(document.getElementById("encontros")).toBeInTheDocument();
    expect(document.getElementById("cases-praticos")).toBeInTheDocument();
  });

  it("mostra o total de visitantes formatado no idioma", () => {
    abrir();
    expect(screen.getByText("1.234")).toBeInTheDocument();
  });

  it("esconde o contador enquanto o total não chegou", () => {
    contagem.valor = null;
    abrir();
    expect(screen.queryByText("1.234")).not.toBeInTheDocument();
  });

  it("registra os cliques nas redes sociais", async () => {
    const usuario = abrir();
    const instagram = screen.getAllByRole("link", { name: /Instagram do Projeto Garapuvu/ })[0];
    instagram.addEventListener("click", (e) => e.preventDefault());
    await usuario.click(instagram);
    expect(track).toHaveBeenCalledWith("social_instagram");
  });

  it("realça o ícone da rede social ao passar o mouse e volta ao sair", () => {
    abrir();
    const instagram = screen.getAllByRole("link", { name: /Instagram do Projeto Garapuvu/ })[0];
    const original = instagram.style.background;
    fireEvent.mouseEnter(instagram);
    expect(instagram.style.background).not.toBe(original);
    expect(instagram.style.transform).toBe("translateY(-2px)");
    fireEvent.mouseLeave(instagram);
    expect(instagram.style.background).toBe(original);
    expect(instagram.style.transform).toBe("none");
  });

  it("registra só o primeiro clique no vídeo de apresentação", () => {
    abrir();
    const video = screen.getByTitle("Vídeo de apresentação do Projeto Social Garapuvu");
    fireEvent.click(video);
    fireEvent.click(video);
    expect(track.mock.calls.filter(([e]) => e === "hero_video")).toHaveLength(1);
  });
});

describe("animação de entrada (Reveal)", () => {
  it("com menos movimento, mostra tudo de imediato", () => {
    abrir();
    expect(observadores).toHaveLength(0);
    expect(screen.getByText("Encontros gravados", { selector: "p" })).toHaveStyle({ opacity: "1" });
  });

  it("sem a preferência, revela quando o elemento entra na tela", () => {
    menosMovimento = false;
    abrir();
    const eyebrow = screen.getByText("Encontros gravados", { selector: "p" });
    expect(eyebrow).toHaveStyle({ opacity: "0" });
    observadores.forEach((o) => o.disparar(false));
    expect(eyebrow).toHaveStyle({ opacity: "0" });
    observadores.forEach((o) => o.disparar(true));
    expect(eyebrow).toHaveStyle({ opacity: "1" });
    expect(observadores.every((o) => o.desconectado)).toBe(true);
  });

  it("revela na hora quando o foco do teclado chega antes", () => {
    menosMovimento = false;
    abrir();
    const video = screen.getByTitle("Vídeo de apresentação do Projeto Social Garapuvu").parentElement;
    expect(video).toHaveStyle({ opacity: "0" });
    fireEvent.focus(video);
    expect(video).toHaveStyle({ opacity: "1" });
  });
});

describe("tema", () => {
  it("começa no escuro e alterna para o claro, salvando e anunciando", async () => {
    const usuario = abrir();
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(document.querySelector('meta[name="theme-color"]').getAttribute("content")).toBe("#0A1728");

    await usuario.click(screen.getByRole("button", { name: "Mudar para o tema claro (dia)" }));

    expect(document.documentElement.dataset.theme).toBe("light");
    expect(document.querySelector('meta[name="theme-color"]').getAttribute("content")).toBe("#0E1F38");
    expect(window.localStorage.getItem("gp_theme")).toBe("light");
    expect(screen.getByText("Tema claro ativado")).toBeInTheDocument();
    expect(track).toHaveBeenCalledWith("tema_light");

    await usuario.click(screen.getByRole("button", { name: "Mudar para o tema escuro (noturno)" }));
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(screen.getByText("Tema escuro ativado")).toBeInTheDocument();
  });

  it("respeita o tema salvo na visita anterior", () => {
    window.localStorage.setItem("gp_theme", "light");
    abrir();
    expect(document.documentElement.dataset.theme).toBe("light");
  });

  it("ignora um valor salvo inválido", () => {
    window.localStorage.setItem("gp_theme", "roxo");
    abrir();
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("funciona mesmo com o armazenamento bloqueado", async () => {
    // Bloqueia só a chave do tema: o idioma salvo continua valendo.
    const { getItem, setItem } = Storage.prototype;
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(function (chave) {
      if (chave === "gp_theme") throw new Error("bloqueado");
      return getItem.call(this, chave);
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(function (chave, valor) {
      if (chave === "gp_theme") throw new Error("bloqueado");
      return setItem.call(this, chave, valor);
    });
    const usuario = abrir();
    expect(document.documentElement.dataset.theme).toBe("dark");
    await usuario.click(screen.getByRole("button", { name: "Mudar para o tema claro (dia)" }));
    expect(document.documentElement.dataset.theme).toBe("light");
  });

  it("destaca o botão ao passar o mouse", () => {
    abrir();
    const botao = screen.getByRole("button", { name: "Mudar para o tema claro (dia)" });
    fireEvent.mouseEnter(botao);
    const realce = botao.style.background;
    fireEvent.mouseLeave(botao);
    expect(botao.style.background).not.toBe(realce);
  });
});

describe("seletor de idioma", () => {
  // Pela classe: o nome acessível muda junto com o idioma ("Idioma: …", "Language: …").
  const botaoIdioma = () => document.querySelector(".gp-idioma-botao");
  const opcoes = () => Array.from(document.querySelectorAll("[data-opcao-idioma]"));

  it("abre com o foco no idioma atual e troca para inglês", async () => {
    const usuario = abrir();
    expect(botaoIdioma()).toHaveAccessibleName("Idioma: Português. Trocar idioma");
    expect(botaoIdioma()).toHaveAttribute("aria-expanded", "false");

    await usuario.click(botaoIdioma());

    expect(botaoIdioma()).toHaveAttribute("aria-expanded", "true");
    expect(document.activeElement).toHaveAttribute("data-opcao-idioma", "pt");

    await usuario.click(screen.getByRole("button", { name: /English/ }));

    expect(document.documentElement.lang).toBe("en-US");
    expect(window.localStorage.getItem("gp_lang")).toBe("en");
    expect(track).toHaveBeenCalledWith("idioma_en");
    expect(botaoIdioma()).toHaveAttribute("aria-expanded", "false");
    expect(document.activeElement).toBe(botaoIdioma());
  });

  it("anda pelas opções com as setas, Home e End e fecha com Esc", async () => {
    const usuario = abrir();
    await usuario.click(botaoIdioma());
    const lista = opcoes();

    await usuario.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(lista[1]);
    await usuario.keyboard("{ArrowUp}{ArrowUp}");
    expect(document.activeElement).toBe(lista.at(-1));
    await usuario.keyboard("{Home}");
    expect(document.activeElement).toBe(lista[0]);
    await usuario.keyboard("{End}");
    expect(document.activeElement).toBe(lista.at(-1));
    await usuario.keyboard("a");
    expect(document.activeElement).toBe(lista.at(-1));

    await usuario.keyboard("{Escape}");
    expect(botaoIdioma()).toHaveAttribute("aria-expanded", "false");
    expect(document.activeElement).toBe(botaoIdioma());
  });

  it("fecha ao clicar fora, mas não ao clicar dentro", async () => {
    abrir();
    fireEvent.click(botaoIdioma());
    fireEvent.pointerDown(document.getElementById("menu-idiomas"));
    expect(botaoIdioma()).toHaveAttribute("aria-expanded", "true");
    fireEvent.pointerDown(document.body);
    expect(botaoIdioma()).toHaveAttribute("aria-expanded", "false");
  });

  it("posiciona o menu dentro da tela e recalcula ao redimensionar", () => {
    abrir();
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({ left: 20, right: 60 });
    Object.defineProperty(document.documentElement, "clientWidth", { configurable: true, value: 320 });
    fireEvent.click(botaoIdioma());
    const menu = document.getElementById("menu-idiomas");
    // Menu de 250px ancorado à direita do botão (x=60) sairia pela esquerda:
    // vai para a folga mínima de 14px, ou seja, 14 - 20 = -6 em relação à raiz.
    expect(menu.style.left).toBe("-6px");
    expect(menu.style.width).toBe("250px");

    Object.defineProperty(document.documentElement, "clientWidth", { configurable: true, value: 200 });
    act(() => { window.dispatchEvent(new Event("resize")); });
    expect(menu.style.width).toBe("172px");
  });

  it("um resize atrasado depois de a página sair não tenta medir o menu", () => {
    const ouvintes = vi.spyOn(window, "addEventListener");
    const { unmount } = render(<GarapuvuLanding />);
    fireEvent.click(botaoIdioma());
    const medir = ouvintes.mock.calls.find(([evento]) => evento === "resize")[1];
    const caixa = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect");
    unmount();
    expect(() => medir()).not.toThrow();
    expect(caixa).not.toHaveBeenCalled();
  });

  it("detecta o idioma pela localização", async () => {
    vi.stubGlobal("navigator", {
      ...navigator,
      geolocation: { getCurrentPosition: (ok) => ok({ coords: { latitude: 40.4, longitude: -3.7 } }) },
    });
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, json: async () => ({ countryCode: "ES" }) })));
    const usuario = abrir();
    await usuario.click(botaoIdioma());
    await usuario.click(screen.getByRole("button", { name: "Detectar pela minha localização" }));
    expect(track).toHaveBeenCalledWith("idioma_localizacao");
    await screen.findByText("Idioma cambiado a español");
    expect(document.documentElement.lang).toBe("es");
    vi.unstubAllGlobals();
  });
});

describe("módulos (acordeão)", () => {
  const botaoModulo = (i) => document.getElementById(`modulo-botao-${MODULES[i].slug}`);
  const painel = (i) => document.getElementById(`modulo-painel-${MODULES[i].slug}`);

  it("abre o primeiro módulo e troca ao clicar em outro", async () => {
    const usuario = abrir();
    expect(painel(0)).toBeVisible();
    expect(painel(1)).not.toBeVisible();

    await usuario.click(botaoModulo(1));

    expect(botaoModulo(1)).toHaveAttribute("aria-expanded", "true");
    expect(painel(1)).toBeVisible();
    expect(painel(0)).not.toBeVisible();
    expect(track).toHaveBeenCalledWith("modulo_" + MODULES[1].slug);
  });

  it("as setas, Home e End pulam entre os botões dos módulos", () => {
    abrir();
    const ultimo = MODULES.length - 1;
    fireEvent.keyDown(botaoModulo(0), { key: "ArrowDown" });
    expect(document.activeElement).toBe(botaoModulo(1));
    fireEvent.keyDown(botaoModulo(0), { key: "ArrowUp" });
    expect(document.activeElement).toBe(botaoModulo(ultimo));
    fireEvent.keyDown(botaoModulo(ultimo), { key: "Home" });
    expect(document.activeElement).toBe(botaoModulo(0));
    fireEvent.keyDown(botaoModulo(0), { key: "End" });
    expect(document.activeElement).toBe(botaoModulo(ultimo));
    fireEvent.keyDown(botaoModulo(ultimo), { key: "Tab" });
    expect(document.activeElement).toBe(botaoModulo(ultimo));
  });
});

describe("encontros gravados", () => {
  const secao = () => within(document.getElementById("encontros"));
  const player = () => document.querySelector("#encontros iframe");
  const itens = () => secao().getAllByRole("button");

  it("começa no 1º encontro, parado, e troca com autoplay ao escolher outro", async () => {
    const usuario = abrir();
    expect(player().src).toContain(ENCONTROS[0].id);
    expect(player().src).not.toContain("autoplay=1");
    expect(itens()[0]).toHaveAttribute("aria-current", "true");

    await usuario.click(itens()[1]);

    expect(player().src).toContain(ENCONTROS[1].id);
    expect(player().src).toContain("autoplay=1");
    expect(itens()[1]).toHaveAttribute("aria-current", "true");
    expect(document.activeElement).toHaveAttribute("role", "group");
    expect(track).toHaveBeenCalledWith("encontro_" + ENCONTROS[1].numero);
  });

  it("escolher o encontro que já está tocando só devolve o foco ao player", async () => {
    const usuario = abrir();
    await usuario.click(itens()[0]);
    expect(document.activeElement).toHaveAttribute("role", "group");
    expect(track).not.toHaveBeenCalledWith("encontro_" + ENCONTROS[0].numero);
  });

  it("no celular, rola até o player depois da escolha", async () => {
    const largura = window.innerWidth;
    window.innerWidth = 400;
    const usuario = abrir();
    await usuario.click(itens()[1]);
    expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith({ behavior: "auto", block: "center" });
    window.innerWidth = largura;
  });

  it("o atalho 'Pular o vídeo' leva o foco ao resumo do encontro", async () => {
    const usuario = abrir();
    await usuario.click(secao().getByRole("link", { name: "Pular o vídeo" }));
    expect(document.activeElement).toHaveAttribute("id", "encontro-resumo-titulo");
  });

  it("registra a abertura no YouTube e na playlist", async () => {
    const usuario = abrir();
    for (const nome of [/Abrir no YouTube/, /playlist/i]) {
      const link = secao().getAllByRole("link", { name: nome })[0];
      link.addEventListener("click", (e) => e.preventDefault());
      await usuario.click(link);
    }
    expect(track).toHaveBeenCalledWith("encontro_youtube");
    expect(track).toHaveBeenCalledWith("playlist_youtube");
  });
});

describe("chamadas para ação", () => {
  it("os botões de inscrição abrem o WhatsApp com a mensagem no idioma", async () => {
    const usuario = abrir();
    const botoes = screen.getAllByRole("button", { name: /Quero participar/ });
    expect(botoes.length).toBeGreaterThanOrEqual(1);
    for (const botao of botoes) await usuario.click(botao);
    expect(window.open).toHaveBeenCalledWith(
      expect.stringMatching(/^https:\/\/wa\.me\/5548999886724\?text=Ol%C3%A1!/),
      "_blank",
      "noopener,noreferrer",
    );
    expect(track).toHaveBeenCalledWith("hero_inscrever");
  });

  it("o botão do fim da página também abre o WhatsApp e registra o clique", async () => {
    const usuario = abrir();
    await usuario.click(screen.getByRole("button", { name: /Saiba mais e participe/ }));
    expect(window.open).toHaveBeenCalledWith(
      expect.stringMatching(/^https:\/\/wa\.me\/5548999886724\?text=Ol%C3%A1!/),
      "_blank",
      "noopener,noreferrer",
    );
    expect(track).toHaveBeenCalledWith("cta_inscrever");
  });

  it("'Conheça os cursos' rola até a seção e põe o foco no título", async () => {
    menosMovimento = false;
    const usuario = abrir();
    await usuario.click(screen.getByRole("link", { name: "Conheça os cursos" }));
    expect(Element.prototype.scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth", block: "start" });
    expect(document.activeElement).toHaveAttribute("id", "conteudo-titulo");
    expect(track).toHaveBeenCalledWith("hero_conteudo");
  });
});
