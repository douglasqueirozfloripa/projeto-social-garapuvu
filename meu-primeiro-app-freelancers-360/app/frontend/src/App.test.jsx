// Teste de INTERFACE (componente) — App: autenticação, navegação e LOGOUT.
// As páginas são mockadas para isolar a lógica de sessão (login/logout/localStorage).
// Complementa o E2E de logout com um teste de unidade rápido.
// TAG: @interface
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

// Landing e Auth mockados: expõem botões que disparam os callbacks do App.
vi.mock("./pages/Landing.jsx", () => ({
  default: ({ onEntrar, onCadastrar }) => (
    <div>
      <button onClick={onCadastrar}>ir-cadastro</button>
      <button onClick={onEntrar}>ir-login</button>
    </div>
  ),
}));
vi.mock("./pages/Auth.jsx", () => ({
  default: ({ onLogin, onVoltar }) => (
    <div>
      <button onClick={() => onLogin({ id: 1, nome: "Ana", papel: "freelancer" })}>fazer-login</button>
      <button onClick={onVoltar}>voltar</button>
    </div>
  ),
}));
// O painel inicial é mockado com um botão que dispara aoNavegar: dá para testar
// a navegação DE dentro do painel sem depender da tela real dele (que tem os
// próprios testes em pages/Dashboard.test.jsx).
vi.mock("./pages/Dashboard.jsx", () => ({
  default: ({ aoNavegar }) => (
    <div>
      dashboard-mock
      <button onClick={() => aoNavegar("perfil")}>atalho-para-perfil</button>
    </div>
  ),
}));
vi.mock("./pages/Projetos.jsx", () => ({ default: () => <div>projetos-mock</div> }));
vi.mock("./pages/Perfil.jsx", () => ({ default: () => <div>perfil-mock</div> }));
vi.mock("./pages/MapaVagas.jsx", () => ({ default: () => <div>vagas-mock</div> }));
vi.mock("./pages/Flags.jsx", () => ({ default: () => <div>flags-mock</div> }));
// api.js mockado: o logout avisa o servidor (api.logout) antes de limpar a sessão.
// listarFlags alimenta o useFlags (flag novo_dashboard); por padrão, nenhuma ligada.
vi.mock("./api.js", () => ({ api: { logout: vi.fn(), listarFlags: vi.fn() } }));
import { api } from "./api.js";

import App from "./App.jsx";

const CHAVE = "freelavalia_user";
beforeEach(() => {
  localStorage.clear(); vi.clearAllMocks(); vi.restoreAllMocks();
  api.logout.mockResolvedValue({ ok: true });
  // Flags nunca chegam por padrão (todas desligadas): nenhuma atualização de
  // estado acontece depois de um teste síncrono terminar (aviso de act do React).
  api.listarFlags.mockReturnValue(new Promise(() => {}));
});

describe("@interface App (auth + logout)", () => {
  it("inicia deslogado na Landing e navega até a tela de login", async () => {
    render(<App />);
    expect(screen.getByText("ir-login")).toBeInTheDocument();
    await userEvent.click(screen.getByText("ir-login"));
    expect(screen.getByText("fazer-login")).toBeInTheDocument();
  });

  it("navega da Landing para o cadastro e volta para a Landing", async () => {
    render(<App />);
    await userEvent.click(screen.getByText("ir-cadastro")); // onCadastrar → tela de Auth
    expect(screen.getByText("voltar")).toBeInTheDocument();
    await userEvent.click(screen.getByText("voltar"));       // onVoltar → Landing
    expect(screen.getByText("ir-login")).toBeInTheDocument();
  });

  it("faz login, entra no app e persiste a sessão no localStorage", async () => {
    render(<App />);
    await userEvent.click(screen.getByText("ir-login"));
    await userEvent.click(screen.getByText("fazer-login"));

    expect(screen.getByTestId("nav-projetos")).toBeInTheDocument();
    expect(screen.getByTestId("userchip")).toHaveTextContent("Ana · freelancer");
    expect(JSON.parse(localStorage.getItem(CHAVE))).toMatchObject({ id: 1, nome: "Ana" });
  });

  it("faz LOGOUT: limpa o localStorage e volta para a Landing", async () => {
    render(<App />);
    await userEvent.click(screen.getByText("ir-login"));
    await userEvent.click(screen.getByText("fazer-login"));
    expect(screen.getByTestId("btn-sair")).toBeInTheDocument();

    await userEvent.click(screen.getByTestId("btn-sair"));

    expect(api.logout).toHaveBeenCalledWith(1);              // avisou o servidor com o id do usuário
    expect(localStorage.getItem(CHAVE)).toBeNull();          // sessão limpa
    expect(screen.getByText("ir-login")).toBeInTheDocument(); // de volta à Landing
    expect(screen.queryByTestId("nav-projetos")).not.toBeInTheDocument();
  });

  it("desloga localmente MESMO se a API de logout falhar (não prende o usuário)", async () => {
    api.logout.mockRejectedValueOnce(new Error("Não foi possível conectar ao servidor."));
    render(<App />);
    await userEvent.click(screen.getByText("ir-login"));
    await userEvent.click(screen.getByText("fazer-login"));
    await userEvent.click(screen.getByTestId("btn-sair"));

    expect(api.logout).toHaveBeenCalledWith(1);
    expect(localStorage.getItem(CHAVE)).toBeNull();          // limpou apesar do erro
    expect(screen.getByText("ir-login")).toBeInTheDocument(); // voltou à Landing
  });

  it("não quebra se o localStorage estiver corrompido (JSON inválido) — mostra a Landing", () => {
    localStorage.setItem(CHAVE, "isto-nao-e-json{");
    render(<App />);
    expect(screen.getByText("ir-login")).toBeInTheDocument(); // caiu no catch → deslogado
    expect(screen.queryByTestId("nav-projetos")).not.toBeInTheDocument();
  });

  it("restaura a sessão salva no localStorage ao montar (fica logado)", () => {
    localStorage.setItem(CHAVE, JSON.stringify({ id: 2, nome: "Bruno", papel: "contratante" }));
    render(<App />);
    expect(screen.getByTestId("userchip")).toHaveTextContent("Bruno · contratante");
  });

  it("alterna entre as abas Projetos e Meu perfil", async () => {
    localStorage.setItem(CHAVE, JSON.stringify({ id: 3, nome: "Carla", papel: "freelancer" }));
    render(<App />);
    await userEvent.click(screen.getByTestId("nav-projetos"));
    expect(screen.getByText("projetos-mock")).toBeInTheDocument();
    await userEvent.click(screen.getByTestId("nav-perfil"));
    expect(screen.getByText("perfil-mock")).toBeInTheDocument();
    await userEvent.click(screen.getByTestId("nav-projetos"));
    expect(screen.getByText("projetos-mock")).toBeInTheDocument();
  });
});

// A casca logada: qual tela abre primeiro e os recursos de acessibilidade que
// valem para TODAS as páginas (skip link, <main> nomeado, aviso de seção).
describe("@interface App (painel inicial e acessibilidade da casca)", () => {
  const entrar = (user = { id: 3, nome: "Carla", papel: "freelancer" }) => {
    localStorage.setItem(CHAVE, JSON.stringify(user));
    render(<App />);
  };

  it("abre no PAINEL depois do login (não mais em Projetos)", async () => {
    render(<App />);
    await userEvent.click(screen.getByText("ir-login"));
    await userEvent.click(screen.getByText("fazer-login"));

    expect(screen.getByText("dashboard-mock")).toBeInTheDocument();
    expect(screen.queryByText("projetos-mock")).not.toBeInTheDocument();
  });

  it("marca Início como página atual ao entrar", () => {
    entrar();
    expect(screen.getByTestId("nav-inicio")).toHaveAttribute("aria-current", "page");
    expect(screen.getByTestId("nav-projetos")).not.toHaveAttribute("aria-current");
  });

  it("move o aria-current ao navegar", async () => {
    entrar();
    await userEvent.click(screen.getByTestId("nav-projetos"));

    expect(screen.getByTestId("nav-projetos")).toHaveAttribute("aria-current", "page");
    expect(screen.getByTestId("nav-inicio")).not.toHaveAttribute("aria-current");
  });

  it("os atalhos do painel navegam entre os módulos", async () => {
    entrar();
    await userEvent.click(screen.getByText("atalho-para-perfil"));
    expect(screen.getByText("perfil-mock")).toBeInTheDocument();
  });

  it("oferece 'Pular para o conteúdo' apontando para o <main>", () => {
    entrar();
    const link = screen.getByRole("link", { name: "Pular para o conteúdo" });
    expect(link).toHaveAttribute("href", "#conteudo");
    // O destino precisa existir e poder receber foco por programa (tabindex=-1).
    const main = screen.getByRole("main");
    expect(main).toHaveAttribute("id", "conteudo");
    expect(main).toHaveAttribute("tabindex", "-1");
  });

  it("é o PRIMEIRO elemento a receber foco (antes do menu)", async () => {
    entrar();
    await userEvent.tab();
    expect(screen.getByRole("link", { name: "Pular para o conteúdo" })).toHaveFocus();
  });

  it("anuncia a seção atual para quem usa leitor de tela", async () => {
    entrar();
    expect(screen.getByTestId("aviso-secao")).toHaveTextContent("Seção atual: Início");

    await userEvent.click(screen.getByTestId("nav-projetos"));
    expect(screen.getByTestId("aviso-secao")).toHaveTextContent("Seção atual: Projetos");
  });

  it("volta para o painel ao entrar de novo depois de sair de outra aba", async () => {
    entrar({ id: 4, nome: "Dan", papel: "contratante" });
    await userEvent.click(screen.getByTestId("nav-projetos"));
    await userEvent.click(screen.getByTestId("btn-sair"));   // volta à Landing
    await userEvent.click(screen.getByText("ir-login"));
    await userEvent.click(screen.getByText("fazer-login"));

    // A sessão nova começa do zero, no painel — e não na aba antiga.
    expect(screen.getByText("dashboard-mock")).toBeInTheDocument();
  });
});

// Botão Voltar/Avançar do navegador: cada troca de tela vira entrada no histórico.
// O jsdom implementa history.back()/forward() e dispara "popstate" de forma
// assíncrona — por isso o waitFor.
const voltarNavegador = () => act(() => { window.history.back(); });
const avancarNavegador = () => act(() => { window.history.forward(); });

describe("@interface App (botão Voltar do navegador)", () => {
  it("Voltar na tela de login retorna para a Landing, e Avançar reabre o login", async () => {
    render(<App />);
    await userEvent.click(screen.getByText("ir-login"));
    expect(screen.getByText("fazer-login")).toBeInTheDocument();

    await voltarNavegador();
    await waitFor(() => expect(screen.getByText("ir-login")).toBeInTheDocument());

    await avancarNavegador();
    await waitFor(() => expect(screen.getByText("fazer-login")).toBeInTheDocument());
  });

  it("logado, Voltar retorna ao módulo anterior (Projetos → Início)", async () => {
    render(<App />);
    await userEvent.click(screen.getByText("ir-login"));
    await userEvent.click(screen.getByText("fazer-login"));
    await userEvent.click(screen.getByTestId("nav-projetos"));
    expect(screen.getByText("projetos-mock")).toBeInTheDocument();

    await voltarNavegador();
    await waitFor(() => expect(screen.getByText("dashboard-mock")).toBeInTheDocument());
    expect(screen.getByTestId("nav-inicio")).toHaveAttribute("aria-current", "page");
  });

  it("logado, Voltar NÃO reabre a tela de login", async () => {
    render(<App />);
    await userEvent.click(screen.getByText("ir-login"));
    await userEvent.click(screen.getByText("fazer-login"));

    await voltarNavegador();
    // a entrada anterior é a Landing (pública): logado, o app ignora e fica no painel
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.queryByText("fazer-login")).not.toBeInTheDocument();
    expect(screen.getByText("dashboard-mock")).toBeInTheDocument();
  });
});

describe("@interface App (módulos, flag novo_dashboard e histórico)", () => {
  const entrar = () => {
    localStorage.setItem(CHAVE, JSON.stringify({ id: 3, nome: "Carla", papel: "freelancer" }));
    return render(<App />);
  };

  it("abre os módulos Vagas no Brasil e Flags pelo menu", async () => {
    entrar();
    await userEvent.click(screen.getByTestId("nav-vagas"));
    expect(screen.getByText("vagas-mock")).toBeInTheDocument();
    expect(screen.getByTestId("aviso-secao")).toHaveTextContent("Seção atual: Vagas no Brasil");

    await userEvent.click(screen.getByTestId("nav-flags"));
    expect(screen.getByText("flags-mock")).toBeInTheDocument();
    expect(screen.queryByText("vagas-mock")).not.toBeInTheDocument();
  });

  it("flag novo_dashboard DESLIGADA: sem banner e sem o tema novo", async () => {
    api.listarFlags.mockResolvedValue([{ nome: "novo_dashboard", descricao: "x", ativa: false }]);
    const { container } = entrar();
    await act(async () => {});
    await waitFor(() => expect(api.listarFlags).toHaveBeenCalled());
    expect(screen.queryByTestId("banner-novo-dashboard")).not.toBeInTheDocument();
    expect(container.querySelector(".app-shell")).not.toHaveClass("tema-novo");
  });

  it("flag novo_dashboard LIGADA: mostra o banner e aplica o tema novo", async () => {
    api.listarFlags.mockResolvedValue([{ nome: "novo_dashboard", descricao: "x", ativa: true }]);
    const { container } = entrar();
    expect(await screen.findByTestId("banner-novo-dashboard")).toHaveTextContent("novo painel");
    expect(container.querySelector(".app-shell")).toHaveClass("tema-novo");
  });

  it("clicar no módulo que já está aberto não empilha entrada no histórico", async () => {
    entrar();
    const antes = window.history.length;
    await userEvent.click(screen.getByTestId("nav-inicio"));
    expect(window.history.length).toBe(antes);
    expect(screen.getByText("dashboard-mock")).toBeInTheDocument();
  });

  it("ignora o Voltar para entradas que não são do app (ex.: #conteudo)", async () => {
    entrar();
    await userEvent.click(screen.getByTestId("nav-projetos"));
    act(() => {
      window.dispatchEvent(new PopStateEvent("popstate", { state: null }));
      window.dispatchEvent(new PopStateEvent("popstate", { state: { outraCoisa: 1 } }));
    });
    expect(screen.getByText("projetos-mock")).toBeInTheDocument();
  });

  it("sem History API (pushState lança), a navegação pelos botões continua", async () => {
    vi.spyOn(window.history, "pushState").mockImplementation(() => { throw new Error("SecurityError"); });
    entrar();
    await userEvent.click(screen.getByTestId("nav-perfil"));
    expect(window.history.pushState).toHaveBeenCalled();
    expect(screen.getByText("perfil-mock")).toBeInTheDocument();
  });
});
