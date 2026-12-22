# Projeto Social Garapuvu 2026

Repositório do **Projeto Social Garapuvu** — curso social e gratuito de **Qualidade de Software (QA)**,
da fundamentação teórica (CTFL 4.0) à automação de testes com IA, Data Science e projetos reais de código.

Aqui convivem o **material didático** (36 aulas e práticas do ciclo 2026, mais uma introdução à ferramenta
Salesforce para o encontro de 2 de dezembro de 2026 e a Aula B7 de engenharia reversa e segurança,
prevista para o encontro 20), os
**projetos de código** construídos ao longo da trilha e duas novas trilhas anunciadas para 2027:
Produção Musical com QA e Salesforce com QA.

- **Instrutor:** Douglas Queiroz — CTFL
- **Landing page:** [projeto-garapuvu](https://projeto-garapuvu.web.app) (Firebase Hosting), em
  **português (Brasil e Guiné-Bissau), criolo da Guiné-Bissau, português de Portugal, inglês, espanhol, chinês e hindi**
- **Instagram:** [@projetogarapuvu](https://www.instagram.com/projetogarapuvu/)

**497 testes automatizados** distribuídos em 6 projetos: os 317 dos cinco projetos de código e
os 180 da landing page (traduções e interface/acessibilidade). Veja [Testes e cobertura](#testes-e-cobertura).

---

## Índice

- [Estrutura do repositório](#estrutura-do-repositório)
- [Trilha de aulas](#trilha-de-aulas)
- [Projetos de código](#projetos-de-código)
- [Testes e cobertura](#testes-e-cobertura)
- [Desafios e materiais de apoio](#desafios-e-materiais-de-apoio)
- [Design system](#design-system)

---

## Estrutura do repositório

```
projeto-social-garapuvu/
├── src/  index.html  vite.config.js       → Landing page do projeto (Vite + React + Firebase)
│   ├── src/dados.js                       → vídeos, links, datas e durações (sem texto)
│   └── src/i18n/                          → idiomas: textos (locales/), detecção, bandeiras e testes
├── acessibilidade-garapuvu/               → Testes de interface da landing (Playwright, NVDA simulado)
├── firebase.json  firestore.rules         → Hosting + Firestore (contador de visitantes)
│
├── Modulo 0 - Introdução/                 → Boas-vindas, preparação de ambiente, guia de estudos
├── Modulo 1 - Fundamentos CTFL/           → Aulas 01–10 (teoria CTFL 4.0)
├── Modulo 2 - Pratica em Testes/          → Aulas 11–20 (prática) + plano de teste
├── Modulo 3 - IA e GitHub Copilot/        → Aulas 21–26 (IA generativa aplicada a QA)
├── Modulo 4 - Data Science e Testes/      → Aulas 27–31 + Desafio Churn (Python e RapidMiner)
├── Modulo 5 - Produção Musical e QA com IA/ → E-book e caderno de prompts (trilha planejada para 2027)
├── Modulo 6 - Salesforce e QA/            → E-book Trailhead, QA, API e interface (proposta para 2027)
├── Modulo Bonus - Mercado/                → Aulas bônus B1–B7 (mercado, Salesforce, engenharia reversa)
├── Projeto Pratico - App do Curso/        → Aula P0 — apresentação dos apps
├── Desafio Final/                         → Enunciado do desafio de automação
│
├── meu-primeiro-app-freelancers-360/      → Projeto full-stack (FreelaAvalia 360)
├── catch-request-garapuvu/                → Ferramenta de captura e análise de requests
├── experimentos-engenharia-reversa/       → Laboratório Redragon M711 no macOS (Aula B7)
├── design/                                → Design system + tokens do Figma
└── syllabus_ctfl_4.0br.pdf                → Syllabus oficial CTFL 4.0 (PT-BR)
```

---

## Trilha de aulas

### Módulo 0 — Introdução
| Aula | Assunto |
|---|---|
| 00 | Boas-vindas e visão geral |
| 0.1 | Preparação do ambiente (Windows / macOS) |
| — | Guia de estudos e links |

### Módulo 1 — Fundamentos CTFL
| Aula | Assunto |
|---|---|
| 01 | Fundamentos de teste |
| 02 | Modelos ágeis, DevOps e CI/CD |
| 03 | Teste estático e revisões |
| 04 | Níveis e tipos de teste |
| 05 | Técnicas de teste |
| 06 | Acessibilidade, usabilidade e UX |
| 07 | Gerenciamento, planejamento e estimativas |
| 08 | Ferramentas, performance e Planning Poker |
| 09 | Pirâmide de testes, métricas e KPIs — com exemplos de Scrum, Kanban e Dragon Dreaming |

> A gravação [9 — KPIs, testes de mutação, Scrum, Kanban e Dragon Dreaming](https://www.youtube.com/watch?v=dEPaOIIlan8)
> registra Scrum e Kanban como exemplos citados na aula, não como uma aula independente.

> **Case em destaque — acessibilidade com Abner Matheus de Andrade:** no encontro
> 12, testes com teclado e leitor de tela revelaram barreiras de foco e navegação.
> No encontro 13, a prática evoluiu para testes Playwright/BDD com áudio simulado
> e legendas explicando os passos do teste. Assista ao [encontro com Abner](https://www.youtube.com/watch?v=rwNbHUvoSp0)
> e conheça o [LinkedIn do Abner](https://www.linkedin.com/in/abner-matheus-de-andrade/).

> **Técnicas de caixa preta, caixa branca e baseadas em experiência — concluído:** no encontro 04, foram explicadas e demonstradas no sistema FreeLancer360, incluindo partição de equivalência, tabela de decisão e análise do código.
> Assista ao [vídeo](https://www.youtube.com/watch?v=ozcOjpgV9uY) e consulte as
> [anotações do encontro](https://docs.google.com/document/d/1v36-vESilel5LS7ilzn4n9XsjX3I-sJnM0ZrQiO-oiY/edit?tab=t.x35k0dm9qztr).

> **Teste estático, revisões e análise de código — concluído:** o encontro 02 cobre os conceitos e as revisões; os encontros 05 e 06 aplicam ESLint, SonarQube e Quality Gate ao projeto [Garapuvu Catch Request](https://github.com/douglasqueirozfloripa/garapuvu-catch-request).

### Módulo 2 — Prática em Testes
| Aula | Assunto |
|---|---|
| 10 | Testes funcionais e rastreabilidade |
| 11 | Testes exploratórios |
| 12 | Testes automatizados E2E |
| 13 | Testes de API |
| 14 | Layout e cross-browser |
| 15 | Usabilidade e heurísticas de Nielsen |
| 16 | Meu primeiro app + deploy |
| 17 | GitHub, frameworks e boas práticas |
| 18 | Currículo, LinkedIn e portfólio |
| 19 | Simulados e certificação CTFL |

> Inclui `plano de teste/` com o **Plano de Teste** (exemplos da Aula 07) e a
> **Matriz de Rastreabilidade** do FreelaAvalia 360.

> **Testes funcionais e rastreabilidade — concluído:** os encontros 04 e 07
> demonstram os fluxos funcionais e a matriz requisito → caso de teste → defeito;
> o encontro 10 acrescenta a execução no aplicativo mobile de um colega.
> **Testes exploratórios e session-based testing — concluído:** a exploração
> aparece nos encontros 04, 07 e 10; neste último, os alunos testaram o app de
> gamificação de exercícios, registraram achados e combinaram a coleta de evidências.
> A planilha do [App Awaken](https://docs.google.com/spreadsheets/d/1X1_N2xd08_yOtsGDEaa3YfPilRMlJo4qbiJRT3Q1Ouw/edit?gid=8834186#gid=8834186)
> organiza 111 casos para seis jornadas; é um plano de cobertura, não um relatório
> de execução integral.
> Materiais: [exemplos de plano de teste](https://docs.google.com/document/d/1I7QkdWdVyEXnICIKRAbY_OPcJN40NgJlkY80QUr6dvk/edit?tab=t.0)
> e [matriz de rastreabilidade](https://docs.google.com/spreadsheets/d/1Kk3VftDfRDAakWgkgRYM5hBO_Z0oiaBp/edit?gid=1561088078#gid=1561088078).

> **GitHub, frameworks e boas práticas — concluído:** as anotações do encontro 07 registram a escolha de frameworks, colaboração em repositórios e revisão de código.
> **Currículo, LinkedIn e portfólio — concluído:** dois alunos publicaram portfólios com GitHub e Vercel, conforme o balanço do projeto.
> Consulte o [vídeo](https://www.youtube.com/watch?v=NghZVfJEY28) e as
> [anotações do encontro 07](https://docs.google.com/document/d/17VSYP8pfZIusA4f4ezxy15tMMATbIWiRVrX22lIofO8/edit?tab=t.ykolu0yl262x).
> Os links individuais dos portfólios não foram incluídos porque não estão disponíveis neste registro.

### Aulas bônus — o que o mercado cobra no dia a dia de QA

Inclui ferramentas de mercado e abertura de bugs (encontro 08), testes mobile
(encontro 10), segurança de software (encontro 05) e introdução ao Salesforce
(encontro 18). SQL e validação de dados seguem planejados para 2027, sem serem
marcados como conteúdo já lecionado. A Aula B7 — engenharia reversa, segurança e
permissões no macOS — está prevista para o encontro 20, a última aula de 2026.

### Módulo 3 — IA e ferramentas assistidas por IA
| Aula | Assunto |
|---|---|
| 20 | Introdução à IA generativa |
| 21 | Ferramentas de programação com IA (Cursor, Copilot e Claude) |
| 22 | Programação assistida por IA |
| 23 | Testes automatizados com IA |
| 24 | IA para documentação e qualidade |
| 25 | Projeto prático: IA + testes E2E |

> Os vídeos e projetos registram prática suficiente para identificar como
> concluídos os tópicos de IA generativa, programação assistida, testes
> automatizados, documentação/qualidade e projeto com E2E. Cursor aparece no
> encontro de 28/10 como ferramenta citada, sem evidência de uma aula prática
> dedicada; por isso, esse tópico permanece como referência, não como concluído.
> A página do projeto reúne os registros e os links para os cases.

### Módulo 4 — Data Science e Testes
| Aula | Assunto |
|---|---|
| 26 | Introdução a Data Science e testes |
| 27 | Testes com Python e pytest |
| 28 | Qualidade e validação de dados |
| 29 | Automação: unit, API e interface |
| 30 | Desafio final de Data Science |

> Acompanha `Roteiro_do_Apresentador_Modulo4.md`, o guia de estudos do módulo e o
> **Desafio Churn** em duas versões (Python e RapidMiner/Altair AI Studio).

### Balanço de 2026 — entregas e objetivos em acompanhamento

Checklist consolidado a partir dos materiais do repositório, do resumo do Google Meet de 1º de dezembro,
dos vídeos públicos do [canal do projeto](https://www.youtube.com/channel/UCST9VOQUtVUC2A2enxcJsQQ)
e das informações fornecidas pela coordenação:

- Nos registros de aula, o currículo identifica encontros concluídos, mostra a data do Meet e a
  publicação do vídeo, com links acessíveis para o YouTube e as anotações do Gemini quando disponíveis.
- **Concluído:** turma iniciada, encontros remotos semanais e conteúdo dos Módulos 1–4 organizado.
- **Concluído:** encontros do Meet combinaram temas de QA, segurança, API, performance,
  acessibilidade, automação com IA e projetos práticos.
- **Concluído:** testes mobile tratados somente como validação de responsividade.
- **Case da primeira comunidade atendida:** o Projeto Social Garapuvu construiu o
  [site da Comunidade QA Guardiões](https://comunidade-qa-guardioes.firebaseapp.com/); o protótipo
  e o [playground](https://comunidade-qa-guardioes.firebaseapp.com/playground) apoiaram práticas de QA
  e abertura de bugs. O certificado próprio do playground exige concluir 12 desafios e enviar vídeos
  comprovando os resultados; após conferência, é emitido em PDF com carga horária, código de verificação
  e conteúdo programático. Ele é diferente do desafio de certificado do curso Garapuvu.
- **Concluído:** práticas registradas em projetos como o site QA Guardiões, apps Flutter, o MVP Acessa Aí
  e o jogo Ervas do Brasil, que recebeu playtest e correções.
- **Concluído:** dois alunos trabalharam GitHub, LinkedIn e publicaram seus portfólios com Vercel.
- **Concluído:** dois notebooks foram doados para dois alunos de Santa Catarina.
- **Alcance informado:** mais de 50 e-mails conectados ao Google Meet; isso não significa 50 alunos
  únicos, concluintes ou certificados.
- **Concluído:** introdução ao Salesforce no encontro de 18/11/2026; vídeo publicado em 19/11:
  [assistir à gravação](https://www.youtube.com/watch?v=4v3jSs8f6mA).
- **Concluído:** encontro 19 em 02/12/2026, com upgrades do site e do FreeAvalia 360 e introdução à
  Produção Musical com IA e Visão de QA; [assistir à gravação](https://www.youtube.com/watch?v=B20WlBMfR9k).
- **Concluído:** encontro introdutório de GarageBand com olhar de QA e apresentação da trilha de Produção Musical com IA e Visão de QA para 2027; [gravação publicada no YouTube](https://www.youtube.com/watch?v=B20WlBMfR9k).
- **Planejado para 2027:** conteúdo de SQL.
- **Pendente:** nenhum aluno concluiu o desafio do certificado até agora. Quem concluir receberá
  certificado emitido pelo instrutor [Douglas Adriano Queiroz](https://br.linkedin.com/in/douglas-adriano-queiroz-ctfl-680b1978).
- **A confirmar:** total de concluintes frente à meta de 30 pessoas e quais parcerias empresariais foram
  formalizadas. Não confundir conexões no Meet com conclusão do curso.

Este balanço é um checklist de evidências públicas e dados agregados, não uma auditoria da presença
individual. Os materiais e as duas novas trilhas de 2027 estão detalhados nas seções seguintes.

### Módulo 5 — Produção Musical com IA e Visão de QA (planejado para 2027)

Nova trilha anunciada como **Garapuvu SoundLab**. O piloto propõe uma demo original de reggae no
GarageBand para Mac, com instrumentos, voz principal, segunda voz e backing vocals. O e-book aborda
fundamentos musicais (incluindo mapas de teclado e acordes), produção, IA responsável e qualidade de
áudio e interface; o caderno separado orienta os prompts da preparação à primeira composição.

> Materiais em PowerPoint e PDF, com um caderno de prompts separado: `Modulo 5 - Produção Musical e QA com IA/`.
> **Apostila completa (PDF, 44 páginas):** aprofunda o e-book — fundamentos de áudio e de música
> aplicados ao reggae, tour do GarageBand passo a passo, o projeto-piloto de ponta a ponta, gravação
> de voz, mixagem e masterização (LUFS e true peak), o olhar de QA (critérios de aceite, plano e casos
> de teste, relatório de defeitos de áudio, regressão e checklist de entrega), IA responsável, atalhos,
> glossário e solução de problemas, com exercícios em cada capítulo.
> O encontro introdutório sobre GarageBand com olhar de QA foi realizado em 02/12/2026 e apresentou a trilha prevista para 2027; [assista à gravação](https://www.youtube.com/watch?v=B20WlBMfR9k).
> A trilha completa, com datas, duração e escopo final a validar com a turma, permanece planejada para 2027.
> O plugin de guitarra fica para exploração em aula.

### Módulo 6 — Salesforce e QA (proposta para 2027)

E-book **Salesforce por dentro** com visão geral do ecossistema Salesforce e das principais famílias de
aprendizagem/carreira do Trailhead, seguido de uma trilha Garapuvu detalhada de QA: administração e
qualidade de dados, Apex, REST API, interface Lightning, Jest, Playwright, regressão e capstone.
O mapa não pretende enumerar todo o catálogo Trailhead, que é dinâmico; o conteúdo destaca caminhos
representativos e deve ser revisado antes da turma.

> Arquivos em `Modulo 6 - Salesforce e QA/`: e-book editável em PPTX, versão equivalente em PDF,
> gerador e guia de revisão. A Maria deve conferir principalmente fontes, links, nomes e tipografia.
> Os exercícios usam uma org de laboratório e dados sintéticos; Trailhead é a plataforma de aprendizagem,
> não o alvo dos testes da aplicação Lightning.

### Módulo Bônus — Mercado

O card reúne conteúdos complementares com evidências dos encontros: ferramentas de mercado e
documentação de bugs (08), testes mobile (10), segurança de software (05) e introdução ao Salesforce
(18). A gravação do Salesforce foi publicada em 19/11/2026:
[assistir ao encontro](https://www.youtube.com/watch?v=4v3jSs8f6mA).
SQL e validação de dados seguem planejados para 2027 e não aparecem como concluídos.

> **Aula B7 — Engenharia reversa, segurança e permissões no macOS (prevista para o encontro 20, a
> última aula de 2026):** parte de um experimento real, um app feito com o Claude Code para configurar
> o mouse Redragon M711 no Mac. Cobre o método de engenharia reversa, as permissões do macOS
> (Monitoramento de Entrada, Acessibilidade, root), riscos e governança, e o custo de IA medido com o
> CodeBurn. Material em `Modulo Bonus - Mercado/AulaB7_Engenharia_Reversa_Seguranca_e_Governanca.pptx`
> (e PDF), gerado por `gerar_aula_b7.py`. O código do laboratório, com testes, verificações de segurança
> e o guia do que mudaria para publicar o app, está em
> [`experimentos-engenharia-reversa/redragon-m711-lab/`](experimentos-engenharia-reversa/redragon-m711-lab/).

---

## Projetos de código

Cinco projetos, cada um cobrindo uma camada diferente da pirâmide de testes.

| Projeto | Stack | Ferramentas de teste | Onde |
|---|---|---|---|
| Landing page Garapuvu | Vite + React + Firebase | — (deploy) | raiz |
| FreelaAvalia 360 | Node/Express + React | Vitest, Supertest, RTL, Playwright | `meu-primeiro-app-freelancers-360/app/` |
| Catch Request Garapuvu | HTML/JS puro | Playwright, ESLint security, Sonar, gitleaks | `catch-request-garapuvu/` |
| Desafio Churn | Python | pytest (unit, mock, I/O, performance, carga) | `Modulo 4 .../Desafio Churn - Python/` |
| Laboratório Redragon M711 | Python + HID | unittest + coverage (100%), Ruff, Bandit, pip-audit, Semgrep, gitleaks, Sonar | `experimentos-engenharia-reversa/redragon-m711-lab/` |

---

### 1. Landing page Garapuvu (raiz)

Site de divulgação e inscrição do projeto. Rastreia eventos via Firebase Analytics e
mantém um contador de visitantes no Firestore.

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # testes das traduções e da detecção de idioma (Vitest)
npm run build      # gera dist/
firebase deploy --only hosting   # publica no Firebase Hosting (projeto: projeto-garapuvu)
```

**Arquivos-chave:** `src/GarapuvuLanding.jsx`, `src/dados.js`, `src/i18n/`, `src/firebase.js`,
`src/useVisitorCount.js`, `firestore.rules`, `firebase.json`.

#### Idiomas

A página inteira — inclusive o que só o leitor de tela ouve (rótulos, avisos de nova aba,
durações por extenso) — está em **português (Brasil), inglês, espanhol, chinês simplificado e
hindi**. O seletor no topo mostra a bandeira do idioma ativo (🇧🇷 🇺🇸 🇪🇸 🇨🇳 🇮🇳, desenhadas em SVG
para aparecerem também no Windows) e abre a lista com cada idioma escrito no próprio idioma.

Como o idioma é escolhido:

1. **Escolha salva** — quem já escolheu um idioma no seletor continua nele (`localStorage`, chave `gp_lang`).
2. **Idioma do navegador** — na primeira visita (`es-MX` → espanhol, `zh-TW` → chinês, `pt-PT` → português).
3. **Localização, se a pessoa permitir** — na primeira visita o navegador pede a localização uma
   única vez. Com permissão, o país define o idioma (Brasil → português, México → espanhol,
   Índia → hindi, Taiwan → chinês; países sem idioma próprio no site → inglês). Só a posição
   **arredondada (~11 km)** vai ao serviço de geocodificação (BigDataCloud), e só depois da permissão.
   Se a pessoa negar, vale o idioma do navegador. A bandeira marcada no seletor sempre acompanha
   o idioma que ficou ativo.
4. **Padrão:** português.

Fora do português, um aviso no topo lembra que **as aulas e os vídeos são em português do Brasil**,
e o horário dos encontros aparece com o fuso (UTC−3).

**Para editar um texto:** mude a frase em `src/i18n/locales/pt.js` e a mesma chave em `en.js`,
`es.js`, `zh.js` e `hi.js`. Marcadores como `{data}` e `{link}` são trocados por valores na hora de
renderizar: podem mudar de lugar na frase, mas não podem sumir. **Para publicar um novo encontro:**
acrescente `{ numero, id, minutos }` em `ENCONTROS` (`src/dados.js`) e o texto em `encontros["NN"]`
de cada idioma. O `npm test` avisa se faltar alguma tradução.

**Testes:** `npm test` (Vitest, 108 testes) confere estrutura, marcadores, nada esquecido em
português, nomes de ferramentas preservados, convenções de escrita de cada língua (pontuação chinesa
de largura total, `।` no hindi, espanhol neutro…), formatação de datas e durações e as regras de
detecção. A interface em cada idioma é testada pela suíte Playwright em
[`acessibilidade-garapuvu/`](acessibilidade-garapuvu/README.md) (specs `08-idiomas` e `09-nvda-idiomas`).

---

### 2. FreelaAvalia 360

Plataforma de freelancers com **avaliação 360°**: contratantes publicam projetos, freelancers
se candidatam, o contratante seleciona vendo a reputação de cada um e, ao final, **os dois se avaliam**.
É o projeto principal da trilha — construído com apoio do GitHub Copilot e usado como laboratório
das Aulas 13, 14, 17 e 26.

```
meu-primeiro-app-freelancers-360/app/
├── backend/    → API Express (regras.js, repositorio.js, app.js) + Vitest/Supertest
├── frontend/   → React + Vite (mobile-first) + RTL + Playwright (e2e/)
├── docs/       → Guias de prompts do Copilot (v2 a v7)
├── demo/       → Build empacotada para demonstração
└── Makefile    → Atalhos para subir e testar tudo
```

```bash
cd "meu-primeiro-app-freelancers-360/app"
make install     # instala backend + frontend
make dev         # sobe os dois (backend :3001, frontend :5173)
make test        # unit + integração + componente (Vitest)
make test-e2e    # E2E no navegador (Playwright)
make coverage    # relatórios de cobertura
```

Comandos por camada:

```bash
cd backend
npm test                  # 84 testes (unit + integração)
npm run test:unit         # só os marcados @unitario
npm run test:integracao   # só os marcados @integracao
npm run coverage          # cobertura (thresholds: 80% linhas / 70% branches)

cd ../frontend
npm test                  # 78 testes de componente (jsdom)
npm run test:report       # abre o relatório HTML do Vitest
npm run test:ui           # painel interativo do Vitest
npm run coverage          # cobertura (thresholds em 60%)
npm run e2e               # 6 testes E2E
npm run e2e:headed        # E2E com o navegador aberto
npm run e2e:ui            # painel interativo do Playwright
npm run e2e:report        # abre o relatório HTML do Playwright
```

Relatórios ficam em `frontend/relatorios/` (`vitest/`, `cobertura/`, `playwright/`) — todos
ignorados pelo Git.

**Máquina de estados do projeto:**

```
Publicado ──(seleciona candidato)──▶ Em aprovação ──(acordo fechado)──▶ Em andamento ──▶ Concluído
```

Detalhes de regra de negócio no [README do app](Meu%20Primeiro%20App%20-%20Freelancers%20360/app/README.md).

---

### 3. Catch Request Garapuvu

Ferramenta interna que **captura** requisições de rede, console, cookies, storage e erros de
qualquer página (via bookmarklet) e exporta tudo num JSON **criptografado (AES-256-GCM)** para
análise posterior. Usada nas aulas de segurança (B5) e performance.

```bash
cd catch-request-garapuvu
npm install
npm run install:browsers
npm run serve            # http://localhost:8000
npm test                 # 18 testes E2E (Playwright)
npm run test:coverage    # E2E + relatório de cobertura
npm run test:headed      # com navegador aberto e slowMo
npm run test:mobile      # Mobile Chrome + Mobile Safari
npm run audit:security   # lint + npm audit + gitleaks + SonarScanner
```

Fluxo: `src/garapuvu-processo-captura.html` (bookmarklets INICIAR/PARAR) →
`src/garapuvu-analisador-requests.html` (descriptografa e analisa). Aceita importar relatórios
do **OWASP ZAP**, **Lighthouse** e **PageSpeed** para enriquecer o diagnóstico.

Detalhes no [readme do projeto](catch-request-garapuvu/readme.md).

---

### 4. Desafio Churn (Python)

Projeto do Módulo 4 que prevê churn de clientes e serve de vitrine da **diversidade de testes**
que o Python oferece — incluindo I/O de arquivos, mock e testes de carga com rampa de uso.

```bash
cd "Modulo 4 - Data Science e Testes/Desafio Churn - Python"
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
pytest                    # 23 testes
pytest -m "not carga"     # só os rápidos
pytest -m performance     # tempo e latência
pytest --cov=src          # com cobertura
```

| Arquivo | Tipo de teste |
|---|---|
| `test_dados.py` | Unitário + parametrizado + leitura de arquivo |
| `test_limpeza.py` | Unitário + fixtures |
| `test_arquivos.py` | I/O — JSON, CSV e TXT (ida e volta) |
| `test_mock.py` | Mock / monkeypatch |
| `test_modelo.py` | Métrica com limiar (F1 ≥ 0,60) |
| `test_performance.py` | Latência (< 1 ms por previsão) |
| `test_carga.py` | Carga e rampa (250 → 2.500 → 25.000) |

Há também a versão **RapidMiner / Altair AI Studio** (`Desafio Churn - RapidMiner/`), com o
template `.rmp` e READMEs próprios para cada ferramenta.

---

## Testes e cobertura

Números da última execução local completa — **verificados, não estimados**.

### Resumo por projeto

| Projeto / suíte | Testes | Statements | Branches | Functions | Lines |
|---|---|---|---|---|---|
| FreelaAvalia — backend (Vitest + Supertest) | ✅ 84 | **100%** | 98,23% | **100%** | **100%** |
| FreelaAvalia — frontend (Vitest + RTL) | ✅ 78 | **99%** | 95,65% | 92,39% | **99%** |
| FreelaAvalia — E2E (Playwright) | ✅ 6 | — | — | — | — |
| Catch Request (Playwright + monocart) | ✅ 18 | 78,51% | 59,06% | 80,79% | 61,51% |
| Desafio Churn (pytest + pytest-cov) | ✅ 23 | **97%** | — | — | — |
| Landing — traduções e detecção de idioma (Vitest) | ✅ 108 | — | — | — | — |
| Landing — interface, acessibilidade e idiomas (Playwright) | ✅ 72 | — | — | — | — |
| Laboratório Redragon M711 (unittest + coverage) | ✅ 100 | **100%** | **100%** | — | **100%** |
| Laboratório Redragon M711 — interface (Playwright + Chrome) | ✅ 8 | — | — | — | — |
| **Total** | **497** | | | | |

> As duas linhas da landing page são da execução de 02/12/2026, com o seletor de idiomas.

> A cobertura do Catch Request é medida sobre HTML/JS carregado no navegador (bytes: 80,90%),
> por isso a métrica de linhas fica mais baixa que a de statements. É o único projeto ainda
> abaixo dos limites que os outros praticam.

### Detalhe — FreelaAvalia backend

```
File            | % Stmts | % Branch | % Funcs | % Lines | Uncovered
----------------|---------|----------|---------|---------|----------
All files       |     100 |    98.23 |     100 |     100 |
 app.js         |     100 |    98.02 |     100 |     100 | 88,122,217
 flags.js       |     100 |    91.66 |     100 |     100 | 31
 regras.js      |     100 |      100 |     100 |     100 |
 repositorio.js |     100 |      100 |     100 |     100 |
```

### Detalhe — FreelaAvalia frontend

```
File            | % Stmts | % Branch | % Funcs | % Lines | Uncovered
----------------|---------|----------|---------|---------|----------
All files       |      99 |    95.65 |   92.39 |      99 |
 src            |   96.47 |    92.15 |   81.81 |   96.47 |
  App.jsx       |   93.33 |    85.18 |      90 |   93.33 | 52-54
  api.js        |     100 |      100 |   78.26 |     100 |
 src/components |     100 |      100 |     100 |     100 |
 src/hooks      |     100 |      100 |     100 |     100 |
 src/pages      |   99.35 |    96.11 |   98.14 |   99.35 |
```

### Detalhe — Desafio Churn

```
Name                   Stmts   Miss  Cover
src/arquivos.py           18      1    94%
src/dados.py              21      1    95%
src/limpeza.py             6      0   100%
src/modelo.py             24      0   100%
src/processamento.py       3      0   100%
src/relatorio.py           7      0   100%
TOTAL                     79      2    97%
```

### Cobertura de tipos de teste

O conjunto dos projetos cobre a pirâmide inteira — útil para escolher onde estudar cada técnica:

| Nível | Onde ver na prática |
|---|---|
| Unitário | `backend/src/regras.test.js`, Churn `test_dados.py` |
| Integração / API | `backend/src/app.test.js` (Supertest), Churn `test_modelo.py` |
| Componente | `frontend/src/**/*.test.jsx` (React Testing Library) |
| E2E / interface | `frontend/e2e/*.spec.js`, `catch-request-garapuvu/tests/` (Playwright) |
| Cross-browser | Catch Request (chromium, firefox, webkit, mobile) |
| Performance / carga | Churn `test_performance.py`, `test_carga.py` |
| Segurança | Catch Request (`audit:security`: ESLint security, gitleaks, Sonar, OWASP ZAP) |
| Acessibilidade / usabilidade | Aulas 06 e 16 + design system |

### Rodar tudo de uma vez

```bash
# FreelaAvalia (unit + integração + componente + E2E + cobertura)
cd "meu-primeiro-app-freelancers-360/app" && make coverage && make test-e2e

# Catch Request
cd catch-request-garapuvu && npm run test:coverage

# Desafio Churn
cd "Modulo 4 - Data Science e Testes/Desafio Churn - Python" && .venv/bin/pytest --cov=src

# Landing page (traduções + interface/acessibilidade em cinco idiomas)
npm test && cd acessibilidade-garapuvu && npm run test:ci
```

---

## Desafios e materiais de apoio

| Item | Onde |
|---|---|
| Desafio Final — QA e Automação de Testes | `Desafio Final/` |
| Guia do Desafio Churn (Data Science) | `Modulo 4 .../Guia_Desafio_Final_Churn_DataScience.pdf` |
| Plano de Teste + Matriz de Rastreabilidade | `Modulo 2 .../plano de teste/` |
| Guias de prompts do Copilot (v2–v7) | `meu-primeiro-app-freelancers-360/app/docs/` |
| Syllabus CTFL 4.0 (PT-BR) | `syllabus_ctfl_4.0br.pdf` |

O desafio final para o certificado de QA pede, em uma semana, três repositórios
públicos: automação de UI do SauceDemo com Cypress e Robot Framework, testes GET
e POST da API JSONPlaceholder e pipelines de CI no GitHub Actions. A entrega
inclui cenários BDD, execução manual gravada, evidências e README. Consulte o
[enunciado completo do desafio](https://github.com/douglasqueirozfloripa/projeto-social-garapuvu/blob/main/Desafio%20Final/DesafioFinal_QA_Automacao_de_Testes.pdf).
| Apresentação institucional | `Projeto_Social_Garapuvu_2026_-_Clinicorp.pdf` |

---

## Design system

`design/design-system.html` — paleta, tipografia e componentes do Garapuvu, com os mesmos tokens
exportados em `design/garapuvu-figma-tokens.json` para uso no Figma. É a referência visual usada
na landing page e no FreelaAvalia 360.
