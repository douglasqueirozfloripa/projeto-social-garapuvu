// Testes UNITÁRIOS da matemática do globo e dos filtros de vagas.
// Funções puras: entrada → saída, sem React nem DOM.
// TAG: @unitario  → rodar: vitest -t "@unitario"
import { describe, it, expect } from "vitest";
import {
  projetar, desprojetar, centroAposZoom, zoomParaCaixa, caminho, graticula, limitarRotacao, GIRO_MAX,
  filtrarVagas, agruparPorCidade, agruparPorEstado, areaDominante, resumoStatus, pctAbertas,
  semSobrepor, numeroBR, contarPorArea, raioDoPonto, textoPublicacao,
} from "./globo.js";
import { CENTRO_BRASIL, CIDADES, CIDADE_POR_ID, ESTADOS, ESTADO_POR_UF, caixaDoEstado } from "./brasil.js";
import { AREAS, VAGAS_DESTAQUE, VAGAS_FAKE, criarSorteio, gerarVagas } from "./vagasFake.js";

// todos os pontos dos 27 estados (o país inteiro)
const PONTOS_BRASIL = ESTADOS.flatMap((e) => e.aneis.flat());

const perto = (a, b) => expect(Math.abs(a - b)).toBeLessThan(1e-6);

describe("@unitario projetar (ortográfica)", () => {
  it("o ponto do centro cai no meio da tela", () => {
    const p = projetar([-52, -14], [-52, -14], 100);
    perto(p.x, 0); perto(p.y, 0);
    expect(p.visivel).toBe(true);
  });

  it("leste fica à direita e norte fica para cima (y do SVG cresce para baixo)", () => {
    expect(projetar([-40, -14], [-52, -14], 100).x).toBeGreaterThan(0);
    expect(projetar([-52, 0], [-52, -14], 100).y).toBeLessThan(0);
  });

  it("um ponto a 90° do centro encosta na borda do globo", () => {
    const p = projetar([90, 0], [0, 0], 100);
    perto(p.x, 100);
  });

  it("o lado oposto do planeta não é visível", () => {
    expect(projetar([128, 14], [-52, -14], 100).visivel).toBe(false);
  });
});

describe("@unitario caminho e graticula", () => {
  it("fecha o polígono com Z quando todos os pontos aparecem", () => {
    const d = caminho([[-50, -10], [-45, -10], [-45, -15]], CENTRO_BRASIL, 100, true);
    expect(d.startsWith("M")).toBe(true);
    expect(d.endsWith("Z")).toBe(true);
    expect(d.match(/L/g)).toHaveLength(2);
  });

  it("recomeça a linha (novo M) depois de um trecho escondido e não fecha", () => {
    const d = caminho([[-50, -10], [130, 10], [-45, -15]], CENTRO_BRASIL, 100, true);
    expect(d.match(/M/g)).toHaveLength(2);
    expect(d.endsWith("Z")).toBe(false);
  });

  it("devolve vazio quando nada está visível", () => {
    expect(caminho([[128, 14]], CENTRO_BRASIL, 100)).toBe("");
  });

  it("todos os estados aparecem inteiros (polígono fechado) no centro padrão", () => {
    for (const e of ESTADOS) {
      for (const anel of e.aneis) expect(caminho(anel, CENTRO_BRASIL, 100, true).endsWith("Z")).toBe(true);
    }
  });

  it("passo menor desenha mais linhas na rede", () => {
    expect(graticula(CENTRO_BRASIL, 100, 5).length).toBeGreaterThan(graticula(CENTRO_BRASIL, 100, 15).length);
  });
});

describe("@unitario limitarRotacao", () => {
  it("não mexe numa rotação dentro do limite", () => {
    expect(limitarRotacao([-50, -10])).toEqual([-50, -10]);
  });

  it("prende longitude e latitude no máximo permitido", () => {
    const [cLon, cLat] = CENTRO_BRASIL;
    expect(limitarRotacao([100, 80])).toEqual([cLon + GIRO_MAX.lon, cLat + GIRO_MAX.lat]);
    expect(limitarRotacao([-170, -80])).toEqual([cLon - GIRO_MAX.lon, cLat - GIRO_MAX.lat]);
  });

  it("no giro máximo o Brasil inteiro continua na face visível", () => {
    const [cLon, cLat] = CENTRO_BRASIL;
    for (const centro of [
      [cLon + GIRO_MAX.lon, cLat + GIRO_MAX.lat], [cLon - GIRO_MAX.lon, cLat - GIRO_MAX.lat],
      [cLon + GIRO_MAX.lon, cLat - GIRO_MAX.lat], [cLon - GIRO_MAX.lon, cLat + GIRO_MAX.lat],
    ]) {
      expect(PONTOS_BRASIL.every((p) => projetar(p, centro, 1).visivel)).toBe(true);
    }
  });
});

const vagas = [
  { id: "a", area: "tecnologia", cidade: "recife" },
  { id: "b", area: "tecnologia", cidade: "manaus" },
  { id: "c", area: "eventos", cidade: "recife" },
  { id: "d", area: "vendas", cidade: "belem" },
];

describe("@unitario filtros de vagas", () => {
  it("'todas' não filtra nada", () => {
    expect(filtrarVagas(vagas, { area: "todas" })).toHaveLength(4);
    expect(filtrarVagas(vagas)).toHaveLength(4);
  });

  it("filtra por área e por cidade ao mesmo tempo", () => {
    expect(filtrarVagas(vagas, { area: "tecnologia" }).map((v) => v.id)).toEqual(["a", "b"]);
    expect(filtrarVagas(vagas, { area: "tecnologia", cidade: "recife" }).map((v) => v.id)).toEqual(["a"]);
  });

  it("agrupa por cidade, maior primeiro e empate em ordem alfabética", () => {
    const grupos = agruparPorCidade(vagas, CIDADES).map((g) => [g.cidade.id, g.total]);
    expect(grupos).toEqual([["recife", 2], ["belem", 1], ["manaus", 1]]);
    // sem status = conta como aberta; e guarda quantas por área
    expect(agruparPorCidade(vagas, CIDADES)[0]).toMatchObject({ abertas: 2, areas: { tecnologia: 1, eventos: 1 } });
  });

  it("cidade sem vaga não vira pino", () => {
    expect(agruparPorCidade([], CIDADES)).toEqual([]);
  });

  it("conta por área, incluindo o total", () => {
    expect(contarPorArea(vagas, AREAS)).toEqual({
      todas: 4, tecnologia: 2, marketing: 0, vendas: 1, eventos: 1, publicidade: 0,
    });
  });
});

describe("@unitario dados fictícios", () => {
  it("só existem vagas das cinco áreas atendidas", () => {
    const ids = new Set(AREAS.map((a) => a.id));
    expect(VAGAS_FAKE.every((v) => ids.has(v.area))).toBe(true);
  });

  it("toda vaga aponta para uma cidade conhecida e tem id único", () => {
    const cidades = new Set(CIDADES.map((c) => c.id));
    expect(VAGAS_FAKE.every((v) => cidades.has(v.cidade))).toBe(true);
    expect(new Set(VAGAS_FAKE.map((v) => v.id)).size).toBe(VAGAS_FAKE.length);
  });

  it("toda área tem pelo menos uma vaga (a demonstração não fica vazia)", () => {
    const totais = contarPorArea(VAGAS_FAKE, AREAS);
    expect(AREAS.every((a) => totais[a.id] > 0)).toBe(true);
  });
});

describe("@unitario textos e tamanhos", () => {
  it("ponto cresce com o total e com o zoom, mas fica entre 1,5 e 12", () => {
    expect(raioDoPonto(0)).toBe(1.5);
    expect(raioDoPonto(100)).toBeGreaterThan(raioDoPonto(4));
    expect(raioDoPonto(50, 4)).toBeGreaterThan(raioDoPonto(50, 1));
    expect(raioDoPonto(100000, 12)).toBe(12);
  });

  it("número com milhar brasileiro", () => {
    expect(numeroBR(9220)).toBe("9.220");
    expect(numeroBR(7)).toBe("7");
  });

  it("data de publicação em português", () => {
    expect(textoPublicacao(0)).toBe("hoje");
    expect(textoPublicacao(1)).toBe("há 1 dia");
    expect(textoPublicacao(5)).toBe("há 5 dias");
  });
});

describe("@unitario zoom e enquadramento", () => {
  it("desprojetar desfaz projetar (ida e volta)", () => {
    const centro = [-48, -20];
    for (const ponto of [[-46.6, -23.5], [-60, -3], [-35, -8], [-48, -20]]) {
      const { x, y } = projetar(ponto, centro, 300);
      const [lon, lat] = desprojetar(x, y, centro, 300);
      expect(lon).toBeCloseTo(ponto[0], 6);
      expect(lat).toBeCloseTo(ponto[1], 6);
    }
  });

  it("desprojetar fora do disco do globo devolve null", () => {
    expect(desprojetar(200, 0, CENTRO_BRASIL, 100)).toBeNull();
  });

  it("zoom no cursor: o centro anda em direção ao ponto, mais quanto maior o fator", () => {
    expect(centroAposZoom([0, 0], [10, -10], 2)).toEqual([5, -5]);
    expect(centroAposZoom([0, 0], [10, -10], 1)).toEqual([0, 0]);
    expect(centroAposZoom([0, 0], [10, 0], 4)[0]).toBeCloseTo(7.5);
  });

  it("o ponto sob o cursor fica (quase) parado depois do zoom", () => {
    const centro = [-50, -15];
    const cursor = [60, -40];
    const ponto = desprojetar(cursor[0], cursor[1], centro, 165);
    const novo = centroAposZoom(centro, ponto, 2);
    const depois = projetar(ponto, novo, 330);
    expect(Math.hypot(depois.x - cursor[0], depois.y - cursor[1])).toBeLessThan(4);
  });

  it("estado pequeno pede mais zoom que estado grande, dentro dos limites", () => {
    const am = zoomParaCaixa(caixaDoEstado(ESTADO_POR_UF.AM));
    const se = zoomParaCaixa(caixaDoEstado(ESTADO_POR_UF.SE));
    expect(se).toBeGreaterThan(am);
    expect(am).toBeGreaterThanOrEqual(1);
    expect(zoomParaCaixa([0, 0, 0.01, 0.01])).toBe(12);
    expect(zoomParaCaixa([-100, -60, 20, 40])).toBe(1);
    expect(zoomParaCaixa([0, 0, 0.01, 0.01], { max: 40 })).toBe(40);
  });

  it("caixa do estado contém o centro dele", () => {
    for (const e of ESTADOS) {
      const [o, s2, l, n] = caixaDoEstado(e);
      expect(e.centro[0]).toBeGreaterThanOrEqual(o);
      expect(e.centro[0]).toBeLessThanOrEqual(l);
      expect(e.centro[1]).toBeGreaterThanOrEqual(s2);
      expect(e.centro[1]).toBeLessThanOrEqual(n);
    }
  });
});

describe("@unitario estados, status e percentuais", () => {
  const ufDe = (id) => CIDADE_POR_ID[id]?.uf || null;
  const lista = [
    { cidade: "recife", area: "tecnologia", status: "aberta" },
    { cidade: "recife", area: "eventos", status: "fechada" },
    { cidade: "salvador", area: "vendas", status: "aberta" },
    { cidade: "salvador", area: "vendas", status: "aberta" },
    { cidade: "salvador", area: "vendas", status: "fechada" },
  ];

  it("filtro por estado sem o tradutor cidade→UF não casa nenhuma vaga", () => {
    const lista = [{ id: "a", cidade: "recife", area: "tecnologia", status: "aberta" }];
    expect(filtrarVagas(lista, { uf: "PE" })).toEqual([]);
    expect(filtrarVagas(lista, { uf: "PE", ufDaCidade: () => "PE" })).toHaveLength(1);
  });

  it("filtra por status e por estado", () => {
    expect(filtrarVagas(lista, { status: "fechada" })).toHaveLength(2);
    expect(filtrarVagas(lista, { uf: "BA", ufDaCidade: ufDe })).toHaveLength(3);
    expect(filtrarVagas(lista, { uf: "BA", status: "aberta", ufDaCidade: ufDe })).toHaveLength(2);
  });

  it("agrupa por estado com total e abertas", () => {
    const grupos = agruparPorEstado(lista, ESTADOS, ufDe);
    expect(grupos.map((g) => [g.estado.uf, g.total, g.abertas])).toEqual([["BA", 3, 2], ["PE", 2, 1]]);
  });

  it("vaga em cidade desconhecida não entra em estado nenhum", () => {
    expect(agruparPorEstado([{ cidade: "lugar-nenhum" }], ESTADOS, ufDe)).toEqual([]);
  });

  it("resumo: percentuais inteiros que sempre somam 100", () => {
    const r = resumoStatus(lista);
    expect(r).toEqual({ total: 5, abertas: 3, fechadas: 2, pctAbertas: 60, pctFechadas: 40 });
    const tres = resumoStatus([{ status: "aberta" }, { status: "aberta" }, { status: "fechada" }]);
    expect(tres.pctAbertas + tres.pctFechadas).toBe(100);
    expect(resumoStatus([])).toEqual({ total: 0, abertas: 0, fechadas: 0, pctAbertas: 0, pctFechadas: 0 });
  });

  it("% de abertas de um grupo", () => {
    expect(pctAbertas({ total: 3, abertas: 2 })).toBe(67);
    expect(pctAbertas({ total: 0, abertas: 0 })).toBe(0);
  });

  it("área dominante (empate fica com a primeira da ordem)", () => {
    expect(areaDominante({ vendas: 3, eventos: 1 }, ["tecnologia", "vendas", "eventos"])).toBe("vendas");
    expect(areaDominante({ vendas: 2, eventos: 2 }, ["eventos", "vendas"])).toBe("eventos");
    expect(areaDominante({}, ["tecnologia"])).toBeNull();
  });
});

describe("@unitario semSobrepor (rótulos do mapa)", () => {
  const item = (id, x, y, w = 10, h = 10) => ({ id, caixa: { x, y, w, h } });

  it("aceita na ordem e pula quem bate em alguém já aceito", () => {
    const aceitos = semSobrepor([item("a", 0, 0), item("b", 5, 5), item("c", 20, 0)]);
    expect(aceitos.map((i) => i.id)).toEqual(["a", "c"]);
  });

  it("respeita o máximo", () => {
    expect(semSobrepor([item("a", 0, 0), item("b", 20, 0), item("c", 40, 0)], 2)).toHaveLength(2);
  });

  it("caixas que só encostam não contam como sobreposição", () => {
    expect(semSobrepor([item("a", 0, 0), item("b", 10, 0)])).toHaveLength(2);
  });
});

describe("@unitario gerador de vagas", () => {
  it("mesma semente → mesmos dados; outra semente → outros", () => {
    expect(gerarVagas(CIDADES.slice(0, 3), 7)).toEqual(gerarVagas(CIDADES.slice(0, 3), 7));
    expect(gerarVagas(CIDADES.slice(0, 3), 7)).not.toEqual(gerarVagas(CIDADES.slice(0, 3), 8));
    const s = criarSorteio(1);
    const n = s();
    expect(n).toBeGreaterThanOrEqual(0);
    expect(n).toBeLessThan(1);
  });

  it("cada cidade fica com exatamente `vagas` vagas (destaque + geradas)", () => {
    const porCidade = {};
    for (const v of VAGAS_FAKE) porCidade[v.cidade] = (porCidade[v.cidade] || 0) + 1;
    for (const c of CIDADES) expect(porCidade[c.id] || 0).toBe(c.vagas);
  });

  it("tem abertas E fechadas, com maioria aberta", () => {
    const { pctAbertas: abertas } = resumoStatus(VAGAS_FAKE);
    expect(abertas).toBeGreaterThan(50);
    expect(abertas).toBeLessThan(80);
  });

  it("as vagas em destaque estão todas abertas", () => {
    expect(VAGAS_DESTAQUE.every((v) => v.status === "aberta")).toBe(true);
  });
});

describe("@unitario geografia gerada", () => {
  it("27 estados, cada um com sigla, nome, centro e pelo menos um anel", () => {
    expect(ESTADOS).toHaveLength(27);
    for (const e of ESTADOS) {
      expect(e.uf).toMatch(/^[A-Z]{2}$/);
      expect(e.aneis.length).toBeGreaterThan(0);
      expect(e.aneis.every((a) => a.length >= 4)).toBe(true);
    }
  });

  it("todas as capitais estão nas cidades e toda cidade aponta para um estado", () => {
    expect(CIDADES.filter((c) => c.capital)).toHaveLength(27);
    expect(CIDADES.every((c) => ESTADO_POR_UF[c.uf])).toBe(true);
    expect(new Set(CIDADES.map((c) => c.id)).size).toBe(CIDADES.length);
  });

  it("cidades vêm da maior para a menor (o form e a busca por endereço contam com isso)", () => {
    for (let i = 1; i < CIDADES.length; i += 1) expect(CIDADES[i - 1].vagas).toBeGreaterThanOrEqual(CIDADES[i].vagas);
  });
});

// Regra de dados que o formulário de projetos usa ao trocar de estado (ele
// escolhe a 1ª cidade do novo estado): todo estado do seletor precisa ter cidade.
describe("@unitario dados do Brasil", () => {
  it("todo estado tem ao menos uma cidade cadastrada", () => {
    const semCidade = ESTADOS.filter((e) => !CIDADES.some((c) => c.uf === e.uf));
    expect(semCidade).toEqual([]);
    expect(ESTADOS).toHaveLength(27);
  });
});
