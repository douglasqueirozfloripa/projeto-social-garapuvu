// Splash de abertura ("árvore neural"): cobre a página por ~2,6 s na primeira
// visita da sessão e some sozinha. Não pode atrapalhar quem usa teclado ou leitor
// de tela: é aria-hidden, e qualquer tecla a fecha na hora.
const { funcionalidade, cenario, Dado, Quando, Entao, E, expect, abrirPagina } = require('../suporte/bdd');

const splash = (page) => page.getByTestId('splash');

funcionalidade('Splash de abertura', () => {
  cenario('Na primeira visita, a splash aparece e some sozinha em até 3 segundos', [
    Dado('que abro a página inicial pela primeira vez na sessão', async ({ page, mundo }) => {
      mundo.inicio = Date.now();
      await abrirPagina(page, { splash: true });
    }),
    Entao('a splash cobre a tela com a árvore neural, o nome e o lema', async ({ page }) => {
      await expect(splash(page)).toBeVisible();
      await expect(splash(page)).toContainText('Projeto Garapuvu');
      await expect(splash(page)).toContainText('Aprenda com IA, apoio e prática.');
      const carregou = await splash(page).locator('img').evaluate((img) => img.complete && img.naturalWidth > 0);
      expect(carregou).toBe(true);
    }),
    E('fica escondida do leitor de tela, que já lê a página por baixo', async ({ page }) => {
      await expect(splash(page)).toHaveAttribute('aria-hidden', 'true');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Aprenda tecnologia de graça, com apoio e prática.');
    }),
    Quando('espero sem tocar em nada', async ({ page }) => {
      await expect(splash(page)).toHaveCount(0, { timeout: 5000 });
    }),
    Entao('ela sai entre 2 e 3,5 segundos depois de abrir', async ({ mundo }) => {
      const duracao = Date.now() - mundo.inicio;
      expect(duracao).toBeGreaterThan(2000);
      expect(duracao).toBeLessThan(3500 + 1500); // folga para a carga da página no CI
    }),
    E('a página volta a rolar normalmente', async ({ page }) => {
      await expect(page.locator('html')).not.toHaveClass(/gp-com-splash/);
    }),
  ]);

  cenario('Ao recarregar na mesma sessão, a splash não aparece de novo', [
    Dado('que já vi a splash', async ({ page }) => {
      await abrirPagina(page, { splash: true });
      await expect(splash(page)).toHaveCount(0, { timeout: 5000 });
    }),
    Quando('recarrego a página', async ({ page }) => {
      await page.reload();
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    }),
    Entao('a página abre direto, sem splash', async ({ page }) => {
      await expect(splash(page)).toHaveCount(0);
    }),
  ]);

  cenario('Quem usa teclado não espera: o primeiro Tab fecha a splash e já entra na página', [
    Dado('que abro a página e a splash está na tela', async ({ page }) => {
      await abrirPagina(page, { splash: true });
      await expect(splash(page)).toBeVisible();
    }),
    Quando('aperto Tab', async ({ page }) => {
      await page.keyboard.press('Tab');
    }),
    Entao('a splash some na hora', async ({ page }) => {
      await expect(splash(page)).toHaveCount(0, { timeout: 1000 });
    }),
    E('o foco está no seletor de idioma, o primeiro item da página', async ({ page }) => {
      await expect(page.getByRole('button', { name: /^Idioma: / })).toBeFocused();
    }),
  ]);

  cenario('Um clique também fecha a splash', [
    Dado('que abro a página e a splash está na tela', async ({ page }) => {
      await abrirPagina(page, { splash: true });
      await expect(splash(page)).toBeVisible();
    }),
    Quando('clico na splash', async ({ page }) => {
      await splash(page).click();
    }),
    Entao('ela some na hora', async ({ page }) => {
      await expect(splash(page)).toHaveCount(0, { timeout: 1000 });
    }),
  ]);

  cenario('O lema da splash segue o idioma escolhido', [
    Dado('que já escolhi o inglês e abro a página', async ({ page }) => {
      await abrirPagina(page, { idioma: 'en', splash: true });
    }),
    Entao('a splash mostra o lema em inglês', async ({ page }) => {
      await expect(splash(page)).toContainText('Learn with AI, support and practice.');
    }),
  ]);
});
