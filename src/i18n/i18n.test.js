// Testes das traduções e da detecção de idioma.
//
//   npm test            (roda uma vez)
//   npm run test:watch  (fica observando)
//
// O português (pt.js) é a referência. Os outros idiomas precisam ter a mesma
// estrutura, os mesmos marcadores, nenhum texto esquecido em português e as
// convenções de escrita de cada língua — o que deixa a leitura fluida para quem
// é nativo.

import { describe, expect, it } from "vitest";
import pt from "./locales/pt.js";
import en from "./locales/en.js";
import es from "./locales/es.js";
import zh from "./locales/zh.js";
import hi from "./locales/hi.js";
import ptGw from "./locales/pt-gw.js";
import ptPt from "./locales/pt-pt.js";
import pov from "./locales/pov.js";
import {
  CODIGOS,
  IDIOMAS,
  arredondarCoordenada,
  dadosDoIdioma,
  idiomaDoNavegador,
  idiomaDoPais,
  idiomaInicial,
  urlGeocodificacao,
} from "./idiomas.js";
import { duracaoCurta, duracaoExtenso, formatar, formatarData, plural } from "./formatar.js";
import { ENCONTROS, MILESTONES, MODULES, PRACTICE_CASES, STATS } from "../dados.js";

const TRADUCOES = { "pt-gw": ptGw, "pt-pt": ptPt, pov, en, es, zh, hi };
const TRADUCOES_FORANEAS = { en, es, zh, hi };
const TRADUCOES_NAO_PORTUGUESAS = { ...TRADUCOES_FORANEAS, pov };
const TODOS = { pt, ...TRADUCOES };

// ─── utilitários ────────────────────────────────────────────────────────────

// Lista [caminho, texto] de todas as frases de um arquivo de idioma.
function frases(obj, caminho = "") {
  if (typeof obj === "string") return [[caminho, obj]];
  if (Array.isArray(obj)) return obj.flatMap((v, i) => frases(v, `${caminho}[${i}]`));
  return Object.entries(obj).flatMap(([k, v]) => frases(v, caminho ? `${caminho}.${k}` : k));
}

function pegar(obj, caminho) {
  return caminho
    .replace(/\[(\d+)\]/g, ".$1")
    .split(".")
    .reduce((o, k) => (o == null ? o : o[k]), obj);
}

// Diferenças de forma entre dois objetos (chaves, tamanhos de lista, tipos).
function diferencasDeForma(ref, alvo, caminho = "") {
  if (typeof ref === "string") {
    return typeof alvo === "string" ? [] : [`${caminho}: esperado texto`];
  }
  if (Array.isArray(ref)) {
    if (!Array.isArray(alvo)) return [`${caminho}: esperado lista`];
    if (ref.length !== alvo.length) return [`${caminho}: ${alvo.length} itens, esperado ${ref.length}`];
    return ref.flatMap((v, i) => diferencasDeForma(v, alvo[i], `${caminho}[${i}]`));
  }
  if (!alvo || typeof alvo !== "object") return [`${caminho}: esperado objeto`];
  const a = Object.keys(ref).sort();
  const b = Object.keys(alvo).sort();
  const faltam = a.filter((k) => !b.includes(k)).map((k) => `${caminho}.${k}: falta`);
  const sobram = b.filter((k) => !a.includes(k)).map((k) => `${caminho}.${k}: sobra`);
  return [
    ...faltam,
    ...sobram,
    ...a.filter((k) => b.includes(k)).flatMap((k) => diferencasDeForma(ref[k], alvo[k], `${caminho}.${k}`)),
  ];
}

const marcadores = (s) => (s.match(/\{\w+\}/g) ?? []).sort();

// Nomes próprios e de ferramentas que podem (e devem) aparecer iguais em
// qualquer idioma. São removidos antes de procurar português esquecido.
const NOMES_PROPRIOS = [
  "Comunidade QA Guardiões", "QA Guardiões", "Guardiões", "Acessa Aí", "Ervas do Brasil",
  "IA na Prática", "Garapuvu", "Florianópolis", "Douglas Adriano Queiroz",
  "Abner Matheus de Andrade", "Certified Tester Foundation Level",
];
// Tira nomes próprios e marcadores {…} (o nome do marcador é código, não texto).
const semNomesProprios = (s) =>
  NOMES_PROPRIOS.reduce((t, n) => t.split(n).join(" "), s).replace(/\{\w+\}/g, " ");

// Termos técnicos que não se traduzem: se o português cita, a tradução também.
const TERMOS_FIXOS = [
  "CTFL", "Playwright", "Cypress", "Selenium", "NVDA", "WCAG", "Salesforce", "GarageBand",
  "Apex", "SonarQube", "ESLint", "OWASP ZAP", "Flutter", "Unity", "Python", "pytest",
  "GitHub", "Vercel", "Postman", "Kanban", "Scrum", "Claude", "Jest", "LWC", "SOQL",
  "Trailhead", "Lighthouse", "Gitleaks", "FreeLancer360", "Google Meet", "WhatsApp",
];

const CJK = /[一-鿿]/;
const DEVANAGARI = /[ऀ-ॿ]/;

// ─── estrutura ──────────────────────────────────────────────────────────────

describe("estrutura das traduções", () => {
  it.each(Object.keys(TRADUCOES))("%s tem as mesmas chaves, listas e tipos do português", (codigo) => {
    expect(diferencasDeForma(pt, TRADUCOES[codigo])).toEqual([]);
  });

  it.each(Object.keys(TODOS))("%s não tem frase vazia", (codigo) => {
    const vazias = frases(TODOS[codigo]).filter(([, s]) => !s.trim()).map(([c]) => c);
    expect(vazias).toEqual([]);
  });

  it.each(Object.keys(TRADUCOES))("%s mantém os mesmos marcadores {…} de cada frase", (codigo) => {
    const erradas = frases(pt)
      .filter(([c, s]) => marcadores(s).join() !== marcadores(pegar(TRADUCOES[codigo], c) ?? "").join())
      .map(([c]) => c);
    expect(erradas).toEqual([]);
  });

  it.each(Object.keys(TODOS))("%s não tem chaves {…} malformadas", (codigo) => {
    const ruins = frases(TODOS[codigo]).filter(([, s]) => /\{[^}\w]|\{\w+[^}\w]/.test(s.replace(/\{\w+\}/g, "")));
    expect(ruins.map(([c]) => c)).toEqual([]);
  });
});

describe("todo conteúdo da página tem texto em todos os idiomas", () => {
  it.each(Object.keys(TODOS))("%s cobre todos os encontros, módulos, cases e marcos", (codigo) => {
    const t = TODOS[codigo];
    for (const e of ENCONTROS) expect(t.encontros[e.numero], `encontro ${e.numero}`).toBeDefined();
    for (const m of MODULES) expect(t.modulos[m.slug], `módulo ${m.slug}`).toBeDefined();
    for (const c of PRACTICE_CASES) {
      expect(t.cases[c.id], `case ${c.id}`).toBeDefined();
      expect(t.cases[c.id].resources).toHaveLength(c.resources?.length ?? 0);
    }
    expect(t.stats.itens).toHaveLength(STATS.length);
    expect(t.marcos.periodos).toHaveLength(MILESTONES.length);
    MILESTONES.forEach((p, i) => {
      expect(t.marcos.periodos[i].items).toHaveLength(p.items.length);
      p.items.forEach((item, j) => {
        const texto = t.marcos.periodos[i].items[j];
        if (item.challengeUrl) expect(texto.challengeLinkText, `marco ${i}.${j}`).toBeTruthy();
        if (item.link) expect(texto.linkText, `marco ${i}.${j}`).toBeTruthy();
      });
    });
  });

  it("não sobra texto para algo que não existe mais na página", () => {
    expect(Object.keys(pt.encontros).sort()).toEqual(ENCONTROS.map((e) => e.numero).sort());
    expect(Object.keys(pt.modulos).sort()).toEqual(MODULES.map((m) => m.slug).sort());
    expect(Object.keys(pt.cases).sort()).toEqual(PRACTICE_CASES.map((c) => c.id).sort());
  });

  it.each(Object.keys(TODOS))("%s mantém o número do módulo no rótulo (os testes de interface buscam por ele)", (codigo) => {
    for (const slug of ["01", "02", "03", "04", "05", "06"]) {
      expect(TODOS[codigo].modulos[slug].rotulo).toContain(slug);
    }
  });
});

// ─── nada esquecido em português ────────────────────────────────────────────

describe("nada ficou sem traduzir", () => {
  it.each(Object.keys(TRADUCOES_NAO_PORTUGUESAS))("%s não repete frases longas do português", (codigo) => {
    const iguais = frases(pt)
      // Só conta o que sobra sem nomes próprios e termos técnicos: "LinkedIn de
      // Abner Matheus de Andrade" é igual em espanhol e está certo.
      .filter(([c, s]) => {
        const resto = TERMOS_FIXOS.concat("LinkedIn", "CTFL")
          .reduce((t, n) => t.split(n).join(" "), semNomesProprios(s))
          .replace(/[^\p{L}]+/gu, " ").trim();
        return resto.split(" ").length >= 4 && pegar(TRADUCOES[codigo], c) === s;
      })
      .map(([c]) => c);
    expect(iguais).toEqual([]);
  });

  it.each(Object.keys(TRADUCOES_FORANEAS))("%s não tem marcas do português fora dos nomes próprios", (codigo) => {
    const suspeitas = frases(TRADUCOES_FORANEAS[codigo])
      .filter(([, s]) => /[çãõ]|\bnão\b|\bvocê\b|\bencontros?\b|\baulas?\b/i.test(semNomesProprios(s)))
      .map(([c, s]) => `${c}: ${s}`);
    expect(suspeitas).toEqual([]);
  });

  it("chinês: toda frase com texto corrido está em caracteres chineses", () => {
    const semChines = frases(zh)
      .filter(([, s]) => /\s/.test(semNomesProprios(s).trim()) && semNomesProprios(s).trim().length > 24)
      .filter(([, s]) => !CJK.test(s))
      .map(([c, s]) => `${c}: ${s}`);
    expect(semChines).toEqual([]);
  });

  it("hindi: toda frase com texto corrido está em devanágari", () => {
    const semDevanagari = frases(hi)
      .filter(([, s]) => /\s/.test(semNomesProprios(s).trim()) && semNomesProprios(s).trim().length > 24)
      .filter(([, s]) => !DEVANAGARI.test(s))
      .map(([c, s]) => `${c}: ${s}`);
    expect(semDevanagari).toEqual([]);
  });

  it.each(Object.keys(TRADUCOES))("%s preserva nomes de ferramentas e certificações citados", (codigo) => {
    const perdidos = [];
    for (const [c, s] of frases(pt)) {
      const traducao = pegar(TRADUCOES[codigo], c) ?? "";
      for (const termo of TERMOS_FIXOS) {
        if (s.includes(termo) && !traducao.includes(termo)) perdidos.push(`${c}: ${termo}`);
      }
    }
    expect(perdidos).toEqual([]);
  });
});

// ─── leitura fluida: convenções de cada língua ──────────────────────────────

describe("convenções de escrita de cada idioma", () => {
  it("chinês usa pontuação de largura total junto do texto chinês", () => {
    const ruins = frases(zh)
      .filter(([, s]) => /[一-鿿][,;:!?](?!\d)|[一-鿿]\.(\s|$)/.test(s))
      .map(([c, s]) => `${c}: ${s}`);
    expect(ruins).toEqual([]);
  });

  it("hindi termina frases com ‘।’, não com ponto final", () => {
    // Abreviações curtas ("घं.", "मि.") levam ponto normalmente; palavras não.
    const ruins = frases(hi)
      .filter(([, s]) => /[\u0900-\u097F]{3,}\.(\s|$)/.test(s))
      .map(([c, s]) => `${c}: ${s}`);
    expect(ruins).toEqual([]);
  });

  it("hindi usa algarismos arábicos (0–9), não devanágari", () => {
    const ruins = frases(hi).filter(([, s]) => /[०-९]/.test(s)).map(([c]) => c);
    expect(ruins).toEqual([]);
  });

  it("espanhol é neutro (sem vosotros) e abre perguntas e exclamações", () => {
    const ruins = frases(es)
      .filter(([, s]) => /\b(vosotros|vuestr[oa]s?|podéis|tenéis|queréis|sabéis)\b/i.test(s)
        || (/[^¿]*\?/.test(s) && !s.includes("¿"))
        || (/!/.test(s) && !s.includes("¡")))
      .map(([c, s]) => `${c}: ${s}`);
    expect(ruins).toEqual([]);
  });

  it("espanhol não usa falsos cognatos comuns do português", () => {
    const ruins = frases(es)
      .filter(([, s]) => /\b(encuentros? (de|del) curso|aplicativo|planilla de cálculo|desenvolvimiento|exclusivamente gratuito)\b/i.test(s))
      .map(([c, s]) => `${c}: ${s}`);
    expect(ruins).toEqual([]);
  });

  it("inglês não traz construções calcadas do português", () => {
    const ruins = frases(en)
      .filter(([, s]) => /\b(from the (zero|scratch zero)|realized (the )?(class|session)|in the next session the learnings|the same project's own)\b/i.test(s))
      .map(([c, s]) => `${c}: ${s}`);
    expect(ruins).toEqual([]);
  });

  it("português de Portugal usa vocabulário europeu em vez de PT-BR", () => {
    const texto = frases(ptPt).map(([, s]) => s).join(" ");
    expect(texto).not.toMatch(/\b(e-mails conectados|Meu primeiro app|bugs funcionais|Pular o vídeo)\b/i);
    expect(ptPt.hero.participar).toBe("Quero participar na próxima edição");
    expect(ptPt.comoFunciona.itens[2][1]).toContain("ligação à Internet");
  });

  it.each(Object.keys(TRADUCOES_FORANEAS))("%s informa o fuso horário das aulas", (codigo) => {
    const horario = TRADUCOES[codigo].comoFunciona.itens[0][1];
    expect(horario).toMatch(/UTC\s?[−-]\s?3/);
  });

  it.each(Object.keys(TRADUCOES))("%s avisa que as aulas são em português", (codigo) => {
    const aviso = TRADUCOES[codigo].idioma.avisoAulas;
    const palavra = {
      "pt-gw": /português do Brasil/i,
      "pt-pt": /português do Brasil/i,
      pov: /portug[eê]s di Brasil/i,
      en: /Brazilian Portuguese/i,
      es: /portugués de Brasil/i,
      zh: /巴西葡萄牙语/,
      hi: /ब्राज़ीलियाई पुर्तगाली/,
    }[codigo];
    expect(aviso).toMatch(palavra);
  });

  it("o aviso do português do Brasil identifica claramente aulas ao vivo e vídeos", () => {
    expect(pt.idioma.avisoAulas).toBe("As aulas ao vivo e os vídeos são em português do Brasil.");
  });

  it.each(Object.keys(TODOS))("%s: frases não passam de 60 palavras (leitura confortável)", (codigo) => {
    const longas = frases(TODOS[codigo])
      .flatMap(([c, s]) => s.split(/(?<=[.!?。！？।])\s*/).map((f) => [c, f]))
      .filter(([, f]) => f.split(/\s+/).length > 60)
      .map(([c]) => c);
    expect(longas).toEqual([]);
  });

  it.each(Object.keys(TODOS))("%s: descrição para buscadores tem tamanho adequado", (codigo) => {
    const tamanho = [...TODOS[codigo].meta.description].length;
    expect(tamanho).toBeGreaterThan(40);
    expect(tamanho).toBeLessThanOrEqual(300);
  });

  it("cada idioma se apresenta com o próprio nome", () => {
    for (const { codigo, nome } of IDIOMAS) expect(TODOS[codigo].idioma.nome).toBe(nome);
  });
});

// ─── formatação ─────────────────────────────────────────────────────────────

describe("formatação de frases, datas e durações", () => {
  it("troca marcadores por textos", () => {
    expect(formatar("Encontro {n} de {total}", { n: 3, total: 17 })).toBe("Encontro 3 de 17");
  });

  it("mantém marcadores sem valor e aceita elementos no meio da frase", () => {
    expect(formatar("Olá {nome}", {})).toBe("Olá {nome}");
    const partes = formatar("Veja {link} agora", { link: { $$typeof: Symbol.for("react.transitional.element") } });
    expect(typeof partes).toBe("string"); // objeto qualquer não vira elemento
  });

  it.each(IDIOMAS.map((i) => [i.codigo, i.bcp47]))("%s formata durações sem sobrar marcador", (codigo, bcp47) => {
    const t = TODOS[codigo];
    for (const minutos of [47, 60, 63, 133]) {
      expect(duracaoCurta(minutos, t)).not.toMatch(/[{}]/);
      expect(duracaoExtenso(minutos, t, bcp47)).not.toMatch(/[{}]/);
    }
  });

  it("português: 63 minutos → 1h03 / 1 hora e 3 minutos", () => {
    expect(duracaoCurta(63, pt)).toBe("1h03");
    expect(duracaoCurta(47, pt)).toBe("47min");
    expect(duracaoExtenso(63, pt, "pt-BR")).toBe("1 hora e 3 minutos");
    expect(duracaoExtenso(120, pt, "pt-BR")).toBe("2 horas");
    expect(duracaoExtenso(0, pt, "pt-BR")).toBe("");
  });

  it("plural segue as regras de cada idioma", () => {
    expect(plural(pt.comum.visitas, 1, "pt-BR")).toBe("visita");
    expect(plural(pt.comum.visitas, 2, "pt-BR")).toBe("visitas");
    expect(plural(en.comum.visitas, 1, "en-US")).toBe(en.comum.visitas.one);
  });

  it("plural sem a forma do idioma cai na forma 'other'", () => {
    expect(plural({ other: "{n} itens" }, 1, "pt-BR")).toBe("1 itens");
  });

  it("plural com um código de idioma inválido usa a regra um/outros", () => {
    const formas = { one: "{n} visita", other: "{n} visitas" };
    expect(plural(formas, 1, "!!")).toBe("1 visita");
    expect(plural(formas, 3, "!!")).toBe("3 visitas");
  });

  it("datas saem no formato de cada país e sem pular dia por fuso", () => {
    expect(formatarData("2026-07-16", "pt-BR")).toBe("16/07/2026");
    expect(formatarData("2026-07-16", "en-US")).toBe("07/16/2026");
    expect(formatarData("2026-07-16", "zh-CN")).toBe("2026/07/16");
    expect(formatarData("2026-07-16", "hi-IN")).toBe("16/07/2026");
  });
});

// ─── detecção do idioma ─────────────────────────────────────────────────────

describe("detecção do idioma", () => {
  it("lista os oito idiomas com bandeira", () => {
    expect(CODIGOS).toEqual(["pt", "pt-gw", "pov", "pt-pt", "en", "es", "zh", "hi"]);
    expect(IDIOMAS.map((i) => i.bandeira)).toEqual(["br", "gw", "gw", "pt", "us", "es", "cn", "in"]);
  });

  it("um código desconhecido cai nos dados do português", () => {
    expect(dadosDoIdioma("es").bcp47).toBe("es");
    expect(dadosDoIdioma("xx")).toBe(IDIOMAS[0]);
  });

  it.each([
    [["pt-BR"], "pt"], [["pt-GW"], "pt-gw"], [["pov-GW"], "pov"], [["pt-PT"], "pt-pt"],
    [["en-GB", "pt-BR"], "en"], [["es-419"], "es"],
    [["es-MX"], "es"], [["zh-TW"], "zh"], [["zh-Hans-CN"], "zh"], [["hi-IN"], "hi"],
    [["fr-FR", "es-ES"], "es"], [["fr-FR"], null], [[], null], [[undefined], null],
  ])("idioma do navegador %j → %s", (linguas, esperado) => {
    expect(idiomaDoNavegador(linguas)).toBe(esperado);
  });

  it.each([
    ["BR", "pt"], ["PT", "pt-pt"], ["GW", "pt-gw"], ["AO", "pt"], ["US", "en"], ["GB", "en"], ["ES", "es"],
    ["MX", "es"], ["AR", "es"], ["CN", "zh"], ["TW", "zh"], ["IN", "hi"], ["FR", "en"],
    ["", null], ["BRA", null], [null, null],
  ])("país %s → %s", (pais, esperado) => {
    expect(idiomaDoPais(pais)).toBe(esperado);
  });

  it("escolha salva vence o navegador; sem nada, o padrão é português", () => {
    expect(idiomaInicial({ salvo: "hi", linguas: ["en-US"] })).toBe("hi");
    expect(idiomaInicial({ salvo: "xx", linguas: ["es-AR"] })).toBe("es");
    expect(idiomaInicial({ salvo: null, linguas: ["fr-FR"] })).toBe("pt");
    expect(idiomaInicial()).toBe("pt");
  });

  it("envia ao serviço de geolocalização só a posição aproximada", () => {
    expect(arredondarCoordenada(-27.59487)).toBe(-27.6);
    const url = urlGeocodificacao(-27.59487, -48.54822);
    expect(url).toContain("latitude=-27.6");
    expect(url).toContain("longitude=-48.5");
    expect(url).not.toContain("59487");
  });
});
