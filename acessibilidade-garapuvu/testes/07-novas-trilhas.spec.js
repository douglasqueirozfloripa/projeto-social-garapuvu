const { funcionalidade, cenario, Dado, Quando, Entao, E, expect, abrirPagina } = require('../suporte/bdd');

funcionalidade('Conteúdo das novas trilhas e balanço de 2026', () => {
  cenario('O Módulo 05 apresenta Produção Musical com IA e visão de QA', [
    Dado('que abro a página inicial', async ({ page }) => {
      await abrirPagina(page);
    }),
    Quando('abro o Módulo 05', async ({ page }) => {
      await page.getByRole('button', { name: /Módulo 05/ }).click();
    }),
    Entao('o painel mostra a trilha Garapuvu SoundLab e suas aulas principais', async ({ page }) => {
      const botao = page.getByRole('button', { name: /Módulo 05/ });
      const painel = page.locator('#modulo-painel-05');
      await expect(botao).toHaveAttribute('aria-expanded', 'true');
      await expect(painel).toBeVisible();
      for (const texto of [
        'Garapuvu SoundLab',
        'Projeto-piloto: composição original de reggae e planejamento da produção',
        'Som, percepção e envelope ADSR',
        'Setup do GarageBand, gravação e organização dos takes',
        'IA responsável e POC de testes de interface web',
      ]) await expect(painel).toContainText(texto);
    }),
    E('as aulas usam fonte de pelo menos 15 px e espaçamento confortável', async ({ page }) => {
      const texto = page.getByText('Som, percepção e envelope ADSR', { exact: true });
      const medidas = await texto.evaluate((elemento) => {
        const estilo = getComputedStyle(elemento);
        const tamanho = Number.parseFloat(estilo.fontSize);
        return { tamanho, proporcaoLinha: Number.parseFloat(estilo.lineHeight) / tamanho };
      });
      expect(medidas.tamanho).toBeGreaterThanOrEqual(15);
      expect(medidas.proporcaoLinha).toBeGreaterThanOrEqual(1.4);
    }),
  ]);

  cenario('O Módulo 06 apresenta Salesforce, Trailhead e QA', [
    Dado('que abro a página inicial', async ({ page }) => {
      await abrirPagina(page);
    }),
    Quando('abro o Módulo 06', async ({ page }) => {
      await page.getByRole('button', { name: /Módulo 06/ }).click();
    }),
    Entao('o painel cobre a jornada Trailhead e os testes de API e interface', async ({ page }) => {
      const botao = page.getByRole('button', { name: /Módulo 06/ });
      const painel = page.locator('#modulo-painel-06');
      await expect(botao).toHaveAttribute('aria-expanded', 'true');
      await expect(painel).toBeVisible();
      for (const texto of [
        'Salesforce por dentro',
        'Trailhead: Trails, badges, certificações, carreiras e ambientes de prática',
        'Testes Apex: dados isolados, assertivas, volume e cobertura',
        'Testes de API REST: autorização, contrato, dados, erros e evidências',
        'Testes de interface: Jest para LWC e Playwright em uma POC Lightning',
      ]) await expect(painel).toContainText(texto);
    }),
  ]);

  cenario('Scrum e Kanban aparecem como exemplos na aula de KPIs', [
    Dado('que abro a página inicial', async ({ page }) => {
      await abrirPagina(page);
    }),
    Quando('abro o Módulo 01', async ({ page }) => {
      await page.locator('#modulo-botao-01').click();
    }),
    Entao('o currículo mantém uma aula de KPIs com exemplos, sem criar uma aula isolada de Scrum e Kanban', async ({ page }) => {
      const painel = page.locator('#modulo-painel-01');
      await expect(painel.locator('ol > li')).toHaveCount(9);
      await expect(painel).toContainText('Pirâmide de testes, métricas e KPIs de qualidade (com exemplos de Scrum, Kanban e Dragon Dreaming)');
      await expect(painel.getByText('Scrum e Kanban', { exact: true })).toHaveCount(0);
    }),
  ]);

  cenario('O módulo bônus lista os conteúdos extras e diferencia SQL planejado', [
    Dado('que abro a página inicial', async ({ page }) => {
      await abrirPagina(page);
    }),
    Quando('abro o módulo bônus', async ({ page }) => {
      await page.locator('#modulo-botao-bonus').click();
    }),
    Entao('o painel exibe as aulas extras com evidências dos encontros', async ({ page }) => {
      const botao = page.locator('#modulo-botao-bonus');
      const painel = page.locator('#modulo-painel-bonus');
      await expect(botao).toHaveAttribute('aria-expanded', 'true');
      await expect(painel).toBeVisible();
      const aulas = painel.locator('ol > li');
      await expect(aulas).toHaveCount(7);
      for (const texto of [
        'SQL e validação de dados — previsto para 2027',
        'Ferramentas de mercado',
        'Testes mobile',
        'Abertura e documentação de bugs',
        'Segurança de software',
        'Introdução à ferramenta Salesforce',
        'Engenharia reversa, segurança e permissões no macOS',
      ]) await expect(painel).toContainText(texto);

      const sql = aulas.nth(0);
      await expect(sql.locator('.gp-lesson-status')).toHaveCount(0);
      for (const [indice, encontro, video] of [
        [1, '08', 'Qr9_Tk8GpDY'],
        [2, '10', '0CR00ZmN4Ww'],
        [3, '08', 'Qr9_Tk8GpDY'],
        [4, '05', 'AK0daIca7Rs'],
        [5, '18', '4v3jSs8f6mA'],
      ]) {
        const aula = aulas.nth(indice);
        await expect(aula.locator('.gp-lesson-status')).toContainText('Concluído');
        await expect(aula.locator(`a[id$="-encontro-${encontro}-video"]`))
          .toHaveAttribute('href', `https://www.youtube.com/watch?v=${video}`);
      }
    }),
  ]);

  cenario('As aulas registradas mostram check, datas e links acessíveis', [
    Dado('que abro a página inicial', async ({ page }) => {
      await abrirPagina(page);
    }),
    Quando('abro o Módulo 01', async ({ page }) => {
      await page.locator('#modulo-botao-01').click();
    }),
    Entao('a aula apresenta a data do encontro, a publicação e os ícones de vídeo e anotações', async ({ page }) => {
      const linha = page.locator('#modulo-painel-01 .gp-lesson')
        .filter({ hasText: 'Fundamentos, riscos e estratégias de teste' });
      await expect(linha.locator('.gp-lesson-status')).toContainText('Concluído');
      await expect(linha).toContainText('Encontro 24/06/2026');
      await expect(linha).toContainText('vídeo publicado em 16/07/2026');
      await expect(linha.getByRole('link', { name: 'Assistir ao vídeo do encontro de 24/06/2026 no YouTube (abre em nova aba)' }))
        .toHaveAttribute('href', 'https://www.youtube.com/watch?v=j0xPg0aR4Hg');
      await expect(linha.getByRole('link', { name: 'Ler as anotações da IA do encontro de 24/06/2026 (abre em nova aba)' }))
        .toHaveAttribute('href', 'https://docs.google.com/document/d/13EFDQ8Kpl3xKbSnjJ5vJEj622qhxaJxUT9Xd2s9irqA/edit?tab=t.jexvx887n29r');
    }),
    E('o teste estático está concluído com evidências teóricas e práticas de ESLint e Sonar', async ({ page }) => {
      const linha = page.locator('#modulo-painel-01 .gp-lesson')
        .filter({ hasText: 'Teste estático, revisões e análise de código' });
      await expect(linha.locator('.gp-lesson-status')).toHaveCount(3);

      for (const [encontro, video, anotacoesUrl] of [
        ['02', 'ka4T2ZY4Z4I', 'https://docs.google.com/document/d/1lhOatY-BKWL54_8YUmaFbBNV-UZVxETfgdziEdejRJw/edit?tab=t.pfzppllc12i8'],
        ['05', 'AK0daIca7Rs', 'https://docs.google.com/document/d/13q6y2gH_uS7b7leriQf24Y8Rj7LDLw4EXSVy8eKa33k/edit?tab=t.iaryg7wmw6n7'],
        ['06', '9PoCda7gA5A', 'https://docs.google.com/document/d/1_hHixb7BjJKVN1cEX2SQF_FJgD-3zx3eurRuP_jWk-0/edit?tab=t.9tdog1ejluhu'],
      ]) {
        await expect(linha.locator(`a[id$="-encontro-${encontro}-video"]`))
          .toHaveAttribute('href', `https://www.youtube.com/watch?v=${video}`);
        await expect(linha.locator(`a[id$="-encontro-${encontro}-anotacoes"]`))
          .toHaveAttribute('href', anotacoesUrl);
      }
    }),
    E('as técnicas de caixa preta, branca e por experiência estão concluídas com evidência do encontro 04', async ({ page }) => {
      const linha = page.locator('#modulo-painel-01 .gp-lesson')
        .filter({ hasText: 'Técnicas de caixa preta, branca e por experiência' });
      await expect(linha.locator('.gp-lesson-status')).toContainText('Concluído');
      await expect(linha).toContainText('Encontro 15/07/2026');
      await expect(linha).toContainText('vídeo publicado em 16/07/2026');
      await expect(linha.locator('a[id$="-encontro-04-video"]'))
        .toHaveAttribute('href', 'https://www.youtube.com/watch?v=ozcOjpgV9uY');
      await expect(linha.locator('a[id$="-encontro-04-anotacoes"]'))
        .toHaveAttribute('href', 'https://docs.google.com/document/d/1v36-vESilel5LS7ilzn4n9XsjX3I-sJnM0ZrQiO-oiY/edit?tab=t.x35k0dm9qztr');
    }),
    Quando('abro o módulo bônus', async ({ page }) => {
      await page.locator('#modulo-botao-bonus').click();
    }),
    E('a introdução ao Salesforce apresenta seus registros de Meet', async ({ page }) => {
      const linha = page.locator('#modulo-painel-bonus .gp-lesson')
        .filter({ hasText: 'Introdução à ferramenta Salesforce' });
      await expect(linha.locator('.gp-lesson-status')).toContainText('Concluído');
      await expect(linha).toContainText('Encontro 18/11/2026');
      await expect(linha).toContainText('vídeo publicado em 19/11/2026');
      await expect(linha.getByRole('link', { name: 'Assistir ao vídeo do encontro de 18/11/2026 no YouTube (abre em nova aba)' }))
        .toHaveAttribute('href', 'https://www.youtube.com/watch?v=4v3jSs8f6mA');
      await expect(linha.getByRole('link', { name: 'Ler as anotações da IA do encontro de 18/11/2026 (abre em nova aba)' }))
        .toHaveAttribute('href', 'https://docs.google.com/document/d/11XbG7UqW_YQUYTvKw5EGXTNdWn78Uyqie10DzPE8niQ/edit');
    }),
    Quando('abro o Módulo 05', async ({ page }) => {
      await page.locator('#modulo-botao-05').click();
    }),
    Entao('a trilha planejada não aparece como concluída', async ({ page }) => {
      await expect(page.locator('#modulo-painel-05 .gp-lesson-status')).toHaveCount(0);
    }),
  ]);

  cenario('O Módulo 03 conclui tópicos comprovados e mantém Cursor como citação', [
    Dado('que abro a página inicial', async ({ page }) => {
      await abrirPagina(page);
    }),
    Quando('abro o Módulo 03', async ({ page }) => {
      await page.locator('#modulo-botao-03').click();
    }),
    Entao('os tópicos com prática documentada têm evidências de encontros', async ({ page }) => {
      const painel = page.locator('#modulo-painel-03');
      const aulas = painel.locator('.gp-lesson');
      await expect(aulas).toHaveCount(6);
      for (const indice of [0, 2, 3, 4, 5]) {
        await expect(aulas.nth(indice).locator('.gp-lesson-status').first()).toContainText('Concluído');
      }

      const cursor = aulas.nth(1);
      await expect(cursor.locator('.gp-lesson-status')).toHaveCount(0);
      await expect(cursor.locator('.gp-lesson-citation')).toContainText('Citado em encontro; sem aula prática dedicada');
      await expect(cursor.getByRole('link', { name: 'Assistir ao vídeo do encontro de 28/10/2026 no YouTube (abre em nova aba)' }))
        .toHaveAttribute('href', 'https://www.youtube.com/watch?v=tNJ1pnhPU-A');
    }),
  ]);

  cenario('O Módulo 02 conclui práticas de teste e os tópicos de GitHub e portfólio', [
    Dado('que abro a página inicial', async ({ page }) => {
      await abrirPagina(page);
    }),
    Quando('abro o Módulo 02', async ({ page }) => {
      await page.locator('#modulo-botao-02').click();
    }),
    Entao('as aulas concluídas mostram as evidências dos encontros', async ({ page }) => {
      const painel = page.locator('#modulo-painel-02');
      for (const titulo of [
        'Testes funcionais e rastreabilidade',
        'Testes exploratórios e session-based testing',
      ]) {
        const aula = painel.locator('.gp-lesson').filter({ hasText: titulo });
        await expect(aula.locator('.gp-lesson-status')).toHaveCount(3);
        await expect(aula.locator('a[id$="-encontro-10-video"]'))
          .toHaveAttribute('href', 'https://www.youtube.com/watch?v=0CR00ZmN4Ww');
        await expect(aula.locator('a[id$="-encontro-10-anotacoes"]'))
          .toHaveAttribute('href', 'https://docs.google.com/document/d/1OzyMOvJeRfix-jpYYHjhjG_WLHhtsaam5oPnPZ37dQg/edit');
      }
      for (const titulo of [
        'GitHub, frameworks e boas práticas',
        'Currículo, LinkedIn e portfólio',
      ]) {
        const aula = painel.locator('.gp-lesson').filter({ hasText: titulo });
        await expect(aula.locator('.gp-lesson-status')).toContainText('Concluído');
        await expect(aula.locator('a[id$="-encontro-07-video"]'))
          .toHaveAttribute('href', 'https://www.youtube.com/watch?v=NghZVfJEY28');
        await expect(aula.locator('a[id$="-encontro-07-anotacoes"]'))
          .toHaveAttribute('href', 'https://docs.google.com/document/d/17VSYP8pfZIusA4f4ezxy15tMMATbIWiRVrX22lIofO8/edit?tab=t.ykolu0yl262x');
      }
    }),
  ]);

  cenario('Cases práticos mostram projetos, encontros, vídeos e anotações', [
    Dado('que abro a página inicial', async ({ page }) => {
      await abrirPagina(page);
    }),
    Entao('os onze cards incluem os cases prioritários com links verificáveis', async ({ page }) => {
      const secao = page.locator('#cases-praticos');
      await expect(secao.getByRole('heading', { name: 'Conceitos de QA aplicados em projetos' })).toBeVisible();
      await expect(secao.locator('article[data-case]')).toHaveCount(11);

      const abner = secao.locator('[data-case="abner-acessibilidade"]');
      await expect(abner).toHaveAttribute('data-featured', 'true');
      await expect(abner.locator('.gp-pratica-destaque')).toHaveText('Case em destaque');
      await expect(abner).toContainText('áudio simulado e legendas explicando os passos do teste');
      await expect(abner.getByRole('link', { name: /LinkedIn de Abner Matheus de Andrade/ }))
        .toHaveAttribute('href', 'https://www.linkedin.com/in/abner-matheus-de-andrade/');
      await expect(abner.getByRole('link', { name: 'Assistir ao vídeo do encontro de 15/09/2026 no YouTube (abre em nova aba)' }))
        .toHaveAttribute('href', 'https://www.youtube.com/watch?v=rwNbHUvoSp0');
      await expect(abner.getByRole('link', { name: 'Assistir ao vídeo do encontro de 23/09/2026 no YouTube (abre em nova aba)' }))
        .toHaveAttribute('href', 'https://www.youtube.com/watch?v=6ANsxl2F4js');

      const freelancer = secao.locator('[data-case="freelancer360"]');
      await expect(freelancer.getByRole('link', { name: /Abrir demonstração do FreeLancer360/ }))
        .toHaveAttribute('href', 'https://projeto-social-garapuvu-free360.vercel.app/');
      await expect(freelancer.locator('a').filter({ hasText: 'Exemplos de plano de teste' }))
        .toHaveAttribute('href', 'https://docs.google.com/document/d/1I7QkdWdVyEXnICIKRAbY_OPcJN40NgJlkY80QUr6dvk/edit?tab=t.0');
      await expect(freelancer.locator('a').filter({ hasText: 'Matriz de rastreabilidade' }))
        .toHaveAttribute('href', 'https://docs.google.com/spreadsheets/d/1Kk3VftDfRDAakWgkgRYM5hBO_Z0oiaBp/edit?gid=1561088078#gid=1561088078');

      const portfolio = secao.locator('[data-case="portfolio-github"]');
      await expect(portfolio).toContainText('dois alunos publicaram seus portfólios usando GitHub e Vercel');
      await expect(portfolio.getByRole('link', { name: 'Assistir ao vídeo do encontro de 05/08/2026 no YouTube (abre em nova aba)' }))
        .toHaveAttribute('href', 'https://www.youtube.com/watch?v=NghZVfJEY28');
      await expect(portfolio.getByRole('link', { name: 'Ler as anotações da IA do encontro de 05/08/2026 (abre em nova aba)' }))
        .toHaveAttribute('href', 'https://docs.google.com/document/d/17VSYP8pfZIusA4f4ezxy15tMMATbIWiRVrX22lIofO8/edit?tab=t.ykolu0yl262x');

      const awaken = secao.locator('[data-case="app-awaken"]');
      await expect(awaken).toContainText('111 casos de teste para seis jornadas mobile');
      await expect(awaken.getByRole('link', { name: /Plano de testes do Awaken Mobile/ }))
        .toHaveAttribute('href', 'https://docs.google.com/spreadsheets/d/1X1_N2xd08_yOtsGDEaa3YfPilRMlJo4qbiJRT3Q1Ouw/edit?gid=8834186#gid=8834186');
      await expect(awaken.getByRole('link', { name: 'Assistir ao vídeo do encontro de 26/08/2026 no YouTube (abre em nova aba)' }))
        .toHaveAttribute('href', 'https://www.youtube.com/watch?v=0CR00ZmN4Ww');

      const jogo = secao.locator('[data-case="ervas-do-brasil"]');
      await expect(jogo).toContainText('239 testes unitários, 38 testes de interface e lint');
      await expect(jogo.getByRole('link', { name: 'Assistir ao vídeo do encontro de 28/10/2026 no YouTube (abre em nova aba)' }))
        .toHaveAttribute('href', 'https://www.youtube.com/watch?v=tNJ1pnhPU-A');
      await expect(jogo.getByRole('link', { name: 'Ler as anotações da IA do encontro de 28/10/2026 (abre em nova aba)' }))
        .toHaveAttribute('href', 'https://docs.google.com/document/d/1qiYHfPTj2uuJPyR6H5fJMu26m3G-NJW6Nj8hGitPM2c/edit');

      const helpUs = secao.locator('[data-case="help-us"]');
      await expect(helpUs.getByRole('link', { name: /HelpUS/ }))
        .toHaveAttribute('href', 'https://github.com/douglasqueirozfloripa/help_us');
      const comunidade = secao.locator('[data-case="qa-guardioes"]');
      await expect(comunidade).toContainText('Playwright');
      await expect(comunidade).toContainText('Selenium');
    }),
  ]);

  cenario('Os cards de cases não quebram no desktop', [
    Dado('que abro a página inicial em uma tela desktop', async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      await abrirPagina(page);
    }),
    Quando('levo a seção de cases para a tela', async ({ page }) => {
      await page.locator('#cases-praticos').scrollIntoViewIfNeeded();
    }),
    Entao('os cards usam duas colunas e nenhum conteúdo ultrapassa sua largura', async ({ page }) => {
      const grid = page.locator('#cases-praticos .gp-pratica-grid');
      const colunas = await grid.evaluate((elemento) => getComputedStyle(elemento).gridTemplateColumns.split(' ').length);
      expect(colunas).toBe(2);
      const excedentes = await page.locator('#cases-praticos article[data-case]').evaluateAll((cards) =>
        cards.filter((card) => card.scrollWidth > card.clientWidth + 1).map((card) => card.dataset.case),
      );
      expect(excedentes).toEqual([]);
    }),
  ]);

  cenario('O balanço 2026 diferencia alcance, portfólios e certificação', [
    Dado('que abro a página inicial', async ({ page }) => {
      await abrirPagina(page);
    }),
    Entao('o checklist apresenta os dados informados sem contar alcance como conclusão', async ({ page }) => {
      const secao = page.locator('section[aria-labelledby="marcos-titulo"]');
      for (const texto of [
        'Dois alunos trabalharam GitHub/LinkedIn e publicaram portfólios com Vercel',
        'Dois notebooks foram doados para dois alunos de Santa Catarina',
        'Mais de 50 e-mails conectados ao Meet; indicador de alcance, não de concluintes',
        'Certificado final: nenhum aluno concluiu até agora',
        'Testes mobile abordados somente como validação de responsividade',
        'Primeiro case de comunidade atendida: site QA Guardiões e prática de QA no protótipo/playground',
        'Salesforce: aula de 18/11/2026 concluída; gravação publicada no YouTube',
        'GarageBand com olhar de QA: introdução à trilha de Produção Musical com IA e Visão de QA para 2027; gravação publicada',
        'Conteúdo de SQL previsto para 2027',
      ]) await expect(secao).toContainText(texto);
      const salesforce = secao.locator('li')
        .filter({ hasText: 'Salesforce: aula de 18/11/2026 concluída' });
      await expect(salesforce.locator('[data-estado]')).toHaveAttribute('data-estado', 'done');
      await expect(salesforce.getByRole('link', { name: /Assistir ao vídeo do encontro 18/ }))
        .toHaveAttribute('href', 'https://www.youtube.com/watch?v=4v3jSs8f6mA');
      const garageBand = secao.locator('li')
        .filter({ hasText: 'GarageBand com olhar de QA: introdução à trilha' });
      await expect(garageBand.locator('[data-estado]')).toHaveAttribute('data-estado', 'done');
      await expect(garageBand.getByRole('link', { name: /Assistir à gravação da aula introdutória/ }))
        .toHaveAttribute('href', 'https://www.youtube.com/watch?v=B20WlBMfR9k');
      const certificado = secao.locator('li').filter({ hasText: 'Certificado final: nenhum aluno concluiu até agora' });
      await expect(certificado).toContainText('Quem concluir o desafio receberá certificado emitido pelo instrutor');
      await expect(certificado).toContainText('três repositórios públicos em uma semana');
      await expect(certificado).toContainText('Cypress e Robot Framework');
      await expect(certificado.getByRole('link', { name: /Ler o enunciado completo do desafio de QA/ }))
        .toHaveAttribute('href', 'https://github.com/douglasqueirozfloripa/projeto-social-garapuvu/blob/main/Desafio%20Final/DesafioFinal_QA_Automacao_de_Testes.pdf');
      await expect(certificado.getByRole('link', { name: /Douglas Adriano Queiroz no LinkedIn/ }))
        .toHaveAttribute('href', 'https://br.linkedin.com/in/douglas-adriano-queiroz-ctfl-680b1978');
      const caseCard = page.locator('#case-comunidade-titulo').locator('..');
      await expect(caseCard).toContainText('O Projeto Social Garapuvu construiu o site da Comunidade QA Guardiões como seu primeiro case de comunidade atendida.');
      await expect(caseCard).toContainText('concluir os 12 desafios');
      await expect(caseCard).toContainText('enviar vídeos comprovando o resultado esperado de cada um');
      await expect(caseCard).toContainText('certificado PDF da comunidade');
      await expect(page.getByRole('link', { name: /Visitar o site da Comunidade QA Guardiões/ }))
        .toHaveAttribute('href', 'https://comunidade-qa-guardioes.firebaseapp.com/');
      await expect(page.getByRole('link', { name: /Acessar o playground de QA/ }))
        .toHaveAttribute('href', 'https://comunidade-qa-guardioes.firebaseapp.com/playground');
    }),
  ]);

  cenario('Os estados do checklist continuam claros sem depender de cores', [
    Dado('que abro a página inicial', async ({ page }) => {
      await abrirPagina(page);
    }),
    Quando('simulo uma visualização em escala de cinza', async ({ page, mundo }) => {
      mundo.secao = page.locator('section[aria-labelledby="marcos-titulo"]');
      await mundo.secao.evaluate((elemento) => { elemento.style.filter = 'grayscale(1)'; });
    }),
    Entao('cada estado mantém um símbolo visual e um rótulo para leitor de tela', async ({ mundo }) => {
      // O símbolo é um ícone SVG (✓ check, ◐ meio círculo, → seta, ! exclamação):
      // cada estado tem um desenho próprio, então dá para distinguir sem cor.
      const estados = [
        { item: 'Primeira turma de 2026 iniciada', estado: 'done', rotulo: 'concluído' },
        { item: 'Primeiro case de comunidade atendida: site QA Guardiões', estado: 'done', rotulo: 'concluído' },
        { item: 'Salesforce: aula de 18/11/2026 concluída', estado: 'done', rotulo: 'concluído' },
        { item: 'GarageBand com olhar de QA: introdução à trilha', estado: 'done', rotulo: 'concluído' },
        { item: 'Certificado final: nenhum aluno concluiu até agora', estado: 'pending', rotulo: 'pendente' },
        { item: 'Meta de 30 formados: confirmar o total de concluintes ao fechar o ano', estado: 'review', rotulo: 'a confirmar' },
      ];
      const desenhos = {};

      for (const estado of estados) {
        const item = mundo.secao.locator('li').filter({ hasText: estado.item });
        await expect(item).toHaveCount(1);
        const simbolo = item.locator('[data-estado]');
        await expect(simbolo).toHaveAttribute('data-estado', estado.estado);
        await expect(simbolo.locator('svg')).toBeVisible();
        desenhos[estado.estado] = await simbolo.locator('svg').innerHTML();
        await expect(item.locator('.gp-sr-only').last()).toHaveText(` (${estado.rotulo})`);
      }
      expect(new Set(Object.values(desenhos)).size).toBe(3);
    }),
  ]);
});
