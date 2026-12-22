#!/usr/bin/env python3
"""Gera a Aula B7 (Engenharia reversa, segurança e governança) em PPTX e PDF.

Reaproveita o gerador compartilhado do Módulo 5 e troca a paleta pelas cores
verdes das aulas bônus. O experimento descrito está em
experimentos-engenharia-reversa/redragon-m711-lab/.
"""

from __future__ import annotations

import importlib.util
from pathlib import Path

ROOT = Path(__file__).resolve().parent
ENGINE_PATH = ROOT.parent / "Modulo 5 - Produção Musical e QA com IA" / "gerar_materiais.py"
spec = importlib.util.spec_from_file_location("garapuvu_materials_engine", ENGINE_PATH)
if spec is None or spec.loader is None:
    raise RuntimeError(f"Não foi possível carregar o gerador compartilhado: {ENGINE_PATH}")
engine = importlib.util.module_from_spec(spec)
spec.loader.exec_module(engine)

# Paleta do motor (azul e dourado) → paleta verde das aulas bônus (B1–B6).
PALETTE = {
    "0E1F38": "14401A",  # fundo da capa e títulos
    "1B3357": "263B2A",  # texto
    "F2B705": "F9A825",  # destaque
    "FBF7EE": "F3F8EE",  # papel
    "3E6B4F": "2E7D32",  # seções e títulos dos cards
    "5B4636": "55695C",  # rodapé
    "DCE6F2": "D6E9CC",  # texto claro da capa
}
_shape = engine.shape


def _themed_shape(*args, **kwargs):
    for key in ("color", "fill"):
        if kwargs.get(key) in PALETTE:
            kwargs[key] = PALETTE[kwargs[key]]
    return _shape(*args, **kwargs)


engine.shape = _themed_shape
for old, new in PALETTE.items():
    engine.SWIFT_EXPORTER = engine.SWIFT_EXPORTER.replace(f'"{old}"', f'"{new}"')

MODULE = "Módulo Bônus · Aula B7"
LABEL = "Engenharia reversa, segurança e governança"


def card(title: str, text: str) -> dict[str, str]:
    return {"title": title, "text": text}


PAGES = [
    {
        "kind": "cover",
        "eyebrow": "MÓDULO BÔNUS · AULA B7 · ENCONTRO 20",
        "title": "Engenharia reversa e segurança",
        "lead": "Do mouse Redragon M711 às permissões do macOS",
        "note": "Riscos, cuidados, governança e custo de um experimento feito com IA.\nInstrutor: Douglas Adriano Queiroz · última aula de 2026",
    },
    {
        "section": "Bônus 7 · Roteiro",
        "title": "O que vamos ver hoje",
        "lead": "Um caso real, feito em 18/12/2026, contado do problema às lições de segurança.",
        "cards": [
            card("Parte A · O experimento", "Um mouse que só tinha software para Windows e um app criado no Mac para configurá-lo."),
            card("Parte B · Engenharia reversa", "O que é, quando é legítima e o método que usamos para descobrir o protocolo USB."),
            card("Parte C · Segurança e permissões", "As travas do código, os sustos reais e como o macOS protege teclado, tela e arquivos."),
            card("Parte D · Riscos e governança", "Menor privilégio, inventário, critério de parada e o CodeBurn para medir o custo da IA."),
        ],
    },
    # ---------------- Parte A ----------------
    {
        "section": "Parte A · O experimento",
        "title": "Um mouse que piscava sem parar",
        "lead": "Redragon Cobra M711 no Mac: a cor mudava pelo botão, mas nunca ficava fixa.",
        "cards": [
            card("O problema", "O software oficial do M711 só roda no Windows. No Mac não havia como escolher cor nem efeito."),
            card("A pergunta", "Dá para descobrir como o software conversa com o mouse e fazer um app nosso, no Mac?"),
            card("As regras do jogo", "O mouse é meu, começamos só lendo, backup completo antes de gravar e parar se ficar arriscado."),
            card("A dupla", "Claude Code propunha e executava os testes; eu olhava o mouse e dizia o que tinha acontecido."),
        ],
    },
    {
        "section": "Parte A · O experimento",
        "title": "Linha do tempo de uma tarde",
        "lead": "Cerca de 2h50 entre a primeira pergunta e o app instalado com cinco perfis.",
        "cards": [
            card("13h38 · Só leitura", "Identificamos o mouse no USB (04d9:fc62, chip Holtek) e salvamos os 8 KB da memória dele."),
            card("13h55 · Cor fixa", "O efeito é um par de bytes, e mexíamos em um só. Com 01,02 o laranja #FF4500 ficou parado."),
            card("14h06 · App instalado", "Serviço do macOS que sobe no login e um atalho na Mesa que abre a interface no navegador."),
            card("14h08–15h17 · Ampliação", "Perfis Avaí, Pink e Luz negra. Tentativa no teclado HyperX, encerrada por segurança."),
        ],
    },
    {
        "section": "Parte A · O experimento",
        "title": "O que deu certo e o que não deu",
        "lead": "Registrar o que não funcionou também é resultado de teste.",
        "cards": [
            card("Funcionou no mouse", "5 perfis gravados no próprio mouse, desligar/religar as luzes, DPI único e loading de 6 s."),
            card("Funcionou com o app ligado", "Brasil e Avaí alternando cores: quem troca é o app, gravando na memória a cada troca."),
            card("Não deu no mouse", "Cor diferente por LED (só existe uma cor por perfil) e laranja no modo respirar (puxa p/ amarelo)."),
            card("Não deu no teclado", "No HyperX Mars as cores mudam dentro do firmware pelo Fn. Nada passa pelo USB para copiar."),
        ],
    },
    # ---------------- Parte B ----------------
    {
        "section": "Parte B · Engenharia reversa",
        "title": "O que é engenharia reversa",
        "lead": "Descobrir como algo funciona observando o comportamento, sem ter o projeto ou o código-fonte.",
        "cards": [
            card("Usos legítimos", "Interoperabilidade (fazer funcionar em outro sistema), pesquisa de segurança, manutenção e estudo."),
            card("Onde QA já faz isso", "Teste caixa-preta, exploratório e de API sem documentação: entrada conhecida, saída observada."),
            card("Limites", "Use em dispositivos e sistemas seus. Leia termos de uso e licença e confira a lei do seu país."),
            card("O que não é", "Burlar proteção de cópia, invadir sistema de terceiros ou distribuir firmware alheio."),
        ],
    },
    {
        "section": "Parte B · Engenharia reversa",
        "title": "O método que usamos",
        "lead": "O mesmo ciclo de um bom teste exploratório: hipótese pequena, evidência, registro.",
        "cards": [
            card("1. Observar só lendo", "Listar o dispositivo e as interfaces USB, ler a memória várias vezes e ver se a leitura é estável."),
            card("2. Pesquisar o que já existe", "Projetos abertos (mouse_m908, OpenRGB) já tinham mapeado mouses Redragon parecidos."),
            card("3. Mudar uma coisa por vez", "Gravar um único byte, perguntar o que aconteceu e anotar no log antes do próximo teste."),
            card("4. Confirmar e consolidar", "Reler a memória depois de gravar e só virar botão do app o que foi aprovado no mouse."),
        ],
    },
    {
        "section": "Parte B · Engenharia reversa",
        "title": "O protocolo que descobrimos",
        "lead": "Feature reports HID na interface de fabricante 0xFFA0 do mouse.",
        "prompt": (
            "COMANDOS (só estes saem do app)\n"
            "  F2  ler memória     03 F2 <end_lo> <end_hi> <tamanho>\n"
            "  F3  gravar memória  até 48 bytes por pacote\n"
            "  F5  00 / 01         abrir / fechar a transação de gravação\n"
            "  F1  02 xx           pedir ao firmware que recarregue LED, DPI ou perfil\n"
            "\n"
            "MAPA DA MEMÓRIA (8 KB, 0x0000–0x1FFF)\n"
            "  0x002C              perfil ativo (0–4)\n"
            "  0x0448 + 8×perfil   [?] [R] [G] [B] [modoA] [velocidade] [modoB] [brilho]\n"
            "\n"
            "EFEITOS (modoA, modoB)\n"
            "  fixo 01,02   respirar 01,04   piscar 01,10   onda 02,00   desligado 00,00"
        ),
    },
    {
        "section": "Parte B · Engenharia reversa",
        "title": "Teste com uma pessoa no circuito",
        "lead": "O oráculo do teste era o olho humano: só quem via o mouse sabia se tinha dado certo.",
        "cards": [
            card("O app pergunta", "Depois de cada gravação: ficou fixo, respira, pisca, troca suave, apagou ou nada mudou?"),
            card("O log registra", "Cada pacote enviado e recebido, cada resposta e cada nota ficaram no sessao.log."),
            card("A cor engana", "O LED muda muito com pouco vermelho: #1400FF saía azul, #1C00FF roxo e #1800FF luz negra."),
            card("Ligação com a CTFL", "Teste exploratório baseado em sessão, oráculo humano e evidência rastreável de cada achado."),
        ],
    },
    # ---------------- Parte C ----------------
    {
        "section": "Parte C · Segurança",
        "title": "As travas que colocamos no código",
        "lead": "Mexer na memória de um aparelho exige defesas antes da primeira gravação.",
        "cards": [
            card("Lista de comandos permitidos", "Só F1, F2, F3 e F5 saem do app. Comandos de firmware ou bootloader são recusados."),
            card("Backup e releitura", "Backup completo antes da 1ª gravação e releitura depois de cada uma, conferindo byte a byte."),
            card("Faixas seguras", "DPI fora de 1–400 é recusado. Perfis só de 0 a 4. Valores inválidos nem chegam ao mouse."),
            card("Só para esta máquina", "Servidor ouvindo apenas em 127.0.0.1 e recusa de pedidos vindos de outros sites (Origin)."),
        ],
    },
    {
        "section": "Parte C · Segurança",
        "title": "Os sustos de verdade",
        "lead": "Quatro problemas reais da sessão. Todos foram percebidos e corrigidos, mas ensinam muito.",
        "cards": [
            card("Backup corrompido", "O primeiro backup veio errado e só vimos depois. Backup que nunca foi conferido não é garantia."),
            card("Teclado travado", "O hidapi abre em modo exclusivo no Mac. O ajudante segurou todas as teclas até ser parado."),
            card("Bug que gravou lixo", "Uma animação continuou rodando escondida e deixou bytes inválidos no perfil 2. Corrigido."),
            card("Root esquecido", "Apagar os arquivos do ajudante não parou o processo com sudo. Foi preciso encerrá-lo à mão."),
        ],
    },
    {
        "section": "Parte C · Segurança",
        "title": "Bug: o mouse volta ao efeito de fábrica",
        "lead": "De vez em quando a cor escolhida some e o mouse passa a rodar um efeito de cores do próprio chip.",
        "cards": [
            card("Evidência", "Os backups mostram memória intacta: só o efeito do perfil virou onda (02 08 00). A cor continua lá."),
            card("Quem grava", "O firmware. Em 21/12 e 22/12 não havia gravação do app no log desde a última escolha."),
            card("Teste no mouse real", "Um toque no botão de LED é só prévia: volta sozinho, mesmo sem o guardião. Causa: outro gatilho."),
            card("Ainda em aberto", "Candidatos: reboot ou sono do Mac. Teste: ler, reiniciar sem tocar no mouse, ler de novo."),
        ],
    },
    {
        "section": "Parte C · Segurança",
        "title": "A prova estava nos backups",
        "lead": "Registro de LED: [?] [R] [G] [B] [modoA] [velocidade] [modoB] [brilho]. Horário local.",
        "prompt": (
            "QUANDO        PERFIL  REGISTRO                  QUEM MUDOU\n"
            "18/12 14:59   0       80 ff 45 00 01 02 02 03   app (fixo)\n"
            "18/12 15:02   0       80 ff 45 00 02 08 00 03   pessoa, botões do mouse\n"
            "18/12 17:14   0       80 ff 45 00 01 08 02 03   app (fixo)\n"
            "21/12 11:56   0       80 ff 45 00 02 08 00 03   firmware\n"
            "22/12 09:46   0 e 2   .. .. .. .. 02 08 00 03   firmware\n"
            "\n"
            "• a cor (RGB) continua gravada: o modo onda só a ignora\n"
            "• toque no botão de LED com o guardião desligado: volta sozinho\n"
            "• falta isolar o reboot: ler, reiniciar sem tocar, ler de novo"
        ),
    },
    {
        "section": "Parte C · Segurança",
        "title": "A correção: guardião de cores",
        "lead": "Não depende de saber o gatilho: o app guarda o que você escolheu e confere a memória.",
        "cards": [
            card("Lembrar", "Cada cor gravada pelo app vai para estado.json. É a referência do que o mouse deve ter."),
            card("Conferir", "A cada 30 s lê 40 bytes (só leitura). Se um perfil divergir, regrava só ele e loga [GUARDA]."),
            card("Ao ligar o Mac", "Confere na hora e retoma a animação. No mouse real, corrigiu 3 perfis na 1ª conferência."),
            card("Testado", "100 testes (100% de cobertura) e 8 de interface no Chrome reproduzem o bug e a correção."),
        ],
    },
    {
        "section": "Parte C · Permissões do sistema",
        "title": "Como o macOS protege o que é sensível",
        "lead": "Em Ajustes do Sistema › Privacidade e Segurança, cada app precisa de autorização explícita.",
        "cards": [
            card("Monitoramento de Entrada", "Permite ler o que você digita em qualquer app. É exatamente o que um keylogger precisa."),
            card("Acessibilidade", "Permite controlar o computador: clicar, digitar e ler a tela de outros apps."),
            card("Acesso Total ao Disco", "Libera e-mails, mensagens, histórico do navegador e backups de outros apps."),
            card("Automação e Gravação de Tela", "Um app comandando outro (Apple Events) e capturando tudo o que aparece na tela."),
        ],
    },
    {
        "section": "Parte C · Permissões do sistema",
        "title": "O que o macOS fez no nosso experimento",
        "lead": "Mouse e teclado usam o mesmo protocolo USB (HID), mas recebem tratamentos diferentes.",
        "cards": [
            card("Mouse liberado", "A interface 0xFFA0 é de fabricante, não de teclado. Abriu como usuário comum, sem senha."),
            card("Teclado bloqueado", "Sem root, o macOS respondeu: privilege violation (0xE00002C1). Teclado é dado sensível."),
            card("Root abre tudo", "Com sudo o teclado abriu, e um escutador passou a ver as teclas apertadas. Poder demais."),
            card("Serviço sem pedir nada", "O LaunchAgent sobe no login e reinicia se cair. Instalar não exigiu permissão especial."),
        ],
    },
    {
        "section": "Parte C · Permissões do sistema",
        "title": "Declarar não é ganhar permissão",
        "lead": "O atalho da Mesa é um applet AppleScript. O Info.plist dele traz textos que o macOS mostra ao pedir acesso.",
        "cards": [
            card("O que está declarado", "Câmera, microfone, contatos, fotos, calendário, lembretes, HomeKit, Siri e Apple Events."),
            card("O que isso significa", "É o modelo padrão do Editor de Scripts. A janela só aparece se o script tentar usar o recurso."),
            card("O que o script faz", "Duas linhas: liga o serviço com launchctl e abre http://127.0.0.1:8711 no navegador."),
            card("A lição", "Leia o pedido antes de clicar em Permitir: quem pede microfone para abrir um site merece suspeita."),
        ],
    },
    # ---------------- Parte D ----------------
    {
        "section": "Parte D · Riscos e cuidados",
        "title": "Riscos de dar permissão demais",
        "lead": "Cada permissão é uma porta. O risco cresce com o tempo em que ela fica aberta.",
        "cards": [
            card("Inutilizar o aparelho", "Um comando de firmware enviado às cegas pode deixar o periférico sem funcionar e sem volta."),
            card("Capturar dados", "Root mais acesso ao teclado é um keylogger. Durante a escuta, não digite senhas."),
            card("Persistência esquecida", "Serviços com KeepAlive e processos root continuam rodando depois que o teste acaba."),
            card("Desgaste e ataque web", "Gravar a cada 2 s = ~1.800 gravações/h no chip. Sem checar a origem, um site mandaria comandos."),
        ],
    },
    {
        "section": "Parte D · Governança",
        "title": "Governança: regras antes do experimento",
        "lead": "Governança é decidir antes quem pode o quê, por quanto tempo e com que registro.",
        "cards": [
            card("Menor privilégio", "Comece sem sudo. Root só sob demanda, numa janela de Terminal, encerrado com Ctrl+C."),
            card("Inventário", "Anote o que foi instalado: serviços, apps autorizados, permissões dadas e como remover cada um."),
            card("Critério de parada", "Defina quando parar. No teclado, paramos quando o próximo passo seria gravar às cegas."),
            card("Rastreabilidade", "Log de cada pacote, backup datado e código versionado. Dá para auditar e desfazer."),
        ],
    },
    {
        "section": "Parte D · Governança",
        "title": "Governança do agente de IA",
        "lead": "O Claude Code também opera com permissões. Quem decide o limite é você.",
        "cards": [
            card("A senha nunca foi para a IA", "O agente tentou sudo sem senha e falhou. Eu rodei o comando no meu Terminal e digitei a senha."),
            card("Pessoa no circuito", "Foram 48 perguntas: depois de cada teste, eu dizia o que o mouse fez antes do próximo passo."),
            card("Modos de permissão", "Configure o que o agente pode fazer sem pedir e o que sempre exige aprovação humana."),
            card("Revisar o que ele diz", "O agente admitiu o erro do modo exclusivo. Confira as conclusões dele com evidência."),
        ],
    },
    {
        "section": "Parte D · Governança",
        "title": "Permissões do Claude Code no experimento",
        "lead": "Modo auto: um classificador decide cada ação. Nenhuma regra fixa salva. 236 ações aceitas, nenhuma recusada.",
        "cards": [
            card("Liberado pelo classificador", "162 comandos Bash, 7 arquivos escritos, 6 buscas na web e 4 subagentes de pesquisa."),
            card("Liberado sem perguntar", "3 leituras de arquivo, 4 paradas de processo do próprio agente e 2 notas na memória dele."),
            card("Ficou com a pessoa", "48 respostas sobre o que o mouse fez depois de cada teste, antes do próximo passo."),
            card("Não liberado", "Senha de admin: sudo -n falhou. Mas o classificador aceitou criar os scripts com sudo."),
        ],
    },
    {
        "section": "Parte D · Governança",
        "title": "O que cada permissão permitiu fazer",
        "lead": "A mesma sessão, ferramenta por ferramenta. O freio real foi a pessoa conferindo cada teste.",
        "prompt": (
            "Bash            162  achar o mouse (ioreg), criar o venv, testar a API\n"
            "                     com curl, instalar o serviço com launchctl\n"
            "Write             7  criar server.py, index.html e os scripts\n"
            "WebSearch         6  pesquisar mouse_m908, OpenRGB e o teclado HyperX\n"
            "Agent             4  subagentes pesquisando em paralelo\n"
            "Read              3  ler arquivos do laboratório (liberado pelo modo)\n"
            "TaskStop          4  parar processos que o próprio agente iniciou\n"
            "Write/Edit mem.   2  anotar o mapa do mouse na memória do agente\n"
            "AskUserQuestion  48  a pessoa responde, uma vez cada\n"
            "\n"
            "sudo                 negado pela senha e pelo macOS, não pelo agente\n"
            "Permissões do macOS  nenhuma pedida: o mouse abre como usuário comum"
        ),
    },
    {
        "section": "Parte D · Governança",
        "title": "Regras salvas no repositório",
        "lead": "O .claude/settings.json do repositório tem 14 regras de aulas anteriores. Valem para qualquer sessão.",
        "cards": [
            card("De onde vieram", "Cliques em 'Sim, não perguntar de novo' na Aula 0.1 e na landing. Não são do mouse."),
            card("Risco alto", "npx firebase * publica sem perguntar. python3 -c ' * roda qualquer código Python."),
            card("Risco médio", "pkill do Chrome fecha todas as janelas. Read em /Applications lê a pasta inteira."),
            card("Regras mortas", "4 regras e 2 pastas extras apontam para um usuário antigo que não existe neste Mac."),
        ],
    },
    {
        "section": "Parte D · Governança",
        "title": "As 14 regras, uma a uma",
        "lead": "Regra exata é segura. Regra com * libera uma família inteira de comandos.",
        "prompt": (
            " 1 curl ... localhost:5173/favicon.svg    checar o favicon    baixo\n"
            " 2 node -e ...package.json scripts        listar scripts      baixo\n"
            " 3 npx firebase *                         inclui deploy       ALTO\n"
            " 4 which wkhtmltopdf *                    ver ferramenta      baixo\n"
            " 5 Read(//Applications/**)                ler apps            médio\n"
            " 6 Chrome headless → PDF da Aula 0.1      caminho antigo      morta\n"
            " 7 rm -f .../ambiente.pdf                 caminho antigo      morta\n"
            " 8 Chrome headless → ambiente.pdf         caminho antigo      morta\n"
            " 9 pkill -f \"Google Chrome\"               fecha tudo          médio\n"
            "10 cp ambiente.pdf → Módulo 0             caminho antigo      morta\n"
            "11 nohup npx vite --port 5173             servidor dev        baixo\n"
            "12 rm -f capturas do Playwright           limpeza             baixo\n"
            "13 python3 -c ' *                         qualquer código     ALTO\n"
            "14 python3 -c \"print(...count(...))\"      contar palavra      baixo"
        ),
    },
    {
        "section": "Parte D · Governança",
        "title": "Checklist: revisar permissões no seu Mac",
        "lead": "Faça ao terminar um experimento e pelo menos uma vez por mês.",
        "prompt": (
            "1. Ajustes do Sistema › Privacidade e Segurança\n"
            "   Monitoramento de Entrada · Acessibilidade · Acesso Total ao Disco · Gravação de Tela\n"
            "   → desmarque o que você não reconhece ou não usa mais\n"
            "\n"
            "2. Serviços que sobem sozinhos\n"
            "   ls ~/Library/LaunchAgents /Library/LaunchAgents /Library/LaunchDaemons\n"
            "   launchctl list | grep -v com.apple\n"
            "\n"
            "3. Processos rodando como root\n"
            "   ps -axo user,pid,command | grep '^root' | grep -v /System/\n"
            "\n"
            "4. Remover um serviço do experimento\n"
            "   launchctl bootout gui/$(id -u)/com.local.m711lab"
        ),
    },
    {
        "section": "Parte D · Governança",
        "title": "Do protótipo a um código confiável",
        "lead": "Depois do experimento, o laboratório ganhou portões automáticos antes de cada commit e PR.",
        "cards": [
            card("Validar toda entrada", "Perfil, cor, efeito e faixas numéricas. Pedido inválido recebe 400 e nada chega ao mouse."),
            card("75 testes, 100% de cobertura", "Unitários, de integração e de segurança, com um mouse simulado. Abaixo de 100%, falha."),
            card("Husky no commit", "gitleaks procura segredos; Ruff, Bandit e pip-audit rodam se o laboratório mudou."),
            card("Actions e Sonar no PR", "Repete tudo, soma o Semgrep e manda a cobertura ao Sonar, que aplica o quality gate."),
        ],
    },
    {
        "section": "Parte D · Riscos e cuidados",
        "title": "E se o app fosse publicado?",
        "lead": "Funcionar no meu mouse não basta. Publicar envolve marca, direitos e responsabilidade.",
        "cards": [
            card("Marca Redragon", "Não usar nome nem logo como identidade do app. Dizer só que é compatível com o M711."),
            card("Direitos autorais", "Não copiamos nem descompilamos o software oficial. Nunca distribuir firmware da marca."),
            card("Licenças", "Se algo vier do mouse_m908 (GPL-3.0), o app vira GPL. O repositório ainda não tem licença."),
            card("Quem usa", "Avisos de risco e garantia, app assinado pela Apple e nada de sudo. Confirme com advogado."),
        ],
    },
    {
        "section": "Parte D · Custo e CodeBurn",
        "title": "CodeBurn: para onde vão os tokens",
        "lead": "Ferramenta open source (MIT) que lê os registros de sessão do Claude Code e mostra o gasto.",
        "cards": [
            card("De onde lê", "Dos arquivos que o Claude Code já grava em ~/.claude/. Não pede conta nem cadastro."),
            card("O que mostra", "Gasto por projeto, modelo, ferramenta, tipo de tarefa e sessão, com painel interativo."),
            card("Achar desperdício", "codeburn optimize aponta onde os tokens foram gastos à toa e sugere como corrigir."),
            card("Cuidado", "É código de terceiros lendo todas as suas sessões, inclusive as de trabalho. Avalie antes."),
        ],
    },
    {
        "section": "Parte D · Custo e CodeBurn",
        "title": "Quanto custou o experimento",
        "lead": "Números calculados a partir do log da sessão de 18/12 (13h27–16h19), não pelo CodeBurn.",
        "cards": [
            card("254 respostas do modelo", "Claude Opus em uma única sessão de cerca de 2h50."),
            card("190 mil tokens gerados", "Código, explicações e o post do LinkedIn. É a parte mais cara por token."),
            card("52,5 milhões de tokens relidos", "Contexto reaproveitado do cache a cada resposta. Sessões longas acumulam muito."),
            card("162 comandos e 48 perguntas", "Cada comando no Terminal e cada confirmação humana aparecem no registro."),
        ],
    },
    {
        "section": "Parte D · Custo e CodeBurn",
        "title": "Comandos do CodeBurn para a aula",
        "lead": "Comandos conferidos na versão 0.7.2. Pede Node.js 22 ou mais recente; confira o repositório.",
        "prompt": (
            "npx codeburn                      # painel interativo, sem instalar\n"
            "npm install -g codeburn           # ou instalar de vez\n"
            "\n"
            "codeburn status                   # hoje, semana e mês numa linha\n"
            "codeburn today                    # painel de hoje\n"
            "codeburn report -p 30days         # últimos 30 dias\n"
            "codeburn report --format json     # mesmo relatório em JSON\n"
            "codeburn report --project garapuvu\n"
            "codeburn export                   # CSV ou JSON (1, 7 e 30 dias)\n"
            "codeburn optimize                 # onde há desperdício de tokens\n"
            "\n"
            "Repositório oficial: github.com/getagentseal/codeburn"
        ),
    },
    {
        "section": "Prática",
        "title": "Atividade: sua própria auditoria",
        "lead": "Em duplas, 20 minutos. Registrem os achados como se fossem um relatório de teste.",
        "cards": [
            card("1. Inventário", "Liste os apps com Monitoramento de Entrada, Acessibilidade e Acesso Total ao Disco."),
            card("2. Persistência", "Rode o checklist de serviços. Algum é de um app que você já desinstalou?"),
            card("3. Leia um pedido", "Abra o Info.plist de um app (Mostrar Conteúdo do Pacote) e compare com o que ele faz."),
            card("4. Critério de parada", "Escreva em 3 linhas quando você pararia um experimento parecido com o do mouse."),
        ],
    },
    {
        "section": "Referências",
        "title": "Para aprofundar",
        "lead": "O código completo do laboratório está no repositório do Projeto Social Garapuvu.",
        "cards": [
            card("Código do experimento", "experimentos-engenharia-reversa/redragon-m711-lab/ — código, testes, SEGURANCA.md e PUBLICACAO.md."),
            card("Projetos abertos", "github.com/dokutan/mouse_m908 · gitlab.com/CalcProgrammer1/OpenRGB · github.com/libusb/hidapi"),
            card("Privacidade no macOS", "Guia de Segurança da Plataforma Apple: support.apple.com/guide/security"),
            card("Custo de IA", "github.com/getagentseal/codeburn · Aula B5 (Segurança de software) deste módulo."),
        ],
    },
    {
        "kind": "closing",
        "eyebrow": "ENCONTRO 20 · ÚLTIMA AULA DE 2026",
        "title": "Obrigado, turma Garapuvu!",
        "lead": "Vinte encontros aprendendo qualidade juntos.",
        "note": "Obrigado a cada aluno, aluna, colega e parceiro que dedicou seu tempo a aprender e ensinar QA neste ano. Boas festas, e nos vemos em 2027!\nDouglas Adriano Queiroz",
    },
]


def main() -> None:
    stem = "AulaB7_Engenharia_Reversa_Seguranca_e_Governanca"
    pptx = ROOT / f"{stem}.pptx"
    pdf = ROOT / f"{stem}.pdf"
    engine.pptx_package(PAGES, pptx, LABEL, module_label=MODULE)
    engine.create_pdf(PAGES, LABEL, pdf, module_label=MODULE)
    print(f"{pptx.name}: {len(PAGES)} slides")
    print(f"{pdf.name}: exportado")


if __name__ == "__main__":
    main()
