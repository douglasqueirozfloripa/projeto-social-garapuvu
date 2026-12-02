/**
 * Narração dos testes em cinco idiomas: português, inglês, espanhol, chinês e hindi.
 *
 * Para cada idioma:
 *   - vozLeitor / vozNarrador: vozes nativas do macOS (`say -v '?'` lista as
 *     instaladas). O leitor de tela e o narrador usam vozes diferentes para não
 *     confundir quem assiste ao vídeo; no hindi o macOS só tem a Lekha, então a
 *     narração dos passos fica mais lenta para diferenciar.
 *   - gherkin: as palavras do BDD na própria língua — as palavras-chave oficiais
 *     do Gherkin (Given/When/Then, Dado/Cuando/Entonces, 假如/当/那么, अगर/जब/तब).
 *   - papeis, atributos, titulo, item, fora: o vocabulário do NVDA simulado,
 *     aproximando como o NVDA fala naquela língua ("botón", "按钮", "बटन"…).
 *     É uma aproximação didática, como já era a versão em português.
 *   - focoTag: como o narrador fala as paradas do Tab.
 *
 * VOZ e VOZ_NARRADOR (variáveis de ambiente) continuam valendo e têm prioridade.
 */

const VOZES = {
  pt: {
    vozLeitor: 'Luciana',
    vozNarrador: 'Eddy (Português (Brasil))',
    gherkin: {
      funcionalidade: 'Funcionalidade', cenario: 'Cenário', Dado: 'Dado', Quando: 'Quando',
      'Então': 'Então', E: 'E', Mas: 'Mas', aprovado: 'Cenário aprovado', reprovado: 'Cenário reprovado',
    },
    papeis: {
      document: 'documento', main: 'principal, ponto de referência', region: 'região',
      navigation: 'navegação, ponto de referência', contentinfo: 'informações de conteúdo, ponto de referência',
      banner: 'banner, ponto de referência', status: 'status', button: 'botão', link: 'link',
      image: 'gráfico', img: 'gráfico', list: 'lista', tab: 'aba', tablist: 'lista de abas',
      tabpanel: 'painel de aba', term: 'termo', definition: 'definição', iframe: 'quadro',
    },
    atributos: [
      [/^selected$/, 'selecionado'], [/^not selected$/, 'não selecionado'],
      [/^expanded$/, 'expandido'], [/^not expanded$/, 'recolhido'],
      [/^current (\w+)$/, 'atual'], [/^\d+ controls?$/, null], [/^level (\d+)$/, 'nível $1'],
    ],
    titulo: (nome, nivel) => `título nível ${nivel}, ${nome}`,
    item: (i, n) => `item ${i} de ${n}`,
    fora: (papel) => `fora de ${papel}`,
    focoTag: { button: 'botão', a: 'link', iframe: 'quadro', div: 'região', h2: 'título', h3: 'título' },
    paineis: { falas: 'Visualizador de fala — NVDA simulado', foco: 'Foco do teclado' },
  },

  en: {
    vozLeitor: 'Samantha',
    vozNarrador: 'Eddy (Inglês (EUA))',
    gherkin: {
      funcionalidade: 'Feature', cenario: 'Scenario', Dado: 'Given', Quando: 'When',
      'Então': 'Then', E: 'And', Mas: 'But', aprovado: 'Scenario passed', reprovado: 'Scenario failed',
    },
    papeis: {
      document: 'document', main: 'main landmark', region: 'region', navigation: 'navigation landmark',
      contentinfo: 'content info landmark', banner: 'banner landmark', status: 'status',
      button: 'button', link: 'link', image: 'graphic', img: 'graphic', list: 'list', tab: 'tab',
      tablist: 'tab list', tabpanel: 'tab panel', term: 'term', definition: 'definition', iframe: 'frame',
    },
    atributos: [
      [/^selected$/, 'selected'], [/^not selected$/, 'not selected'],
      [/^expanded$/, 'expanded'], [/^not expanded$/, 'collapsed'],
      [/^current (\w+)$/, 'current'], [/^\d+ controls?$/, null], [/^level (\d+)$/, 'level $1'],
    ],
    titulo: (nome, nivel) => `heading level ${nivel}, ${nome}`,
    item: (i, n) => `${i} of ${n}`,
    fora: (papel) => `out of ${papel}`,
    focoTag: { button: 'button', a: 'link', iframe: 'frame', div: 'region', h2: 'heading', h3: 'heading' },
    paineis: { falas: 'Speech viewer — simulated NVDA', foco: 'Keyboard focus' },
  },

  es: {
    vozLeitor: 'Paulina',
    vozNarrador: 'Eddy (Espanhol (México))',
    gherkin: {
      funcionalidade: 'Característica', cenario: 'Escenario', Dado: 'Dado', Quando: 'Cuando',
      'Então': 'Entonces', E: 'Y', Mas: 'Pero', aprovado: 'Escenario aprobado', reprovado: 'Escenario fallido',
    },
    papeis: {
      document: 'documento', main: 'punto de referencia principal', region: 'región',
      navigation: 'punto de referencia de navegación', contentinfo: 'punto de referencia de información de contenido',
      banner: 'punto de referencia de banner', status: 'estado', button: 'botón', link: 'enlace',
      image: 'gráfico', img: 'gráfico', list: 'lista', tab: 'pestaña', tablist: 'lista de pestañas',
      tabpanel: 'panel de pestaña', term: 'término', definition: 'definición', iframe: 'marco',
    },
    atributos: [
      [/^selected$/, 'seleccionado'], [/^not selected$/, 'no seleccionado'],
      [/^expanded$/, 'expandido'], [/^not expanded$/, 'contraído'],
      [/^current (\w+)$/, 'actual'], [/^\d+ controls?$/, null], [/^level (\d+)$/, 'nivel $1'],
    ],
    titulo: (nome, nivel) => `encabezado nivel ${nivel}, ${nome}`,
    item: (i, n) => `elemento ${i} de ${n}`,
    fora: (papel) => `fuera de ${papel}`,
    focoTag: { button: 'botón', a: 'enlace', iframe: 'marco', div: 'región', h2: 'encabezado', h3: 'encabezado' },
    paineis: { falas: 'Visor de voz — NVDA simulado', foco: 'Foco del teclado' },
  },

  zh: {
    vozLeitor: 'Tingting',
    vozNarrador: 'Eddy (Chinês (China continental))',
    gherkin: {
      funcionalidade: '功能', cenario: '场景', Dado: '假如', Quando: '当',
      'Então': '那么', E: '而且', Mas: '但是', aprovado: '场景通过', reprovado: '场景失败',
    },
    papeis: {
      document: '文档', main: '主要地标', region: '区域', navigation: '导航地标',
      contentinfo: '内容信息地标', banner: '横幅地标', status: '状态', button: '按钮', link: '链接',
      image: '图形', img: '图形', list: '列表', tab: '选项卡', tablist: '选项卡列表',
      tabpanel: '选项卡面板', term: '术语', definition: '定义', iframe: '框架',
    },
    atributos: [
      [/^selected$/, '已选择'], [/^not selected$/, '未选择'],
      [/^expanded$/, '已展开'], [/^not expanded$/, '已折叠'],
      [/^current (\w+)$/, '当前'], [/^\d+ controls?$/, null], [/^level (\d+)$/, '级别 $1'],
    ],
    titulo: (nome, nivel) => `${nivel} 级标题，${nome}`,
    item: (i, n) => `第 ${i} 项，共 ${n} 项`,
    fora: (papel) => `离开${papel}`,
    focoTag: { button: '按钮', a: '链接', iframe: '框架', div: '区域', h2: '标题', h3: '标题' },
    paineis: { falas: '语音查看器 — 模拟 NVDA', foco: '键盘焦点' },
  },

  hi: {
    vozLeitor: 'Lekha',
    vozNarrador: 'Lekha',
    velocidadeNarrador: '170',
    gherkin: {
      funcionalidade: 'रूप लेख', cenario: 'परिदृश्य', Dado: 'अगर', Quando: 'जब',
      'Então': 'तब', E: 'और', Mas: 'पर', aprovado: 'परिदृश्य सफल', reprovado: 'परिदृश्य विफल',
    },
    papeis: {
      document: 'दस्तावेज़', main: 'मुख्य लैंडमार्क', region: 'क्षेत्र', navigation: 'नेविगेशन लैंडमार्क',
      contentinfo: 'सामग्री जानकारी लैंडमार्क', banner: 'बैनर लैंडमार्क', status: 'स्थिति', button: 'बटन',
      link: 'लिंक', image: 'ग्राफ़िक', img: 'ग्राफ़िक', list: 'सूची', tab: 'टैब', tablist: 'टैब सूची',
      tabpanel: 'टैब पैनल', term: 'पद', definition: 'परिभाषा', iframe: 'फ़्रेम',
    },
    atributos: [
      [/^selected$/, 'चयनित'], [/^not selected$/, 'चयनित नहीं'],
      [/^expanded$/, 'खुला हुआ'], [/^not expanded$/, 'बंद'],
      [/^current (\w+)$/, 'वर्तमान'], [/^\d+ controls?$/, null], [/^level (\d+)$/, 'स्तर $1'],
    ],
    titulo: (nome, nivel) => `शीर्षक स्तर ${nivel}, ${nome}`,
    item: (i, n) => `${n} में से ${i}`,
    fora: (papel) => `${papel} से बाहर`,
    focoTag: { button: 'बटन', a: 'लिंक', iframe: 'फ़्रेम', div: 'क्षेत्र', h2: 'शीर्षक', h3: 'शीर्षक' },
    paineis: { falas: 'स्पीच व्यूअर — सिम्युलेटेड NVDA', foco: 'कीबोर्ड फ़ोकस' },
  },
};

const CODIGOS_VOZ = Object.keys(VOZES);

function configDeVoz(idioma) {
  return VOZES[idioma] ?? VOZES.pt;
}

module.exports = { VOZES, CODIGOS_VOZ, configDeVoz };
