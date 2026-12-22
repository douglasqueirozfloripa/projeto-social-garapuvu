// @vitest-environment jsdom
// Provedor de idioma (IdiomaContext.jsx): escolha inicial, troca, armazenamento
// bloqueado e a detecção pela localização. A geolocalização e o serviço de
// geocodificação são simulados — nenhum teste toca a rede.

import "@testing-library/jest-dom/vitest";
import { act, cleanup, render, renderHook, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { IdiomaProvider, useIdioma } from "./IdiomaContext.jsx";
import { CHAVE_IDIOMA, CHAVE_LOCAL_PEDIDO } from "./idiomas.js";
import en from "./locales/en.js";
import zh from "./locales/zh.js";

// Guarda o contexto do último render para os testes chamarem as ações.
let ctx;
function Espiao() {
  ctx = useIdioma();
  return (
    <>
      <span data-testid="idioma">{ctx.idioma}</span>
      <span data-testid="aviso">{ctx.aviso}</span>
      <span data-testid="detectando">{String(ctx.detectando)}</span>
    </>
  );
}
const abrir = () => render(<IdiomaProvider><Espiao /></IdiomaProvider>);
const idioma = () => screen.getByTestId("idioma").textContent;
const aviso = () => screen.getByTestId("aviso").textContent;

// Navegador com geolocalização: `posicao` decide o que o pedido de permissão faz.
function comGeolocalizacao(posicao) {
  const getCurrentPosition = vi.fn(posicao);
  vi.stubGlobal("navigator", { ...navigator, languages: ["pt-BR"], geolocation: { getCurrentPosition } });
  return getCurrentPosition;
}
const permite = (ok) => ok({ coords: { latitude: 38.7, longitude: -9.1 } });
const respostaDoPais = (countryCode) =>
  vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, json: async () => ({ countryCode }) })));

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("idioma inicial", () => {
  it("usa o idioma salvo e não pede a localização", () => {
    window.localStorage.setItem(CHAVE_IDIOMA, "hi");
    const getCurrentPosition = comGeolocalizacao(permite);
    abrir();
    expect(idioma()).toBe("hi");
    expect(document.documentElement.lang).toBe("hi-IN");
    expect(getCurrentPosition).not.toHaveBeenCalled();
  });

  it("sem navigator.languages, usa navigator.language", () => {
    vi.stubGlobal("navigator", { languages: [], language: "es-AR" });
    abrir();
    expect(idioma()).toBe("es");
  });

  it("sem navigator nenhum, fica no português e não quebra", async () => {
    vi.stubGlobal("navigator", undefined);
    abrir();
    expect(idioma()).toBe("pt");
    // A tentativa automática de localização termina sem aviso.
    await waitFor(() => expect(screen.getByTestId("detectando")).toHaveTextContent("false"));
    expect(aviso()).toBe("");
  });

  it("com o armazenamento bloqueado, segue o idioma do navegador e a troca vale para a visita", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("bloqueado"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("bloqueado"); });
    vi.stubGlobal("navigator", { languages: ["en-US"] }); // sem geolocalização
    abrir();
    expect(idioma()).toBe("en");
    act(() => ctx.definirIdioma("zh"));
    expect(idioma()).toBe("zh");
    expect(aviso()).toBe(zh.idioma.alterado);
  });
});

describe("troca manual", () => {
  beforeEach(() => window.localStorage.setItem(CHAVE_IDIOMA, "pt"));

  it("ignora um código de idioma inválido", () => {
    abrir();
    act(() => ctx.definirIdioma("xx"));
    expect(idioma()).toBe("pt");
    expect(aviso()).toBe("");
    expect(window.localStorage.getItem(CHAVE_IDIOMA)).toBe("pt");
  });

  it("troca sem anunciar quando pedido", () => {
    abrir();
    act(() => ctx.definirIdioma("en", { anunciar: false }));
    expect(idioma()).toBe("en");
    expect(aviso()).toBe("");
    expect(window.localStorage.getItem(CHAVE_IDIOMA)).toBe("en");
  });

  it("formata datas e números no idioma atual", () => {
    abrir();
    expect(ctx.data("2026-07-16")).toBe("16/07/2026");
    expect(ctx.numero(1234)).toBe("1.234");
  });

  it("useIdioma fora do provedor explica o erro", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => renderHook(() => useIdioma())).toThrow("useIdioma precisa estar dentro de <IdiomaProvider>");
  });
});

describe("detecção pela localização", () => {
  it("na primeira visita pede a localização uma vez e troca para o idioma do país", async () => {
    const getCurrentPosition = comGeolocalizacao(permite);
    respostaDoPais("PT");
    abrir();
    await waitFor(() => expect(idioma()).toBe("pt-pt"));
    expect(getCurrentPosition).toHaveBeenCalledTimes(1);
    expect(window.localStorage.getItem(CHAVE_LOCAL_PEDIDO)).toBe("1");
    expect(window.localStorage.getItem(CHAVE_IDIOMA)).toBe("pt-pt");
  });

  it("não pede de novo se a localização já foi pedida antes", () => {
    window.localStorage.setItem(CHAVE_LOCAL_PEDIDO, "1");
    const getCurrentPosition = comGeolocalizacao(permite);
    abrir();
    expect(getCurrentPosition).not.toHaveBeenCalled();
  });

  it("na primeira visita, se a pessoa negar, fica no idioma do navegador sem aviso", async () => {
    comGeolocalizacao((_ok, erro) => erro({ code: 1 }));
    abrir();
    await waitFor(() => expect(window.localStorage.getItem(CHAVE_LOCAL_PEDIDO)).toBe("1"));
    await waitFor(() => expect(screen.getByTestId("detectando")).toHaveTextContent("false"));
    expect(idioma()).toBe("pt");
    expect(aviso()).toBe("");
  });

  describe("pedida pelo botão", () => {
    beforeEach(() => window.localStorage.setItem(CHAVE_IDIOMA, "en"));

    const detectar = async () => { await act(() => ctx.detectarPorLocal()); };

    it("avisa quando o navegador não tem geolocalização", async () => {
      vi.stubGlobal("navigator", { languages: ["en-US"] });
      abrir();
      await detectar();
      expect(idioma()).toBe("en");
      expect(aviso()).toBe(en.idioma.localIndisponivel);
    });

    it("avisa quando o serviço de geocodificação responde com erro", async () => {
      comGeolocalizacao(permite);
      vi.stubGlobal("fetch", vi.fn(async () => ({ ok: false })));
      abrir();
      await detectar();
      expect(idioma()).toBe("en");
      expect(aviso()).toBe(en.idioma.localIndisponivel);
    });

    it("avisa quando a rede falha", async () => {
      comGeolocalizacao(permite);
      vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("offline"); }));
      abrir();
      await detectar();
      expect(idioma()).toBe("en");
      expect(aviso()).toBe(en.idioma.localIndisponivel);
    });

    it("se a pessoa escolher um idioma enquanto a localização chega, a escolha dela vence", async () => {
      let liberar;
      comGeolocalizacao((ok) => { liberar = () => permite(ok); });
      respostaDoPais("ES");
      abrir();
      let pedido;
      act(() => { pedido = ctx.detectarPorLocal(); });
      expect(screen.getByTestId("detectando")).toHaveTextContent("true");
      act(() => ctx.definirIdioma("hi"));
      await act(async () => { liberar(); await pedido; });
      expect(screen.getByTestId("detectando")).toHaveTextContent("false");
      expect(idioma()).toBe("hi");
      expect(window.localStorage.getItem(CHAVE_IDIOMA)).toBe("hi");
    });
  });
});
