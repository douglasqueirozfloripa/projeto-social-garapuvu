// Carrega os arquivos de idioma do site (src/i18n/locales/*.js, que são módulos
// ES) dentro dos testes Playwright, que rodam em CommonJS. O esbuild converte o
// arquivo para CommonJS em memória — assim os testes comparam a tela com os
// mesmos textos que o site usa, sem copiar frases para cá.
const path = require('path');
const fs = require('fs');
const Module = require('module');
const esbuild = require('esbuild');

const PASTA = path.resolve(__dirname, '../../src/i18n/locales');
const cache = {};

function textos(codigo) {
  if (cache[codigo]) return cache[codigo];
  const arquivo = path.join(PASTA, `${codigo}.js`);
  const { code } = esbuild.transformSync(fs.readFileSync(arquivo, 'utf8'), { format: 'cjs', loader: 'js' });
  const m = new Module(arquivo);
  m._compile(code, arquivo);
  cache[codigo] = m.exports.default;
  return cache[codigo];
}

// Todas as frases de um idioma, como [caminho, texto].
function frases(obj, caminho = '') {
  if (typeof obj === 'string') return [[caminho, obj]];
  if (Array.isArray(obj)) return obj.flatMap((v, i) => frases(v, `${caminho}[${i}]`));
  return Object.entries(obj).flatMap(([k, v]) => frases(v, caminho ? `${caminho}.${k}` : k));
}

// Troca {marcadores} por valores, como o site faz.
const formatar = (modelo, valores = {}) =>
  modelo.replace(/\{(\w+)\}/g, (m, k) => (k in valores ? String(valores[k]) : m));

const IDIOMAS = {
  pt: { bcp47: 'pt-BR', nome: 'Português' },
  en: { bcp47: 'en-US', nome: 'English' },
  es: { bcp47: 'es', nome: 'Español' },
  zh: { bcp47: 'zh-CN', nome: '中文' },
  hi: { bcp47: 'hi-IN', nome: 'हिन्दी' },
};

module.exports = { textos, frases, formatar, IDIOMAS };
