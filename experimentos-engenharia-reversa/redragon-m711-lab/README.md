# Laboratório Redragon M711 no macOS

Experimento de **engenharia reversa** feito em 18/12/2026 e usado na **Aula B7** do Módulo Bônus
(encontro 20, a última aula de 2026). O software oficial do mouse Redragon Cobra M711 só existe para
Windows. No Mac, a cor ficava piscando e não havia como deixá-la fixa. Com a ajuda do Claude Code,
descobrimos como o mouse guarda a configuração e criamos um app local para configurá-lo.

> **Aviso:** este é um material didático. Use só em um dispositivo seu, faça backup antes de gravar e
> pare quando não entender a resposta do aparelho. Gravar valores errados na memória de um periférico
> pode deixá-lo inutilizável.

## Sumário

- [O que tem nesta pasta](#o-que-tem-nesta-pasta)
- [Como funciona](#como-funciona)
- [Como foi o experimento](#como-foi-o-experimento)
- [Protocolo descoberto](#protocolo-descoberto)
- [Resultado](#resultado)
- [Bug conhecido: o mouse volta ao efeito de fábrica](#bug-conhecido-o-mouse-volta-ao-efeito-de-fábrica)
- [Permissões do Claude Code](#permissões-do-claude-code)
- [Travas de segurança no código](#travas-de-segurança-no-código)
- [Como rodar (macOS)](#como-rodar-macos)
- [API local](#api-local)
- [Solução de problemas](#solução-de-problemas)
- [Referências](#referências)

## O que tem nesta pasta

| Arquivo | Para que serve |
|---|---|
| `server.py` | Servidor local (Python + `hidapi`) que fala com o mouse e serve a interface em `http://127.0.0.1:8711` |
| `index.html` | Interface do laboratório: perfis, desligar/religar luzes, DPI, backups e log |
| `probe.py` | Primeiro teste só de leitura: abre o mouse e lê dois trechos da memória |
| `macos/abrir-laboratorio.applescript` | Script do atalho "Redragon M711" da Mesa: liga o serviço e abre o navegador |
| `macos/com.local.m711lab.plist` | Modelo do LaunchAgent que mantém o servidor rodando (troque `__PASTA_DO_LAB__`) |
| `requirements.txt` | Dependência Python (`hidapi`) |
| `tests/` | 75 testes com um mouse simulado: unitários, de integração (HTTP real) e de segurança |
| `scripts/verificar-seguranca.sh` | lint, análise de segurança, dependências, testes e cobertura (usado pelo Husky e pela CI) |
| `pyproject.toml` · `sonar-project.properties` | configuração do Ruff, Bandit, cobertura (mínimo 100%) e Sonar |
| [`SEGURANCA.md`](SEGURANCA.md) | defesas do app, verificações automáticas e riscos que continuam |
| [`PUBLICACAO.md`](PUBLICACAO.md) | o que muda para publicar: marca e direitos da Redragon, licenças e responsabilidade |

Ficaram **fora** do repositório: o ambiente virtual, os backups da memória do mouse, os logs da sessão
e o arquivo de estado (`.gitignore`).

## Como funciona

```
 Navegador                    server.py (127.0.0.1:8711)                 Mouse M711
 index.html  ── POST /api/* ─▶ valida a entrada ─▶ xfer() ── feature report ─▶ interface 0xFFA0
             ◀── JSON ──────── lê o resultado   ◀─ hidapi ◀─ resposta ───────── memória de 8 KB
                               │
                               └─▶ backups/  sessao.log  estado.json   (em M711_DATA_DIR)
```

1. A interface (`index.html`) só conversa com o servidor local. Cada botão vira um `POST` em `/api/...`
   com o cabeçalho `X-M711-Lab: 1`.
2. O servidor (`server.py`) valida o pedido. Na primeira gravação, faz o backup completo da memória.
   Depois grava em uma transação (`F5 00` → `F3` → `F1` → `F5 01`) e relê o trecho para conferir.
3. O mouse guarda tudo na própria memória. **Cores e efeitos fixos continuam valendo com o app
   desligado e em outro computador.** Só as animações Brasil e Avaí dependem do app rodando: quem troca
   a cor a cada 2 s é o servidor.

Arquivos de dados, criados com permissão só do dono (`umask 077`):

| Arquivo | Conteúdo |
|---|---|
| `backups/AAAAMMDD-HHMMSS-<motivo>.bin` | cópia dos 8 KB da memória; um por processo do servidor, antes da 1ª gravação |
| `sessao.log` | cada pacote enviado e recebido, testes, notas e erros (as gravações da animação não entram) |
| `estado.json` | efeitos guardados quando você apaga as luzes, para religar depois |

## Como foi o experimento

1. **Identificar o dispositivo, só lendo.** O mouse aparece no USB como `04d9:fc62` (chip Holtek) e tem
   uma interface HID de fabricante na página `0xFFA0`. É por ela que o software do Windows configura o mouse.
2. **Aproveitar quem já pesquisou.** O projeto open source [`mouse_m908`](https://github.com/dokutan/mouse_m908)
   e as anotações de protocolo da comunidade Redragon descrevem comandos parecidos.
3. **Backup antes de gravar.** A memória de configuração inteira (`0x0000`–`0x1FFF`, 8 KB) é salva em
   `backups/` antes da primeira gravação de cada sessão. O primeiro backup veio corrompido e só
   percebemos depois, por isso hoje o app só oferece backups íntegros para restaurar.
4. **Testar ao vivo com uma pessoa olhando o mouse.** O app grava um valor, a pessoa diz o que aconteceu
   ("fixo", "respira", "pisca", "apagou") e o log registra tudo. Assim mapeamos cor, efeito, brilho,
   perfis e DPI.
5. **Saber onde parar.** No teclado HyperX Mars RGB tentamos o mesmo caminho e não deu: as cores mudam
   dentro do próprio teclado e nada passa pelo USB. Paramos antes de mandar comandos às cegas.

## Protocolo descoberto

Feature reports HID na interface `0xFFA0`:

| Comando | Report | Função |
|---|---|---|
| `F2` | 3 (64 B) | ler a memória: `03 F2 <end_lo> <end_hi> <tamanho>` |
| `F3` | 3 (64 B) | gravar a memória (até 48 bytes por pacote) |
| `F5 00` / `F5 01` | 2 (16 B) | abrir / fechar a transação de gravação |
| `F1 02 xx` | 2 (16 B) | pedir ao firmware que recarregue uma área (LED, DPI, perfil) |

Mapa da memória confirmado nos testes:

| Endereço | Conteúdo |
|---|---|
| `0x002C` | perfil ativo (0–4) |
| `0x0448 + 8 × perfil` | LED: `[?] [R] [G] [B] [modoA] [velocidade] [modoB] [brilho]` |
| `0x40`, `0x100`, `0x1B0`, `0x260`, `0x310` | DPI de cada perfil: nível atual + 5 níveis |

Efeitos (`modoA, modoB`): fixo `01,02` · respirar `01,04` · piscar `01,10` · arco-íris `01,08` ·
alternando `06,00` · onda `02,00` · desligado `00,00`.

## Resultado

**Funcionou:** cinco perfis gravados no próprio mouse (Clinicorp laranja `#FF4500` fixo, Brasil e Avaí
alternando cores, Pink `#FF0080` e Luz negra `#1800FF`), botão para apagar e religar todas as luzes,
DPI único para todos os perfis e loading de 6 s enquanto o mouse aplica a troca.

**Não funcionou:**
- cor diferente por LED (logo de uma cor, bordas de outra): a memória só guarda uma cor por perfil;
- laranja no modo "respirar": o LED puxa para o amarelo quando perde brilho;
- animação própria gravada no mouse: Brasil e Avaí só alternam com o app rodando, e cada troca é uma
  gravação na memória do mouse (com 2 s, cerca de 1.800 gravações por hora, o que desgasta o chip);
- rodar em Docker: no Mac, o container não enxerga o USB;
- teclado HyperX Mars RGB: as cores são controladas só pelo firmware, pelas teclas Fn.

> Os cinco perfis ficam na memória do mouse, mas só três são **fixos de verdade** (Clinicorp, Pink e
> Luz negra). Sem o app rodando, Brasil e Avaí ficam parados na última cor que o app gravou. E todos
> podem ser trocados pelo próprio mouse: veja o bug abaixo.

## Bug conhecido: o mouse volta ao efeito de fábrica

**Status:** aberto · **Severidade:** média (não estraga o mouse, mas a configuração se perde) ·
**Encontrado em:** 21/12/2026, confirmado com os backups e com uma leitura em 22/12/2026.

### Sintoma

De vez em quando o mouse para de mostrar a cor escolhida e volta a um efeito de cores do próprio chip,
como se tivesse sido resetado. Isso aparece depois de **reiniciar o Mac** ou depois de **usar os botões
do mouse**.

### O que as evidências mostram

O registro de LED de cada perfil tem 8 bytes: `[?] [R] [G] [B] [modoA] [velocidade] [modoB] [brilho]`.
Comparando os backups automáticos (um por reinício do servidor) com o `sessao.log`:

| Quando | Perfil ativo | Registro do perfil afetado | O que o app tinha gravado |
|---|---|---|---|
| 18/12 14:59 | 0 | `80 ff 45 00 01 02 02 03` (laranja, fixo) | isso mesmo, releitura conferida |
| 18/12 15:08 | 0 | `80 ff 45 00 02 08 00 03` (onda, velocidade 8) | nada: o log não tem gravação entre 14:59 e 15:08 |
| 18/12 17:14 | 0 | app grava de novo `01 08 02 03` (fixo), releitura conferida | — |
| 21/12 11:56 | 0 | `80 ff 45 00 02 08 00 03` (onda, velocidade 8) | nada: nenhuma gravação desde 17:14 do dia 18 |
| 22/12 (leitura) | 2 | `80 ff ff ff 02 08 00 03` (onda, velocidade 8) | `01 02 02 03` (fixo), na animação Avaí de 21/12 |

O que isso quer dizer:

1. **A memória não foi apagada.** As cores (RGB) e os outros perfis continuam lá. Só mudaram os bytes de
   efeito (`modoA`, `velocidade`, `modoB`).
2. **Só muda o perfil ativo**, e sempre para o mesmo valor: `02 08 00`, o efeito "onda" com velocidade 8.
   É o mesmo efeito que o perfil 4 tinha de fábrica, no primeiro backup. No modo onda o firmware ignora
   a cor gravada e usa a própria paleta. Por isso parece que "perdeu as cores".
3. **Quem grava é o firmware, não o app.** Nas três vezes não há gravação do app no log. Em 18/12 entre
   14:59 e 15:08 o Mac **não** foi reiniciado (só o servidor), então o gatilho não pode ser só o reboot.

### Causa provável

O botão de LED do mouse (o primeiro abaixo do scroll, o mesmo que fazia a cor "piscar" no início do
experimento) troca o efeito **do perfil ativo** e o firmware salva essa troca na memória. Um toque, ou um
toque sem querer ao mexer no mouse, já muda o efeito para "onda". O app não percebe porque:

- só relê a memória logo depois de gravar (`write_mem`), nunca depois;
- `main()` não reaplica nada quando o servidor sobe, e `estado.json` não guarda a configuração desejada;
- as animações Brasil e Avaí não voltam sozinhas depois de reiniciar o serviço.

**Ainda não confirmado:** se reiniciar o Mac, sozinho, também causa a troca. Os dados de 21/12 não
separam o reboot do uso dos botões. Outra pista em aberto: o serviço instalado (`~/Dev/m711-lab`) roda o
protótipo de 18/12, que é diferente do código desta pasta.

### Como reproduzir (teste de 3 passos, sem gravar nada)

1. No app, escolha Clinicorp. Depois leia o registro de LED do perfil 0 (só leitura):

   ```bash
   curl -s -X POST http://127.0.0.1:8711/api/read -H 'X-M711-Lab: 1' \
        -H 'Content-Type: application/json' -d '{"addr":"0448","size":8}'
   ```

   O resultado deve terminar em `01 08 02 03` ou `01 02 02 03` (fixo).
2. Aperte **uma vez** o botão de LED do mouse.
3. Leia de novo. Se virou `02 08 00 03`, o bug está reproduzido.

Para isolar o reboot: leia o registro, reinicie o Mac **sem tocar no mouse** e leia de novo.

### Contorno

Clique de novo no perfil no app (Clinicorp, Pink, Luz negra...). Ele regrava o registro inteiro e a cor
volta. Evite o botão de LED do mouse enquanto usa os perfis do app.

### Correção proposta (não implementada)

- **Guardião no servidor:** guardar a configuração desejada em `estado.json` e, a cada 30–60 s, ler os
  40 bytes de LED. Se o perfil ativo divergir, regravar e registrar no log ("firmware alterou o efeito do
  perfil X"). É leitura barata; só grava quando muda, então não desgasta o chip.
- **Reaplicar ao iniciar:** quando o serviço sobe (login, reboot), conferir e reaplicar o perfil ativo e
  retomar a animação que estava rodando.
- **Teste automatizado:** no mouse simulado de `tests/`, simular o firmware trocando `02 08 00` e verificar
  que o guardião corrige e loga. A cobertura precisa continuar em 100%.
- **Instalar a versão nova:** apontar o LaunchAgent para esta pasta em vez do protótipo.

## Permissões do Claude Code

O laboratório foi construído com o Claude Code. Há dois conjuntos de permissões diferentes, e não se
deve confundir um com o outro.

### 1. Na sessão do experimento (18/12/2026, 16h27–19h19)

A sessão rodou no **modo auto**: cada ação do agente passa por um classificador que decide se ela pode
seguir sem perguntar. **Nenhuma regra fixa foi salva**: o `settings.json` da pasta onde a sessão rodou
estava vazio, e o global não tem bloco de permissões. Resultado: **237 ações aceitas, 0 recusadas.**

| Ferramenta | Vezes | Quem liberou | O que ela permitiu fazer |
|---|---|---|---|
| `Bash` | 162 | classificador do modo auto | rodar comandos no Terminal: achar o mouse (`ioreg`, `system_profiler`), criar o ambiente Python, testar a API com `curl`, instalar o serviço com `launchctl`, ver e parar processos |
| `Write` | 7 | classificador do modo auto | criar e alterar `server.py`, `index.html` e os scripts do laboratório |
| `Write` / `Edit` (memória) | 2 | liberado pelo Claude Code | anotar o mapa do mouse na memória do próprio agente (`~/.claude/...`) |
| `WebSearch` | 6 | classificador do modo auto | pesquisar o protocolo (mouse_m908, OpenRGB) e o teclado HyperX |
| `Agent` | 4 | classificador do modo auto | abrir subagentes para pesquisar em paralelo |
| `Read` | 3 | o próprio modo (leitura) | ler arquivos do laboratório |
| `ToolSearch` · `TaskStop` | 1 · 4 | liberados por padrão | carregar uma ferramenta e parar processos em segundo plano que o próprio agente iniciou |
| `AskUserQuestion` | 48 | **a pessoa**, uma resposta por vez | perguntar o que aconteceu no mouse antes de cada passo arriscado |

**O que não foi liberado:**

- **Senha de administrador.** O agente tentou `sudo -n true` e falhou (não havia senha guardada). Os
  comandos com root viraram scripts que a pessoa rodou no próprio Terminal, digitando a senha.
  Atenção: o classificador **aceitou** criar esses scripts. Quem barrou o root foi a senha e o macOS,
  não o sistema de permissões do agente.
- **Permissões do macOS.** Nenhuma foi pedida. O mouse abriu como usuário comum; o teclado foi negado
  sem root (`0xE00002C1`).

**Lição:** o modo auto deixou 237 ações seguirem sem pausa. Os freios reais foram as 48 perguntas antes
de cada gravação, o backup e a senha que nunca foi para a IA.

### 2. Regras salvas no repositório (`.claude/settings.json`)

São as regras criadas em aulas anteriores (Aula 0.1 e landing page), quando alguém clicou em "Sim, não
perguntar de novo". **Não vieram do experimento do mouse**, mas valem para qualquer sessão aberta na raiz
do repositório. Cada uma, com o risco:

| # | Regra (resumida) | O que libera | Risco |
|---|---|---|---|
| 1 | `curl ... http://localhost:5173/favicon.svg` | conferir se o servidor de desenvolvimento serve o favicon | baixo: só esse comando exato |
| 2 | `node -e "...require('./package.json').scripts..."` | listar os scripts do `package.json` | baixo |
| 3 | `npx firebase *` | **qualquer** comando do Firebase CLI, inclusive `deploy` | **alto**: publica a landing sem perguntar |
| 4 | `which wkhtmltopdf *` | ver se a ferramenta de PDF está instalada | baixo |
| 5 | `Read(//Applications/**)` | ler qualquer arquivo dentro de `/Applications` | médio: só leitura, mas amplo |
| 6 | Chrome `--headless --print-to-pdf=.../Aula0.1_...pdf` | gerar o PDF da Aula 0.1 | baixo, mas o caminho é antigo |
| 7 | `rm -f .../scratchpad/ambiente.pdf` | apagar um PDF temporário específico | baixo |
| 8 | Chrome `--headless=new --print-to-pdf=.../ambiente.pdf` | gerar o PDF temporário | baixo, caminho antigo |
| 9 | `pkill -f "Google Chrome"` | fechar **todas** as janelas do Chrome, inclusive as suas | médio |
| 10 | `cp "$SCRATCH/ambiente.pdf" "$DEST"; ls ...` | copiar o PDF para o Módulo 0 | baixo, caminho antigo |
| 11 | `nohup npx vite --port 5173` | subir o servidor de desenvolvimento em segundo plano | baixo |
| 12 | `rm -f hero-sem-video.png .playwright-mcp/... && git status` | limpar capturas de teste | baixo |
| 13 | `python3 -c ' *` | **qualquer** código Python entre aspas simples | **alto**: equivale a liberar tudo (ler, apagar, acessar a rede) |
| 14 | `python3 -c "print(open('design/design-system.html')...)"` | contar uma palavra no design system | baixo |
| — | `additionalDirectories` (2 pastas) | deixar o agente ler e editar o Módulo 0 e `.playwright-mcp` fora da pasta aberta | hoje sem efeito: apontam para um usuário antigo que não existe neste Mac |

**Recomendação:** apagar as regras 6, 7, 8, 10 e as duas pastas (caminhos que não existem mais), trocar a
13 por comandos exatos e trocar a 3 por uma regra só de leitura (por exemplo `npx firebase hosting:channel:list`),
deixando o `deploy` sempre com pergunta.

## Travas de segurança no código

Resumo abaixo; a lista completa e o modelo de ameaças estão em [SEGURANCA.md](SEGURANCA.md).

- **Lista de comandos permitidos:** `xfer()` recusa tudo que não seja `F1`, `F2`, `F3` ou `F5`. Nenhum
  comando de firmware ou bootloader sai do app.
- **Backup automático** antes da primeira gravação e **releitura** depois de cada gravação.
- **Faixa segura de DPI:** valores fora de 1–400 são recusados.
- **Checagem de origem e de host:** um `POST` precisa do cabeçalho `X-M711-Lab`, e pedidos com `Origin`
  ou `Host` de outro site são recusados. Sem isso, qualquer página aberta no navegador poderia mandar
  comandos ao mouse.
- **Validação de entrada:** perfil, cor, efeito e faixas numéricas são conferidos antes de tocar no mouse.
- **Servidor só em `127.0.0.1`:** a interface não fica visível na rede.

## Como rodar (macOS)

```bash
cd experimentos-engenharia-reversa/redragon-m711-lab
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python probe.py          # só leitura: confere se o mouse responde
.venv/bin/python server.py         # abre em http://127.0.0.1:8711
```

**Testes e verificações** (não precisam do mouse):

```bash
python3 -m unittest discover -s tests -v   # 75 testes
npm run seguranca:redragon                 # na raiz do repo: tudo, com cobertura (exige uv)
```

O mouse funciona como usuário comum, sem `sudo`: a interface `0xFFA0` não é de teclado. Já as
interfaces de teclado são protegidas pelo macOS (veja a Aula B7).

**Serviço permanente (opcional).** Copie `macos/com.local.m711lab.plist` para `~/Library/LaunchAgents/`,
troque `__PASTA_DO_LAB__` pelo caminho desta pasta e rode
`launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/com.local.m711lab.plist`.
O serviço sobe no login e reinicia se cair (`RunAtLoad` e `KeepAlive`).

**Para desinstalar:** `launchctl bootout gui/$(id -u)/com.local.m711lab` e apague o `.plist`.
Lembre de desinstalar quando o experimento acabar: um serviço esquecido continua rodando.

## API local

Todas as rotas são `POST` em `http://127.0.0.1:8711`, com corpo JSON e o cabeçalho `X-M711-Lab: 1`.
Só `GET /` (a interface), `GET /api/log` e `GET /api/backups` não gravam nada.

| Rota | Corpo | O que faz | Grava no mouse? |
|---|---|---|---|
| `/api/state` | — | LEDs dos 5 perfis, perfil ativo, animação e luzes | não |
| `/api/clinicorp` · `/api/pink` · `/api/luznegra` | — | grava o perfil pronto e o torna ativo | sim |
| `/api/brasil` · `/api/avai` | `{"interval": 2}` (1–60 s) | grava o perfil e inicia a animação | sim, a cada troca |
| `/api/anim_stop` | — | para a animação | não |
| `/api/lights_off` · `/api/lights_on` | — | apaga todos os perfis (guarda os efeitos) / religa | sim |
| `/api/set_led` | `profile`, `color`, `effect`, `speed`, `brightness` | grava um registro de LED | sim |
| `/api/set_active` | `profile` (0–4) | troca o perfil ativo | sim |
| `/api/dpi` | `profile` (opcional) | lê o DPI do perfil | não |
| `/api/set_dpi` · `/api/set_dpi_stage` · `/api/sync_dpi` | `stage`, `x` / `stage` / `from` | grava DPI igual em todos os perfis | sim |
| `/api/read` | `addr` (hex), `size` (1–1024) | lê um trecho da memória | não |
| `/api/backup` · `/api/restore` | — / `file` | salva backup / restaura um backup da lista | só o restore |
| `/api/note` | `text` | escreve uma nota no log | não |

## Solução de problemas

| Sintoma | Causa provável | O que fazer |
|---|---|---|
| A cor voltou para um efeito de fábrica | o firmware trocou o efeito do perfil ativo | veja o [bug conhecido](#bug-conhecido-o-mouse-volta-ao-efeito-de-fábrica); clique no perfil de novo |
| "Mouse não encontrado" | mouse desconectado, outro app usando a interface ou Mac acabou de acordar | reconecte o mouse e recarregue a página; o servidor reconecta sozinho |
| Brasil/Avaí parados numa cor | o serviço reiniciou e a animação não volta sozinha | clique no perfil de novo |
| A página não abre | o serviço não está rodando | `launchctl list \| grep m711` e, se faltar, `launchctl bootstrap ...` |
| HTTP 403 em `curl` | faltou o cabeçalho `X-M711-Lab: 1` ou o `Host` não é local | inclua o cabeçalho e use `127.0.0.1:8711` |
| O teclado parou de responder | `hidapi` abriu o teclado em modo exclusivo (só com root) | encerre o processo com `Ctrl+C`; o app normal nunca abre o teclado |

## Referências

- [mouse_m908](https://github.com/dokutan/mouse_m908): controle de mouses Redragon no Linux
- [OpenRGB](https://gitlab.com/CalcProgrammer1/OpenRGB): controle de RGB de vários fabricantes
- [hidapi](https://github.com/libusb/hidapi): biblioteca HID usada pelo servidor
