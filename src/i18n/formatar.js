import { Fragment, createElement, isValidElement } from "react";

// Troca os marcadores {nome} de uma frase pelos valores. Se algum valor for um
// elemento React (um link, um <time>), devolve uma lista de fragmentos — assim
// cada idioma decide onde o link entra na frase, sem quebrar a frase em pedaços.
export function formatar(modelo, valores = {}) {
  const partes = String(modelo).split(/(\{\w+\})/g);
  let temElemento = false;
  const resultado = partes.map((parte) => {
    const m = parte.match(/^\{(\w+)\}$/);
    if (!m || !(m[1] in valores)) return parte;
    const valor = valores[m[1]];
    if (isValidElement(valor) || Array.isArray(valor)) temElemento = true;
    return valor;
  });
  if (!temElemento) return resultado.join("");
  return resultado.map((parte, i) => createElement(Fragment, { key: i }, parte));
}

// Escolhe a forma singular/plural certa para o idioma ({ one, other }).
export function plural(formas, n, bcp47) {
  let categoria = "other";
  try {
    categoria = new Intl.PluralRules(bcp47).select(n);
  } catch {
    categoria = n === 1 ? "one" : "other";
  }
  return formatar(formas[categoria] ?? formas.other, { n });
}

// "2026-07-16" → data no formato do idioma (16/07/2026, 7/16/2026, 2026/7/16…).
// Fuso UTC para a data não "voltar um dia" em quem está a oeste de Greenwich.
export function formatarData(iso, bcp47) {
  const [a, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat(bcp47, {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(a, m - 1, d)));
}

// 63 → "1h03" (ou o formato curto do idioma).
export function duracaoCurta(minutos, t) {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  const f = t.comum.duracaoCurta;
  if (h === 0) return formatar(f.minutos, { m });
  if (m === 0) return formatar(f.horas, { h });
  return formatar(f.horasMinutos, { h, mm: String(m).padStart(2, "0"), m });
}

// 63 → "1 hora e 3 minutos": o que o leitor de tela fala no lugar de "1h03".
export function duracaoExtenso(minutos, t, bcp47) {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  const f = t.comum.duracaoExtenso;
  const partes = [];
  if (h) partes.push(plural(f.hora, h, bcp47));
  if (m) partes.push(plural(f.minuto, m, bcp47));
  if (partes.length === 2) return formatar(f.juntar, { a: partes[0], b: partes[1] });
  return partes[0] ?? "";
}
