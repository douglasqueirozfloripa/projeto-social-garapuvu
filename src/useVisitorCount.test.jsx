// @vitest-environment jsdom
// Contador de visitantes: incrementa uma vez por navegador e acompanha o total
// em tempo real. O Firestore é simulado — nenhum teste toca a rede.

import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const fs = vi.hoisted(() => ({
  db: { nome: "db-falso" },
  doc: vi.fn(() => "ref-visitas"),
  increment: vi.fn((n) => ({ incremento: n })),
  setDoc: vi.fn(),
  onSnapshot: vi.fn(),
  cancelar: vi.fn(),
}));

vi.mock("./firebase.js", () => ({
  get db() { return fs.db; },
}));
vi.mock("firebase/firestore", () => ({
  doc: fs.doc,
  increment: fs.increment,
  setDoc: fs.setDoc,
  onSnapshot: fs.onSnapshot,
}));

import useVisitorCount from "./useVisitorCount.js";

let aoMudar;
let aoFalhar;

beforeEach(() => {
  window.localStorage.clear();
  fs.db = { nome: "db-falso" };
  fs.setDoc.mockReset().mockResolvedValue();
  fs.cancelar.mockReset();
  fs.onSnapshot.mockReset().mockImplementation((_ref, ok, erro) => {
    aoMudar = ok;
    aoFalhar = erro;
    return fs.cancelar;
  });
});

afterEach(() => vi.restoreAllMocks());

const snapshot = (dados) => ({ exists: () => dados !== undefined, data: () => dados });

describe("useVisitorCount", () => {
  it("na primeira visita incrementa o total e grava a trava no navegador", async () => {
    renderHook(() => useVisitorCount());
    expect(fs.doc).toHaveBeenCalledWith(fs.db, "stats", "visits");
    expect(fs.setDoc).toHaveBeenCalledWith("ref-visitas", { count: { incremento: 1 } }, { merge: true });
    await waitFor(() => expect(window.localStorage.getItem("gp_visited")).toBe("1"));
  });

  it("não conta de novo quem já visitou", () => {
    window.localStorage.setItem("gp_visited", "1");
    renderHook(() => useVisitorCount());
    expect(fs.setDoc).not.toHaveBeenCalled();
    expect(fs.onSnapshot).toHaveBeenCalled();
  });

  it("acompanha o total em tempo real", () => {
    const { result } = renderHook(() => useVisitorCount());
    expect(result.current).toBeNull();
    act(() => aoMudar(snapshot({ count: 42 })));
    expect(result.current).toBe(42);
    act(() => aoMudar(snapshot({ count: 43 })));
    expect(result.current).toBe(43);
  });

  it("documento inexistente vale zero; valor não numérico é ignorado", () => {
    const { result } = renderHook(() => useVisitorCount());
    act(() => aoMudar(snapshot(undefined)));
    expect(result.current).toBe(0);
    act(() => aoMudar(snapshot({ count: "muitos" })));
    expect(result.current).toBe(0);
  });

  it("um erro na escuta esconde o contador", () => {
    const { result } = renderHook(() => useVisitorCount());
    act(() => aoMudar(snapshot({ count: 7 })));
    act(() => aoFalhar(new Error("sem permissão")));
    expect(result.current).toBeNull();
  });

  it("falha ao incrementar não grava a trava (tenta de novo na próxima visita)", async () => {
    fs.setDoc.mockRejectedValue(new Error("offline"));
    renderHook(() => useVisitorCount());
    await act(async () => {});
    expect(window.localStorage.getItem("gp_visited")).toBeNull();
  });

  it("segue funcionando com o armazenamento bloqueado", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("bloqueado"); });
    const gravar = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("bloqueado"); });
    renderHook(() => useVisitorCount());
    expect(fs.setDoc).toHaveBeenCalled();
    await waitFor(() => expect(gravar).toHaveBeenCalled());
  });

  it("ao desmontar, cancela a escuta e ignora atualizações atrasadas", () => {
    const { result, unmount } = renderHook(() => useVisitorCount());
    unmount();
    expect(fs.cancelar).toHaveBeenCalled();
    aoMudar(snapshot({ count: 99 }));
    aoFalhar(new Error("tarde demais"));
    expect(result.current).toBeNull();
  });

  it("sem Firestore disponível não faz nada", () => {
    fs.db = null;
    const { result } = renderHook(() => useVisitorCount());
    expect(result.current).toBeNull();
    expect(fs.onSnapshot).not.toHaveBeenCalled();
  });
});
