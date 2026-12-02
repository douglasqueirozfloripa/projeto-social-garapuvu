# Módulo 5 — Produção Musical com IA e Visão de QA

**Nome sugerido para a trilha:** Garapuvu SoundLab — Produção Musical com IA e Visão de QA

**Lançamento planejado:** 2027
**Software do piloto:** GarageBand para Mac

Este módulo em preparação apresenta uma trilha introdutória de música, produção e qualidade de software. O projeto-piloto propõe uma demo original de reggae, com instrumentos, voz principal, segunda voz e backing vocals.

## Materiais

- `Ebook_Modulo5_Garapuvu_SoundLab.pptx` — e-book editável em PowerPoint.
- `Ebook_Modulo5_Garapuvu_SoundLab.pdf` — versão para leitura e compartilhamento.
- `Caderno_de_Prompts_Modulo5_Garapuvu_SoundLab.pptx` — prompts separados, editáveis.
- `Caderno_de_Prompts_Modulo5_Garapuvu_SoundLab.pdf` — versão de leitura dos prompts.
- `Apostila_Completa_GarageBand_Modulo5_Garapuvu_SoundLab.pdf` — apostila completa (A4, 44 páginas) de aprofundamento: fundamentos de áudio e de música aplicados ao reggae, tour passo a passo pelo GarageBand para Mac, construção guiada da demo-piloto, gravação de vozes, mixagem e masterização (incluindo LUFS e true peak), pacote de QA da entrega (requisitos, plano e casos de teste, relatório de defeitos, regressão, rastreabilidade e checklist de release), IA com responsabilidade, exercícios com resultado esperado, atalhos, glossário inglês ↔ português, solução de problemas e referências. Menus e atalhos conferidos no manual oficial da Apple (GarageBand 10.4.14) e no GarageBand 10.4.15 em dezembro de 2026.

Os materiais seguem a identidade visual do Projeto Social Garapuvu e foram preparados como anúncio da trilha, não como calendário ou ementa definitiva. Datas, duração, versões de ferramentas e critérios finais serão validados com a turma.

## Escopo didático

O e-book explica som, notas, escalas, acordes, ritmo, andamento, arranjo, vozes, GarageBand, mixagem, masterização e qualidade. As páginas 8–10 trazem teclados anotados para escalas e acordes; um guia cromático duplicável com sustenidos e bemóis aparece antes do glossário. O conceito lembrado como “quatro pilares” é apresentado corretamente como o envelope ADSR (Attack, Decay, Sustain, Release), não como quatro pilares universais da música.

O caderno de prompts inclui um fluxo para começar a música: kickoff, setup do GarageBand, briefing, acordes, letra, melodia, arranjo, vozes, gravação e QA. Claude é apresentado como apoio textual para ideação e documentação. A POC de automação de interface usa como alvo uma interface web própria; Playwright não é apresentado como ferramenta para testar internamente a interface nativa do GarageBand.

**Plugin de distorção/equalização:** fica para exploração durante a aula; não faz parte dos arquivos nem foi implementado nesta etapa.

## Regenerar os materiais

Em macOS com Swift, AppKit e WebKit disponíveis:

```bash
python3 "Modulo 5 - Produção Musical e QA com IA/gerar_materiais.py"
```

Para regenerar a apostila completa (HTML paginado pelo WebKit e exportado para PDF com PDFKit, reaproveitando a paleta de `gerar_materiais.py`):

```bash
python3 "Modulo 5 - Produção Musical e QA com IA/gerar_apostila.py"
```

Use `--html caminho.html` para gravar apenas o HTML de origem e revisar o conteúdo no navegador.
