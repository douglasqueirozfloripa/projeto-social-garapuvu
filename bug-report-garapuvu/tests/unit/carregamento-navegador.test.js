/**
 * Testes UNITÁRIOS — carregamento dos módulos do frontend no NAVEGADOR
 *
 * Os arquivos de frontend/js/ são scripts comuns (<script src>), sem bundler.
 * No fim de cada um há um "UMD simplificado":
 *   - no Node (testes, backend) → exporta via module.exports;
 *   - no navegador → pendura a API em window.GarapuvuXxx.
 *
 * Um require() do Jest sempre roda o arquivo com `module` definido, então
 * nunca exercita o caminho do navegador. Aqui o arquivo é executado como
 * SCRIPT CLÁSSICO (sem `module`, sem `require`), com um `window` dublado —
 * exatamente como o <script> do index.html faz. O código passa pelo
 * instrumentador do Istanbul para que essa execução também conte na cobertura.
 */

const fs = require('fs');
const { createInstrumenter } = require('istanbul-lib-instrument');

const instrumentador = createInstrumenter({ coverageVariable: '__coverage__' });

/**
 * Executa o arquivo como o navegador faria e devolve o `window` resultante.
 * @param {string} caminhoRelativo - ex.: '../../frontend/js/bdd.js'
 */
function carregarComoScript(caminhoRelativo) {
  const caminho = require.resolve(caminhoRelativo);
  const codigo = instrumentador.instrumentSync(fs.readFileSync(caminho, 'utf8'), caminho);
  // eslint-disable-next-line no-new-func -- é justamente a execução "como <script>"
  new Function(codigo)();
  return global.window;
}

const MODULOS = [
  { arquivo: 'validators.js', global: 'GarapuvuValidators', funcoes: ['validarBug', 'normalizarBug'] },
  { arquivo: 'bdd.js', global: 'GarapuvuBdd', funcoes: ['gerarBdd', 'limparLinha', 'emLinhas'] },
  { arquivo: 'csv.js', global: 'GarapuvuCsv', funcoes: ['gerarCsv', 'escaparCampo', 'nomeArquivoCsv'] },
  { arquivo: 'os-detect.js', global: 'GarapuvuOS', funcoes: ['detectarSO', 'infoCaptura', 'nomeArquivoEvidencia'] },
  { arquivo: 'storage.js', global: 'GarapuvuStorage', funcoes: ['criarStorage'] },
  { arquivo: 'api.js', global: 'GarapuvuApi', funcoes: ['criarClienteApi'] },
  {
    arquivo: 'capture.js',
    global: 'GarapuvuCapture',
    funcoes: ['capturarScreenshot', 'iniciarGravacao', 'baixarArquivo', 'blobParaDataUrl', 'formatarTamanho']
  }
];

afterEach(() => {
  delete global.window;
});

describe('módulos do frontend carregados como <script> no navegador', () => {
  test.each(MODULOS)('$arquivo publica a API em window.$global', ({ arquivo, global: nome, funcoes }) => {
    global.window = {};

    const janela = carregarComoScript(`../../frontend/js/${arquivo}`);

    expect(janela[nome]).toBeDefined();
    funcoes.forEach((funcao) => expect(typeof janela[nome][funcao]).toBe('function'));
  });

  test('a API publicada no window funciona de verdade (validators)', () => {
    global.window = {};
    const { GarapuvuValidators } = carregarComoScript('../../frontend/js/validators.js');

    expect(GarapuvuValidators.validarBug(null).valido).toBe(false);
    expect(GarapuvuValidators.SEVERIDADES).toContain('critica');
  });
});

describe('módulos do frontend carregados no Node (sem window)', () => {
  // validators, bdd, csv e os-detect já são testados assim nos próprios
  // arquivos de teste; api, storage e capture só rodam lá sob o jsdom.
  test.each(MODULOS.filter(({ arquivo }) => ['storage.js', 'api.js', 'capture.js'].includes(arquivo)))(
    '$arquivo exporta via module.exports e não depende de window',
    ({ arquivo, funcoes }) => {
      expect(typeof window).toBe('undefined');

      jest.isolateModules(() => {
        const modulo = require(`../../frontend/js/${arquivo}`);
        funcoes.forEach((funcao) => expect(typeof modulo[funcao]).toBe('function'));
      });
    }
  );
});
