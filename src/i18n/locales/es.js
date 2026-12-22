// Español — español neutro latinoamericano.
//
// Mesma estrutura de pt.js (idioma de referência): mesmas chaves, mesmos
// tamanhos de lista e os mesmos marcadores {assim} em cada frase.

export default {
  meta: {
    title: "Proyecto Social Garapuvu 2026",
    description:
      "Proyecto Social Garapuvu: aprende tecnología gratis, con apoyo y práctica. QA, IA, Data Science, Salesforce y nuevas rutas para 2027. 100% remoto.",
  },

  idioma: {
    nome: "Español",
    botao: "Idioma: {idioma}. Cambiar idioma",
    menu: "Elige el idioma",
    usarLocal: "Detectar según mi ubicación",
    detectando: "Detectando tu ubicación…",
    alterado: "Idioma cambiado a español",
    localIndisponivel: "No se pudo usar tu ubicación. El idioma no cambió.",
    avisoAulas: "Las clases en vivo y los videos están en portugués de Brasil.",
  },

  comum: {
    novaAba: "se abre en una pestaña nueva",
    novaAbaWhatsApp: "abre WhatsApp en una pestaña nueva",
    whatsappMensagem:
      "¡Hola! Me interesa el Proyecto Social Garapuvu 2026 y me gustaría saber cómo participar.",
    visitas: { one: "visita", other: "visitas" },
    duracaoCurta: { horas: "{h} h", horasMinutos: "{h} h {mm} min", minutos: "{m} min" },
    duracaoExtenso: {
      hora: { one: "{n} hora", other: "{n} horas" },
      minuto: { one: "{n} minuto", other: "{n} minutos" },
      juntar: "{a} y {b}",
    },
  },

  tema: {
    dia: "Día",
    noite: "Nocturno",
    paraClaro: "Cambiar al tema claro (día)",
    paraEscuro: "Cambiar al tema oscuro (nocturno)",
    claroAtivado: "Tema claro activado",
    escuroAtivado: "Tema oscuro activado",
  },

  social: {
    nav: "Redes sociales",
    instagram: "Instagram del Proyecto Garapuvu",
    youtube: "Canal de YouTube del Proyecto Garapuvu",
    linkedin: "LinkedIn de Douglas Adriano Queiroz",
    github: "Repositorio del Proyecto Garapuvu en GitHub",
  },

  hero: {
    imagem: "Un garapuvu dibujado como red neuronal, con flores doradas encendidas",
    turma: "Grupo 2026",
    eyebrow: "Proyecto social · 100% gratuito · remoto",
    titulo: "Aprende tecnología gratis, con {destaque}.",
    tituloDestaque: "apoyo y práctica",
    texto:
      "Desde 2020, el Proyecto Garapuvu ofrece clases y actividades de programación, desarrollo y pruebas de software, además de temas como Inteligencia Artificial y Data Science. Las clases y los videos están en portugués de Brasil (PT-BR) y abiertos a todas las personas interesadas en aprender.",
    participar: "Quiero participar en el próximo grupo",
    conteudo: "Conoce los cursos",
    video: "Video de presentación del Proyecto Social Garapuvu",
  },

  stats: {
    rotulo: "El proyecto en números",
    itens: [
      "correos electrónicos conectados a Meet*",
      "clases y prácticas, incluida una introducción a Salesforce",
      "módulos numerados",
      "nuevas rutas para 2027",
    ],
    nota: "* Los correos conectados a Meet no equivalen necesariamente a estudiantes únicos ni a personas que completaron el curso.",
  },

  comoFunciona: {
    eyebrow: "Cómo funciona",
    titulo: "Una sesión por semana. Te acompañamos todo el año.",
    itens: [
      ["Sesiones", "Miércoles, de 18:00 a 20:00 (hora de Brasilia, UTC−3)"],
      ["Plataforma", "Clases remotas por Google Meet"],
      ["Inscripción", "Solo necesitas un correo electrónico y una computadora con internet"],
      ["Soporte", "Profesores disponibles durante la semana"],
      ["Origen", "Florianópolis, Santa Catarina, y ahora en todo Brasil"],
      ["Edad mínima", "16 años (con autorización de los padres)"],
    ],
    importante: "Importante:",
    importanteTexto:
      "pueden participar personas desde los 16 años, con autorización de sus padres o tutores. Se aceptan participantes de cualquier nacionalidad.",
  },

  curriculo: {
    eyebrow: "Plan del curso 2026–2027",
    titulo: "Seis módulos: de los fundamentos a la {destaque}, los datos y las nuevas rutas.",
    tituloDestaque: "Inteligencia Artificial",
    texto:
      "El catálogo de 2026 reúne 36 clases y prácticas. El tema Mercado incluye una introducción a la herramienta Salesforce; los demás contenidos se trabajaron en las sesiones de Meet. SQL queda previsto para 2027. Y para 2027 anunciamos dos nuevas rutas: Producción Musical y Salesforce con QA.",
    concluido: "Completado",
    citado: "Mencionado en una sesión; sin clase práctica dedicada",
  },

  registro: {
    datas: "Sesión del {encontro} · video publicado el {publicacao}",
    data: "Sesión del {encontro}",
    video: "Ver en YouTube el video de la sesión del {data} (se abre en una pestaña nueva)",
    videoTitulo: "Video en YouTube",
    anotacoesIA: "Leer las notas de la IA sobre la sesión del {data} (se abre en una pestaña nueva)",
    anotacoesIATitulo: "Notas de la IA",
    anotacoes: "Leer las notas de la sesión del {data} (se abre en una pestaña nueva)",
    anotacoesTitulo: "Notas de Gemini",
  },

  encontrosSecao: {
    eyebrow: "Sesiones grabadas",
    titulo: "¿Te perdiste una clase? Mírala aquí mismo.",
    intro:
      "Ya hay {n} sesiones publicadas: {duracao} de clase, con teoría del CTFL y práctica en proyectos reales. Elige una de la lista y el video se abrirá en esta página.",
    player: "Reproductor de video: Sesión {numero} — {titulo}",
    playerDica: "Con Tab llegas al atajo para saltar el video y, después, a sus controles.",
    pular: "Saltar el video",
    iframe: "Video de YouTube: Sesión {numero} — {titulo}",
    numero: "Sesión {numero}",
    realizado: "Sesión realizada",
    abrirYoutube: "Abrir en YouTube",
    escolha: "Elige una sesión",
    itemPrefixo: "Sesión",
    playlist: "Ver la lista de reproducción completa en YouTube",
  },

  // Chave = número do encontro (o mesmo de ENCONTROS no componente).
  encontros: {
    "01": {
      title: "Guía de estudio, fundamentos de pruebas y preparación del entorno",
      aulas: "Clases 00 · 0.1 · 01",
      resumo:
        "Arranque de la ruta: la guía de estudio y los enlaces del proyecto, la preparación del entorno de desarrollo en Windows y macOS, y la primera clase teórica: qué es probar, por qué probar, los siete principios y el proceso de prueba del CTFL 4.0.",
      topics: ["Guía de estudio", "Preparación del entorno", "Principios de prueba", "CTFL 4.0"],
    },
    "02": {
      title: "Modelos ágiles, prueba estática y análisis de código",
      aulas: "Clases 02 · 03",
      resumo:
        "Dónde encajan las pruebas en el ciclo de desarrollo: modelos secuenciales e iterativos, el Manifiesto Ágil, DevOps y pipelines de CI/CD. En la segunda parte, prueba estática (revisiones, inspecciones y análisis de código) y por qué encontrar un defecto en un documento cuesta menos que encontrarlo en el software en ejecución.",
      topics: ["Modelos de desarrollo", "Ágil y DevOps", "CI/CD", "Prueba estática", "Revisiones"],
    },
    "03": {
      title: "Mi primera app con IA: FreeLancer360 (backend + frontend)",
      aulas: "Práctica · Módulos 2 y 3",
      resumo:
        "Práctica de principio a fin: FreeLancer360 construido desde cero, backend y frontend, escribiendo la aplicación con prompts de IA dentro de Visual Studio Code. Es la sesión que muestra el flujo completo: describir el requisito, generar el código, ejecutarlo, probarlo y ajustarlo.",
      topics: ["Mi primera app", "Prompts con IA", "Backend", "Frontend", "FreeLancer360"],
    },
    "04": {
      title: "Niveles y tipos de prueba + técnicas de caja negra y caja blanca",
      aulas: "Clases 04 · 05",
      resumo:
        "Los cuatro niveles de prueba (componente, integración, sistema y aceptación) y los tipos: funcional, no funcional, de confirmación y de regresión. Después, las técnicas aplicadas: partición de equivalencia, análisis de valores límite, tabla de decisión y transición de estados; cobertura de sentencias y de decisiones; y prueba basada en la experiencia.",
      topics: ["Niveles de prueba", "Tipos de prueba", "Caja negra", "Caja blanca", "Basada en la experiencia"],
    },
    "05": {
      title: "Seguridad y buenas prácticas: proyecto Catch Request",
      aulas: "Práctica · Módulo extra",
      resumo:
        "Cuatro herramientas aplicadas al código real del proyecto Catch Request: ESLint para la calidad del código, SonarQube para el análisis estático, OWASP ZAP para el escaneo de vulnerabilidades y Lighthouse para el rendimiento y las buenas prácticas web.",
      topics: ["Seguridad", "ESLint", "SonarQube", "OWASP ZAP", "Lighthouse", "Catch Request"],
    },
    "06": {
      title: "Quality Gate en Sonar + pruebas de diseño (accesibilidad y UX/UI)",
      aulas: "Clase 06 · Práctica",
      resumo:
        "Cerramos el ciclo de Sonar con el Quality Gate: cuándo el pipeline bloquea el código y qué hacer con la deuda técnica. A continuación, las pruebas de diseño: accesibilidad, usabilidad y evaluación de UX/UI, el tipo de prueba que pone el foco en la persona que usa el software.",
      topics: ["Quality Gate", "SonarQube", "Accesibilidad", "Usabilidad", "UX/UI"],
    },
    "07": {
      title: "Gestión y estimación de pruebas + trazabilidad",
      aulas: "Clases 07 · 11",
      resumo:
        "La sesión más larga de la ruta. Gestión de pruebas: planificación, estrategia, estimaciones, riesgos y seguimiento del avance. En la parte práctica, pruebas funcionales y la matriz de trazabilidad, que vincula requisito → caso de prueba → defecto con ejemplos del propio proyecto.",
      topics: ["Planificación", "Estimaciones", "Riesgos", "Pruebas funcionales", "Trazabilidad"],
    },
    "08": {
      title: "Herramientas, rendimiento y Planning Poker + reporte y documentación de bugs",
      aulas: "Herramientas del mercado · práctica",
      resumo:
        "Presentación de herramientas y prácticas de QA, evaluación del rendimiento, estimación colaborativa con Planning Poker, y reporte y documentación de bugs.",
      topics: ["Herramientas de QA", "Rendimiento", "Planning Poker", "Reporte de bugs"],
    },
    "09": {
      title: "KPI de calidad, pruebas de mutación, Scrum, Kanban y Dragon Dreaming",
      aulas: "Métricas · ejemplos de métodos ágiles",
      resumo:
        "Debate sobre indicadores de calidad y pruebas de mutación. Scrum y Kanban aparecen como ejemplos y referencias, junto con Dragon Dreaming, pero no forman una clase aparte.",
      topics: ["KPI", "Pruebas de mutación", "Scrum como ejemplo", "Kanban como ejemplo", "Dragon Dreaming"],
    },
    "10": {
      title: "Pruebas móviles (Android e iOS) + primera aplicación en Flutter",
      aulas: "Práctica móvil",
      resumo:
        "Sesión sobre pruebas móviles en Android e iOS y presentación de una primera aplicación en Flutter. En el balance del curso, las pruebas móviles del sitio se describen solo como validación del diseño responsivo.",
      topics: ["Android", "iOS", "Flutter", "Diseño responsivo"],
    },
    "11": {
      title: "Pruebas de interfaz con Playwright + sitio de la Comunidade QA Guardiões",
      aulas: "Playwright · proyecto de la comunidad",
      resumo:
        "Construcción y validación de la landing page y del playground de la comunidad. Las notas comparan Playwright, Cypress y Selenium, y registran la ejecución de pruebas end-to-end.",
      topics: ["Playwright", "Cypress", "Selenium", "Pruebas E2E", "Firebase"],
    },
    "12": {
      title: "Accesibilidad con Abner: pruebas exploratorias con NVDA",
      aulas: "Accesibilidad · práctica",
      resumo:
        "Con Abner Matheus de Andrade, el grupo probó el sitio con teclado y lector de pantalla, identificó barreras de foco y de navegación, y evaluó una herramienta automatizada basada en las pautas WCAG.",
      topics: ["Abner", "Accesibilidad", "NVDA", "Prueba exploratoria", "WCAG"],
    },
    "13": {
      title: "Playwright, subtítulos y una voz que simula NVDA: mejoras de usabilidad",
      aulas: "Playwright · lector de pantalla",
      resumo:
        "Continuación del trabajo iniciado con Abner: las pruebas de Playwright simulan la navegación con NVDA y generan videos con audio y subtítulos que explican cada paso, como apoyo a la validación de la accesibilidad y la usabilidad.",
      topics: ["Playwright", "NVDA simulado", "Subtítulos", "Usabilidad"],
    },
    "14": {
      title: "MVP de HelpUs: accesibilidad y pruebas con Playwright",
      aulas: "Proyecto Acessa Aí · Flutter",
      resumo:
        "Creación del prototipo de HelpUs/Acessa Aí, centrado en la accesibilidad, la ubicación y la navegación. La sesión registra pruebas funcionales y automatizadas con Playwright.",
      topics: ["HelpUs", "Flutter", "Playwright", "Accesibilidad"],
    },
    "15": {
      title: "Certificado de la Comunidade QA Guardiões: accesibilidad, IA y pruebas que hablan",
      aulas: "Playground · certificado",
      resumo:
        "Revisión del playground de QA, de los desafíos y de las evidencias necesarias para obtener el certificado, con mejoras de accesibilidad y automatización de pruebas.",
      topics: ["Playground", "Certificado", "Accesibilidad", "IA", "Playwright"],
    },
    "17": {
      title: "Versión beta de Ervas do Brasil (Hierbas de Brasil), juego 2D hecho con Unity",
      aulas: "QA de juegos · playtest",
      resumo:
        "Presentación y playtest de un juego educativo sobre plantas medicinales y salud. Al explorar el prototipo se detectaron defectos funcionales y posibles mejoras en la interfaz y en las mecánicas.",
      topics: ["Unity", "QA de juegos", "Playtest", "Salud", "Cursor"],
    },
    "18": {
      title: "Salesforce en la práctica: arquitectura, QA, campos personalizados e IA con Claude",
      aulas: "Salesforce · QA con IA",
      resumo:
        "Introducción práctica al CRM, a la arquitectura de datos, a la validación de campos y a la planificación de pruebas. La sesión también registra el uso de Claude para estructurar un ejemplo de CRM y de Apex.",
      topics: ["Salesforce", "QA", "Claude", "Apex", "Pruebas funcionales"],
    },
    "19": {
      title: "Mejoras del sitio y FreeAvalia 360 + Producción Musical con IA y Visión de QA",
      aulas: "Proyecto práctico · Producción Musical",
      resumo:
        "Actualizaciones del sitio del proyecto y de la aplicación FreeAvalia 360, seguidas de una introducción a la ruta Garapuvu SoundLab: fundamentos de producción musical en GarageBand, IA responsable y visión de QA.",
      topics: ["GarageBand", "Producción Musical", "IA", "QA", "FreeAvalia 360"],
    },
  },

  // Chave = slug do módulo (o mesmo de MODULES no componente).
  modulos: {
    "01": {
      rotulo: "Módulo 01",
      title: "Fundamentos de Pruebas de Software",
      tag: "CTFL · Certified Tester Foundation Level",
      lessons: [
        "Fundamentos, riesgos y estrategias de prueba",
        "Modelos de desarrollo, ágil, DevOps y CI/CD",
        "Prueba estática, revisiones y análisis de código",
        "Niveles y tipos de prueba",
        "Técnicas de caja negra, de caja blanca y basadas en la experiencia",
        "Pruebas de diseño: accesibilidad, usabilidad y UX/UI",
        "Gestión, planificación y estimación de pruebas",
        "Herramientas, rendimiento y Planning Poker",
        "Pirámide de pruebas, métricas y KPI de calidad (con ejemplos de Scrum, Kanban y Dragon Dreaming)",
      ],
    },
    "02": {
      rotulo: "Módulo 02",
      title: "Práctica en Pruebas de Software",
      tag: "Manos a la obra: del primer caso de prueba a la publicación de una app",
      lessons: [
        "Pruebas funcionales y trazabilidad",
        "Pruebas exploratorias y session-based testing",
        "Pruebas automatizadas E2E",
        "Pruebas de API (Postman / Insomnia)",
        "Pruebas de layout y compatibilidad entre navegadores",
        "Pruebas de usabilidad y heurísticas de Nielsen",
        "Mi primera app: despliegue y control de versiones",
        "GitHub, frameworks y buenas prácticas",
        "Currículum, LinkedIn y portafolio",
        "Simulacros de examen y certificación CTFL",
      ],
    },
    "03": {
      rotulo: "Módulo 03",
      title: "Inteligencia Artificial y Cursor IDE",
      tag: "El módulo más actual: desarrollar y probar con apoyo de la IA",
      lessons: [
        "Introducción a la IA generativa (ChatGPT, Claude y otras)",
        "Cursor IDE: el editor del futuro",
        "Programación asistida por IA",
        "Pruebas automatizadas con IA",
        "IA para documentación y calidad",
        "Proyecto práctico: IA + pruebas de extremo a extremo",
      ],
    },
    "04": {
      rotulo: "Módulo 04",
      title: "Data Science y Pruebas",
      tag: "Datos, Python y pytest: probar más allá de la interfaz",
      lessons: [
        "Introducción a Data Science y a las pruebas",
        "Pruebas con Python y pytest",
        "Calidad y validación de datos",
        "Automatización: pruebas unitarias, de API y de interfaz",
        "Desafío final de Data Science (churn)",
      ],
    },
    "05": {
      rotulo: "Módulo 05",
      title: "Producción Musical con IA y Visión de QA",
      tag: "Garapuvu SoundLab · ruta anunciada para 2027",
      lessons: [
        "Proyecto piloto: composición original de reggae y planificación de la producción",
        "Sonido, percepción y envolvente ADSR",
        "Notas, escalas, acordes y lectura del teclado",
        "Ritmo, pulso, compás, tempo y groove",
        "Arreglo: instrumentos, estructura y espacio para las voces",
        "Configuración de GarageBand, grabación y organización de las tomas",
        "Mezcla, exportación, escucha crítica y criterios de aceptación",
        "IA responsable y POC de pruebas de interfaz web",
      ],
    },
    "06": {
      rotulo: "Módulo 06",
      title: "Salesforce y QA",
      tag: "Salesforce por dentro · ruta propuesta para 2027",
      lessons: [
        "Ecosistema Salesforce: CRM, productos, orgs, objetos y registros",
        "Trailhead: trails, insignias, certificaciones, carreras y entornos de práctica",
        "Administración: modelo de datos, calidad, Flow y permisos",
        "Desarrollo: Apex, SOQL, LWC, integraciones y límites de la plataforma",
        "Estrategia de QA: riesgo, trazabilidad, seguridad y pirámide de pruebas",
        "Pruebas de Apex: datos aislados, aserciones, volumen y cobertura",
        "Pruebas de API REST: autorización, contrato, datos, errores y evidencias",
        "Pruebas de interfaz: Jest para LWC y Playwright en una POC de Lightning",
        "Regresión, CI/CD, proyecto final (capstone) y portafolio",
      ],
    },
    bonus: {
      rotulo: "Módulo extra",
      title: "Mercado",
      tag: "Lo que el mercado exige en el día a día de QA",
      lessons: [
        "SQL y validación de datos (previsto para 2027)",
        "Herramientas del mercado",
        "Pruebas móviles",
        "Reporte y documentación de bugs",
        "Seguridad de software",
        "Introducción a la herramienta Salesforce",
        "Ingeniería inversa, seguridad y permisos en macOS",
      ],
    },
  },

  casesSecao: {
    eyebrow: "Práctica real · casos y sesiones",
    titulo: "Conceptos de QA aplicados en proyectos",
    intro:
      "Esta sección complementa el plan de estudios con proyectos y prácticas mencionados en las sesiones. El estado «completado» confirma que la sesión se realizó; no significa que todas las funcionalidades del proyecto estén terminadas. El repositorio central del curso está disponible en {link}",
    repositorio: "Proyecto Social Garapuvu en GitHub",
    destaque: "Caso destacado",
    projeto: "Proyecto:",
    demo: "Abrir la demostración de FreeLancer360",
    materiais: "Materiales de prueba",
  },

  // Chave = id do case (o mesmo de PRACTICE_CASES no componente). `resources`
  // traz só os rótulos, na mesma ordem dos links do componente.
  cases: {
    "abner-acessibilidade": {
      title: "Accesibilidad con Abner: pruebas narradas y subtituladas",
      project: "Suite de pruebas de accesibilidad con Playwright",
      resources: ["LinkedIn de Abner Matheus de Andrade"],
      summary:
        "La evaluación manual de Abner con teclado y lector de pantalla reveló barreras de foco y de navegación. En la sesión siguiente, lo aprendido se convirtió en pruebas de Playwright/BDD con videos de la ejecución, audio simulado y subtítulos que explican los pasos de la prueba.",
      topics: ["Accesibilidad", "NVDA", "Playwright", "Audio y subtítulos", "WCAG"],
    },
    "copa-2026": {
      title: "Copa 2026 (Mundial 2026): simulación y pruebas funcionales",
      project: "Copa 2026",
      resources: [],
      summary:
        "En la sesión de apertura, se usó el simulador de marcadores para demostrar entradas, resultados y la depuración de valores no válidos.",
      topics: ["Pruebas funcionales", "Entradas no válidas", "Depuración"],
    },
    freelancer360: {
      title: "FreeLancer360: técnicas y exploración en una app real",
      project: "Carpeta de FreeLancer360 en el repositorio del proyecto",
      resources: ["Ejemplos de plan de pruebas", "Matriz de trazabilidad"],
      summary:
        "La app se creó con apoyo de IA y se usó para probar flujos funcionales, técnicas de caja negra y caja blanca, exploración manual, casos de prueba y trazabilidad.",
      topics: ["Caja negra", "Caja blanca", "Basada en la experiencia", "Exploratoria", "Funcional"],
    },
    "app-awaken": {
      title: "App Awaken: pruebas móviles en una app de ejercicio gamificada",
      project: "Plan de pruebas de Awaken Mobile (iOS y Android)",
      resources: [],
      summary:
        "En la sesión 10, el grupo exploró la app de entrenamiento gamificada de un compañero y registró hallazgos para darles seguimiento. La hoja de cálculo organiza 111 casos de prueba en seis recorridos móviles; es un plan de cobertura, no una afirmación de que se hayan ejecutado todos los casos.",
      topics: ["Pruebas exploratorias", "Móvil", "Gamificación fitness", "iOS", "Android"],
    },
    "catch-request": {
      title: "Catch Request: seguridad y calidad estática",
      project: "Garapuvu Catch Request",
      resources: [],
      summary:
        "Análisis de solicitudes y revisión del proyecto con ESLint, Sonar, Gitleaks y OWASP ZAP, con un debate sobre calidad del código y protección de datos.",
      topics: ["ESLint", "Sonar", "Gitleaks", "OWASP ZAP"],
    },
    "portfolio-github": {
      title: "Portafolio técnico y colaboración en GitHub",
      project: "Portafolio en GitHub",
      resources: [],
      summary:
        "Las notas de la sesión 07 registran un debate sobre frameworks, colaboración en repositorios y construcción de portafolios. En un seguimiento posterior, dos estudiantes publicaron sus portafolios con GitHub y Vercel; el repositorio de arriba es material del proyecto, no los portafolios individuales.",
      topics: ["GitHub", "Pull requests", "Portafolio"],
    },
    "garapuvu-kanban": {
      title: "Garapuvu Kanban: organización del trabajo",
      project: "Garapuvu Kanban",
      resources: [],
      summary:
        "Scrum y Kanban aparecen como referencias en la conversación sobre calidad y organización ágil; el repositorio lleva a la práctica el tablero didáctico del proyecto.",
      topics: ["Scrum como ejemplo", "Kanban como ejemplo", "Flujo de trabajo"],
    },
    "qa-guardioes": {
      title: "Comunidade QA Guardiões: sitio y playground",
      project: "Landing page de QA Guardiões",
      resources: [],
      summary:
        "Caso de la primera comunidad apoyada por el proyecto: un sitio y un playground para practicar pruebas manuales y automatizadas, con sesiones de Playwright, Cypress, Selenium, accesibilidad y certificado.",
      topics: ["Playwright", "Cypress", "Selenium", "Playground", "Certificado"],
    },
    "help-us": {
      title: "HelpUs / Acessa Aí: MVP de accesibilidad",
      project: "HelpUS",
      resources: [],
      summary:
        "Prototipado de una app de apoyo a personas con discapacidad en eventos, con ubicación y flujos de ayuda; la sesión exploró pruebas funcionales y de accesibilidad con Playwright.",
      topics: ["Flutter", "Playwright", "Accesibilidad", "MVP"],
    },
    "ervas-do-brasil": {
      title: "Ervas do Brasil: QA en un juego educativo sobre salud",
      project: "Ervas do Brasil 2D",
      resources: [],
      summary:
        "La sesión del 28 de octubre presentó una versión beta y un playtest que reveló bugs funcionales. El repositorio documenta la evolución de este juego en Unity sobre plantas medicinales y salud, con 239 pruebas unitarias, 38 pruebas de interfaz y lint.",
      topics: ["Unity", "Gamificación en salud", "Playtest", "NUnit", "Lint"],
    },
    "ia-na-pratica": {
      title: "IA na Prática: experimentos de desarrollo con IA",
      project: "IA na Prática",
      resources: [],
      summary:
        "En la sesión de Salesforce se usó Claude para planificar un CRM de demostración y sus pruebas. Este repositorio es material complementario con experimentos de apps asistidas por IA; no es el CRM creado en esa sesión.",
      topics: ["Claude", "IA aplicada", "Pruebas", "Accesibilidad"],
    },
  },

  objetivos: {
    eyebrow: "Objetivos",
    titulo: "Por qué existe Garapuvu",
    itens: [
      ["Capacitación", "Capacitar a profesionales que trabajan o quieren trabajar en tecnología."],
      ["Integración", "Integrar a profesionales y mentores en el proceso de tutoría."],
      ["Conexión con el mercado", "Acercar las empresas al proyecto y crear una base de profesionales capacitados."],
      ["Desarrollo nacional", "Contribuir al desarrollo tecnológico y sostenible de Brasil."],
      ["Multiplicación", "Difundir conocimiento y formar nuevos tutores y profesores."],
      ["Impacto social", "Abrir las puertas de la tecnología a personas de cualquier origen o país."],
    ],
  },

  marcos: {
    eyebrow: "Balance 2026 · próximos pasos 2027",
    titulo: "El año, rama por rama",
    intro:
      "Lista de verificación elaborada a partir de los videos públicos, los materiales del proyecto, el resumen de Meet del 1 de diciembre y la información de la coordinación. El conteo de Meet mide el alcance, no la certificación.",
    canal: "Ver el canal del Proyecto Garapuvu",
    status: {
      done: "completado",
      inProgress: "en seguimiento",
      pending: "pendiente",
      review: "por confirmar",
    },
    // Mesma ordem e mesmos tamanhos de MILESTONES no componente.
    periodos: [
      {
        period: "Junio de 2026: inicio",
        items: [
          { t: "Arranca el primer grupo de 2026" },
          { t: "Sesiones remotas semanales por Google Meet" },
          { t: "Contenido de IA integrado en la ruta" },
        ],
      },
      {
        period: "2026: entregas realizadas",
        items: [
          { t: "Módulos 1–4 estructurados, con materiales y un desafío de Data Science" },
          { t: "Las sesiones de Meet combinaron temas de QA, seguridad, API, rendimiento, accesibilidad e IA" },
          { t: "Pruebas móviles abordadas solo como validación del diseño responsivo" },
          { t: "Primer caso de apoyo a una comunidad: sitio de QA Guardiões y práctica de QA en el prototipo/playground" },
          { t: "Proyectos prácticos: comunidad QA, apps en Flutter, Acessa Aí y el juego Ervas do Brasil" },
          { t: "El playtest del juego se convirtió en backlog, correcciones y una nueva ronda de pruebas" },
          { t: "Dos estudiantes trabajaron su GitHub/LinkedIn y publicaron portafolios con Vercel" },
          { t: "Se donaron dos computadoras portátiles a dos estudiantes de Santa Catarina" },
        ],
      },
      {
        period: "2026: alcance y pendientes",
        items: [
          { t: "Más de 50 correos conectados a Meet: un indicador de alcance, no de personas que completaron el curso" },
          { t: "Meta de 30 egresados: confirmar cuántas personas completaron el curso al cerrar el año" },
          {
            t: "Certificado final: por ahora, ningún estudiante ha terminado. Quien complete el desafío recibirá un certificado emitido por el instructor",
            detail:
              "El desafío de QA pide tres repositorios públicos en una semana: automatización de la interfaz de SauceDemo con Cypress y Robot Framework; pruebas GET y POST en la API JSONPlaceholder; y pipelines de CI en GitHub Actions. También incluye escenarios BDD, una ejecución manual grabada y evidencias.",
            challengeLinkText: "Leer el enunciado completo del desafío de QA (PDF)",
            linkText: "Douglas Adriano Queiroz en LinkedIn",
          },
          {
            t: "Salesforce: clase del 18 de noviembre de 2026 completada; grabación publicada en YouTube",
            linkText: "Ver el video de la sesión 18",
          },
          {
            t: "GarageBand con mirada de QA: introducción a la ruta de Producción Musical con IA y QA para 2027; grabación publicada",
            linkText: "Ver la grabación de la sesión introductoria de GarageBand",
          },
          { t: "Alianzas con empresas: confirmar cuáles se formalizaron" },
        ],
      },
      {
        period: "Julio de 2027: objetivos",
        items: [
          { t: "Formar a 50 personas" },
          { t: "Programa de mentoría" },
          { t: "Ceremonia de graduación presencial" },
        ],
      },
      {
        period: "2027: nuevas rutas y contenidos",
        items: [
          { t: "Módulo 5 — Garapuvu SoundLab: Producción Musical y QA con IA" },
          { t: "Módulo 6 — Salesforce, Trailhead y QA con pruebas de API y de interfaz" },
          { t: "Validar con el grupo el calendario, las fuentes y el alcance de las rutas" },
          { t: "Contenido de SQL previsto para 2027" },
        ],
      },
    ],
    comunidade: {
      titulo: "Caso del proyecto: Comunidade QA Guardiões",
      p1: "El Proyecto Social Garapuvu creó el sitio de la comunidad QA Guardiões como su primer caso de apoyo a una comunidad. El prototipo y el playground sirvieron de base para prácticas de QA y para el reporte de bugs.",
      p2: "El playground también ofrece su propio certificado: hay que completar los 12 desafíos y enviar videos que demuestren el resultado esperado de cada uno. Una vez revisadas las evidencias, la persona recibe un certificado en PDF de la comunidad, con la carga horaria, un código de verificación y el temario.",
      site: "Visitar el sitio de la Comunidade QA Guardiões",
      playground: "Ir al playground de QA",
    },
  },

  cta: {
    titulo: "¿Quieres formar parte del proyecto?",
    texto:
      "Conoce el contenido de las clases e inscríbete en el próximo grupo. Solo necesitas un correo electrónico y una computadora con internet.",
    botao: "Conoce más y participa",
  },

  rodape: {
    creditos: "Proyecto Social Garapuvu 2026 · Instructor: Douglas Adriano Queiroz",
    lema: "Hecho para la comunidad tecnológica, desde Florianópolis para el mundo.",
  },
};
