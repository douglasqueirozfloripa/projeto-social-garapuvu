// 简体中文 — tradução do site (mesma estrutura de pt.js, que é a referência).
//
// Mantém as mesmas chaves, os mesmos tamanhos de lista e os mesmos marcadores
// {assim}. O teste src/i18n/i18n.test.js confere isso.

export default {
  meta: {
    title: "Garapuvu 公益项目 2026",
    description:
      "Garapuvu 公益项目：在世界任何地方免费学技术。涵盖 QA、AI 与数据科学，含 QA Guardiões 社区案例、行业实战和 Salesforce 入门；2027 年新增音乐制作、Salesforce 与 QA、SQL 学习路径。免费、远程。",
  },

  idioma: {
    nome: "中文",
    botao: "语言：{idioma}。切换语言",
    menu: "选择语言",
    usarLocal: "根据我的位置自动识别",
    detectando: "正在识别你的位置…",
    alterado: "语言已切换为中文",
    localIndisponivel: "无法获取位置信息，语言保持不变。",
    avisoAulas: "请注意：直播课和课程视频均使用巴西葡萄牙语。",
  },

  comum: {
    novaAba: "在新标签页中打开",
    novaAbaWhatsApp: "在新标签页中打开 WhatsApp",
    whatsappMensagem:
      "您好！我对 Garapuvu 公益项目 2026 很感兴趣，想了解一下如何参加。",
    visitas: { one: "次访问", other: "次访问" },
    duracaoCurta: { horas: "{h} 小时", horasMinutos: "{h} 小时 {mm} 分", minutos: "{m} 分钟" },
    duracaoExtenso: {
      hora: { one: "{n} 小时", other: "{n} 小时" },
      minuto: { one: "{n} 分钟", other: "{n} 分钟" },
      juntar: "{a} {b}",
    },
  },

  tema: {
    dia: "日间",
    noite: "夜间",
    paraClaro: "切换到浅色主题（日间）",
    paraEscuro: "切换到深色主题（夜间）",
    claroAtivado: "已启用浅色主题",
    escuroAtivado: "已启用深色主题",
  },

  social: {
    nav: "社交媒体",
    instagram: "Garapuvu 项目的 Instagram",
    youtube: "Garapuvu 项目的 YouTube 频道",
    linkedin: "Douglas Adriano Queiroz 的 LinkedIn",
    github: "Garapuvu 项目的 GitHub 仓库",
  },

  hero: {
    imagem: "一棵画成神经网络的 Garapuvu 树，金色花朵闪闪发光",
    turma: "2026 期",
    eyebrow: "公益项目 · 100% 免费 · 远程学习",
    titulo: "免费学技术，{destaque}。",
    tituloDestaque: "有支持，有实践",
    texto:
      "自 2020 年起，Garapuvu 项目开设编程、软件开发和软件测试的课程与活动，还涵盖人工智能和数据科学等主题。直播课程和视频使用巴西葡萄牙语（PT-BR），向所有想学习的人开放。",
    participar: "我要参加下一期",
    conteudo: "了解课程",
    video: "Garapuvu 公益项目介绍视频",
  },

  stats: {
    rotulo: "项目数据",
    itens: [
      "接入过 Meet 的邮箱*",
      "课程与实践（含 Salesforce 入门）",
      "编号模块",
      "2027 年新学习路径",
    ],
    nota: "* 接入 Meet 的邮箱数量不一定等于独立学员人数或结业人数。",
  },

  comoFunciona: {
    eyebrow: "如何参与",
    titulo: "每周一次直播课，全年陪你成长。",
    itens: [
      ["上课时间", "每周三 18:00–20:00（巴西利亚时间，UTC−3）"],
      ["上课平台", "通过 Google Meet 远程授课"],
      ["报名条件", "只需一个邮箱和一台能上网的电脑"],
      ["学习支持", "平日均有老师答疑"],
      ["项目起源", "起源于圣卡塔琳娜州弗洛里亚诺波利斯，如今已覆盖巴西全国"],
      ["最低年龄", "16 岁（需家长同意）"],
    ],
    importante: "注意：",
    importanteTexto:
      "年满 16 岁的参与者经父母或监护人同意即可加入。不限国籍，欢迎所有人参加。",
  },

  curriculo: {
    eyebrow: "2026–2027 课程规划",
    titulo: "六大模块：从基础到{destaque}，再到数据与新的学习路径。",
    tituloDestaque: "人工智能",
    texto:
      "2026 年的课程目录共收录 36 节课程与实践。“行业实战”主题包含 Salesforce 工具入门，其余内容均已在 Meet 直播课中讲授。SQL 计划于 2027 年开设。此外，我们宣布 2027 年将新增两条学习路径：音乐制作，以及 Salesforce 与 QA。",
    concluido: "已完成",
    citado: "直播课中有所提及，暂无专门的实践课",
  },

  registro: {
    datas: "第 {encontro} 次课 · 视频发布于 {publicacao}",
    data: "第 {encontro} 次课",
    video: "在 YouTube 观看 {data} 的课程视频（在新标签页中打开）",
    videoTitulo: "YouTube 视频",
    anotacoesIA: "阅读 {data} 课程的 AI 笔记（在新标签页中打开）",
    anotacoesIATitulo: "AI 笔记",
    anotacoes: "阅读 {data} 课程的笔记（在新标签页中打开）",
    anotacoesTitulo: "Gemini 笔记",
  },

  encontrosSecao: {
    eyebrow: "直播课回放",
    titulo: "错过了课程？在这里就能看回放。",
    intro:
      "目前已发布 {n} 次直播课，累计 {duracao}，既有 CTFL 理论，也有真实项目实践。从列表中选一节课，视频会直接在本页播放。",
    player: "视频播放器：第 {numero} 次课——{titulo}",
    playerDica: "按 Tab 键会先到达“跳过视频”快捷链接，继续按则进入视频的播放控件。",
    pular: "跳过视频",
    iframe: "YouTube 视频：第 {numero} 次课——{titulo}",
    numero: "第 {numero} 次课",
    realizado: "本次课已举行",
    abrirYoutube: "在 YouTube 中打开",
    escolha: "选择一次课",
    itemPrefixo: "直播课",
    playlist: "在 YouTube 查看完整播放列表",
  },

  // Chave = número do encontro (o mesmo de ENCONTROS no componente).
  encontros: {
    "01": {
      title: "学习指南、测试基础与环境搭建",
      aulas: "课程 00 · 0.1 · 01",
      resumo:
        "学习路径的开篇：介绍学习指南和项目相关链接，在 Windows 和 macOS 上搭建开发环境，并开始第一节理论课——什么是测试、为什么要测试、测试的七项原则，以及 CTFL 4.0 中的测试过程。",
      topics: ["学习指南", "环境搭建", "测试原则", "CTFL 4.0"],
    },
    "02": {
      title: "敏捷模型、静态测试与代码分析",
      aulas: "课程 02 · 03",
      resumo:
        "测试在开发生命周期中处于什么位置：顺序模型与迭代模型、敏捷宣言、DevOps 以及 CI/CD 流水线。后半段讲静态测试，包括评审、审查和代码分析，并说明为什么在文档中发现缺陷，比在运行中的软件里发现要便宜得多。",
      topics: ["开发模型", "敏捷与 DevOps", "CI/CD", "静态测试", "评审"],
    },
    "03": {
      title: "我的第一个 AI 应用：FreeLancer360（后端 + 前端）",
      aulas: "实践 · 模块 2 和 3",
      resumo:
        "从头到尾的动手实践：在 Visual Studio Code 中通过 AI 提示词编写代码，从零搭建 FreeLancer360 的后端和前端。这节课完整演示了整个流程：描述需求、生成代码、运行、测试、调整。",
      topics: ["我的第一个应用", "AI 提示词", "后端", "前端", "FreeLancer360"],
    },
    "04": {
      title: "测试级别与测试类型 + 黑盒与白盒测试技术",
      aulas: "课程 04 · 05",
      resumo:
        "四个测试级别（组件测试、集成测试、系统测试、验收测试）以及各种测试类型：功能测试、非功能测试、确认测试和回归测试。随后讲解具体技术：等价类划分、边界值分析、决策表和状态迁移；语句覆盖和判定覆盖；以及基于经验的测试。",
      topics: ["测试级别", "测试类型", "黑盒测试", "白盒测试", "基于经验的测试"],
    },
    "05": {
      title: "安全与最佳实践：Catch Request 项目",
      aulas: "实践 · 附加模块",
      resumo:
        "在 Catch Request 项目的真实代码上运行四款工具：用 ESLint 检查代码质量，用 SonarQube 做静态分析，用 OWASP ZAP 扫描漏洞，用 Lighthouse 评估性能和 Web 最佳实践。",
      topics: ["安全", "ESLint", "SonarQube", "OWASP ZAP", "Lighthouse", "Catch Request"],
    },
    "06": {
      title: "Sonar 质量门禁 + 设计测试（无障碍与 UX/UI）",
      aulas: "课程 06 · 实践",
      resumo:
        "以质量门禁（Quality Gate）为 Sonar 部分收尾：流水线什么时候会拦下代码，以及如何应对技术债务。接着进入设计测试：无障碍、可用性和 UX/UI 评估——这类测试关注的是使用软件的人。",
      topics: ["Quality Gate", "SonarQube", "无障碍", "可用性", "UX/UI"],
    },
    "07": {
      title: "测试管理与估算 + 可追溯性",
      aulas: "课程 07 · 11",
      resumo:
        "整个学习路径中时长最长的一次课。测试管理部分涵盖计划、策略、估算、风险和进度监控。实践部分讲功能测试和可追溯性矩阵，结合项目自身的例子，把“需求 → 测试用例 → 缺陷”串联起来。",
      topics: ["测试计划", "估算", "风险", "功能测试", "可追溯性"],
    },
    "08": {
      title: "工具、性能与计划扑克 + 缺陷的提交与记录",
      aulas: "行业常用工具 · 实践",
      resumo:
        "介绍 QA 工具与实践、性能评估、用计划扑克（Planning Poker）进行协作估算，以及如何提交和记录缺陷。",
      topics: ["QA 工具", "性能", "Planning Poker", "缺陷报告"],
    },
    "09": {
      title: "质量 KPI、变异测试、Scrum、Kanban 与 Dragon Dreaming",
      aulas: "度量指标 · 敏捷方法示例",
      resumo:
        "讨论质量指标和变异测试。Scrum 和 Kanban 作为示例被引用，Dragon Dreaming 也一并提及，但都没有单独成课。",
      topics: ["KPI", "变异测试", "Scrum（示例）", "Kanban（示例）", "Dragon Dreaming"],
    },
    "10": {
      title: "移动端测试（Android 和 iOS）+ 第一个 Flutter 应用",
      aulas: "移动端实践",
      resumo:
        "这节课讲解 Android 和 iOS 上的移动端测试，并展示了第一个 Flutter 应用。在课程的年度回顾中，本网站的移动端测试仅记为响应式验证。",
      topics: ["Android", "iOS", "Flutter", "响应式"],
    },
    "11": {
      title: "使用 Playwright 进行界面测试 + QA Guardiões 社区网站",
      aulas: "Playwright · 社区项目",
      resumo:
        "搭建并验证社区的落地页和练习场（playground）。课程笔记对比了 Playwright、Cypress 和 Selenium，并记录了端到端（E2E）测试的执行过程。",
      topics: ["Playwright", "Cypress", "Selenium", "E2E 测试", "Firebase"],
    },
    "12": {
      title: "与 Abner 一起做无障碍测试：用 NVDA 进行探索性测试",
      aulas: "无障碍 · 实践",
      resumo:
        "与 Abner Matheus de Andrade 一起，大家用键盘和屏幕阅读器测试了网站，发现了焦点和导航方面的障碍，还评估了一款基于 WCAG 指南的自动化工具。",
      topics: ["Abner", "无障碍", "NVDA", "探索性测试", "WCAG"],
    },
    "13": {
      title: "Playwright、字幕与模拟 NVDA 语音：提升可用性",
      aulas: "Playwright · 屏幕阅读器",
      resumo:
        "延续与 Abner 一起开始的工作：用 Playwright 测试模拟 NVDA 的导航方式，并生成带语音和步骤讲解字幕的视频，为无障碍和可用性验证提供支持。",
      topics: ["Playwright", "模拟 NVDA", "字幕", "可用性"],
    },
    "14": {
      title: "HelpUs MVP：无障碍与 Playwright 测试",
      aulas: "Acessa Aí 项目 · Flutter",
      resumo:
        "打造 HelpUs/Acessa Aí 原型，重点关注无障碍、定位和导航。这节课记录了功能测试，以及使用 Playwright 的自动化测试。",
      topics: ["HelpUs", "Flutter", "Playwright", "无障碍"],
    },
    "15": {
      title: "QA Guardiões 社区证书：无障碍、AI 与“会说话”的测试",
      aulas: "练习场 · 证书",
      resumo:
        "回顾 QA 练习场、各项挑战以及申领证书所需的证明材料，同时改进无障碍和测试自动化。",
      topics: ["练习场", "证书", "无障碍", "人工智能", "Playwright"],
    },
    "17": {
      title: "用 Unity 开发的 2D 游戏 Ervas do Brasil（巴西草药）Beta 版",
      aulas: "游戏 QA · 试玩测试",
      resumo:
        "展示一款以药用植物与健康为主题的教育游戏，并进行试玩测试。在探索原型的过程中，发现了一些功能缺陷，也整理出界面和游戏机制上的改进点。",
      topics: ["Unity", "游戏 QA", "试玩测试", "健康", "Cursor"],
    },
    "18": {
      title: "Salesforce 实战：架构、QA、自定义字段，以及借助 Claude 的 AI 实践",
      aulas: "Salesforce · AI 辅助 QA",
      resumo:
        "CRM 实践入门，涵盖数据架构、字段验证和测试规划。这节课还记录了如何借助 Claude 搭建一个 CRM 和 Apex 示例。",
      topics: ["Salesforce", "QA", "Claude", "Apex", "功能测试"],
    },
    "19": {
      title: "项目网站与 FreeAvalia 360 升级 + AI 音乐制作与 QA",
      aulas: "项目实践 · 音乐制作",
      resumo:
        "介绍项目网站与 FreeAvalia 360 应用的更新，随后展示 Garapuvu SoundLab 学习路径：GarageBand 制作基础、负责任的 AI 和 QA 视角。",
      topics: ["GarageBand", "音乐制作", "AI", "QA", "FreeAvalia 360"],
    },
  },

  // Chave = slug do módulo (o mesmo de MODULES no componente).
  modulos: {
    "01": {
      rotulo: "模块 01",
      title: "软件测试基础",
      tag: "CTFL · ISTQB 基础级认证测试工程师（Certified Tester Foundation Level）",
      lessons: [
        "测试基础、风险与测试策略",
        "开发模型、敏捷、DevOps 与 CI/CD",
        "静态测试、评审与代码分析",
        "测试级别与测试类型",
        "黑盒、白盒及基于经验的测试技术",
        "设计测试：无障碍、可用性与 UX/UI",
        "测试管理、计划与估算",
        "工具、性能与计划扑克（Planning Poker）",
        "测试金字塔、度量与质量 KPI（结合 Scrum、Kanban 和 Dragon Dreaming 示例）",
      ],
    },
    "02": {
      rotulo: "模块 02",
      title: "软件测试实践",
      tag: "动手实践：从第一个测试用例到发布一个应用",
      lessons: [
        "功能测试与可追溯性",
        "探索性测试与基于会话的测试（session-based testing）",
        "E2E 自动化测试",
        "API 测试（Postman / Insomnia）",
        "布局测试与跨浏览器测试",
        "可用性测试与尼尔森启发式原则",
        "我的第一个应用：部署与版本管理",
        "GitHub、框架与最佳实践",
        "简历、LinkedIn 与作品集",
        "模拟考试与 CTFL 认证",
      ],
    },
    "03": {
      rotulo: "模块 03",
      title: "人工智能与 Cursor IDE",
      tag: "最前沿的模块：借助 AI 开发和测试",
      lessons: [
        "生成式 AI 入门（ChatGPT、Claude 等）",
        "Cursor IDE：面向未来的编辑器",
        "AI 辅助编程",
        "用 AI 做自动化测试",
        "用 AI 提升文档与质量",
        "实战项目：AI + 端到端测试",
      ],
    },
    "04": {
      rotulo: "模块 04",
      title: "数据科学与测试",
      tag: "数据、Python 与 pytest：测试不止于界面",
      lessons: [
        "数据科学与测试入门",
        "使用 Python 和 pytest 进行测试",
        "数据质量与数据验证",
        "自动化：单元测试、API 测试与界面测试",
        "数据科学结业挑战：客户流失（Churn）预测",
      ],
    },
    "05": {
      rotulo: "模块 05",
      title: "AI 音乐制作与 QA 视角",
      tag: "Garapuvu SoundLab · 已公布的 2027 年学习路径",
      lessons: [
        "试点项目：原创雷鬼（reggae）作曲与制作规划",
        "声音、听觉感知与 ADSR 包络",
        "音符、音阶、和弦与键盘识读",
        "节奏、拍子、小节、速度与律动（groove）",
        "编曲：乐器、曲式结构与人声的空间",
        "GarageBand 设置、录音与录音片段（take）整理",
        "混音、导出、批判性聆听与验收标准",
        "负责任地使用 AI，以及 Web 界面测试的概念验证（POC）",
      ],
    },
    "06": {
      rotulo: "模块 06",
      title: "Salesforce 与 QA",
      tag: "深入了解 Salesforce · 拟于 2027 年开设的学习路径",
      lessons: [
        "Salesforce 生态：CRM、产品、组织（org）、对象与记录",
        "Trailhead：学习路径（Trails）、徽章、认证、职业方向与练习环境",
        "管理：数据模型、数据质量、Flow 与权限",
        "开发：Apex、SOQL、LWC、集成与平台限制",
        "QA 策略：风险、可追溯性、安全与测试金字塔",
        "Apex 测试：隔离的测试数据、断言、大数据量与覆盖率",
        "REST API 测试：授权、契约、数据、错误处理与测试证据",
        "界面测试：用 Jest 测试 LWC，在 Lightning POC 中使用 Playwright",
        "回归测试、CI/CD、毕业项目（capstone）与作品集",
      ],
    },
    bonus: {
      rotulo: "附加模块",
      title: "行业实战",
      tag: "QA 日常工作中，企业真正看重的能力",
      lessons: [
        "SQL 与数据验证（计划于 2027 年开设）",
        "行业常用工具",
        "移动端测试",
        "缺陷的提交与记录",
        "软件安全",
        "Salesforce 工具入门",
        "逆向工程、安全与 macOS 权限",
      ],
    },
  },

  casesSecao: {
    eyebrow: "真实实践 · 案例与直播课",
    titulo: "把 QA 概念用到真实项目中",
    intro:
      "本部分是对课程大纲的补充，收录了直播课中提到的项目与实践。“已完成”状态仅表示该次课已经举行，并不代表项目的所有功能都已完成。课程的核心代码仓库见 {link}",
    repositorio: "GitHub 上的 Garapuvu 公益项目",
    destaque: "精选案例",
    projeto: "项目：",
    demo: "打开 FreeLancer360 演示",
    materiais: "测试资料",
  },

  // Chave = id do case (o mesmo de PRACTICE_CASES no componente). `resources`
  // traz só os rótulos, na mesma ordem dos links do componente.
  cases: {
    "abner-acessibilidade": {
      title: "与 Abner 一起做无障碍测试：带语音旁白和字幕的测试",
      project: "Playwright 无障碍测试套件",
      resources: ["Abner Matheus de Andrade 的 LinkedIn"],
      summary:
        "Abner 用键盘和屏幕阅读器做的人工评估，暴露出焦点和导航方面的障碍。在下一次课上，这些发现被转化为 Playwright/BDD 测试，并生成执行视频，配有模拟语音和讲解测试步骤的字幕。",
      topics: ["无障碍", "NVDA", "Playwright", "语音与字幕", "WCAG"],
    },
    "copa-2026": {
      title: "Copa 2026（2026 世界杯）：模拟与功能测试",
      project: "Copa 2026",
      resources: [],
      summary:
        "在开场环节，借助比分模拟器演示了输入与结果，以及如何调试无效值。",
      topics: ["功能测试", "无效输入", "调试"],
    },
    freelancer360: {
      title: "FreeLancer360：在真实应用中运用测试技术与探索",
      project: "项目仓库中的 FreeLancer360 目录",
      resources: ["测试计划示例", "可追溯性矩阵"],
      summary:
        "这个应用借助 AI 构建，用来测试功能流程，练习黑盒与白盒测试技术、手工探索、测试用例编写和可追溯性。",
      topics: ["黑盒测试", "白盒测试", "基于经验的测试", "探索性测试", "功能测试"],
    },
    "app-awaken": {
      title: "Awaken 应用：游戏化健身应用的移动端测试",
      project: "Awaken Mobile 测试计划（iOS 和 Android）",
      resources: [],
      summary:
        "在第 10 次课上，大家探索了一位同学开发的游戏化健身应用，并记录下发现的问题以便后续跟进。这份表格为六条移动端用户旅程整理了 111 个测试用例；它是一份覆盖计划，并不表示所有用例都已执行。",
      topics: ["探索性测试", "移动端", "健身游戏化", "iOS", "Android"],
    },
    "catch-request": {
      title: "Catch Request：安全与静态质量",
      project: "Garapuvu Catch Request",
      resources: [],
      summary:
        "分析请求，并用 ESLint、Sonar、Gitleaks 和 OWASP ZAP 检查项目，探讨代码质量与数据保护。",
      topics: ["ESLint", "Sonar", "Gitleaks", "OWASP ZAP"],
    },
    "portfolio-github": {
      title: "技术作品集与 GitHub 协作",
      project: "GitHub 作品集",
      resources: [],
      summary:
        "第 07 次课的笔记记录了关于框架、仓库协作和作品集搭建的讨论。在后续跟进中，两名学员用 GitHub 和 Vercel 发布了自己的作品集；上面的仓库是项目资料，而不是学员的个人作品集。",
      topics: ["GitHub", "Pull Request", "作品集"],
    },
    "garapuvu-kanban": {
      title: "Garapuvu Kanban：组织工作",
      project: "Garapuvu Kanban",
      resources: [],
      summary:
        "在讨论质量和敏捷组织时，Scrum 和 Kanban 被作为参考提及；这个仓库则把项目的教学看板落到了实处。",
      topics: ["Scrum（示例）", "Kanban（示例）", "工作流"],
    },
    "qa-guardioes": {
      title: "QA Guardiões 社区：网站与练习场",
      project: "QA Guardiões 落地页",
      resources: [],
      summary:
        "项目服务的第一个社区案例：用于练习手工测试和自动化测试的网站与练习场，包含 Playwright、Cypress、Selenium、无障碍等专题环节，以及证书。",
      topics: ["Playwright", "Cypress", "Selenium", "练习场", "证书"],
    },
    "help-us": {
      title: "HelpUs / Acessa Aí：无障碍 MVP",
      project: "HelpUS",
      resources: [],
      summary:
        "为活动现场的残障人士设计一款辅助应用原型，包含定位和求助流程；本次课借助 Playwright 探索了功能测试和无障碍测试。",
      topics: ["Flutter", "Playwright", "无障碍", "MVP"],
    },
    "ervas-do-brasil": {
      title: "Ervas do Brasil：健康主题教育游戏的 QA",
      project: "Ervas do Brasil 2D",
      resources: [],
      summary:
        "10 月 28 日的课程展示了 Beta 版本，试玩测试发现了一些功能缺陷。该仓库记录了这款以药用植物与健康为主题的 Unity 游戏的演进过程，包含 239 个单元测试、38 个界面测试以及 lint 检查。",
      topics: ["Unity", "健康游戏化", "试玩测试", "NUnit", "Lint"],
    },
    "ia-na-pratica": {
      title: "IA na Prática：AI 开发实验",
      project: "IA na Prática",
      resources: [],
      summary:
        "在 Salesforce 那次课上，我们借助 Claude 规划了一个演示用 CRM 及其测试。这个仓库是补充资料，收录了 AI 辅助开发应用的各种实验，并不是课上创建的那个 CRM。",
      topics: ["Claude", "AI 应用", "测试", "无障碍"],
    },
  },

  objetivos: {
    eyebrow: "项目目标",
    titulo: "Garapuvu 为何而生",
    itens: [
      ["人才培养", "培养正在从事或希望进入科技行业的人才。"],
      ["协同成长", "让从业者和导师共同参与辅导过程。"],
      ["对接行业", "拉近企业与项目的距离，建立一个高素质人才库。"],
      ["国家发展", "助力巴西的科技发展与可持续发展。"],
      ["薪火相传", "传播知识，培养新的导师和讲师。"],
      ["社会影响", "为来自任何背景、任何国家的人打开科技之门。"],
    ],
  },

  marcos: {
    eyebrow: "2026 年度回顾 · 2027 下一步",
    titulo: "这一年，一枝一叶",
    intro:
      "本清单综合了公开视频、项目资料、12 月 1 日 Meet 会议摘要以及项目协调方提供的信息。Meet 的人数统计反映的是覆盖面，而不是结业认证。",
    canal: "查看 Garapuvu 项目频道",
    status: {
      done: "已完成",
      inProgress: "跟进中",
      pending: "待完成",
      review: "待确认",
    },
    // Mesma ordem e mesmos tamanhos de MILESTONES no componente.
    periodos: [
      {
        period: "2026 年 6 月：启动",
        items: [
          { t: "2026 年首期班级开课" },
          { t: "每周通过 Google Meet 远程上课" },
          { t: "AI 内容融入学习路径" },
        ],
      },
      {
        period: "2026 年：已完成事项",
        items: [
          { t: "模块 1–4 搭建完成，配有学习资料和数据科学挑战" },
          { t: "Meet 直播课涵盖 QA、安全、API、性能、无障碍和 AI 等主题" },
          { t: "移动端测试仅以响应式验证的形式涉及" },
          { t: "首个服务社区的案例：QA Guardiões 网站，以及基于原型/练习场的 QA 实践" },
          { t: "实践项目：QA 社区、Flutter 应用、Acessa Aí 和 Ervas do Brasil 游戏" },
          { t: "游戏试玩测试的结果转化为待办事项（backlog）、缺陷修复和新一轮测试" },
          { t: "两名学员完善了 GitHub/LinkedIn，并用 Vercel 发布了作品集" },
          { t: "向圣卡塔琳娜州的两名学员捐赠了两台笔记本电脑" },
        ],
      },
      {
        period: "2026 年：覆盖面与待办事项",
        items: [
          { t: "超过 50 个邮箱接入过 Meet；这是覆盖面指标，并非结业人数" },
          { t: "目标结业 30 人：年底时再确认最终结业人数" },
          {
            t: "结业证书：目前尚无学员完成。完成挑战的学员将获得讲师颁发的证书",
            detail:
              "QA 挑战要求在一周内提交三个公开仓库：使用 Cypress 和 Robot Framework 对 SauceDemo 进行界面自动化测试；对 JSONPlaceholder API 进行 GET 和 POST 测试；在 GitHub Actions 上搭建 CI 流水线。此外还需提供 BDD 场景、手工执行的录屏和测试证据。",
            challengeLinkText: "阅读 QA 挑战的完整说明（PDF）",
            linkText: "Douglas Adriano Queiroz 的 LinkedIn",
          },
          {
            t: "Salesforce：2026 年 11 月 18 日的课程已完成，录像已发布到 YouTube",
            linkText: "观看第 18 次课的视频",
          },
          {
            t: "以 QA 视角介绍 GarageBand：介绍计划于 2027 年开设的 AI 音乐制作与 QA 学习路径；课程录像已发布",
            linkText: "观看 GarageBand 入门课程录像",
          },
          { t: "企业合作：确认哪些合作已正式达成" },
        ],
      },
      {
        period: "2027 年 7 月：目标",
        items: [
          { t: "培养 50 名结业学员" },
          { t: "导师计划" },
          { t: "线下结业典礼" },
        ],
      },
      {
        period: "2027 年：新学习路径与内容",
        items: [
          { t: "模块 5 · Garapuvu SoundLab：AI 音乐制作与 QA" },
          { t: "模块 6 · Salesforce、Trailhead，以及涵盖 API 测试和界面测试的 QA" },
          { t: "与班级学员一起确认各学习路径的时间安排、资料来源和范围" },
          { t: "SQL 内容计划于 2027 年推出" },
        ],
      },
    ],
    comunidade: {
      titulo: "项目案例：QA Guardiões 社区",
      p1: "Garapuvu 公益项目为 QA Guardiões 社区搭建了网站，这是项目服务的第一个社区案例。网站原型和练习场为 QA 实践和缺陷提交提供了支持。",
      p2: "练习场还提供专属证书：参与者需完成全部 12 项挑战，并为每项挑战提交视频，证明达到了预期结果。证明材料审核通过后，即可获得社区颁发的 PDF 证书，上面注明学时、验证码和课程内容。",
      site: "访问 QA Guardiões 社区网站",
      playground: "进入 QA 练习场",
    },
  },

  cta: {
    titulo: "想加入我们吗？",
    texto:
      "了解课程内容，报名参加下一期班级。只需一个邮箱和一台能上网的电脑。",
    botao: "了解详情并报名",
  },

  rodape: {
    creditos: "Garapuvu 公益项目 2026 · 讲师：Douglas Adriano Queiroz",
    lema: "为技术社区而生——从弗洛里亚诺波利斯走向世界。",
  },
};
