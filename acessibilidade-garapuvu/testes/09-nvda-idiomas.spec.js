// Leitor de tela (NVDA simulado) e narração dos passos em cinco idiomas.
//
// O mesmo cenário roda em português, inglês, espanhol, chinês e hindi: o site
// abre no idioma, o leitor de tela fala com a voz nativa do macOS e com o
// vocabulário do NVDA daquela língua ("button", "botón", "按钮", "बटन"), e a
// legenda e a narração dos passos usam as palavras do Gherkin do idioma
// (Given/When/Then, Dado/Cuando/Entonces, 假如/当/那么, अगर/जब/तब).
//
// Só um idioma:      IDIOMA=hi npx playwright test testes/09-nvda-idiomas.spec.js
// Ao vivo (aula):    IDIOMA=es npm run test:ao-vivo:idiomas
const { funcionalidade, cenario, Dado, Quando, Entao, E, expect, abrirPagina } = require('../suporte/bdd');
const { textos, formatar, IDIOMAS } = require('../suporte/textos');
const { configDeVoz } = require('../suporte/vozes');

// Textos do cenário em cada idioma (funcionalidade, cenário e passos).
const ROTEIRO = {
  pt: {
    funcionalidade: 'Leitor de tela em português',
    cenario: 'O NVDA lê o topo da página e anuncia a troca de tema',
    abrir: 'que abro a página em português com o leitor de tela ligado',
    titulo: 'pulo para o título principal com a tecla H',
    tituloOk: 'o leitor fala o título da página em português',
    tab: 'aperto Tab',
    seletor: 'o foco chega ao seletor de idioma, que diz o idioma atual',
    tema: 'aperto Tab de novo e Enter no botão de tema',
    temaOk: 'o leitor anuncia que o tema claro foi ativado',
    legenda: 'a legenda mostra as falas com o vocabulário do NVDA em português',
  },
  en: {
    funcionalidade: 'Screen reader in English',
    cenario: 'NVDA reads the top of the page and announces the theme change',
    abrir: 'I open the page in English with the screen reader on',
    titulo: 'I jump to the main heading with the H key',
    tituloOk: 'the screen reader speaks the page title in English',
    tab: 'I press Tab',
    seletor: 'focus lands on the language selector, which says the current language',
    tema: 'I press Tab again and Enter on the theme button',
    temaOk: 'the screen reader announces that the light theme is on',
    legenda: 'the captions show what was spoken using NVDA’s English vocabulary',
  },
  es: {
    funcionalidade: 'Lector de pantalla en español',
    cenario: 'NVDA lee la parte superior de la página y anuncia el cambio de tema',
    abrir: 'que abro la página en español con el lector de pantalla activado',
    titulo: 'salto al encabezado principal con la tecla H',
    tituloOk: 'el lector dice el título de la página en español',
    tab: 'presiono Tab',
    seletor: 'el foco llega al selector de idioma, que dice el idioma actual',
    tema: 'presiono Tab otra vez y Enter en el botón de tema',
    temaOk: 'el lector anuncia que se activó el tema claro',
    legenda: 'los subtítulos muestran lo leído con el vocabulario de NVDA en español',
  },
  zh: {
    funcionalidade: '中文屏幕阅读器',
    cenario: 'NVDA 朗读页面顶部并播报主题切换',
    abrir: '我在开启屏幕阅读器的情况下打开中文页面',
    titulo: '我按 H 键跳到主标题',
    tituloOk: '屏幕阅读器用中文读出页面标题',
    tab: '我按下 Tab 键',
    seletor: '焦点移到语言选择器，它会读出当前语言',
    tema: '我再按一次 Tab，并在主题按钮上按 Enter',
    temaOk: '屏幕阅读器播报浅色主题已开启',
    legenda: '字幕用 NVDA 的中文术语显示朗读内容',
  },
  hi: {
    funcionalidade: 'हिन्दी में स्क्रीन रीडर',
    cenario: 'NVDA पेज का ऊपरी हिस्सा पढ़ता है और थीम बदलने की सूचना देता है',
    abrir: 'स्क्रीन रीडर चालू करके पेज हिन्दी में खोला जाता है',
    titulo: 'H कुंजी से मुख्य शीर्षक पर जाया जाता है',
    tituloOk: 'स्क्रीन रीडर पेज का शीर्षक हिन्दी में बोलता है',
    tab: 'Tab दबाया जाता है',
    seletor: 'फ़ोकस भाषा चुनने वाले बटन पर आता है, जो मौजूदा भाषा बताता है',
    tema: 'फिर से Tab और थीम बटन पर Enter दबाया जाता है',
    temaOk: 'स्क्रीन रीडर बताता है कि लाइट थीम चालू हो गई',
    legenda: 'कैप्शन में बोली गई बातें NVDA की हिन्दी शब्दावली में दिखती हैं',
  },
};

const somente = process.env.IDIOMA;
const idiomasDoTeste = Object.keys(ROTEIRO).filter((c) => !somente || c === somente);

for (const codigo of idiomasDoTeste) {
  const r = ROTEIRO[codigo];
  const t = textos(codigo);
  const voz = configDeVoz(codigo);
  const h1 = formatar(t.hero.titulo, { destaque: t.hero.tituloDestaque });
  const rotuloIdioma = formatar(t.idioma.botao, { idioma: IDIOMAS[codigo].nome });

  funcionalidade(r.funcionalidade, () => {
    cenario(r.cenario, [
      Dado(r.abrir, async ({ page, leitor }) => {
        await abrirPagina(page, { idioma: codigo, tema: 'dark' });
        await expect(page.locator('html')).toHaveAttribute('lang', IDIOMAS[codigo].bcp47);
        await leitor.ligar();
      }),
      Quando(r.titulo, async ({ leitor, mundo }) => {
        mundo.titulo = await leitor.comandoAte('moveToNextHeading', /, level 1$/, 10);
      }),
      Entao(r.tituloOk, async ({ mundo }) => {
        expect(mundo.titulo).toBe(`heading, ${h1}, level 1`);
      }),
      Quando(r.tab, async ({ leitor, mundo }) => {
        mundo.falas = await leitor.tecla('Tab');
      }),
      Entao(r.seletor, async ({ mundo }) => {
        expect(mundo.falas.join(' | ')).toContain(`button, ${rotuloIdioma}`);
      }),
      Quando(r.tema, async ({ leitor, mundo }) => {
        await leitor.tecla('Tab');
        mundo.falas = await leitor.tecla('Enter');
      }),
      Entao(r.temaOk, async ({ page, mundo }) => {
        await expect(page.getByRole('status')).toHaveText(t.tema.claroAtivado);
        expect(mundo.falas.some((f) => f.includes(t.tema.claroAtivado))).toBe(true);
      }),
      E(r.legenda, async ({ legenda }) => {
        const falas = legenda.estado.falas;
        expect(falas).toContain(voz.titulo(h1, 1));
        expect(falas.some((f) => f.startsWith(`${voz.papeis.button}, ${rotuloIdioma}`))).toBe(true);
        // Palavras do BDD também no idioma (Given/When/Then…).
        expect(legenda.estado.passos[0].palavra).toBe(voz.gherkin.Dado);
        expect(legenda.estado.rotulos.cenario).toBe(voz.gherkin.cenario);
        expect(legenda.estado.rotulos.falas).toBe(voz.paineis.falas);
      }),
    ]);
  }, { idioma: codigo });
}
