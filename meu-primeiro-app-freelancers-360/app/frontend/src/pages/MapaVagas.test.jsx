// Testes de INTERFACE (React Testing Library) — Vagas no Brasil (mini globo).
// Verificam o que a pessoa vê e faz: filtros de área e status (% abertas/fechadas),
// estados, cidades, zoom com níveis de detalhe, paginação, interesse e as vagas
// publicadas na plataforma. A matemática do globo é testada em globo.test.js.
// Os números esperados saem dos próprios dados fictícios — se o gerador mudar,
// os testes acompanham.
// No jsdom não há matchMedia → o componente trata como "menos movimento": sem
// giro automático e sem animação (o globo pula direto para o destino).
// TAG: @interface  → rodar: vitest -t "@interface"
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render as renderRTL, screen, within, fireEvent, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MapaVagas, { ZOOM_CIDADE, ZOOM_MAX } from "./MapaVagas.jsx";
import { VAGAS_FAKE } from "../vagas/vagasFake.js";
import { CIDADES, CIDADE_POR_ID } from "../vagas/brasil.js";
import { numeroBR, resumoStatus } from "../vagas/globo.js";
import { api } from "../api.js";

// Mock só na BORDA (rede): a API de candidatura. A busca de projetos entra por prop.
vi.mock("../api.js", () => ({ api: { listarContratos: vi.fn(), candidatar: vi.fn() } }));

// Sem projetos publicados por padrão: os testes abaixo veem só as vagas fictícias.
// A promessa nunca termina de propósito — assim nenhuma atualização de estado
// chega DEPOIS do teste síncrono acabar (aviso de act(...) do React).
const semProjetos = () => new Promise(() => {});
const render = (ui) => renderRTL(ui.props.carregarProjetos ? ui : { ...ui, props: { carregarProjetos: semProjetos, ...ui.props } });

const cards = () => screen.queryAllByTestId("vaga-card");
const contagem = () => screen.getByTestId("contagem-vagas");
const zoomHud = () => screen.getByTestId("hud-zoom");
const zoomTexto = (z) => `ZOOM ${z.toFixed(1)}×`;
const total = VAGAS_FAKE.length;
const contar = (fn) => VAGAS_FAKE.filter(fn).length;
const naUf = (uf) => (v) => CIDADE_POR_ID[v.cidade]?.uf === uf;

beforeEach(() => {
  window.history.replaceState(null, "", "/");
  localStorage.clear();
  vi.clearAllMocks();
});

describe("@interface MapaVagas (estrutura)", () => {
  it("mostra título, aviso de dados fictícios, o globo e os 27 estados desenhados", () => {
    const { container } = render(<MapaVagas />);
    expect(screen.getByRole("heading", { level: 1, name: "Vagas no Brasil" })).toBeInTheDocument();
    expect(screen.getByTestId("aviso-dados-ficticios")).toHaveTextContent(/fictícios/i);
    expect(screen.getByRole("img", { name: /globo do brasil com 27 estados/i })).toBeInTheDocument();
    expect(screen.getByTestId("globo-brasil").getAttribute("d")).toMatch(/^M.*Z$/);
    expect(container.querySelectorAll("[data-testid^='mapa-estado-']")).toHaveLength(27);
  });

  it("começa com todas as vagas, um ponto por cidade e a lista paginada", () => {
    render(<MapaVagas />);
    expect(contagem()).toHaveTextContent(`${numeroBR(total)} vagas · todas as áreas · abertas e fechadas`);
    expect(screen.getAllByTestId(/^pino-/)).toHaveLength(CIDADES.length);
    expect(cards()).toHaveLength(30);
    expect(screen.getByTestId("mostrar-mais")).toBeInTheDocument();
  });

  it("de longe, só as maiores cidades ganham balão (no máximo 4)", () => {
    render(<MapaVagas />);
    const baloes = screen.getAllByTestId(/^balao-/);
    expect(baloes.length).toBeGreaterThan(0);
    expect(baloes.length).toBeLessThanOrEqual(4);
    expect(screen.getByTestId("balao-sao-paulo")).toHaveTextContent(/SÃO PAULO · SP/);
    expect(screen.getByTestId("balao-sao-paulo")).toHaveTextContent(/% abertas/);
  });

  it("pontos/balões são atalho de mouse; estados e cidades têm botões acessíveis", () => {
    render(<MapaVagas />);
    expect(screen.getByTestId("pino-sao-paulo")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("button", { name: /^São Paulo: .* vagas, \d+% abertas$/ })).toBeInTheDocument();
    expect(screen.getByTestId("cidade-sao-paulo")).toBeInTheDocument();
  });

  it("sem matchMedia (menos movimento) o giro automático começa desligado", () => {
    render(<MapaVagas />);
    const giro = screen.getByTestId("giro-automatico");
    expect(giro).toHaveAttribute("aria-pressed", "false");
    expect(giro).toHaveAccessibleName("Ligar giro automático");
  });

  it("'Mostrar mais' traz mais 30 vagas", async () => {
    render(<MapaVagas />);
    await userEvent.click(screen.getByTestId("mostrar-mais"));
    expect(cards()).toHaveLength(60);
  });
});

describe("@interface MapaVagas (abertas x fechadas)", () => {
  it("mostra o % de abertas e fechadas do Brasil inteiro", () => {
    render(<MapaVagas />);
    const r = resumoStatus(VAGAS_FAKE);
    expect(screen.getByTestId("resumo-status")).toHaveTextContent(`${r.pctAbertas}% abertas · ${r.pctFechadas}% fechadas`);
    expect(r.pctAbertas + r.pctFechadas).toBe(100);
  });

  it("filtrar Fechadas lista só vagas encerradas (sem botão de ação)", async () => {
    render(<MapaVagas />);
    const fechadas = screen.getByTestId("filtro-status-fechada");
    await userEvent.click(fechadas);
    expect(fechadas).toHaveAttribute("aria-pressed", "true");
    expect(contagem()).toHaveTextContent(`${numeroBR(contar((v) => v.status === "fechada"))} vagas · todas as áreas · só fechadas`);
    for (const card of cards()) {
      expect(within(card).getByTestId("status-vaga")).toHaveTextContent("Fechada");
      expect(within(card).getByText("Vaga encerrada")).toBeInTheDocument();
    }
  });

  it("o % não muda com o filtro de status (senão daria sempre 100%)", async () => {
    render(<MapaVagas />);
    const antes = screen.getByTestId("resumo-status").textContent;
    await userEvent.click(screen.getByTestId("filtro-status-aberta"));
    expect(screen.getByTestId("resumo-status").textContent).toBe(antes);
    cards().forEach((c) => expect(within(c).getByTestId("status-vaga")).toHaveTextContent("Aberta"));
  });

  it("o % acompanha o estado escolhido", async () => {
    render(<MapaVagas />);
    await userEvent.click(screen.getByTestId("estado-BA"));
    const r = resumoStatus(VAGAS_FAKE.filter(naUf("BA")));
    expect(screen.getByTestId("resumo-status")).toHaveTextContent(`${r.pctAbertas}% abertas`);
  });
});

describe("@interface MapaVagas (filtro por área)", () => {
  it("oferece só as cinco áreas atendidas, além de 'Todas'", () => {
    render(<MapaVagas />);
    const grupo = screen.getByRole("group", { name: "Filtrar por área" });
    const nomes = within(grupo).getAllByRole("button").map((b) => b.textContent.replace(/[^A-Za-zÀ-ú ]/g, "").trim());
    expect(nomes).toEqual(["Todas", "Tecnologia", "Marketing", "Vendas", "Eventos", "Publicidade"]);
  });

  it("filtrar por Eventos mostra só vagas de eventos e marca o botão", async () => {
    render(<MapaVagas />);
    const eventos = screen.getByTestId("filtro-area-eventos");
    await userEvent.click(eventos);
    expect(eventos).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTestId("filtro-area-todas")).toHaveAttribute("aria-pressed", "false");
    expect(contagem()).toHaveTextContent(`${numeroBR(contar((v) => v.area === "eventos"))} vagas · Eventos`);
    cards().forEach((c) => expect(c).toHaveTextContent("Eventos"));
  });

  it("o filtro vai para a URL (?area=) e volta ao escolher Todas", async () => {
    render(<MapaVagas />);
    await userEvent.click(screen.getByTestId("filtro-area-vendas"));
    expect(window.location.search).toBe("?area=vendas");
    await userEvent.click(screen.getByTestId("filtro-area-todas"));
    expect(window.location.search).toBe("");
  });

  it("abre já filtrado quando a URL traz ?area= (e ignora área desconhecida)", () => {
    window.history.replaceState(null, "", "/?area=publicidade");
    const { unmount } = render(<MapaVagas />);
    expect(screen.getByTestId("filtro-area-publicidade")).toHaveAttribute("aria-pressed", "true");
    unmount();
    window.history.replaceState(null, "", "/?area=juridico");
    render(<MapaVagas />);
    expect(screen.getByTestId("filtro-area-todas")).toHaveAttribute("aria-pressed", "true");
  });

  it("cidades sem vagas da área somem do globo", async () => {
    const semEventos = CIDADES.find((c) => !VAGAS_FAKE.some((v) => v.cidade === c.id && v.area === "eventos"));
    render(<MapaVagas />);
    expect(screen.getByTestId(`pino-${semEventos.id}`)).toBeInTheDocument();
    await userEvent.click(screen.getByTestId("filtro-area-eventos"));
    expect(screen.queryByTestId(`pino-${semEventos.id}`)).not.toBeInTheDocument();
  });
});

describe("@interface MapaVagas (estado)", () => {
  it("escolher um estado filtra a lista, dá zoom e lista as cidades dele", async () => {
    render(<MapaVagas />);
    const pe = screen.getByTestId("estado-PE");
    await userEvent.click(pe);
    expect(pe).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("heading", { level: 2, name: "Pernambuco" })).toBeInTheDocument();
    expect(contagem()).toHaveTextContent(`${numeroBR(contar(naUf("PE")))} vagas`);
    expect(screen.getByRole("heading", { level: 3, name: "Cidades em Pernambuco" })).toBeInTheDocument();
    expect(screen.getByTestId("cidade-recife")).toBeInTheDocument();
    expect(zoomHud()).not.toHaveTextContent(zoomTexto(1));
  });

  it("clicar no estado de novo volta para o Brasil inteiro", async () => {
    render(<MapaVagas />);
    await userEvent.click(screen.getByTestId("estado-RS"));
    await userEvent.click(screen.getByTestId("estado-RS"));
    expect(screen.getByTestId("estado-RS")).toHaveAttribute("aria-pressed", "false");
    expect(zoomHud()).toHaveTextContent(zoomTexto(1));
  });

  it("clicar no desenho do estado faz o mesmo que o botão", () => {
    render(<MapaVagas />);
    fireEvent.click(screen.getByTestId("mapa-estado-SC"));
    expect(screen.getByTestId("estado-SC")).toHaveAttribute("aria-pressed", "true");
  });
});

describe("@interface MapaVagas (cidade)", () => {
  it("escolher uma cidade filtra as vagas, marca o estado e voa com zoom", async () => {
    render(<MapaVagas />);
    const sp = screen.getByTestId("cidade-sao-paulo");
    await userEvent.click(sp);
    expect(screen.getByTestId("cidade-sao-paulo")).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTestId("estado-SP")).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("heading", { level: 2, name: "São Paulo · SP" })).toBeInTheDocument();
    expect(contagem()).toHaveTextContent(`${numeroBR(contar((v) => v.cidade === "sao-paulo"))} vagas`);
    expect(zoomHud()).toHaveTextContent(zoomTexto(ZOOM_CIDADE));
  });

  it("clicar no ponto faz o mesmo que o botão da cidade", () => {
    render(<MapaVagas />);
    fireEvent.click(screen.getByTestId("pino-manaus"));
    expect(screen.getByTestId("cidade-manaus")).toHaveAttribute("aria-pressed", "true");
  });

  it("de perto aparecem as siglas dos estados e os nomes das cidades", async () => {
    const { container } = render(<MapaVagas />);
    expect(container.querySelectorAll(".globo-uf")).toHaveLength(0);
    expect(container.querySelectorAll(".globo-cidade")).toHaveLength(0);
    await userEvent.click(screen.getByTestId("cidade-sao-paulo"));
    expect(container.querySelectorAll(".globo-uf").length).toBeGreaterThan(0);
    expect(container.querySelectorAll(".globo-cidade").length).toBeGreaterThan(0);
    expect(screen.getAllByTestId(/^balao-/).length).toBeGreaterThan(4);
  });

  it("'Ver o Brasil inteiro' limpa estado e cidade e volta o zoom", async () => {
    render(<MapaVagas />);
    await userEvent.click(screen.getByTestId("estado-BA"));
    await userEvent.click(screen.getByTestId("cidade-salvador"));
    await userEvent.click(screen.getByTestId("limpar-cidade"));
    expect(contagem()).toHaveTextContent(`${numeroBR(total)} vagas`);
    expect(zoomHud()).toHaveTextContent(zoomTexto(1));
    expect(screen.queryByTestId("limpar-cidade")).not.toBeInTheDocument();
  });

  it("cidade + área sem vaga mostra a mensagem de vazio", async () => {
    const alvo = CIDADES.find((c) => !VAGAS_FAKE.some((v) => v.cidade === c.id && v.area === "publicidade"));
    render(<MapaVagas />);
    fireEvent.click(screen.getByTestId(`pino-${alvo.id}`));
    await userEvent.click(screen.getByTestId("filtro-area-publicidade"));
    expect(screen.getByTestId("vagas-vazio")).toHaveTextContent(`Nenhuma vaga de Publicidade em ${alvo.nome}`);
  });
});

describe("@interface MapaVagas (zoom)", () => {
  it("+ aproxima e − afasta; o − começa desligado no zoom mínimo", async () => {
    render(<MapaVagas />);
    const mais = screen.getByRole("button", { name: /aproximar/i });
    const menos = screen.getByRole("button", { name: /afastar/i });
    expect(menos).toBeDisabled();
    await userEvent.click(mais);
    expect(zoomHud()).toHaveTextContent(zoomTexto(1.6));
    expect(menos).toBeEnabled();
    await userEvent.click(menos);
    expect(zoomHud()).toHaveTextContent(zoomTexto(1));
  });

  it("o zoom para no máximo e desliga o +", async () => {
    render(<MapaVagas />);
    const mais = screen.getByTestId("zoom-mais");
    for (let i = 0; i < 12; i += 1) if (!mais.disabled) await userEvent.click(mais);
    expect(zoomHud()).toHaveTextContent(zoomTexto(ZOOM_MAX));
    expect(mais).toBeDisabled();
  });

  it("roda do mouse dá zoom in e zoom out", () => {
    render(<MapaVagas />);
    const globo = screen.getByTestId("globo");
    fireEvent.wheel(globo, { deltaY: -100 });
    expect(zoomHud()).toHaveTextContent(zoomTexto(1.2));
    fireEvent.wheel(globo, { deltaY: 100 });
    expect(zoomHud()).toHaveTextContent(zoomTexto(1));
  });

  it("duplo clique aproxima 2×", () => {
    render(<MapaVagas />);
    fireEvent.doubleClick(screen.getByTestId("globo"));
    expect(zoomHud()).toHaveTextContent(zoomTexto(2));
  });

  it("teclado: + e − dão zoom e as setas giram o globo", async () => {
    render(<MapaVagas />);
    screen.getByTestId("globo-palco").focus();
    await userEvent.keyboard("+");
    expect(zoomHud()).toHaveTextContent("ZOOM 1.3×");
    await userEvent.keyboard("-");
    expect(zoomHud()).toHaveTextContent(zoomTexto(1));
    const antes = screen.getByTestId("globo-brasil").getAttribute("d");
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByTestId("globo-brasil").getAttribute("d")).not.toBe(antes);
  });

  it("Centralizar volta ao Brasil inteiro", async () => {
    render(<MapaVagas />);
    await userEvent.click(screen.getByTestId("estado-CE"));
    await userEvent.click(screen.getByTestId("cidade-fortaleza"));
    await userEvent.click(screen.getByRole("button", { name: "Centralizar no Brasil" }));
    expect(zoomHud()).toHaveTextContent(zoomTexto(1));
    expect(screen.getByTestId("estado-CE")).toHaveAttribute("aria-pressed", "false");
  });
});

describe("@interface MapaVagas (interesse)", () => {
  it("'Tenho interesse' alterna e anuncia o estado (aria-pressed)", async () => {
    render(<MapaVagas />);
    const botao = within(cards()[0]).getByRole("button", { name: "Tenho interesse" });
    await userEvent.click(botao);
    expect(botao).toHaveAttribute("aria-pressed", "true");
    expect(botao).toHaveTextContent("Interesse enviado");
    await userEvent.click(botao);
    expect(botao).toHaveTextContent("Tenho interesse");
  });

  it("aceita outra lista de vagas por prop (pronto para trocar por API)", () => {
    render(<MapaVagas vagas={[VAGAS_FAKE[0]]} />);
    expect(cards()).toHaveLength(1);
    expect(contagem()).toHaveTextContent("1 vaga · todas as áreas");
  });
});

// ---- Projetos publicados na plataforma viram vagas no mapa ----
const contratante = { id: 1, nome: "Douglas Contratante", papel: "contratante" };
const freela = { id: 9, nome: "Ana", papel: "freelancer" };
const projeto = (campos) => ({
  id: 50, titulo: "Festival de Inverno", descricao: "Produção do palco", contratanteId: 1,
  status: "aberto", area: "eventos", cidade: "recife", candidatos: [], ...campos,
});

describe("@interface MapaVagas (projetos publicados)", () => {
  it("projeto aberto da API aparece como vaga, com selo, e vira ponto na cidade", async () => {
    render(<MapaVagas user={freela} vagas={[]} carregarProjetos={() => Promise.resolve([projeto()])} />);
    expect(await screen.findByText("Festival de Inverno")).toBeInTheDocument();
    expect(screen.getByTestId("selo-publicada")).toBeInTheDocument();
    expect(screen.getByTestId("pino-recife")).toBeInTheDocument();
    await userEvent.click(screen.getByTestId("filtro-area-eventos"));
    expect(cards()).toHaveLength(1);
  });

  it("projeto que já tem freelancer conta como vaga FECHADA", async () => {
    render(<MapaVagas user={freela} vagas={[]} carregarProjetos={() => Promise.resolve([projeto({ status: "em_andamento" })])} />);
    expect(await screen.findByTestId("encerrada-proj-50")).toHaveTextContent("Vaga encerrada");
    expect(screen.getByTestId("resumo-status")).toHaveTextContent("0% abertas · 100% fechadas");
  });

  it("o dono vê 'Seu projeto' em vez de botão", async () => {
    render(<MapaVagas user={contratante} vagas={[]} carregarProjetos={() => Promise.resolve([projeto()])} />);
    expect(await screen.findByTestId("seu-projeto-proj-50")).toHaveTextContent("Seu projeto");
  });

  it("freelancer se candidata de verdade pela API", async () => {
    let lista = [projeto()];
    const carregar = vi.fn(() => Promise.resolve(lista));
    api.candidatar.mockImplementation(async () => { lista = [projeto({ candidatos: [9] })]; });
    render(<MapaVagas user={freela} vagas={[]} carregarProjetos={carregar} />);

    await userEvent.click(await screen.findByTestId("candidatar-proj-50"));
    expect(api.candidatar).toHaveBeenCalledWith(50, 9);
    expect(await screen.findByText("✓ Candidatura enviada")).toBeInTheDocument();
    expect(screen.getByTestId("candidatar-proj-50")).toBeDisabled();
  });

  it("projeto sem área (antigo) aparece em 'Todas' como 'Área a definir', com a cidade tirada do endereço", async () => {
    const antigo = projeto({ area: "", cidade: "", endereco: "Florianópolis/SC" });
    render(<MapaVagas user={freela} vagas={[]} carregarProjetos={() => Promise.resolve([antigo])} />);
    expect(await screen.findByText("Área a definir")).toBeInTheDocument();
    expect(screen.getByTestId("pino-florianopolis")).toBeInTheDocument();
  });

  it("com a API fora, mostra aviso e as vagas salvas no localStorage", async () => {
    localStorage.setItem("freelavalia_vagas_publicadas", JSON.stringify([
      { contratoId: 7, titulo: "Vaga salva", area: "vendas", cidade: "manaus", contratanteId: 1, empresa: "Douglas", criadaEm: Date.now() },
    ]));
    render(<MapaVagas user={freela} vagas={[]} carregarProjetos={() => Promise.reject(new Error("rede"))} />);
    expect(await screen.findByTestId("aviso-api")).toHaveTextContent(/API fora do ar/);
    expect(screen.getByText("Vaga salva")).toBeInTheDocument();
    // não existe no backend: não dá para se candidatar, só demonstrar interesse
    expect(screen.getByTestId("interesse-proj-7")).toBeInTheDocument();
  });
});

// ---- O que o jsdom não tem: matchMedia, PointerEvent, tamanho real do <svg> e
//      quadros de animação sob controle do teste. ----

// PointerEvent de verdade (com clientX/pointerId): sem ele o fireEvent cria um
// Event genérico e as coordenadas se perdem.
if (typeof window.PointerEvent === "undefined") {
  window.PointerEvent = class PointerEvent extends MouseEvent {
    constructor(tipo, init = {}) {
      super(tipo, init);
      this.pointerId = init.pointerId ?? 0;
    }
  };
}

/** Simula a preferência do sistema: `reduzir=false` = animações liberadas. */
function preferirMovimento(reduzir) {
  window.matchMedia = vi.fn(() => ({ matches: reduzir }));
}

/** Fila de quadros: o teste decide quando cada quadro roda. */
function controlarQuadros() {
  let fila = [];
  vi.stubGlobal("requestAnimationFrame", vi.fn((cb) => { fila.push(cb); return fila.length; }));
  vi.stubGlobal("cancelAnimationFrame", vi.fn(() => { fila = []; }));
  return {
    rodar(n = 1) {
      for (let i = 0; i < n; i += 1) {
        const agora = fila;
        fila = [];
        act(() => agora.forEach((cb) => cb()));
      }
    },
    pendentes: () => fila.length,
  };
}

/** Dá ao <svg> um tamanho na tela (o jsdom devolve tudo zerado). */
function darTamanhoAoGlobo(largura = 400) {
  const globo = screen.getByTestId("globo");
  globo.getBoundingClientRect = () => ({ left: 0, top: 0, width: largura, height: largura, right: largura, bottom: largura, x: 0, y: 0 });
  return globo;
}

const lonLat = () => screen.getByText(/^LAT .* · LON .*°$/).textContent;

afterEach(() => {
  delete window.matchMedia;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("@interface MapaVagas (animação com movimento liberado)", () => {
  it("com matchMedia permitindo movimento, o giro automático começa ligado e gira o globo", () => {
    preferirMovimento(false);
    const quadros = controlarQuadros();
    render(<MapaVagas />);
    const giro = screen.getByTestId("giro-automatico");
    expect(giro).toHaveAttribute("aria-pressed", "true");
    expect(giro).toHaveAccessibleName("Pausar giro automático");
    expect(giro).toHaveTextContent("❚❚");

    const antes = lonLat();
    quadros.rodar(5);
    expect(lonLat()).not.toBe(antes);
  });

  it("quem pede menos movimento no sistema não vê o giro automático", () => {
    preferirMovimento(true);
    render(<MapaVagas />);
    expect(screen.getByTestId("giro-automatico")).toHaveAttribute("aria-pressed", "false");
    expect(window.matchMedia).toHaveBeenCalledWith("(prefers-reduced-motion: reduce)");
  });

  it("o botão pausa e religa o giro (WCAG 2.2.2)", async () => {
    preferirMovimento(false);
    const quadros = controlarQuadros();
    render(<MapaVagas />);
    const giro = screen.getByTestId("giro-automatico");

    await userEvent.click(giro);
    expect(giro).toHaveAttribute("aria-pressed", "false");
    expect(giro).toHaveTextContent("▶");
    expect(quadros.pendentes()).toBe(0); // animação cancelada
    const parado = lonLat();
    quadros.rodar(3);
    expect(lonLat()).toBe(parado);

    await userEvent.click(giro);
    expect(giro).toHaveAttribute("aria-pressed", "true");
    quadros.rodar(3);
    expect(lonLat()).not.toBe(parado);
  });

  it("no limite do giro, o globo inverte o sentido (vai e volta)", async () => {
    preferirMovimento(false);
    const quadros = controlarQuadros();
    render(<MapaVagas />);
    const globo = screen.getByTestId("globo");
    // arrasta MUITO para a esquerda: a longitude bate no limite e para lá
    fireEvent.pointerDown(globo, { pointerId: 1, clientX: 300, clientY: 200 });
    fireEvent.pointerMove(globo, { pointerId: 1, clientX: -5000, clientY: 200 });
    fireEvent.pointerUp(globo, { pointerId: 1 });
    const lonDe = (t) => Number(t.match(/LON (-?[\d.]+)/)[1]);
    const noLimite = lonDe(lonLat());

    await userEvent.click(screen.getByTestId("giro-automatico")); // religa
    quadros.rodar(1); // tentaria passar do limite: fica nele e inverte
    expect(lonDe(lonLat())).toBe(noLimite);
    quadros.rodar(10); // agora volta
    expect(lonDe(lonLat())).toBeLessThan(noLimite);
  });

  it("escolher uma cidade faz o globo VOAR até ela, quadro a quadro", async () => {
    preferirMovimento(false);
    const quadros = controlarQuadros();
    render(<MapaVagas />);
    await userEvent.click(screen.getByTestId("cidade-sao-paulo"));
    const globo = screen.getByTestId("globo");
    expect(globo).toHaveAttribute("data-animando", "sim");
    expect(zoomHud()).toHaveTextContent(zoomTexto(1)); // ainda não chegou

    quadros.rodar(5);
    const meioDoCaminho = Number(zoomHud().textContent.match(/[\d.]+/)[0]);
    expect(meioDoCaminho).toBeGreaterThan(1);
    expect(meioDoCaminho).toBeLessThan(ZOOM_CIDADE);

    for (let i = 0; i < 200 && globo.getAttribute("data-animando") === "sim"; i += 1) quadros.rodar(1);
    expect(globo).toHaveAttribute("data-animando", "nao");
    expect(zoomHud()).toHaveTextContent(zoomTexto(ZOOM_CIDADE));
  });
});

describe("@interface MapaVagas (mouse e toque no globo)", () => {
  it("arrastar com um dedo/mouse gira o globo; mover sem ter apertado não faz nada", () => {
    render(<MapaVagas />);
    const globo = darTamanhoAoGlobo(800); // tela 2× maior que o viewBox
    const antes = lonLat();
    fireEvent.pointerMove(globo, { pointerId: 7, clientX: 10, clientY: 10 });
    expect(lonLat()).toBe(antes);

    fireEvent.pointerDown(globo, { pointerId: 1, clientX: 400, clientY: 400 });
    fireEvent.pointerMove(globo, { pointerId: 1, clientX: 340, clientY: 430 });
    fireEvent.pointerUp(globo, { pointerId: 1 });
    expect(lonLat()).not.toBe(antes);
  });

  it("arrasto de verdade não conta como clique no ponto; tremida mínima conta", () => {
    render(<MapaVagas />);
    const globo = screen.getByTestId("globo");
    fireEvent.pointerDown(globo, { pointerId: 1, clientX: 200, clientY: 200 });
    fireEvent.pointerMove(globo, { pointerId: 1, clientX: 150, clientY: 200 });
    fireEvent.pointerUp(globo, { pointerId: 1 });
    fireEvent.click(screen.getByTestId("pino-manaus"));
    expect(screen.getByRole("heading", { level: 2, name: "Todo o Brasil" })).toBeInTheDocument();

    fireEvent.pointerDown(globo, { pointerId: 2, clientX: 200, clientY: 200 });
    fireEvent.pointerMove(globo, { pointerId: 2, clientX: 200.1, clientY: 200.1 });
    fireEvent.pointerUp(globo, { pointerId: 2 });
    fireEvent.click(screen.getByTestId("pino-manaus"));
    expect(screen.getByRole("heading", { level: 2, name: "Manaus · AM" })).toBeInTheDocument();
  });

  it("pinça com dois dedos dá zoom proporcional à abertura", () => {
    render(<MapaVagas />);
    const globo = screen.getByTestId("globo");
    fireEvent.pointerDown(globo, { pointerId: 1, clientX: 100, clientY: 200 });
    fireEvent.pointerDown(globo, { pointerId: 2, clientX: 200, clientY: 200 });
    fireEvent.pointerMove(globo, { pointerId: 2, clientX: 300, clientY: 200 }); // distância 100 → 200
    expect(zoomHud()).toHaveTextContent(zoomTexto(2));
    fireEvent.pointerCancel(globo, { pointerId: 2 });
    fireEvent.pointerLeave(globo, { pointerId: 1 });
    // sem dedos na tela, mover não muda nada
    fireEvent.pointerMove(globo, { pointerId: 1, clientX: 0, clientY: 0 });
    expect(zoomHud()).toHaveTextContent(zoomTexto(2));
  });

  it("com três dedos não há pinça: o movimento vira giro, mesmo depois de soltar um", () => {
    render(<MapaVagas />);
    const globo = screen.getByTestId("globo");
    fireEvent.pointerDown(globo, { pointerId: 1, clientX: 100, clientY: 200 });
    fireEvent.pointerDown(globo, { pointerId: 2, clientX: 200, clientY: 200 });
    fireEvent.pointerDown(globo, { pointerId: 3, clientX: 300, clientY: 200 });
    fireEvent.pointerUp(globo, { pointerId: 3 }); // sobram 2, mas sem gesto de pinça
    const antes = lonLat();
    fireEvent.pointerMove(globo, { pointerId: 2, clientX: 260, clientY: 200 });
    expect(zoomHud()).toHaveTextContent(zoomTexto(1));
    expect(lonLat()).not.toBe(antes);
  });

  it("roda do mouse aproxima NA DIREÇÃO do cursor; fora do globo só dá zoom", () => {
    render(<MapaVagas />);
    const globo = darTamanhoAoGlobo(400);
    const antes = lonLat();
    fireEvent.wheel(globo, { deltaY: -100, clientX: 0, clientY: 0 }); // canto: fora do disco
    expect(zoomHud()).toHaveTextContent(zoomTexto(1.2));
    expect(lonLat()).toBe(antes);

    fireEvent.wheel(globo, { deltaY: -100, clientX: 320, clientY: 120 }); // sobre o globo, a nordeste
    expect(zoomHud()).toHaveTextContent(zoomTexto(1.44));
    expect(lonLat()).not.toBe(antes);
  });

  it("duplo clique sobre o globo aproxima 2× e recentra para o ponto clicado", () => {
    render(<MapaVagas />);
    const globo = darTamanhoAoGlobo(400);
    const antes = lonLat();
    fireEvent.doubleClick(globo, { clientX: 120, clientY: 260 });
    expect(zoomHud()).toHaveTextContent(zoomTexto(2));
    expect(lonLat()).not.toBe(antes);
  });

  it("passar o mouse no ponto destaca o balão da cidade", () => {
    render(<MapaVagas />);
    const balao = screen.getByTestId("balao-sao-paulo");
    expect(balao).not.toHaveClass("ativo");
    fireEvent.pointerEnter(screen.getByTestId("pino-sao-paulo"));
    expect(balao).toHaveClass("ativo");
    fireEvent.pointerLeave(screen.getByTestId("pino-sao-paulo"));
    expect(balao).not.toHaveClass("ativo");
  });
});

describe("@interface MapaVagas (teclado, seleção e bordas)", () => {
  it("todas as setas giram, '=' também aproxima e outras teclas são ignoradas", async () => {
    render(<MapaVagas />);
    screen.getByTestId("globo-palco").focus();
    const passos = [];
    for (const tecla of ["{ArrowLeft}", "{ArrowUp}", "{ArrowDown}"]) {
      const antes = lonLat();
      await userEvent.keyboard(tecla);
      passos.push(lonLat() !== antes);
    }
    expect(passos).toEqual([true, true, true]);

    const antes = lonLat();
    await userEvent.keyboard("x");
    expect(lonLat()).toBe(antes);
    expect(zoomHud()).toHaveTextContent(zoomTexto(1));

    await userEvent.keyboard("=");
    expect(zoomHud()).toHaveTextContent("ZOOM 1.3×");
  });

  it("'−' no zoom mínimo não faz nada (já está no Brasil inteiro)", async () => {
    render(<MapaVagas />);
    screen.getByTestId("globo-palco").focus();
    const antes = lonLat();
    await userEvent.keyboard("-");
    expect(zoomHud()).toHaveTextContent(zoomTexto(1));
    expect(lonLat()).toBe(antes);
  });

  it("clicar de novo na cidade escolhida volta para o estado dela", async () => {
    render(<MapaVagas />);
    await userEvent.click(screen.getByTestId("cidade-sao-paulo"));
    await userEvent.click(screen.getByTestId("cidade-sao-paulo"));
    expect(screen.getByTestId("cidade-sao-paulo")).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByTestId("estado-SP")).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("heading", { level: 2, name: "São Paulo" })).toBeInTheDocument();
    expect(contagem()).toHaveTextContent(`${numeroBR(contar(naUf("SP")))} vagas`);
  });

  it("estado + área sem vaga mostra a mensagem de vazio com o nome do estado", async () => {
    const tec = VAGAS_FAKE.find((v) => v.area === "tecnologia" && CIDADE_POR_ID[v.cidade].uf === "SP");
    const eventosRj = VAGAS_FAKE.find((v) => v.area === "eventos" && CIDADE_POR_ID[v.cidade].uf === "RJ");
    render(<MapaVagas vagas={[tec, eventosRj]} />);
    await userEvent.click(screen.getByTestId("estado-SP"));
    await userEvent.click(screen.getByTestId("filtro-area-eventos"));
    expect(screen.getByTestId("vagas-vazio")).toHaveTextContent("Nenhuma vaga de Eventos em São Paulo por enquanto.");
  });

  it("sem History API, o filtro de área funciona do mesmo jeito (só não vai para a URL)", async () => {
    vi.spyOn(window.history, "replaceState").mockImplementation(() => { throw new Error("SecurityError"); });
    render(<MapaVagas />);
    await userEvent.click(screen.getByTestId("filtro-area-vendas"));
    expect(screen.getByTestId("filtro-area-vendas")).toHaveAttribute("aria-pressed", "true");
    expect(window.location.search).toBe("");
    expect(contagem()).toHaveTextContent(`${numeroBR(contar((v) => v.area === "vendas"))} vagas · Vendas`);
  });

  it("se a URL não puder ser lida, abre com 'Todas' as áreas", () => {
    vi.stubGlobal("URLSearchParams", class { constructor() { throw new Error("sem URL"); } });
    render(<MapaVagas />);
    expect(screen.getByTestId("filtro-area-todas")).toHaveAttribute("aria-pressed", "true");
  });
});

describe("@interface MapaVagas (projetos publicados — bordas)", () => {
  it("projetos publicados vêm antes das fictícias (e, entre eles, os abertos primeiro)", async () => {
    const publicados = [
      projeto({ id: 51, titulo: "Já fechado", status: "em_andamento", freelancerId: 3 }),
      projeto({ id: 50, titulo: "Festival de Inverno" }),
    ];
    render(<MapaVagas user={freela} vagas={VAGAS_FAKE.slice(0, 5)} carregarProjetos={() => Promise.resolve(publicados)} />);
    await screen.findByText("Festival de Inverno");
    const lista = cards();
    expect(lista).toHaveLength(7);
    expect(lista[0]).toHaveTextContent("Festival de Inverno");
    expect(lista[1]).toHaveTextContent("Já fechado");
    lista.slice(0, 2).forEach((c) => expect(within(c).getByTestId("selo-publicada")).toBeInTheDocument());
    lista.slice(2).forEach((c) => expect(within(c).queryByTestId("selo-publicada")).toBeNull());
  });

  it("resposta da API que não é lista é tratada como 'nenhum projeto'", async () => {
    const carregar = vi.fn(() => Promise.resolve({ erro: "formato inesperado" }));
    render(<MapaVagas user={freela} vagas={[VAGAS_FAKE[0]]} carregarProjetos={carregar} />);
    await act(async () => {});
    expect(carregar).toHaveBeenCalled();
    expect(cards()).toHaveLength(1);
    expect(screen.queryByTestId("aviso-api")).not.toBeInTheDocument();
  });

  it("projeto em cidade fora do mapa aparece na lista como 'Local a definir', sem ponto nem estado", async () => {
    const semLocal = projeto({ cidade: "", endereco: "Rua Sem Nome, 123" });
    render(<MapaVagas user={freela} vagas={[]} carregarProjetos={() => Promise.resolve([semLocal])} />);
    const card = (await screen.findByText("Festival de Inverno")).closest("li");
    expect(card).toHaveTextContent("Local a definir");
    expect(screen.queryAllByTestId(/^pino-/)).toHaveLength(0);
    expect(screen.queryAllByTestId(/^estado-[A-Z]{2}$/)).toHaveLength(0);
  });

  it("cidade com UMA vaga sem área: balão no singular e com o ícone padrão", async () => {
    const antigo = projeto({ area: "", cidade: "manaus" });
    render(<MapaVagas user={freela} vagas={[]} carregarProjetos={() => Promise.resolve([antigo])} />);
    await screen.findByText("Festival de Inverno");
    await userEvent.click(screen.getByTestId("cidade-manaus")); // a escolhida sempre ganha balão
    const balao = screen.getByTestId("balao-manaus");
    expect(balao).toHaveTextContent(/1 vaga · 100% abertas/);
    expect(balao).toHaveTextContent("💻");
  });

  it("falha ao se candidatar mostra a mensagem da API", async () => {
    api.candidatar.mockRejectedValue(new Error("Você já se candidatou a esta vaga."));
    render(<MapaVagas user={freela} vagas={[]} carregarProjetos={() => Promise.resolve([projeto()])} />);
    await userEvent.click(await screen.findByTestId("candidatar-proj-50"));
    expect(await screen.findByTestId("aviso-api")).toHaveTextContent("Você já se candidatou a esta vaga.");
  });
});
