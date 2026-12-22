// English (US) — mesma estrutura de pt.js (chaves, listas e marcadores {assim}).

export default {
  meta: {
    title: "Garapuvu Social Project 2026",
    description:
      "Garapuvu Social Project: learn tech for free, from anywhere. QA, AI and Data Science, plus new 2027 tracks in Music Production, Salesforce with QA, and SQL. 100% remote.",
  },

  idioma: {
    nome: "English",
    botao: "Language: {idioma}. Change language",
    menu: "Choose a language",
    usarLocal: "Detect from my location",
    detectando: "Detecting your location…",
    alterado: "Language changed to English",
    localIndisponivel: "We couldn't use your location. The language hasn't changed.",
    avisoAulas: "Please note: live classes and videos are in Brazilian Portuguese.",
  },

  comum: {
    novaAba: "opens in a new tab",
    novaAbaWhatsApp: "opens WhatsApp in a new tab",
    whatsappMensagem:
      "Hi! I'm interested in the Garapuvu Social Project 2026 and would like to know how to join.",
    visitas: { one: "visit", other: "visits" },
    duracaoCurta: { horas: "{h}h", horasMinutos: "{h}h {mm}m", minutos: "{m} min" },
    duracaoExtenso: {
      hora: { one: "{n} hour", other: "{n} hours" },
      minuto: { one: "{n} minute", other: "{n} minutes" },
      juntar: "{a} and {b}",
    },
  },

  tema: {
    dia: "Day",
    noite: "Night",
    paraClaro: "Switch to light theme (day)",
    paraEscuro: "Switch to dark theme (night)",
    claroAtivado: "Light theme on",
    escuroAtivado: "Dark theme on",
  },

  social: {
    nav: "Social media",
    instagram: "Garapuvu Project on Instagram",
    youtube: "Garapuvu Project YouTube channel",
    linkedin: "Douglas Adriano Queiroz on LinkedIn",
    github: "Garapuvu Project repository on GitHub",
  },

  hero: {
    imagem: "A garapuvu tree drawn as a neural network, with glowing golden flowers",
    turma: "Class of 2026",
    eyebrow: "Social project · 100% free · remote",
    titulo: "Learn tech for free, with {destaque}.",
    tituloDestaque: "support and practice",
    texto:
      "Since 2020, Projeto Garapuvu has offered classes and activities in programming, software development and software testing, plus topics like Artificial Intelligence and Data Science. The classes and videos are in Brazilian Portuguese (PT-BR) and are open to anyone who wants to learn.",
    participar: "Join the next class",
    conteudo: "Explore the courses",
    video: "Garapuvu Social Project intro video",
  },

  stats: {
    rotulo: "The project in numbers",
    itens: [
      "email accounts that joined on Meet*",
      "lessons and hands-on activities, including an intro to Salesforce",
      "numbered modules",
      "new tracks for 2027",
    ],
    nota: "* Email accounts that joined on Meet don't necessarily represent unique students or people who completed the course.",
  },

  comoFunciona: {
    eyebrow: "How it works",
    titulo: "One session a week. With you all year long.",
    itens: [
      ["Sessions", "Wednesdays, 6–8 pm Brasília time (UTC−3)"],
      ["Platform", "Remote classes on Google Meet"],
      ["Sign-up", "All you need is an email address and a computer with internet access"],
      ["Support", "Instructors available throughout the week"],
      ["Origin", "Florianópolis, Santa Catarina, and now all over Brazil"],
      ["Minimum age", "16 (with parental consent)"],
    ],
    importante: "Important:",
    importanteTexto:
      "participants aged 16 and over are welcome with permission from a parent or guardian. People of any nationality can join.",
  },

  curriculo: {
    eyebrow: "Course plan 2026–2027",
    titulo: "Six modules, from the fundamentals to {destaque}, data and new tracks.",
    tituloDestaque: "Artificial Intelligence",
    texto:
      "The 2026 catalog brings together 36 lessons and hands-on activities. The Industry Practice module includes an introduction to Salesforce; the rest of the content was covered in Meet sessions. SQL is planned for 2027, along with two new tracks we're announcing: Music Production and Salesforce with QA.",
    concluido: "Completed",
    citado: "Mentioned in a session; no dedicated hands-on lesson",
  },

  registro: {
    datas: "Session held {encontro} · video posted {publicacao}",
    data: "Session held {encontro}",
    video: "Watch the {data} session on YouTube (opens in a new tab)",
    videoTitulo: "YouTube video",
    anotacoesIA: "Read the AI notes from the {data} session (opens in a new tab)",
    anotacoesIATitulo: "AI notes",
    anotacoes: "Read the notes from the {data} session (opens in a new tab)",
    anotacoesTitulo: "Gemini notes",
  },

  encontrosSecao: {
    eyebrow: "Recorded sessions",
    titulo: "Missed a class? Watch it right here.",
    intro:
      "{n} sessions published so far, with {duracao} of class time that pairs CTFL theory with hands-on work on real projects. Pick one from the list and the video opens on this page.",
    player: "Video player: Session {numero} — {titulo}",
    playerDica: "Press Tab to reach the skip-video shortcut, then the video controls.",
    pular: "Skip video",
    iframe: "YouTube video: Session {numero} — {titulo}",
    numero: "Session {numero}",
    realizado: "Session held",
    abrirYoutube: "Open on YouTube",
    escolha: "Choose a session",
    itemPrefixo: "Session",
    playlist: "See the full playlist on YouTube",
  },

  // Chave = número do encontro (o mesmo de ENCONTROS no componente).
  encontros: {
    "01": {
      title: "Study guide, testing fundamentals and environment setup",
      aulas: "Lessons 00 · 0.1 · 01",
      resumo:
        "The track kicks off with the study guide and project links, setting up a development environment on Windows and macOS, and the first theory class: what testing is, why we test, the seven testing principles, and the CTFL 4.0 test process.",
      topics: ["Study guide", "Environment setup", "Testing principles", "CTFL 4.0"],
    },
    "02": {
      title: "Agile models, static testing and code analysis",
      aulas: "Lessons 02 · 03",
      resumo:
        "Where testing fits in the development lifecycle: sequential and iterative models, the Agile Manifesto, DevOps and CI/CD pipelines. The second half covers static testing (reviews, inspections and code analysis) and why finding a defect in a document costs less than finding it in running software.",
      topics: ["Development models", "Agile and DevOps", "CI/CD", "Static testing", "Reviews"],
    },
    "03": {
      title: "My first AI-built app: FreeLancer360 (backend + frontend)",
      aulas: "Hands-on · Modules 2 and 3",
      resumo:
        "Hands-on from start to finish: FreeLancer360 is built from scratch, backend and frontend, by writing the app through AI prompts inside Visual Studio Code. This session shows the full workflow: describe the requirement, generate the code, run it, test it, and refine it.",
      topics: ["My first app", "AI prompting", "Backend", "Frontend", "FreeLancer360"],
    },
    "04": {
      title: "Test levels and test types + black-box and white-box techniques",
      aulas: "Lessons 04 · 05",
      resumo:
        "The four test levels (component, integration, system and acceptance) and the test types: functional, non-functional, confirmation and regression. Then the techniques in practice: equivalence partitioning, boundary value analysis, decision tables and state transition testing; statement and decision coverage; and experience-based testing.",
      topics: ["Test levels", "Test types", "Black-box", "White-box", "Experience-based"],
    },
    "05": {
      title: "Security and best practices: the Catch Request project",
      aulas: "Hands-on · Bonus Module",
      resumo:
        "Four tools running against the real Catch Request codebase: ESLint for code quality, SonarQube for static analysis, OWASP ZAP for vulnerability scanning, and Lighthouse for performance and web best practices.",
      topics: ["Security", "ESLint", "SonarQube", "OWASP ZAP", "Lighthouse", "Catch Request"],
    },
    "06": {
      title: "Sonar Quality Gate + design testing (accessibility and UX/UI)",
      aulas: "Lesson 06 · Hands-on",
      resumo:
        "Closing the Sonar loop with the Quality Gate: when the pipeline blocks your code, and what to do about technical debt. Next up is design testing (accessibility, usability and UX/UI evaluation), the kind of testing that focuses on the person using the software.",
      topics: ["Quality Gate", "SonarQube", "Accessibility", "Usability", "UX/UI"],
    },
    "07": {
      title: "Test management and estimation + traceability",
      aulas: "Lessons 07 · 11",
      resumo:
        "The longest session of the track. Test management: planning, strategy, estimation, risk and progress monitoring. The hands-on part covers functional testing and the traceability matrix, linking requirement → test case → defect with examples from the project itself.",
      topics: ["Planning", "Estimation", "Risk", "Functional testing", "Traceability"],
    },
    "08": {
      title: "Tools, performance and Planning Poker + reporting and documenting bugs",
      aulas: "Industry tools · hands-on",
      resumo:
        "An overview of QA tools and practices, performance evaluation, collaborative estimation with Planning Poker, and how to report and document bugs.",
      topics: ["QA tools", "Performance", "Planning Poker", "Bug reports"],
    },
    "09": {
      title: "Quality KPIs, mutation testing, Scrum, Kanban and Dragon Dreaming",
      aulas: "Metrics · agile method examples",
      resumo:
        "A discussion of quality metrics and mutation testing. Scrum and Kanban come up as examples and references, alongside Dragon Dreaming, rather than as a standalone class.",
      topics: ["KPIs", "Mutation testing", "Scrum as an example", "Kanban as an example", "Dragon Dreaming"],
    },
    "10": {
      title: "Mobile testing (Android and iOS) + a first Flutter app",
      aulas: "Mobile hands-on",
      resumo:
        "A session on mobile testing for Android and iOS, plus a walkthrough of a first Flutter app. In the course's year in review, mobile testing of the website is described only as responsiveness validation.",
      topics: ["Android", "iOS", "Flutter", "Responsiveness"],
    },
    "11": {
      title: "UI testing with Playwright + the QA Guardiões community website",
      aulas: "Playwright · community project",
      resumo:
        "Building and validating the community's landing page and playground. The notes compare Playwright, Cypress and Selenium and record end-to-end test runs.",
      topics: ["Playwright", "Cypress", "Selenium", "E2E testing", "Firebase"],
    },
    "12": {
      title: "Accessibility with Abner: exploratory testing with NVDA",
      aulas: "Accessibility · hands-on",
      resumo:
        "With Abner Matheus de Andrade, the group tested the website using a keyboard and a screen reader, identified focus and navigation barriers, and evaluated an automated tool based on the WCAG guidelines.",
      topics: ["Abner", "Accessibility", "NVDA", "Exploratory testing", "WCAG"],
    },
    "13": {
      title: "Playwright, captions and simulated NVDA speech: usability improvements",
      aulas: "Playwright · screen reader",
      resumo:
        "Picking up the work started with Abner: Playwright tests simulate NVDA navigation and produce videos with audio and captions that explain each step, supporting accessibility and usability validation.",
      topics: ["Playwright", "Simulated NVDA", "Captions", "Usability"],
    },
    "14": {
      title: "HelpUs MVP: accessibility and testing with Playwright",
      aulas: "Acessa Aí project · Flutter",
      resumo:
        "Building the HelpUs/Acessa Aí prototype with a focus on accessibility, location and navigation. The session covers functional and automated testing with Playwright.",
      topics: ["HelpUs", "Flutter", "Playwright", "Accessibility"],
    },
    "15": {
      title: "Comunidade QA Guardiões certificate: accessibility, AI and tests that talk",
      aulas: "Playground · certificate",
      resumo:
        "A review of the QA playground, its challenges and the evidence required for the certificate, along with improvements to accessibility and test automation.",
      topics: ["Playground", "Certificate", "Accessibility", "AI", "Playwright"],
    },
    "17": {
      title: "Beta version of Ervas do Brasil (Herbs of Brazil), a 2D game built with Unity",
      aulas: "Game QA · playtest",
      resumo:
        "A presentation and playtest of an educational game about medicinal plants and health. Exploring the prototype uncovered functional defects and room to improve the interface and game mechanics.",
      topics: ["Unity", "Game QA", "Playtest", "Health", "Cursor"],
    },
    "18": {
      title: "Salesforce in practice: architecture, QA, custom fields and AI with Claude",
      aulas: "Salesforce · AI-assisted QA",
      resumo:
        "A hands-on introduction to CRM, data architecture, field validation and test planning. The session also shows Claude being used to structure a sample CRM and Apex code.",
      topics: ["Salesforce", "QA", "Claude", "Apex", "Functional testing"],
    },
    "19": {
      title: "Project website and FreeAvalia 360 upgrades + Music Production with AI and QA",
      aulas: "Hands-on project · Music Production",
      resumo:
        "Updates to the project website and FreeAvalia 360 app, followed by an introduction to the Garapuvu SoundLab track: music production fundamentals in GarageBand, responsible AI and a QA perspective.",
      topics: ["GarageBand", "Music Production", "AI", "QA", "FreeAvalia 360"],
    },
  },

  // Chave = slug do módulo (o mesmo de MODULES no componente).
  modulos: {
    "01": {
      rotulo: "Module 01",
      title: "Software Testing Fundamentals",
      tag: "CTFL · Certified Tester Foundation Level",
      lessons: [
        "Fundamentals, risk and test strategies",
        "Development models, Agile, DevOps and CI/CD",
        "Static testing, reviews and code analysis",
        "Test levels and test types",
        "Black-box, white-box and experience-based techniques",
        "Design testing: accessibility, usability and UX/UI",
        "Test management, planning and estimation",
        "Tools, performance and Planning Poker",
        "Test pyramid, metrics and quality KPIs (with examples from Scrum, Kanban and Dragon Dreaming)",
      ],
    },
    "02": {
      rotulo: "Module 02",
      title: "Software Testing in Practice",
      tag: "Hands-on: from your first test case to shipping an app",
      lessons: [
        "Functional testing and traceability",
        "Exploratory testing and session-based testing",
        "Automated E2E testing",
        "API testing (Postman / Insomnia)",
        "Layout and cross-browser testing",
        "Usability testing and Nielsen's heuristics",
        "My first app: deployment and version control",
        "GitHub, frameworks and best practices",
        "Résumé, LinkedIn and portfolio",
        "Practice exams and CTFL certification",
      ],
    },
    "03": {
      rotulo: "Module 03",
      title: "Artificial Intelligence and Cursor IDE",
      tag: "Our most cutting-edge module: building and testing with AI",
      lessons: [
        "Introduction to generative AI (ChatGPT, Claude and more)",
        "Cursor IDE: the editor of the future",
        "AI-assisted programming",
        "Automated testing with AI",
        "AI for documentation and quality",
        "Hands-on project: AI + end-to-end testing",
      ],
    },
    "04": {
      rotulo: "Module 04",
      title: "Data Science and Testing",
      tag: "Data, Python and pytest: testing beyond the UI",
      lessons: [
        "Introduction to Data Science and testing",
        "Testing with Python and pytest",
        "Data quality and validation",
        "Automation: unit, API and UI",
        "Final Data Science challenge (churn)",
      ],
    },
    "05": {
      rotulo: "Module 05",
      title: "Music Production with AI and a QA Mindset",
      tag: "Garapuvu SoundLab · track announced for 2027",
      lessons: [
        "Pilot project: an original reggae song and production planning",
        "Sound, perception and the ADSR envelope",
        "Notes, scales, chords and finding your way around the keyboard",
        "Rhythm, pulse, time signature, tempo and groove",
        "Arrangement: instruments, structure and room for the vocals",
        "GarageBand setup, recording and organizing takes",
        "Mixing, exporting, critical listening and acceptance criteria",
        "Responsible AI and a proof of concept for web UI testing",
      ],
    },
    "06": {
      rotulo: "Module 06",
      title: "Salesforce and QA",
      tag: "Salesforce from the inside · track proposed for 2027",
      lessons: [
        "The Salesforce ecosystem: CRM, products, orgs, objects and records",
        "Trailhead: trails, badges, certifications, careers and practice environments",
        "Administration: data model, data quality, Flow and permissions",
        "Development: Apex, SOQL, LWC, integrations and platform limits",
        "QA strategy: risk, traceability, security and the test pyramid",
        "Apex testing: isolated test data, assertions, bulk volume and coverage",
        "REST API testing: authorization, contracts, data, errors and evidence",
        "UI testing: Jest for LWC and Playwright in a Lightning proof of concept",
        "Regression, CI/CD, capstone and portfolio",
      ],
    },
    bonus: {
      rotulo: "Bonus Module",
      title: "Industry Practice",
      tag: "What the job market expects from QA day to day",
      lessons: [
        "SQL and data validation (planned for 2027)",
        "Industry tools",
        "Mobile testing",
        "Reporting and documenting bugs",
        "Software security",
        "Introduction to Salesforce",
        "Reverse engineering, security and macOS permissions",
      ],
    },
  },

  casesSecao: {
    eyebrow: "Real-world practice · case studies and sessions",
    titulo: "QA concepts applied to real projects",
    intro:
      "This section complements the curriculum with projects and exercises mentioned in the sessions. A “completed” status confirms that the session took place; it doesn't mean every feature of the project is finished. The course's main repository is available at {link}",
    repositorio: "Garapuvu Social Project on GitHub",
    destaque: "Featured case study",
    projeto: "Project:",
    demo: "Open the FreeLancer360 demo",
    materiais: "Test materials",
  },

  // Chave = id do case (o mesmo de PRACTICE_CASES no componente). `resources`
  // traz só os rótulos, na mesma ordem dos links do componente.
  cases: {
    "abner-acessibilidade": {
      title: "Accessibility with Abner: narrated, captioned tests",
      project: "Playwright accessibility test suite",
      resources: ["Abner Matheus de Andrade on LinkedIn"],
      summary:
        "Abner's manual evaluation with a keyboard and a screen reader revealed focus and navigation barriers. In the following session, those lessons became Playwright/BDD tests with execution videos, simulated audio and captions explaining each test step.",
      topics: ["Accessibility", "NVDA", "Playwright", "Audio and captions", "WCAG"],
    },
    "copa-2026": {
      title: "Copa 2026 (World Cup 2026): simulation and functional testing",
      project: "Copa 2026",
      resources: [],
      summary:
        "In the opening session, the score simulator was used to demonstrate inputs, results and how to debug invalid values.",
      topics: ["Functional testing", "Invalid inputs", "Debugging"],
    },
    freelancer360: {
      title: "FreeLancer360: techniques and exploration in a real app",
      project: "FreeLancer360 folder in the project repository",
      resources: ["Sample test plans", "Traceability matrix"],
      summary:
        "The app was built with AI assistance and then used for testing practice: functional flows, black-box and white-box techniques, manual exploration, test cases and traceability.",
      topics: ["Black-box", "White-box", "Experience-based", "Exploratory", "Functional"],
    },
    "app-awaken": {
      title: "Awaken app: mobile testing for gamified workouts",
      project: "Awaken Mobile test plan (iOS and Android)",
      resources: [],
      summary:
        "In session 10, the group explored a classmate's gamified workout app and logged findings for follow-up. The spreadsheet lays out 111 test cases across six mobile user journeys. It is a coverage plan, not a claim that every case was executed.",
      topics: ["Exploratory testing", "Mobile", "Fitness gamification", "iOS", "Android"],
    },
    "catch-request": {
      title: "Catch Request: security and static quality",
      project: "Garapuvu Catch Request",
      resources: [],
      summary:
        "Analyzing requests and checking the project with ESLint, Sonar, Gitleaks and OWASP ZAP, with a discussion of code quality and data protection.",
      topics: ["ESLint", "Sonar", "Gitleaks", "OWASP ZAP"],
    },
    "portfolio-github": {
      title: "Technical portfolio and collaboration on GitHub",
      project: "GitHub portfolio",
      resources: [],
      summary:
        "The notes from session 07 record a discussion of frameworks, collaborating on repositories and building a portfolio. In later follow-up, two students published their portfolios using GitHub and Vercel. The repository above is project material, not their individual portfolios.",
      topics: ["GitHub", "Pull requests", "Portfolio"],
    },
    "garapuvu-kanban": {
      title: "Garapuvu Kanban: organizing the work",
      project: "Garapuvu Kanban",
      resources: [],
      summary:
        "Scrum and Kanban come up as references in the conversation about quality and agile ways of working; the repository turns the project's teaching board into something concrete.",
      topics: ["Scrum as an example", "Kanban as an example", "Workflow"],
    },
    "qa-guardioes": {
      title: "Comunidade QA Guardiões: website and playground",
      project: "QA Guardiões landing page",
      resources: [],
      summary:
        "A case study from the first community we served: a website and playground for practicing manual and automated testing, with sessions on Playwright, Cypress, Selenium, accessibility and the certificate.",
      topics: ["Playwright", "Cypress", "Selenium", "Playground", "Certificate"],
    },
    "help-us": {
      title: "HelpUs / Acessa Aí: an accessibility MVP",
      project: "HelpUS",
      resources: [],
      summary:
        "Prototyping an app that supports people with disabilities at events, with location features and help flows. The session explored functional and accessibility testing with Playwright.",
      topics: ["Flutter", "Playwright", "Accessibility", "MVP"],
    },
    "ervas-do-brasil": {
      title: "Ervas do Brasil: QA for an educational health game",
      project: "Ervas do Brasil 2D",
      resources: [],
      summary:
        "The Oct 28 session presented a beta version and a playtest that uncovered functional bugs. The repository documents how this Unity game about medicinal plants and health evolved, with 239 unit tests, 38 UI tests and linting.",
      topics: ["Unity", "Health gamification", "Playtest", "NUnit", "Lint"],
    },
    "ia-na-pratica": {
      title: "IA na Prática: experiments in AI-assisted development",
      project: "IA na Prática",
      resources: [],
      summary:
        "The Salesforce session used Claude to plan a demo CRM and its tests. This repository is supplementary material with experiments in AI-assisted apps, not the CRM built during that session.",
      topics: ["Claude", "Applied AI", "Testing", "Accessibility"],
    },
  },

  objetivos: {
    eyebrow: "Goals",
    titulo: "Why Garapuvu exists",
    itens: [
      ["Skills training", "Train people who already work in tech, or want to, so they can grow in the field."],
      ["Collaboration", "Bring professionals and mentors together through tutoring."],
      ["Industry connections", "Bring companies closer to the project and build a pool of skilled professionals."],
      ["National development", "Contribute to Brazil's technological and sustainable development."],
      ["Paying it forward", "Share knowledge and train new tutors and teachers."],
      ["Social impact", "Open the doors of tech to people from any background or country."],
    ],
  },

  marcos: {
    eyebrow: "2026 year in review · next steps for 2027",
    titulo: "The year, branch by branch",
    intro:
      "A consolidated checklist drawn from the public videos, project materials, the December 1 Meet summary and information from the coordinators. The Meet count measures reach, not certification.",
    canal: "Visit the Garapuvu Project channel",
    status: {
      done: "completed",
      inProgress: "in progress",
      pending: "pending",
      review: "to be confirmed",
    },
    // Mesma ordem e mesmos tamanhos de MILESTONES no componente.
    periodos: [
      {
        period: "June 2026: kickoff",
        items: [
          { t: "First 2026 cohort launched" },
          { t: "Weekly remote sessions on Google Meet" },
          { t: "AI content built into the track" },
        ],
      },
      {
        period: "2026: what we delivered",
        items: [
          { t: "Modules 1–4 structured, with materials and a Data Science challenge" },
          { t: "Meet sessions combined QA, security, API, performance, accessibility and AI topics" },
          { t: "Mobile testing covered only as responsiveness validation" },
          { t: "First community case study: the QA Guardiões website and QA practice on the prototype/playground" },
          { t: "Hands-on projects: the QA community, Flutter apps, Acessa Aí and the Ervas do Brasil game" },
          { t: "The game's playtest turned into a backlog, fixes and a new round of testing" },
          { t: "Two students worked on their GitHub/LinkedIn profiles and published portfolios with Vercel" },
          { t: "Two laptops were donated to two students in Santa Catarina" },
        ],
      },
      {
        period: "2026: reach and open items",
        items: [
          { t: "Over 50 email accounts joined on Meet: a reach indicator, not a count of graduates" },
          { t: "Goal of 30 graduates: confirm the final count when the year closes" },
          {
            t: "Final certificate: no student has completed it yet. Anyone who completes the challenge will receive a certificate issued by the instructor",
            detail:
              "The QA challenge asks for three public repositories in one week: UI automation for SauceDemo with Cypress and Robot Framework; GET and POST tests against the JSONPlaceholder API; and CI pipelines on GitHub Actions. It also includes BDD scenarios, a recorded manual test run and evidence.",
            challengeLinkText: "Read the full QA challenge brief (PDF)",
            linkText: "Douglas Adriano Queiroz on LinkedIn",
          },
          {
            t: "Salesforce: Nov 18, 2026 class completed; recording published on YouTube",
            linkText: "Watch the session 18 video",
          },
          {
            t: "GarageBand through a QA lens: introduction to the 2027 Music Production with AI and QA track; recording published",
            linkText: "Watch the GarageBand introductory session",
          },
          { t: "Company partnerships: confirm which ones were formalized" },
        ],
      },
      {
        period: "July 2027: goals",
        items: [
          { t: "Graduate 50 people" },
          { t: "Mentorship program" },
          { t: "In-person graduation event" },
        ],
      },
      {
        period: "2027: new tracks and content",
        items: [
          { t: "Module 5 — Garapuvu SoundLab: music production and QA with AI" },
          { t: "Module 6 — Salesforce, Trailhead and QA with API and UI testing" },
          { t: "Validate the schedule, sources and scope of the tracks with the cohort" },
          { t: "SQL content planned for 2027" },
        ],
      },
    ],
    comunidade: {
      titulo: "Project case study: Comunidade QA Guardiões",
      p1: "The Garapuvu Social Project built the website for Comunidade QA Guardiões (the QA Guardians community) as its first community case study. The prototype and playground supported QA practice and bug reporting.",
      p2: "The playground also offers its own certificate: you complete all 12 challenges and submit videos showing the expected result of each one. Once the evidence has been checked, you receive a PDF certificate from the community with the course hours, a verification code and the syllabus.",
      site: "Visit the Comunidade QA Guardiões website",
      playground: "Go to the QA playground",
    },
  },

  cta: {
    titulo: "Want to be part of the project?",
    texto:
      "Explore what the classes cover and sign up for the next cohort. All you need is an email address and a computer with internet access.",
    botao: "Learn more and join",
  },

  rodape: {
    creditos: "Garapuvu Social Project 2026 · Instructor: Douglas Adriano Queiroz",
    lema: "Made for the tech community, from Florianópolis to the world.",
  },
};
