// Português de Portugal.
//
// Todo texto visível (e todo texto lido pelo leitor de tela) mora aqui. Os
// outros idiomas (en, es, zh, hi) têm EXATAMENTE a mesma estrutura: mesmas
// chaves, mesmos tamanhos de lista e os mesmos marcadores {assim} em cada frase.
// O teste src/i18n/i18n.test.js confere isso.
//
// Marcadores {nome} são trocados por valores (datas, números, links) na hora
// de renderizar. Podem mudar de posição na frase, mas não podem sumir.

export default {
  meta: {
    title: "Projeto Social Garapuvu 2026",
    description:
      "Projeto Social Garapuvu — aprenda tecnologia de graça, com apoio e prática. QA, IA e Data Science; case da Comunidade QA Guardiões, Mercado e introdução ao Salesforce, além de novas trilhas 2027 de Produção Musical, Salesforce com QA e SQL. Gratuito e remoto.",
  },

  idioma: {
    nome: "Português de Portugal",
    botao: "Idioma: {idioma}. Trocar idioma",
    menu: "Escolha o idioma",
    usarLocal: "Detectar pela minha localização",
    detectando: "A detetar a sua localização…",
    alterado: "Idioma alterado para português de Portugal",
    localIndisponivel: "Não foi possível usar a localização. O idioma continua o mesmo.",
    avisoAulas: "As aulas ao vivo e os vídeos são em português do Brasil.",
  },

  comum: {
    novaAba: "abre num novo separador",
    novaAbaWhatsApp: "abre o WhatsApp num novo separador",
    whatsappMensagem:
      "Olá! Tenho interesse no Projeto Social Garapuvu 2026 e gostaria de saber como participar.",
    visitas: { one: "visita", other: "visitas" },
    duracaoCurta: { horas: "{h}h", horasMinutos: "{h}h{mm}", minutos: "{m}min" },
    duracaoExtenso: {
      hora: { one: "{n} hora", other: "{n} horas" },
      minuto: { one: "{n} minuto", other: "{n} minutos" },
      juntar: "{a} e {b}",
    },
  },

  tema: {
    dia: "Dia",
    noite: "Noturno",
    paraClaro: "Alterar para o tema claro (dia)",
    paraEscuro: "Alterar para o tema escuro (noturno)",
    claroAtivado: "Tema claro seleccionado",
    escuroAtivado: "Tema escuro seleccionado",
  },

  social: {
    nav: "Redes sociais",
    instagram: "Instagram do Projeto Garapuvu",
    youtube: "Canal do Projeto Garapuvu no YouTube",
    linkedin: "LinkedIn de Douglas Adriano Queiroz",
    github: "Repositório do Projeto Garapuvu no GitHub",
  },

  hero: {
    imagem: "Garapuvu desenhado como rede neural, com flores douradas acesas",
    turma: "Edição 2026",
    eyebrow: "Projeto Social · 100% gratuito · remoto",
    titulo: "Aprenda tecnologia de graça, com {destaque}.",
    tituloDestaque: "apoio e prática",
    texto:
      "Desde 2020, o Projeto Garapuvu oferece aulas e atividades em programação, desenvolvimento e testes de software, além de temas como Inteligência Artificial e Data Science. As aulas são em português do Brasil (PT-BR) e abertas a pessoas interessadas em aprender.",
    participar: "Quero participar na próxima edição",
    conteudo: "Conheça as formações",
    video: "Vídeo de apresentação do Projeto Social Garapuvu",
  },

  stats: {
    rotulo: "Dados do projeto",
    itens: [
      "e-mails ligados ao Meet*",
      "sessões e práticas, incluindo introdução ao Salesforce",
      "módulos numerados",
      "novas áreas de aprendizagem para 2027",
    ],
    nota: "* E-mails ligados ao Meet não representam necessariamente participantes únicos ou concluintes.",
  },

  comoFunciona: {
    eyebrow: "Como funciona",
    titulo: "Uma sessão por semana. O ano inteiro consigo.",
    itens: [
      ["Sessões", "Quartas-feiras, das 18h às 20h"],
      ["Plataforma", "Aulas à distância através do Google Meet"],
      ["Inscrição", "Basta ter um e-mail e um computador com ligação à Internet"],
      ["Acompanhamento", "Formadores disponíveis durante a semana"],
      ["Origem", "Florianópolis, Santa Catarina — e agora em todo o Brasil"],
      ["Idade mínima", "16 anos (com autorização dos responsáveis)"],
    ],
    importante: "Importante:",
    importanteTexto:
      "Participantes a partir dos 16 anos são bem-vindos mediante autorização dos pais ou responsáveis. Participantes de qualquer nacionalidade são aceites.",
  },

  curriculo: {
    eyebrow: "Planejamento do curso 2026–2027",
    titulo: "Seis módulos, dos fundamentos à {destaque}, aos dados e às novas áreas.",
    tituloDestaque: "Inteligência Artificial",
    texto:
      "O catálogo de 2026 reúne 36 sessões e práticas. A área Mercado inclui uma introdução à ferramenta Salesforce; os restantes conteúdos foram abordados nas sessões do Meet. SQL está previsto para 2027. Para 2027, anunciamos duas novas áreas: Produção Musical e Salesforce com QA.",
    concluido: "Concluído",
    citado: "Citado em encontro; sem aula prática dedicada",
  },

  registro: {
    datas: "Encontro {encontro} · vídeo publicado em {publicacao}",
    data: "Encontro {encontro}",
    video: "Assistir ao vídeo do encontro de {data} no YouTube (abre em nova aba)",
    videoTitulo: "Vídeo no YouTube",
    anotacoesIA: "Ler as anotações da IA do encontro de {data} (abre em nova aba)",
    anotacoesIATitulo: "Anotações da IA",
    anotacoes: "Ler as anotações do encontro de {data} (abre em nova aba)",
    anotacoesTitulo: "Anotações do Gemini",
  },

  encontrosSecao: {
    eyebrow: "Encontros gravados",
    titulo: "Faltou a uma aula? Veja-a aqui mesmo.",
    intro:
      "{n} encontros já publicados — {duracao} de aula, com teoria do CTFL e prática em projetos reais. Escolha um na lista e o vídeo é reproduzido nesta página.",
    player: "Reprodutor de vídeo: Encontro {numero} — {titulo}",
    playerDica: "Tab leva ao atalho para saltar o vídeo e, em seguida, aos comandos dele.",
    pular: "Saltar o vídeo",
    iframe: "Vídeo do YouTube: Sessão {numero} — {titulo}",
    numero: "Encontro {numero}",
    realizado: "Encontro realizado",
    abrirYoutube: "Abrir no YouTube",
    escolha: "Escolha um encontro",
    itemPrefixo: "Encontro",
    playlist: "Ver a lista de reprodução completa no YouTube",
  },

  // Chave = número do encontro (o mesmo de ENCONTROS no componente).
  encontros: {
    "01": {
      title: "Guia de Estudos, Fundamentos de Testes e preparação do ambiente",
      aulas: "Aulas 00 · 0.1 · 01",
      resumo:
        "Abertura da trilha: o guia de estudos e os links do projeto, a preparação do ambiente de desenvolvimento no Windows e no macOS e a primeira aula de teoria — o que é testar, por que testar, os sete princípios e o processo de teste do CTFL 4.0.",
      topics: ["Guia de estudos", "Preparação do ambiente", "Princípios de teste", "CTFL 4.0"],
    },
    "02": {
      title: "Modelos ágeis, Teste Estático e análise de código",
      aulas: "Aulas 02 · 03",
      resumo:
        "Onde o teste entra no ciclo de desenvolvimento: modelos sequenciais e iterativos, o Manifesto Ágil, DevOps e pipelines de CI/CD. Na segunda metade, teste estático — revisões, inspeções e análise de código — e por que achar o defeito no documento custa menos que achar no software a executar.",
      topics: ["Modelos de desenvolvimento", "Ágil e DevOps", "CI/CD", "Teste estático", "Revisões"],
    },
    "03": {
      title: "A minha primeira aplicação com IA — FreeLancer360 (backend + frontend)",
      aulas: "Prática · Módulos 2 e 3",
      resumo:
        "Mãos à obra do princípio ao fim: o FreeLancer360 construído de raiz — backend e frontend — escrevendo a aplicação por prompts de IA dentro do Visual Studio Code. É a sessão que mostra o fluxo completo: definir o requisito, gerar o código, executar, testar e ajustar.",
      topics: ["A minha primeira aplicação", "Prompts com IA", "Backend", "Frontend", "FreeLancer360"],
    },
    "04": {
      title: "Níveis e tipos de teste + técnicas de caixa preta e branca",
      aulas: "Aulas 04 · 05",
      resumo:
        "Os quatro níveis de teste — componente, integração, sistema e aceitação — e os tipos: funcional, não funcional, de confirmação e de regressão. Depois, as técnicas aplicadas: partição de equivalência, valor limite, tabela de decisão e transição de estados; cobertura de comandos e decisões; e teste baseado em experiência.",
      topics: ["Níveis de teste", "Tipos de teste", "Caixa preta", "Caixa branca", "Baseado em experiência"],
    },
    "05": {
      title: "Segurança e boas práticas — projeto Catch Request",
      aulas: "Prática · Módulo Bônus",
      resumo:
        "Quatro ferramentas a executar sobre o código real do projeto Catch Request: ESLint para qualidade de código, SonarQube para análise estática, OWASP ZAP para varredura de vulnerabilidades e Lighthouse para desempenho e boas práticas web.",
      topics: ["Segurança", "ESLint", "SonarQube", "OWASP ZAP", "Lighthouse", "Catch Request"],
    },
    "06": {
      title: "Quality Gate no Sonar + testes de design (acessibilidade e UX/UI)",
      aulas: "Aula 06 · Prática",
      resumo:
        "Fechando o ciclo do Sonar com o Quality Gate: quando a esteira barra o código e o que fazer com a dívida técnica. Na sequência, os testes de design — acessibilidade, usabilidade e avaliação de UX/UI, o tipo de teste que olha para a pessoa que usa o software.",
      topics: ["Quality Gate", "SonarQube", "Acessibilidade", "Usabilidade", "UX/UI"],
    },
    "07": {
      title: "Gerenciamento e estimativa de testes + rastreabilidade",
      aulas: "Aulas 07 · 11",
      resumo:
        "O encontro mais longo da trilha. Gerenciamento de teste: planejamento, estratégia, estimativas, riscos e monitoramento do progresso. Na parte prática, testes funcionais e a matriz de rastreabilidade, ligando requisito → caso de teste → defeito com os exemplos do próprio projeto.",
      topics: ["Planejamento", "Estimativas", "Riscos", "Testes funcionais", "Rastreabilidade"],
    },
    "08": {
      title: "Ferramentas, desempenho e Planning Poker + abertura e documentação de erros",
      aulas: "Ferramentas de mercado · prática",
      resumo:
        "Apresentação de ferramentas e práticas de QA, avaliação de desempenho, estimativa colaborativa com Planning Poker e abertura e documentação de erros.",
      topics: ["Ferramentas de QA", "Performance", "Planning Poker", "Bug report"],
    },
    "09": {
      title: "KPIs de qualidade, testes de mutação, Scrum, Kanban e Dragon Dreaming",
      aulas: "Métricas · exemplos de métodos ágeis",
      resumo:
        "Discussão sobre indicadores de qualidade e testes de mutação; Scrum e Kanban aparecem como exemplos e citações, junto de Dragon Dreaming, sem constituir uma aula isolada.",
      topics: ["KPIs", "Testes de mutação", "Scrum como exemplo", "Kanban como exemplo", "Dragon Dreaming"],
    },
    "10": {
      title: "Testes mobile (Android e iOS) + primeiro aplicativo Flutter",
      aulas: "Prática mobile",
      resumo:
        "Encontro sobre testes mobile em Android e iOS e apresentação de um primeiro aplicativo Flutter. No balanço do curso, os testes mobile do site ficam descritos somente como validação de responsividade.",
      topics: ["Android", "iOS", "Flutter", "Responsividade"],
    },
    "11": {
      title: "Testes de interface com Playwright + site da Comunidade QA Guardiões",
      aulas: "Playwright · projeto da comunidade",
      resumo:
        "Construção e validação da landing page e do playground da comunidade. As anotações comparam Playwright, Cypress e Selenium e registram a execução de testes end-to-end.",
      topics: ["Playwright", "Cypress", "Selenium", "Testes E2E", "Firebase"],
    },
    "12": {
      title: "Acessibilidade com Abner — testes exploratórios com NVDA",
      aulas: "Acessibilidade · prática",
      resumo:
        "Com Abner Matheus de Andrade, o grupo testou o site com teclado e leitor de tela, identificou barreiras de foco e navegação e avaliou uma ferramenta automatizada baseada em diretrizes WCAG.",
      topics: ["Abner", "Acessibilidade", "NVDA", "Teste exploratório", "WCAG"],
    },
    "13": {
      title: "Playwright, legendas e voz simulando NVDA: melhorias de usabilidade",
      aulas: "Playwright · leitor de tela",
      resumo:
        "Continuação do trabalho iniciado com Abner: testes Playwright simulam a navegação do NVDA e geram vídeos com áudio e legendas explicativas dos passos, apoiando a validação de acessibilidade e usabilidade.",
      topics: ["Playwright", "NVDA simulado", "Legendas", "Usabilidade"],
    },
    "14": {
      title: "MVP HelpUs: acessibilidade e testes com Playwright",
      aulas: "Projeto Acessa Aí · Flutter",
      resumo:
        "Criação do protótipo do HelpUs/Acessa Aí com foco em acessibilidade, localização e navegação. O encontro registra testes funcionais e automatizados com Playwright.",
      topics: ["HelpUs", "Flutter", "Playwright", "Acessibilidade"],
    },
    "15": {
      title: "Certificado da Comunidade QA Guardiões: acessibilidade, IA e testes que falam",
      aulas: "Playground · certificado",
      resumo:
        "Revisão do playground de QA, dos desafios e das evidências necessárias para o certificado, com melhorias de acessibilidade e automação de testes.",
      topics: ["Playground", "Certificado", "Acessibilidade", "IA", "Playwright"],
    },
    "17": {
      title: "Versão beta do jogo 2D Ervas do Brasil, feito com Unity",
      aulas: "Game QA · playtest",
      resumo:
        "Apresentação e playtest de um jogo educativo sobre plantas medicinais e saúde. A exploração do protótipo levantou defeitos funcionais e melhorias de interface e mecânicas.",
      topics: ["Unity", "Game QA", "Playtest", "Saúde", "Cursor"],
    },
    "18": {
      title: "Salesforce na prática: arquitetura, QA, campos customizados e IA com Claude",
      aulas: "Salesforce · QA com IA",
      resumo:
        "Introdução prática ao CRM, à arquitetura de dados, à validação de campos e ao planejamento de testes. O encontro também registra o uso de Claude para estruturar um exemplo de CRM e Apex.",
      topics: ["Salesforce", "QA", "Claude", "Apex", "Testes funcionais"],
    },
    "19": {
      title: "Atualizações no site e no FreeAvalia 360 + Produção Musical com IA e Visão de QA",
      aulas: "Projeto prático · Produção Musical",
      resumo:
        "Atualização do site do projeto e da aplicação FreeAvalia 360, seguida da introdução à área Garapuvu SoundLab: fundamentos de produção musical no GarageBand, IA responsável e visão de QA.",
      topics: ["GarageBand", "Produção Musical", "IA", "QA", "FreeAvalia 360"],
    },
  },

  // Chave = slug do módulo (o mesmo de MODULES no componente).
  modulos: {
    "01": {
      rotulo: "Módulo 01",
      title: "Fundamentos de Testes de Software",
      tag: "CTFL · Certified Tester Foundation Level",
      lessons: [
        "Fundamentos, riscos e estratégias de teste",
        "Modelos de desenvolvimento, ágil, DevOps e CI/CD",
        "Teste estático, revisões e análise de código",
        "Níveis e tipos de testes",
        "Técnicas de caixa preta, branca e por experiência",
        "Testes de design: acessibilidade, usabilidade e UX/UI",
        "Gerenciamento, planejamento e estimativas de teste",
        "Ferramentas, desempenho e Planning Poker",
        "Pirâmide de testes, métricas e KPIs de qualidade (com exemplos de Scrum, Kanban e Dragon Dreaming)",
      ],
    },
    "02": {
      rotulo: "Módulo 02",
      title: "Prática em Testes de Software",
      tag: "Mão na massa: do primeiro caso de teste à publicação de uma aplicação",
      lessons: [
        "Testes funcionais e rastreabilidade",
        "Testes exploratórios e session-based testing",
        "Testes automáticos E2E",
        "Testes de API (Postman / Insomnia)",
        "Testes de layout e cross-browser",
        "Testes de usabilidade e heurísticas de Nielsen",
        "A minha primeira aplicação: publicação e controlo de versões",
        "GitHub, frameworks e boas práticas",
        "Currículo, LinkedIn e portefólio",
        "Simulados e certificação CTFL",
      ],
    },
    "03": {
      rotulo: "Módulo 03",
      title: "Inteligência Artificial e Cursor IDE",
      tag: "O módulo mais moderno: desenvolver e testar com apoio de IA",
      lessons: [
        "Introdução à IA generativa (ChatGPT, Claude e outras)",
        "Cursor IDE: o editor do futuro",
        "Programação assistida por IA",
        "Testes automatizados com IA",
        "IA para documentação e qualidade",
        "Projeto prático: IA + Testes ponta a ponta",
      ],
    },
    "04": {
      rotulo: "Módulo 04",
      title: "Data Science e Testes",
      tag: "Dados, Python e pytest — testar além da interface",
      lessons: [
        "Introdução a Data Science e testes",
        "Testes com Python e pytest",
        "Qualidade e validação de dados",
        "Automação: unit, API e interface",
        "Desafio final de Data Science (Churn)",
      ],
    },
    "05": {
      rotulo: "Módulo 05",
      title: "Produção Musical com IA e Visão de QA",
      tag: "Garapuvu SoundLab · trilha anunciada para 2027",
      lessons: [
        "Projeto-piloto: composição original de reggae e planejamento da produção",
        "Som, percepção e envelope ADSR",
        "Notas, escalas, acordes e leitura de teclado",
        "Ritmo, pulso, compasso, andamento e groove",
        "Arranjo: instrumentos, estrutura e espaço para as vozes",
        "Setup do GarageBand, gravação e organização dos takes",
        "Mixagem, exportação, escuta crítica e critérios de aceite",
        "IA responsável e POC de testes de interface web",
      ],
    },
    "06": {
      rotulo: "Módulo 06",
      title: "Salesforce e QA",
      tag: "Salesforce por dentro · trilha proposta para 2027",
      lessons: [
        "Ecossistema Salesforce: CRM, produtos, orgs, objetos e registros",
        "Trailhead: Trails, badges, certificações, carreiras e ambientes de prática",
        "Administração: modelo de dados, qualidade, Flow e permissões",
        "Desenvolvimento: Apex, SOQL, LWC, integrações e limites da plataforma",
        "Estratégia de QA: risco, rastreabilidade, segurança e pirâmide de testes",
        "Testes Apex: dados isolados, assertivas, volume e cobertura",
        "Testes de API REST: autorização, contrato, dados, erros e evidências",
        "Testes de interface: Jest para LWC e Playwright em uma POC Lightning",
        "Regressão, CI/CD, capstone e portefólio",
      ],
    },
    bonus: {
      rotulo: "Módulo Bônus",
      title: "Mercado",
      tag: "O que o mercado cobra no dia a dia de QA",
      lessons: [
        "SQL e validação de dados — previsto para 2027",
        "Ferramentas de mercado",
        "Testes mobile",
        "Abertura e documentação de erros",
        "Segurança de software",
        "Introdução à ferramenta Salesforce",
        "Engenharia inversa, segurança e permissões no macOS",
      ],
    },
  },

  casesSecao: {
    eyebrow: "Prática real · cases e encontros",
    titulo: "Conceitos de QA aplicados em projetos",
    intro:
      "Esta seção complementa o currículo com projetos e práticas citados nos encontros. O status concluído confirma que o encontro aconteceu; não significa que todas as funcionalidades do projeto estejam finalizadas. O repositório central do curso está disponível em {link}",
    repositorio: "Projeto Social Garapuvu no GitHub",
    destaque: "Case em destaque",
    projeto: "Projeto:",
    demo: "Abrir demonstração do FreeLancer360",
    materiais: "Materiais de teste",
  },

  // Chave = id do case (o mesmo de PRACTICE_CASES no componente). `resources`
  // traz só os rótulos, na mesma ordem dos links do componente.
  cases: {
    "abner-acessibilidade": {
      title: "Acessibilidade com Abner — testes narrados e legendados",
      project: "Suíte Playwright de testes de acessibilidade",
      resources: ["LinkedIn de Abner Matheus de Andrade"],
      summary:
        "A avaliação manual de Abner com teclado e leitor de tela revelou barreiras de foco e navegação. No encontro seguinte, os aprendizados viraram testes Playwright/BDD com vídeos de execução, áudio simulado e legendas explicando os passos do teste.",
      topics: ["Acessibilidade", "NVDA", "Playwright", "Áudio e legendas", "WCAG"],
    },
    "copa-2026": {
      title: "Copa 2026 — simulação e testes funcionais",
      project: "Copa 2026",
      resources: [],
      summary:
        "Na abertura, o simulador de placares foi usado para demonstrar entradas, resultados e depuração de valores inválidos.",
      topics: ["Testes funcionais", "Entradas inválidas", "Depuração"],
    },
    freelancer360: {
      title: "FreeLancer360 — técnicas e exploração numa aplicação real",
      project: "Pasta do FreeLancer360 no repositório do projeto",
      resources: ["Exemplos de plano de teste", "Matriz de rastreabilidade"],
      summary:
        "A aplicação foi criada com apoio de IA e utilizada para testar fluxos funcionais, técnicas de caixa preta e caixa branca, exploração manual, casos de teste e rastreabilidade.",
      topics: ["Caixa preta", "Caixa branca", "Por experiência", "Exploratório", "Funcional"],
    },
    "app-awaken": {
      title: "App Awaken — testes mobile em gamificação de exercícios",
      project: "Plano de testes do Awaken Mobile (iOS e Android)",
      resources: [],
      summary:
        "Na sessão 10, o grupo explorou a aplicação de treino gamificado de um colega e registou resultados para acompanhamento. A folha de cálculo estrutura 111 casos de teste para seis jornadas mobile; é um plano de cobertura, não uma garantia de que todos os casos tenham sido executados.",
      topics: ["Testes exploratórios", "Mobile", "Gamificação fitness", "iOS", "Android"],
    },
    "catch-request": {
      title: "Catch Request — segurança e qualidade estática",
      project: "Garapuvu Catch Request",
      resources: [],
      summary:
        "Análise de requisições e verificação do projeto com ESLint, Sonar, Gitleaks e OWASP ZAP, discutindo qualidade de código e proteção de dados.",
      topics: ["ESLint", "Sonar", "Gitleaks", "OWASP ZAP"],
    },
    "portfolio-github": {
      title: "Portefólio técnico e colaboração no GitHub",
      project: "Portefólio GitHub",
      resources: [],
      summary:
        "As anotações do encontro 07 registram discussão sobre frameworks, colaboração em repositórios e construção de portefólios. Em acompanhamento posterior, dois alunos publicaram seus portefólios usando GitHub e Vercel; o repositório acima é material do projeto, não os portefólios individuais.",
      topics: ["GitHub", "Pull requests", "Portefólio"],
    },
    "garapuvu-kanban": {
      title: "Garapuvu Kanban — organização do trabalho",
      project: "Garapuvu Kanban",
      resources: [],
      summary:
        "Scrum e Kanban aparecem como referências na conversa sobre qualidade e organização ágil; o repositório materializa o quadro didático do projeto.",
      topics: ["Scrum como exemplo", "Kanban como exemplo", "Fluxo de trabalho"],
    },
    "qa-guardioes": {
      title: "Comunidade QA Guardiões — site e playground",
      project: "Landing page QA Guardiões",
      resources: [],
      summary:
        "Case da primeira comunidade atendida: site e playground para praticar testes manuais e automatizados, com sessões de Playwright, Cypress, Selenium, acessibilidade e certificado.",
      topics: ["Playwright", "Cypress", "Selenium", "Playground", "Certificado"],
    },
    "help-us": {
      title: "HelpUs / Acessa Aí — MVP de acessibilidade",
      project: "HelpUS",
      resources: [],
      summary:
        "Prototipagem de uma aplicação de apoio a pessoas com deficiência em eventos, com localização e fluxos de ajuda; a sessão explorou testes funcionais e acessibilidade com Playwright.",
      topics: ["Flutter", "Playwright", "Acessibilidade", "MVP"],
    },
    "ervas-do-brasil": {
      title: "Ervas do Brasil — QA em jogo educativo com tema de saúde",
      project: "Ervas do Brasil 2D",
      resources: [],
      summary:
        "O encontro de 28/10 apresentou uma versão beta e um playtest que revelou erros funcionais. O repositório documenta a evolução do jogo Unity sobre plantas medicinais e saúde, com 239 testes unitários, 38 testes de interface e lint.",
      topics: ["Unity", "Gamificação em saúde", "Playtest", "NUnit", "Lint"],
    },
    "ia-na-pratica": {
      title: "IA na Prática — experimentos de desenvolvimento com IA",
      project: "IA na Prática",
      resources: [],
      summary:
        "O encontro de Salesforce usou Claude para planejar um CRM de demonstração e seus testes. Este repositório é material complementar com experimentos de aplicaçãos assistidos por IA, não o CRM criado na reunião.",
      topics: ["Claude", "IA aplicada", "Testes", "Acessibilidade"],
    },
  },

  objetivos: {
    eyebrow: "Objetivos",
    titulo: "Por que o Garapuvu existe",
    itens: [
      ["Capacitação", "Capacitar profissionais que atuam ou desejam atuar na área de tecnologia."],
      ["Integração", "Integrar profissionais e mentores no processo de tutoria."],
      ["Conexão com o mercado", "Aproximar empresas do projeto, criando um banco de profissionais capacitados."],
      ["Desenvolvimento nacional", "Ajudar no desenvolvimento tecnológico e sustentável do Brasil."],
      ["Multiplicação", "Disseminar conhecimento e formar novos tutores e professores."],
      ["Impacto social", "Abrir portas da tecnologia para pessoas de qualquer origem ou país."],
    ],
  },

  marcos: {
    eyebrow: "Balanço 2026 · próximos passos 2027",
    titulo: "O ano, ramo a ramo",
    intro:
      "Checklist consolidado a partir dos vídeos públicos, dos materiais do projeto, do resumo do Meet de 1º de dezembro e das informações da coordenação. A contagem do Meet mede alcance, não certificação.",
    canal: "Ver o canal do Projeto Garapuvu",
    status: {
      done: "concluído",
      inProgress: "em acompanhamento",
      pending: "pendente",
      review: "a confirmar",
    },
    // Mesma ordem e mesmos tamanhos de MILESTONES no componente.
    periodos: [
      {
        period: "Junho 2026 — Início",
        items: [
          { t: "Primeira turma de 2026 iniciada" },
          { t: "Encontros remotos semanais pelo Google Meet" },
          { t: "Conteúdo de IA integrado à trilha" },
        ],
      },
      {
        period: "2026 — entregas realizadas",
        items: [
          { t: "Módulos 1–4 estruturados, com materiais e desafio de Data Science" },
          { t: "Encontros do Meet combinaram temas de QA, segurança, API, desempenho, acessibilidade e IA" },
          { t: "Testes mobile abordados somente como validação de responsividade" },
          { t: "Primeiro case de comunidade atendida: site QA Guardiões e prática de QA no protótipo/playground" },
          { t: "Projetos práticos: comunidade QA, aplicaçãos Flutter, Acessa Aí e jogo Ervas do Brasil" },
          { t: "Playtest do jogo virou backlog, correções e nova rodada de testes" },
          { t: "Dois alunos trabalharam GitHub/LinkedIn e publicaram portefólios com Vercel" },
          { t: "Dois notebooks foram doados para dois alunos de Santa Catarina" },
        ],
      },
      {
        period: "2026 — alcance e pendências",
        items: [
          { t: "Mais de 50 e-mails ligados ao Meet; indicador de alcance, não de concluintes" },
          { t: "Meta de 30 formados: confirmar o total de concluintes ao fechar o ano" },
          {
            t: "Certificado final: nenhum aluno concluiu até agora. Quem concluir o desafio receberá certificado emitido pelo instrutor",
            detail:
              "O desafio de QA pede três repositórios públicos em uma semana: automação de interface do SauceDemo com Cypress e Robot Framework; testes GET e POST na API JSONPlaceholder; e pipelines de CI no GitHub Actions. Também inclui cenários BDD, execução manual gravada e evidências.",
            challengeLinkText: "Ler o enunciado completo do desafio de QA (PDF)",
            linkText: "Douglas Adriano Queiroz no LinkedIn",
          },
          {
            t: "Salesforce: aula de 18/11/2026 concluída; gravação publicada no YouTube",
            linkText: "Assistir ao vídeo do encontro 18",
          },
          {
            t: "GarageBand com olhar de QA: introdução à área de Produção Musical com IA e Visão de QA para 2027; gravação publicada",
            linkText: "Ver a gravação da sessão introdutória sobre GarageBand",
          },
          { t: "Parcerias com empresas: confirmar quais foram formalizadas" },
        ],
      },
      {
        period: "Julho 2027 — objetivos",
        items: [
          { t: "Formar 50 pessoas" },
          { t: "Programa de mentoria" },
          { t: "Evento de formatura presencial" },
        ],
      },
      {
        period: "2027 — novas trilhas e conteúdos",
        items: [
          { t: "Módulo 5 — Garapuvu SoundLab: Produção Musical e QA com IA" },
          { t: "Módulo 6 — Salesforce, Trailhead e QA com testes de API e interface" },
          { t: "Validar calendário, fontes e escopo das trilhas com a turma" },
          { t: "Conteúdo de SQL previsto para 2027" },
        ],
      },
    ],
    comunidade: {
      titulo: "Case do projeto: Comunidade QA Guardiões",
      p1: "O Projeto Social Garapuvu construiu o site da Comunidade QA Guardiões como seu primeiro case de comunidade atendida. O protótipo e o playground apoiaram práticas de QA e abertura de erros.",
      p2: "O playground também oferece um certificado próprio: a pessoa deve concluir os 12 desafios e enviar vídeos comprovando o resultado esperado de cada um. Após a conferência das evidências, recebe um certificado PDF da comunidade com carga horária, código de verificação e conteúdo programático.",
      site: "Visitar o site da Comunidade QA Guardiões",
      playground: "Acessar o playground de QA",
    },
  },

  cta: {
    titulo: "Quer fazer parte do projeto?",
    texto:
      "Conheça o conteúdo das sessões e inscreva-se na próxima edição. Basta um endereço de e-mail e um computador com ligação à Internet.",
    botao: "Saiba mais e participe",
  },

  rodape: {
    creditos: "Projeto Social Garapuvu 2026 · Instrutor: Douglas Adriano Queiroz",
    lema: "Feito para a comunidade de tecnologia — de Florianópolis para o mundo.",
  },
};
