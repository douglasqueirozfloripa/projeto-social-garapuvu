# Módulo 6 — Salesforce e QA

**Título do e-book:** Salesforce por dentro — Trailhead, QA, testes de API e interface

**Lançamento proposto:** 2027
**Formato:** um e-book editável em PowerPoint e a versão de leitura em PDF.

O módulo introduz o ecossistema Salesforce e as principais famílias de aprendizagem e carreira disponíveis no Trailhead. Em seguida, apresenta uma trilha Garapuvu de QA, com práticas de qualidade de dados, regras e automações, testes Apex, API REST e interface Lightning.

## Materiais

- `Ebook_Modulo6_Salesforce_Trailhead_QA.pptx` — e-book editável para uso em aula.
- `Ebook_Modulo6_Salesforce_Trailhead_QA.pdf` — versão para leitura e compartilhamento.

Ambos são gerados a partir da mesma fonte de conteúdo para manter paridade entre slides e páginas do PDF.

## Plano de aulas proposto

1. Ecossistema Salesforce: CRM, produtos, orgs, objetos e registros.
2. Trailhead: Trails, Trailmixes, badges, certificações, carreiras e ambientes de prática.
3. Administração: modelo de dados, qualidade, Flow e permissões.
4. Desenvolvimento: Apex, SOQL, LWC, integrações e limites da plataforma.
5. Estratégia de QA: risco, rastreabilidade, segurança e pirâmide de testes.
6. Testes Apex: dados isolados, assertivas, volume e cobertura.
7. Testes de API: REST, autorização, dados, erros e evidências.
8. Testes de interface: Jest para LWC e Playwright para uma POC de aplicação Lightning.
9. Regressão, CI/CD, capstone, portfólio e retrospectiva.

O mapa de carreiras destaca as principais famílias de atuação; não afirma cobrir todo o catálogo Salesforce, que é amplo e muda com o tempo. O Trailhead é a plataforma de aprendizagem. As práticas de interface e API usam uma org de laboratório (como um Playground compatível), não o próprio Trailhead como aplicação sob teste.

## Segurança e limites da prática

- Usar apenas orgs de laboratório e dados sintéticos, nunca produção.
- Aplicar autorização formal, menor privilégio e limpeza dos dados de teste.
- Manter tokens, senhas, arquivos de sessão e dados pessoais fora do código, de commits e de relatórios.
- Tratar os exemplos de API e Playwright como ilustrações que precisam de ajustes para a versão, idioma e configuração da org da turma.
- O percentual de cobertura exigido para implantação não é, sozinho, medida de qualidade do teste.

## Revisão solicitada à Maria

Antes da publicação final, conferir especialmente fontes, links, nomes e disponibilidade de Trails/badges, atualidade para 2027 e consistência dos termos técnicos. Revisar também tipografia (Georgia/Arial), acentuação, quebras e legibilidade do PPTX/PDF em diferentes visualizadores.

## Fontes oficiais consultadas

- [Trailhead — catálogo de Trails](https://trailhead.salesforce.com/content/learn/trails)
- [Admin Beginner](https://trailhead.salesforce.com/content/learn/trails/force_com_admin_beginner)
- [Developer Beginner](https://trailhead.salesforce.com/content/learn/trails/force_com_dev_beginner)
- [360 Platform API Basics](https://trailhead.salesforce.com/content/learn/modules/api_basics)
- [Apex Testing](https://trailhead.salesforce.com/content/learn/modules/apex_testing)
- [Salesforce REST API Guide](https://developer.salesforce.com/docs/platform/api-rest/guide/intro-rest.html)
- [Test Lightning Web Components](https://developer.salesforce.com/docs/platform/lwc/guide/testing.html)
- [Playwright documentation](https://playwright.dev/docs/intro)

As fontes foram consultadas em dezembro de 2026; revalidar nomes, links, recursos e idioma antes da turma de 2027.

## Gerar os arquivos

Em macOS com Python 3 e Swift:

```bash
python3 "Modulo 6 - Salesforce e QA/gerar_materiais.py"
```

O gerador reutiliza o mecanismo de exportação visual compartilhado com o Módulo 5.
