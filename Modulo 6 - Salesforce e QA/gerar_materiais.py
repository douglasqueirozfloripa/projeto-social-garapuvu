#!/usr/bin/env python3
"""Gera o e-book do Módulo 6 em PPTX e PDF usando o layout Garapuvu."""

from __future__ import annotations

import importlib.util
from pathlib import Path


ROOT = Path(__file__).resolve().parent
ENGINE_PATH = (
    ROOT.parent
    / "Modulo 5 - Produção Musical e QA com IA"
    / "gerar_materiais.py"
)
spec = importlib.util.spec_from_file_location("garapuvu_materials_engine", ENGINE_PATH)
if spec is None or spec.loader is None:
    raise RuntimeError(f"Não foi possível carregar o gerador compartilhado: {ENGINE_PATH}")
engine = importlib.util.module_from_spec(spec)
spec.loader.exec_module(engine)


def card(title: str, text: str) -> dict[str, str]:
    return {"title": title, "text": text}


BOOK = [
    {
        "kind": "cover",
        "eyebrow": "PROJETO SOCIAL GARAPUVU · NOVA TRILHA PROPOSTA PARA 2027",
        "title": "Salesforce por dentro",
        "lead": "Trailhead, QA, testes de API e interface",
        "note": "Um e-book de aprendizagem prática: do ecossistema Salesforce a uma estratégia de qualidade para aplicações em uma org de laboratório.",
    },
    {
        "section": "Boas-vindas",
        "title": "Um módulo para explorar o ecossistema",
        "lead": "A proposta conecta trilhas oficiais do Trailhead a uma jornada prática de QA criada pelo Garapuvu.",
        "cards": [
            card("Visão geral", "Conheça CRM, plataforma, dados, automação e os principais perfis profissionais."),
            card("Aprender no Trailhead", "Navegue por Trails, módulos, projetos, Playground, badges e certificações."),
            card("QA aplicado", "Planeje testes de regras, Apex, APIs e interface Lightning com evidências."),
            card("Laboratório seguro", "Pratique em uma org de desenvolvimento ou Playground, nunca em produção."),
        ],
    },
    {
        "section": "Boas-vindas",
        "title": "O que você vai conseguir fazer",
        "lead": "Ao final, a pessoa estudante deverá conseguir explicar o ecossistema e propor testes rastreáveis.",
        "cards": [
            card("Distinguir", "Separar Salesforce, Trailhead, Trailblazer profile e uma org de prática."),
            card("Mapear", "Relacionar papéis de carreira a temas e badges disponíveis no catálogo atual."),
            card("Testar", "Escrever cenários para regras de negócio, API REST e interface web."),
            card("Comunicar", "Registrar evidência, risco, resultado e pendência sem expor dados ou credenciais."),
        ],
    },
    {
        "section": "Roteiro do módulo",
        "title": "Nove aulas, do mapa à prática",
        "lead": "A sequência é uma proposta pedagógica Garapuvu; nomes e disponibilidade do catálogo podem mudar.",
        "cards": [
            card("Aulas 1–3", "Ecossistema Salesforce; Trailhead e carreiras; dados, objetos e administração."),
            card("Aulas 4–6", "Desenvolvimento e automação; estratégia de QA; testes Apex e qualidade de código."),
            card("Aulas 7–9", "Testes de API; testes de interface; regressão, capstone e portfólio."),
            card("Ritmo", "Cada aula combina explicação, atividade guiada e reflexão sobre evidências."),
        ],
    },
    {
        "section": "Aula 1 · Ecossistema",
        "title": "O que é Salesforce?",
        "lead": "Salesforce combina aplicações de negócio e uma plataforma configurável para dados, automação e integrações.",
        "cards": [
            card("CRM", "Ajuda organizações a registrar e acompanhar interações com clientes e processos relacionados."),
            card("Plataforma", "Permite configurar aplicações e estender comportamentos com ferramentas declarativas ou código."),
            card("Org", "Ambiente Salesforce de uma organização: configurações, usuários, dados e aplicações."),
            card("Cloud e produtos", "Sales, Service, Marketing, Commerce, Data e outras soluções têm escopos e recursos próprios."),
        ],
    },
    {
        "section": "Aula 1 · Ecossistema",
        "title": "Uma representação simples dos dados",
        "lead": "Use a analogia da planilha para começar, lembrando que uma org tem regras, relações e permissões.",
        "cards": [
            card("Objeto", "Estrutura que representa um tipo de informação, como Account ou Opportunity."),
            card("Registro", "Uma ocorrência individual guardada em um objeto."),
            card("Campo", "Uma propriedade do registro, como nome, etapa ou data."),
            card("Relacionamento", "Conecta registros. Em Opportunity, AccountId pode apontar para a conta relacionada."),
        ],
    },
    {
        "section": "Aula 1 · Ecossistema",
        "title": "Do processo de negócio aos objetos",
        "lead": "Exemplo didático: acompanhar uma possível venda sem tratar o modelo como igual em todas as orgs.",
        "cards": [
            card("Lead", "Pessoa ou empresa potencial antes de qualificação, conforme o processo configurado."),
            card("Account e Contact", "Account representa uma organização ou conta; Contact representa uma pessoa associada."),
            card("Opportunity", "Representa uma possibilidade de venda com etapa, valor e previsão."),
            card("Case", "Registra uma solicitação ou problema de atendimento ao cliente."),
        ],
    },
    {
        "section": "Aula 2 · Trailhead e carreiras",
        "title": "Trailhead é a plataforma de aprendizagem",
        "lead": "Trailhead reúne conteúdo guiado, prática e descoberta de habilidades do ecossistema Salesforce.",
        "cards": [
            card("Trail", "Sequência de conteúdo que organiza uma jornada de aprendizagem sobre um tema."),
            card("Módulo e unidade", "Conteúdo dividido em unidades, com verificações de conhecimento e, às vezes, prática."),
            card("Projeto e Superbadge", "Atividades práticas; Superbadges propõem desafios mais abertos e aplicados."),
            card("Trailblazer profile", "Perfil de aprendizagem que reúne badges, habilidades e outras conquistas."),
        ],
    },
    {
        "section": "Aula 2 · Trailhead e carreiras",
        "title": "Trail, Trailmix, badge e certificação",
        "lead": "Os nomes parecem semelhantes, mas descrevem experiências diferentes.",
        "cards": [
            card("Trail", "Caminho publicado pelo Trailhead com conteúdo relacionado."),
            card("Trailmix", "Coleção personalizada de recursos, que pode combinar conteúdos diferentes."),
            card("Badge", "Reconhecimento por concluir conteúdo ou prática; não equivale a uma certificação profissional."),
            card("Certificação", "Credencial obtida por exame oficial com regras próprias, distinta do rank gratuito do Trailhead."),
        ],
    },
    {
        "section": "Aula 2 · Trailhead e carreiras",
        "title": "Principais frentes de carreira",
        "lead": "Este mapa destaca famílias de atuação; não é uma lista completa do catálogo de Trails, que é amplo e dinâmico.",
        "cards": [
            card("Administração", "Configuração, dados, usuários, automação declarativa, relatórios e adoção."),
            card("Desenvolvimento", "Apex, Lightning Web Components, ferramentas de desenvolvimento e integrações."),
            card("Consultoria", "Descoberta de necessidades, desenho de solução, implantação e adoção por produto ou setor."),
            card("Arquitetura", "Decisões de plataforma, integração, dados, segurança, escala e governança."),
        ],
    },
    {
        "section": "Aula 2 · Trailhead e carreiras",
        "title": "Outros domínios de produto e negócio",
        "lead": "A escolha depende dos processos que a pessoa quer apoiar e das habilidades que quer desenvolver.",
        "cards": [
            card("Sales e Service", "Processos de venda, atendimento, relacionamento e operação de equipes."),
            card("Marketing e Commerce", "Jornadas de marketing, campanhas, comércio digital e experiência do cliente."),
            card("Dados e analytics", "Qualidade, integração, análise e ativação de dados conforme os produtos contratados."),
            card("IA e integração", "Agentforce, automação e APIs; requisitos, licenças e recursos variam por produto."),
        ],
    },
    {
        "section": "Aula 2 · Trailhead e carreiras",
        "title": "Como escolher uma trilha de aprendizagem",
        "lead": "Comece pelo objetivo, valide pré-requisitos e confira a versão atual do Trailhead antes de planejar a turma.",
        "cards": [
            card("1 · Objetivo", "Escolha uma função ou habilidade-alvo: admin, desenvolvimento, APIs, dados ou QA."),
            card("2 · Busca", "Use o catálogo oficial e confira nível, idioma, duração estimada e pré-requisitos."),
            card("3 · Prática", "Abra uma org de laboratório quando o conteúdo pedir configuração ou desafio hands-on."),
            card("4 · Revisão", "Registre o que aprendeu e atualize a seleção quando o catálogo ou o produto mudar."),
        ],
    },
    {
        "section": "Aula 2 · Trailhead e carreiras",
        "title": "Playground, sandbox e produção",
        "lead": "O ambiente escolhido determina o risco: use uma org isolada, dados fictícios e permissões mínimas.",
        "cards": [
            card("Trailhead Playground", "Org de prática vinculada ao Trailhead, indicada para desafios e exercícios compatíveis."),
            card("Developer Edition", "Org de desenvolvimento gratuita, sujeita aos limites e termos vigentes da Salesforce."),
            card("Sandbox", "Ambiente de desenvolvimento/teste associado a uma org Salesforce, conforme edição e configuração."),
            card("Produção", "Ambiente operacional real. Não é alvo de exercício ou automação sem autorização formal."),
        ],
    },
    {
        "section": "Aula 3 · Administração e dados",
        "title": "A trilha de administração",
        "lead": "Administração combina entendimento do processo com configuração, segurança e qualidade dos dados.",
        "cards": [
            card("Modelagem", "Objetos padrão e personalizados, campos, relacionamentos e integridade."),
            card("Configuração", "Layouts, validações, listas de valores e experiência do usuário."),
            card("Automação", "Flow Builder e regras declarativas, com cenários de sucesso, falha e regressão."),
            card("Operação", "Importação, relatórios, permissões e comunicação de mudanças."),
        ],
    },
    {
        "section": "Aula 3 · Administração e dados",
        "title": "Qualidade do modelo e dos registros",
        "lead": "Teste a regra e também os dados que a regra usa e produz.",
        "cards": [
            card("Obrigatoriedade", "Campo necessário no contexto correto, sem bloquear fluxos válidos."),
            card("Domínio", "Tipo, formato, faixa, valores permitidos e tratamento de espaços ou nulos."),
            card("Relações", "Lookup ou master-detail conforme o desenho; confirme integridade e comportamento de exclusão."),
            card("Dados de teste", "Registros sintéticos, mínimos e isolados; não copie dados pessoais reais para a aula."),
        ],
    },
    {
        "section": "Aula 3 · Administração e dados",
        "title": "Flow e regras: teste o comportamento",
        "lead": "Automação declarativa também é software e pode introduzir defeitos ou regressões.",
        "cards": [
            card("Caminho feliz", "O registro válido percorre a automação e chega ao estado esperado."),
            card("Limites e exceções", "Teste campos ausentes, valores de fronteira, duplicidade e estados não permitidos."),
            card("Reexecução", "Considere atualizações repetidas, recursão e efeitos colaterais em processos relacionados."),
            card("Evidência", "Guarde configuração relevante, entrada, resultado e mensagem apresentada."),
        ],
    },
    {
        "section": "Aula 4 · Desenvolvimento",
        "title": "A trilha de desenvolvimento",
        "lead": "Desenvolvimento estende a plataforma com código, componentes e integrações sob regras do ambiente.",
        "cards": [
            card("Apex", "Linguagem do lado servidor para lógica e operações na plataforma."),
            card("SOQL", "Linguagem de consulta para recuperar registros Salesforce de forma estruturada."),
            card("LWC", "Lightning Web Components: componentes de interface baseados em padrões web."),
            card("Ferramentas", "Salesforce CLI, controle de versão e ferramentas de desenvolvimento configuradas para o projeto."),
        ],
    },
    {
        "section": "Aula 4 · Desenvolvimento",
        "title": "Consultoria e arquitetura",
        "lead": "Papéis diferentes colaboram: a solução deve atender o processo e ser sustentável na plataforma.",
        "cards": [
            card("Consultor", "Traduz necessidades de negócio em configuração, implantação e adoção de uma solução."),
            card("Arquiteto", "Avalia limites, integração, segurança, dados, manutenção e impactos entre sistemas."),
            card("QA", "Questiona riscos, define evidências e acompanha a qualidade ao longo da mudança."),
            card("Equipe", "Admin, dev, consultoria e QA trabalham juntos; responsabilidades variam por organização."),
        ],
    },
    {
        "section": "Aula 4 · Desenvolvimento",
        "title": "Limites e processamento em lote",
        "lead": "Governor limits protegem recursos compartilhados; o desenho precisa considerar volume e escala.",
        "cards": [
            card("Bulkificação", "Projete e teste lógica para listas de registros, não apenas uma ocorrência."),
            card("Consultas", "Evite consulta SOQL dentro de loops; avalie volume e caminho de execução."),
            card("Limites", "Os limites dependem do tipo de transação, recurso e contexto; consulte a documentação atual."),
            card("Teste", "Inclua testes em lote e assertivas sobre o resultado, não somente a execução sem erro."),
        ],
    },
    {
        "section": "Aula 5 · Estratégia de QA",
        "title": "QA não é uma única trilha oficial",
        "lead": "O módulo cria uma sequência Garapuvu de QA a partir de conteúdos Salesforce e fundamentos de teste.",
        "cards": [
            card("Catálogo oficial", "O Trailhead organiza conteúdos por produtos, habilidades e Trails; a oferta muda ao longo do tempo."),
            card("Sinais de QA", "O badge Apex Testing lista Quality Assurance and Testing entre as habilidades desenvolvidas."),
            card("Jornada Garapuvu", "Combinamos administração, desenvolvimento, API, interface, segurança e regressão."),
            card("Revisão", "Antes de cada turma, confirme conteúdo, idioma e disponibilidade no Trailhead."),
        ],
    },
    {
        "section": "Aula 5 · Estratégia de QA",
        "title": "Comece por risco e critério de aceite",
        "lead": "Uma lista de ferramentas não substitui a pergunta: qual comportamento precisa funcionar e para quem?",
        "cards": [
            card("Risco", "Priorize impacto no cliente, dados, permissões, processos críticos e frequência de uso."),
            card("Requisito", "Converta regra de negócio em resultado observável e mensurável."),
            card("Teste", "Defina pré-condições, dados, ação, resultado esperado e evidência."),
            card("Rastreabilidade", "Relacione requisito, cenário, execução, defeito e decisão de liberação."),
        ],
    },
    {
        "section": "Aula 5 · Estratégia de QA",
        "title": "Uma pirâmide possível para Salesforce",
        "lead": "A proporção depende do sistema; prefira feedback rápido em muitas camadas e poucos fluxos E2E críticos.",
        "cards": [
            card("Unidade", "Testes Apex e Jest para lógica/componente; rápidos e focados."),
            card("API e integração", "Verificam contrato, autorização, dados e colaboração entre componentes."),
            card("Interface", "Validam poucos fluxos prioritários na experiência Lightning ou aplicação própria."),
            card("Exploratório", "Complementa a automação com perguntas sobre uso, contexto e combinações não previstas."),
        ],
    },
    {
        "section": "Aula 5 · Estratégia de QA",
        "title": "Permissões são comportamento testável",
        "lead": "Acesso efetivo depende do usuário, do objeto, do registro e das regras de compartilhamento.",
        "cards": [
            card("Autenticação", "Quem está usando a aplicação e como a identidade foi estabelecida?"),
            card("Autorização", "O perfil ou permission set pode executar esta ação sobre este dado?"),
            card("Compartilhamento", "O registro é visível conforme proprietário, regras, hierarquia e configuração?"),
            card("Negativo", "Confirme que usuários sem permissão não leem nem alteram dados indevidos."),
        ],
    },
    {
        "section": "Aula 6 · Testes Apex",
        "title": "Testes de unidade Apex",
        "lead": "Testes Apex exercitam código e verificam resultados dentro da plataforma.",
        "cards": [
            card("@isTest", "Marca classes ou métodos de teste, executados em contexto de teste Salesforce."),
            card("Dados isolados", "Crie dados necessários no próprio teste e evite depender de registros da org."),
            card("Assertivas", "Confirme estado final, valores, erros esperados e efeitos relevantes."),
            card("Bulk", "Teste entradas únicas e conjuntos representativos, incluindo limites de volume aplicáveis."),
        ],
    },
    {
        "section": "Aula 6 · Testes Apex",
        "title": "Cobertura não é sinônimo de qualidade",
        "lead": "A cobertura mínima exigida para implantação não prova que os comportamentos importantes foram verificados.",
        "cards": [
            card("Cobertura", "Indica linhas de código executadas pelos testes; não mede a força das assertivas."),
            card("Qualidade", "Depende de cenários relevantes, dados, assertivas, isolamento e risco coberto."),
            card("Defeito", "Um teste que falha quando a regra quebra traz evidência mais útil que uma linha apenas executada."),
            card("Regra atual", "Consulte o guia vigente e o contexto de implantação; não trate percentuais como meta universal de produto."),
        ],
    },
    {
        "section": "Aula 6 · Testes Apex",
        "title": "Apex, integração e release",
        "lead": "Automatize a execução e examine tanto resultado quanto sinais de falha.",
        "cards": [
            card("Execução", "Use a Salesforce CLI e o fluxo definido pela equipe para rodar testes na org apropriada."),
            card("Evidência", "Guarde resumo, falhas, cobertura contextual e versão do código."),
            card("Isolamento", "Não misture testes de laboratório com dados de produção ou credenciais pessoais."),
            card("Decisão", "Uma execução verde não elimina análise de risco, revisão nem validação de outros níveis."),
        ],
    },
    {
        "section": "Aula 7 · Testes de API",
        "title": "O que a REST API permite testar",
        "lead": "A REST API oferece acesso programático a recursos de dados da plataforma conforme edição e permissões.",
        "cards": [
            card("Recursos", "Registros, coleções, consultas e informações expostas por URIs da API."),
            card("Contrato", "Método, rota, parâmetros, cabeçalhos, autenticação e formato da resposta."),
            card("Operações", "GET, POST, PATCH e DELETE têm riscos e efeitos distintos."),
            card("Pré-requisitos", "Org compatível, API habilitada e usuário com permissões apropriadas."),
        ],
    },
    {
        "section": "Aula 7 · Testes de API",
        "title": "Autenticação sem vazar credenciais",
        "lead": "Use identidade e autorização de laboratório, com segredo fora do código, dos relatórios e dos prints.",
        "cards": [
            card("OAuth", "A autorização usa um fluxo OAuth compatível com a aplicação e a configuração atual da org."),
            card("Segredos", "Tokens e chaves devem vir de mecanismo seguro de execução, nunca de commit ou exemplo público."),
            card("Privilégio mínimo", "Use usuário de teste com o mínimo de acesso necessário."),
            card("Limpeza", "Revogue ou descarte credenciais de laboratório segundo a política da equipe."),
        ],
    },
    {
        "section": "Aula 7 · Testes de API",
        "title": "Casos essenciais para uma API",
        "lead": "Teste valor e significado da resposta, não apenas o status HTTP.",
        "cards": [
            card("Sucesso", "Registro existente, consulta válida e atualização autorizada produzem dados esperados."),
            card("Validação", "Campo ausente, tipo inválido, valor de fronteira e referência inexistente são tratados."),
            card("Acesso", "Token ausente ou usuário sem permissão resulta em acesso negado, sem exposição de dados."),
            card("Consistência", "Verifique efeitos persistidos, paginação, duplicidade, limites e recuperação após erro."),
        ],
    },
    {
        "section": "Aula 7 · Testes de API",
        "title": "Exemplo de recursos REST",
        "lead": "A rota e a versão são ilustrativas; use a versão suportada pela org e a documentação atual.",
        "prompt": """GET /services/data/vXX.X/sobjects/Account/{recordId}
GET /services/data/vXX.X/query?q=SELECT+Id,Name+FROM+Account

Verifique:
• status e tipo de conteúdo;
• campos e valores esperados;
• acesso do usuário de teste;
• tratamento de ID inexistente;
• token obtido fora do repositório;
• ausência de dados pessoais reais no relatório.""",
    },
    {
        "section": "Aula 7 · Testes de API",
        "title": "Organize a coleção de testes",
        "lead": "Postman, scripts ou outra ferramenta podem executar a mesma estratégia se a equipe controlar ambiente e dados.",
        "cards": [
            card("Ambiente", "Base URL da org de laboratório, versão de API e configuração identificada."),
            card("Dados", "Prefixo ou identificador único para criar, consultar e limpar registros de teste."),
            card("Asserções", "Status, schema relevante, conteúdo, relações e efeitos persistidos."),
            card("Relatório", "Resultado, request redigida, timestamp e evidência sem Authorization ou PII."),
        ],
    },
    {
        "section": "Aula 8 · Testes de interface",
        "title": "O alvo é a aplicação Salesforce, não o Trailhead",
        "lead": "Trailhead é o ambiente de aprendizagem; o exercício de interface usa uma aplicação em org de laboratório.",
        "cards": [
            card("Trailhead", "Site de conteúdo, badges e desafios; não é o CRM da turma."),
            card("Playground", "Org de prática que pode hospedar objetos e telas usados no exercício."),
            card("Lightning UI", "Interface do CRM que a equipe configura e testa com autorização."),
            card("Escopo", "Uma POC cobre somente fluxos selecionados; não certifica o produto inteiro."),
        ],
    },
    {
        "section": "Aula 8 · Testes de interface",
        "title": "Jest e Playwright cumprem papéis diferentes",
        "lead": "Escolha a ferramenta pela camada e pelo risco, não por preferência isolada.",
        "cards": [
            card("Jest para LWC", "Testa componente em isolamento, DOM, eventos e interações básicas sem abrir um navegador nem conectar à org."),
            card("Playwright E2E", "Automatiza fluxos reais em navegadores para uma aplicação web e pode rodar em CI."),
            card("Lightning UI", "A automação E2E deve ser pequena, estável e adaptada à org, idioma e acessibilidade."),
            card("Complemento", "Jest não substitui integração; E2E não substitui testes unitários de componente."),
        ],
    },
    {
        "section": "Aula 8 · Testes de interface",
        "title": "Planeje fluxos de UI com intenção",
        "lead": "Comece por ações frequentes ou de maior risco e construa verificações centradas na pessoa usuária.",
        "cards": [
            card("Criar", "Abrir formulário, preencher dados válidos e confirmar registro criado."),
            card("Validar", "Enviar formulário incompleto e confirmar mensagem associada ao campo."),
            card("Permissão", "Tentar ação sem autorização e confirmar o estado seguro da interface."),
            card("Navegação", "Verificar nomes acessíveis, teclado, foco, confirmação e retorno à lista."),
        ],
    },
    {
        "section": "Aula 8 · Testes de interface",
        "title": "Exemplo didático com Playwright",
        "lead": "Código ilustrativo: labels, idioma, rota e ambiente precisam ser ajustados e validados para a org da turma.",
        "prompt": """test('valida o campo obrigatório da conta', async ({ page }) => {
  await page.goto(`${process.env.SF_BASE_URL}/lightning/o/Account/list`);
  await page.getByRole('button', { name: /New/i }).click();
  await page.getByRole('button', { name: /Save/i }).click();
  await expect(page.getByText(/required|obrigatório/i)).toBeVisible();
});

Pré-condição: sessão de teste fornecida por fixture segura.
Não inclua token, senha ou arquivo de sessão no código ou no relatório.""",
    },
    {
        "section": "Aula 8 · Testes de interface",
        "title": "Qualidade da interface além do clique",
        "lead": "A interface também comunica estado, erro e possibilidade de uso por diferentes pessoas.",
        "cards": [
            card("Acessibilidade", "Nomes acessíveis, ordem de foco, teclado e mensagens compreensíveis."),
            card("Responsividade", "Confira o fluxo em larguras e zoom relevantes para o público."),
            card("Estabilidade", "Prefira roles e nomes acessíveis; evite depender de classes geradas ou esperas fixas."),
            card("Evidência", "Capture estado útil e redija conteúdo sensível antes de compartilhar relatório."),
        ],
    },
    {
        "section": "Aula 9 · Regressão e capstone",
        "title": "Integre as camadas em uma regressão",
        "lead": "Uma alteração em regra, Flow ou componente pode afetar dados, API e experiência de tela.",
        "cards": [
            card("Unitário", "Rápido para lógica Apex e comportamento isolado de LWC."),
            card("API", "Verifica contrato, regras, autorização e efeitos de dados."),
            card("Interface", "Confirma os fluxos de negócio prioritários de ponta a ponta."),
            card("Exploratório", "Investiga comportamento inesperado e riscos ainda não cobertos por scripts."),
        ],
    },
    {
        "section": "Aula 9 · Regressão e capstone",
        "title": "Capstone · uma Opportunity com regra clara",
        "lead": "Exercício de laboratório inspirado na Aula B6; todos os dados e organizações devem ser fictícios e autorizados.",
        "cards": [
            card("Regra", "Uma Opportunity Closed Won exige Account, Amount positivo e CloseDate."),
            card("Admin", "Configure validação ou Flow com mensagens e critérios verificáveis."),
            card("API e UI", "Teste sucesso, falha, permissões, persistência e mensagem ao usuário."),
            card("Entrega", "Rastreie requisito → casos → evidências → defeitos → decisão de qualidade."),
        ],
    },
    {
        "section": "Aula 9 · Regressão e capstone",
        "title": "Definição de pronto do laboratório",
        "lead": "A turma apresenta evidência, limitações e próximos passos — não apenas uma execução verde.",
        "cards": [
            card("Critérios", "Casos críticos passam e negativos demonstram bloqueio correto."),
            card("Segurança", "Org isolada, dados fictícios, menor privilégio e segredos fora do repositório."),
            card("Reprodutibilidade", "Passos, ambiente, versões e dados de teste podem ser refeitos."),
            card("Transparência", "Relate cenários não cobertos, limitações da POC e risco residual."),
        ],
    },
    {
        "section": "Trilha de aulas",
        "title": "Plano proposto · aulas 1 a 3",
        "lead": "Primeiro, entenda a plataforma e encontre uma direção de aprendizagem.",
        "cards": [
            card("Aula 1", "CRM Salesforce: produtos, orgs, registros e conceitos."),
            card("Aula 2", "Trailhead: Trails, badges, carreiras e ambientes de prática."),
            card("Aula 3", "Administração: modelo de dados, qualidade, Flow e permissões."),
            card("Atividade", "Escolher uma trilha inicial e desenhar um fluxo simples de Account/Opportunity."),
        ],
    },
    {
        "section": "Trilha de aulas",
        "title": "Plano proposto · aulas 4 a 6",
        "lead": "Depois, conecte a solução com ferramentas e técnicas de teste.",
        "cards": [
            card("Aula 4", "Desenvolvimento, consulta SOQL, integrações e limites da plataforma."),
            card("Aula 5", "Estratégia de QA, riscos, segurança, dados e pirâmide de testes."),
            card("Aula 6", "Apex testing, dados isolados, assertivas, lote e cobertura."),
            card("Atividade", "Construir matriz de teste de uma regra e revisar um teste Apex didático."),
        ],
    },
    {
        "section": "Trilha de aulas",
        "title": "Plano proposto · aulas 7 a 9",
        "lead": "Por fim, valide integrações, interface e a entrega como um todo.",
        "cards": [
            card("Aula 7", "REST API: autenticação, contrato, dados, erros e evidências."),
            card("Aula 8", "Jest para LWC e Playwright para uma POC de interface Lightning."),
            card("Aula 9", "Regressão, CI/CD, capstone, portfólio e retrospectiva."),
            card("Atividade", "Apresentar uma decisão de QA sustentada por risco e evidência."),
        ],
    },
    {
        "section": "Glossário",
        "title": "Termos essenciais · A–M",
        "lead": "Definições curtas para iniciar a conversa; confirme detalhes na documentação atual.",
        "cards": [
            card("Apex / API", "Apex: linguagem do Salesforce. API: contrato programático para acessar recursos."),
            card("Account / Case", "Account: conta/organização. Case: registro de solicitação de atendimento."),
            card("Flow / LWC", "Flow: automação declarativa. LWC: Lightning Web Component."),
            card("Objeto / Org", "Objeto: tipo de registro. Org: ambiente Salesforce com dados e configurações."),
        ],
    },
    {
        "section": "Glossário",
        "title": "Termos essenciais · P–T",
        "lead": "Use estes termos para navegar entre aprendizado, integração e testes.",
        "cards": [
            card("Playground", "Org de prática associada a exercícios do Trailhead."),
            card("SOQL", "Linguagem de consulta para dados de objetos Salesforce."),
            card("Trail / Trailmix", "Trail: percurso publicado. Trailmix: coleção personalizada de conteúdos."),
            card("Opportunity / Trailblazer", "Opportunity: oportunidade de venda. Trailblazer: membro do ecossistema Salesforce."),
        ],
    },
    {
        "section": "Revisão editorial",
        "title": "Ponto de atenção para Maria",
        "lead": "Revisão solicitada antes da publicação final; este material ainda não está validado editorialmente.",
        "cards": [
            card("Fontes", "Conferir se links, nomes, versões, datas, métricas e disponibilidade seguem atuais para 2027."),
            card("Fontes em português", "Checar se traduções e termos em inglês estão claros e consistentes com o Trailhead."),
            card("Conteúdo técnico", "Revisar distinções entre Trailhead, Playground, Salesforce org, Jest, Apex e Playwright."),
            card("Tipografia", "Verificar fontes Georgia/Arial, acentuação e quebras no PPTX e PDF em diferentes visualizadores."),
        ],
    },
    {
        "section": "Referências oficiais",
        "title": "Trailhead · catálogo e caminhos",
        "lead": "Fontes consultadas para construir o mapa de aprendizagem; revalidar catálogo e idioma antes de cada turma.",
        "cards": [
            card("Catálogo Trailhead", "https://trailhead.salesforce.com/content/learn/trails"),
            card("Admin Beginner", "https://trailhead.salesforce.com/content/learn/trails/force_com_admin_beginner"),
            card("Developer Beginner", "https://trailhead.salesforce.com/content/learn/trails/force_com_dev_beginner"),
            card("Data Modeling", "https://trailhead.salesforce.com/content/learn/modules/data_modeling"),
        ],
    },
    {
        "section": "Referências oficiais",
        "title": "Trailhead · API, automação e QA",
        "lead": "Os badges e Trails mudam; valide títulos e conteúdo diretamente na fonte.",
        "cards": [
            card("360 Platform API Basics", "https://trailhead.salesforce.com/content/learn/modules/api_basics"),
            card("Apex Testing", "https://trailhead.salesforce.com/content/learn/modules/apex_testing"),
            card("Flow Builder Basics", "https://trailhead.salesforce.com/content/learn/modules/flow-basics"),
            card("REST API Guide", "https://developer.salesforce.com/docs/platform/api-rest/guide/intro-rest.html"),
        ],
    },
    {
        "section": "Referências oficiais",
        "title": "Documentação de testes",
        "lead": "A documentação técnica prevalece sobre exemplos resumidos deste material.",
        "cards": [
            card("Test Lightning Web Components", "https://developer.salesforce.com/docs/platform/lwc/guide/testing.html"),
            card("Playwright · documentação", "https://playwright.dev/docs/intro"),
            card("Consulta", "Fontes oficiais consultadas em dezembro de 2026. Revalidar nomes, versões e links antes do lançamento de 2027."),
            card("Uso", "Material educacional Garapuvu; não representa certificação nem substitui políticas da organização."),
        ],
    },
    {
        "kind": "closing",
        "eyebrow": "MÓDULO 6 · PROPOSTA PARA 2027",
        "title": "Qualidade se prova com evidências",
        "lead": "Aprenda, configure, teste e explique o que ainda precisa ser validado.",
        "note": "Salesforce por dentro · Trailhead, QA, API e interface · Projeto Social Garapuvu",
    },
]


def main() -> None:
    ROOT.mkdir(parents=True, exist_ok=True)
    stem = "Ebook_Modulo6_Salesforce_Trailhead_QA"
    label = "Salesforce por dentro"
    pages = BOOK
    pptx = ROOT / f"{stem}.pptx"
    pdf = ROOT / f"{stem}.pdf"
    engine.pptx_package(pages, pptx, label, module_label="Módulo 6")
    engine.create_pdf(pages, label, pdf, module_label="Módulo 6")
    print(f"{pptx.name}: {len(pages)} slides")
    print(f"{pdf.name}: exportado")


if __name__ == "__main__":
    main()
