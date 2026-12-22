# Segurança do laboratório Redragon M711

Este documento registra as defesas do app, como elas são verificadas a cada commit e PR, e os riscos
que ainda existem. Para lançar o app publicamente, leia também [PUBLICACAO.md](PUBLICACAO.md).

## Modelo de ameaças, em uma página

| O que protegemos | Contra quê | Defesa |
|---|---|---|
| O mouse | gravação fora da área de configuração, comando de firmware, valor inválido | lista de comandos, limite de endereço, validação de cada campo, backup e releitura |
| O mouse | outro site aberto no navegador mandando comandos (CSRF) | checagem de `Origin` + cabeçalho obrigatório `X-M711-Lab` |
| O mouse | site externo que aponta o próprio domínio para `127.0.0.1` (DNS rebinding) | checagem do cabeçalho `Host` |
| A interface | script injetado (XSS) e a página aberta dentro de outro site (clickjacking) | escape do log e da lista de backups, CSP, `X-Frame-Options: DENY` |
| O log | entrada forjada com quebra de linha | caracteres de controle viram espaço |
| Backups e log | leitura por outros usuários do Mac | arquivos criados com permissão só do dono (`umask 077`) |
| O repositório | segredo commitado, dependência vulnerável, código inseguro | Husky local + GitHub Actions + Sonar |

## O que foi endurecido nesta versão (0.2.0)

Comparado ao protótipo de 18/12/2026:

1. **Validação de entrada em todas as rotas.** Perfil 0–4, cor `#RRGGBB`, efeito da lista conhecida,
   velocidade 0–8, brilho 0–3, DPI 1–400, nível 1–5, intervalo da animação 1–60 s, leitura dentro dos
   8 KB, nota com até 500 caracteres. Pedido inválido recebe **HTTP 400 sem nenhuma gravação no mouse**.
2. **Limite de memória em `write_mem`.** Nenhuma gravação sai de `0x0000`–`0x1FFF`, mesmo se outra parte
   do código errar a conta.
3. **Restauração segura.** Só aceita um nome que está na lista de backups (sem caminho, sem `../`) e com
   exatamente 8 KB. O backup corrompido de 18/12 tinha tamanho errado e hoje seria recusado.
4. **Três barreiras para `POST`:** `Host` permitido, `Origin` permitido ou ausente, e o cabeçalho
   `X-M711-Lab: 1`. Um site externo não consegue mandar esse cabeçalho sem uma pré-verificação CORS,
   e o servidor nunca aprova pré-verificações.
5. **Corpo limitado a 4 KB**, só JSON, e JSON malformado vira 400 em vez de derrubar a requisição.
6. **Erros sem detalhes internos.** A resposta 500 diz só "veja o log"; caminhos e mensagens do sistema
   ficam no log local.
7. **Cabeçalhos de segurança** em todas as respostas: CSP, `nosniff`, `DENY`, `no-referrer`, `no-store`.
8. **Interface:** a lista de backups não usa mais `innerHTML` (nome de arquivo não vira HTML).
9. **Dados fora do código:** `M711_DATA_DIR` define onde ficam backups, log e estado.
10. **Código testável:** `server.py` e `probe.py` têm a entrada em `main()`, o que permite testar tudo
    sem o mouse. Cobertura atual: **100% das linhas e dos desvios** (440 linhas, 160 desvios).

## O que mudou na versão 0.3.0 (guardião de cores)

1. **O guardião só lê, e grava só o que mudou.** A cada 30 s lê 40 bytes; grava apenas o registro de LED
   que divergir, pelo mesmo `write_mem` (lista de comandos, limite de memória e backup antes da 1ª gravação).
2. **`estado.json` não é confiável às cegas.** Cada registro guardado passa por `valid_record` (perfil 0–4,
   7 bytes de 0 a 255); registro inválido é ignorado e vai para o log, sem chegar ao mouse.
3. **Rotas novas com as mesmas barreiras.** `/api/guard` aceita só `true`/`false` (outro valor recebe 400)
   e `/api/guard_check` exige `Host`, `Origin` e o cabeçalho `X-M711-Lab`, como as demais.
4. **Testes de interface** no Chrome conferem que o log não executa HTML (nota com `<img onerror>`) e que a
   página não tem erros de JavaScript.
5. **Efeito colateral aceito:** com o guardião ligado, um efeito escolhido nos botões do mouse é desfeito em
   até 30 s. A interface permite desligar o guardião.

## Verificações automáticas

| Ferramenta | O que procura | Onde roda |
|---|---|---|
| **gitleaks** | segredos (tokens, senhas, chaves) nos arquivos do commit e nos commits do PR | Husky (todo commit) e Actions (todo PR) |
| **Ruff** com regras `S` | erros, estilo e padrões inseguros (equivalentes ao Bandit) | Husky e Actions |
| **Bandit** | análise estática de segurança em Python (SAST) | Husky e Actions |
| **pip-audit** | dependências com vulnerabilidade publicada | Husky e Actions |
| **Semgrep** | regras da comunidade para Python, JavaScript e segredos | Actions |
| **Testes** (100) | unitários (`test_unit.py`), de integração com o servidor HTTP real (`test_integracao.py`), de segurança (`test_seguranca.py`: CSRF, DNS rebinding, entradas inválidas, path traversal, backup truncado, injeção no log) e do guardião (`test_guardiao.py`), todos com um mouse simulado | Husky e Actions |
| **Testes de interface** (8) | `tests_ui/`: a página real no Chrome (Playwright) com servidor e mouse simulados, incluindo o bug do efeito trocado pelo firmware e XSS no log | Actions (fora do pre-commit `--rapido`) |
| **coverage.py** | cobertura de linhas e de desvios; **abaixo de 100% a verificação falha** | Husky e Actions; o `coverage.xml` vai para o Sonar |
| **SonarQube Cloud** | bugs, vulnerabilidades, *security hotspots*, duplicação e cobertura, com *quality gate* | Actions, quando o secret `SONAR_TOKEN` existe |

O portão foi testado de propósito: um arquivo com `subprocess.call(..., shell=True)` e uma chave no
código fez a verificação falhar no Ruff e no Bandit.

### Rodar na sua máquina

```bash
brew install uv gitleaks         # uma vez
npm install                      # na raiz do repo: instala o Husky e ativa o hook
npm run seguranca:redragon       # todas as verificações do laboratório
```

O hook `pre-commit` (`.husky/pre-commit`) roda o gitleaks em qualquer commit e as verificações do
laboratório só quando há arquivos desta pasta no commit. Sem `uv`, as ferramentas ausentes viram aviso
na máquina local; na CI, ausência é falha. **Não use `git commit --no-verify`** para pular o hook: a
Actions vai repetir tudo no PR.

### Ligar o Sonar

Mesmo padrão do [Garapuvu Catch Request](https://github.com/douglasqueirozfloripa/garapuvu-catch-request):

1. Em [sonarcloud.io](https://sonarcloud.io), com a conta GitHub dona do repositório, crie um projeto para
   este laboratório e anote a *Organization Key* e a *Project Key*.
2. Em *Administration › Analysis Method*, desligue a *Automatic Analysis* (a análise vem da Actions,
   que envia a cobertura).
3. No GitHub, em *Settings › Secrets and variables › Actions*, cadastre o secret `SONAR_TOKEN` e as
   variáveis `SONAR_ORGANIZATION` e `SONAR_PROJECT_KEY_REDRAGON`.
4. Opcional: em *Settings › Branches*, exija os checks "Segurança" antes do merge.

Enquanto faltar alguma dessas três configurações, o job do Sonar só deixa um aviso e não falha.
O `coverage.xml` (100%) é gerado pelo job do laboratório e entregue ao Sonar como artefato.

## Riscos que continuam (aceitos para um laboratório)

- **Qualquer programa do mesmo usuário pode chamar a API.** O servidor não tem login; quem já roda
  código na sua conta do Mac pode mandar comandos ao mouse. Para publicar, veja PUBLICACAO.md.
- **CSP com `'unsafe-inline'`.** A interface tem JavaScript e `onclick` dentro do HTML. Mover o script
  para um arquivo `.js` permite tirar o `'unsafe-inline'`.
- **Desgaste da memória do mouse.** Brasil e Avaí gravam a cada troca de cor (com 2 s, ~1.800
  gravações por hora). O mínimo agora é 1 s e o máximo 60 s; prefira intervalos longos.
- **Áreas desconhecidas da memória.** A restauração regrava a faixa que mudou, que pode incluir bytes
  cujo significado não conhecemos. Ela usa só backups do próprio mouse.
- **Serviço persistente.** O LaunchAgent com `KeepAlive` fica rodando até ser removido
  (`launchctl bootout gui/$(id -u)/com.local.m711lab`).
- **Nunca rode o servidor com `sudo`.** O mouse não precisa de root. Root só foi usado no teste do
  teclado, e o processo precisou ser encerrado à mão.

## Como reportar uma falha

Abra uma *issue* sem detalhes que permitam explorar a falha e peça um canal privado, ou use o
*Private vulnerability reporting* do GitHub, se estiver ativo no repositório.
