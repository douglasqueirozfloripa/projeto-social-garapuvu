// Testes de INTERFACE (React Testing Library) — Vagas no Brasil (mini globo).
// Verificam o que a pessoa vê e faz: filtros de área e status (% abertas/fechadas),
// estados, cidades, zoom com níveis de detalhe, paginação, interesse e as vagas
// publicadas na plataforma. A matemática do globo é testada em globo.test.js.
// Os números esperados saem dos próprios dados fictícios — se o gerador mudar,
// os testes acompanham.
// No jsdom não há matchMedia → o componente trata como "menos movimento": sem
// giro automático e sem animação (o globo pula direto para o destino).
// TAG: @interface  → rodar: vitest -t "@interface"
import { describe, it, expect, beforeEach, vi } from "vitest";
import { render as renderRTL, screen, within, fireEvent } from "@testing-library/react";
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
