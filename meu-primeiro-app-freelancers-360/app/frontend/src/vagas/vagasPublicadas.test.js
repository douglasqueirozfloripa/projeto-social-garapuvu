// Testes UNITÁRIOS: projetos publicados → vagas do mapa (localStorage + API + fake).
// TAG: @unitario  → rodar: vitest -t "@unitario"
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  lerPublicadas, salvarPublicada, removerPublicada, cidadeDoEndereco, juntarVagas,
} from "./vagasPublicadas.js";
import { CIDADES } from "./brasil.js";

const CHAVE = "freelavalia_vagas_publicadas";
const DIA = 24 * 60 * 60 * 1000;
const projeto = (campos) => ({
  id: 5, titulo: "Site", descricao: "", contratanteId: 1, status: "aberto",
  area: "tecnologia", cidade: "recife", candidatos: [], ...campos,
});

beforeEach(() => localStorage.clear());
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe("@unitario localStorage das vagas publicadas", () => {
  it("lista vazia quando não há nada (ou o dado está corrompido)", () => {
    expect(lerPublicadas()).toEqual([]);
    localStorage.setItem(CHAVE, "{não é json");
    expect(lerPublicadas()).toEqual([]);
    localStorage.setItem(CHAVE, JSON.stringify({ nao: "lista" }));
    expect(lerPublicadas()).toEqual([]);
  });

  it("salva, atualiza pelo id (mantendo a data da 1ª publicação) e remove", () => {
    salvarPublicada(projeto(), { nome: "Douglas" }, 1000);
    expect(lerPublicadas()).toEqual([expect.objectContaining({ contratoId: 5, empresa: "Douglas", criadaEm: 1000 })]);

    salvarPublicada(projeto({ titulo: "Site novo", area: "marketing" }), {}, 9999);
    const [editada] = lerPublicadas();
    expect(editada).toMatchObject({ titulo: "Site novo", area: "marketing", empresa: "Douglas", criadaEm: 1000 });
    expect(lerPublicadas()).toHaveLength(1);

    salvarPublicada(projeto({ id: 6 }), {}, 2000);
    removerPublicada(5);
    expect(lerPublicadas().map((p) => p.contratoId)).toEqual([6]);
  });

  it("remover aceita id em texto (vem de rota/atributo)", () => {
    salvarPublicada(projeto({ id: 8 }));
    removerPublicada("8");
    expect(lerPublicadas()).toEqual([]);
  });
  it("projeto sem área nem cidade é salvo com textos vazios (nunca undefined)", () => {
    salvarPublicada({ id: 8, titulo: "Logo", contratanteId: 1 }, undefined, 500);
    expect(lerPublicadas()).toEqual([{
      contratoId: 8, titulo: "Logo", descricao: "", area: "", cidade: "",
      contratanteId: 1, empresa: "", criadaEm: 500,
    }]);
  });

  it("localStorage cheio (setItem lança): segue sem cópia e sem erro", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("cota excedida", "QuotaExceededError");
    });
    expect(() => salvarPublicada(projeto(), { nome: "D" }, 1)).not.toThrow();
    expect(salvarPublicada(projeto(), { nome: "D" }, 1)).toHaveLength(1); // devolve a lista mesmo sem gravar
    expect(lerPublicadas()).toEqual([]);
  });

  it("sem window (ex.: renderização no servidor): lê vazio e não tenta gravar", () => {
    vi.stubGlobal("window", undefined);
    expect(lerPublicadas()).toEqual([]);
    expect(() => removerPublicada(5)).not.toThrow();
  });
});

describe("@unitario cidadeDoEndereco", () => {
  it("acha a cidade ignorando acento e maiúsculas", () => {
    expect(cidadeDoEndereco("Florianópolis/SC", CIDADES)).toBe("florianopolis");
    expect(cidadeDoEndereco("rua x, SAO PAULO - SP", CIDADES)).toBe("sao-paulo");
  });
  it("prefere o nome mais longo ('São José dos Campos' e não 'São José')", () => {
    expect(cidadeDoEndereco("Av. X, São José dos Campos/SP", CIDADES)).toBe("sao-jose-dos-campos");
  });
  it("plano B: sigla do estado no fim → maior cidade do estado", () => {
    expect(cidadeDoEndereco("Floripa/SC", CIDADES)).toBe("florianopolis");
    expect(cidadeDoEndereco("Centro - PE", CIDADES)).toBe("recife");
  });
  it("devolve vazio quando não reconhece", () => {
    expect(cidadeDoEndereco("Rua B, 10", CIDADES)).toBe("");
    expect(cidadeDoEndereco("", CIDADES)).toBe("");
    expect(cidadeDoEndereco(undefined, CIDADES)).toBe("");
  });
});

describe("@unitario juntarVagas", () => {
  const fake = [{ id: "v01", titulo: "Fake" }];

  it("ordem: API, depois só-locais, depois fictícias", () => {
    const vagas = juntarVagas({
      projetosApi: [projeto({ id: 1, titulo: "Da API" })],
      publicadas: [{ contratoId: 2, titulo: "Só local", contratanteId: 1, criadaEm: 0 }],
      fake, cidades: CIDADES, agora: 0,
    });
    expect(vagas.map((v) => v.titulo)).toEqual(["Da API", "Só local", "Fake"]);
    expect(vagas[0]).toMatchObject({ id: "proj-1", naApi: true, publicada: true });
    expect(vagas[1]).toMatchObject({ id: "proj-2", naApi: false, publicada: true });
  });

  it("projeto aberto = vaga aberta; já com freelancer = vaga FECHADA", () => {
    const vagas = juntarVagas({
      projetosApi: [projeto({ id: 1 }), projeto({ id: 2, status: "em_aprovacao" }), projeto({ id: 3, status: "concluido" })],
      cidades: CIDADES,
    });
    expect(vagas.map((v) => [v.contratoId, v.status])).toEqual([[1, "aberta"], [2, "fechada"], [3, "fechada"]]);
  });

  it("cópia local (sem status) conta como aberta", () => {
    const [v] = juntarVagas({ projetosApi: null, publicadas: [{ contratoId: 2, titulo: "L", contratanteId: 1 }], cidades: CIDADES });
    expect(v.status).toBe("aberta");
  });

  it("cópia local não duplica o que a API já conhece — e a API decide o status", () => {
    const local = { contratoId: 5, titulo: "Site", contratanteId: 1, empresa: "Douglas", criadaEm: 0 };
    expect(juntarVagas({ projetosApi: [projeto()], publicadas: [local], cidades: CIDADES })).toHaveLength(1);
    const [v] = juntarVagas({ projetosApi: [projeto({ status: "em_andamento" })], publicadas: [local], cidades: CIDADES });
    expect(v).toMatchObject({ status: "fechada", empresa: "Douglas" });
  });

  it("backend reiniciado (mesmo id, outro título) → a cópia local volta a valer", () => {
    const local = { contratoId: 5, titulo: "Meu projeto antigo", contratanteId: 1, criadaEm: 0 };
    const vagas = juntarVagas({ projetosApi: [projeto({ titulo: "Projeto de outra pessoa" })], publicadas: [local], cidades: CIDADES });
    expect(vagas.map((v) => v.titulo)).toEqual(["Projeto de outra pessoa", "Meu projeto antigo"]);
  });

  it("usa nome e data da cópia local quando é o mesmo projeto", () => {
    const local = { contratoId: 5, titulo: "Site", contratanteId: 1, empresa: "Douglas", criadaEm: 0 };
    const [v] = juntarVagas({ projetosApi: [projeto()], publicadas: [local], cidades: CIDADES, agora: 3 * DIA });
    expect(v).toMatchObject({ empresa: "Douglas", publicadaHaDias: 3 });
  });

  it("sem nome do dono e sem cidade: usa 'Contratante #id' e tenta o endereço", () => {
    const [v] = juntarVagas({ projetosApi: [projeto({ cidade: "", endereco: "Manaus/AM" })], cidades: CIDADES });
    expect(v).toMatchObject({ empresa: "Contratante #1", cidade: "manaus", publicadaHaDias: 0 });
  });

  it("API fora (null) não quebra: ficam as locais e as fictícias", () => {
    const vagas = juntarVagas({ projetosApi: null, publicadas: [{ contratoId: 2, titulo: "L", contratanteId: 1 }], fake, cidades: CIDADES });
    expect(vagas.map((v) => v.titulo)).toEqual(["L", "Fake"]);
  });
});
