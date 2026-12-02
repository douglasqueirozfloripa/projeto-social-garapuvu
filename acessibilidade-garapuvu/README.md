# Acessibilidade Garapuvu — testes de interface com Playwright

Testes automatizados do site [projeto-garapuvu.web.app](https://projeto-garapuvu.web.app/)
nascidos do **12º encontro** (15/09/2026). Nesse encontro, o Abner Oliveira navegou pelo site
com o leitor de tela **NVDA** e encontrou três problemas: o foco se perdia ao acionar vídeos,
os controles do player sumiam e a leitura voltava para o topo depois dos botões.

A suíte cobre acessibilidade, navegação, responsividade e também o conteúdo novo do currículo:

| Arquivo | Funcionalidade | O que verifica |
|---|---|---|
| `01-wcag-axe` | Conformidade WCAG 2.2 AA | axe-core nos temas escuro e claro, em cada módulo e depois de trocar o vídeo |
| `02-arvore-acessibilidade` | Árvore de acessibilidade | regiões, hierarquia de títulos, nomes de botões e links, imagem descrita, títulos dos vídeos, aviso de nova aba, idioma |
| `03-nvda-simulado` | Leitor de tela (NVDA simulado) | leitura com a seta, teclas H (títulos), D (regiões) e K (links), foco depois dos links do topo, escolha de encontro, módulos e troca de tema |
| `04-usabilidade-teclado` | Usabilidade com teclado | ordem do Tab no topo, Tab por todos os módulos, contorno de foco, alvos de 24 px, tema salvo, "reduzir movimento" |
| `05-layout-responsivo` | Layout | 320 px (zoom de 400%), 390, 768, 1280 e 1920 px, sem rolagem horizontal, espaçamento de texto (WCAG 1.4.12) |
| `06-navegacao-reversa-shift-tab` | Shift+Tab | a volta pela página inteira é o espelho exato do Tab; Shift+Tab testado em cada experiência (topo, tema, currículo, encontros, player tocando, rodapé) |
| `07-novas-trilhas` | Conteúdo e legibilidade | evidências do Módulo 03, trilhas dos Módulos 05 e 06, registros dos encontros, cases com vídeos/anotações e links, certificado e layout desktop |
| `08-idiomas` | Site em cinco idiomas | seletor com as cinco bandeiras (mouse e teclado), troca e persistência do idioma, idioma do navegador, localização permitida/negada (bandeira marcada segue o país), escolha manual vence a localização, nenhum texto esquecido em português e WCAG 2.2 AA em cada idioma |
| `09-nvda-idiomas` | Leitor de tela em cinco idiomas | o NVDA simulado lê o topo da página e anuncia a troca de tema em português, inglês, espanhol, chinês e hindi — com voz nativa, vocabulário do NVDA e passos BDD no idioma |

## Como rodar

```bash
cd acessibilidade-garapuvu
npm install
npx playwright install chromium   # só na primeira vez

npm test                 # suíte completa contra o build LOCAL (faz o build e sobe o preview sozinho)
npm run test:producao    # mesma suíte contra o site publicado
npm run test:nvda        # só o NVDA simulado (com voz)
npm run test:ao-vivo     # navegador visível + tudo narrado nos alto-falantes (bom para aula)
npm run test:idiomas     # só os cenários de idiomas (08 e 09)
IDIOMA=hi npm run test:ao-vivo:idiomas   # leitor de tela ao vivo em um idioma (pt, en, es, zh, hi)
npm run test:ci          # sem voz e sem pausas (para CI)
npm run relatorio        # abre o relatório HTML
```

## Os vídeos

Cada cenário gera um vídeo em **`videos/<arquivo>/<cenário>.mp4`**. Cenários que falham ganham
o prefixo `[FALHOU]`. O vídeo mostra, sobre a página:

- a **funcionalidade** e o **cenário**;
- os passos **Dado / Quando / Então / E**, atualizados enquanto o teste roda:
  ▶ o passo atual, ✓ os concluídos, ✗ o que falhou (com a mensagem de erro) e ○ os que ainda vêm;
- o **Visualizador de fala** (como o do NVDA), com as últimas frases do leitor de tela simulado;
- o painel **Foco do teclado**, com cada parada do Tab e do Shift+Tab.

Nos cenários de leitor de tela, o vídeo tem **áudio**: cada frase é falada pela voz nativa do
macOS (`say`, voz Luciana) e colocada no instante em que foi dita. O teste espera cada frase
terminar antes de seguir, como alguém ouvindo o NVDA.

### Modo ao vivo (`npm run test:ao-vivo`)

Abre o navegador, roda um cenário por vez e fala tudo nos alto-falantes, com duas vozes:

- **Eddy (narrador):** lê o nome do cenário, cada passo Dado / Quando / Então quando ele começa,
  cada parada do Tab e do Shift+Tab ("botão, Quero participar…") e o resultado no fim.
- **Luciana (leitor de tela):** o que o NVDA simulado fala nos cenários do `03-nvda-simulado`.

Sem o modo ao vivo, só a voz do leitor de tela é gravada nos vídeos, e os cenários sem leitor de
tela (axe, árvore, layout) ficam em silêncio. Por isso a suíte normal é bem mais rápida.

Os mesmos vídeos, os JSON do axe, a árvore de acessibilidade, as capturas de tela e o trace
ficam anexados ao relatório HTML (`npm run relatorio`).

| Variável | Efeito |
|---|---|
| `BASE_URL` | site a testar (padrão: build local em `http://localhost:4173`) |
| `AUDIO=0` | desliga a voz |
| `FALAR=1` | modo ao vivo: toca as vozes nos alto-falantes e **narra tudo** (veja acima) |
| `IDIOMA` | no `09-nvda-idiomas`, roda só um idioma (`pt`, `en`, `es`, `zh`, `hi`) |
| `VOZ` | voz do leitor de tela simulado (padrão: a do idioma do cenário — Luciana em português) |
| `VOZ_NARRADOR` | voz do narrador do modo ao vivo (padrão: Eddy no idioma do cenário) |
| `VELOCIDADE` | palavras por minuto das duas vozes (padrão: 210) |
| `PASSO_MS` | pausa entre passos, para o vídeo ficar legível (padrão: 600; use 0 em CI) |

## Como funciona o "NVDA simulado"

O NVDA só roda no Windows. Aqui usamos o
[Virtual Screen Reader da Guidepup](https://github.com/guidepup/virtual-screen-reader), que
percorre a **mesma árvore de acessibilidade** que o Chromium entrega ao NVDA e gera as frases que
um leitor de tela falaria. Os comandos imitam o modo de navegação do NVDA (seta para baixo, H, D,
K, Enter), e o teclado real do Playwright dispara Tab, Shift+Tab e Enter na página. O leitor
acompanha o foco, como o NVDA acompanha.

As asserções usam as frases originais do leitor virtual. A legenda e a voz mostram uma tradução
no estilo do NVDA ("título nível 2, …", "botão, …, expandido"), que é **uma aproximação**, não o
texto exato do NVDA.

### Narração em cinco idiomas

A narração acompanha o idioma do cenário: português por padrão, ou o que a funcionalidade pedir
com `funcionalidade(nome, corpo, { idioma: 'en' })`. Muda tudo junto — voz, vocabulário do leitor
de tela, palavras do BDD (Gherkin oficial de cada língua), títulos e painéis da legenda. A
configuração fica em `suporte/vozes.js`.

| Idioma | Leitor de tela | Narrador | Gherkin | NVDA fala |
|---|---|---|---|---|
| Português | Luciana | Eddy (pt-BR) | Dado / Quando / Então / E | "botão", "título nível 1" |
| Inglês | Samantha | Eddy (en-US) | Given / When / Then / And | "button", "heading level 1" |
| Espanhol | Paulina (México) | Eddy (es-MX) | Dado / Cuando / Entonces / Y | "botón", "encabezado nivel 1" |
| Chinês | Tingting | Eddy (zh-CN) | 假如 / 当 / 那么 / 而且 | "按钮", "1 级标题" |
| Hindi | Lekha | Lekha (mais lenta) | अगर / जब / तब / और | "बटन", "शीर्षक स्तर 1" |

As vozes são as nativas do macOS (`say -v '?'` lista as instaladas). No hindi o macOS só tem a
Lekha, então o narrador usa a mesma voz em velocidade menor. Os cenários `01`–`07` continuam em
português, porque conferem os textos em português da página; o `09-nvda-idiomas` roda o leitor de
tela nos cinco idiomas.

> Esta suíte não substitui o teste com o NVDA de verdade e com quem usa leitor de tela no dia a
> dia. Ela garante que o que já foi corrigido continue corrigido. A próxima rodada com o Abner
> segue sendo a validação final.

Para ir além: `@guidepup/guidepup` controla o **VoiceOver** real no macOS (exige liberar as
permissões com `npx @guidepup/setup`) e o **NVDA** real num runner `windows-latest` do GitHub Actions.

## Cuidados que a suíte já toma

- **Contador de visitas:** o site incrementa o contador do Firestore de produção na primeira visita
  de cada navegador. Os testes marcam `gp_visited=1` antes de carregar a página, então o número
  continua aparecendo, mas não aumenta.
- **Google Analytics:** as requisições são bloqueadas, para os testes não gerarem eventos.
- **Players do YouTube:** o axe também analisa o conteúdo interno dos iframes, que não é nosso.
  Esses resultados vão para um anexo "dentro do YouTube (informativo)" e não reprovam o teste.
