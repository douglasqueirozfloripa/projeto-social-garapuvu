// App.jsx — Controla autenticação e navegação.
//  - Sem login: mostra a Landing e a tela de Auth (login/cadastro).
//  - Logado: abre no PAINEL (Dashboard) e navega entre os módulos pelo
//    MenuPrincipal (gaveta ☰ no celular, barra horizontal no desktop).
//
// Acessibilidade da casca:
//  • Link "Pular para o conteúdo" como PRIMEIRO foco da página: quem usa
//    teclado/leitor de tela salta o menu inteiro e cai no conteúdo (WCAG 2.4.1).
//  • <main id="conteudo" tabIndex={-1}> é o destino desse salto — o tabIndex
//    negativo deixa o elemento receber foco por programa sem entrar na ordem
//    natural do Tab.
//  • Como a troca de aba não recarrega a página, um <output> (role="status"
//    implícito) anuncia "Seção atual: Projetos" para quem não vê a mudança.
import { useEffect, useRef, useState } from "react";
import Landing from "./pages/Landing.jsx";
import Auth from "./pages/Auth.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Projetos from "./pages/Projetos.jsx";
import Perfil from "./pages/Perfil.jsx";
import Flags from "./pages/Flags.jsx";
import MapaVagas from "./pages/MapaVagas.jsx";
import MenuPrincipal from "./components/MenuPrincipal.jsx";
import { api } from "./api.js";
import useFlags from "./hooks/useFlags.js";
import { MODULO_INICIAL, rotuloDoModulo } from "./modulos.js";

const CHAVE = "freelavalia_user";

// ---- Botão Voltar/Avançar do navegador ----
// O app não tem rotas: a tela atual vive no estado do React. Para o Voltar do
// navegador funcionar, cada troca de tela vira uma entrada no HISTÓRICO
// (pushState) e o evento "popstate" devolve o app à tela daquela entrada.
// A URL não muda (só sai o #conteudo do link de pular), então F5 continua
// abrindo no painel, como antes.
const MARCA = "freelavalia";
function registrarTela(tela, modo = "push") {
  try {
    const url = window.location.pathname + window.location.search;
    const estado = { ...(window.history.state || {}), [MARCA]: tela };
    if (modo === "push") window.history.pushState(estado, "", url);
    else window.history.replaceState(estado, "", url);
  } catch { /* sem History API: navegação segue funcionando pelos botões */ }
}
const carregarUser = () => { try { return JSON.parse(localStorage.getItem(CHAVE)); } catch { return null; } };

export default function App() {
  const [user, setUser] = useState(carregarUser);
  const [publico, setPublico] = useState("landing"); // landing | login | cadastro
  const [aba, setAba] = useState(MODULO_INICIAL);    // inicio | projetos | vagas | perfil | flags
  const { ativa } = useFlags(); // feature flags (novo_dashboard, etc.)
  const userRef = useRef(user);
  userRef.current = user;

  useEffect(() => {
    // marca a entrada em que o app abriu, para o Voltar ter para onde voltar
    registrarTela(userRef.current ? { aba: MODULO_INICIAL } : { publico: "landing" }, "replace");
    function aoVoltar(e) {
      const tela = e.state?.[MARCA];
      if (!tela) return; // entrada que não é do app (ex.: #conteudo do link de pular)
      // logado, ignora as telas públicas (voltar para o login não faz sentido)
      if (userRef.current) { if (tela.aba) setAba(tela.aba); }
      else if (tela.publico) setPublico(tela.publico);
    }
    window.addEventListener("popstate", aoVoltar);
    return () => window.removeEventListener("popstate", aoVoltar);
  }, []);

  function irPublico(tela) { setPublico(tela); registrarTela({ publico: tela }); }
  function navegar(id) {
    if (id === aba) return;
    setAba(id);
    registrarTela({ aba: id });
  }

  // Guarda o usuário (login E atualização do perfil usam esta função).
  function login(u) { setUser(u); localStorage.setItem(CHAVE, JSON.stringify(u)); }
  // Só no login de verdade: abre no painel e tira a tela de login do caminho do Voltar.
  function entrar(u) {
    login(u);
    setAba(MODULO_INICIAL);
    registrarTela({ aba: MODULO_INICIAL }, "replace");
  }
  // Avisa o servidor (contrato stateless) mas SEMPRE desloga localmente —
  // mesmo se a API falhar, o usuário não pode ficar preso na sessão.
  async function sair() {
    try { if (user) await api.logout(user.id); } catch { /* ignora: logout local mesmo sem rede */ }
    setUser(null); localStorage.removeItem(CHAVE); setPublico("landing"); setAba(MODULO_INICIAL);
    registrarTela({ publico: "landing" }, "replace");
  }

  // ---- Não logado ----
  if (!user) {
    if (publico === "landing")
      return <Landing onEntrar={() => irPublico("login")} onCadastrar={() => irPublico("cadastro")} />;
    return <Auth modoInicial={publico} onLogin={entrar} onVoltar={() => irPublico("landing")} />;
  }

  // ---- Logado ----
  const novoDashboard = ativa("novo_dashboard");
  return (
    <div className={`app-shell${novoDashboard ? " tema-novo" : ""}`}>
      <a className="pular-conteudo" href="#conteudo">Pular para o conteúdo</a>

      <MenuPrincipal atual={aba} aoNavegar={navegar} user={user} aoSair={sair} />

      {novoDashboard && (
        <div className="banner-novo" data-testid="banner-novo-dashboard">
          ✨ Você está no <b>novo painel</b> (feature flag <code>novo_dashboard</code> ligada).
        </div>
      )}

      {/* Invisível na tela, audível no leitor de tela: avisa a troca de seção. */}
      <output className="sr-only" data-testid="aviso-secao">Seção atual: {rotuloDoModulo(aba)}</output>

      <main className="container" id="conteudo" tabIndex={-1}>
        {aba === "inicio" && <Dashboard user={user} aoNavegar={navegar} />}
        {aba === "projetos" && <Projetos user={user} />}
        {aba === "vagas" && <MapaVagas user={user} />}
        {aba === "perfil" && <Perfil user={user} aoAtualizar={login} />}
        {aba === "flags" && <Flags />}
      </main>

      <footer className="rodape">
        Projeto Social Garapuvu · <a href="https://projeto-garapuvu.web.app/" target="_blank" rel="noreferrer">projeto-garapuvu.web.app</a>
      </footer>
    </div>
  );
}
