// Crioulo di Guiné-Bissau (kriol).
//
// Todo texto visível (i todo texto lido pelo leitor di tela) mora aqui. es
// outros idiomas (en, es, zh, hi) têm EXATAmenti i mesmu estrutura: mesmas
// chaves, mesmos tamanhos di lista i es mesmos marcadores {assim} na kada frase.
// i teste src/i18n/i18n.test.js confere isso.
//
// Marcadores {nome} sta trocados pa valores (datas, numerus, links) na hora
// di renderizar. Podem mudar di posison na frase, mas ka podem sumir.

export default {
  meta: {
    title: "Projeku Sosial Garapuvu 2026",
    description:
      "Projeku Sosial Garapuvu — prendi teknologia di grasa, ku apoiu i prátika. QA, IA i Data Science; case di kumunidadi QA Guardiões, merkadu i introduson ao Salesforce, além di novu kaminhus 2027 di Produson Musical, Salesforce ku QA i SQL. gratuitu i remotu.",
  },

  idioma: {
    nome: "Kriol di Guiné",
    botao: "Lingua: {idioma}. Muda lingua",
    menu: "Skodji lingua",
    usarLocal: "Diskubri lugar undi n sta",
    detectando: "N na buska bu lugar…",
    alterado: "Idioma mudadu pa kriol di Guiné",
    localIndisponivel: "Ka pudi uza lugar. Lingua fika mesmu.",
    avisoAulas: "aulas na vivu i vidiu sta na portuges di Brasil.",
  },

  comum: {
    novaAba: "abri na nobu aba",
    novaAbaWhatsApp: "abri i WhatsApp na nobu aba",
    whatsappMensagem:
      "Olá! Tenho interesse na Projeku Sosial Garapuvu 2026 i gostaria di saber como participar.",
    visitas: { one: "visita", other: "visitas" },
    duracaoCurta: { horas: "{h}h", horasMinutos: "{h}h{mm}", minutos: "{m}min" },
    duracaoExtenso: {
      hora: { one: "{n} hora", other: "{n} horas" },
      minuto: { one: "{n} minuto", other: "{n} minutos" },
      juntar: "{a} i {b}",
    },
  },

  tema: {
    dia: "Dia",
    noite: "Noturno",
    paraClaro: "Mudar pa i tema claro (dia)",
    paraEscuro: "Mudar pa i tema escuro (noturno)",
    claroAtivado: "Tema claro ativado",
    escuroAtivado: "Tema escuro ativado",
  },

  social: {
    nav: "Redes sociais",
    instagram: "Instagram di Projeku Garapuvu",
    youtube: "Canal di Projeku Garapuvu na YouTube",
    linkedin: "LinkedIn di Douglas Adriano Queiroz",
    github: "Repositório di Projeku Garapuvu na GitHub",
  },

  hero: {
    imagem: "Garapuvu desenhado como rede neural, ku flores douradas acesas",
    turma: "Turma 2026",
    eyebrow: "Projeku sosial · 100% gratuitu · remotu",
    titulo: "prendi teknologia di grasa, ku {destaque}.",
    tituloDestaque: "apoiu i prátika",
    texto:
      "Desde 2020, i Projeku Garapuvu oferece aulas i atividadis na programason, disinvolvimentu i testes di software, além di temas como intelijensia artifisial i Data Science. Es aulas i vídius sta na portuges di Brasil (PT-BR) i abertas pa tudu pesoas interisadu na prendi.",
    participar: "Quero participar di próximturma",
    conteudo: "kunsi es kursus",
    video: "vidiu di apresentason di Projeku Sosial Garapuvu",
  },

  stats: {
    rotulo: "numerus di projetu",
    itens: [
      "emails conectados ao Meet*",
      "aulas i prátikas, incluindo introduson ao Salesforce",
      "modulus numerados",
      "novu kaminhus pa 2027",
    ],
    nota: "* emails conectados ao Meet ka representam necessariamenti alunus únicos ô concluintes.",
  },

  comoFunciona: {
    eyebrow: "Como funciona",
    titulo: "un enkuentru pa simana. i anu inteiro ku bu.",
    itens: [
      ["enkuentros", "Kuarta-feiras, di 18h ti 20h (UTC−3)"],
      ["plataforma", "aulas remotu pa Google Meet"],
      ["inskrison", "so ter un i-mail i un computador ku internet"],
      ["Suporte", "professoris dispunivel duranti i simana"],
      ["orijen", "Florianópolis, Santa Catarina — i agora na todo i Brasil"],
      ["idadi mínima", "16 anos (ku autorizason di pais)"],
    ],
    importante: "importanti:",
    importanteTexto:
      "participantes i partir di 16 anos sta bem-vindos mediante autorizason di pais ô responsavel. kualker nacionalidadi pode participar.",
  },

  curriculo: {
    eyebrow: "planeamentu di kursu 2026–2027",
    titulo: "Seis modulus, di fundamentu à {destaque}, aos dadus i às novu kaminhus.",
    tituloDestaque: "intelijensia artifisial",
    texto:
      "i catálogo di 2026 reúne 36 aulas i prátikas. i tema merkadu inclui un introduson à feramenta Salesforce; es demais kontiudus foram trabalhados na enkuentros di Meet. SQL fica planeadu pa 2027. pa 2027, anunciamos duas novu kaminhus: Produson Musical i Salesforce ku QA.",
    concluido: "findadu",
    citado: "Citado na enkuentru; sen aula prátika dedicada",
  },

  registro: {
    datas: "enkuentru {encontro} · vidiu publikadu na {publicacao}",
    data: "enkuentru {encontro}",
    video: "odja ao vidiu di enkuentru di {data} na YouTube (abri na nobu aba)",
    videoTitulo: "vidiu na YouTube",
    anotacoesIA: "Ler es anotasons di IA di enkuentru di {data} (abri na nobu aba)",
    anotacoesIATitulo: "Anotasons di IA",
    anotacoes: "Ler es anotasons di enkuentru di {data} (abri na nobu aba)",
    anotacoesTitulo: "Anotasons di Gemini",
  },

  encontrosSecao: {
    eyebrow: "enkuentros gravados",
    titulo: "falta un aula? odja li mesmu.",
    intro:
      "{n} enkuentros ja publikadu — {duracao} di aula, ku teoria di CTFL i prátika na projetus reais. skodji un na lista i vidiu abri nesta página.",
    player: "Player di vidiu: enkuentru {numero} — {titulo}",
    playerDica: "Tab leva ao atalho pa pular i vidiu i, na seguida, aos controles dele.",
    pular: "Pular i vidiu",
    iframe: "vidiu di YouTube: enkuentru {numero} — {titulo}",
    numero: "enkuentru {numero}",
    realizado: "enkuentru realizado",
    abrirYoutube: "abri na YouTube",
    escolha: "skodji un enkuentru",
    itemPrefixo: "enkuentru",
    playlist: "odja i playlist completa na YouTube",
  },

  // chavi = número di enkuentru (i mesmu di enkuentros na componente).
  encontros: {
    "01": {
      title: "Guia di Estudos, fundamentus di Testes i preparason di ambiente",
      aulas: "aulas 00 · 0.1 · 01",
      resumo:
        "abertura di kaminhu: i guia di estudos i es links di projetu, i preparason di ambiente di disinvolvimentu na Windows i na macOS i primeira aula di teoria — i ki i testar, pa ki testar, es sete princípios i processo di teste di CTFL 4.0.",
      topics: ["Guia di estudos", "Preparason di ambiente", "Princípios di teste", "CTFL 4.0"],
    },
    "02": {
      title: "Modelos ágeis, Teste Estático i análise di código",
      aulas: "aulas 02 · 03",
      resumo:
        "Onde i teste entra na ciclo di disinvolvimentu: modelos sequenciais i iterativos, i Manifesto Ágil, DevOps i pipelines di CI/CD. na segunda metade, teste estático — revisões, inspesons i análise di código — i pa ki achar i defeito na documento custa menus ki achar na software rodando.",
      topics: ["Modelos di disinvolvimentu", "Ágil i DevOps", "CI/CD", "Teste estático", "Revisões"],
    },
    "03": {
      title: "Meu primeiro app ku IA — FreeLancer360 (backend + frontend)",
      aulas: "prátika · modulus 2 i 3",
      resumo:
        "Mão na massa di kumesu ti fin: i FreeLancer360 construído di zeru — backend i frontend — escrevendo i aplicativo pa prompts di IA dentro di Visual Studio Code. i enkuentru ki mostra i fluxo completo: descrever i requisito, gerar i código, rodar, testar i ajustar.",
      topics: ["Meu primeiro app", "Prompts ku IA", "Backend", "Frontend", "FreeLancer360"],
    },
    "04": {
      title: "Níveis i tipos di teste + teknikas di caixa preta i branca",
      aulas: "aulas 04 · 05",
      resumo:
        "es quatro níveis di teste — componente, integrason, sistema i aceitason — i es tipos: funsional, ka funsional, di confirmason i di regressão. Depois, es teknikas aplicadas: partison di equivalência, valor limite, tabela di disizon i transison di estados; cobertura di comandos i disizons; i teste baseado na experiência.",
      topics: ["Níveis di teste", "Tipos di teste", "Caixa preta", "Caixa branca", "Baseado na experiência"],
    },
    "05": {
      title: "siguransa i boas prátikas — projetu Catch Request",
      aulas: "prátika · modulu Bônus",
      resumo:
        "Quatro feramentas rodando sobri i código real di projetu Catch Request: ESLint pa qualidadi di código, SonarQube pa análise estática, OWASP ZAP pa varredura di vulnerabilidadis i Lighthouse pa performance i boas prátikas web.",
      topics: ["siguransa", "ESLint", "SonarQube", "OWASP ZAP", "Lighthouse", "Catch Request"],
    },
    "06": {
      title: "Quality Gate na Sonar + testes di design (asesibilidadi i UX/UI)",
      aulas: "aula 06 · prátika",
      resumo:
        "Fechando i ciclo di Sonar ku i Quality Gate: kantu i esteira barra i código i ki fazer ku i dívida teknika. na sequência, es testes di design — asesibilidadi, uzabilidadi i avaliason di UX/UI, i tipo di teste ki olha pa pisoa ki usa i software.",
      topics: ["Quality Gate", "SonarQube", "asesibilidadi", "uzabilidadi", "UX/UI"],
    },
    "07": {
      title: "Gerenciamento i estimativa di testes + rastreabilidadi",
      aulas: "aulas 07 · 11",
      resumo:
        "i enkuentru mas longo di kaminhu. Gerenciamento di teste: planeamentu, estratégia, estimativas, riscos i monitoramento di progresso. na parte prátika, testes funsional i matriz di rastreabilidadi, ligando requisito → caso di teste → defeito ku es exemplos di próprio projetu.",
      topics: ["planeamentu", "estimativas", "Riscos", "Testes funsional", "Rastreabilidadi"],
    },
    "08": {
      title: "feramentas, performance i Planning Poker + abertura i documentason di bugs",
      aulas: "feramentas di merkadu · prátika",
      resumo:
        "Apresentason di feramentas i prátikas di QA, avaliason di performance, estimativa colaborativa ku Planning Poker i abertura i documentason di bugs.",
      topics: ["feramentas di QA", "Performance", "Planning Poker", "Bug report"],
    },
    "09": {
      title: "KPIs di qualidadi, testes di mutason, Scrum, Kanban i Dragon Dreaming",
      aulas: "Métricas · exemplos di métodos ágeis",
      resumo:
        "Discussão sobri indicadores di qualidadi i testes di mutason; Scrum i Kanban aparecem como exemplos i citasons, junto di Dragon Dreaming, sen constituir un aula isolada.",
      topics: ["KPIs", "Testes di mutason", "Scrum como exemplo", "Kanban como exemplo", "Dragon Dreaming"],
    },
    "10": {
      title: "Testes mobile (Android i iOS) + primeiro aplicativo Flutter",
      aulas: "prátika mobile",
      resumo:
        "enkuentru sobri testes mobile na Android i iOS i apresentason di un primeiro aplicativo Flutter. na balanço di kursu, es testes mobile di site ficam descritos somenti como validason di responsividadi.",
      topics: ["Android", "iOS", "Flutter", "Responsividadi"],
    },
    "11": {
      title: "Testes di interface ku Playwright + site di kumunidadi QA Guardiões",
      aulas: "Playwright · projetu di kumunidadi",
      resumo:
        "Construson i validason di landing page i di playground di kumunidadi. es anotasons comparam Playwright, Cypress i Selenium i registram i execuson di testes end-to-end.",
      topics: ["Playwright", "Cypress", "Selenium", "Testes E2E", "Firebase"],
    },
    "12": {
      title: "asesibilidadi ku Abner — testes esploratoriu ku NVDA",
      aulas: "asesibilidadi · prátika",
      resumo:
        "ku Abner Matheus di Andrade, i grupo testou i site ku teclado i leitor di tela, identificou barreiras di foku i navegason i avaliou umferamenta automatizada baseada na diretrizes WCAG.",
      topics: ["Abner", "asesibilidadi", "NVDA", "Teste esploratoriu", "WCAG"],
    },
    "13": {
      title: "Playwright, legendas i voz simulando NVDA: melhorias di uzabilidadi",
      aulas: "Playwright · leitor di tela",
      resumo:
        "Continuason di trabalho iniciado ku Abner: testes Playwright simulam i navegason di NVDA i geram vidius ku áudio i legendas explicativas di passos, apoiando i validason di asesibilidadi i uzabilidadi.",
      topics: ["Playwright", "NVDA simulado", "Legendas", "uzabilidadi"],
    },
    "14": {
      title: "MVP HelpUs: asesibilidadi i testes ku Playwright",
      aulas: "Projeku Acessa Aí · Flutter",
      resumo:
        "Criason di protótipo di HelpUs/Acessa Aí ku foku na asesibilidadi, lokalizason i navegason. i enkuentru registra testes funsional i automatizados ku Playwright.",
      topics: ["HelpUs", "Flutter", "Playwright", "asesibilidadi"],
    },
    "15": {
      title: "sertifikadu di kumunidadi QA Guardiões: asesibilidadi, IA i testes ki falam",
      aulas: "Playground · sertifikadu",
      resumo:
        "Revisão di playground di QA, di desafius i di evidências necessárias pa i sertifikadu, ku melhorias di asesibilidadi i automason di testes.",
      topics: ["Playground", "sertifikadu", "asesibilidadi", "IA", "Playwright"],
    },
    "17": {
      title: "Versão beta di jogo 2D Ervas di Brasil, feito ku Unity",
      aulas: "Game QA · playtest",
      resumo:
        "Apresentason i playtest di un jogo educativo sobri plantas medicinais i saudi. i explorason di protótipo levantou defeitos funsional i melhorias di interface i mecânicas.",
      topics: ["Unity", "Game QA", "Playtest", "saudi", "Cursor"],
    },
    "18": {
      title: "Salesforce na prátika: arquitetura, QA, campos customizados i IA ku Claude",
      aulas: "Salesforce · QA ku IA",
      resumo:
        "Introduson prátika ao CRM, à arquitetura di dadus, à validason di campos i ao planeamentu di testes. i enkuentru também registra i uso di Claude pa estruturar un exemplo di CRM i Apex.",
      topics: ["Salesforce", "QA", "Claude", "Apex", "Testes funsional"],
    },
    "19": {
      title: "Upgrades na site i na FreeAvalia 360 + Produson Musical ku IA i Vison di QA",
      aulas: "Projetu prátiku · Produson Musical",
      resumo:
        "Atualizasons na site di projetu i na aplikason FreeAvalia 360, siguidu di introduson na trilha Garapuvu SoundLab: fundamentos di produkson musical na GarageBand, IA responsavel i vizon di QA.",
      topics: ["GarageBand", "Produson Musical", "IA", "QA", "FreeAvalia 360"],
    },
  },

  // chavi = slug di modulu (i mesmu di MODULES na componente).
  modulos: {
    "01": {
      rotulo: "modulu 01",
      title: "fundamentus di Testes di Software",
      tag: "CTFL · Certified Tester Foundation Level",
      lessons: [
        "fundamentus, riscos i estratégias di teste",
        "Modelos di disinvolvimentu, ágil, DevOps i CI/CD",
        "Teste estático, revisões i análise di código",
        "Níveis i tipos di testes",
        "teknikas di caixa preta, branca i pa experiência",
        "Testes di design: asesibilidadi, uzabilidadi i UX/UI",
        "Gerenciamento, planeamentu i estimativas di teste",
        "feramentas, performance i Planning Poker",
        "Pirâmide di testes, métricas i KPIs di qualidadi (ku exemplos di Scrum, Kanban i Dragon Dreaming)",
      ],
    },
    "02": {
      rotulo: "modulu 02",
      title: "prátika na Testes di Software",
      tag: "Mão na massa: di primeiro caso di teste à publikason di un app",
      lessons: [
        "Testes funsional i rastreabilidadi",
        "Testes esploratoriu i session-based testing",
        "Testis automatizadu E2E",
        "Testes di API (Postman / Insomnia)",
        "Testes di layout i cross-browser",
        "Testes di uzabilidadi i heurísticas di Nielsen",
        "Meu primeiro app: deploy i versionamento",
        "GitHub, frameworks i boas prátikas",
        "Currículo, LinkedIn i portfólio",
        "Simulados i sertifikason CTFL",
      ],
    },
    "03": {
      rotulo: "modulu 03",
      title: "intelijensia artifisial i Cursor IDE",
      tag: "i modulu mas moderno: desenvolver i testar ku apoiu di IA",
      lessons: [
        "Introduson à IA generativa (ChatGPT, Claude i outras)",
        "Cursor IDE: i editor di futuro",
        "programason assistida pa IA",
        "Testes automatizados ku IA",
        "IA pa documentason i qualidadi",
        "Projeku prático: IA + Testes ponta i ponta",
      ],
    },
    "04": {
      rotulo: "modulu 04",
      title: "Data Science i Testes",
      tag: "dadus, Python i pytest — testar além di interface",
      lessons: [
        "Introduson i Data Science i testes",
        "Testes ku Python i pytest",
        "Qualidadi i validason di dadus",
        "Automason: unit, API i interface",
        "desafiu final di Data Science (Churn)",
      ],
    },
    "05": {
      rotulo: "modulu 05",
      title: "Produson Musical ku IA i Visão di QA",
      tag: "Garapuvu SoundLab · kaminhu anunciada pa 2027",
      lessons: [
        "Projeku-piloto: composison original di reggae i planeamentu di produson",
        "Som, percepson i envelope ADSR",
        "Notas, escalas, acordes i leitura di teclado",
        "Ritmo, pulso, compasso, andamento i groove",
        "Arranjo: instrumentos, estrutura i espaço pa es vozes",
        "Setup di GarageBand, gravason i organizason di takes",
        "Mixagem, exportason, escuta crítica i critérios di aceite",
        "IA responsável i POC di testes di interface web",
      ],
    },
    "06": {
      rotulo: "modulu 06",
      title: "Salesforce i QA",
      tag: "Salesforce pa dentro · kaminhu proposta pa 2027",
      lessons: [
        "Ecossistema Salesforce: CRM, produtos, orgs, objetos i registros",
        "Trailhead: Trails, badges, certificasons, carreiras i ambientes di prátika",
        "Administrason: modelo di dadus, qualidadi, Flow i permissões",
        "disinvolvimentu: Apex, SOQL, LWC, integrasons i limites di plataforma",
        "Estratégia di QA: risco, rastreabilidadi, siguransa i pirâmide di testes",
        "Testes Apex: dadus isolados, assertivas, volume i cobertura",
        "Testes di API REST: autorizason, contrato, dadus, erros i evidências",
        "Testes di interface: Jest pa LWC i Playwright na un POC Lightning",
        "Regressão, CI/CD, capstone i portfólio",
      ],
    },
    bonus: {
      rotulo: "modulu Bônus",
      title: "merkadu",
      tag: "i ki i merkadu cobra na dia i dia di QA",
      lessons: [
        "SQL i validason di dadus — previsto pa 2027",
        "feramentas di merkadu",
        "Testes mobile",
        "abertura i documentason di bugs",
        "siguransa di software",
        "Introduson à feramenta Salesforce",
        "Engenharia reversa, siguransa i permisons di macOS",
      ],
    },
  },

  casesSecao: {
    eyebrow: "prátika real · cases i enkuentros",
    titulo: "Conceitos di QA aplicados na projetus",
    intro:
      "Esta seson complementa i currículo ku projetus i prátikas citados na enkuentros. i status findadu confirma ki i enkuentru aconteceu; ka significa ki tudu es funcionalidadis di projetu estejam finalizadas. i repositório central di kursu sta dispunivel na {link}",
    repositorio: "Projeku Sosial Garapuvu na GitHub",
    destaque: "Case na destaque",
    projeto: "Projeku:",
    demo: "abri demonstrason di FreeLancer360",
    materiais: "Materiais di teste",
  },

  // chavi = id di case (i mesmu di PRACTICE_CASES na componente). `resources`
  // traz só es rótulos, na mesmu ordem di links di componente.
  cases: {
    "abner-acessibilidade": {
      title: "asesibilidadi ku Abner — testes narrados i legendados",
      project: "Suíte Playwright di testes di asesibilidadi",
      resources: ["LinkedIn di Abner Matheus di Andrade"],
      summary:
        "i avaliason manual di Abner ku teclado i leitor di tela revelou barreiras di foku i navegason. na enkuentru seguinte, es aprendizados viraram testes Playwright/BDD ku vidius di execuson, áudio simulado i legendas explicando es passos di teste.",
      topics: ["asesibilidadi", "NVDA", "Playwright", "Áudio i legendas", "WCAG"],
    },
    "copa-2026": {
      title: "Copa 2026 — simulason i testes funsional",
      project: "Copa 2026",
      resources: [],
      summary:
        "na abertura, i simulador di placares bai usado pa demonstrar entradas, resultadus i depurason di valores inválidos.",
      topics: ["Testes funsional", "Entradas inválidas", "Depurason"],
    },
    freelancer360: {
      title: "FreeLancer360 — teknikas i explorason na un app real",
      project: "Pasta di FreeLancer360 na repositório di projetu",
      resources: ["Exemplos di plano di teste", "Matriz di rastreabilidadi"],
      summary:
        "i app bai criado ku apoiu di IA i usado pa testar fluxos funsional, teknikas di caixa preta i branca, explorason manual, casos di teste i rastreabilidadi.",
      topics: ["Caixa preta", "Caixa branca", "pa experiência", "esploratoriu", "funsional"],
    },
    "app-awaken": {
      title: "App Awaken — testes mobile na gamificason di exercícios",
      project: "Plano di testes di Awaken Mobile (iOS i Android)",
      resources: [],
      summary:
        "na enkuentru 10, i grupo explorou i app di treino gamificado di un colega i registrou achados pa acompanhamento. i planilha estrutura 111 casos di teste pa seis jornadas mobile; ela i un plano di cobertura, ka un afirmason di ki tudu es casos foram executados.",
      topics: ["Testes esploratoriu", "Mobile", "Gamificason fitness", "iOS", "Android"],
    },
    "catch-request": {
      title: "Catch Request — siguransa i qualidadi estática",
      project: "Garapuvu Catch Request",
      resources: [],
      summary:
        "Análise di requisisons i verificason di projetu ku ESLint, Sonar, Gitleaks i OWASP ZAP, discutindo qualidadi di código i proteson di dadus.",
      topics: ["ESLint", "Sonar", "Gitleaks", "OWASP ZAP"],
    },
    "portfolio-github": {
      title: "Portfólio técnico i colaborason na GitHub",
      project: "Portfólio GitHub",
      resources: [],
      summary:
        "es anotasons di enkuentru 07 registram discussão sobri frameworks, colaborason na repositórios i construson di portfólios. na acompanhamento posterior, dois alunus publicaram bu portfólios usando GitHub i Vercel; i repositório acima i material di projetu, ka es portfólios individuais.",
      topics: ["GitHub", "Pull requests", "Portfólio"],
    },
    "garapuvu-kanban": {
      title: "Garapuvu Kanban — organizason di trabalho",
      project: "Garapuvu Kanban",
      resources: [],
      summary:
        "Scrum i Kanban aparecem como referências na conversa sobri qualidadi i organizason ágil; i repositório materializa i quadro didático di projetu.",
      topics: ["Scrum como exemplo", "Kanban como exemplo", "Fluxo di trabalho"],
    },
    "qa-guardioes": {
      title: "kumunidadi QA Guardiões — site i playground",
      project: "Landing page QA Guardiões",
      resources: [],
      summary:
        "Case di primeira kumunidadi atendida: site i playground pa praticar testes manual i automatizados, ku sessões di Playwright, Cypress, Selenium, asesibilidadi i sertifikadu.",
      topics: ["Playwright", "Cypress", "Selenium", "Playground", "sertifikadu"],
    },
    "help-us": {
      title: "HelpUs / Acessa Aí — MVP di asesibilidadi",
      project: "HelpUS",
      resources: [],
      summary:
        "Prototipason di un app di apoiu pisoas ku deficiência na eventos, ku lokalizason i fluxos di ajuda; i sessão explorou testes funsional i asesibilidadi ku Playwright.",
      topics: ["Flutter", "Playwright", "asesibilidadi", "MVP"],
    },
    "ervas-do-brasil": {
      title: "Ervas di Brasil — QA na jogo educativo ku tema di saudi",
      project: "Ervas di Brasil 2D",
      resources: [],
      summary:
        "i enkuentru di 28/10 apresentou un versão beta i un playtest ki revelou bugs funsional. i repositório documenta i evoluson di jogo Unity sobri plantas medicinais i saudi, ku 239 testes unitários, 38 testes di interface i lint.",
      topics: ["Unity", "Gamificason na saudi", "Playtest", "NUnit", "Lint"],
    },
    "ia-na-pratica": {
      title: "IA na prátika — experimentos di disinvolvimentu ku IA",
      project: "IA na prátika",
      resources: [],
      summary:
        "i enkuentru di Salesforce usou Claude pa planejar un CRM di demonstrason i bu testes. Este repositório i material complementar ku experimentos di apps assistidos pa IA, ka i CRM criado na reunião.",
      topics: ["Claude", "IA aplicada", "Testes", "asesibilidadi"],
    },
  },

  objetivos: {
    eyebrow: "Objetivos",
    titulo: "pa ki i Garapuvu existe",
    itens: [
      ["Capacitason", "Capacitar profissionais ki atuam ô desejam atuar na área di teknologia."],
      ["Integrason", "Integrar profissionais i mentores na processo di tutoria."],
      ["Conexão ku i merkadu", "Aproximar empresas di projetu, criando un banco di profissionais capacitados."],
      ["disinvolvimentu nacional", "Ajudar na disinvolvimentu tecnológico i sustentável di Brasil."],
      ["Multiplicason", "Disseminar conhecimento i formar novu tutores i professoris."],
      ["Impacto sosial", "abri portas di teknologia parpisoas di kualker orijen ô país."],
    ],
  },

  marcos: {
    eyebrow: "Balanço 2026 · próximos passos 2027",
    titulo: "i anu, ramo i ramo",
    intro:
      "Checklist consolidado i partir di vidius publiku, di materiais di projetu, di resumo di Meet di 1º di disembru i di informasons di coordenason. i contagem di Meet mede alcance, ka sertifikason.",
    canal: "odja i canal di Projeku Garapuvu",
    status: {
      done: "findadu",
      inProgress: "na acompanhamento",
      pending: "pendente",
      review: "i confirmar",
    },
    // mesmu ordem i mesmos tamanhos di MILESTONES na componente.
    periodos: [
      {
        period: "junhu 2026 — Início",
        items: [
          { t: "Primeirturma di 2026 iniciada" },
          { t: "enkuentros remotu semanais pelo Google Meet" },
          { t: "kontiudu di IA integrado à kaminhu" },
        ],
      },
      {
        period: "2026 — entregas realizadas",
        items: [
          { t: "modulus 1–4 estruturados, ku materiais i desafiu di Data Science" },
          { t: "enkuentros di Meet combinaram temas di QA, siguransa, API, performance, asesibilidadi i IA" },
          { t: "Testes mobile abordados somenti como validason di responsividadi" },
          { t: "Primeiro case di kumunidadi atendida: site QA Guardiões i prátika di QA na protótipo/playground" },
          { t: "Projekus práticos: kumunidadi QA, apps Flutter, Acessa Aí i jogo Ervas di Brasil" },
          { t: "Playtest di jogo virou backlog, corresons i novu rodada di testes" },
          { t: "Dois alunus trabalharam GitHub/LinkedIn i publicaram portfólios ku Vercel" },
          { t: "Dois notebooks foram doados pa dois alunus di Santa Catarina" },
        ],
      },
      {
        period: "2026 — alcance i pendências",
        items: [
          { t: "mas di 50 emails conectados ao Meet; indicador di alcance, ka di concluintes" },
          { t: "Meta di 30 formados: confirmar i total di concluintes ao fechar i anu" },
          {
            t: "sertifikadu final: nenhum alunu concluiu ti agora. Quem concluir i desafiu receberá sertifikadu emitido pelo instrutor",
            detail:
              "i desafiu di QA pede três repositórios publiku na un simana: automason di interface di SauceDemo ku Cypress i Robot Framework; testes GET i POST na API JSONPlaceholder; i pipelines di CI na GitHub Actions. Também inclui cenários BDD, execuson manual gravada i evidências.",
            challengeLinkText: "Ler i enunciado completo di desafiu di QA (PDF)",
            linkText: "Douglas Adriano Queiroz na LinkedIn",
          },
          {
            t: "Salesforce: aula di 18/11/2026 findadu; gravason publicada na YouTube",
            linkText: "odja ao vidiu di enkuentru 18",
          },
          {
            t: "GarageBand ku olhar di QA: introduson di kaminhu di Produson Musical ku IA i QA pa 2027; gravason publikadu",
            linkText: "Odja gravason di aula introdutória di GarageBand",
          },
          { t: "Parcerias ku empresas: confirmar quais foram formalizadas" },
        ],
      },
      {
        period: "julhu 2027 — objetivos",
        items: [
          { t: "Formar 50 pisoas" },
          { t: "Programa di mentoria" },
          { t: "Evento di formatura presencial" },
        ],
      },
      {
        period: "2027 — novu kaminhus i kontiudus",
        items: [
          { t: "modulu 5 — Garapuvu SoundLab: Produson Musical i QA ku IA" },
          { t: "modulu 6 — Salesforce, Trailhead i QA ku testes di API i interface" },
          { t: "Validar calendário, fontes i escopo di kaminhus ku turma" },
          { t: "kontiudu di SQL previsto pa 2027" },
        ],
      },
    ],
    comunidade: {
      titulo: "Case di projetu: kumunidadi QA Guardiões",
      p1: "i Projeku Sosial Garapuvu construiu i site di kumunidadi QA Guardiões como bu primeiro case di kumunidadi atendida. i protótipo i playground apoiaram prátikas di QA i abertura di bugs.",
      p2: "i playground também oferece un sertifikadu próprio: pisoa deve concluir es 12 desafius i enviar vidius comprovando i resultadu esperado di kada un. dipus i conferência di evidências, recebe un sertifikadu PDF di kumunidadi ku carga horária, código di verificason i kontiudu programático.",
      site: "Visitar i site di kumunidadi QA Guardiões",
      playground: "Acessar i playground di QA",
    },
  },

  cta: {
    titulo: "Quer fazer parte di projetu?",
    texto:
      "kunsi i kontiudu di aulas i inscreva-si na próximturma. so un i-mail i un computador ku internet.",
    botao: "Saiba mas i participe",
  },

  rodape: {
    creditos: "Projeku Sosial Garapuvu 2026 · Instrutor: Douglas Adriano Queiroz",
    lema: "Feito pa i kumunidadi di teknologia — di Florianópolis pa i mundu.",
  },
};
