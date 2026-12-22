// @vitest-environment jsdom
// Inicialização do Firebase e o helper track(): o Analytics só liga quando o
// navegador suporta; até lá (ou sem suporte) o track só registra no console.
// O SDK do Firebase é simulado — nenhum teste toca a rede.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const sdk = vi.hoisted(() => ({
  initializeApp: vi.fn(() => ({ nome: "app" })),
  getFirestore: vi.fn(() => ({ nome: "db" })),
  getAnalytics: vi.fn(() => ({ nome: "analytics" })),
  isSupported: vi.fn(),
  logEvent: vi.fn(),
}));

vi.mock("firebase/app", () => ({ initializeApp: sdk.initializeApp }));
vi.mock("firebase/firestore", () => ({ getFirestore: sdk.getFirestore }));
vi.mock("firebase/analytics", () => ({
  getAnalytics: sdk.getAnalytics,
  isSupported: sdk.isSupported,
  logEvent: sdk.logEvent,
}));

let log;

beforeEach(() => {
  vi.resetModules();
  Object.values(sdk).forEach((fn) => fn.mockClear());
  log = vi.spyOn(console, "log").mockImplementation(() => {});
});

afterEach(() => vi.restoreAllMocks());

async function carregar(suporte) {
  sdk.isSupported.mockImplementation(suporte);
  const modulo = await import("./firebase.js");
  await new Promise((r) => setTimeout(r, 0)); // deixa a promessa do isSupported resolver
  return modulo;
}

describe("firebase.js", () => {
  it("inicializa o app com o projeto garapuvu e expõe app e db", async () => {
    const { app, db, default: padrao } = await carregar(() => Promise.resolve(false));
    expect(sdk.initializeApp).toHaveBeenCalledWith(expect.objectContaining({ projectId: "projeto-garapuvu" }));
    expect(sdk.getFirestore).toHaveBeenCalledWith(app);
    expect(db).toEqual({ nome: "db" });
    expect(padrao).toBe(app);
  });

  it("com Analytics suportado, track envia o evento", async () => {
    const { track } = await carregar(() => Promise.resolve(true));
    track("tema_light", { origem: "teste" });
    expect(sdk.logEvent).toHaveBeenCalledWith({ nome: "analytics" }, "tema_light", { origem: "teste" });
    expect(log).not.toHaveBeenCalled();
  });

  it("sem suporte, track só registra no console", async () => {
    const { track } = await carregar(() => Promise.resolve(false));
    track("hero_video");
    expect(sdk.getAnalytics).not.toHaveBeenCalled();
    expect(sdk.logEvent).not.toHaveBeenCalled();
    expect(log).toHaveBeenCalledWith("[analytics]", "hero_video", {});
  });

  it("se a verificação de suporte falhar, segue sem rastreamento", async () => {
    const { track } = await carregar(() => Promise.reject(new Error("sem IndexedDB")));
    track("idioma_en");
    expect(sdk.logEvent).not.toHaveBeenCalled();
    expect(log).toHaveBeenCalledWith("[analytics]", "idioma_en", {});
  });
});
