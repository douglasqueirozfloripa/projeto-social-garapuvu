// @vitest-environment node
// A landing renderizada fora do navegador (sem window, sem localStorage), como
// num pré-render: o HTML inicial sai no tema escuro e em português. Aqui o vídeo
// de apresentação está desligado (YOUTUBE_ID vazio em dados.js) para conferir
// que o topo volta a ocupar a largura toda.

import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./firebase.js", () => ({ track: vi.fn() }));
vi.mock("./useVisitorCount.js", () => ({ default: () => null }));
vi.mock("./dados.js", async (original) => ({ ...(await original()), YOUTUBE_ID: "" }));

import GarapuvuLanding from "./GarapuvuLanding.jsx";

describe("renderização no servidor", () => {
  const html = () => renderToString(<GarapuvuLanding />);

  // O React avisa que useLayoutEffect (posição do menu de idiomas) não roda no
  // servidor — esperado, o menu nasce fechado. Qualquer outro erro reprova.
  let erros;
  beforeEach(() => { erros = vi.spyOn(console, "error").mockImplementation(() => {}); });
  afterEach(() => {
    for (const [msg] of erros.mock.calls) expect(msg).toMatch(/useLayoutEffect does nothing on the server/);
    erros.mockRestore();
  });

  it("sem window, começa no tema escuro e em português", () => {
    expect(typeof window).toBe("undefined");
    const pagina = html();
    expect(pagina).toContain("Mudar para o tema claro (dia)");
    expect(pagina).toContain("Idioma: Português. Trocar idioma");
  });

  it("com YOUTUBE_ID vazio, não mostra o vídeo e o topo fica em coluna única", () => {
    const pagina = html();
    expect(pagina).not.toContain("Vídeo de apresentação do Projeto Social Garapuvu");
    expect(pagina).toContain('class="gp-herolayout"');
    expect(pagina).not.toContain('class="gp-herolayout gp-herolayout--video"');
  });
});
