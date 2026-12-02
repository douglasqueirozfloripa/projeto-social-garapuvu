#!/usr/bin/env python3
"""Gera os materiais editáveis do Módulo 5 sem dependências externas."""

from __future__ import annotations

import json
import subprocess
import tempfile
import zipfile
from pathlib import Path


ROOT = Path(__file__).resolve().parent
EMU = 914400
WIDTH, HEIGHT = 13.333333, 7.5
NAVY = "0E1F38"
INK = "1B3357"
GOLD = "F2B705"
PAPER = "FBF7EE"
PAPER_DIM = "F0E9DA"
GREEN = "3E6B4F"
MUTED = "5B4636"
WHITE_KEYS = [
    ("C", "Dó"),
    ("D", "Ré"),
    ("E", "Mi"),
    ("F", "Fá"),
    ("G", "Sol"),
    ("A", "Lá"),
    ("B", "Si"),
]
BLACK_KEYS = [
    (1, 1, "Dó♯", "Ré♭"),
    (3, 2, "Ré♯", "Mi♭"),
    (6, 4, "Fá♯", "Sol♭"),
    (8, 5, "Sol♯", "Lá♭"),
    (10, 6, "Lá♯", "Si♭"),
]
NOTE_INDEX = {
    "C": 0, "B#": 0,
    "C#": 1, "DB": 1,
    "D": 2,
    "D#": 3, "EB": 3,
    "E": 4, "FB": 4,
    "E#": 5, "F": 5,
    "F#": 6, "GB": 6,
    "G": 7,
    "G#": 8, "AB": 8,
    "A": 9,
    "A#": 10, "BB": 10,
    "B": 11, "CB": 11,
}


def card(title: str, text: str) -> dict[str, str]:
    return {"title": title, "text": text}


BOOK = [
    {
        "kind": "cover",
        "eyebrow": "PROJETO SOCIAL GARAPUVU · TRILHA ANUNCIADA PARA 2027",
        "title": "Garapuvu SoundLab",
        "lead": "Produção Musical com IA e Visão de QA",
        "note": "Primeiro e-book do Projeto Social Garapuvu: do primeiro compasso à escuta crítica, música, tecnologia e qualidade em uma trilha gratuita.",
    },
    {
        "section": "Boas-vindas",
        "title": "Uma nova trilha começa a ganhar forma",
        "lead": "Em 2027, o Projeto Social Garapuvu amplia sua jornada de aprendizagem para a produção musical.",
        "cards": [
            card("Aprender fazendo", "Um piloto original de reggae será o laboratório para explorar composição, arranjo, gravação e revisão."),
            card("IA com intenção", "Ferramentas como Claude podem apoiar ideias, organização e documentação. A autoria, a escuta e as decisões continuam humanas."),
            card("Qualidade também é música", "Vamos aplicar raciocínio de QA a requisitos, fluxos, interface, arquivos, acessibilidade e critérios de aceite."),
            card("Primeiro e-book", "Material didático e institucional que divulga o Garapuvu e anuncia a trilha de 2027. Calendário e ferramentas serão definidos com a turma."),
        ],
    },
    {
        "section": "Boas-vindas",
        "title": "Sugestões de nome para a trilha",
        "lead": "Uma identidade que conecta a floração do Garapuvu, experimentação sonora e qualidade.",
        "cards": [
            card("Garapuvu SoundLab", "Curto, memorável e aberto a produção musical, IA e experimentos."),
            card("Som em Teste", "Destaca a ligação entre criação musical e garantia da qualidade."),
            card("Do Ritmo ao Release", "Une o vocabulário musical ao ciclo de desenvolvimento e entrega."),
            card("Nossa proposta", "Garapuvu SoundLab — Produção Musical com IA e Visão de QA. O nome final pode ser escolhido com a turma."),
        ],
    },
    {
        "section": "O projeto-piloto",
        "title": "Uma música, muitas camadas",
        "lead": "O desafio é produzir uma demo original de reggae, com instrumentos, voz principal, segunda voz e backing vocals.",
        "cards": [
            card("Base rítmica", "Bateria e percussões sustentam o pulso; baixo conversa com o bumbo e conduz a harmonia."),
            card("Harmonia", "Guitarra ou teclado marcam acordes curtos nos contratempos; órgão, piano ou metais podem colorir o arranjo."),
            card("Vozes", "A voz principal conta a história. Segunda voz e coral de apoio reforçam trechos escolhidos sem competir com a letra."),
            card("Entrega", "Uma mix revisada, uma versão estéreo final, materiais de apoio e evidências dos testes realizados."),
        ],
    },
    {
        "section": "Fundamentos de áudio",
        "title": "O que percebemos quando ouvimos",
        "lead": "Som é vibração que se propaga. Na música, percebemos diferentes características ao mesmo tempo.",
        "cards": [
            card("Frequência · altura", "Relaciona-se à percepção de grave ou agudo. Mais ciclos por segundo geralmente percebemos como som mais agudo."),
            card("Amplitude · intensidade", "Relaciona-se ao nível do sinal e à percepção de volume. Volume percebido também depende do ouvido e do contexto."),
            card("Timbre · identidade", "Ajuda a distinguir fontes sonoras mesmo tocando a mesma nota: voz, baixo, guitarra ou teclado."),
            card("Duração · envelope", "Descreve como o som começa, se mantém e termina. O envelope ADSR é um modelo útil para estudar isso."),
        ],
    },
    {
        "section": "Fundamentos de áudio",
        "title": "As quatro etapas que você estava lembrando",
        "lead": "A sigla é ADSR: Attack, Decay, Sustain e Release. É um envelope, não uma lista universal dos “quatro pilares da música”.",
        "cards": [
            card("A · Attack", "Tempo para o som sair do silêncio e chegar ao nível inicial. Um ataque curto soa imediato; um longo, gradual."),
            card("D · Decay", "Queda do pico inicial até o nível de sustentação. Não é necessariamente o fim do som."),
            card("S · Sustain", "Nível mantido enquanto a nota ou evento continua ativo. É um nível, não uma duração."),
            card("R · Release", "Tempo para o som desaparecer depois que a nota é solta ou o evento termina."),
        ],
    },
    {
        "section": "Fundamentos de música",
        "title": "Notas, semitons e oitavas",
        "lead": "Uma nota musical nomeia uma altura. No sistema de 12 sons igualmente espaçados da música ocidental, cada passo adjacente é um semitom.",
        "cards": [
            card("Nomes das notas", "Dó, Ré, Mi, Fá, Sol, Lá, Si — em cifras: C, D, E, F, G, A, B."),
            card("Semitom e tom", "Mi–Fá e Si–Dó são semitons naturais. Dó–Ré, por exemplo, equivale a dois semitons: um tom."),
            card("Sustenido e bemol", "♯ eleva uma nota em um semitom; ♭ abaixa um semitom. A grafia depende do contexto harmônico."),
            card("Oitava", "Ao dobrar a frequência, percebemos a mesma classe de nota mais aguda. A numeração de oitavas pode variar entre sistemas."),
        ],
    },
    {
        "section": "Fundamentos de música",
        "title": "Escalas: um mapa de notas",
        "lead": "Uma escala organiza notas em uma sequência. Ela oferece um vocabulário, não uma regra que determine toda melodia.",
        "keyboard_note": "Dó maior · teclas douradas: Dó, Ré, Mi, Fá, Sol, Lá e Si. Entre Mi–Fá e Si–Dó há um semitom.",
        "keyboard": [
            {"label": "Dó maior", "notes": ["C", "D", "E", "F", "G", "A", "B"], "color": "F2B705"}
        ],
    },
    {
        "section": "Fundamentos de música",
        "title": "Acordes no teclado: duas tríades",
        "lead": "Tríade maior: fundamental, terça maior e quinta justa. Tríade menor: fundamental, terça menor e quinta justa.",
        "keyboard_note": "C = Dó–Mi–Sol. Am = Lá–Dó–Mi. Toque as teclas destacadas juntas; depois compare cada acorde pelo ouvido.",
        "keyboard": [
            {"label": "C maior", "notes": ["C", "E", "G"], "color": "F2B705"},
            {"label": "A menor", "notes": ["A", "C", "E"], "color": "3E6B4F"},
        ],
    },
    {
        "section": "Fundamentos de música",
        "title": "Um ciclo harmônico para experimentar",
        "lead": "Rascunho em Sol maior: G | C | D | C. Compare as notas de cada acorde no teclado.",
        "keyboard_note": "G = Sol–Si–Ré · C = Dó–Mi–Sol · D = Ré–Fá♯–Lá. Fá♯ é a tecla preta entre Fá e Sol.",
        "keyboard": [
            {"label": "G", "notes": ["G", "B", "D"], "color": "F2B705"},
            {"label": "C", "notes": ["C", "E", "G"], "color": "3E6B4F"},
            {"label": "D", "notes": ["D", "F#", "A"], "color": "E08A00"},
            {"label": "C", "notes": ["C", "E", "G"], "color": "3E6B4F"},
        ],
    },
    {
        "section": "Ritmo e groove",
        "title": "Pulso, compasso, subdivisão e andamento",
        "lead": "O ritmo organiza eventos no tempo. Estas palavras descrevem aspectos diferentes do mesmo fluxo musical.",
        "cards": [
            card("Pulso", "Batida regular que sentimos como referência para acompanhar a música."),
            card("Andamento · BPM", "Batidas por minuto. A demo pode começar em 76 BPM; isso é uma escolha de trabalho, não uma regra do reggae."),
            card("Compasso 4/4", "Quatro pulsações por compasso; muito comum na música popular, mas não obrigatório."),
            card("Subdivisão", "Divisões do pulso — por exemplo, colcheias. Alterar a subdivisão muda o balanço sem necessariamente mudar o BPM."),
        ],
    },
    {
        "section": "Ritmo e groove",
        "title": "O contratempo no reggae",
        "lead": "O “skank” costuma destacar acordes curtos nos contratempos. Há muitas variações: escute, experimente e não transforme o exemplo em receita.",
        "cards": [
            card("Guitarra ou teclado", "Teste ataques curtos entre pulsos ou nos tempos fracos. Deixe espaço entre os golpes."),
            card("Baixo", "Crie uma linha com intenção rítmica e melódica. O baixo não precisa apenas repetir a fundamental em todos os tempos."),
            card("Bateria", "Experimente uma levada com espaço e acentos próprios. O padrão “one drop” é uma referência, não um requisito."),
            card("Teste de escuta", "Grave duas versões e compare pulso, balanço, clareza do vocal e espaço para cada instrumento."),
        ],
    },
    {
        "section": "Arranjo",
        "title": "Arranjo é decidir quem faz o quê",
        "lead": "A mesma harmonia pode soar íntima, cheia, dançante ou contemplativa dependendo da distribuição das partes.",
        "cards": [
            card("Função", "Defina o papel de cada parte: pulso, fundamento, harmonia, melodia, textura ou resposta vocal."),
            card("Espaço", "Se todos tocam o tempo todo, nada se destaca. Use pausas, entradas graduais e contrastes."),
            card("Registro", "Evite que baixo, guitarra e teclado ocupem sempre a mesma região e a mesma função."),
            card("Intenção", "Pergunte o que cada camada acrescenta à música. Se não há resposta clara, experimente removê-la."),
        ],
    },
    {
        "section": "Arranjo",
        "title": "Um mapa possível para a música-piloto",
        "lead": "Use a estrutura como ponto de partida. O grupo pode alterar número de compassos e dinâmica.",
        "cards": [
            card("Intro · 4 compassos", "Apresente a harmonia e o groove com poucas camadas."),
            card("Verso · 8 compassos", "Abra espaço para a voz principal e mantenha o arranjo enxuto."),
            card("Refrão · 8 compassos", "Acrescente segunda voz e backing vocals em frases escolhidas."),
            card("Ponte e saída", "Retire ou transforme elementos; feche com final combinado, não apenas cortando o áudio."),
        ],
    },
    {
        "section": "Vozes",
        "title": "Voz principal, segunda voz e coral",
        "lead": "Camadas vocais funcionam quando cada uma tem uma intenção clara e pode ser ouvida sem encobrir a mensagem.",
        "cards": [
            card("Voz principal", "Conduz letra e melodia. Priorize inteligibilidade, expressão e uma tomada consistente."),
            card("Segunda voz", "Cria uma linha complementar. Teste uníssono, oitava ou notas compatíveis com o acorde."),
            card("Backing vocal", "Responde, sustenta ou reforça um trecho. Entradas seletivas costumam dar mais impacto."),
            card("Consentimento", "Use vozes gravadas com autorização. Não imite nem clone a voz de alguém sem consentimento explícito."),
        ],
    },
    {
        "section": "IA como apoio",
        "title": "O papel de Claude no processo",
        "lead": "Claude pode ajudar a pensar e documentar. É um assistente textual — não substitui GarageBand nem gera uma gravação vocal por conta própria.",
        "cards": [
            card("Ideias", "Peça alternativas de estrutura, perguntas para ensaio ou formas de explicar conceitos musicais."),
            card("Organização", "Transforme decisões da equipe em mapa de faixas, checklist ou critérios de aceite."),
            card("Revisão", "Peça para apontar ambiguidades e riscos em um plano. Confirme fatos e teste cada sugestão."),
            card("Limites e cuidado", "Não envie dados pessoais ou gravações privadas sem consentimento e autorização para o serviço utilizado."),
        ],
    },
    {
        "section": "Produção no GarageBand",
        "title": "Organize o projeto antes de gravar",
        "lead": "No GarageBand para Mac, a versão e os recursos disponíveis podem variar. Confirme o guia oficial da versão usada na aula.",
        "cards": [
            card("Nome e versões", "Use um nome simples para o projeto. Salve versões claras: rascunho, revisão e entrega."),
            card("Faixas nomeadas", "Dê nomes explícitos às faixas e agrupe instrumentos e vozes de modo que outra pessoa entenda."),
            card("Referência", "Registre andamento, compasso, tonalidade provisória e estrutura combinada pelo grupo."),
            card("Backup", "Mantenha uma cópia do projeto e dos arquivos de áudio em local autorizado; não dependa de uma única cópia."),
        ],
    },
    {
        "section": "Produção no GarageBand",
        "title": "Mapa inicial de faixas",
        "lead": "Uma organização possível para tornar a sessão legível e facilitar a revisão.",
        "cards": [
            card("01 · Bateria", "Kick, caixa/rim e pratos/percussões podem ficar em faixas separadas se isso ajudar o controle."),
            card("02 · Baixo", "Registre a linha e confira alinhamento rítmico e relação com a bateria."),
            card("03 · Harmonia", "Guitarra de contratempo e teclado/órgão em faixas distintas."),
            card("04 · Vozes", "Principal, segunda voz, backing vocal A/B — identifique dobragens e tomadas escolhidas."),
        ],
    },
    {
        "section": "Produção no GarageBand",
        "title": "Gravar é um ciclo, não um clique",
        "lead": "Prepare a sessão, capture uma tomada, escute, anote e faça uma nova tentativa quando houver um motivo claro.",
        "cards": [
            card("Antes", "Confira entrada selecionada, monitoramento, nível sem clipping, ruído ambiente e uma breve passagem."),
            card("Durante", "Registre uma parte por vez e use contagem/guia rítmica se a pessoa achar útil."),
            card("Depois", "Escute início, meio e fim. Marque ruído, cortes, desencontro, clipping e escolhas de performance."),
            card("Decisão", "Guarde takes alternativos até a equipe aprovar a seleção. Não apague material original sem backup."),
        ],
    },
    {
        "section": "Mixagem",
        "title": "Mixagem e masterização não são a mesma etapa",
        "lead": "A mix equilibra as faixas entre si. A masterização prepara a mix estéreo para a entrega pretendida.",
        "cards": [
            card("Mixagem", "Ajuste volumes, panorama, equalização e efeitos para que as partes funcionem juntas."),
            card("Masterização", "Avalia a mix final e prepara uma versão de entrega consistente; não corrige magicamente uma mix desequilibrada."),
            card("Escuta de referência", "Compare em volume moderado e em mais de um sistema de reprodução disponível."),
            card("Sem promessa mágica", "Não existe um único preset que transforme qualquer gravação em som profissional."),
        ],
    },
    {
        "section": "Mixagem",
        "title": "Equalização: ouvir antes de cortar",
        "lead": "EQ altera o balanço de frequências. A decisão deve resolver um problema percebido, não seguir uma tabela rígida.",
        "cards": [
            card("Graves", "Podem carregar fundamentais e ruído de manuseio. Confira conflitos entre bumbo e baixo."),
            card("Médios", "Trazem corpo e inteligibilidade. Mudanças pequenas podem alterar muito a presença de voz e instrumentos."),
            card("Agudos", "Ajudam a perceber ataque e brilho; excesso pode tornar o som áspero ou cansativo."),
            card("Método", "Faça uma alteração por vez, compare com bypass em volume equivalente e reverta se não melhorar."),
        ],
    },
    {
        "section": "Mixagem",
        "title": "Nível, panorama e dinâmica",
        "lead": "Uma mix confiável nasce de decisões pequenas, comparáveis e reversíveis.",
        "cards": [
            card("Balanço", "Comece pelos volumes. A voz principal deve ser entendida sem que a base perca intenção."),
            card("Panorama", "Posicione elementos no campo estéreo com moderação; mantenha compatibilidade ao ouvir em mono."),
            card("Dinâmica", "Compressão reduz variação de nível segundo parâmetros definidos. Ouça o resultado e preserve transientes."),
            card("Efeitos", "Reverb e delay podem criar espaço; confira se não escondem articulação nem acumulam excesso."),
        ],
    },
    {
        "section": "Entrega",
        "title": "Exportar e revisar o arquivo final",
        "lead": "A entrega precisa ser identificável, reproduzível e validada — não basta o botão de exportação ter funcionado.",
        "cards": [
            card("Configuração", "Defina formato, qualidade e destino de acordo com o objetivo combinado e os recursos da versão."),
            card("Nome", "Inclua projeto, versão e data de forma legível. Evite substituir o master aprovado por acidente."),
            card("Reprodução", "Abra o arquivo exportado em outro player e confira início, fim, canais, silêncio inesperado e distorção."),
            card("Evidência", "Registre versão exportada, configuração usada, responsável e resultado da verificação."),
        ],
    },
    {
        "section": "QA na produção musical",
        "title": "Traduzindo qualidade em critérios observáveis",
        "lead": "Qualidade não é “gostei/não gostei” apenas: combinar critérios torna a revisão mais justa e repetível.",
        "cards": [
            card("Requisito", "Exemplo: a letra principal deve permanecer inteligível no refrão."),
            card("Critério de aceite", "Descreva como verificar, em qual trecho e em que condições de escuta."),
            card("Risco", "Ruído, clipagem, faixa ausente ou versão errada podem comprometer a entrega inteira."),
            card("Evidência", "Anote o trecho, a condição, o resultado e a decisão; diferencie fato técnico de preferência estética."),
        ],
    },
    {
        "section": "QA na produção musical",
        "title": "Rastreabilidade do piloto",
        "lead": "Conecte intenção, execução e verificação para saber o que foi atendido e o que ainda precisa de decisão.",
        "cards": [
            card("Requisito", "Ex.: R-01 — a demo contém bateria, baixo, harmonia, voz principal e camadas de apoio aprovadas."),
            card("Faixa/decisão", "Relacione cada requisito às faixas, trechos e decisões documentadas."),
            card("Teste", "Ex.: T-01 — escutar o refrão com e sem backing vocals e confirmar clareza da voz principal."),
            card("Resultado", "Passou, falhou ou bloqueado; inclua evidência e responsável pelo próximo passo."),
        ],
    },
    {
        "section": "QA na produção musical",
        "title": "Camadas de teste para áudio e interface",
        "lead": "Use o nível de teste adequado ao objeto. Um áudio exportado e uma interface de app não se validam do mesmo jeito.",
        "cards": [
            card("Faixa", "Revisão isolada: ruído, cortes, clipping, início/fim e identidade da parte."),
            card("Mix", "Revisão integrada: balanço, mascaramento, inteligibilidade, transições e reprodução estéreo/mono."),
            card("Arquivo", "Valide formato, nome, reprodução, canais, duração e versão aprovada."),
            card("Interface", "Para um protótipo web próprio: fluxo, estados, acessibilidade e testes E2E. Não confundir com testar internamente GarageBand."),
        ],
    },
    {
        "section": "QA na produção musical",
        "title": "POC de testes de interface: escopo honesto",
        "lead": "Playwright automatiza interfaces web. Não é a ferramenta para automatizar a interface nativa do GarageBand.",
        "cards": [
            card("Alvo da POC", "Uma interface web do projeto, por exemplo, um catálogo de faixas, player demonstrativo ou checklist de sessão."),
            card("Teste E2E", "Abrir a página, selecionar uma faixa, reproduzir/pausar um áudio de teste e conferir estado e mensagens acessíveis."),
            card("Critérios", "Controles têm nomes acessíveis, estados visíveis, teclado funcional e comportamento responsivo."),
            card("Limite", "A POC testa o nosso protótipo. A produção no GarageBand é revisada por observação e checklist, sem afirmar cobertura da aplicação."),
        ],
    },
    {
        "section": "QA na produção musical",
        "title": "Acessibilidade e usabilidade também contam",
        "lead": "Uma boa experiência reduz barreiras para aprender, produzir e revisar em conjunto.",
        "cards": [
            card("Percepção", "Não use apenas cor para comunicar estado. Ofereça rótulos, contraste e alternativas ao conteúdo visual."),
            card("Operação", "Verifique foco e navegação por teclado no protótipo web; comandos da DAW podem variar por versão."),
            card("Compreensão", "Use nomes consistentes, mensagens claras e instruções em linguagem simples."),
            card("Participação", "Combine volume confortável, pausas, consentimento para gravação e formas alternativas de contribuir."),
        ],
    },
    {
        "section": "QA na produção musical",
        "title": "Checklist de aceite da demo",
        "lead": "A equipe define os valores finais em aula. Esta lista oferece uma primeira base verificável.",
        "cards": [
            card("Composição", "Estrutura, tonalidade provisória, andamento e créditos registrados e aprovados pelo grupo."),
            card("Sessão", "Faixas identificadas; takes escolhidos; projeto salvo e cópia de segurança verificada."),
            card("Áudio", "Sem corte acidental ou distorção não intencional; vozes e instrumentos audíveis no contexto."),
            card("Entrega", "Arquivo final abre, toca até o fim, corresponde à versão aprovada e tem nome e formato acordados."),
        ],
    },
    {
        "section": "QA na produção musical",
        "title": "Métricas úteis sem reduzir música a números",
        "lead": "Métricas ajudam a acompanhar o processo; não substituem a escuta crítica nem o julgamento artístico.",
        "cards": [
            card("Cobertura", "Requisitos atendidos / requisitos acordados. Registre os que foram adiados ou dispensados."),
            card("Defeitos por etapa", "Classifique ocorrências por gravação, edição, mix, exportação ou interface."),
            card("Retrabalho", "Conte revisões motivadas por requisito faltante, erro técnico ou decisão estética reaberta."),
            card("Experiência", "Colete feedback acessível e voluntário; não transforme opinião individual em medida universal."),
        ],
    },
    {
        "section": "Trilha 2027",
        "title": "Percurso sugerido em oito encontros",
        "lead": "Uma proposta inicial para validar com a turma; datas, duração e ferramentas serão definidos na organização do curso.",
        "cards": [
            card("01–02 · Escuta e teoria", "Som, envelope ADSR, notas, escalas, acordes, pulso, compasso e groove."),
            card("03–04 · Composição e arranjo", "Estrutura da demo, funções instrumentais, voz principal, segunda voz e coral."),
            card("05–06 · DAW e produção", "Organização no GarageBand, gravação, edição, mixagem e preparação da entrega."),
            card("07–08 · QA e showcase", "Critérios, testes de áudio e interface web, revisão colaborativa e apresentação do piloto."),
        ],
    },
    {
        "section": "Trilha 2027",
        "title": "Desafio-piloto e entregáveis",
        "lead": "Uma entrega de equipe, construída em versões, com espaço para escolhas criativas e documentação de qualidade.",
        "cards": [
            card("Demo original", "Composição própria em reggae, com partes instrumentais e camadas vocais autorizadas."),
            card("Sessão", "Projeto organizado no GarageBand e arquivos de origem necessários para reabrir o trabalho."),
            card("Pacote de QA", "Requisitos, checklist, casos de teste, evidências e decisões de aceite."),
            card("Apresentação", "Toque a versão aprovada, explique escolhas e compartilhe aprendizados sem expor dados privados."),
        ],
    },
    {
        "section": "Trilha 2027",
        "title": "Avaliar aprendizagem, não um único gosto musical",
        "lead": "Critérios transparentes valorizam processo, colaboração e reflexão, além do resultado sonoro.",
        "cards": [
            card("Conceitos", "Explica e aplica pelo menos um conceito de ritmo, harmonia, arranjo e envelope."),
            card("Processo", "Organiza sessões, comunica decisões e respeita direitos e consentimentos."),
            card("Qualidade", "Usa critérios observáveis, documenta testes e revisa a entrega."),
            card("Reflexão", "Identifica limites, uma melhoria prioritária e algo que aprendeu com o feedback."),
        ],
    },
    {
        "section": "Guia de teclado · para praticar",
        "title": "Mapa cromático de uma oitava",
        "lead": "Use como referência visual: cada tecla adjacente representa um semitom.",
        "keyboard_note": "Teclas pretas podem receber dois nomes conforme a tonalidade: Dó♯/Ré♭, Ré♯/Mi♭, Fá♯/Sol♭, Sol♯/Lá♭ e Lá♯/Si♭.",
        "show_accidentals": True,
        "keyboard": [{"label": "12 sons", "notes": [], "color": "F2B705"}],
    },
    {
        "section": "Guia de teclado · para praticar",
        "title": "Guia duplicável · notas dos acordes",
        "lead": "Imprima ou duplique este mapa para marcar outras tonalidades. As cores indicam as notas de cada tríade.",
        "keyboard_note": "Compare as tríades e localize o Fá♯ no acorde D. A grafia das notas depende da tonalidade e da função harmônica.",
        "show_accidentals": True,
        "keyboard": [
            {"label": "G", "notes": ["G", "B", "D"], "color": "F2B705"},
            {"label": "C", "notes": ["C", "E", "G"], "color": "3E6B4F"},
            {"label": "D", "notes": ["D", "F#", "A"], "color": "E08A00"},
            {"label": "Am", "notes": ["A", "C", "E"], "color": "1B3357"},
        ],
    },
    {
        "section": "Glossário",
        "title": "Glossário essencial · parte 1",
        "lead": "Vocabulário inicial para acompanhar ensaios, sessões e revisões.",
        "cards": [
            card("Acorde", "Conjunto de notas percebido em simultâneo ou como unidade harmônica."),
            card("Arranjo", "Distribuição de partes, funções, entradas e contrastes em uma música."),
            card("BPM / compasso", "Batidas por minuto / organização de pulsos em grupos recorrentes."),
            card("Contratempo / timbre", "Ênfase entre pulsos fortes / qualidade que diferencia fontes sonoras."),
        ],
    },
    {
        "section": "Glossário",
        "title": "Glossário essencial · parte 2",
        "lead": "Termos técnicos de produção e qualidade usados neste e-book.",
        "cards": [
            card("ADSR", "Attack, Decay, Sustain, Release: etapas de um modelo de envelope."),
            card("EQ / mix", "Equalização de frequências / equilíbrio entre as faixas."),
            card("Masterização", "Preparação e verificação da mix estéreo para uma entrega."),
            card("Requisito / evidência", "Necessidade acordada / registro observável do resultado de um teste."),
        ],
    },
    {
        "section": "Referências",
        "title": "Continue estudando",
        "lead": "Consulte referências, compare com a versão das ferramentas usada na aula e valide o que a IA sugerir.",
        "cards": [
            card("GarageBand para Mac", "Manual do usuário da Apple: support.apple.com/guide/garageband/welcome/mac"),
            card("Teoria musical aberta", "Open Music Theory: viva.pressbooks.pub/openmusictheory/"),
            card("Qualidade de software", "Syllabus CTFL 4.0 em português incluído neste repositório."),
            card("Interface e automação", "W3C WCAG: w3.org/TR/WCAG22/ · Playwright: playwright.dev/docs/intro"),
        ],
    },
    {
        "kind": "closing",
        "eyebrow": "PROJETO SOCIAL GARAPUVU · 2027",
        "title": "Criar. Escutar. Testar. Aprender.",
        "lead": "Garapuvu SoundLab — Produção Musical com IA e Visão de QA",
        "note": "Trilha em preparação. Uma música-piloto, muitas vozes e uma comunidade aprendendo em conjunto.",
    },
]


PROMPTS = [
    {
        "kind": "cover",
        "eyebrow": "CADERNO DE PROMPTS · MÓDULO 5",
        "title": "Prompts para o SoundLab",
        "lead": "Modelos separados para aprender, compor, organizar e testar com apoio de IA.",
        "note": "Copie, adapte e valide. Claude apoia a reflexão; não substitui a DAW, a escuta ou a autoria.",
    },
    {
        "section": "Como usar",
        "title": "Antes de enviar um prompt",
        "lead": "Prompts são pontos de partida. Dê contexto, indique limites e confirme cada resposta.",
        "cards": [
            card("Defina o papel", "Diga se quer uma explicação para iniciante, um plano de arranjo, uma revisão ou uma lista de testes."),
            card("Forneça contexto", "Informe objetivo, nível de experiência, instrumentos disponíveis e decisões já tomadas."),
            card("Peça formato", "Solicite tabela, passos ou critérios de aceite para conseguir revisar a resposta."),
            card("Valide", "Compare teoria musical com fontes confiáveis e toda sugestão de áudio com a gravação real."),
        ],
    },
    {
        "section": "Modelo reutilizável",
        "title": "Estrutura base de um bom prompt",
        "lead": "Preencha os campos entre colchetes e acrescente o que a turma decidir.",
        "prompt": """Atue como [papel de apoio], explicando para [público/nível].
Objetivo: [o que queremos decidir ou criar].
Contexto: [estilo, instrumentos, andamento, compasso, tonalidade provisória e restrições].
O que já foi decidido: [decisões aprovadas pela equipe].
Entregue: [formato e nível de detalhe].
Limites: não copie músicas ou letras existentes; não invente capacidades de ferramentas;
se faltar informação, faça perguntas; diferencie fato, sugestão e hipótese.
Critério de revisão: [como vamos verificar a resposta].
Responda em português claro e liste o que a equipe precisa confirmar.""",
    },
    {
        "section": "Apoio complementar",
        "title": "Professor de música para iniciantes",
        "lead": "Use este prompt de apoio antes ou durante qualquer etapa da sequência da primeira música.",
        "prompt": """Explique [conceito musical] para uma pessoa iniciante que está preparando uma demo de reggae.
Use uma analogia curta, depois um exemplo em Dó maior ou Sol maior.
Separe definição, exemplo e exercício de escuta/prática.
Se falar de ADSR, esclareça que é um modelo de envelope do som e descreva Attack, Decay,
Sustain e Release. Não chame isso de “quatro pilares universais da música”.
Não assuma que um padrão é obrigatório em todo reggae.
Termine com três perguntas para eu conferir se entendi.""",
    },
    {
        "section": "Início do projeto",
        "title": "Prompt 0 · iniciar o piloto com a turma",
        "lead": "Use este roteiro na aula para começar o projeto em conjunto, sem antecipar decisões que pertencem aos estudantes.",
        "prompt": """Atue como facilitador de uma turma iniciante no Projeto Social Garapuvu.
Vamos iniciar um piloto de produção musical e QA: uma composição ORIGINAL de reggae,
com instrumentos, voz principal, segunda voz e backing vocals, usando GarageBand para Mac.
Ajude a turma a definir objetivo da sessão, participantes e papéis, escolhas já acordadas,
perguntas em aberto, critérios de sucesso e próximos passos pequenos.
Comece fazendo no máximo cinco perguntas claras; não preencha lacunas por conta própria.
Não copie músicas, letras ou artistas; não clone vozes. Claude é apoio textual, não ferramenta
de gravação. Não implemente plugin nesta etapa; a exploração de plugin fica para a aula.
Ao final, resuma decisões, pendências, riscos e um primeiro checklist para a próxima sessão.""",
    },
    {
        "section": "Sequência da primeira música",
        "title": "Prompt 1 · setup do projeto no GarageBand",
        "lead": "Prepare a sessão a partir das decisões da turma; Claude organiza o plano, mas não opera o app.",
        "prompt": """Vamos preparar a sessão da nossa primeira música no GarageBand para Mac.
Decisões aprovadas no Prompt 0: [cole o resumo].
Versões do macOS e GarageBand, interface de áudio, microfone e fones: [informe ou marque desconhecido].
Crie um checklist de setup: nome e local do projeto, backup, andamento/compasso/tonalidade (use
somente os que foram aprovados), mapa inicial de faixas para bateria, baixo, guitarra/teclas e vozes.
Pergunte o que estiver faltando. Não invente nomes de botões nem afirme que Claude pode configurar
o GarageBand; para instruções dependentes da versão, indique consultar o manual oficial.
Não inclua plugin. Entregue também uma lista breve de decisões ainda pendentes.""",
    },
    {
        "section": "Sequência da primeira música",
        "title": "Prompt 2 · briefing da composição",
        "lead": "Defina o coração da canção antes de pedir letra, melodia ou arranjo.",
        "prompt": """Ajude a turma a criar o briefing de uma música ORIGINAL com influência de reggae.
Parta das decisões aprovadas: [cole o resumo do setup]. Tema/experiência que queremos expressar:
[ideias da turma]. Público e idioma: [preencher]. Restrições e limites: [preencher].
Faça até cinco perguntas curtas se faltar contexto. Depois resuma mensagem central, ponto de vista,
clima emocional, arco entre verso e refrão e palavras/imagens que queremos usar ou evitar.
Não escreva letra ainda, não imite artista nem música conhecida e não trate convenções do gênero
como regras. Deixe explícitas as escolhas que precisam de aprovação da equipe.""",
    },
    {
        "section": "Sequência da primeira música",
        "title": "Prompt 3 · acordes e notas no teclado",
        "lead": "Use os mapas de teclado deste e-book para conferir as notas e sustenidos sugeridos.",
        "prompt": """Com base no briefing aprovado: [cole], proponha duas opções simples de ciclo de acordes
para a nossa música original. Ponto de partida opcional: G | C | D | C; não o imponha se a equipe
escolheu outra tonalidade.
Para cada acorde, liste cifra, notas (em português e cifras), função aproximada e teclas a tocar.
Explique qualquer sustenido ou bemol e indique a tecla equivalente no mapa cromático do e-book.
Mantenha uma opção adequada para iniciantes; confira se a grafia faz sentido na tonalidade.
Entregue uma tabela e um exercício para a turma ouvir cada acorde e escolher.""",
    },
    {
        "section": "Sequência da primeira música",
        "title": "Prompt 4 · letra original",
        "lead": "Escreva somente depois que a turma aprovar tema, estrutura e limites da composição.",
        "prompt": """Componha uma letra ORIGINAL usando o briefing aprovado: [cole].
Estrutura desejada: [verso/refrão/ponte]. Ideia principal: [cole]. Idioma e expressões da turma:
[preencher]. Evite: [preencher].
Escreva uma primeira versão simples de cantar, com frases naturais e refrão memorável sem forçar
rimas. Não use, adapte nem parafraseie letras existentes e não imite artista específico.
Marque sílabas difíceis de cantar e ofereça duas alternativas para cada linha que soar artificial.
Não decida por nós: explique escolhas e peça aprovação antes de seguir para a melodia.""",
    },
    {
        "section": "Sequência da primeira música",
        "title": "Prompt 5 · contorno da melodia",
        "lead": "Transforme letra e harmonia aprovadas em opções cantáveis para experimentar, não em uma gravação final.",
        "prompt": """Use a letra e os acordes aprovados: [cole]. Tonalidade e andamento: [confirmados pela turma].
Voz e extensão confortável informadas voluntariamente: [opcional; se não souber, não estime].
Sugira um contorno melódico inicial para verso e refrão. Descreva movimento (sobe/desce/repete),
acentos de palavras e notas candidatas como graus da escala; se fornecer notas, escreva seus nomes
e confira se pertencem ao acorde/escala indicado. Ofereça alternativa mais simples.
Não alegue gerar ou gravar áudio; peça à turma para cantar, testar no teclado e adaptar ao alcance.
Marque toda hipótese para validação musical humana.""",
    },
    {
        "section": "Composição e arranjo",
        "title": "Prompt 6 · arranjo instrumental da música",
        "lead": "Use o briefing e as escolhas aprovadas nos passos anteriores para organizar as camadas.",
        "prompt": """Ajude nossa equipe iniciante a planejar um arranjo ORIGINAL de reggae.
Briefing, harmonia e forma aprovados: [cole aqui].
Instrumentos disponíveis: bateria/percussão, baixo, guitarra, teclado/órgão e [outros].
Proponha entradas e funções por seção, dinâmica e espaço para as vozes. Inclua uma alternativa
mais enxuta. Trate o contratempo e qualquer padrão de reggae como possibilidade, não regra.
Não imite artista ou faixa. Marque decisões que a equipe precisa testar tocando.
Entregue uma tabela por seção e faixa; não invente recursos específicos do GarageBand.""",
    },
    {
        "section": "Composição e arranjo",
        "title": "Prompt 7 · arranjo de voz principal e coral",
        "lead": "Organize papéis vocais com cuidado, preservando a identidade e o consentimento de cada pessoa.",
        "prompt": """Proponha opções de arranjo vocal para esta composição original: [descreva tom, acordes,
trecho e melodia de referência em texto].
Temos voz principal, uma segunda voz e [número] participantes de backing vocal.
Indique em quais frases considerar uníssono, oitava, notas do acorde ou resposta coral; não invente
notas exatas sem dados suficientes. Sugira um método para testar as harmonias por ouvido e teclado.
Considere a inteligibilidade da letra e deixe a voz principal em primeiro plano.
Não clone, imite nem atribua uma voz real a alguém. Todas as gravações serão autorizadas.
Entregue opções, riscos e perguntas para a equipe decidir.""",
    },
    {
        "section": "Produção",
        "title": "Prompt 8 · gravar e organizar as tomadas",
        "lead": "Passe do arranjo aprovado a gravações identificadas, sem perder as versões anteriores.",
        "prompt": """Crie um roteiro de gravação para o nosso piloto no GarageBand para Mac.
Versão do GarageBand e equipamentos: [informe ou marque como desconhecido].
Mapa aprovado de faixas e vozes: [cole do passo 6/7].
Organize antes/durante/depois: preparação do projeto, teste de sinal, contagem, captura por faixa,
nomeação de takes, escuta e seleção. Inclua como registrar ruído, clipping, cortes e dúvidas.
Não invente nomes de menus nem assuma recursos iguais em todas as versões; sinalize o que deve ser
conferido no manual. Preserve os takes originais e não inclua plugin nesta etapa.
Entregue checklist curto com responsável e evidência por etapa.""",
    },
    {
        "section": "QA",
        "title": "Prompt 9 · mix, exportação e aceite",
        "lead": "Feche o ciclo com uma revisão que separa problemas técnicos de escolhas artísticas.",
        "prompt": """Com base nos requisitos e na versão de mix aprovada: [cole decisões e evidências],
monte uma checklist final de QA para o nosso piloto musical.
Verifique balanço e inteligibilidade por escuta humana, ruídos/cortes/clipping, início e fim,
nome e versão do arquivo, reprodução em outro player e preservação do projeto de origem.
Inclua ID, passo, resultado esperado, evidência e estado (passou/falhou/bloqueado).
Não invente limites universais de loudness, não diga que ouviu áudio se não o analisou e não confunda
preferência estética com defeito técnico. Se faltarem critérios, faça perguntas antes de aprovar.""",
    },
    {
        "section": "QA",
        "title": "Extensão · POC de interface web",
        "lead": "Delimite uma automação E2E para um protótipo próprio, não para a interface nativa do GarageBand.",
        "prompt": """Planeje testes E2E com Playwright para uma interface WEB nossa que apresenta [player/lista
de faixas/checklist]. A interface tem [controles] e [estados esperados].
Proponha cenários por papel acessível (role/name), teclado, estado de reprodução/pausa, mensagens
de erro e viewport responsivo. Use dados de áudio de teste não privados.
Não use seletores frágeis se houver nomes acessíveis. Não afirme que Playwright controla ou testa
internamente o GarageBand. Marque o que exige implementação do protótipo antes do teste.
Entregue cenários e pseudocódigo curto, indicando pré-condições e o resultado esperado.""",
    },
    {
        "section": "Revisão",
        "title": "Extensão · revisão crítica de uma decisão",
        "lead": "Use a IA como interlocutora para encontrar pontos cegos, não como autoridade final.",
        "prompt": """Esta é a decisão que nossa equipe está considerando: [decisão].
Contexto e evidências: [resumo sem dados pessoais].
Aponte: premissas não verificadas, riscos, alternativas de baixo custo e perguntas que faltam.
Separe fatos fornecidos, inferências e sugestões. Não decida por nós se a música “soa bem”.
Indique um experimento curto que ajude a comparar as alternativas e o que observar.
Não invente recursos do GarageBand nem alegue ter ouvido áudio que não foi enviado e analisado
por uma ferramenta compatível. Termine com uma checklist de validação humana.""",
    },
    {
        "section": "Responsabilidade",
        "title": "Privacidade, autoria e direitos",
        "lead": "Proteja pessoas, criações e dados durante o uso de qualquer ferramenta de IA.",
        "cards": [
            card("Consentimento", "Peça autorização antes de gravar, compartilhar ou transformar a voz de alguém."),
            card("Privacidade", "Remova dados pessoais desnecessários e siga as regras da turma e do serviço utilizado."),
            card("Autoria", "Descreva a contribuição da IA e da equipe; não peça cópia de letras, melodias ou arranjos protegidos."),
            card("Verificação", "A IA pode errar teoria ou inventar recurso de software. Confirme em documentação e no projeto real."),
        ],
    },
    {
        "section": "Prática",
        "title": "Como avaliar a resposta do prompt",
        "lead": "Uma resposta útil é específica, verificável, compatível com o objetivo e honesta sobre o que não sabe.",
        "cards": [
            card("Clareza", "A equipe consegue entender o resultado sem adivinhar termos ou decisões?"),
            card("Precisão", "Os conceitos foram conferidos e as sugestões fazem sentido na gravação?"),
            card("Rastreabilidade", "É possível relacionar a sugestão a um requisito ou objetivo do piloto?"),
            card("Revisão", "O que foi aceito, adaptado ou rejeitado — e por quê?"),
        ],
    },
    {
        "kind": "closing",
        "eyebrow": "CADERNO DE PROMPTS · 2027",
        "title": "A IA sugere. A equipe escuta e decide.",
        "lead": "Comece com uma pergunta clara, teste a resposta e mantenha a autoria humana.",
        "note": "Garapuvu SoundLab · Produção Musical com IA e Visão de QA",
    },
]


def xml_esc(value: str) -> str:
    return (
        value.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace('"', "&quot;")
    )


def shape(shape_id: int, name: str, x: float, y: float, w: float, h: float,
          text: str = "", *, fill: str | None = None, color: str = NAVY,
          size: int = 1800, bold: bool = False, font: str = "Arial",
          rounded: bool = False, align: str = "l", tight: bool = False) -> str:
    geom = "roundRect" if rounded else "rect"
    fill_xml = (
        f'<a:solidFill><a:srgbClr val="{fill}"/></a:solidFill>'
        if fill else "<a:noFill/>"
    )
    line = '<a:ln w="6350"><a:noFill/></a:ln>'
    xfrm = (
        f'<a:xfrm><a:off x="{round(x * EMU)}" y="{round(y * EMU)}"/>'
        f'<a:ext cx="{round(w * EMU)}" cy="{round(h * EMU)}"/></a:xfrm>'
    )
    if not text:
        body = "<p:txBody><a:bodyPr/><a:lstStyle/><a:p/></p:txBody>"
    else:
        paragraphs = []
        for line_text in text.split("\n"):
            paragraphs.append(
                f'<a:p><a:pPr algn="{align}"/>'
                f'<a:r><a:rPr lang="pt-BR" sz="{size}" b="{1 if bold else 0}" '
                f'dirty="0"><a:solidFill><a:srgbClr val="{color}"/></a:solidFill>'
                f'<a:latin typeface="{font}"/></a:rPr>'
                f'<a:t xml:space="preserve">{xml_esc(line_text)}</a:t></a:r>'
                f'<a:endParaRPr lang="pt-BR" sz="{size}"/></a:p>'
            )
        insets = 'lIns="0" rIns="0" tIns="0" bIns="0" anchor="ctr"' if tight else (
            'lIns="90000" rIns="90000" tIns="65000" bIns="40000" anchor="t"'
        )
        body = (
            f'<p:txBody><a:bodyPr wrap="square" {insets}><a:normAutofit/></a:bodyPr>'
            '<a:lstStyle/>' + "".join(paragraphs) + "</p:txBody>"
        )
    return (
        f'<p:sp><p:nvSpPr><p:cNvPr id="{shape_id}" name="{xml_esc(name)}"/>'
        f'<p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr>{xfrm}'
        f'<a:prstGeom prst="{geom}"><a:avLst/></a:prstGeom>{fill_xml}{line}'
        f'</p:spPr>{body}</p:sp>'
    )


def slide_xml(
    page: dict,
    number: int,
    total: int,
    book_name: str,
    module_label: str = "Módulo 5",
) -> str:
    is_cover = page.get("kind") in {"cover", "closing"}
    bg = NAVY if is_cover else PAPER
    title_color = PAPER if is_cover else NAVY
    body_color = "DCE6F2" if is_cover else INK
    items: list[str] = []
    next_id = 2

    def add(*args, **kwargs):
        nonlocal next_id
        items.append(shape(next_id, f"Shape {next_id}", *args, **kwargs))
        next_id += 1

    if is_cover:
        add(0.75, 0.65, 8.6, 0.38, page["eyebrow"], color=GOLD, size=1300, bold=True)
        add(0.75, 1.65, 11.6, 1.2, page["title"], color=PAPER, size=3800, bold=True, font="Georgia")
        add(0.8, 3.0, 10.9, 0.85, page["lead"], color=GOLD, size=2500, bold=True)
        add(0.8, 4.55, 9.2, 1.15, page["note"], color="DCE6F2", size=1800)
        add(0.8, 6.65, 4.0, 0.35, "PROJETO SOCIAL GARAPUVU", color=PAPER, size=1200, bold=True)
        for i, bar in enumerate([0.38, 0.6, 0.9, 0.52, 0.74, 0.42, 0.96, 0.62, 0.4, 0.77, 0.48]):
            add(8.35 + i * 0.31, 5.95 - bar / 2, 0.12, bar, fill=GOLD, rounded=True)
    else:
        section = page.get("section", module_label)
        add(0.68, 0.34, 9.3, 0.28, section.upper(), color=GREEN, size=1150, bold=True)
        add(0.68, 0.72, 11.8, 0.72, page["title"], color=NAVY, size=2500, bold=True, font="Georgia")
        add(0.72, 1.55, 11.9, 0.65, page.get("lead", ""), color=INK, size=1550)
        if "keyboard" in page:
            add(0.72, 2.3, 11.9, 0.75, page.get("keyboard_note", ""), color=INK, size=1450)
            add_keyboard(add, page)
        elif "cards" in page:
            cards = page["cards"]
            if len(cards) <= 2:
                positions = [(0.7, 2.62, 5.85, 1.55), (6.78, 2.62, 5.85, 1.55)]
            elif len(cards) == 3:
                positions = [(0.7, 2.55, 11.95, 1.06), (0.7, 3.83, 11.95, 1.06), (0.7, 5.11, 11.95, 1.06)]
            else:
                positions = [
                    (0.7, 2.55, 5.85, 1.55), (6.78, 2.55, 5.85, 1.55),
                    (0.7, 4.4, 5.85, 1.55), (6.78, 4.4, 5.85, 1.55),
                ]
            for idx, item in enumerate(cards[:4]):
                x, y, w, h = positions[idx]
                add(x, y, w, h, fill="FFFFFF", rounded=True)
                add(x + 0.16, y + 0.13, w - 0.32, 0.34, item["title"], color=GREEN, size=1500, bold=True)
                add(x + 0.16, y + 0.52, w - 0.32, h - 0.61, item["text"], color=INK, size=1350)
        if "prompt" in page:
            add(0.7, 2.38, 11.95, 4.25, page["prompt"], fill="FFFFFF", color=INK, size=1330, rounded=True)
        add(0.68, 7.02, 10.4, 0.22, f"Projeto Social Garapuvu · {module_label} · {book_name}", color=MUTED, size=900)
        add(11.9, 7.02, 0.72, 0.22, f"{number:02d}/{total:02d}", color=GREEN, size=900, align="r")

    shapes = "".join(items)
    return (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" '
        'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '
        'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">'
        f'<p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="{bg}"/></a:solidFill>'
        '</p:bgPr></p:bg><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/>'
        '<p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr>'
        '<a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/>'
        '<a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm>'
        f'</p:grpSpPr>{shapes}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/>'
        '</p:clrMapOvr></p:sld>'
    )


def add_keyboard(add, page: dict) -> None:
    rows = page["keyboard"]
    row_count = len(rows)
    row_height = {1: 2.45, 2: 1.16, 3: 0.82, 4: 0.62}.get(row_count, 0.62)
    row_gap = 0.12 if row_count >= 3 else 0.18
    keyboard_x = 1.95
    keyboard_width = 10.55
    white_width = keyboard_width / len(WHITE_KEYS)
    top = 3.42
    show_accidentals = page.get("show_accidentals", False)

    for row_index, row in enumerate(rows):
        y = top + row_index * (row_height + row_gap)
        notes = {
            NOTE_INDEX[note.upper().replace("♯", "#").replace("♭", "B")]
            for note in row.get("notes", [])
            if note.upper().replace("♯", "#").replace("♭", "B") in NOTE_INDEX
        }
        selected_color = row.get("color", GOLD)
        add(0.68, y + row_height * 0.28, 1.15, row_height * 0.42, row["label"],
            color=selected_color, size=1250 if row_count < 4 else 1050, bold=True)
        add(keyboard_x, y, keyboard_width, row_height, fill=NAVY, rounded=True)

        for key_index, (note, name) in enumerate(WHITE_KEYS):
            fill = selected_color if NOTE_INDEX[note] in notes else "FFFFFF"
            x = keyboard_x + key_index * white_width
            add(x + 0.018, y + 0.018, white_width - 0.036, row_height - 0.036,
                fill=fill)
            key_label = f"{name}\n({note})" if row_count == 1 or show_accidentals else name
            label_size = 1000 if row_count < 3 else 780
            add(x + 0.04, y + row_height * 0.69, white_width - 0.08,
                row_height * 0.24, key_label,
                color=NAVY if fill != "FFFFFF" else INK, size=label_size, bold=True,
                align="ctr", tight=True)

        for semitone, boundary, sharp, flat in BLACK_KEYS:
            x = keyboard_x + boundary * white_width - white_width * 0.28
            key_width = white_width * 0.56
            is_selected = semitone in notes
            fill = selected_color if is_selected else "102944"
            key_height = row_height * 0.62
            add(x, y + 0.018, key_width, key_height, fill=fill, rounded=True)
            if show_accidentals or is_selected:
                label = f"{sharp}\n{flat}" if show_accidentals else sharp
                add(x + 0.01, y + key_height * 0.34, key_width - 0.02,
                    key_height * 0.48, label,
                    color=NAVY if is_selected else PAPER, size=690 if row_count == 1 else 600,
                    bold=True, align="ctr", tight=True)


def pptx_package(
    pages: list[dict],
    output: Path,
    label: str,
    module_label: str = "Módulo 5",
) -> None:
    total = len(pages)
    files: dict[str, str | bytes] = {}
    files["[Content_Types].xml"] = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
        '<Default Extension="xml" ContentType="application/xml"/>'
        '<Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>'
        '<Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/>'
        '<Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/>'
        '<Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>'
        + "".join(f'<Override PartName="/ppt/slides/slide{i}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>' for i in range(1, total + 1))
        + '</Types>'
    )
    files["_rels/.rels"] = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>'
        '</Relationships>'
    )
    files["ppt/presentation.xml"] = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" '
        'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '
        'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">'
        '<p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst>'
        '<p:sldIdLst>' + "".join(
            f'<p:sldId id="{255 + i}" r:id="rId{i + 1}"/>' for i in range(1, total + 1)
        ) + '</p:sldIdLst><p:sldSz cx="12192000" cy="6858000" type="screen16x9"/>'
        '<p:notesSz cx="6858000" cy="9144000"/></p:presentation>'
    )
    rels = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="slideMasters/slideMaster1.xml"/>'
        + "".join(
            f'<Relationship Id="rId{i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide{i}.xml"/>'
            for i in range(1, total + 1)
        ) + '</Relationships>'
    )
    files["ppt/_rels/presentation.xml.rels"] = rels
    files["ppt/slideMasters/slideMaster1.xml"] = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<p:sldMaster xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" '
        'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '
        'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">'
        '<p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/>'
        '<p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm>'
        '<a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/>'
        '<a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr></p:spTree></p:cSld>'
        '<p:clrMap accent1="F2B705" accent2="3E6B4F" accent3="1B3357" accent4="E08A00" '
        'accent5="5B4636" accent6="92A4BE" bg1="FBF7EE" bg2="0E1F38" tx1="0E1F38" tx2="FBF7EE" '
        'hlink="0563C1" folHlink="954F72"/><p:sldLayoutIdLst>'
        '<p:sldLayoutId id="1" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>'
    )
    files["ppt/slideMasters/_rels/slideMaster1.xml.rels"] = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>'
        '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="../theme/theme1.xml"/>'
        '</Relationships>'
    )
    files["ppt/slideLayouts/slideLayout1.xml"] = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<p:sldLayout xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" '
        'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '
        'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" type="blank">'
        '<p:cSld name="Blank"><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/>'
        '<p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm>'
        '<a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/>'
        '<a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr></p:spTree></p:cSld>'
        '<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>'
    )
    files["ppt/slideLayouts/_rels/slideLayout1.xml.rels"] = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="../slideMasters/slideMaster1.xml"/>'
        '</Relationships>'
    )
    files["ppt/theme/theme1.xml"] = (
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
        '<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Garapuvu">'
        '<a:themeElements><a:clrScheme name="Garapuvu">'
        + "".join(f'<a:{tag}><a:srgbClr val="{val}"/></a:{tag}>' for tag, val in [
            ("dk1", NAVY), ("lt1", PAPER), ("dk2", INK), ("lt2", "FFFFFF"),
            ("accent1", GOLD), ("accent2", GREEN), ("accent3", INK),
            ("accent4", "E08A00"), ("accent5", MUTED), ("accent6", "92A4BE"),
        ])
        + '</a:clrScheme><a:fontScheme name="Garapuvu"><a:majorFont><a:latin typeface="Georgia"/>'
        '<a:ea typeface=""/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="Arial"/>'
        '<a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme>'
        '<a:fmtScheme name="Garapuvu"><a:fillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:fillStyleLst>'
        '<a:lnStyleLst><a:ln w="6350"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln></a:lnStyleLst>'
        '<a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst>'
        '<a:bgFillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:bgFillStyleLst>'
        '</a:fmtScheme></a:themeElements></a:theme>'
    )
    for i, page in enumerate(pages, 1):
        files[f"ppt/slides/slide{i}.xml"] = slide_xml(
            page, i, total, label, module_label
        )
        files[f"ppt/slides/_rels/slide{i}.xml.rels"] = (
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>'
            '</Relationships>'
        )
    with zipfile.ZipFile(output, "w", compression=zipfile.ZIP_DEFLATED) as archive:
        for name, value in files.items():
            archive.writestr(name, value.encode("utf-8") if isinstance(value, str) else value)


SWIFT_EXPORTER = r'''
import AppKit
import PDFKit
import Foundation
import CoreGraphics

let pageWidth: CGFloat = 960
let pageHeight: CGFloat = 540
let scale: CGFloat = 72

func color(_ hex: String) -> NSColor {
    let value = UInt64(hex, radix: 16) ?? 0
    return NSColor(
        calibratedRed: CGFloat((value >> 16) & 0xff) / 255,
        green: CGFloat((value >> 8) & 0xff) / 255,
        blue: CGFloat(value & 0xff) / 255,
        alpha: 1
    )
}

func drawText(_ text: String, _ rect: CGRect, size: CGFloat, hex: String,
              bold: Bool = false, serif: Bool = false, align: NSTextAlignment = .left,
              mono: Bool = false) {
    let name = mono ? "Menlo-Regular" : (serif ? (bold ? "Georgia-Bold" : "Georgia") : (bold ? "Arial-BoldMT" : "Arial"))
    let font = NSFont(name: name, size: size) ?? (bold ? NSFont.boldSystemFont(ofSize: size) : NSFont.systemFont(ofSize: size))
    let paragraph = NSMutableParagraphStyle()
    paragraph.alignment = align
    paragraph.lineBreakMode = .byWordWrapping
    let value = NSAttributedString(string: text, attributes: [
        .font: font,
        .foregroundColor: color(hex),
        .paragraphStyle: paragraph
    ])
    value.draw(with: rect, options: [.usesLineFragmentOrigin, .usesFontLeading], context: nil)
}

func rect(_ x: CGFloat, _ y: CGFloat, _ w: CGFloat, _ h: CGFloat) -> CGRect {
    CGRect(x: x * scale, y: pageHeight - (y + h) * scale, width: w * scale, height: h * scale)
}

func semitone(_ note: String) -> Int? {
    let value = note.uppercased()
        .replacingOccurrences(of: "♯", with: "#")
        .replacingOccurrences(of: "♭", with: "B")
    let notes = [
        "C": 0, "B#": 0, "C#": 1, "DB": 1, "D": 2, "D#": 3, "EB": 3,
        "E": 4, "FB": 4, "E#": 5, "F": 5, "F#": 6, "GB": 6, "G": 7,
        "G#": 8, "AB": 8, "A": 9, "A#": 10, "BB": 10, "B": 11, "CB": 11
    ]
    return notes[value]
}

func drawKeyboard(_ page: [String: Any]) {
    guard let rows = page["keyboard"] as? [[String: Any]] else { return }
    let rowCount = rows.count
    let rowHeight: CGFloat = [1: 2.45, 2: 1.16, 3: 0.82, 4: 0.62][rowCount] ?? 0.62
    let rowGap: CGFloat = rowCount >= 3 ? 0.12 : 0.18
    let keyboardX: CGFloat = 1.95
    let keyboardWidth: CGFloat = 10.55
    let whiteWidth = keyboardWidth / 7
    let top: CGFloat = 3.42
    let showAccidentals = page["show_accidentals"] as? Bool ?? false
    let whiteKeys: [(String, String)] = [
        ("C", "Dó"), ("D", "Ré"), ("E", "Mi"), ("F", "Fá"),
        ("G", "Sol"), ("A", "Lá"), ("B", "Si")
    ]
    let blackKeys: [(Int, Int, String, String)] = [
        (1, 1, "Dó♯", "Ré♭"), (3, 2, "Ré♯", "Mi♭"), (6, 4, "Fá♯", "Sol♭"),
        (8, 5, "Sol♯", "Lá♭"), (10, 6, "Lá♯", "Si♭")
    ]

    for (rowIndex, row) in rows.enumerated() {
        let y = top + CGFloat(rowIndex) * (rowHeight + rowGap)
        let notes = Set((row["notes"] as? [String] ?? []).compactMap(semitone))
        let accent = color(row["color"] as? String ?? "F2B705")
        drawText(row["label"] as? String ?? "", rect(0.68, y + rowHeight * 0.28, 1.15, rowHeight * 0.42),
                 size: rowCount < 4 ? 12.5 : 10.5, hex: row["color"] as? String ?? "F2B705", bold: true)
        let board = NSBezierPath(roundedRect: rect(keyboardX, y, keyboardWidth, rowHeight), xRadius: 10, yRadius: 10)
        color("0E1F38").setFill()
        board.fill()

        for (index, item) in whiteKeys.enumerated() {
            let x = keyboardX + CGFloat(index) * whiteWidth
            let fill = notes.contains(semitone(item.0) ?? -1) ? accent : NSColor.white
            fill.setFill()
            NSBezierPath(rect: rect(x + 0.018, y + 0.018, whiteWidth - 0.036, rowHeight - 0.036)).fill()
            let keyLabel = rowCount == 1 || showAccidentals ? "\(item.1)\n(\(item.0))" : item.1
            drawText(keyLabel, rect(x + 0.04, y + rowHeight * 0.69, whiteWidth - 0.08, rowHeight * 0.24),
                     size: rowCount < 3 ? 10 : 7.8,
                     hex: notes.contains(semitone(item.0) ?? -1) ? "0E1F38" : "1B3357",
                     bold: true, align: .center)
        }

        for (pitch, boundary, sharp, flat) in blackKeys {
            let x = keyboardX + CGFloat(boundary) * whiteWidth - whiteWidth * 0.28
            let keyWidth = whiteWidth * 0.56
            let selected = notes.contains(pitch)
            let keyHeight = rowHeight * 0.62
            (selected ? accent : color("102944")).setFill()
            NSBezierPath(roundedRect: rect(x, y + 0.018, keyWidth, keyHeight), xRadius: 5, yRadius: 5).fill()
            if showAccidentals || selected {
                let label = showAccidentals ? "\(sharp)\n\(flat)" : sharp
                drawText(label, rect(x + 0.01, y + keyHeight * 0.34, keyWidth - 0.02, keyHeight * 0.48),
                         size: rowCount == 1 ? 7 : 6,
                         hex: selected ? "0E1F38" : "FBF7EE", bold: true, align: .center)
            }
        }
    }
}

func drawPage(_ page: [String: Any], number: Int, total: Int, label: String,
              moduleLabel: String, context: CGContext) {
    let cover = (page["kind"] as? String).map { $0 == "cover" || $0 == "closing" } ?? false
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = NSGraphicsContext(cgContext: context, flipped: false)
    (cover ? color("0E1F38") : color("FBF7EE")).setFill()
    NSRect(x: 0, y: 0, width: pageWidth, height: pageHeight).fill()

    if cover {
        drawText(page["eyebrow"] as? String ?? "", rect(0.75, 0.65, 11.6, 0.38), size: 13, hex: "F2B705", bold: true)
        drawText(page["title"] as? String ?? "", rect(0.75, 1.65, 11.7, 1.2), size: 38, hex: "FBF7EE", bold: true, serif: true)
        drawText(page["lead"] as? String ?? "", rect(0.8, 3.0, 10.9, 0.85), size: 25, hex: "F2B705", bold: true)
        drawText(page["note"] as? String ?? "", rect(0.8, 4.55, 9.2, 1.15), size: 18, hex: "DCE6F2")
        drawText("PROJETO SOCIAL GARAPUVU", rect(0.8, 6.65, 4.0, 0.35), size: 12, hex: "FBF7EE", bold: true)
        let heights: [CGFloat] = [0.38, 0.6, 0.9, 0.52, 0.74, 0.42, 0.96, 0.62, 0.4, 0.77, 0.48]
        for (index, height) in heights.enumerated() {
            let bar = NSBezierPath(roundedRect: rect(8.35 + CGFloat(index) * 0.31, 5.95 - height / 2, 0.12, height), xRadius: 4, yRadius: 4)
            color("F2B705").setFill()
            bar.fill()
        }
    } else {
        let section = (page["section"] as? String ?? moduleLabel).uppercased()
        drawText(section, rect(0.68, 0.34, 9.3, 0.28), size: 11.5, hex: "3E6B4F", bold: true)
        drawText(page["title"] as? String ?? "", rect(0.68, 0.72, 11.8, 0.72), size: 25, hex: "0E1F38", bold: true, serif: true)
        drawText(page["lead"] as? String ?? "", rect(0.72, 1.55, 11.9, 0.65), size: 15.5, hex: "1B3357")

        if page["keyboard"] != nil {
            drawText(page["keyboard_note"] as? String ?? "", rect(0.72, 2.3, 11.9, 0.75), size: 14.5, hex: "1B3357")
            drawKeyboard(page)
        } else if let cards = page["cards"] as? [[String: String]] {
            var positions: [(CGFloat, CGFloat, CGFloat, CGFloat)] = []
            if cards.count <= 2 {
                positions = [(0.7, 2.62, 5.85, 1.55), (6.78, 2.62, 5.85, 1.55)]
            } else if cards.count == 3 {
                positions = [(0.7, 2.55, 11.95, 1.06), (0.7, 3.83, 11.95, 1.06), (0.7, 5.11, 11.95, 1.06)]
            } else {
                positions = [(0.7, 2.55, 5.85, 1.55), (6.78, 2.55, 5.85, 1.55),
                             (0.7, 4.4, 5.85, 1.55), (6.78, 4.4, 5.85, 1.55)]
            }
            for (index, item) in cards.prefix(4).enumerated() {
                let (x, y, w, h) = positions[index]
                let panel = NSBezierPath(roundedRect: rect(x, y, w, h), xRadius: 14, yRadius: 14)
                NSColor.white.setFill()
                panel.fill()
                drawText(item["title"] ?? "", rect(x + 0.16, y + 0.13, w - 0.32, 0.34), size: 15, hex: "3E6B4F", bold: true)
                drawText(item["text"] ?? "", rect(x + 0.16, y + 0.52, w - 0.32, h - 0.61), size: 13.5, hex: "1B3357")
            }
        }

        if let prompt = page["prompt"] as? String {
            let panel = NSBezierPath(roundedRect: rect(0.7, 2.38, 11.95, 4.25), xRadius: 14, yRadius: 14)
            NSColor.white.setFill()
            panel.fill()
            drawText(prompt, rect(0.94, 2.56, 11.48, 3.88), size: 13, hex: "1B3357", mono: true)
        }

        drawText("Projeto Social Garapuvu · \(moduleLabel) · \(label)", rect(0.68, 7.02, 10.4, 0.22), size: 9, hex: "5B4636")
        drawText(String(format: "%02d/%02d", number, total), rect(11.9, 7.02, 0.72, 0.22), size: 9, hex: "3E6B4F", align: .right)
    }
    NSGraphicsContext.restoreGraphicsState()
}

let args = CommandLine.arguments
guard args.count == 3 else { fatalError("usage: exporter input.json output.pdf") }
do {
    let input = URL(fileURLWithPath: args[1])
    let output = URL(fileURLWithPath: args[2])
    let data = try Data(contentsOf: input)
    guard let root = try JSONSerialization.jsonObject(with: data) as? [String: Any],
          let pages = root["pages"] as? [[String: Any]],
          let label = root["label"] as? String else {
        throw NSError(domain: "PDFExport", code: 1, userInfo: [NSLocalizedDescriptionKey: "Invalid page data"])
    }
    let moduleLabel = root["moduleLabel"] as? String ?? "Módulo 5"
    var mediaBox = CGRect(x: 0, y: 0, width: pageWidth, height: pageHeight)
    guard let consumer = CGDataConsumer(url: output as CFURL),
          let context = CGContext(consumer: consumer, mediaBox: &mediaBox, nil) else {
        throw NSError(domain: "PDFExport", code: 2, userInfo: [NSLocalizedDescriptionKey: "Could not create PDF context"])
    }
    for (index, page) in pages.enumerated() {
        context.beginPDFPage(nil)
        drawPage(
            page,
            number: index + 1,
            total: pages.count,
            label: label,
            moduleLabel: moduleLabel,
            context: context
        )
        context.endPDFPage()
    }
    context.closePDF()
    guard let pdf = PDFDocument(url: output), pdf.pageCount == pages.count else {
        throw NSError(domain: "PDFExport", code: 3, userInfo: [NSLocalizedDescriptionKey: "Generated PDF has an unexpected page count"])
    }
    print("PDF gerado: \(output.path) (\(pdf.pageCount) páginas)")
} catch {
    fputs("Falha ao gerar PDF: \(error)\n", stderr)
    exit(1)
}
'''


def create_pdf(
    pages: list[dict],
    label: str,
    pdf_path: Path,
    module_label: str = "Módulo 5",
) -> None:
    with tempfile.TemporaryDirectory(prefix="garapuvu-pdf-") as temp_dir:
        json_file = Path(temp_dir) / "pages.json"
        swift_file = Path(temp_dir) / "export.swift"
        json_file.write_text(
            json.dumps(
                {"pages": pages, "label": label, "moduleLabel": module_label},
                ensure_ascii=False,
            ),
            encoding="utf-8",
        )
        swift_file.write_text(SWIFT_EXPORTER, encoding="utf-8")
        subprocess.run(
            ["swift", str(swift_file), str(json_file), str(pdf_path)],
            check=True,
            cwd=ROOT,
        )


def main() -> None:
    ROOT.mkdir(parents=True, exist_ok=True)
    books = [
        ("Ebook_Modulo5_Garapuvu_SoundLab", BOOK, "Garapuvu SoundLab"),
        ("Caderno_de_Prompts_Modulo5_Garapuvu_SoundLab", PROMPTS, "Caderno de Prompts"),
    ]
    for stem, pages, label in books:
        pptx = ROOT / f"{stem}.pptx"
        pdf = ROOT / f"{stem}.pdf"
        pptx_package(pages, pptx, label)
        create_pdf(pages, label, pdf)
        print(f"{pptx.name}: {len(pages)} páginas")
        print(f"{pdf.name}: exportado")


if __name__ == "__main__":
    main()
