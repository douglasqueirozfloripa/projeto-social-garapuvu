// Tradução do site: seletor com bandeiras, detecção pelo navegador e pela
// localização (com permissão), persistência da escolha, nenhum texto esquecido
// em português e acessibilidade (WCAG) em cada idioma.
const AxeBuilder = require('@axe-core/playwright').default;
const { funcionalidade, cenario, Dado, Quando, Entao, E, expect, abrirPagina } = require('../suporte/bdd');
const { textos, frases, formatar, IDIOMAS } = require('../suporte/textos');

const pt = textos('pt');

// Prepara o navegador ANTES de a página carregar: idioma salvo, idiomas do
// navegador e a resposta da localização. `uma vez` evita que o reload desfaça
// o que a pessoa escolheu durante o teste.
async function prepararNavegador(page, { salvo, linguas, localizacao } = {}) {
  await page.addInitScript(({ salvo, linguas, localizacao }) => {
    try {
      if (!sessionStorage.getItem('qa_idioma_preparado')) {
        sessionStorage.setItem('qa_idioma_preparado', '1');
        if (salvo) localStorage.setItem('gp_lang', salvo);
        // Sem pedido de localização, a não ser que o cenário trate dela.
        if (localizacao === undefined) localStorage.setItem('gp_lang_geo', '1');
      }
    } catch { /* ignora */ }
    if (linguas) {
      Object.defineProperty(navigator, 'languages', { get: () => linguas });
      Object.defineProperty(navigator, 'language', { get: () => linguas[0] });
    }
    if (localizacao === 'negada') {
      navigator.geolocation.getCurrentPosition = (_ok, erro) =>
        setTimeout(() => erro({ code: 1, message: 'User denied Geolocation' }), 50);
    }
  }, { salvo, linguas, localizacao });
}

const h1Esperado = (t) => formatar(t.hero.titulo, { destaque: t.hero.tituloDestaque });

const BANDEIRAS = { pt: 'br', en: 'us', es: 'es', zh: 'cn', hi: 'in' };

// A bandeira marcada precisa acompanhar o idioma ativo — tenha ele vindo da
// localização, do navegador ou da escolha da pessoa: a do botão e a opção com
// ✓ (aria-current) na lista, e nenhuma outra.
async function esperarBandeira(page, codigo) {
  const botao = page.locator('button[aria-controls="menu-idiomas"]');
  await expect(botao).toHaveAttribute('data-idioma', codigo);
  await expect(botao.locator('svg[data-bandeira]')).toHaveAttribute('data-bandeira', BANDEIRAS[codigo]);
  const marcadas = page.locator('#menu-idiomas [data-opcao-idioma][aria-current="true"]');
  await expect(marcadas).toHaveCount(1);
  await expect(marcadas).toHaveAttribute('data-opcao-idioma', codigo);
  await expect(marcadas.locator('svg[data-bandeira]')).toHaveAttribute('data-bandeira', BANDEIRAS[codigo]);
}

async function esperarIdioma(page, codigo) {
  const t = textos(codigo);
  await esperarBandeira(page, codigo);
  await expect(page.locator('html')).toHaveAttribute('lang', IDIOMAS[codigo].bcp47);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(h1Esperado(t));
  await expect(page).toHaveTitle(t.meta.title);
}

function botaoIdioma(page) {
  return page.locator('button[aria-controls="menu-idiomas"]');
}

funcionalidade('Site em cinco idiomas', () => {
  cenario('O seletor mostra as cinco bandeiras e troca o idioma da página inteira', [
    Dado('que abro a página em português', async ({ page }) => {
      await prepararNavegador(page, { linguas: ['pt-BR'] });
      await abrirPagina(page);
      await esperarIdioma(page, 'pt');
    }),
    Quando('abro o seletor de idioma', async ({ page }) => {
      await botaoIdioma(page).click();
      await expect(botaoIdioma(page)).toHaveAttribute('aria-expanded', 'true');
    }),
    Entao('vejo português, inglês, espanhol, chinês e hindi, cada um com bandeira e no próprio idioma', async ({ page }) => {
      const opcoes = page.locator('#menu-idiomas [data-opcao-idioma]:not([data-opcao-idioma="local"])');
      // 8 opções: as 5 abaixo + português da Guiné-Bissau, kriol e português de Portugal.
      await expect(opcoes).toHaveCount(8);
      for (const [codigo, { bcp47, nome }] of Object.entries(IDIOMAS)) {
        const opcao = page.locator(`[data-opcao-idioma="${codigo}"]`);
        await expect(opcao).toHaveAttribute('lang', bcp47);
        await expect(opcao).toContainText(nome);
        await expect(opcao.locator('svg')).toHaveCount(1); // a bandeira
      }
      await expect(page.locator('[data-opcao-idioma="pt"]')).toHaveAttribute('aria-current', 'true');
    }),
    Quando('escolho English', async ({ page }) => {
      await page.locator('[data-opcao-idioma="en"]').click();
    }),
    Entao('título, textos, idioma do documento e aviso ao leitor de tela mudam para inglês', async ({ page }) => {
      const en = textos('en');
      await esperarIdioma(page, 'en');
      await expect(page.getByRole('status').filter({ hasText: en.idioma.alterado })).toHaveCount(1);
      await expect(page.locator('#encontros-titulo')).toHaveText(en.encontrosSecao.titulo);
      await expect(page.getByText(en.idioma.avisoAulas)).toBeVisible();
      await expect(botaoIdioma(page)).toBeFocused();
    }),
    E('a escolha continua valendo depois de recarregar a página', async ({ page }) => {
      await page.reload();
      await esperarIdioma(page, 'en');
    }),
  ]);

  cenario('O seletor funciona só com o teclado', [
    Dado('que abro a página', async ({ page }) => {
      await prepararNavegador(page, { linguas: ['pt-BR'] });
      await abrirPagina(page);
    }),
    Quando('abro o seletor com Enter', async ({ page }) => {
      await botaoIdioma(page).focus();
      await page.keyboard.press('Enter');
    }),
    Entao('o foco vai para o idioma atual', async ({ page }) => {
      await expect(page.locator('[data-opcao-idioma="pt"]')).toBeFocused();
    }),
    E('as setas percorrem as opções', async ({ page }) => {
      // A ordem segue src/i18n/idiomas.js: depois do português vem o da Guiné-Bissau.
      await page.keyboard.press('ArrowDown');
      await expect(page.locator('[data-opcao-idioma="pt-gw"]')).toBeFocused();
      await page.keyboard.press('ArrowUp');
      await expect(page.locator('[data-opcao-idioma="pt"]')).toBeFocused();
      await page.keyboard.press('End');
      await expect(page.locator('[data-opcao-idioma="local"]')).toBeFocused();
      await page.keyboard.press('Home');
      await expect(page.locator('[data-opcao-idioma="pt"]')).toBeFocused();
    }),
    Quando('aperto Esc', async ({ page }) => {
      await page.keyboard.press('Escape');
    }),
    Entao('o menu fecha e o foco volta para o botão de idioma', async ({ page }) => {
      await expect(page.locator('#menu-idiomas')).toBeHidden();
      await expect(botaoIdioma(page)).toBeFocused();
      await expect(botaoIdioma(page)).toHaveAttribute('aria-expanded', 'false');
    }),
    Quando('escolho 中文 com as setas e Enter', async ({ page }) => {
      await page.keyboard.press('Enter');
      // pt → pt-gw → pov → pt-pt → en → es → zh: seis setas para baixo.
      for (let i = 0; i < 6; i++) await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
    }),
    Entao('a página fica em chinês', async ({ page }) => {
      await esperarIdioma(page, 'zh');
    }),
  ]);

  cenario('Sem escolha salva, a página abre no idioma do navegador', [
    Dado('que meu navegador está em espanhol do México', async ({ page }) => {
      await prepararNavegador(page, { linguas: ['es-MX', 'es', 'en'] });
    }),
    Quando('abro a página pela primeira vez', async ({ page }) => {
      await abrirPagina(page);
    }),
    Entao('ela aparece em espanhol', async ({ page }) => {
      await esperarIdioma(page, 'es');
    }),
  ]);

  cenario('Com permissão de localização, o idioma segue o país', [
    Dado('que estou na Índia, permito a localização e o navegador está em inglês', async ({ page, context }) => {
      await prepararNavegador(page, { linguas: ['en-US'], localizacao: 'permitida' });
      await context.grantPermissions(['geolocation']);
      await context.setGeolocation({ latitude: 28.61394, longitude: 77.20902 });
      page.__consultas = [];
      await page.route('https://api.bigdatacloud.net/**', async (route) => {
        page.__consultas.push(route.request().url());
        await route.fulfill({ json: { countryCode: 'IN', countryName: 'India' } });
      });
    }),
    Quando('abro a página pela primeira vez', async ({ page }) => {
      await abrirPagina(page);
    }),
    Entao('ela muda sozinha para hindi, com a bandeira da Índia marcada no seletor', async ({ page }) => {
      await esperarIdioma(page, 'hi');
    }),
    E('o serviço de localização só recebeu a posição aproximada', async ({ page }) => {
      expect(page.__consultas).toHaveLength(1);
      expect(page.__consultas[0]).toContain('latitude=28.6');
      expect(page.__consultas[0]).toContain('longitude=77.2');
      expect(page.__consultas[0]).not.toContain('28.613');
    }),
    E('na próxima visita a localização não é pedida de novo', async ({ page }) => {
      await page.reload();
      await esperarIdioma(page, 'hi');
      expect(page.__consultas).toHaveLength(1);
    }),
  ]);

  for (const [pais, nomePais, idiomaEsperado, bandeira] of [
    ['BR', 'no Brasil', 'pt', 'do Brasil'],
    ['MX', 'no México', 'es', 'da Espanha (espanhol)'],
    ['TW', 'em Taiwan', 'zh', 'da China (chinês)'],
    ['FR', 'na França, país sem idioma próprio no site', 'en', 'dos EUA (inglês)'],
  ]) {
    cenario(`Localização ${nomePais}: o seletor marca a bandeira ${bandeira}`, [
      Dado(`que estou ${nomePais}, permito a localização e o navegador está em hindi`, async ({ page, context }) => {
        await prepararNavegador(page, { linguas: ['hi-IN'], localizacao: 'permitida' });
        await context.grantPermissions(['geolocation']);
        await context.setGeolocation({ latitude: 0, longitude: 0 });
        await page.route('https://api.bigdatacloud.net/**', (route) => route.fulfill({ json: { countryCode: pais } }));
      }),
      Quando('abro a página pela primeira vez', async ({ page }) => {
        await abrirPagina(page);
      }),
      Entao(`o idioma e a bandeira marcada seguem o país`, async ({ page }) => {
        await esperarIdioma(page, idiomaEsperado);
      }),
    ]);
  }

  cenario('Se a localização for negada, vale o idioma do navegador', [
    Dado('que meu navegador está em inglês e eu nego a localização', async ({ page }) => {
      await prepararNavegador(page, { linguas: ['en-GB'], localizacao: 'negada' });
    }),
    Quando('abro a página', async ({ page }) => {
      await abrirPagina(page);
    }),
    Entao('ela continua em inglês, sem erro, com a bandeira dos EUA marcada', async ({ page }) => {
      await page.waitForTimeout(300); // tempo de a recusa chegar
      await esperarIdioma(page, 'en');
    }),
  ]);

  cenario('A escolha manual vence a localização detectada', [
    Dado('que já escolhi espanhol antes', async ({ page, context }) => {
      await prepararNavegador(page, { salvo: 'es', linguas: ['pt-BR'], localizacao: 'permitida' });
      await context.grantPermissions(['geolocation']);
      await context.setGeolocation({ latitude: 39.9, longitude: 116.4 });
      await page.route('https://api.bigdatacloud.net/**', (route) => route.fulfill({ json: { countryCode: 'CN' } }));
    }),
    Quando('abro a página', async ({ page }) => {
      await abrirPagina(page);
    }),
    Entao('ela fica em espanhol, com a bandeira da Espanha marcada, mesmo estando na China', async ({ page }) => {
      await page.waitForTimeout(300);
      await esperarIdioma(page, 'es');
    }),
  ]);

  for (const codigo of ['en', 'es', 'zh', 'hi']) {
    const nome = IDIOMAS[codigo].nome;

    cenario(`Em ${nome}, nenhum texto da página ficou em português`, [
      Dado(`que abro a página em ${nome}`, async ({ page }) => {
        await prepararNavegador(page, { salvo: codigo, linguas: ['pt-BR'] });
        await abrirPagina(page);
        await esperarIdioma(page, codigo);
      }),
      Quando('leio todo o texto da página, inclusive o que só o leitor de tela ouve', async ({ page }) => {
        page.__corpus = await page.evaluate(() => {
          // A legenda do vídeo de teste (#qa-legenda) é da suíte, não do site.
          const corpo = document.body.cloneNode(true);
          corpo.querySelector('#qa-legenda')?.remove();
          const atributos = [...corpo.querySelectorAll('[aria-label],[title],[alt]')]
            .flatMap((el) => ['aria-label', 'title', 'alt'].map((a) => el.getAttribute(a)).filter(Boolean));
          return [corpo.textContent, ...atributos, document.title,
            document.querySelector('meta[name="description"]').content].join('\n');
        });
      }),
      Entao('não encontro nenhuma frase do português que tenha tradução', async ({ page }) => {
        const t = textos(codigo);
        const esquecidas = [];
        for (const [caminho, frase] of frases(pt)) {
          const traducao = caminho.split(/\.|\[|\]/).filter(Boolean).reduce((o, k) => o?.[k], t);
          if (traducao === frase) continue; // igual nos dois idiomas (nome próprio)
          for (const trecho of frase.split(/\{\w+\}/)) {
            const limpo = trecho.trim();
            if (limpo.split(/\s+/).length >= 4 && page.__corpus.includes(limpo)) {
              esquecidas.push(`${caminho}: "${limpo}"`);
            }
          }
        }
        expect(esquecidas).toEqual([]);
      }),
      E('a página passa na análise WCAG 2.2 A/AA também neste idioma', async ({ page }) => {
        const resultado = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .exclude('#qa-legenda')
          .setLegacyMode(true)
          .analyze();
        const doSite = resultado.violations
          .map((v) => ({ id: v.id, alvos: v.nodes.filter((n) => n.target.length === 1).map((n) => n.target.join(' ')) }))
          .filter((v) => v.alvos.length);
        expect(doSite).toEqual([]);
      }),
    ]);
  }
});
