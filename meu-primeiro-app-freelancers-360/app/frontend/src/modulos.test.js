// Testes UNITÁRIOS do catálogo de módulos (menu + atalhos do painel).
// TAG: @unitario  → rodar: vitest -t "@unitario"
import { describe, it, expect } from "vitest";
import { MODULOS, MODULO_INICIAL, rotuloDoModulo } from "./modulos.js";

const modulo = (id) => MODULOS.find((m) => m.id === id);

describe("@unitario modulos.js", () => {
  it("o módulo inicial existe no catálogo e não tem atalho para si mesmo", () => {
    expect(modulo(MODULO_INICIAL)).toBeDefined();
    expect(modulo(MODULO_INICIAL).atalho).toBe(false);
  });

  it("ids são únicos (viram data-testid e chave das abas)", () => {
    const ids = MODULOS.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("toda descrição é um texto, para os dois papéis", () => {
    for (const m of MODULOS) {
      for (const papel of ["contratante", "freelancer"]) {
        expect(m.descricao(papel)).toEqual(expect.any(String));
        expect(m.descricao(papel).length).toBeGreaterThan(0);
      }
    }
    expect(modulo("inicio").descricao("contratante")).toMatch(/Visão geral/);
  });

  it("rotuloDoModulo devolve o nome legível do módulo", () => {
    expect(rotuloDoModulo("vagas")).toBe("Vagas no Brasil");
    expect(rotuloDoModulo("perfil")).toBe("Meu perfil");
  });

  it("rotuloDoModulo devolve o próprio id quando o módulo não existe", () => {
    expect(rotuloDoModulo("desconhecido")).toBe("desconhecido");
  });
});
