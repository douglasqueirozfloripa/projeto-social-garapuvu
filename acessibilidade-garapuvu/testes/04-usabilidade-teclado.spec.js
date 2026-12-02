// Usabilidade para quem navega só pelo teclado — o mesmo caminho que o NVDA
// usa no modo de foco. Cobre as melhorias pedidas depois do 12º encontro.
const { funcionalidade, cenario, Dado, Quando, Entao, E, expect, abrirPagina } = require('../suporte/bdd');

const { focoAtual } = require('../suporte/teclado');

funcionalidade('Usabilidade com teclado', () => {
  cenario('A ordem do Tab no topo segue a ordem pedida', [
    Dado('que abro a página inicial', async ({ page }) => {
      await abrirPagina(page);
    }),
    Quando('aperto Tab até chegar a "Quero participar da próxima turma"', async ({ page, legenda, mundo }) => {
      // Dentro do vídeo, cada Tab passa por um controle do próprio YouTube e o
      // foco da página continua no <iframe>: essas repetições contam como uma
      // parada só, que é o que a pessoa percebe ("estou no vídeo").
      mundo.ordem = [];
      for (let i = 0; i < 25 && !/^button: Quero participar/.test(mundo.ordem.at(-1) ?? ''); i++) {
        await page.keyboard.press('Tab');
        const foco = await focoAtual(page);
        if (foco === mundo.ordem.at(-1)) continue;
        mundo.ordem.push(foco);
        await legenda.foco(`Tab → ${foco}`);
        await page.waitForTimeout(350);
      }
    }),
    Entao('o foco passa por: idioma, tema, vídeo de apresentação, Conheça os cursos e Quero participar da próxima turma', async ({ mundo }) => {
      expect(mundo.ordem).toHaveLength(5);
      expect(mundo.ordem[0]).toMatch(/^button: Idioma: Português/);
      expect(mundo.ordem[1]).toMatch(/^button: Mudar para o tema/);
      expect(mundo.ordem[2]).toBe('iframe: Vídeo de apresentação do Projeto Social Garapuvu');
      expect(mundo.ordem[3]).toMatch(/^a: Conheça os cursos/);
      expect(mundo.ordem[4]).toMatch(/^button: Quero participar da próxima turma/);
    }),
  ]);

  cenario('Depois de escolher um encontro, Tab e Shift+Tab não voltam para o topo', [
    Dado('que abro a página inicial', async ({ page }) => {
      await abrirPagina(page);
    }),
    Quando('foco o botão do Encontro 05 e aperto Enter', async ({ page }) => {
      await page.getByRole('button', { name: /Encontro 05/ }).focus();
      await page.keyboard.press('Enter');
    }),
    Entao('o foco vai para o player do encontro e o vídeo toca sozinho', async ({ page }) => {
      await expect(page.getByRole('group', { name: /^Player de vídeo: Encontro 05/ })).toBeFocused();
      await expect(page.locator('#encontros iframe')).toHaveAttribute('src', /autoplay=1/);
    }),
    Quando('espero o YouTube carregar e aperto Shift+Tab', async ({ page }) => {
      await page.waitForTimeout(2000);
      await page.keyboard.press('Shift+Tab');
    }),
    Entao('o foco vai para o botão do Módulo Bônus, o último item antes da seção de encontros', async ({ page }) => {
      await expect(page.locator('#modulo-botao-bonus')).toBeFocused();
    }),
    Quando('aperto Tab', async ({ page }) => {
      await page.keyboard.press('Tab');
    }),
    Entao('o foco vai para o atalho "Pular o vídeo", o primeiro item do player', async ({ page }) => {
      await expect(page.getByRole('link', { name: 'Pular o vídeo' })).toBeFocused();
      await expect(page.getByRole('link', { name: 'Pular o vídeo' })).toBeInViewport();
    }),
    Quando('aperto Tab de novo', async ({ page }) => {
      await page.keyboard.press('Tab');
    }),
    Entao('o foco entra no vídeo do encontro, e nunca no vídeo de apresentação do topo', async ({ page }) => {
      await expect(page.locator('#encontros iframe')).toBeFocused();
      expect(await focoAtual(page)).not.toContain('Vídeo de apresentação');
    }),
  ]);

  cenario('O Tab percorre os registros de aula antes de seguir para o próximo módulo', [
    Dado('que abro a página inicial e foco o botão "Quero participar da próxima turma", o último do topo', async ({ page }) => {
      await abrirPagina(page);
      await page.getByRole('button', { name: /Quero participar da próxima turma/ }).focus();
    }),
    Quando('percorro o Módulo 01 com Tab até chegar ao Módulo 02', async ({ page, legenda, mundo }) => {
      mundo.ordem = [];
      for (let i = 0; i < 30; i++) {
        await page.keyboard.press('Tab');
        const foco = await page.evaluate(() => {
          const elemento = document.activeElement;
          return elemento.id || elemento.getAttribute('aria-label') || elemento.textContent.trim();
        });
        mundo.ordem.push(foco);
        await legenda.foco(`Tab → ${await focoAtual(page)}`);
        if (foco === 'modulo-botao-02') break;
      }
    }),
    Entao('o foco passa pelo painel, pelos links de vídeo e anotações e chega ao Módulo 02', async ({ mundo }) => {
      expect(mundo.ordem).toEqual([
        'modulo-botao-01',
        'modulo-painel-01',
        'aula-01-0-encontro-01-video',
        'aula-01-0-encontro-01-anotacoes',
        'aula-01-1-encontro-02-video',
        'aula-01-1-encontro-02-anotacoes',
        'aula-01-2-encontro-02-video',
        'aula-01-2-encontro-02-anotacoes',
        'aula-01-2-encontro-05-video',
        'aula-01-2-encontro-05-anotacoes',
        'aula-01-2-encontro-06-video',
        'aula-01-2-encontro-06-anotacoes',
        'aula-01-3-encontro-04-video',
        'aula-01-3-encontro-04-anotacoes',
        'aula-01-4-encontro-04-video',
        'aula-01-4-encontro-04-anotacoes',
        'aula-01-5-encontro-06-video',
        'aula-01-5-encontro-06-anotacoes',
        'aula-01-5-encontro-12-video',
        'aula-01-5-encontro-12-anotacoes',
        'aula-01-5-encontro-13-video',
        'aula-01-5-encontro-13-anotacoes',
        'aula-01-6-encontro-07-video',
        'aula-01-6-encontro-07-anotacoes',
        'aula-01-7-encontro-05-video',
        'aula-01-7-encontro-05-anotacoes',
        'aula-01-7-encontro-08-video',
        'aula-01-7-encontro-08-anotacoes',
        'aula-01-8-encontro-09-video',
        'modulo-botao-02',
      ]);
    }),
    Quando('volto ao Módulo 02 e aperto Enter', async ({ page }) => {
      await page.locator('#modulo-botao-02').focus();
      await page.keyboard.press('Enter');
    }),
    Entao('o Módulo 02 abre e o Módulo 01 fecha', async ({ page }) => {
      await expect(page.locator('#modulo-botao-02')).toHaveAttribute('aria-expanded', 'true');
      await expect(page.locator('#modulo-botao-01')).toHaveAttribute('aria-expanded', 'false');
      await expect(page.locator('#modulo-painel-02')).toBeVisible();
      await expect(page.locator('#modulo-painel-01')).toBeHidden();
    }),
    Quando('aperto Tab duas vezes', async ({ page, legenda, mundo }) => {
      mundo.ordem = [];
      for (let i = 0; i < 2; i++) {
        await page.keyboard.press('Tab');
        mundo.ordem.push(await page.evaluate(() => document.activeElement.id));
        await legenda.foco(`Tab → ${await focoAtual(page)}`);
      }
    }),
    Entao('o foco entra no painel e depois no primeiro link de aula do Módulo 02', async ({ mundo }) => {
      expect(mundo.ordem).toEqual(['modulo-painel-02', 'aula-02-0-encontro-04-video']);
    }),
    E('as setas ↑ e ↓ também pulam direto entre os módulos', async ({ page }) => {
      await page.locator('#modulo-botao-03').focus();
      await page.keyboard.press('ArrowDown');
      await expect(page.locator('#modulo-botao-04')).toBeFocused();
      await page.keyboard.press('ArrowUp');
      await page.keyboard.press('ArrowUp');
      await expect(page.locator('#modulo-botao-02')).toBeFocused();
    }),
  ]);

  cenario('Todo elemento focável mostra o contorno de foco', [
    Dado('que abro a página inicial', async ({ page }) => {
      await abrirPagina(page);
    }),
    Quando('percorro a página inteira com Tab', async ({ page, legenda, mundo }) => {
      mundo.semContorno = [];
      mundo.visitados = [];
      for (let i = 0; i < 80; i++) {
        await page.keyboard.press('Tab');
        const info = await page.evaluate(() => {
          const a = document.activeElement;
          // Dentro do player do YouTube o foco é do YouTube: não é nosso contorno.
          if (!a || a === document.body || a.tagName === 'IFRAME') return null;
          const cs = getComputedStyle(a);
          const nome = (a.getAttribute('aria-label') || a.textContent).trim().replace(/\s+/g, ' ').slice(0, 60);
          const temContorno = cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2;
          return { nome, temContorno, rodape: !!a.closest('footer') };
        });
        if (!info) continue;
        if (!mundo.visitados.includes(info.nome)) {
          mundo.visitados.push(info.nome);
          await legenda.foco(`${info.temContorno ? '✓ contorno' : '✗ sem contorno'} — ${info.nome}`);
        }
        if (!info.temContorno) mundo.semContorno.push(info.nome);
        if (info.rodape && /GitHub/.test(info.nome)) break; // último link da página
      }
    }),
    Entao('todos têm contorno de pelo menos 2px', async ({ mundo }) => {
      expect([...new Set(mundo.semContorno)]).toEqual([]);
    }),
    E('o Tab chega até o último link do rodapé (sem armadilha de foco)', async ({ mundo }) => {
      expect(mundo.visitados.some((n) => /GitHub/.test(n))).toBe(true);
    }),
  ]);

  cenario('Alvos de clique e toque têm pelo menos 24×24 px (WCAG 2.5.8)', [
    Dado('que abro a página inicial', async ({ page }) => {
      await abrirPagina(page);
    }),
    Quando('meço todos os botões, links e abas visíveis', async ({ page, mundo }) => {
      mundo.pequenos = await page.evaluate(() =>
        [...document.querySelectorAll('button, a[href]')]
          .filter((e) => !e.closest('#qa-legenda') && e.getClientRects().length && !e.classList.contains('gp-pular'))
          .map((e) => ({ nome: (e.getAttribute('aria-label') || e.textContent).trim().slice(0, 50), r: e.getBoundingClientRect() }))
          .filter(({ r }) => r.width < 24 || r.height < 24)
          .map(({ nome, r }) => `${nome} (${Math.round(r.width)}×${Math.round(r.height)})`),
      );
    }),
    Entao('nenhum é menor que 24×24 px', async ({ mundo }) => {
      expect(mundo.pequenos).toEqual([]);
    }),
  ]);

  cenario('A escolha de tema continua valendo depois de recarregar', [
    Dado('que abro a página inicial no tema escuro', async ({ page }) => {
      await abrirPagina(page, { tema: 'dark' });
    }),
    Quando('troco para o tema claro com o teclado', async ({ page }) => {
      await page.getByRole('button', { name: /tema claro/ }).focus();
      await page.keyboard.press('Enter');
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    }),
    E('recarrego a página', async ({ page }) => {
      await page.reload();
    }),
    Entao('o tema claro continua ativo', async ({ page }) => {
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
      await expect(page.getByRole('button', { name: /tema escuro/ })).toBeVisible();
    }),
  ]);

  cenario('Com "reduzir movimento" ligado, nada fica escondido esperando animação', [
    Dado('que o sistema pede menos movimento e abro a página', async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await abrirPagina(page);
    }),
    Quando('ativo o link "Conheça os cursos"', async ({ page, mundo }) => {
      await page.getByRole('link', { name: 'Conheça os cursos' }).click();
      mundo.rolagemImediata = await page.evaluate(() => Math.round(window.scrollY));
    }),
    Entao('a página salta direto para a seção, sem rolagem suave', async ({ page, mundo }) => {
      const topoSecao = await page.locator('#conteudo').evaluate((e) => Math.round(e.getBoundingClientRect().top));
      expect(mundo.rolagemImediata).toBeGreaterThan(300);
      expect(Math.abs(topoSecao)).toBeLessThan(60);
    }),
    E('todos os blocos da página já estão visíveis (opacidade 1)', async ({ page }) => {
      const invisiveis = await page.evaluate(() =>
        [...document.querySelectorAll('main *')].filter((e) => e.style.opacity === '0').length,
      );
      expect(invisiveis).toBe(0);
    }),
    E('as transições do currículo ficam praticamente instantâneas', async ({ page }) => {
      const maiorDuracaoMs = await page.locator('.gp-modtab').evaluateAll((abas) =>
        Math.max(...abas.map((aba) =>
          getComputedStyle(aba).transitionDuration.split(',').reduce((maior, valor) => {
            const duracao = Number.parseFloat(valor);
            return Math.max(maior, valor.trim().endsWith('ms') ? duracao : duracao * 1000);
          }, 0),
        )),
      );
      expect(maiorDuracaoMs).toBeLessThanOrEqual(0.01);
    }),
  ]);
});
