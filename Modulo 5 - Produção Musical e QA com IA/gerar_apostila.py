#!/usr/bin/env python3
"""Gera a Apostila Completa de GarageBand do Módulo 5 (Garapuvu SoundLab).

O conteúdo é escrito em HTML, paginado em A4 por JavaScript dentro do WebKit
(cabeçalho, rodapé, sumário com números de página, tabelas que continuam na
página seguinte) e exportado para PDF por um pequeno programa Swift
(AppKit + WebKit + PDFKit), sem dependências externas.

Uso (macOS com Swift):
    python3 "Modulo 5 - Produção Musical e QA com IA/gerar_apostila.py"
    python3 ".../gerar_apostila.py" --html apostila.html   # só grava o HTML
"""

from __future__ import annotations

import argparse
import html
import math
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))

# Mesma identidade visual do e-book e do caderno de prompts.
from gerar_materiais import GOLD, GREEN, INK, MUTED, NAVY, PAPER, PAPER_DIM  # noqa: E402

ORANGE = "E08A00"
OUTPUT_STEM = "Apostila_Completa_GarageBand_Modulo5_Garapuvu_SoundLab"
DOC_TITLE = "Apostila Completa de GarageBand — Garapuvu SoundLab"
FOOTER_LABEL = "Projeto Social Garapuvu · Módulo 5 · Apostila Completa de GarageBand"

# Página A4 em pontos (1 px CSS = 1 pt no PDF gerado pelo WebKit).
PAGE_W, PAGE_H = 595, 842
MARGIN = 44


# ---------------------------------------------------------------------------
# Pequenos construtores de HTML
# ---------------------------------------------------------------------------

def esc(text: str) -> str:
    return html.escape(text, quote=True)


_counters = {"chapter": 0, "section": 0, "figure": 0, "table": 0}


def chapter(title: str, lead: str, eyebrow: str | None = None) -> str:
    _counters["chapter"] += 1
    _counters["section"] = 0
    n = _counters["chapter"]
    cid = f"cap{n}"
    label = eyebrow or f"Capítulo {n}"
    return (
        f'<div class="chapter" id="{cid}" data-toc="1" data-toc-title="{n}. {esc(title)}" '
        f'data-chapter="{n}. {esc(title)}">'
        f'<div class="ch-eyebrow">{esc(label)}</div>'
        f'<h1><span class="ch-num">{n}</span>{esc(title)}</h1>'
        f'<p class="ch-lead">{lead}</p></div>'
    )


def section(title: str) -> str:
    _counters["section"] += 1
    n = f'{_counters["chapter"]}.{_counters["section"]}'
    sid = f"s{n.replace('.', '-')}"
    return f'<h2 id="{sid}" data-toc="2" data-toc-title="{n} {esc(title)}">{n} {esc(title)}</h2>'


def sub(title: str) -> str:
    return f"<h3>{title}</h3>"


def p(text: str, cls: str = "") -> str:
    c = f' class="{cls}"' if cls else ""
    return f"<p{c}>{text}</p>"


def ul(items: list[str], cls: str = "") -> str:
    c = f' class="{cls}"' if cls else ""
    return f"<ul{c}>" + "".join(f"<li>{i}</li>" for i in items) + "</ul>"


def ol(items: list[str], cls: str = "steps") -> str:
    return f'<ol class="{cls}">' + "".join(f"<li>{i}</li>" for i in items) + "</ol>"


def checklist(items: list[str]) -> str:
    return ul(items, "check")


def table(headers: list[str], rows: list[list[str]], caption: str = "",
          widths: list[int] | None = None, cls: str = "") -> str:
    cap = ""
    if caption:
        _counters["table"] += 1
        cap = f'<caption>Tabela {_counters["table"]} · {caption}</caption>'
    cols = ""
    if widths:
        cols = "<colgroup>" + "".join(f'<col style="width:{w}%">' for w in widths) + "</colgroup>"
    head = "<thead><tr>" + "".join(f"<th>{h}</th>" for h in headers) + "</tr></thead>"
    body = "<tbody>" + "".join(
        "<tr>" + "".join(f"<td>{c}</td>" for c in r) + "</tr>" for r in rows
    ) + "</tbody>"
    extra = f" {cls}" if cls else ""
    return f'<table class="data{extra}">{cap}{cols}{head}{body}</table>'


CALLOUT_LABELS = {
    "dica": "Dica",
    "atencao": "Atenção",
    "qa": "Olhar de QA",
    "ia": "IA com responsabilidade",
    "nota": "Nota",
    "verificar": "Confira na sua versão",
}


def callout(kind: str, body: str, title: str | None = None) -> str:
    label = CALLOUT_LABELS.get(kind, kind)
    head = f"{label}" + (f" · {title}" if title else "")
    return f'<div class="callout {kind}"><div class="co-title">{head}</div>{body}</div>'


def exercise(title: str, tasks: list[str], expected: str) -> str:
    return (
        f'<div class="exercise"><div class="ex-title">Exercício · {title}</div>'
        f'{ol(tasks, "ex-steps")}'
        f'<div class="expected"><b>Resultado esperado:</b> {expected}</div></div>'
    )


def figure(svg: str, caption: str) -> str:
    _counters["figure"] += 1
    return (
        f'<figure>{svg}<figcaption>Figura {_counters["figure"]} · {caption}</figcaption></figure>'
    )


def cards(items: list[tuple[str, str]], cols: int = 2) -> str:
    inner = "".join(
        f'<div class="card"><div class="card-title">{t}</div><div class="card-text">{x}</div></div>'
        for t, x in items
    )
    return f'<div class="cards cols{cols}">{inner}</div>'


def kbd(keys: str) -> str:
    """Formata atalho: 'Command-Shift-M' -> teclas separadas."""
    parts = keys.split(" ou ")
    out = []
    for part in parts:
        out.append("<span class=\"combo\">" + "+".join(
            f"<kbd>{esc(k)}</kbd>" for k in part.split("-") if k
        ) + "</span>")
    return " ou ".join(out)


def ui(text: str) -> str:
    """Nome de menu/botão da interface."""
    return f'<span class="ui">{text}</span>'


def menu(*items: str) -> str:
    return '<span class="ui">' + " › ".join(items) + "</span>"


def pagebreak() -> str:
    return '<div class="pb"></div>'


# ---------------------------------------------------------------------------
# Figuras em SVG
# ---------------------------------------------------------------------------

def _svg(w: int, h: int, inner: str) -> str:
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" '
        f'height="{h}" font-family="Arial, Helvetica, sans-serif">{inner}</svg>'
    )


def _t(x, y, s, size=9, color=INK, anchor="middle", weight="normal", family=None):
    fam = f' font-family="{family}"' if family else ""
    return (
        f'<text x="{x}" y="{y}" font-size="{size}" fill="#{color}" text-anchor="{anchor}" '
        f'font-weight="{weight}"{fam}>{esc(s)}</text>'
    )


WHITE = [("C", "Dó"), ("D", "Ré"), ("E", "Mi"), ("F", "Fá"), ("G", "Sol"), ("A", "Lá"), ("B", "Si")]
BLACK = [(1, 1, "Dó♯/Ré♭"), (3, 2, "Ré♯/Mi♭"), (6, 4, "Fá♯/Sol♭"), (8, 5, "Sol♯/Lá♭"), (10, 6, "Lá♯/Si♭")]
PC = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6, "Gb": 6,
      "G": 7, "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}
WHITE_PC = [0, 2, 4, 5, 7, 9, 11]


def keyboard(rows: list[tuple[str, list[str], str]], width: int = 495) -> str:
    """Teclado de uma oitava (Dó a Si) com notas destacadas, como no e-book."""
    row_h, gap, label_w = 58, 10, 70
    kw = (width - label_w) / 7
    h = len(rows) * (row_h + gap) - gap + 4
    parts = []
    for r, (label, notes, color) in enumerate(rows):
        y = r * (row_h + gap) + 2
        sel = {PC[n] for n in notes}
        parts.append(_t(label_w - 10, y + row_h / 2 + 4, label, 11, color, "end", "bold"))
        parts.append(f'<rect x="{label_w - 3}" y="{y - 3}" width="{7 * kw + 6}" height="{row_h + 6}" rx="7" fill="#{NAVY}"/>')
        for i, (en, pt) in enumerate(WHITE):
            x = label_w + i * kw
            on = WHITE_PC[i] in sel
            parts.append(f'<rect x="{x + 1}" y="{y}" width="{kw - 2}" height="{row_h}" rx="3" fill="#{color if on else "FFFFFF"}"/>')
            parts.append(_t(x + kw / 2, y + row_h - 17, pt, 8.5, NAVY, weight="bold"))
            parts.append(_t(x + kw / 2, y + row_h - 7, f"({en})", 7.5, INK))
        for pc, boundary, name in BLACK:
            bw = kw * 0.58
            x = label_w + boundary * kw - bw / 2
            on = pc in sel
            parts.append(f'<rect x="{x}" y="{y}" width="{bw}" height="{row_h * 0.58}" rx="3" fill="#{color if on else "102944"}"/>')
            if on:
                nm = name.split("/")[0]
                parts.append(_t(x + bw / 2, y + row_h * 0.58 - 6, nm, 7, NAVY, weight="bold"))
    return _svg(width, int(h), "".join(parts))


def adsr_svg() -> str:
    w, h = 470, 170
    x0, y0 = 40, 140
    pts = [(x0, y0), (x0 + 50, 25), (x0 + 120, 70), (x0 + 300, 70), (x0 + 400, y0)]
    path = " ".join(f"{'M' if i == 0 else 'L'}{x},{y}" for i, (x, y) in enumerate(pts))
    parts = [
        f'<line x1="{x0}" y1="{y0}" x2="{w - 15}" y2="{y0}" stroke="#{INK}" stroke-width="1"/>',
        f'<line x1="{x0}" y1="{y0}" x2="{x0}" y2="12" stroke="#{INK}" stroke-width="1"/>',
        f'<path d="{path} L{x0},{y0} Z" fill="#{GOLD}" fill-opacity="0.25"/>',
        f'<path d="{path}" fill="none" stroke="#{NAVY}" stroke-width="2.5"/>',
        _t(x0 - 6, 20, "nível", 8, MUTED, "end"),
        _t(w - 20, y0 + 14, "tempo →", 8, MUTED, "end"),
    ]
    labels = [("A · Attack", x0 + 25), ("D · Decay", x0 + 85), ("S · Sustain (nível)", x0 + 210), ("R · Release", x0 + 350)]
    for s, x in labels:
        parts.append(_t(x, y0 + 16, s, 9, GREEN, weight="bold"))
    for x in (x0 + 50, x0 + 120, x0 + 300):
        parts.append(f'<line x1="{x}" y1="{y0}" x2="{x}" y2="20" stroke="#{MUTED}" stroke-dasharray="3,3" stroke-width="0.8"/>')
    parts.append(_t(x0 + 300, 14, "tecla solta (note off)", 8, ORANGE, weight="bold"))
    parts.append(_t(x0 + 6, 14, "tecla pressionada (note on)", 8, ORANGE, "start", "bold"))
    return _svg(w, h, "".join(parts))


def waves_svg() -> str:
    w, h = 495, 150
    parts = []

    def wave(x, y, cycles, amp, color, label):
        pts = []
        for i in range(0, 201):
            t = i / 200
            pts.append(f"{x + t * 210:.1f},{y - amp * math.sin(2 * math.pi * cycles * t):.1f}")
        parts.append(f'<line x1="{x}" y1="{y}" x2="{x + 210}" y2="{y}" stroke="#{PAPER_DIM}" stroke-width="1"/>')
        parts.append(f'<polyline points="{" ".join(pts)}" fill="none" stroke="#{color}" stroke-width="2"/>')
        parts.append(_t(x + 105, y + 52, label, 8.5, INK))

    wave(15, 60, 2, 35, NAVY, "Frequência menor · som mais grave")
    wave(270, 60, 5, 35, GREEN, "Frequência maior · som mais agudo")
    parts.append(_t(122, 140, "Mesma amplitude, frequências diferentes", 8, MUTED))
    parts.append(_t(377, 140, "Ciclos por segundo = Hz", 8, MUTED))
    return _svg(w, h, "".join(parts))


def amplitude_svg() -> str:
    w, h = 495, 110
    parts = []
    for k, (amp, color, label) in enumerate([(40, NAVY, "Amplitude maior · nível mais alto"), (14, ORANGE, "Amplitude menor · nível mais baixo")]):
        x = 15 + k * 255
        pts = [f"{x + i / 200 * 210:.1f},{50 - amp * math.sin(2 * math.pi * 3 * i / 200):.1f}" for i in range(201)]
        parts.append(f'<line x1="{x}" y1="50" x2="{x + 210}" y2="50" stroke="#{PAPER_DIM}"/>')
        parts.append(f'<polyline points="{" ".join(pts)}" fill="none" stroke="#{color}" stroke-width="2"/>')
        parts.append(_t(x + 105, 104, label, 8.5, INK))
    return _svg(w, h, "".join(parts))


def gb_window_svg() -> str:
    """Esquema simplificado da janela principal (não é captura de tela)."""
    w, h = 495, 300
    parts = []

    def box(x, y, bw, bh, fill, title, sub_txt="", tcolor=NAVY, size=9.5):
        parts.append(f'<rect x="{x}" y="{y}" width="{bw}" height="{bh}" rx="6" fill="#{fill}" stroke="#{NAVY}" stroke-width="1"/>')
        parts.append(_t(x + bw / 2, y + bh / 2 - (3 if sub_txt else -3), title, size, tcolor, weight="bold"))
        if sub_txt:
            parts.append(_t(x + bw / 2, y + bh / 2 + 10, sub_txt, 7.5, tcolor))

    box(0, 0, w, 34, NAVY, "Barra de Controles · Control Bar", "transporte (R, espaço) · LCD (andamento, tom, compasso) · metrônomo (K)", PAPER)
    box(0, 40, 110, 170, "FFFFFF", "Biblioteca", "Library (Y) · patches")
    box(116, 40, 52, 170, PAPER_DIM, "Cabeça-", "", NAVY, 8)
    parts.append(_t(142, 140, "lhos das", 8, NAVY, weight="bold"))
    parts.append(_t(142, 151, "trilhas", 8, NAVY, weight="bold"))
    box(174, 40, 226, 18, "FFF3C4", "Régua · área de repetição (C) · trilha de arranjo", "", NAVY, 7.5)
    box(174, 62, 226, 148, "FFFFFF", "Área de Trilhas · Tracks area", "regiões de áudio, MIDI e Drummer")
    box(406, 40, 89, 170, "FFFFFF", "Navegador", "de Loops (O)")
    box(0, 216, w, 84, "FFFFFF", "Smart Controls (B)  ou  Editores (E)", "Rolo de Piano (P) · Editor de Áudio · Editor de Partitura (N) · Editor de Drummer")
    for x, y, s in [(30, 260, "Gravação · Plug-ins · EQ · Máster")]:
        parts.append(_t(w / 2, 282, s, 7.5, GREEN, weight="bold"))
    return _svg(w, h, "".join(parts))


def chain_svg(steps: list[tuple[str, str]], color=NAVY, w=495, bh=46) -> str:
    n = len(steps)
    gap = 12
    bw = (w - gap * (n - 1)) / n
    parts = []
    for i, (title, sub_txt) in enumerate(steps):
        x = i * (bw + gap)
        fill = color if i % 2 == 0 else GREEN
        parts.append(f'<rect x="{x:.1f}" y="2" width="{bw:.1f}" height="{bh}" rx="7" fill="#{fill}"/>')
        lines = title.split("\n")
        for k, ln in enumerate(lines):
            parts.append(_t(x + bw / 2, 18 + k * 11, ln, 7.6, PAPER, weight="bold"))
        if sub_txt:
            parts.append(_t(x + bw / 2, bh - 4, sub_txt, 7, "DCE6F2"))
        if i < n - 1:
            ax = x + bw + 1
            parts.append(f'<path d="M{ax:.1f},{2 + bh / 2} l{gap - 3},0 m-4,-4 l4,4 l-4,4" stroke="#{GOLD}" stroke-width="2" fill="none"/>')
    return _svg(w, bh + 6, "".join(parts))


def meter_svg() -> str:
    w, h = 495, 120
    x0, x1 = 30, 470

    def X(db):  # -60..0 dBFS
        return x0 + (db + 60) / 60 * (x1 - x0)

    parts = [
        f'<rect x="{X(-60)}" y="30" width="{X(-24) - X(-60)}" height="26" fill="#DCE6F2"/>',
        f'<rect x="{X(-24)}" y="30" width="{X(-6) - X(-24)}" height="26" fill="#{GREEN}"/>',
        f'<rect x="{X(-6)}" y="30" width="{X(-1) - X(-6)}" height="26" fill="#{GOLD}"/>',
        f'<rect x="{X(-1)}" y="30" width="{X(0) - X(-1)}" height="26" fill="#C0392B"/>',
    ]
    for db in range(-60, 1, 6):
        parts.append(f'<line x1="{X(db)}" y1="56" x2="{X(db)}" y2="62" stroke="#{INK}"/>')
        parts.append(_t(X(db), 74, f"{db}", 8, INK))
    parts.append(_t(x0 - 4, 47, "dBFS", 8, MUTED, "end"))
    parts.append(_t((X(-60) + X(-24)) / 2, 22, "sinal fraco: ruído aparece ao aumentar", 8, INK))
    parts.append(_t((X(-24) + X(-6)) / 2, 47, "picos da gravação aqui", 9, PAPER, weight="bold"))
    parts.append(_t((X(-6) + X(0)) / 2, 22, "pouca folga", 8, ORANGE, weight="bold"))
    parts.append(_t(X(0) - 2, 96, "0 dBFS = teto digital: acima disso, clipping", 8.5, "C0392B", "end", "bold"))
    parts.append(_t(x0, 110, "Faixas de referência didáticas para gravação em 24 bits; ajuste ao seu equipamento.", 7.5, MUTED, "start"))
    return _svg(w, h, "".join(parts))


def eq_chart_svg() -> str:
    w, h = 495, 250
    x0, x1 = 95, 485
    lo, hi = math.log10(20), math.log10(20000)

    def X(f):
        return x0 + (math.log10(f) - lo) / (hi - lo) * (x1 - x0)

    rows = [
        ("Bumbo", [(45, 100, NAVY), (2000, 5000, GREEN)]),
        ("Baixo", [(40, 250, NAVY), (700, 1500, GREEN)]),
        ("Caixa / aro", [(150, 250, NAVY), (2000, 5000, GREEN)]),
        ("Chimbal / pratos", [(6000, 12000, GREEN)]),
        ("Guitarra (skank)", [(200, 800, NAVY), (2000, 4000, GREEN)]),
        ("Órgão", [(150, 800, NAVY), (2000, 4000, GREEN)]),
        ("Voz principal", [(100, 400, NAVY), (2000, 5000, GREEN), (5000, 9000, ORANGE)]),
        ("Backing vocals", [(200, 500, NAVY), (2000, 5000, GREEN)]),
    ]
    parts = []
    for f in (20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000):
        lab = f"{f // 1000}k" if f >= 1000 else str(f)
        parts.append(f'<line x1="{X(f):.1f}" y1="8" x2="{X(f):.1f}" y2="{h - 30}" stroke="#{PAPER_DIM}"/>')
        parts.append(_t(X(f), h - 18, lab, 8, INK))
    parts.append(_t((x0 + x1) / 2, h - 4, "Frequência (Hz, escala logarítmica)", 8, MUTED))
    for i, (name, spans) in enumerate(rows):
        y = 12 + i * 25
        parts.append(_t(x0 - 6, y + 11, name, 8.5, NAVY, "end", "bold"))
        for a, b, c in spans:
            parts.append(f'<rect x="{X(a):.1f}" y="{y}" width="{X(b) - X(a):.1f}" height="15" rx="4" fill="#{c}"/>')
    return _svg(w, h, "".join(parts))


def legend(items: list[tuple[str, str]]) -> str:
    return '<div class="legend">' + "".join(
        f'<span><i style="background:#{c}"></i>{t}</span>' for c, t in items
    ) + "</div>"


def panorama_svg() -> str:
    w, h = 495, 166
    cx, cy, r = 247, 148, 132
    parts = [f'<path d="M{cx - r},{cy} A{r},{r} 0 0 1 {cx + r},{cy}" fill="#{PAPER_DIM}" stroke="#{NAVY}"/>']
    parts.append(_t(cx - r, cy + 14, "L (esquerda)", 8.5, NAVY, weight="bold"))
    parts.append(_t(cx + r, cy + 14, "R (direita)", 8.5, NAVY, weight="bold"))
    parts.append(_t(cx, cy + 14, "centro", 8.5, NAVY, weight="bold"))
    items = [
        (0, 0.85, "Voz principal", GOLD), (0, 0.6, "Baixo", NAVY), (0, 0.38, "Bumbo · caixa", NAVY),
        (-28, 0.7, "Guitarra skank", GREEN), (28, 0.7, "Órgão", GREEN),
        (-55, 0.82, "Backing A", ORANGE), (55, 0.82, "Backing B", ORANGE),
        (-24, 0.97, "2ª voz", GOLD), (18, 0.52, "Chimbal", MUTED),
    ]
    for ang, rr, name, c in items:
        a = math.radians(90 - ang)
        x, y = cx + math.cos(a) * r * rr, cy - math.sin(a) * r * rr
        parts.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="5" fill="#{c}"/>')
        parts.append(_t(x, y - 8, name, 8, NAVY, weight="bold"))
    return _svg(w, h, "".join(parts))


def mic_svg() -> str:
    w, h = 495, 120
    parts = [
        f'<circle cx="60" cy="60" r="30" fill="#{PAPER_DIM}" stroke="#{NAVY}"/>',
        _t(60, 64, "cantor(a)", 8.5, NAVY, weight="bold"),
        f'<line x1="170" y1="25" x2="170" y2="95" stroke="#{GREEN}" stroke-width="4"/>',
        _t(170, 112, "filtro anti-pop", 8, GREEN, weight="bold"),
        f'<rect x="250" y="45" width="60" height="30" rx="14" fill="#{NAVY}"/>',
        _t(280, 64, "mic", 8.5, PAPER, weight="bold"),
        f'<path d="M92,60 L245,60" stroke="#{GOLD}" stroke-width="1.5" stroke-dasharray="4,3"/>',
        _t(130, 50, "≈ 5–10 cm", 8, INK),
        _t(210, 50, "", 8, INK),
        _t(170, 15, "distância boca–mic ≈ 15–25 cm", 8.5, ORANGE, weight="bold"),
        f'<rect x="340" y="30" width="150" height="60" rx="6" fill="#FFFFFF" stroke="#{NAVY}"/>',
        _t(415, 48, "Sala: longe de paredes", 8, NAVY),
        _t(415, 61, "e janelas; cortinas, sofá", 8, NAVY),
        _t(415, 74, "e roupas ajudam a absorver", 8, NAVY),
    ]
    return _svg(w, h, "".join(parts))


def drum_grid(rows: list[tuple[str, str, str]], counting: bool = True) -> str:
    """Grade de 16 semicolcheias de um compasso 4/4.

    Cada linha: (rótulo, padrão de 16 caracteres, cor). 'x' = golpe, 'o' = golpe
    acentuado, '.' = pausa.
    """
    labels = []
    for beat in range(1, 5):
        labels += [str(beat), "e", "&amp;", "a"]
    head = '<tr><th class="gl"></th>' + "".join(
        f'<th class="{"beat" if i % 4 == 0 else ""}">{labels[i]}</th>' for i in range(16)
    ) + "</tr>"
    body = ""
    for name, pattern, color in rows:
        cells = ""
        for i, ch in enumerate(pattern.replace(" ", "")):
            cls = "beat" if i % 4 == 0 else ""
            if ch in "xo":
                style = f'background:#{color};' + ("box-shadow: inset 0 0 0 2px #0E1F38;" if ch == "o" else "")
                cells += f'<td class="{cls} hit" style="{style}"></td>'
            elif ch != ".":
                cells += f'<td class="{cls} txt">{esc(ch)}</td>'
            else:
                cells += f'<td class="{cls}"></td>'
        body += f'<tr><th class="gl">{name}</th>{cells}</tr>'
    return f'<table class="grid">{head if counting else ""}{body}</table>'


def arrangement_map() -> str:
    sections = [
        ("Intro", 4, "DCE6F2"), ("Verso 1", 8, "FFF3C4"), ("Refrão", 8, "F7D98B"),
        ("Verso 2", 8, "FFF3C4"), ("Refrão", 8, "F7D98B"), ("Ponte", 8, "D8E8DC"),
        ("Refrão final", 8, "F7D98B"), ("Final", 4, "DCE6F2"),
    ]
    total = sum(s[1] for s in sections)
    bar = '<div class="arr">' + "".join(
        f'<div style="flex:{n};background:#{c}"><b>{t}</b><span>{n} comp.</span></div>' for t, n, c in sections
    ) + "</div>"
    inst = [
        ("Bateria", "◐●●●●◐●●"), ("Baixo", "○●●●●●●◐"), ("Guitarra skank", "●●●●●○●○"),
        ("Órgão bubble", "○○●○●●●○"), ("Voz principal", "○●●●●●●○"), ("2ª voz", "○○●○●○●○"),
        ("Backing vocals", "○○◐○●◐●○"),
    ]
    rows = "".join(
        "<tr><th>" + n + "</th>" + "".join(f"<td>{c}</td>" for c in marks) + "</tr>" for n, marks in inst
    )
    head = "<tr><th></th>" + "".join(f"<th>{t}</th>" for t, _, _ in sections) + "</tr>"
    matrix = f'<table class="matrix">{head}{rows}</table>'
    minutes = f"{total * 4 / 76:.2f}".replace(".", ",")
    note = p(f"Total: {total} compassos de 4/4. A 76 BPM: {total} × 4 = {total * 4} tempos ÷ 76 ≈ {minutes} min "
             "≈ 2 min 57 s. ● toca · ◐ toca parcialmente/entra no meio · ○ não toca.", "small")
    return '<div class="arrmap">' + bar + matrix + note + '</div>'


# ---------------------------------------------------------------------------
# Estilo e paginação
# ---------------------------------------------------------------------------

CSS = f"""
@page {{ size: {PAGE_W}px {PAGE_H}px; margin: 0; }}
* {{ box-sizing: border-box; }}
html, body {{ margin: 0; padding: 0; background: #{PAPER}; }}
body {{ font-family: Arial, Helvetica, sans-serif; color: #{INK}; font-size: 9.3px; line-height: 1.42;
       -webkit-font-smoothing: antialiased; }}
#src {{ width: {PAGE_W - 2 * MARGIN}px; }}
.page {{ width: {PAGE_W}px; height: {PAGE_H}px; position: relative; overflow: hidden; background: #{PAPER}; }}
.page .hdr {{ position: absolute; left: {MARGIN}px; right: {MARGIN}px; top: 22px; height: 16px; display: flex;
             justify-content: space-between; font-size: 7.2px; letter-spacing: .06em; text-transform: uppercase;
             border-bottom: 1.2px solid #{GOLD}; }}
.page .hdr .l {{ color: #{GREEN}; font-weight: bold; }}
.page .hdr .r {{ color: #{MUTED}; }}
.page .ftr {{ position: absolute; left: {MARGIN}px; right: {MARGIN}px; bottom: 20px; display: flex; justify-content: space-between;
             font-size: 7.2px; color: #{MUTED}; }}
.page .ftr .n {{ color: #{GREEN}; font-weight: bold; }}
.page .body {{ position: absolute; left: {MARGIN}px; right: {MARGIN}px; top: 48px; height: {PAGE_H - 48 - 42}px; overflow: hidden;
              display: flow-root; }}
p {{ margin: 0 0 6px; text-align: left; hyphens: auto; -webkit-hyphens: auto; }}
p.small, .small {{ font-size: 8.2px; color: #{MUTED}; }}
b, strong {{ color: #{NAVY}; }}
h2 {{ font-family: Georgia, 'Times New Roman', serif; color: #{NAVY}; font-size: 14.5px; line-height: 1.25;
     margin: 12px 0 6px; padding-bottom: 3px; border-bottom: 1px solid #{PAPER_DIM}; }}
h3 {{ font-size: 10.4px; color: #{GREEN}; margin: 9px 0 4px; }}
ul, ol {{ margin: 0 0 7px; padding-left: 17px; }}
li {{ margin: 0 0 2.5px; }}
ol.steps {{ counter-reset: st; list-style: none; padding-left: 0; }}
ol.steps > li {{ counter-increment: st; position: relative; padding-left: 22px; margin-bottom: 4px; }}
ol.steps > li::before {{ content: counter(st); position: absolute; left: 0; top: 0; width: 15px; height: 15px;
     border-radius: 50%; background: #{NAVY}; color: #{PAPER}; font-weight: bold; font-size: 8px; line-height: 15px;
     text-align: center; }}
ol.steps[start] > li::before {{ content: counter(st); }}
ul.check {{ list-style: none; padding-left: 0; }}
ul.check > li {{ position: relative; padding-left: 17px; }}
ul.check > li::before {{ content: ''; position: absolute; left: 1px; top: 1.5px; width: 9px; height: 9px;
     border: 1.4px solid #{GREEN}; border-radius: 2px; background: #FFFFFF; }}
.ui {{ font-weight: bold; color: #{NAVY}; background: #FFF3C4; padding: 0 2px; border-radius: 2px; }}
kbd {{ display: inline-block; font-family: Menlo, monospace; font-size: 8px; line-height: 11px; padding: 0 3px;
      border: 1px solid #{INK}; border-bottom-width: 2px; border-radius: 3px; background: #FFFFFF; color: #{NAVY}; }}
.combo {{ white-space: nowrap; }}
code {{ font-family: Menlo, monospace; font-size: 8.3px; background: #FFFFFF; border: 1px solid #{PAPER_DIM};
       padding: 0 2px; border-radius: 2px; }}
pre {{ font-family: Menlo, monospace; font-size: 8px; line-height: 1.4; background: #{NAVY}; color: #{PAPER};
      padding: 8px 10px; border-radius: 6px; margin: 0 0 8px; white-space: pre-wrap; }}
table.data {{ width: 100%; border-collapse: separate; border-spacing: 0; margin: 2px 0 9px; background: #FFFFFF;
             border: 1px solid #{PAPER_DIM}; border-radius: 6px; overflow: hidden; font-size: 8.4px; line-height: 1.38; }}
table.data caption {{ caption-side: top; text-align: left; font-size: 8.2px; font-weight: bold; color: #{GREEN};
                     padding: 0 0 3px 7px; }}
table.data th {{ background: #{NAVY}; color: #{PAPER}; text-align: left; padding: 4px 6px; font-size: 8.2px; }}
table.data td {{ padding: 3.5px 6px; vertical-align: top; border-top: 1px solid #{PAPER_DIM}; }}
table.data tbody tr:nth-child(even) td {{ background: #FCFAF4; }}
table.data td:first-child {{ font-weight: bold; color: #{NAVY}; }}
table.data.plain td:first-child {{ font-weight: normal; color: #{INK}; }}
.callout {{ background: #FFFFFF; border-radius: 7px; border-left: 4px solid #{GREEN}; padding: 7px 10px 4px;
           margin: 4px 0 9px; }}
.callout .co-title {{ font-size: 7.6px; font-weight: bold; text-transform: uppercase; letter-spacing: .07em;
                     color: #{GREEN}; margin-bottom: 3px; }}
.callout.atencao {{ border-left-color: #{ORANGE}; }} .callout.atencao .co-title {{ color: #B86E00; }}
.callout.qa {{ border-left-color: #{NAVY}; background: #F2F5FA; }} .callout.qa .co-title {{ color: #{NAVY}; }}
.callout.ia {{ border-left-color: #{GOLD}; background: #FFFBEA; }} .callout.ia .co-title {{ color: #8A6A00; }}
.callout.verificar {{ border-left-color: #{MUTED}; }} .callout.verificar .co-title {{ color: #{MUTED}; }}
.callout p:last-child, .callout ul:last-child, .callout ol:last-child {{ margin-bottom: 3px; }}
.exercise {{ border: 1.4px dashed #{GOLD}; border-radius: 8px; padding: 7px 10px 6px; margin: 6px 0 9px;
            background: #FFFDF6; }}
.exercise .ex-title {{ font-family: Georgia, serif; font-weight: bold; color: #{NAVY}; font-size: 10.5px; margin-bottom: 4px; }}
.exercise ol {{ margin-bottom: 5px; }}
.expected {{ background: #E8F0EA; border-radius: 5px; padding: 4px 7px; font-size: 8.8px; }}
figure {{ margin: 4px 0 10px; padding: 9px 10px 6px; background: #FFFFFF; border-radius: 8px; text-align: center; }}
figure svg {{ max-width: 100%; height: auto; display: block; margin: 0 auto; }}
figcaption {{ font-size: 7.8px; color: #{MUTED}; margin-top: 5px; text-align: left; }}
.legend {{ font-size: 7.8px; color: #{INK}; margin: -6px 0 9px; }}
.legend span {{ margin-right: 12px; white-space: nowrap; }}
.legend i {{ display: inline-block; width: 9px; height: 9px; border-radius: 2px; margin-right: 4px; vertical-align: -1px; }}
.cards {{ display: grid; gap: 7px; margin: 3px 0 9px; }}
.cards.cols2 {{ grid-template-columns: 1fr 1fr; }} .cards.cols3 {{ grid-template-columns: 1fr 1fr 1fr; }}
.card {{ background: #FFFFFF; border-radius: 8px; padding: 7px 9px; }}
.card-title {{ font-weight: bold; color: #{GREEN}; font-size: 9.4px; margin-bottom: 2px; }}
.card-text {{ font-size: 8.7px; line-height: 1.4; }}
table.grid {{ border-collapse: collapse; margin: 2px 0 4px; width: 100%; table-layout: fixed; font-size: 7.6px; }}
table.grid th {{ color: #{MUTED}; font-weight: normal; padding: 1px 0; text-align: center; }}
table.grid th.beat {{ color: #{NAVY}; font-weight: bold; }}
table.grid th.gl {{ width: 86px; text-align: right; padding-right: 6px; color: #{NAVY}; font-weight: bold; }}
table.grid td {{ height: 15px; border: 1px solid #{PAPER_DIM}; background: #FFFFFF; text-align: center;
                font-size: 7.4px; font-weight: bold; color: #{NAVY}; }}
table.grid td.beat {{ border-left: 2px solid #{INK}; }}
.gridwrap {{ background: #FFFFFF; border-radius: 8px; padding: 7px 9px 5px; margin: 3px 0 9px; }}
.gridwrap .gt {{ font-weight: bold; color: #{NAVY}; font-size: 9.2px; margin-bottom: 2px; }}
.gridwrap .gd {{ font-size: 8.2px; color: #{INK}; margin-top: 3px; }}
.arr {{ display: flex; gap: 2px; margin: 2px 0 6px; border-radius: 6px; overflow: hidden; }}
.arr div {{ padding: 5px 3px; text-align: center; font-size: 7.6px; color: #{NAVY}; }}
.arr b {{ display: block; font-size: 8px; }} .arr span {{ font-size: 7px; color: #{MUTED}; }}
table.matrix {{ width: 100%; border-collapse: collapse; font-size: 8.2px; margin-bottom: 5px; background: #FFFFFF; }}
table.matrix th, table.matrix td {{ border: 1px solid #{PAPER_DIM}; padding: 2px 3px; text-align: center; }}
table.matrix th:first-child {{ text-align: left; color: #{NAVY}; }}
table.matrix tr:first-child th {{ background: #{NAVY}; color: #{PAPER}; font-size: 7.6px; }}
table.matrix td {{ color: #{GREEN}; font-size: 9px; }}
.chapter {{ margin: 6px 0 12px; padding: 16px 18px 12px; background: #{NAVY}; border-radius: 10px; }}
.chapter .ch-eyebrow {{ color: #{GOLD}; font-size: 8px; font-weight: bold; letter-spacing: .12em; text-transform: uppercase; }}
.chapter h1 {{ font-family: Georgia, serif; color: #{PAPER}; font-size: 22px; line-height: 1.2; margin: 4px 0 6px; }}
.chapter .ch-num {{ color: #{GOLD}; margin-right: 9px; }}
.chapter .ch-lead {{ color: #DCE6F2; font-size: 10px; margin: 0; }}
.chapter .ch-lead b {{ color: #{GOLD}; }}
.toc-title {{ font-family: Georgia, serif; color: #{NAVY}; font-size: 22px; margin: 4px 0 10px; }}
ol.toc {{ list-style: none; padding: 0; margin: 0; }}
ol.toc li {{ display: flex; align-items: baseline; margin: 0; padding: 0.7px 0; }}
ol.toc li .t {{ flex: 0 1 auto; }}
ol.toc li .dots {{ flex: 1 1 auto; border-bottom: 1px dotted #{MUTED}; margin: 0 5px; transform: translateY(-3px); min-width: 12px; }}
ol.toc li .pg {{ flex: 0 0 auto; font-weight: bold; color: #{GREEN}; }}
ol.toc li.l1 {{ font-weight: bold; color: #{NAVY}; font-size: 10px; margin-top: 5px; }}
ol.toc li.l2 {{ padding-left: 16px; font-size: 8.5px; }}
.cover, .closing {{ width: {PAGE_W}px; height: {PAGE_H}px; background: #{NAVY}; position: relative; overflow: hidden; }}
.cover .eyebrow {{ position: absolute; left: 50px; top: 60px; right: 50px; color: #{GOLD}; font-weight: bold;
                  font-size: 9.5px; letter-spacing: .12em; }}
.cover .title {{ position: absolute; left: 50px; top: 170px; right: 40px; font-family: Georgia, serif; font-weight: bold;
                color: #{PAPER}; font-size: 44px; line-height: 1.08; }}
.cover .subtitle {{ position: absolute; left: 50px; top: 290px; right: 50px; color: #{GOLD}; font-weight: bold;
                   font-size: 21px; line-height: 1.25; }}
.cover .lead {{ position: absolute; left: 50px; top: 375px; right: 90px; color: #DCE6F2; font-size: 12.5px; line-height: 1.5; }}
.cover .meta {{ position: absolute; left: 50px; bottom: 70px; right: 50px; color: #{PAPER}; font-size: 8.8px; line-height: 1.6; }}
.cover .meta b {{ color: #{GOLD}; }}
.cover .bars {{ position: absolute; right: 50px; bottom: 150px; display: flex; align-items: center; gap: 7px; height: 90px; }}
.cover .bars i {{ display: block; width: 7px; border-radius: 4px; background: #{GOLD}; }}
.cover .chips {{ position: absolute; left: 50px; top: 500px; right: 50px; display: flex; flex-wrap: wrap; gap: 6px; }}
.cover .chips span {{ border: 1px solid #{GOLD}; color: #{PAPER}; border-radius: 12px; padding: 3px 9px; font-size: 8.6px; }}
.pb {{ height: 0; }}
table.shortcuts tr.grp td {{ background: #{PAPER_DIM} !important; font-weight: bold !important; color: #{GREEN} !important; padding: 3px 6px; }}
table.shortcuts td {{ padding: 2px 5px; }}
table.shortcuts kbd {{ font-size: 7.3px; line-height: 10px; padding: 0 2px; }}
.arrmap {{ margin-bottom: 6px; }}
"""

JS = r"""
(function(){
  const warnings = [];
  window.__warnings = warnings;
  function fits(body){ return body.scrollHeight <= body.clientHeight + 0.5; }
  function isHeading(el){ return /^H[2-4]$/.test(el.tagName) || el.classList.contains('kwn'); }
  function unitsOf(el){
    if (el.tagName === 'TABLE' && el.classList.contains('data')) return [...el.tBodies[0].rows];
    if (el.tagName === 'UL' || el.tagName === 'OL') return [...el.children];
    return null;
  }
  function shellOf(el){
    const s = el.cloneNode(false);
    if (el.tagName === 'TABLE') {
      for (const c of el.children) { if (c.tagName !== 'TBODY') s.appendChild(c.cloneNode(true)); }
      s.appendChild(document.createElement('tbody'));
    }
    return s;
  }
  function container(shell){ return shell.tagName === 'TABLE' ? shell.tBodies[0] : shell; }

  window.paginate = function(){
    const src = document.getElementById('src');
    const out = document.getElementById('out');
    const blocks = [...src.children];
    let body = null, page = null, chapter = '', pending = [];
    function newPage(){
      page = document.createElement('div');
      page.className = 'page';
      page.dataset.chapter = chapter;
      page.innerHTML = '<div class="hdr"><span class="l"></span><span class="r">Apostila GarageBand · Garapuvu SoundLab</span></div>' +
                       '<div class="body"></div><div class="ftr"><span>__FOOTER__</span><span class="n"></span></div>';
      out.appendChild(page);
      body = page.querySelector('.body');
      pending = [];
    }
    function splitInto(el){
      const units = unitsOf(el);
      if (!units || units.length < 2) return 'none';
      const shell = shellOf(el);
      const box = container(shell);
      body.appendChild(shell);
      let k = 0;
      for (const u of units) {
        box.appendChild(u);
        if (!fits(body)) { box.removeChild(u); break; }
        k++;
      }
      const n = units.length;
      if (k < Math.min(2, n)) {
        // devolve tudo
        units.forEach(u => container(el).appendChild(u));
        body.removeChild(shell);
        return 'none';
      }
      if (n - k === 1 && k >= 3) { container(el).insertBefore(box.lastElementChild, container(el).firstChild); k--; }
      if (k === n) return null;
      // o restante continua no elemento original
      if (el.tagName === 'OL') { const st = parseInt(el.getAttribute('start') || '1', 10); el.setAttribute('start', st + k); shell.setAttribute('start', st); el.style.counterReset = 'st ' + (st + k - 1); }
      if (el.tagName === 'TABLE') { const cap = el.querySelector('caption'); if (cap && !cap.dataset.cont) { cap.dataset.cont = '1'; cap.textContent += ' (continuação)'; } }
      return el;
    }
    function place(el){
      if (el.classList.contains('cover') || el.classList.contains('closing')) {
        out.appendChild(el); body = null; return;
      }
      if (el.classList.contains('pb')) { if (body && body.children.length) newPage(); return; }
      if (el.dataset && el.dataset.chapter) {
        chapter = el.dataset.chapter;
        if (el.classList.contains('chapter') && (!body || body.children.length)) newPage();
        if (body && page && body.children.length === 0) page.dataset.chapter = chapter;
      }
      if (!body) newPage();
      body.appendChild(el);
      if (fits(body)) { if (isHeading(el) || el.classList.contains('chapter')) pending.push(el); else pending = []; return; }
      body.removeChild(el);
      const onlyPending = body.children.length === pending.length;
      const rest = splitInto(el);
      if (rest !== 'none') {
        pending = [];
        if (rest) { newPage(); place(rest); }
        return;
      }
      if (onlyPending) {
        body.appendChild(el); pending = [];
        warnings.push('Bloco maior que a página: ' + (el.id || el.className || el.tagName) + ' ' + (el.textContent || '').slice(0, 60));
        return;
      }
      const carry = pending;
      carry.forEach(h => body.removeChild(h));
      newPage();
      carry.forEach(h => { body.appendChild(h); pending.push(h); });
      place(el);
    }
    // Sumário (placeholder) antes da paginação
    const entries = [...src.querySelectorAll('[data-toc]')];
    const toc = document.getElementById('toc-list');
    if (toc) {
      entries.forEach((e, i) => {
        const li = document.createElement('li');
        li.className = 'l' + e.dataset.toc;
        li.innerHTML = '<span class="t"></span><span class="dots"></span><span class="pg">00</span>';
        li.querySelector('.t').textContent = e.dataset.tocTitle;
        li.dataset.target = e.id;
        toc.appendChild(li);
      });
    }
    blocks.forEach(place);
    const pages = [...out.children];
    const total = pages.length;
    pages.forEach((pg, i) => {
      const n = pg.querySelector('.ftr .n');
      if (n) n.textContent = String(i + 1).padStart(2, '0') + '/' + String(total).padStart(2, '0');
      const l = pg.querySelector('.hdr .l');
      if (l) l.textContent = pg.dataset.chapter || 'Apostila Completa';
    });
    document.querySelectorAll('ol.toc li').forEach(li => {
      const t = document.getElementById(li.dataset.target);
      if (!t) return;
      const pg = t.closest('.page');
      li.querySelector('.pg').textContent = String(pages.indexOf(pg) + 1);
    });
    // checagem de transbordo
    pages.forEach((pg, i) => { const b = pg.querySelector('.body'); if (b && !fits(b)) warnings.push('Transbordo na página ' + (i + 1)); });
    return total;
  };
})();
"""

SWIFT_RENDERER = r'''
import AppKit
import WebKit
import PDFKit

let pageW: CGFloat = __W__
let pageH: CGFloat = __H__
let args = CommandLine.arguments
guard args.count == 3 else { fatalError("uso: render input.html output.pdf") }
let input = URL(fileURLWithPath: args[1])
let output = URL(fileURLWithPath: args[2])

let app = NSApplication.shared
app.setActivationPolicy(.prohibited)

final class Loader: NSObject, WKNavigationDelegate {
    var done = false
    var failed: Error?
    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) { done = true }
    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) { failed = error; done = true }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) { failed = error; done = true }
}

func spin(_ until: () -> Bool) {
    while !until() { RunLoop.main.run(until: Date().addingTimeInterval(0.02)) }
}

let web = WKWebView(frame: NSRect(x: 0, y: 0, width: pageW, height: pageH))
let window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: pageW, height: pageH),
                      styleMask: [.borderless], backing: .buffered, defer: false)
window.contentView = web
let loader = Loader()
web.navigationDelegate = loader
web.loadFileURL(input, allowingReadAccessTo: input.deletingLastPathComponent())
spin { loader.done }
if let error = loader.failed { fputs("Falha ao carregar HTML: \(error)\n", stderr); exit(1) }

var pageCount = 0
var jsDone = false
web.evaluateJavaScript("paginate()") { result, error in
    if let error = error { fputs("Erro de paginação: \(error)\n", stderr); exit(1) }
    pageCount = (result as? NSNumber)?.intValue ?? 0
    jsDone = true
}
spin { jsDone }
var warnDone = false
web.evaluateJavaScript("JSON.stringify(window.__warnings || [])") { result, _ in
    if let text = result as? String, text != "[]" { print("Avisos de layout: \(text)") }
    warnDone = true
}
spin { warnDone }
guard pageCount > 0 else { fputs("Nenhuma página gerada\n", stderr); exit(1) }

let document = PDFDocument()
for index in 0..<pageCount {
    let config = WKPDFConfiguration()
    config.rect = CGRect(x: 0, y: CGFloat(index) * pageH, width: pageW, height: pageH)
    var data: Data?
    var finished = false
    web.createPDF(configuration: config) { result in
        switch result {
        case .success(let value): data = value
        case .failure(let error): fputs("Falha na página \(index + 1): \(error)\n", stderr)
        }
        finished = true
    }
    spin { finished }
    guard let bytes = data, let single = PDFDocument(data: bytes), let page = single.page(at: 0) else { exit(1) }
    document.insert(page, at: document.pageCount)
}
document.documentAttributes = [
    PDFDocumentAttribute.titleAttribute: "__TITLE__",
    PDFDocumentAttribute.authorAttribute: "Projeto Social Garapuvu",
    PDFDocumentAttribute.subjectAttribute: "Módulo 5 · Garapuvu SoundLab — Produção Musical com IA e Visão de QA",
    PDFDocumentAttribute.creatorAttribute: "gerar_apostila.py (WebKit + PDFKit)"
]
guard document.write(to: output), let check = PDFDocument(url: output), check.pageCount == pageCount else {
    fputs("Falha ao gravar o PDF\n", stderr); exit(1)
}
print("PDF gerado: \(output.path) (\(pageCount) páginas)")
'''


# ---------------------------------------------------------------------------
# Conteúdo
# ---------------------------------------------------------------------------

def cover() -> str:
    heights = [38, 60, 90, 52, 74, 42, 96, 62, 40, 77, 48]
    bars = "".join(f'<i style="height:{h}px"></i>' for h in heights)
    chips = "".join(f"<span>{c}</span>" for c in [
        "Fundamentos de áudio", "Teoria aplicada ao reggae", "Tour do GarageBand",
        "Projeto-piloto passo a passo", "Gravação de vozes", "Mixagem e masterização",
        "Plano de testes de áudio", "IA com responsabilidade",
    ])
    return f"""
<div class="cover">
  <div class="eyebrow">PROJETO SOCIAL GARAPUVU · MÓDULO 5 · APOSTILA COMPLETA</div>
  <div class="title">Garapuvu SoundLab</div>
  <div class="subtitle">GarageBand com olhar de QA<br>Produção Musical com IA e Visão de QA</div>
  <div class="lead">Do primeiro compasso ao arquivo final testado: um guia passo a passo para produzir a demo
  original de reggae do piloto — instrumentos, voz principal, segunda voz e backing vocals — e para revisar cada
  entrega com critérios observáveis, como se faz em qualidade de software.</div>
  <div class="chips">{chips}</div>
  <div class="bars">{bars}</div>
  <div class="meta"><b>Versão 1.0 · dezembro de 2026.</b> Material de apoio da aula introdutória “GarageBand com olhar de QA”.<br>
  Referência de software: GarageBand para Mac 10.4.x (testado com 10.4.15; manual oficial consultado na versão 10.4.14).<br>
  Trilha com lançamento planejado para 2027 — datas, duração e critérios finais serão validados com a turma.</div>
</div>"""


def toc_block() -> str:
    return ('<div class="toc-title" id="sumario" data-chapter="Sumário">Sumário</div>'
            '<ol class="toc" id="toc-list"></ol>')


def closing() -> str:
    heights = [38, 60, 90, 52, 74, 42, 96, 62, 40, 77, 48]
    bars = "".join(f'<i style="height:{h}px"></i>' for h in heights)
    return f"""
<div class="closing cover">
  <div class="eyebrow">PROJETO SOCIAL GARAPUVU · GARAPUVU SOUNDLAB</div>
  <div class="title">Criar. Escutar.<br>Testar. Aprender.</div>
  <div class="subtitle">A IA sugere. A equipe escuta e decide.</div>
  <div class="lead">Esta apostila complementa o e-book e o caderno de prompts do Módulo 5. Use-a como roteiro de
  estudo, como guia de bancada durante as sessões no GarageBand e como base para o pacote de QA da demo.
  Sugestões e correções são bem-vindas: registre-as como faria com um defeito — com passo a passo, evidência e
  versão.</div>
  <div class="bars">{bars}</div>
  <div class="meta">Trilha em preparação · lançamento planejado para 2027.<br>Projeto Social Garapuvu — formação gratuita e remota em qualidade de software.</div>
</div>"""


# === CONTEÚDO DOS CAPÍTULOS ===

def cap_1() -> list[str]:
    return [
        chapter(
            "Como usar esta apostila",
            "O e-book apresentou a trilha; o caderno de prompts organizou o diálogo com a IA. Esta apostila é o "
            "<b>guia de bancada</b>: explica o porquê de cada conceito e mostra, passo a passo, como aplicá-lo no "
            "GarageBand e como verificar o resultado com olhar de QA.",
        ),
        section("Para quem é e como estudar"),
        p("A apostila foi escrita para quem nunca produziu música no computador, mas também traz detalhes úteis para "
          "quem já toca um instrumento ou já usou outro editor de áudio. Ela segue a ordem natural de um projeto: "
          "fundamentos de áudio e de música, tour pelo GarageBand, construção da demo de reggae do piloto, gravação "
          "de vozes, mixagem, masterização e, por fim, o pacote de qualidade da entrega."),
        p("Sugestão de estudo: leia o capítulo, faça o exercício ao final com o GarageBand aberto e só então avance. "
          "Cada exercício traz um <b>resultado esperado</b> — compare o que você obteve com ele, como faria ao executar "
          "um caso de teste. Diferenças não são “erros pessoais”: são informação para investigar."),
        cards([
            ("Passos numerados", "Sequências para executar no GarageBand. Os nomes de menus aparecem destacados, "
             "em inglês e, quando útil, em português: " + menu("Share", "Export Song to Disk") + "."),
            ("Atalhos de teclado", "Indicados como " + kbd("Command-S") + ". Todos foram conferidos no manual oficial "
             "da Apple (tabela completa no Capítulo 10)."),
            ("Quadros coloridos", "<b>Dica</b> (verde), <b>Atenção</b> (laranja), <b>Olhar de QA</b> (azul), "
             "<b>IA com responsabilidade</b> (dourado) e <b>Confira na sua versão</b> (marrom)."),
            ("Exercícios", "Ao final de cada capítulo, com tarefas e resultado esperado. Guarde as evidências: "
             "elas alimentam o pacote de QA do Capítulo 8."),
        ]),
        callout("verificar",
                p("O GarageBand é atualizado pela Apple sem aviso à turma. Esta apostila foi conferida com o "
                  "<b>GarageBand 10.4.15</b> (instalado) e com o <b>Manual do Usuário do GarageBand para Mac, versão "
                  "10.4.14</b> (consultado em dezembro de 2026). Se um menu ou botão estiver diferente na sua tela, "
                  "registre a diferença — isso também é um achado de QA — e consulte o manual da sua versão em "
                  "<code>support.apple.com/guide/garageband</code>.")),
        section("O que você precisa"),
        table(
            ["Item", "Mínimo para acompanhar", "Recomendado para gravar a demo", "Por quê"],
            [
                ["Computador", "Mac com macOS compatível com a versão atual do GarageBand (veja os requisitos na App Store)",
                 "Mac com folga de memória e armazenamento interno rápido", "Projetos com muitas trilhas e plug-ins exigem CPU e disco"],
                ["GarageBand", "Gratuito na App Store do Mac", "Mesma versão para toda a equipe", "Projetos abertos em versões diferentes podem mudar ou perder recursos"],
                ["Espaço livre", "Alguns GB para o app e os sons essenciais", "Reserve 20 GB ou mais para a biblioteca completa e as gravações",
                 "A biblioteca de sons completa é grande; áudio não comprimido ocupa ≈ 16 MB por minuto por trilha estéreo em 24 bits"],
                ["Fones de ouvido", "Qualquer fone com fio", "Fone fechado (over-ear) com fio", "Evita vazamento do playback no microfone e a latência do Bluetooth"],
                ["Microfone", "Microfone interno do Mac (só para rascunhos)", "Microfone USB ou microfone XLR + interface de áudio", "Qualidade, ruído e controle de ganho"],
                ["Interface de áudio", "Opcional", "Interface USB com pré-amplificador, phantom power (48 V) e monitoração direta",
                 "Converte o sinal do microfone com baixo ruído e permite ouvir a voz sem atraso"],
                ["Teclado MIDI", "Opcional — a Digitação Musical usa o teclado do Mac", "Teclado USB de 25 a 49 teclas", "Tocar e gravar partes com dinâmica"],
                ["Internet", "Para instalar e baixar sons", "Estável no dia da instalação", "Downloads da biblioteca de sons"],
            ],
            "Pré-requisitos de equipamento",
            [14, 27, 30, 29],
        ),
        sub("Microfone, interface e fones: o mínimo de vocabulário"),
        ul([
            "<b>Microfone dinâmico</b>: robusto, menos sensível ao ambiente; bom para salas sem tratamento acústico.",
            "<b>Microfone condensador</b>: mais detalhado e sensível; precisa de <b>phantom power</b> (48 V) fornecido pela interface "
            "e capta mais o som da sala.",
            "<b>Padrão polar cardioide</b>: capta melhor o que está à frente e rejeita parte do que vem de trás — o mais comum para voz.",
            "<b>Microfone USB</b>: já tem conversor embutido; aparece direto como dispositivo de entrada no Mac. Simples para começar.",
            "<b>Interface de áudio</b>: caixa externa (USB ou Thunderbolt) com pré-amplificadores, conversores e saída de fone. "
            "O botão de <b>ganho</b> da interface define o nível que chega ao GarageBand.",
            "<b>Fone fechado</b>: isola melhor; é o indicado para gravar voz. Fone aberto vaza som para o microfone.",
            "<b>Bluetooth</b> (inclusive AirPods): ótimo para ouvir música, ruim para gravar — adiciona atraso perceptível e, quando "
            "o microfone do fone é usado, a qualidade de áudio do sistema pode cair.",
        ]),
        section("Instalação e primeira abertura"),
        ol([
            "Instale o GarageBand pela App Store do Mac (ou atualize, se já estiver instalado). Anote a versão em "
            + menu("GarageBand", "About GarageBand") + " — ela fará parte do registro de ambiente do seu plano de testes.",
            "Abra o app e aceite o download dos sons essenciais. Para baixar toda a biblioteca, use "
            + menu("GarageBand", "Sound Library", "Download All Available Sounds") + " (em português: "
            + menu("GarageBand", "Biblioteca de Sons", "Baixar Todos os Sons Disponíveis") + ").",
            "Conecte fones, microfone e interface <b>antes</b> de abrir o projeto. Em "
            + menu("GarageBand", "Settings", "Audio/MIDI") + " (" + kbd("Command-,") + "), escolha o "
            "<b>Output Device</b> (saída) e o <b>Input Device</b> (entrada).",
            "Se o macOS pedir, permita o acesso do GarageBand ao microfone em "
            + menu("Ajustes do Sistema", "Privacidade e Segurança", "Microfone") + ". Segundo o manual, é preciso "
            "reiniciar o GarageBand depois de mudar essa permissão.",
            "Em " + menu("GarageBand", "Settings", "Advanced") + ", confirme a profundidade de bits da gravação "
            "(<b>24 bits</b> é o padrão mais usado). Não mude depois de começar a gravar.",
        ]),
        section("Sem Mac? Como participar mesmo assim"),
        p("O GarageBand existe apenas para Mac, iPhone e iPad — e a versão de iPhone/iPad tem interface e recursos "
          "diferentes da versão de Mac descrita aqui. Quem não tem Mac pode participar de três formas:"),
        ol([
            "<b>Acompanhar e testar.</b> O Capítulo 8 (QA) não depende do GarageBand: ouvir as versões exportadas, aplicar "
            "o plano de testes, registrar defeitos e conferir critérios de aceite são tarefas completas por si só.",
            "<b>Usar uma DAW no navegador</b>, como o BandLab (gratuito, funciona em Chrome no Windows, Linux e Chromebook), "
            "para praticar os exercícios. É uma <b>alternativa, não um equivalente</b>: nomes de menus, instrumentos, "
            "efeitos, recursos (por exemplo, não há o “Drummer” do GarageBand) e formatos de projeto são diferentes, e os "
            "projetos não abrem no GarageBand.",
            "<b>Trabalhar em dupla</b> com quem tem Mac, assumindo papéis como produção, gravação, documentação e QA, "
            "com troca de arquivos de áudio exportados (WAVE) — nunca de dados pessoais sem consentimento.",
        ]),
        table(
            ["Conceito (GarageBand)", "O que procurar em outra DAW"],
            [
                ["Trilha (track) de áudio / de instrumento", "Track de áudio (voz) e track MIDI/instrumento virtual"],
                ["Região (region)", "Clip, região ou bloco na linha do tempo"],
                ["Rolo de Piano (Piano Roll)", "Editor MIDI / piano roll"],
                ["Metrônomo e contagem preparatória", "Metronome / click e count-in"],
                ["Smart Controls e plug-ins", "Efeitos da trilha (EQ, compressor, reverb) e controles do instrumento"],
                ["Exportar Música para o Disco", "Export / mixdown / bounce para WAV ou MP3"],
            ],
            "Mapa de conceitos para quem usa outra ferramenta",
            [45, 55], "plain",
        ),
        section("Organização de arquivos desde o primeiro dia"),
        p("Projetos do GarageBand são salvos como um <b>pacote</b> com extensão <code>.band</code>, que contém as "
          "gravações e ajustes. Por padrão, ficam na pasta <code>Música/GarageBand</code>. Uma convenção de nomes "
          "evita a pergunta mais cara de qualquer equipe: “qual é a versão certa?”."),
        pre_block("""SoundLab_Piloto/
├── 01_projeto/      SoundLab_Piloto_v01.band, SoundLab_Piloto_v02.band ...
├── 02_exports/      SoundLab_Piloto_v02_mix_2026-12-02.wav
├── 03_referencias/  faixas de referência (apenas para escuta interna)
├── 04_letra_e_cifra/ letra_v03.md, cifra_v02.md
└── 05_qa/           plano_de_testes.md, defeitos.csv, evidencias/"""),
        callout("qa",
                p("Versão sem identificação é risco de entrega. Combine com a turma: (1) cada mudança relevante gera "
                  "<b>nova versão</b> com <b>Salvar como</b> (" + kbd("Shift-Command-S") + "); (2) o arquivo exportado leva "
                  "o mesmo número de versão do projeto; (3) uma linha no registro de mudanças explica o que mudou e por "
                  "quê. Assim, todo defeito pode ser rastreado até a versão em que apareceu.")),
        exercise("Preparar o ambiente",
                 ["Instale ou atualize o GarageBand e anote a versão exibida no menu Sobre.",
                  "Conecte fones (e microfone/interface, se tiver) e selecione-os nos Ajustes de Áudio/MIDI.",
                  "Crie a estrutura de pastas sugerida acima.",
                  "Escreva um “registro de ambiente”: modelo do Mac, versão do macOS, versão do GarageBand, "
                  "dispositivos de entrada e saída."],
                 "um registro de ambiente com quatro linhas preenchidas e as pastas criadas. Esse registro será "
                 "anexado ao plano de testes no Capítulo 8."),
    ]


def pre_block(text: str) -> str:
    return f"<pre>{esc(text)}</pre>"


def cap_2() -> list[str]:
    return [
        chapter(
            "Fundamentos de áudio para quem produz",
            "Antes de mexer em botões, entenda o que eles controlam: frequência, amplitude, timbre, envelope, "
            "conversão digital, estéreo e latência. São os conceitos por trás de cada decisão de gravação e mixagem.",
        ),
        section("O que é som"),
        p("Som é uma <b>vibração</b> que se propaga por um meio — no nosso caso, o ar — como variações de pressão. "
          "Uma corda de violão, a pele de um tambor ou as pregas vocais movimentam o ar; o ouvido converte essas "
          "variações em sinais nervosos. Um microfone faz algo parecido: transforma variações de pressão em um sinal "
          "elétrico, que a interface converte em números."),
        p("A audição humana costuma ser descrita entre cerca de <b>20 Hz e 20 kHz</b>, com grande variação entre "
          "pessoas; a sensibilidade aos agudos diminui com a idade e com a exposição a volume alto. Por isso, "
          "conclusões sobre graves e agudos devem ser conferidas por mais de uma pessoa e em mais de um sistema de som."),
        section("Frequência e altura"),
        p("<b>Frequência</b> é o número de ciclos por segundo de uma onda, medida em hertz (Hz). Percebemos frequências "
          "mais altas como sons mais <b>agudos</b> e frequências mais baixas como sons mais <b>graves</b>: essa percepção "
          "é a <b>altura</b>. Ao <b>dobrar</b> a frequência, ouvimos a mesma nota uma <b>oitava</b> acima."),
        figure(waves_svg(), "frequência: quanto mais ciclos no mesmo intervalo de tempo, mais aguda a percepção."),
        table(
            ["Referência", "Frequência aproximada", "Comentário"],
            [
                ["Lá 440 (A4)", "440 Hz", "Afinação de referência mais comum; o Afinador do GarageBand usa 440 Hz por padrão"],
                ["Lá uma oitava abaixo", "220 Hz", "Metade da frequência = uma oitava abaixo"],
                ["Dó central", "≈ 261,6 Hz", "Chamado de C4 em muitos livros; no GarageBand aparece como <b>C3</b> (outra convenção de numeração)"],
                ["Corda Mi grave da guitarra", "≈ 82,4 Hz", "Nota mais grave da guitarra em afinação padrão"],
                ["Corda Mi grave do baixo", "≈ 41,2 Hz", "Uma oitava abaixo da guitarra"],
                ["Sibilância da voz (“s”, “ch”)", "≈ 5–9 kHz", "Região onde o “s” pode ficar áspero"],
            ],
            "Frequências de referência",
            [28, 22, 50],
        ),
        p("Instrumentos e vozes não produzem uma frequência isolada: produzem uma <b>fundamental</b> (que define a nota) "
          "e vários <b>harmônicos</b> (múltiplos da fundamental) com intensidades diferentes. É por isso que o baixo, "
          "cuja fundamental está nos graves, ainda é percebido em caixas de som pequenas: seus harmônicos chegam aos médios."),
        section("Amplitude, decibéis e dBFS"),
        p("<b>Amplitude</b> é o tamanho da variação de pressão (ou do sinal elétrico/digital). Ela se relaciona com a "
          "percepção de <b>volume</b>, que também depende da frequência e do contexto. Como o ouvido percebe "
          "intensidades em uma escala enorme, usamos o <b>decibel (dB)</b>, uma escala logarítmica que compara dois valores."),
        figure(amplitude_svg(), "amplitude: mesma frequência, níveis diferentes."),
        ul([
            "<b>+6 dB</b> ≈ dobro da amplitude do sinal; <b>−6 dB</b> ≈ metade.",
            "Uma diferença de cerca de <b>10 dB</b> costuma ser percebida como “o dobro” (ou a metade) do volume — é uma "
            "aproximação perceptiva, não uma regra exata.",
            "<b>dB SPL</b> mede pressão sonora no ar (o volume na sala ou no fone).",
            "<b>dBFS</b> (decibels full scale) mede níveis digitais em relação ao máximo possível: <b>0 dBFS</b> é o teto. "
            "Valores de sinal são negativos (−18 dBFS, −6 dBFS…). Ultrapassar o teto causa <b>clipping</b>: o topo da onda é "
            "cortado e surge distorção.",
            "<b>Headroom</b> (folga) é a distância entre o pico do sinal e 0 dBFS.",
        ]),
        callout("atencao",
                p("Proteja sua audição: trabalhe em volume moderado, faça pausas a cada 45–60 minutos e desconfie de "
                  "decisões tomadas depois de horas seguidas de escuta. Volume alto engana: quase tudo parece “melhor” "
                  "mais alto — por isso as comparações devem ser feitas em <b>volume equivalente</b>.")),
        section("Timbre"),
        p("<b>Timbre</b> é a “identidade” do som: o que diferencia um órgão de uma guitarra tocando a mesma nota, no "
          "mesmo volume. Ele resulta da combinação de harmônicos, ruídos (o ataque da palheta, o sopro), ressonâncias "
          "do instrumento e do envelope ao longo do tempo. Na mixagem, o equalizador altera o timbre ao realçar ou "
          "atenuar regiões de frequência."),
        section("Envelope ADSR"),
        p("O envelope descreve como o nível de um som evolui no tempo. O modelo <b>ADSR</b> — Attack, Decay, Sustain, "
          "Release — é usado em sintetizadores e ajuda a analisar qualquer som. Como já vimos no e-book, ADSR é um "
          "<b>modelo de envelope</b>, não “quatro pilares da música”."),
        figure(adsr_svg(), "envelope ADSR. Attack, Decay e Release são tempos; Sustain é um nível."),
        table(
            ["Etapa", "O que é", "Exemplo no piloto"],
            [
                ["Attack (ataque)", "Tempo do silêncio até o pico", "Skank de guitarra: ataque curtíssimo, bem percussivo"],
                ["Decay (decaimento)", "Tempo do pico até o nível de sustentação", "Órgão: decaimento quase nulo; piano: decaimento evidente"],
                ["Sustain (sustentação)", "<b>Nível</b> mantido enquanto a nota está pressionada", "Órgão sustenta enquanto a tecla está pressionada"],
                ["Release (liberação)", "Tempo para sumir depois de soltar a nota", "Skank: release curto (som “abafado”); pad: release longo"],
            ],
            "ADSR aplicado aos instrumentos da demo",
            [22, 38, 40],
        ),
        callout("dica",
                p("Em vários instrumentos de software, os Smart Controls expõem controles de ataque e liberação "
                  "(os nomes variam conforme o patch). Experimente: um release longo no órgão “embola” o contratempo; "
                  "um release curto deixa espaço entre os acordes — o que o reggae costuma pedir.")),
        section("Do analógico ao digital: taxa de amostragem e profundidade de bits"),
        p("Para gravar, a interface mede o sinal milhares de vezes por segundo. Cada medição é uma <b>amostra</b>."),
        ul([
            "<b>Taxa de amostragem</b> (sample rate): quantas amostras por segundo. <b>44,1 kHz</b> é o padrão do CD; "
            "<b>48 kHz</b> é comum em vídeo. Pelo teorema de Nyquist, a taxa precisa ser pelo menos o dobro da maior "
            "frequência que se quer representar — 44,1 kHz cobre até ≈ 22 kHz.",
            "<b>Profundidade de bits</b> (bit depth): quantos valores possíveis cada amostra pode ter. Cada bit acrescenta "
            "≈ 6 dB de faixa dinâmica teórica: 16 bits ≈ 96 dB; 24 bits ≈ 144 dB.",
        ]),
        table(
            ["Opção em Settings › Advanced", "Quando usar (segundo o manual da Apple)"],
            [
                ["16-bit", "Apenas para arquivos menores ou se o dispositivo só suporta 16 bits"],
                ["24-bit", "A profundidade de bits mais usada em gravação"],
                ["32-bit float", "Arquivos maiores; permite recuperar clipping digital reduzindo o ganho da região e elevar gravações baixas sem aumentar o ruído de fundo"],
            ],
            "Profundidade de bits da gravação no GarageBand",
            [30, 70],
        ),
        p("Tamanho em disco, para estimar espaço: áudio não comprimido em 44,1 kHz, 24 bits, estéreo ocupa "
          "44.100 × 3 bytes × 2 canais ≈ 265 kB por segundo ≈ <b>15,9 MB por minuto</b>. Em 16 bits, ≈ 10,6 MB por minuto. "
          "Um MP3 a 256 kbit/s ocupa ≈ 1,9 MB por minuto."),
        callout("verificar",
                p("Nos Ajustes do GarageBand 10.4.15 não há opção de taxa de amostragem do projeto — apenas de "
                  "profundidade de bits. Para saber a taxa do arquivo exportado, use o Terminal do Mac: "
                  "<code>afinfo nome_do_arquivo.wav</code> mostra canais, taxa de amostragem, bits e duração. "
                  "Registre o valor observado no plano de testes.")),
        section("Mono, estéreo e fase"),
        p("Um sinal <b>mono</b> tem um canal; um sinal <b>estéreo</b> tem dois (esquerdo e direito). Uma voz gravada com "
          "um microfone é mono — e isso é bom: o controle de <b>pan</b> (panorama) posiciona essa fonte no campo estéreo "
          "da mix. Instrumentos de software e loops costumam ser estéreo."),
        p("<b>Fase</b> descreve o alinhamento no tempo entre ondas semelhantes. Quando duas cópias de um som estão "
          "desalinhadas, algumas frequências se cancelam e o som fica “oco” — e o problema piora quando a mix é "
          "somada em <b>mono</b> (celular com um alto-falante, caixinhas Bluetooth, sistemas de som de lojas). Por isso o "
          "teste de compatibilidade mono entra no plano de testes do Capítulo 8."),
        section("Latência"),
        p("<b>Latência</b> é o atraso entre produzir um som e ouvi-lo de volta. O computador processa o áudio em blocos "
          "(o <b>buffer</b>); quanto maior o bloco, mais estável o processamento e maior o atraso. A conta é simples: "
          "atraso ≈ amostras do buffer ÷ taxa de amostragem. Um buffer de 256 amostras a 44,1 kHz soma ≈ 5,8 ms na "
          "entrada e outro tanto na saída, além do atraso dos conversores."),
        ul([
            "Para quem canta ou toca, atrasos a partir de ≈ 10 ms podem começar a incomodar; acima de ≈ 20–30 ms "
            "a performance costuma ser prejudicada. A tolerância varia de pessoa para pessoa.",
            "Fones e caixas <b>Bluetooth</b> costumam adicionar atrasos bem maiores — por isso não servem para gravar.",
            "A forma mais segura de ouvir a própria voz sem atraso é a <b>monitoração direta</b> da interface de áudio "
            "(o sinal vai do pré-amplificador direto para o fone). Nesse caso, desligue a monitoração da trilha no GarageBand "
            "para não ouvir a voz duas vezes.",
            "Plug-ins pesados em trilhas que estão sendo gravadas aumentam o risco de atraso e de sobrecarga: "
            "grave “seco” e acrescente efeitos depois.",
        ]),
        callout("verificar",
                p("A página de Ajustes de Áudio/MIDI do manual do GarageBand 10.4.14 não descreve um ajuste de tamanho de "
                  "buffer. Se a latência incomodar, use as soluções acima e consulte a documentação da sua interface. "
                  "Problemas e sintomas estão no guia de solução de problemas do Capítulo 10.")),
        exercise("Ouvir com intenção",
                 ["Crie um projeto vazio, uma trilha de instrumento de software com um patch de órgão e outra com um baixo.",
                  "Toque a mesma nota (por exemplo, Sol) nos dois instrumentos e descreva, em uma frase, a diferença de timbre.",
                  "Toque um Lá e o Lá uma oitava acima. Anote o que muda e o que permanece igual.",
                  "Compare o fone e o alto-falante do Mac tocando um trecho com baixo: o que desaparece no alto-falante?"],
                 "quatro anotações curtas. Espera-se perceber que o timbre muda mesmo com a nota igual, que a oitava "
                 "soa como “a mesma nota mais aguda” e que os graves perdem força no alto-falante pequeno — "
                 "um primeiro exemplo de por que testamos em vários dispositivos."),
    ]


def grid_box(title: str, rows: list[tuple[str, str, str]], desc: str) -> str:
    return f'<div class="gridwrap"><div class="gt">{title}</div>{drum_grid(rows)}<div class="gd">{desc}</div></div>'


def cap_3() -> list[str]:
    hat = "x.x.x.x.x.x.x.x."
    return [
        chapter(
            "Fundamentos de música aplicados ao reggae",
            "Notas, escalas, acordes, ritmo e forma — com exemplos na tonalidade de trabalho do piloto "
            "(<b>Sol maior</b>, <b>76 BPM</b>, <b>4/4</b>). Esses valores são pontos de partida combinados no e-book, "
            "não regras do gênero.",
        ),
        section("Notas, semitons e oitavas"),
        p("A música ocidental usa <b>12 sons</b> por oitava, separados por <b>semitons</b>. Teclas adjacentes do piano — "
          "brancas ou pretas — estão a um semitom de distância; dois semitons formam um <b>tom</b>. Entre Mi–Fá e Si–Dó "
          "não há tecla preta: são semitons naturais. Sustenido (♯) sobe um semitom; bemol (♭) desce um semitom."),
        figure(keyboard([("12 sons", [], GOLD)]),
               "uma oitava do teclado, de Dó a Si. Em cifras: C D E F G A B. As teclas pretas têm dois nomes possíveis."),
        section("Escalas maiores e menores"),
        p("A <b>escala maior</b> segue o padrão de intervalos <b>T – T – S – T – T – T – S</b> (tom, tom, semitom…). "
          "Começando em Sol, o padrão exige um Fá♯: <b>Sol – Lá – Si – Dó – Ré – Mi – Fá♯</b>. A <b>escala menor natural</b> "
          "segue <b>T – S – T – T – S – T – T</b>. Mi menor usa as mesmas notas de Sol maior, começando em Mi: por isso "
          "são tonalidades <b>relativas</b>."),
        figure(keyboard([("Sol maior", ["G", "A", "B", "C", "D", "E", "F#"], GOLD),
                         ("Mi menor", ["E", "F#", "G", "A", "B", "C", "D"], GREEN)]),
               "Sol maior e Mi menor natural compartilham as mesmas sete notas, inclusive o Fá♯."),
        p("A <b>escala pentatônica</b> (cinco notas) é ótima para improvisar linhas de baixo, melodias e respostas vocais "
          "sem “esbarrar” na harmonia. Sol maior pentatônica: <b>Sol – Lá – Si – Ré – Mi</b>."),
        section("Acordes e campo harmônico"),
        p("Uma <b>tríade</b> empilha fundamental, terça e quinta. Ao construir tríades sobre cada nota da escala maior, "
          "obtemos o <b>campo harmônico</b>: os acordes que “pertencem” à tonalidade. Os graus em algarismos romanos "
          "(I, ii, iii…) permitem transpor uma progressão para qualquer tom."),
        table(
            ["Grau", "I", "ii", "iii", "IV", "V", "vi", "vii°"],
            [
                ["Sol maior", "G", "Am", "Bm", "C", "D", "Em", "F♯°"],
                ["Notas", "Sol Si Ré", "Lá Dó Mi", "Si Ré Fá♯", "Dó Mi Sol", "Ré Fá♯ Lá", "Mi Sol Si", "Fá♯ Lá Dó"],
                ["Função aproximada", "repouso", "preparação", "cor", "afastamento", "tensão", "repouso relativo", "tensão forte"],
            ],
            "Campo harmônico de Sol maior",
            [16, 12, 12, 12, 12, 12, 12, 12],
        ),
        figure(keyboard([("G", ["G", "B", "D"], GOLD), ("C", ["C", "E", "G"], GREEN),
                         ("D", ["D", "F#", "A"], ORANGE), ("Em", ["E", "G", "B"], INK)]),
               "os quatro acordes mais usados nos exercícios. No GarageBand, as teclas podem ser tocadas na Digitação Musical ou desenhadas no Rolo de Piano."),
        section("Progressões comuns no reggae"),
        p("O reggae costuma usar poucos acordes, repetidos em ciclos curtos — o foco está no groove e na mensagem. "
          "As progressões abaixo aparecem com frequência, mas não são exclusivas do gênero nem obrigatórias."),
        table(
            ["Progressão", "Em Sol maior / Lá menor", "Caráter"],
            [
                ["I – IV (vamp de dois acordes)", "G | C", "Leve, circular; ótimo para versos"],
                ["I – IV – V – IV (ciclo do e-book)", "G | C | D | C", "Movimento claro, sensação de retorno"],
                ["I – vi – IV – V", "G | Em | C | D", "Mais melódico; útil no refrão"],
                ["i – iv (menor)", "Am | Dm", "Introspectivo; comum em roots"],
                ["i – VII (menor)", "Am | G", "Hipnótico, bom para seções instrumentais"],
                ["ii – V", "Am | D", "Tensão que pede volta ao I; boa para ponte"],
            ],
            "Progressões para experimentar",
            [34, 30, 36],
        ),
        section("Ritmo: pulso, BPM, compasso e subdivisão"),
        ul([
            "<b>Pulso</b>: a batida regular que você acompanha com o pé.",
            "<b>Andamento (BPM)</b>: pulsos por minuto. No GarageBand, de 5 a 990 BPM, definido no LCD ou no Seletor de Projetos.",
            "<b>Compasso 4/4</b>: quatro tempos por compasso, cada tempo valendo uma semínima. O GarageBand usa o compasso "
            "para desenhar a grade; ele não altera a reprodução.",
            "<b>Subdivisão</b>: divisões do tempo. Contamos colcheias como “1 e 2 e…” e semicolcheias como “1 e &amp; a”.",
            "<b>Contratempo</b>: as subdivisões entre os tempos (os “e”). <b>Síncope</b>: acento deslocado para um tempo fraco.",
            "<b>Swing / shuffle</b>: subdivisões tocadas de forma desigual (longa–curta). Muitas levadas de reggae têm um leve "
            "swing nas semicolcheias; a quantização do GarageBand oferece opções com swing para imitar esse balanço.",
        ]),
        section("Levadas de bateria: one drop, rockers e steppers"),
        p("As grades abaixo mostram <b>um compasso de 4/4</b> dividido em 16 semicolcheias (contagem “1 e &amp; a”). "
          "Elas descrevem as levadas em sua forma mais básica, para estudo; bateristas reais variam chimbal, acentos e viradas."),
        grid_box("One drop", [("Chimbal", hat, INK), ("Aro (cross-stick)", "........o.......", GREEN), ("Bumbo", "........o.......", NAVY)],
                 "O bumbo <b>não</b> toca no tempo 1 — ele “cai” (drop) junto com o aro no tempo 3. O espaço vazio no começo "
                 "do compasso é a assinatura da levada."),
        grid_box("Rockers", [("Chimbal", hat, INK), ("Aro / caixa", "........o.......", GREEN), ("Bumbo", "o.......o.......", NAVY)],
                 "O bumbo volta a marcar o tempo 1 (em geral, tempos 1 e 3), dando mais impulso à base."),
        grid_box("Steppers", [("Chimbal", hat, INK), ("Aro / caixa", "........o.......", GREEN), ("Bumbo", "o...o...o...o...", NAVY)],
                 "Bumbo nos quatro tempos: sensação de marcha, muito usada em seções mais intensas."),
        callout("dica",
                p("O <b>Drummer</b> do GarageBand oferece os gêneros Rock, Alternative, Songwriter, R&amp;B, Electronic, "
                  "Hip Hop e Percussion — não há um baterista de reggae. Para o one drop, a forma mais fiel é programar a "
                  "levada no <b>Rolo de Piano</b> com um kit de bateria (passo a passo no Capítulo 5).")),
        section("Skank, bubble e linha de baixo"),
        p("No reggae, a guitarra e o teclado tocam acordes <b>curtos</b> e <b>abafados</b> deslocados do pulso: é o "
          "<b>skank</b>. Na contagem lenta usada aqui (one drop no tempo 3), o skank cai nos <b>tempos 2 e 4</b>. Se a mesma "
          "música for contada no dobro do andamento, esses golpes passam a cair nos <b>contratempos</b> (“e”) — é por isso "
          "que você vai encontrar as duas descrições. O som é o mesmo; muda a forma de contar."),
        grid_box("Skank e bubble (padrão simplificado de estudo)",
                 [("Guitarra skank", "....o.......o...", GREEN),
                  ("Órgão (bubble)", ".x.x.x.x.x.x.x.x", GOLD),
                  ("Baixo", "..x..x..x.x.....", NAVY),
                  ("Bumbo + aro", "........o.......", INK)],
                 "Skank nos tempos 2 e 4. O <b>bubble</b> de órgão é um padrão rítmico de notas curtas que preenche os espaços "
                 "entre os skanks; a versão acima (notas curtas nas semicolcheias pares) é uma simplificação para começar — "
                 "existem muitas variações. A linha de baixo é só um exemplo de ritmo sincopado que deixa o tempo 1 respirar."),
        p("O <b>baixo</b> é protagonista: grave, cheio e melódico. Boas práticas para começar:"),
        ul([
            "Use principalmente fundamental, terça e quinta do acorde, com notas de passagem da escala.",
            "Deixe <b>espaço</b>: pausas fazem parte da linha. Repetir um motivo de 1 ou 2 compassos cria identidade.",
            "Converse com o bumbo: onde o bumbo cai, o baixo pode reforçar ou deixar espaço — combine com quem programa a bateria.",
            "Fique no registro grave e evite acordes no baixo. Atenção à numeração: como o GarageBand chama o Dó central de C3, "
            "as notas do baixo aparecem uma oitava “abaixo” do que muitos livros indicam (a corda Mi grave do baixo é E0).",
        ]),
        section("Andamento e sensação"),
        p("Muitas gravações de roots reggae ficam, aproximadamente, entre <b>60 e 90 BPM</b> quando contadas com o "
          "one drop no tempo 3; contadas no dobro, aparecem entre 120 e 180 BPM. Os 76 BPM do piloto ficam no meio "
          "dessa faixa. Teste duas alternativas (por exemplo, 72 e 80 BPM) e escolha pela clareza da letra e pelo balanço — "
          "não por um número “correto”."),
        section("Forma da canção"),
        table(
            ["Seção", "Função", "Ideia para o piloto"],
            [
                ["Introdução", "Apresentar groove e tonalidade", "Bateria + skank + órgão, sem voz; 4 compassos"],
                ["Verso", "Contar a história", "Arranjo enxuto; a letra em primeiro plano"],
                ["Refrão", "Mensagem central, memorável", "Entram segunda voz e backing vocals"],
                ["Ponte", "Contraste antes do último refrão", "Retire elementos, mude a levada (por exemplo, para rockers) ou faça uma passagem instrumental"],
                ["Final", "Encerrar com intenção", "Final combinado ou fade-out; evite cortar o áudio"],
            ],
            "Seções e funções",
            [18, 34, 48],
        ),
        exercise("Do acorde ao groove",
                 ["No Rolo de Piano ou na Digitação Musical, toque G, C e D e confira as notas com as figuras deste capítulo.",
                  "Bata palmas no tempo 3 e diga “skank” nos tempos 2 e 4 enquanto o metrônomo toca a 76 BPM.",
                  "Repita contando no dobro (152 BPM). Observe que os golpes passam a cair nos “e”.",
                  "Escreva a progressão G | C | D | C em graus romanos e transponha-a para Dó maior."],
                 "as tríades conferidas nota por nota; a percepção de que o mesmo groove pode ser contado de duas "
                 "formas; e a transposição correta: I–IV–V–IV em Dó maior = C | F | G | F."),
    ]



def cap_4() -> list[str]:
    return [
        chapter(
            "Tour pelo GarageBand, passo a passo",
            "Da criação do projeto à exportação: as áreas da janela, os editores, os instrumentos, os efeitos e os "
            "recursos de gravação que vamos usar no piloto. Os caminhos de menu e atalhos foram conferidos no manual "
            "oficial da Apple (versão 10.4.14) e na interface do GarageBand 10.4.15.",
        ),
        section("A janela principal"),
        figure(gb_window_svg(), "esquema simplificado da janela principal (não é uma captura de tela). Entre parênteses, os atalhos para mostrar/ocultar cada área."),
        table(
            ["Área (inglês · português)", "Para que serve", "Atalho"],
            [
                ["Control Bar · Barra de Controles", "Transporte (tocar, gravar, voltar), repetição, afinador, contagem, metrônomo, LCD e volume geral", "—"],
                ["Library · Biblioteca", "Escolher patches (timbres e cadeias de efeitos) para a trilha selecionada", kbd("Y")],
                ["Tracks area · Área de Trilhas", "Linha do tempo com as regiões de cada trilha; cabeçalhos com mudo, solo, volume e pan", "—"],
                ["Smart Controls", "Controles de som da trilha, ajustes de gravação, plug-ins, EQ e efeitos da trilha máster", kbd("B")],
                ["Editors · Editores", "Rolo de Piano (MIDI), Editor de Áudio, Editor de Partitura e Editor de Drummer", kbd("E")],
                ["Loop Browser · Navegador de Loops", "Buscar e arrastar Apple Loops", kbd("O")],
                ["Musical Typing · Digitação Musical", "Tocar instrumentos com o teclado do Mac", kbd("Command-K")],
                ["Quick Help · Ajuda Rápida", "Descrição do item sob o ponteiro — ótima para aprender a interface", kbd("Shift-/")],
            ],
            "Áreas da janela e atalhos",
            [30, 54, 16],
        ),
        callout("dica", p("Ative a <b>Ajuda Rápida</b> nas primeiras sessões: ao passar o ponteiro sobre um botão, o GarageBand "
                          "explica sua função. Para aprender os nomes em inglês e português ao mesmo tempo, mude o idioma do "
                          "app por um dia (Ajustes do Sistema › Geral › Idioma e Região › Aplicativos).")),
        section("Criar o projeto do piloto"),
        ol([
            "Escolha " + menu("File", "New") + " (" + kbd("Command-N") + "). No <b>Project Chooser</b> (Seletor de Projetos), selecione "
            "<b>Empty Project</b> (Projeto Vazio).",
            "Clique no triângulo <b>Details</b> (Detalhes), no canto inferior esquerdo, e ajuste: <b>Tempo</b> = 76; "
            "<b>Key Signature</b> (armadura de clave) = G, <b>Major</b>; <b>Time Signature</b> (compasso) = 4/4; "
            "<b>Input Device</b> e <b>Output Device</b> = sua interface ou fones.",
            "Clique em <b>Choose</b> (Escolher). Na caixa <b>New Track</b>, escolha o tipo da primeira trilha: "
            "<b>Software Instrument</b>, <b>Audio</b> (“Mic or Line” ou “Guitar or Bass”) ou <b>Drummer</b>. Comece com "
            "Software Instrument para a bateria programada.",
            "Salve imediatamente: " + menu("File", "Save") + " (" + kbd("Command-S") + "), com o nome "
            "<code>SoundLab_Piloto_v01</code> na pasta <code>01_projeto</code>.",
        ]),
        p("Andamento, tom e compasso podem ser alterados depois no <b>LCD</b> da barra de controles: clique no triângulo "
          "à direita do LCD, escolha <b>Beats &amp; Project</b> (Batidas e Projeto) e clique no valor que deseja mudar. Os Apple "
          "Loops acompanham o andamento e o tom do projeto. Para mudanças de andamento ao longo da música, existe a "
          "<b>Tempo track</b> (" + kbd("Shift-Command-T") + "); para mudanças de tom, a <b>Transposition track</b>."),
        section("Salvar, versionar e compartilhar o projeto"),
        table(
            ["Ação", "Caminho", "Atalho"],
            [
                ["Salvar", menu("File", "Save"), kbd("Command-S")],
                ["Nova versão (outro nome)", menu("File", "Save As"), kbd("Shift-Command-S")],
                ["Abrir recente", menu("File", "Open Recent"), "—"],
                ["Compactar para enviar", "No Finder: selecione o pacote <code>.band</code> e use " + menu("File", "Compress"), "—"],
                ["Desfazer / refazer", menu("Edit", "Undo") + " / " + menu("Edit", "Redo"), kbd("Command-Z") + " / " + kbd("Shift-Command-Z")],
            ],
            "Arquivos do projeto",
            [26, 50, 24],
        ),
        p("O manual da Apple recomenda <b>compactar</b> o pacote <code>.band</code> antes de copiá-lo para serviços ou "
          "dispositivos que não sejam da Apple; caso contrário, o pacote pode não abrir corretamente."),
        section("Barra de controles e transporte"),
        table(
            ["Comando", "Atalho", "Observação"],
            [
                ["Tocar / parar", kbd("Space"), "Barra de espaço"],
                ["Tocar a partir da seleção", kbd("Shift-Space"), "Útil para revisar um trecho específico"],
                ["Gravar (iniciar/parar)", kbd("R"), "Grava na trilha selecionada"],
                ["Ir para o início", kbd("Return"), "—"],
                ["Compasso anterior / seguinte", kbd(",") + " / " + kbd("."), "Move o cursor de reprodução (playhead)"],
                ["Repetição (Cycle) liga/desliga", kbd("C"), "Área amarela na régua"],
                ["Metrônomo liga/desliga", kbd("K"), "Sempre no andamento do projeto"],
                ["Contagem preparatória liga/desliga", kbd("Shift-K"), "Número de compassos em " + menu("Record", "Count-in")],
                ["Acompanhar o cursor (Catch Playhead)", kbd("`"), "A tela segue a reprodução"],
            ],
            "Transporte e modos",
            [38, 24, 38],
        ),
        p("O <b>Tuner</b> (Afinador) também fica na barra de controles: selecione a trilha de áudio da guitarra ou do "
          "baixo, clique no botão do afinador e toque uma nota por vez. A referência padrão é Lá = 440 Hz."),
        section("Trilhas e cabeçalhos"),
        ul([
            "<b>Nova trilha</b>: " + menu("Track", "New Track") + " (" + kbd("Option-Command-N") + "); trilha de áudio direto: "
            + kbd("Option-Command-A") + "; de instrumento de software: " + kbd("Option-Command-S") + ".",
            "<b>Duplicar</b> a trilha selecionada: " + kbd("Command-D") + ". <b>Apagar</b>: " + kbd("Command-Delete") + ".",
            "<b>Renomear</b>: " + kbd("Shift-Return") + ". Use nomes do mapa de faixas: “01 Bateria”, “02 Baixo”, “05 Voz principal”…",
            "<b>Mudo</b> (" + kbd("M") + ") e <b>Solo</b> (" + kbd("S") + "). " + kbd("Control-Shift-M") + " desliga o mudo de todas as trilhas.",
            "<b>Volume</b> e <b>pan</b> ficam no cabeçalho (pode ser preciso alargá-lo). " + kbd("Option") + " + clique no volume volta a 0 dB.",
            "<b>Ativar gravação</b> (" + kbd("Control-R") + ") e <b>monitoração</b> da entrada (" + kbd("Control-I") + ") nas trilhas de áudio.",
            "<b>Configurar o cabeçalho</b> (" + kbd("Option-T") + ") para exibir botões extras, como bloqueio (lock) e trilha de groove.",
            "<b>Cores</b> (" + kbd("Option-C") + "): uma cor por família (bateria, baixo, harmonia, vozes) ajuda a revisão visual.",
        ]),
        section("Regiões: o material na linha do tempo"),
        p("Tudo o que aparece na Área de Trilhas é uma <b>região</b>: regiões de áudio (gravações e loops de áudio), "
          "regiões MIDI (notas de instrumentos de software) e regiões de Drummer."),
        table(
            ["Ação", "Como fazer", "Atalho"],
            [
                ["Mover", "Arrastar a região", "—"],
                ["Copiar", "Option + arrastar, ou copiar e colar", kbd("Command-C") + " / " + kbd("Command-V")],
                ["Repetir (loop)", "Arrastar a borda superior direita, ou alternar loop", kbd("L")],
                ["Redimensionar", "Arrastar a borda inferior direita/esquerda", "—"],
                ["Dividir no cursor", "Posicionar o playhead e dividir", kbd("Command-T")],
                ["Unir regiões", "Selecionar e unir", kbd("Command-J")],
                ["Alinhar à grade", "Snap to Grid liga/desliga", kbd("Command-G")],
                ["Renomear regiões", "Selecionar e renomear", kbd("Shift-N")],
                ["Selecionar tudo / nada", "—", kbd("Command-A") + " / " + kbd("Shift-D")],
            ],
            "Edição de regiões",
            [24, 50, 26],
        ),
        section("Biblioteca, patches e Smart Controls"),
        p("Um <b>patch</b> é um timbre pronto: o instrumento mais a cadeia de efeitos. Ao criar uma trilha, a Biblioteca "
          "abre para você escolher o patch. As teclas " + kbd("]") + " e " + kbd("[") + " avançam e voltam pelos patches — "
          "um jeito rápido de comparar timbres com o loop tocando."),
        p("Os <b>Smart Controls</b> (" + kbd("B") + ") mostram os botões mais úteis do patch (tom, ambiência, reverb, drive…) "
          "e, no menu superior, dão acesso a:"),
        ul([
            "<b>Recording Settings</b> (trilhas de áudio): entrada mono/estéreo, nível de gravação (<b>Record Level</b>), "
            "<b>Automatic Level Control</b> e monitoração.",
            "<b>Plug-ins</b>: os efeitos da trilha, em série (o de cima alimenta o de baixo). Cada patch traz alguns efeitos "
            "embutidos; você pode ligar/desligar, reordenar, trocar e editar.",
            "<b>EQ</b>: o equalizador de 8 bandas com analisador.",
            "<b>Master</b>: efeitos da trilha máster (Master Echo, Master Reverb e a seção Output).",
        ]),
        section("Instrumentos de software, Digitação Musical e teclado MIDI"),
        p("Trilhas de <b>instrumento de software</b> gravam notas MIDI — informação de qual nota, quando, por quanto tempo "
          "e com que intensidade (velocity) — e não o som em si. Por isso é possível trocar o timbre ou corrigir uma nota "
          "depois de gravar."),
        table(
            ["Na Digitação Musical (" + kbd("Command-K") + ")", "Tecla"],
            [
                ["Tocar notas", "Fileira do meio do teclado (A, S, D, F…) para as teclas brancas e fileira de cima (W, E, T, Y…) para as pretas; o mapa aparece na própria janela"],
                ["Oitava abaixo / acima", kbd("Z") + " / " + kbd("X")],
                ["Velocity menor / maior", kbd("C") + " / " + kbd("V")],
                ["Pitch bend para baixo / cima", kbd("1") + " / " + kbd("2")],
                ["Modulação (desliga com 3)", kbd("4") + " a " + kbd("8")],
                ["Sustentação (como pedal)", kbd("Tab")],
            ],
            "Digitação Musical (conforme o manual da Apple)",
            [45, 55],
        ),
        p("Com um <b>teclado MIDI USB</b>, basta conectá-lo: o GarageBand reconhece o controlador (veja em "
          + menu("Settings", "Audio/MIDI") + "). Ajuste a <b>Keyboard Sensitivity</b> nos Smart Controls se as notas "
          "saírem fracas ou fortes demais."),
        section("Metrônomo, contagem e área de repetição"),
        ul([
            "Metrônomo (" + kbd("K") + ") e contagem preparatória (" + kbd("Shift-K") + ") ficam na barra de controles. "
            "Volume e timbre do clique: " + menu("GarageBand", "Settings", "Metronome") + ".",
            "<b>Atenção</b>: se o clique sair por alto-falantes enquanto você grava com microfone, ele será gravado junto. Use fones.",
            "A <b>área de repetição</b> (cycle area) é definida arrastando na parte superior da régua. Serve para ensaiar um "
            "trecho, gravar várias tomadas e exportar só uma parte da música.",
        ]),
        section("Editores: Rolo de Piano e Editor de Áudio"),
        sub("Rolo de Piano (Piano Roll Editor) · " + kbd("P")),
        ul([
            "<b>Adicionar nota</b>: " + kbd("Command") + " + clique no ponto desejado. <b>Copiar</b>: " + kbd("Option") + " + arrastar.",
            "<b>Selecionar todas as notas de uma altura</b>: clique na tecla do teclado à esquerda do editor.",
            "<b>Transpor</b> as notas selecionadas: " + kbd("Option-↑") + " / " + kbd("Option-↓") + " (semitom); com "
            + kbd("Shift") + ", uma oitava.",
            "<b>Quantizar</b> (" + kbd("Q") + "): alinha as notas à grade escolhida no menu <b>Time Quantize</b>. Com a "
            "região selecionada, o controle <b>Strength</b> permite uma correção parcial, preservando parte do balanço. "
            "A quantização é <b>não destrutiva</b>: escolher “off” recupera o tempo original.",
            "<b>Velocity</b>: a intensidade de cada nota. Variações de velocity no chimbal e no órgão deixam a programação mais humana.",
        ]),
        sub("Editor de Áudio (Audio Editor)"),
        ul([
            "<b>Time Quantize</b> e <b>Strength</b> também existem para regiões de áudio de uma mesma trilha.",
            "<b>Flex Time</b> (" + kbd("Command-F") + " ou a caixa <b>Enable Flex</b>): marcadores flex permitem esticar "
            "ou comprimir trechos do áudio para alinhar uma nota ao tempo, sem cortar a região.",
            "<b>Pitch Correction</b>: corrige a afinação de <b>todas</b> as regiões da trilha selecionada, para material "
            "monofônico (uma nota por vez, como a voz). A opção <b>Limit to Key</b> restringe a correção às notas do tom do projeto.",
            "Outras ações do editor: transpor regiões de áudio e tocar uma região ao contrário.",
        ]),
        callout("atencao", p("Correção de afinação e de tempo são ferramentas de acabamento, não de performance. Exagerar "
                             "produz som artificial e esconde problemas que deveriam ser resolvidos com uma nova tomada. "
                             "Registre no projeto quando e quanto foi usado — é uma informação de rastreabilidade.")),
        section("Navegador de Loops e Apple Loops"),
        p("O <b>Loop Browser</b> (" + kbd("O") + ") reúne trechos prontos — os <b>Apple Loops</b> — que se ajustam ao andamento "
          "e ao tom do projeto. Use a busca por instrumento, gênero e clima; o resultado depende dos pacotes de sons "
          "instalados. Loops são úteis para esboçar ideias, criar uma guia rítmica ou estudar padrões."),
        callout("ia", p("Mesmo quando a licença do GarageBand permite usar o conteúdo de áudio incluído em composições "
                        "próprias, a demo do piloto é um exercício de <b>autoria</b>: prefira tocar e programar as partes "
                        "principais e registre quais loops foram usados. Leia o contrato de licença da sua versão antes de "
                        "publicar qualquer material.")),
        section("Drummer: o baterista virtual"),
        p("Uma <b>trilha Drummer</b> cria regiões tocadas por um baterista virtual, com kit e estilo próprios. Os gêneros "
          "disponíveis no manual são Rock, Alternative, Songwriter, R&amp;B, Electronic, Hip Hop e Percussion. No "
          "<b>Drummer Editor</b> você escolhe presets e ajusta, por região, complexidade, intensidade, peças do kit, "
          "viradas (fills) e swing; também é possível fazer o baterista seguir o ritmo de outra trilha."),
        p("Para o piloto, o Drummer é ótimo para <b>guias</b> e para seções de contraste, mas não toca one drop por si só. "
          "Se você criar marcadores de arranjo antes de adicionar o Drummer, ele gera uma região para cada seção, "
          "com nome e duração correspondentes."),
        section("Plug-ins, efeitos e a trilha máster"),
        table(
            ["Efeito", "O que faz", "Uso no piloto"],
            [
                ["Noise Gate", "Silencia o sinal abaixo de um limiar", "Reduzir ruído entre frases da voz (com cuidado para não cortar finais)"],
                ["EQ (Channel EQ)", "8 bandas: passa-altas, shelves, 4 bandas paramétricas e passa-baixas; analisador", "Limpar graves desnecessários, dar presença à voz"],
                ["Compressor", "Reduz variações de nível", "Voz e baixo mais estáveis"],
                ["Delay / Echo", "Repetições do sinal", "Ecos característicos em palavras ou na caixa (estética dub)"],
                ["Reverb", "Simula a ambiência de um espaço", "Dar profundidade sem afogar a letra"],
                ["Amp Designer / Bass Amp Designer / Pedalboard", "Simulação de amplificadores e pedais", "Timbre da guitarra skank e do baixo gravados em linha"],
            ],
            "Efeitos que usaremos",
            [26, 38, 36],
        ),
        p("No GarageBand, cada trilha tem controles de envio para os efeitos compartilhados <b>Master Echo</b> e "
          "<b>Master Reverb</b> — o equivalente simplificado a “sends” de outras DAWs. A <b>trilha máster</b> "
          "(" + menu("Track", "Show Master Track") + ", " + kbd("Shift-Command-M") + ") controla volume e efeitos do projeto "
          "inteiro; seus efeitos ficam em Smart Controls › <b>Master</b> (seções Effects, Output e EQ). "
          + menu("Mix", "Fade Out") + " cria um fade-out automático nos últimos 10 segundos."),
        callout("verificar", p("Na interface em português, os nomes aparecem traduzidos — por exemplo, " + menu("Trilha", "Mostrar Trilha Principal")
                               + " e " + menu("Mixagem", "Diminuendo") + " no manual em português; alguns textos do app usam “Trilha Máster”. "
                               "Na dúvida, procure pela posição no menu e confira o glossário do Capítulo 10.")),
        section("Automação"),
        ol([
            "Escolha " + menu("Mix", "Show Automation") + " (" + kbd("A") + "). Cada cabeçalho ganha o botão de automação e o menu de parâmetro.",
            "No menu, escolha o parâmetro: Volume, Pan ou qualquer parâmetro de efeito/Smart Control.",
            "Clique na linha para criar pontos; arraste para cima/baixo (valor) e para os lados (tempo). " + kbd("Command")
            + " + arrastar desenha curvas.",
            "Para automações do projeto inteiro (fade-in/fade-out, efeito máster), mostre a trilha máster.",
        ]),
        p("Exemplos no piloto: subir 1–2 dB a voz em uma palavra que some; abrir o Master Echo só no fim de uma frase; "
          "reduzir o órgão durante o verso e devolvê-lo no refrão."),
        section("Arranjo, tomadas e trilha de groove"),
        ul([
            "<b>Arrangement track</b> (" + menu("Track", "Show Arrangement Track") + ", " + kbd("Shift-Command-A") + "): clique em "
            "<b>+</b> para criar marcadores (8 compassos cada), redimensione e renomeie (Intro, Verse, Chorus, Bridge, Outro…). "
            "Arrastar um marcador move a seção inteira — ótimo para testar formas diferentes da música.",
            "<b>Várias tomadas</b>: defina a área de repetição e grave; a partir da segunda passagem, o GarageBand cria uma "
            "<b>pasta de tomadas</b> (take folder). Clique no número no canto da pasta para escolher a tomada ou apagar as não usadas.",
            "<b>Trilha de groove</b>: uma trilha (marcada com a estrela no cabeçalho) serve de referência rítmica; as trilhas "
            "com <b>Match Groove Track</b> marcado seguem seu tempo. Útil para alinhar baixo e bateria.",
        ]),
        section("Exportar a música"),
        ol([
            "Defina o ponto final: confira que não há regiões esquecidas depois do fim. Ouça a música inteira uma vez.",
            "Escolha " + menu("Share", "Export Song to Disk") + " (" + menu("Compartilhar", "Exportar Música para o Disco") + ").",
            "Dê o nome com a versão (ex.: <code>SoundLab_Piloto_v07_mix.wav</code>) e escolha o destino em <b>Where</b>.",
            "Escolha o formato e a qualidade (tabela abaixo). Para o master e para os testes, use <b>WAVE</b> ou <b>AIFF</b>, "
            "<b>24 bits</b>; gere MP3/AAC apenas como cópia de conveniência.",
            "Para exportar só um trecho, marque “Export cycle area, or length of selected regions”.",
            "Clique em <b>Export</b>. O GarageBand remove silêncio no começo e no fim do arquivo.",
        ]),
        table(
            ["Formato", "Qualidades oferecidas", "Quando usar"],
            [
                ["WAVE / AIFF", "Não comprimido 16 bits (qualidade de CD) ou 24 bits", "Master, arquivo de teste, envio para distribuição ou masterização"],
                ["AAC", "64, 128, 192 ou 256 kbit/s", "Compartilhar em ecossistema Apple; arquivos pequenos"],
                ["MP3", "64, 128, 192 ou 256 kbit/s", "Escuta rápida em qualquer aparelho; nunca como master"],
            ],
            "Formatos de exportação (Share › Export Song to Disk)",
            [18, 42, 40],
        ),
        callout("qa", p("Em " + menu("Settings", "Advanced") + " existe a opção <b>Export projects at full volume</b> "
                        "(“Exportar projetos com volume máximo”), que exporta no nível mais alto sem distorção (pico em 0 dBFS). "
                        "Isso <b>altera o nível da entrega</b> sem aparecer no projeto. Decida em equipe se ela fica ligada, "
                        "registre a decisão e mantenha a mesma configuração em todas as exportações comparadas — senão a "
                        "comparação entre versões fica inválida.")),
        exercise("Tour guiado",
                 ["Crie o projeto do piloto (76 BPM, Sol maior, 4/4) e salve como v01.",
                  "Crie três trilhas de instrumento de software, renomeie-as e dê cores diferentes.",
                  "Grave 4 compassos com a Digitação Musical usando o acorde G, com metrônomo e contagem ligados.",
                  "Quantize a região para 1/8 com Strength em 100% e depois em 60%. Compare.",
                  "Exporte um WAVE 24 bits apenas da área de repetição e confira o arquivo com <code>afinfo</code>."],
                 "um projeto v01 salvo com três trilhas nomeadas; a diferença audível entre quantização total e parcial; "
                 "e um WAVE cujo <code>afinfo</code> mostra 2 canais, 24 bits e duração compatível com 4 compassos a 76 BPM "
                 "(≈ 12,6 s; o silêncio do fim pode ser removido)."),
    ]


def cap_5() -> list[str]:
    return [
        chapter(
            "O projeto-piloto de ponta a ponta",
            "Construção guiada da demo original de reggae: bateria → baixo → skank → órgão → vozes, com ajustes "
            "sugeridos, mapa de arranjo e pontos de verificação. Os valores são <b>pontos de partida</b> para a turma "
            "testar e decidir.",
        ),
        section("Mapa de faixas e convenções da sessão"),
        table(
            ["#", "Trilha", "Tipo", "Fonte sugerida", "Pan inicial"],
            [
                ["01", "Bateria", "Instrumento de software", "Patch de kit de bateria da Biblioteca (Drum Kit)", "Centro"],
                ["02", "Baixo", "Instrumento de software ou áudio", "Patch de baixo elétrico, ou baixo real em “Guitar or Bass”", "Centro"],
                ["03", "Skank", "Instrumento de software ou áudio", "Piano elétrico/clavinete, ou guitarra real", "Levemente à esquerda"],
                ["04", "Órgão", "Instrumento de software", "Patch de órgão tonewheel (nomes variam conforme a biblioteca)", "Levemente à direita"],
                ["05", "Voz guia", "Áudio (Mic or Line)", "Microfone — referência temporária, será substituída", "Centro (mudo na mix)"],
                ["06", "Voz principal", "Áudio (Mic or Line)", "Microfone", "Centro"],
                ["07", "2ª voz", "Áudio (Mic or Line)", "Microfone", "Levemente fora do centro"],
                ["08–09", "Backing A / B", "Áudio (Mic or Line)", "Microfone, uma trilha por tomada/pessoa", "Abertos à esquerda e à direita"],
            ],
            "Mapa de faixas do piloto (compatível com o e-book)",
            [7, 17, 24, 36, 16],
        ),
        callout("qa", p("Convenção é requisito. Antes da primeira gravação, registre em <code>05_qa/convencoes.md</code>: "
                        "nomes e cores das trilhas, formato de versão, configuração de exportação e quem aprova cada etapa. "
                        "Revisores vão conferir a sessão contra esse documento.")),
        section("Mapa de arranjo"),
        arrangement_map(),
        ol([
            "Mostre a trilha de arranjo (" + kbd("Shift-Command-A") + ") e clique em <b>+</b> oito vezes.",
            "Redimensione cada marcador para o número de compassos do mapa (Intro e Final com 4; os demais com 8).",
            "Renomeie os marcadores (Intro, Verse, Chorus, Bridge, Outro — ou nomes em português escolhidos pela turma).",
            "Salve como <code>v02</code>: a estrutura agora é um artefato versionado.",
        ]),
        section("Passo 1 · Bateria one drop no Rolo de Piano"),
        ol([
            "Crie uma trilha de instrumento de software (" + kbd("Option-Command-S") + ") e escolha um kit de bateria na Biblioteca.",
            "Crie uma região MIDI vazia de 1 compasso: " + kbd("Command") + " + clique na trilha, no compasso 1 "
            "(ou clique com " + kbd("Control") + " e escolha <b>Create MIDI Region</b>).",
            "Abra o Rolo de Piano (" + kbd("P") + "), ajuste a grade para 1/16 e desenhe as notas da grade one drop do "
            "Capítulo 3 com " + kbd("Command") + " + clique: chimbal fechado nas colcheias; aro e bumbo juntos no tempo 3.",
            "Varie a <b>velocity</b> do chimbal (por exemplo, colcheias dos tempos mais fortes e as do contratempo mais suaves). "
            "Sem variação, a bateria soa mecânica.",
            "Repita a região (" + kbd("L") + ") até o fim do verso. A cada 4 ou 8 compassos, crie uma variação (uma nota a mais no "
            "aro, um chimbal aberto, uma virada curta) para sinalizar a mudança de seção.",
            "Para a ponte, duplique a região e transforme-a em <b>rockers</b> (bumbo nos tempos 1 e 3).",
        ]),
        table(
            ["Peça", "Nota MIDI (padrão GM)", "Nome no GarageBand (Dó central = C3)"],
            [
                ["Bumbo", "36", "C1"],
                ["Aro / cross-stick", "37", "C♯1"],
                ["Caixa", "38", "D1"],
                ["Chimbal fechado", "42", "F♯1"],
                ["Chimbal aberto", "46", "A♯1"],
                ["Prato de ataque", "49", "C♯2"],
            ],
            "Mapa de bateria mais comum (General MIDI)",
            [34, 28, 38],
        ),
        callout("verificar", p("A maioria dos kits segue o mapa General MIDI acima, mas nem todos. Antes de programar, "
                               "toque as teclas de C1 a C2 e anote onde estão bumbo, aro e chimbal no kit escolhido.")),
        callout("dica", p("Alternativa rápida para ensaios: uma trilha <b>Drummer</b> (gênero Songwriter ou R&amp;B, por exemplo) "
                          "com complexidade baixa serve de guia de tempo para quem vai cantar ou tocar. Ela não substitui a "
                          "levada one drop programada.")),
        section("Passo 2 · Baixo"),
        p("O baixo define o chão harmônico e boa parte do groove. Com instrumento de software, toque com a Digitação Musical "
          "(desça oitavas com " + kbd("Z") + ") ou desenhe no Rolo de Piano. Com baixo real, use uma trilha de áudio "
          "“Guitar or Bass” e o <b>Bass Amp Designer</b>."),
        table(
            ["Compasso", "Acorde", "Ideia de linha (notas curtas, com pausas)"],
            [
                ["1", "G", "Pausa no tempo 1 · Sol no “e” · Si · Ré no tempo 3 · pausa"],
                ["2", "C", "Pausa · Dó · Mi · Sol no tempo 3 · Lá (passagem para Ré)"],
                ["3", "D", "Pausa · Ré · Fá♯ · Lá no tempo 3 · Ré grave"],
                ["4", "C", "Pausa · Dó · Sol · Mi · Ré (volta para Sol)"],
            ],
            "Exemplo de linha de baixo para G | C | D | C",
            [14, 12, 74],
        ),
        ul([
            "Grave em ciclos de 4 compassos, com metrônomo, e escolha a melhor tomada.",
            "Quantize em 1/16 com <b>Strength</b> entre 70% e 90% se quiser corrigir sem “engessar”.",
            "Compare com o bumbo: onde houver conflito (os dois tocando notas longas no mesmo ponto), encurte ou mova uma das partes.",
            "Opcional: defina a bateria como <b>groove track</b> e marque <b>Match Groove Track</b> no baixo.",
        ]),
        section("Passo 3 · Skank (guitarra ou teclado)"),
        ol([
            "Crie a trilha “03 Skank” com piano elétrico ou clavinete (instrumento de software) — ou grave uma guitarra real.",
            "Use acordes na região média, acima do Dó central: G = Si–Ré–Sol; C = Dó–Mi–Sol; D = Ré–Fá♯–Lá.",
            "Toque <b>apenas nos tempos 2 e 4</b>, com notas <b>muito curtas</b> (cerca de 1/16). No Rolo de Piano, encurte as notas arrastando a borda direita.",
            "Para guitarra real: palhetada para baixo, abafando as cordas com a mão esquerda logo após o ataque; timbre limpo no Amp Designer.",
            "Nos Smart Controls, reduza ambiência/reverb: o skank deve soar seco e próximo.",
        ]),
        section("Passo 4 · Órgão bubble"),
        ol([
            "Crie a trilha “04 Órgão” com um patch de órgão.",
            "Comece pelo padrão simplificado do Capítulo 3: notas curtas nas semicolcheias pares, com o acorde do compasso na região média-grave.",
            "Mantenha a <b>velocity</b> baixa e o volume abaixo do skank: o bubble é textura, não protagonista.",
            "Se estiver difícil de tocar, programe 1 compasso no Rolo de Piano e copie para os demais, transpondo conforme o acorde.",
            "Teste o arranjo com e sem órgão no verso. Uma possibilidade é deixá-lo só no refrão e na ponte.",
        ]),
        section("Passo 5 · Vozes: guia, principal, segunda voz e backing"),
        ul([
            "<b>Voz guia</b>: gravada cedo, sem preocupação com perfeição, para que todos saibam onde a letra cai. Fica muda na mix final.",
            "<b>Voz principal</b>: gravada depois da base pronta, por seção (Capítulo 6).",
            "<b>Segunda voz</b>: geralmente uma terça acima ou abaixo da melodia, em frases escolhidas do refrão.",
            "<b>Backing vocals</b>: respostas (“call and response”), vogais sustentadas (“ooh”, “ah”) ou palavras-chave do refrão; "
            "duas tomadas em trilhas separadas permitem abrir no estéreo.",
        ]),
        callout("ia", p("A letra e a melodia são criação da turma. O caderno de prompts traz modelos para pedir alternativas, "
                        "revisar métrica e listar sílabas difíceis — sempre com aprovação humana e sem imitar artistas ou "
                        "músicas existentes.")),
        section("Passo 6 · Montagem e dinâmica do arranjo"),
        ul([
            "<b>Entradas graduais</b>: na intro, bateria + skank; o baixo pode entrar no verso para dar impacto.",
            "<b>Dropouts</b>: retirar a bateria por 1 compasso antes do refrão cria expectativa.",
            "<b>Ponte</b>: troque a levada (rockers), retire a voz ou faça uma passagem com ecos (estética dub).",
            "<b>Final</b>: termine em um acorde combinado ou use " + menu("Mix", "Fade Out") + "; registre a escolha.",
            "Salve uma nova versão a cada etapa concluída: <code>v03_bateria</code>, <code>v04_baixo</code>…",
        ]),
        section("Critérios de saída por etapa"),
        table(
            ["Etapa", "Critério de saída (exemplo)", "Evidência"],
            [
                ["Bateria", "Levada one drop correta em todas as seções; variações nas transições", "Projeto vXX + nota no registro de mudanças"],
                ["Baixo", "Notas compatíveis com os acordes; sem conflito evidente com o bumbo", "Escuta em solo e em conjunto; anotações"],
                ["Skank / órgão", "Ataques curtos nos tempos 2 e 4; órgão abaixo do skank", "Trecho exportado de 8 compassos"],
                ["Vozes", "Tomadas escolhidas por seção; sem clipping; letra inteligível", "Lista de tomadas escolhidas"],
                ["Arranjo", "Forma igual ao mapa aprovado; duração dentro do combinado", "Duração medida no arquivo exportado"],
            ],
            "Pontos de verificação do piloto",
            [16, 50, 34],
        ),
        exercise("Intro e primeiro verso",
                 ["Crie os marcadores de arranjo do mapa.",
                  "Programe 1 compasso de one drop e repita-o na intro e no verso, com uma variação no compasso 4.",
                  "Grave ou programe o baixo do verso e o skank em toda a intro e no verso.",
                  "Exporte os 12 primeiros compassos em WAVE e ouça em fones e no alto-falante do Mac."],
                 "um trecho de ≈ 37,9 s (12 compassos × 4 tempos ÷ 76 BPM × 60) em que o bumbo não toca no tempo 1, o skank "
                 "soa nos tempos 2 e 4 e o baixo é audível nos dois sistemas de escuta."),
    ]


def cap_6() -> list[str]:
    return [
        chapter(
            "Gravação de vozes",
            "Microfone, sala, ganho, monitoração, tomadas, harmonias e correção — o caminho para vozes claras, "
            "sem clipping e gravadas com consentimento.",
        ),
        section("Preparação: sala, microfone e pessoa"),
        figure(mic_svg(), "posicionamento de partida para voz falada/cantada com microfone cardioide."),
        ul([
            "Escolha o cômodo mais “morto” disponível (com móveis, cortinas, tapete). Afaste-se de paredes e janelas; um "
            "armário de roupas aberto atrás do microfone ajuda.",
            "Comece com a boca a ≈ 15–25 cm do microfone e um <b>filtro anti-pop</b> entre os dois. Mais perto = mais graves "
            "(efeito de proximidade) e mais estalos de “p” e “b”.",
            "Microfone apontado para a boca, levemente acima ou ao lado, reduz o vento das consoantes.",
            "Desligue ventiladores e ar-condicionado durante a tomada; silencie celulares.",
            "Aquecimento vocal, água em temperatura ambiente e pausas. Ninguém deve gravar sob pressão ou sem querer.",
        ]),
        callout("ia", p("<b>Consentimento antes de gravar.</b> Explique onde a gravação ficará guardada, quem terá acesso e como "
                        "será usada. Registre a autorização de cada pessoa. A voz de alguém não deve ser imitada, clonada "
                        "ou transformada por IA sem autorização explícita.")),
        section("Ganho e nível: gravar sem clipping"),
        p("<b>Gain staging</b> é ajustar o nível em cada etapa da cadeia para que o sinal fique bem acima do ruído e "
          "longe do teto. O ajuste principal é o <b>ganho da interface</b> (ou do microfone USB); o <b>Record Level</b> "
          "dos Smart Controls aparece esmaecido quando o nível precisa ser ajustado no próprio dispositivo."),
        figure(meter_svg(), "zonas de referência do medidor durante a gravação (dBFS)."),
        ol([
            "Selecione a trilha de voz e abra os Smart Controls (" + kbd("B") + ") › Recording Settings. Confirme a <b>entrada</b> "
            "correta e o modo mono (um microfone = uma entrada mono).",
            "Peça à pessoa que cante o trecho <b>mais forte</b> da música, no volume real da performance.",
            "Ajuste o ganho para que os picos fiquem, como referência, entre −18 e −6 dBFS no medidor da trilha. Em 24 bits, "
            "sobra folga e o ruído continua baixo.",
            "Se aparecer a indicação de clipping, reduza o ganho e grave de novo. Clipping no conversor da interface não se conserta "
            "depois; o modo 32 bits flutuante só ajuda com o clipping digital que acontece dentro do GarageBand.",
            "Mantenha o <b>Automatic Level Control</b> desligado para a voz principal, para que o nível não mude sozinho entre tomadas "
            "(teste e decida em equipe).",
        ]),
        callout("qa", p("Registre a cadeia de gravação de cada sessão: microfone, distância, ganho da interface, profundidade de "
                        "bits e local. Se um defeito de ruído aparecer na revisão, esse registro permite reproduzir a condição "
                        "— o mesmo princípio de registrar o ambiente de teste.")),
        section("Monitoração e conforto de quem canta"),
        ul([
            "Use fones fechados. A mix de fone deve ter a base clara e a voz em nível confortável.",
            "Monitoração pela interface (direta) evita atraso. Se usar a monitoração do GarageBand (botão no cabeçalho ou "
            + kbd("Control-I") + "), mantenha poucos plug-ins na trilha.",
            "Um pouco de reverb no fone pode ajudar a afinação e a confiança; ele não precisa ser gravado.",
            "Desligue a monitoração quando não estiver gravando: microfone aberto + alto-falante = microfonia (feedback).",
        ]),
        section("Tomadas e comping"),
        p("Gravar várias tomadas e escolher as melhores partes é o <b>comping</b>. No GarageBand, a forma mais segura é "
          "trabalhar <b>por seção</b>:"),
        ol([
            "Defina a área de repetição sobre o verso 1 (com 1 compasso antes, para respirar).",
            "Grave 3 a 5 passagens seguidas. A partir da segunda, o GarageBand cria a pasta de tomadas.",
            "Ouça cada tomada e anote em uma tabela: afinação, tempo, dicção, emoção, ruídos.",
            "Escolha a tomada no número do canto da pasta. Repita para cada seção (refrão, verso 2…).",
            "Só use <b>Delete Unused Takes</b> depois que a equipe aprovar a seleção e houver backup do projeto.",
        ]),
        table(
            ["Tomada", "Afinação", "Tempo", "Dicção", "Emoção", "Ruídos", "Decisão"],
            [
                ["Verso 1 · T1", "ok", "atrasa no c. 3", "ok", "contida", "—", "reserva"],
                ["Verso 1 · T2", "ok", "ok", "“s” forte", "boa", "estalo em 0:21", "escolhida (tratar “s”)"],
                ["Verso 1 · T3", "desafina no fim", "ok", "ok", "ótima", "—", "reserva"],
            ],
            "Ficha de escolha de tomadas (exemplo)",
            [15, 15, 15, 13, 12, 15, 15],
        ),
        section("Segunda voz, harmonias e dobras"),
        ul([
            "<b>Terças</b>: a harmonia mais comum. Se a melodia canta Si sobre o acorde G, a terça acima é Ré; a terça abaixo é Sol. "
            "Use as notas do acorde e da escala de Sol maior como mapa.",
            "<b>Uníssono e oitava</b>: reforçam sem criar outra linha; bons para palavras-chave.",
            "<b>Dobra (doubling)</b>: gravar a mesma linha de novo, em outra trilha, engorda o som. Dobras devem ser muito "
            "bem sincronizadas; caso contrário, soam como erro.",
            "<b>Backing vocals</b> em duas trilhas (A e B), cantadas separadamente, podem ser abertas à esquerda e à direita.",
            "Grave harmonias <b>depois</b> da voz principal aprovada, ouvindo-a no fone.",
            "Ensaie as harmonias com o teclado: toque a nota de partida antes de cada frase.",
        ]),
        section("Afinação: correção com cautela"),
        p("A <b>Pitch Correction</b> do Editor de Áudio age sobre todas as regiões da trilha e funciona apenas com "
          "material monofônico. Comece com valores baixos e aumente até corrigir as notas problemáticas sem produzir o "
          "efeito robótico. Ative <b>Limit to Key</b> quando a melodia não usar notas fora do tom."),
        ul([
            "Corrija a voz <b>depois</b> da edição (escolha de tomadas, cortes), já que a correção vale para a trilha toda.",
            "Se uma nota está muito fora, regrave o trecho: é mais rápido e soa melhor.",
            "Compare sempre com e sem correção, em volume igual, e registre a decisão.",
        ]),
        section("Limpeza e edição"),
        ul([
            "Corte silêncios longos e respirações exageradas com " + kbd("Command-T") + " (dividir no cursor) e apague o trecho; "
            "mantenha respirações naturais antes das frases.",
            "Faça pequenos fades nas bordas das regiões cortadas para evitar “cliques”.",
            "O <b>Noise Gate</b> pode reduzir ruído entre frases; ajuste para não cortar finais de palavras.",
            "Estalos de “p”/“b” e sibilância forte são candidatos a defeito no relatório (Capítulo 8).",
        ]),
        exercise("Sessão de voz controlada",
                 ["Prepare a trilha “06 Voz principal” e registre a cadeia de gravação.",
                  "Ajuste o ganho com o trecho mais forte e grave 3 tomadas do refrão em ciclo.",
                  "Preencha a ficha de escolha de tomadas e selecione a melhor.",
                  "Grave uma segunda voz em terças em uma frase do refrão."],
                 "nenhuma tomada com indicação de clipping; picos na faixa de referência; uma ficha preenchida com "
                 "decisão justificada; e a segunda voz audível sem encobrir a principal."),
    ]


def cap_7() -> list[str]:
    return [
        chapter(
            "Mixagem e masterização: o básico bem feito",
            "Mixar é equilibrar as trilhas entre si; masterizar é preparar o arquivo estéreo final para a entrega. "
            "Nenhuma das duas etapas tem preset mágico: tem método, comparação e escuta descansada.",
        ),
        section("Um fluxo de mixagem em oito passos"),
        figure(chain_svg([("Organizar", "nomes, cores"), ("Balanço", "volumes"), ("Pan", "estéreo"), ("EQ", "espaço"),
                          ("Compressão", "dinâmica"), ("Efeitos", "profundidade"), ("Automação", "movimento"), ("Revisão", "QA")]),
               "do mais estrutural ao mais detalhado. Volte aos primeiros passos sempre que algo não fizer sentido."),
        ul([
            "Trabalhe em <b>volume moderado</b> e constante; faça comparações em volume equivalente.",
            "Uma alteração por vez; ouça com e sem (botão liga/desliga do plug-in) e desfaça se não melhorou.",
            "Ouça a mix inteira com frequência — solo é para diagnosticar, não para decidir.",
            "Salve versões da mix (<code>v10_mix_a</code>, <code>v11_mix_b</code>) antes de mudanças grandes.",
        ]),
        section("Balanço de níveis"),
        ol([
            "Comece com bateria e baixo: o bumbo e o baixo devem ser sentidos juntos, sem um esconder o outro.",
            "Some o skank e o órgão até que se percebam claramente nos tempos 2 e 4, sem competir com a voz.",
            "Traga a voz principal até que cada palavra seja compreendida. Depois, segunda voz e backing vocals, mais baixos.",
            "Observe o medidor da trilha máster: deixe picos na casa de −6 dBFS antes da masterização (folga para o processamento final).",
            "Use a trilha máster e o volume das trilhas — não o volume do Mac — para ajustar o balanço.",
        ]),
        section("Panorama (pan)"),
        p("O manual da Apple recomenda manter os elementos mais importantes — voz principal, bateria e baixo — no centro, "
          "e posicionar instrumentos de ritmo e dobras nas laterais, deixando a maior parte da mix perto do centro."),
        figure(panorama_svg(), "um ponto de partida para o piloto. Graves e voz principal no centro; skank e órgão em lados opostos."),
        section("Equalização por instrumento"),
        figure(eq_chart_svg(), "regiões de frequência úteis por instrumento (pontos de partida, não regras)."),
        legend([(NAVY, "corpo / fundamental"), (GREEN, "ataque, presença, definição"), (ORANGE, "sibilância")]),
        table(
            ["Instrumento", "Experimente cortar", "Experimente realçar (pouco)"],
            [
                ["Bumbo", "Região “de caixa de papelão” ≈ 250–500 Hz, se embolar", "≈ 50–100 Hz (peso) ou 2–5 kHz (clique)"],
                ["Baixo", "Passa-altas ≈ 30–40 Hz; excesso em ≈ 200–300 Hz", "≈ 700 Hz–1,5 kHz para definição em caixas pequenas"],
                ["Caixa / aro", "Ressonâncias incômodas (procure com banda estreita)", "≈ 150–250 Hz (corpo) ou 2–5 kHz (estalo)"],
                ["Chimbal", "Passa-altas ≈ 200–400 Hz", "≈ 8–12 kHz (brilho), com moderação"],
                ["Skank", "Passa-altas ≈ 150–300 Hz — o skank pode ser magro", "≈ 2–4 kHz (ataque)"],
                ["Órgão", "Passa-altas ≈ 100–200 Hz; médios que mascaram a voz", "Pouco ou nada — é textura"],
                ["Voz principal", "Passa-altas ≈ 80–120 Hz; “lama” ≈ 200–400 Hz; sibilância ≈ 5–9 kHz", "≈ 2–5 kHz (presença), ≈ 10–12 kHz (ar)"],
                ["Backing vocals", "Passa-altas mais alto, ≈ 150–250 Hz", "Menos presença que a voz principal"],
            ],
            "Pontos de partida de EQ",
            [18, 44, 38],
        ),
        callout("dica", p("Como sugere o próprio manual: prefira <b>cortar</b> a realçar e faça mudanças sutis. Se uma parte "
                          "precisa de EQ radical, talvez a parte (o timbre, a nota, a gravação) precise mudar. O analisador do "
                          "EQ ajuda a enxergar onde está a energia, mas a decisão é do ouvido.")),
        section("Compressão"),
        table(
            ["Parâmetro", "O que controla", "Voz (partida)", "Baixo (partida)"],
            [
                ["Threshold (limiar)", "Nível a partir do qual o compressor age", "Até reduzir ≈ 3–6 dB nos picos", "Até reduzir ≈ 3–6 dB"],
                ["Ratio (razão)", "Quanto o sinal acima do limiar é reduzido", "2:1 a 4:1", "3:1 a 4:1"],
                ["Attack (ataque)", "Rapidez para começar a reduzir", "≈ 10–30 ms", "≈ 10–30 ms (preserva o ataque)"],
                ["Release (liberação)", "Rapidez para soltar", "≈ 50–150 ms ou automático", "≈ 80–200 ms"],
                ["Gain / makeup", "Recupera o nível perdido", "Compare em volume igual", "Compare em volume igual"],
            ],
            "Compressor: parâmetros e valores de partida",
            [20, 34, 23, 23],
        ),
        p("Os nomes e faixas dos controles variam conforme o plug-in; use os valores como ponto de partida. O sinal de "
          "excesso é a perda de vida: transientes achatados, respirações que sobem, sensação de “som espremido”."),
        section("Ambiência: reverb e delay"),
        ul([
            "Use os envios <b>Master Reverb</b> e <b>Master Echo</b> de cada trilha: todos os instrumentos compartilham o mesmo "
            "espaço, o que soa coeso e economiza CPU.",
            "Mantenha bumbo e baixo praticamente secos; reverb nos graves embola a mix.",
            "Na voz, prefira pouco reverb e um delay sutil; a letra precisa continuar inteligível.",
            "Ecos pontuais em uma palavra ou na caixa, automatizados no envio de Echo, remetem à estética dub sem poluir a música inteira.",
        ]),
        section("Trilha máster e masterização básica"),
        p("Masterizar, no nível deste curso, é: conferir o equilíbrio geral, aplicar correções suaves no conjunto, controlar "
          "picos e exportar no formato e nível combinados. A masterização <b>não</b> corrige uma mix desequilibrada — "
          "se a voz está baixa, volte à mix."),
        ol([
            "Mostre a trilha máster (" + kbd("Shift-Command-M") + ") e abra Smart Controls › <b>Master</b> › <b>Output</b>.",
            "Se usar EQ no máster, faça ajustes de 1–2 dB no máximo e compare com a mix sem EQ em volume igual.",
            "Um compressor suave (redução de 1–3 dB) pode “colar” a mix; não é obrigatório.",
            "Controle os picos com um limitador, se a sua versão oferecer um na seção Output, deixando uma margem abaixo de 0 dBFS.",
            "Exporte o master em WAVE 24 bits e meça o arquivo exportado (próxima seção). Repita até atingir o alvo combinado.",
        ]),
        section("Loudness: LUFS e true peak"),
        p("O medidor de pico mostra o valor máximo instantâneo, mas não quão alto a música <b>soa</b>. Para isso existe o "
          "<b>loudness</b>, medido em <b>LUFS</b> (Loudness Units relative to Full Scale) segundo a recomendação ITU-R BS.1770:"),
        ul([
            "<b>Integrated loudness</b> (LUFS integrado): média ponderada da música inteira — o número usado pelas plataformas.",
            "<b>Short-term</b> (3 s) e <b>momentary</b> (400 ms): leituras de curto prazo para acompanhar trechos.",
            "<b>LRA</b> (loudness range): quanto o volume varia ao longo da música.",
            "<b>True peak</b> (dBTP): estimativa do pico real entre as amostras, que pode passar de 0 dBFS na conversão ou na "
            "codificação para formatos com perdas (AAC, MP3) mesmo que o medidor de amostras mostre menos.",
        ]),
        table(
            ["Referência", "Valor", "Fonte / observação"],
            [
                ["Spotify — normalização padrão", "−14 LUFS integrado", "Documentação Spotify for Artists (consultada em dez/2026)"],
                ["Spotify — true peak recomendado", "abaixo de −1 dBTP (abaixo de −2 dBTP se o master for mais alto que −14 LUFS)", "Mesma fonte"],
                ["Outras plataformas", "Alvos diferentes", "Consulte a documentação de cada serviço antes da entrega"],
                ["Piloto (sugestão para validar com a turma)", "≈ −14 LUFS integrado, true peak ≤ −1 dBTP", "Critério de aceite R-07 do Capítulo 8"],
            ],
            "Alvos de loudness",
            [32, 34, 34],
        ),
        p("Com a normalização, as plataformas abaixam músicas mais altas que o alvo. Espremer a mix para “ganhar volume” "
          "custa dinâmica e, depois da normalização, não deixa a música mais alta."),
        callout("verificar", p("<b>O GarageBand não tem medidor de LUFS.</b> Não há medidor de loudness no índice do manual "
                               "(versão 10.4.14) nem nos recursos do app 10.4.15 instalado. Para medir o arquivo exportado: "
                               "(1) use um medidor de loudness de terceiros em formato Audio Units, compatível com o GarageBand, "
                               "na trilha máster — confira licença e compatibilidade antes de instalar; (2) meça o arquivo com "
                               "<code>ffmpeg</code> (comandos no Capítulo 8); (3) quem tiver o Logic Pro pode usar o plug-in "
                               "Loudness Meter. Registre a ferramenta e a versão usadas na evidência do teste.")),
        section("Referências e fadiga auditiva"),
        ul([
            "<b>Faixas de referência</b>: escolha 2 ou 3 músicas de reggae com o tipo de som que a turma admira e compare "
            "graves, voz e brilho <b>em volume equivalente</b>. É comparação de escuta — não cópia de arranjo, melodia ou timbre de artista.",
            "<b>Fadiga auditiva</b>: depois de horas de escuta, o ouvido se acostuma e as decisões pioram. Faça pausas, "
            "revise no dia seguinte e alterne quem escuta.",
            "<b>Vários sistemas</b>: fones, alto-falante do notebook, celular e uma caixinha. A mix ideal é a que funciona razoavelmente em todos.",
        ]),
        exercise("Mix A/B",
                 ["Salve a mix atual como <code>mix_a</code>. Em uma nova versão (<code>mix_b</code>), mude só a EQ e o nível da voz.",
                  "Exporte as duas em WAVE 24 bits com a mesma configuração de exportação.",
                  "Peça a duas pessoas que ouçam o refrão das duas versões, sem saber qual é qual, e anotem qual tem a letra mais clara.",
                  "Meça o loudness integrado e o true peak das duas, se tiver uma ferramenta disponível."],
                 "uma decisão de mix baseada em evidência (preferências anotadas, níveis medidos) e não apenas na "
                 "opinião de quem mixou; as duas versões rastreáveis pelo nome."),
    ]


def cap_8() -> list[str]:
    return [
        chapter(
            "O olhar de QA sobre a produção musical",
            "Requisitos, critérios de aceite, plano de testes, sessões exploratórias, relatório de defeitos, regressão, "
            "rastreabilidade e checklist de release — aplicados a uma música. É aqui que o módulo encontra a formação "
            "em qualidade de software do Projeto Garapuvu.",
        ),
        section("Qualidade em uma entrega musical"),
        p("Em software, qualidade é o grau em que um produto atende às necessidades acordadas. Em uma demo musical, "
          "parte dessas necessidades é <b>técnica e verificável</b> (o arquivo abre, não tem clipping, tem a duração "
          "combinada) e parte é <b>estética</b> (o groove convence, a voz emociona). O trabalho de QA é tornar o "
          "verificável explícito e separar defeito de preferência — sem desprezar a preferência, que vira discussão de "
          "produto e decisão da equipe."),
        cards([
            ("Erro → defeito → falha", "Uma pessoa comete um <b>erro</b> (esqueceu de desligar o metrônomo); ele gera um "
             "<b>defeito</b> no artefato (clique gravado na voz); que se manifesta como <b>falha</b> quando alguém ouve."),
            ("Teste estático", "Revisar sem “executar”: letra, cifra, mapa de arranjo, convenções, plano de testes. "
             "Encontra problemas antes da gravação — o momento mais barato."),
            ("Teste dinâmico", "Ouvir e medir o arquivo exportado, em condições definidas: dispositivo, volume, trecho."),
            ("Defeito ≠ gosto", "“A caixa está alta demais para mim” é opinião; “a caixa encobre a palavra ‘raiz’ em 1:12, "
             "para 3 de 3 ouvintes” é observação testável."),
        ]),
        section("Requisitos e critérios de aceite"),
        p("Um bom requisito é claro, verificável e acordado. O critério de aceite diz <b>como</b> verificar. Os exemplos "
          "abaixo continuam a numeração do e-book (R-01) e devem ser revisados com a turma."),
        table(
            ["ID", "Requisito", "Critério de aceite"],
            [
                ["R-01", "A demo contém bateria, baixo, harmonia, voz principal e camadas de apoio aprovadas", "Cada elemento é identificável em escuta com fones; trilhas nomeadas conforme a convenção"],
                ["R-02", "A forma segue o mapa de arranjo aprovado", "Seções na ordem e com o número de compassos do mapa"],
                ["R-03", "Duração dentro do combinado", "Entre 2:45 e 3:15 (exemplo), medida no arquivo exportado"],
                ["R-04", "A letra principal é inteligível", "3 de 3 revisores transcrevem o refrão sem consultar a letra"],
                ["R-05", "Sem distorção não intencional", "Nenhum clipping nas trilhas e na máster; nenhum estalo audível"],
                ["R-06", "Sem ruído ou silêncio indevido", "Sem cortes, cliques nas emendas ou silêncio inesperado; início em até 1 s"],
                ["R-07", "Nível de entrega adequado ao streaming", "≈ −14 LUFS integrado (±1) e true peak ≤ −1 dBTP"],
                ["R-08", "Compatível com mono", "Em mono, voz, baixo e skank continuam audíveis"],
                ["R-09", "Arquivo de entrega conforme a convenção", "WAVE 24 bits, estéreo, nome com projeto e versão"],
                ["R-10", "Direitos e consentimentos registrados", "Autorização de todas as vozes; créditos e uso de IA documentados"],
            ],
            "Requisitos e critérios de aceite do piloto (exemplos)",
            [8, 44, 48],
        ),
        callout("qa", p("Escreva critérios no formato <b>Dado / Quando / Então</b> quando ajudar: “<b>Dado</b> o master v12 em WAVE, "
                        "<b>quando</b> reproduzido em mono no alto-falante do celular, <b>então</b> a voz principal e o baixo "
                        "continuam audíveis em todas as seções.”")),
        section("Plano de testes para um projeto de áudio"),
        table(
            ["Seção do plano", "Conteúdo para o piloto"],
            [
                ["Objetivo", "Verificar se o master da demo atende aos requisitos R-01 a R-10 e reunir evidências para a decisão de entrega"],
                ["Escopo", "<b>Dentro</b>: arquivos exportados, projeto <code>.band</code>, documentação, consentimentos. <b>Fora</b>: testar a interface nativa do GarageBand"],
                ["Itens de teste", "Master WAVE, cópia MP3/AAC, projeto, letra, mapa de arranjo, registro de mudanças"],
                ["Ambiente", "Registro do Capítulo 1 + dispositivos de escuta: fone fechado, alto-falante do notebook, celular, caixa Bluetooth"],
                ["Abordagem", "Casos de teste funcionais e não funcionais, sessões exploratórias com charter, revisão por pares"],
                ["Entrada", "Mix congelada em uma versão; exportação feita com a configuração registrada"],
                ["Saída", "Todos os casos executados; nenhum defeito crítico ou alto aberto; decisões estéticas registradas"],
                ["Papéis", "Produção, mix, QA (≥ 2 pessoas), aprovação final da turma"],
                ["Riscos", "Exportar a versão errada; fadiga auditiva; consentimento ausente; diferenças de versão do GarageBand"],
                ["Entregáveis", "Plano, casos executados, relatórios de defeito, matriz de rastreabilidade, checklist de release"],
            ],
            "Estrutura do plano de testes",
            [20, 80],
        ),
        section("Casos de teste funcionais"),
        table(
            ["ID", "Passo", "Resultado esperado"],
            [
                ["T-01", "Abrir o master no QuickTime Player e em outro player", "Abre e toca do início ao fim nos dois"],
                ["T-02", "Rodar <code>afinfo</code> no arquivo", "2 canais, 24 bits; taxa de amostragem registrada; duração dentro de R-03"],
                ["T-03", "Ouvir os 5 primeiros e os 10 últimos segundos", "Início sem atraso indevido; final como combinado (corte, acorde ou fade)"],
                ["T-04", "Percorrer a música com o mapa de arranjo em mãos", "Todas as seções presentes, na ordem e com a duração do mapa"],
                ["T-05", "Procurar silêncios e cortes (escuta + medição)", "Nenhum silêncio inesperado; sem cliques nas emendas"],
                ["T-06", "Conferir nome, formato e versão", "Nome segue a convenção; versão igual à do projeto aprovado"],
                ["T-07", "Reabrir o projeto da versão entregue", "Projeto abre, toca e gera o mesmo arquivo ao exportar de novo"],
            ],
            "Casos de teste funcionais",
            [8, 46, 46],
        ),
        section("Casos de teste não funcionais"),
        table(
            ["ID", "Característica", "Como verificar", "Resultado esperado"],
            [
                ["T-10", "Loudness", "Medidor de LUFS ou ffmpeg (ebur128)", "Dentro de R-07"],
                ["T-11", "Picos / clipping", "True peak medido; escuta dos trechos mais fortes", "≤ −1 dBTP; nenhuma distorção audível"],
                ["T-12", "Ruído", "Escuta com fones em volume moderado, nos trechos calmos e nas pausas", "Sem chiado, zumbido ou ruídos de manuseio"],
                ["T-13", "Fase / mono", "Áudio em mono nos Ajustes do Sistema (Acessibilidade › Áudio)", "Nada desaparece ou fica oco"],
                ["T-14", "Inteligibilidade", "3 revisores transcrevem o refrão", "Transcrição correta (R-04)"],
                ["T-15", "Tradução entre sistemas", "Ouvir em 4 dispositivos e anotar", "Baixo e voz presentes em todos"],
                ["T-16", "Sibilância e estalos", "Escuta com fones, focada em “s”, “p” e “b”", "Nenhum “s” agressivo nem estalo"],
                ["T-17", "Codificação", "Exportar MP3/AAC e comparar com o WAVE", "Sem artefatos audíveis; true peak ainda abaixo de 0 dBTP"],
            ],
            "Casos de teste não funcionais",
            [8, 18, 40, 34],
        ),
        section("Ferramentas de verificação no Mac"),
        p("O macOS já traz utilitários de linha de comando para áudio. Abra o Terminal na pasta <code>02_exports</code>:"),
        pre_block("""# formato, canais, taxa de amostragem, bits e duração estimada
afinfo SoundLab_Piloto_v12_master.wav

# reproduzir pelo Terminal (útil para testar outro player)
afplay SoundLab_Piloto_v12_master.wav

# opcional, com ffmpeg instalado (por exemplo, via Homebrew):
# loudness integrado, LRA e true peak (EBU R128 / ITU-R BS.1770)
ffmpeg -hide_banner -nostats -i SoundLab_Piloto_v12_master.wav -af ebur128=peak=true -f null -
# trechos de silêncio abaixo de -50 dB com 0,5 s ou mais
ffmpeg -hide_banner -nostats -i SoundLab_Piloto_v12_master.wav -af silencedetect=noise=-50dB:d=0.5 -f null -
# pico e nível médio
ffmpeg -hide_banner -nostats -i SoundLab_Piloto_v12_master.wav -af volumedetect -f null -"""),
        p("Para o teste de mono sem software extra: " + menu("Ajustes do Sistema", "Acessibilidade", "Áudio")
          + " › “Reproduzir áudio estéreo como mono”. Lembre-se de desligar depois."),
        callout("qa", p("Guarde a saída dos comandos como evidência (<code>05_qa/evidencias/T-10_v12.txt</code>). Evidência "
                        "boa permite que outra pessoa repita o teste e chegue ao mesmo resultado.")),
        section("Sessões de escuta exploratória"),
        p("Casos de teste confirmam o que já sabemos procurar; a <b>exploração</b> encontra o inesperado. Organize sessões "
          "curtas (20–30 minutos), com uma missão (<b>charter</b>), anotações contínuas e um resumo no final."),
        table(
            ["Charter (missão)", "Heurísticas de escuta"],
            [
                ["Explorar as <b>transições</b> entre seções para descobrir quedas de energia ou cortes", "Ouça 2 compassos antes e depois de cada marcador"],
                ["Explorar a <b>voz</b> no refrão em <b>mono</b> para descobrir perda de inteligibilidade", "Compare estéreo × mono no mesmo volume"],
                ["Explorar os <b>graves</b> em dispositivos pequenos para descobrir baixo inaudível", "Celular e notebook; anote o que some"],
                ["Explorar o <b>início e o fim</b> do arquivo para descobrir ruídos e cortes", "Volume um pouco acima do normal, só nesses trechos"],
                ["Explorar os <b>picos</b> para descobrir distorção", "Trechos mais densos: refrão final, viradas"],
            ],
            "Exemplos de charters",
            [55, 45],
        ),
        section("Relatório de defeito para áudio"),
        table(
            ["Campo", "Exemplo preenchido"],
            [
                ["ID e título", "D-07 · Estalo de “p” na voz principal no verso 2"],
                ["Versão / artefato", "SoundLab_Piloto_v12_master.wav (projeto v12)"],
                ["Ambiente", "Fone fechado, volume moderado, QuickTime Player, macOS (versão registrada)"],
                ["Passos para reproduzir", "1. Abrir o arquivo. 2. Ir para 1:34. 3. Ouvir a palavra “paz”."],
                ["Resultado esperado", "Consoante “p” sem estalo de ar (R-05)"],
                ["Resultado obtido", "Estalo grave audível em 1:34,2; também presente no projeto, trilha 06"],
                ["Evidência", "Trecho exportado de 1:30 a 1:38; print do medidor; anotação de 2 revisores"],
                ["Severidade / prioridade", "Média / alta (trecho exposto, sem instrumento cobrindo)"],
                ["Sugestão (opcional)", "Regravar a frase ou atenuar o estalo com edição; reforçar o uso do filtro anti-pop"],
                ["Estado", "Aberto → Em correção → Resolvido → Verificado (reteste) → Fechado"],
            ],
            "Modelo de relatório de defeito",
            [24, 76],
        ),
        table(
            ["Severidade", "Definição", "Exemplos em áudio"],
            [
                ["Crítica", "Impede a entrega ou o uso", "Arquivo não abre; versão errada exportada; seção inteira ausente; voz sem consentimento"],
                ["Alta", "Compromete um requisito central", "Clipping audível no refrão; letra ininteligível; silêncio de vários segundos"],
                ["Média", "Problema perceptível, contornável", "Estalo isolado; sibilância forte em uma palavra; backing desalinhado"],
                ["Baixa", "Detalhe que poucos percebem", "Respiração alta antes de uma frase; ruído muito baixo no fade final"],
            ],
            "Escala de severidade (exemplo para combinar com a turma)",
            [14, 30, 56],
        ),
        section("Regressão depois de mudanças na mix"),
        p("Toda correção pode quebrar algo que funcionava: subir a voz pode gerar clipping; um EQ que dá presença pode "
          "aumentar a sibilância; um limitador mais forte muda o loudness. Depois de cada mudança, refaça os testes "
          "relacionados — e um <b>teste de fumaça</b> (smoke test) rápido em toda a música."),
        table(
            ["Mudança", "Retestar no mínimo"],
            [
                ["Nível ou EQ da voz", "T-11 picos, T-14 inteligibilidade, T-16 sibilância, T-10 loudness"],
                ["Edição de regiões (cortes, tomadas)", "T-04 forma, T-05 silêncios e cliques, T-03 início/fim"],
                ["Pan ou efeitos estéreo", "T-13 mono, T-15 tradução entre sistemas"],
                ["Processamento na trilha máster", "T-10 loudness, T-11 picos, T-17 codificação"],
                ["Qualquer nova exportação", "Smoke: T-01, T-02, T-06 + escuta completa em fones"],
            ],
            "Matriz de regressão",
            [34, 66],
        ),
        section("Versionamento e rastreabilidade"),
        p("Rastreabilidade conecta <b>requisito ↔ teste ↔ defeito ↔ versão</b>. Ela responde a perguntas como “o que mudou "
          "da v11 para a v12?” e “este defeito foi verificado na versão entregue?”."),
        table(
            ["Requisito", "Testes", "Defeitos", "Versão que corrigiu", "Estado"],
            [
                ["R-04 Inteligibilidade", "T-14", "D-03 (voz baixa no refrão)", "v11", "Verificado na v12"],
                ["R-05 Sem distorção", "T-11, T-16", "D-07 (estalo em 1:34)", "v13", "Aguardando reteste"],
                ["R-07 Loudness", "T-10", "—", "—", "Passou na v12"],
                ["R-10 Consentimentos", "Revisão estática", "—", "—", "Passou"],
            ],
            "Matriz de rastreabilidade (exemplo)",
            [22, 16, 26, 16, 20],
        ),
        pre_block("""registro_de_mudancas.md
v11 · mix · voz +1,5 dB no refrão; EQ −3 dB em 300 Hz na voz   → corrige D-03
v12 · master · limitador ajustado; exportação WAVE 24 bits    → T-10 e T-11 executados
v13 · edição · frase de 1:34 regravada (tomada 4)             → corrige D-07; retestar T-11, T-16"""),
        section("Checklist final de release"),
        checklist([
            "Versão do projeto congelada e salva com o nome final; backup em outro local verificado.",
            "Master exportado com a configuração registrada (formato, bits, opção de volume máximo).",
            "<code>afinfo</code> confere formato, canais e duração (T-02).",
            "Arquivo toca do início ao fim em dois players (T-01); início e fim conferidos (T-03).",
            "Loudness e true peak medidos e dentro do critério (T-10, T-11), com evidência salva.",
            "Escuta em mono e em quatro dispositivos sem perdas graves (T-13, T-15).",
            "Nenhum defeito crítico ou alto aberto; defeitos médios e baixos aceitos explicitamente.",
            "Matriz de rastreabilidade atualizada; todos os requisitos com estado final.",
            "Consentimentos de todas as vozes e créditos (incluindo o uso de IA) registrados.",
            "Cópias de conveniência (MP3/AAC) geradas a partir do master aprovado e ouvidas.",
            "Decisão de release registrada: quem aprovou, quando e com quais ressalvas.",
        ]),
        exercise("Pacote de QA da v-atual",
                 ["Adapte a tabela de requisitos com a turma e congele uma versão da mix.",
                  "Execute T-01 a T-07 e pelo menos quatro testes não funcionais, salvando evidências.",
                  "Faça uma sessão exploratória de 20 minutos com um dos charters.",
                  "Registre ao menos um defeito no modelo e atualize a matriz de rastreabilidade."],
                 "uma pasta <code>05_qa</code> com plano, casos executados (passou/falhou/bloqueado), um relatório de "
                 "defeito completo e a matriz preenchida — material suficiente para outra pessoa entender o estado da entrega."),
    ]


def cap_9() -> list[str]:
    return [
        chapter(
            "IA com responsabilidade",
            "Claude e outros assistentes ajudam a pensar, escrever e organizar. A autoria, a escuta, as decisões e o "
            "respeito às pessoas continuam humanos.",
        ),
        section("Onde a IA ajuda — e onde não entra"),
        table(
            ["Uso", "Como a IA pode apoiar", "O que continua com a equipe"],
            [
                ["Ideação", "Perguntas para o briefing, alternativas de estrutura, ideias de tema", "Escolher o que tem a ver com a turma"],
                ["Letra", "Rascunhos a partir do briefing, rimas alternativas, sílabas difíceis de cantar", "Autoria final, revisão de sentido e originalidade"],
                ["Teoria", "Explicar escalas, acordes, levadas; propor exercícios", "Conferir em fontes confiáveis e no teclado"],
                ["Documentação", "Plano de testes, casos, relatórios de defeito, registro de mudanças", "Executar os testes e decidir"],
                ["Revisão", "Apontar ambiguidades, riscos e premissas não verificadas", "Aceitar, adaptar ou rejeitar cada apontamento"],
                ["Áudio", "—", "Ouvir, gravar, mixar e aprovar. Claude não ouve o projeto nem opera o GarageBand"],
            ],
            "Papéis da IA no piloto",
            [14, 46, 40],
        ),
        callout("ia", p("Assistentes de IA podem errar teoria musical e <b>inventar recursos de software</b> (menus, atalhos, "
                        "plug-ins que não existem na sua versão). Confira sempre no manual oficial e no próprio GarageBand — "
                        "exatamente como esta apostila fez.")),
        callout("nota", p("<b>Testes de interface:</b> a POC de automação do módulo usa como alvo uma interface <b>web própria</b> "
                          "(por exemplo, um player com a lista de versões da demo), testada com Playwright. O Playwright não é "
                          "usado para testar a interface nativa do GarageBand; a produção no GarageBand é revisada por "
                          "observação, medição dos arquivos e checklist.")),
        section("Originalidade, direitos autorais e imitação"),
        ul([
            "A demo é uma composição <b>original</b>. Não use, adapte ou parafraseie letras, melodias ou arranjos existentes.",
            "Inspiração de gênero é bem-vinda (one drop, skank, bubble são linguagem do reggae); imitar a gravação, a voz ou o "
            "estilo inconfundível de um artista específico não é.",
            "Faixas de referência servem apenas para escuta e comparação interna; não as inclua no projeto nem as distribua.",
            "Registre de onde veio cada elemento: tocado pela turma, programado, Apple Loop, sugestão de IA revisada.",
        ]),
        section("Voz, consentimento e privacidade"),
        ul([
            "Grave apenas pessoas que autorizaram, sabendo onde e como a gravação será usada. Menores de idade precisam "
            "de autorização de responsáveis.",
            "<b>Clonagem ou transformação de voz por IA</b> exige consentimento explícito da pessoa dona da voz — e, no piloto, "
            "não faz parte do escopo.",
            "Não envie gravações, nomes ou dados pessoais a serviços de IA sem autorização e sem conhecer as regras do serviço.",
            "Plataformas de distribuição têm políticas próprias sobre conteúdo com IA; consulte-as antes de publicar.",
        ]),
        section("Transparência: declarar o uso de IA"),
        p("Declarar como a IA foi usada é parte da documentação de qualidade e de autoria. Um modelo simples para os créditos:"),
        pre_block("""Créditos — SoundLab Piloto (versão v13)
Composição, letra, arranjo, gravação e mixagem: turma do Garapuvu SoundLab.
Uso de IA: Claude (assistente de texto) apoiou o briefing, alternativas de rima
para os versos 1 e 2 (revisadas e reescritas pela turma), a explicação de
teoria e a redação do plano de testes. Nenhum áudio, voz ou melodia foi gerado
por IA. Todas as vozes foram gravadas com consentimento registrado."""),
        section("Prompts úteis para esta apostila"),
        p("O caderno de prompts traz a sequência completa (kickoff, setup, briefing, acordes, letra, melodia, arranjo, "
          "vozes, gravação e QA). Dois exemplos específicos desta apostila:"),
        pre_block("""Revise este plano de testes de uma demo musical: [cole o plano].
Aponte requisitos sem critério verificável, testes sem resultado esperado,
riscos não cobertos e evidências que faltam. Não invente valores de loudness:
se faltar um alvo, pergunte. Não afirme ter ouvido o áudio."""),
        pre_block("""Transforme estas anotações de escuta em relatórios de defeito no modelo
abaixo, separando defeitos técnicos de preferências estéticas: [anotações].
Modelo: ID, título, versão, ambiente, passos, esperado, obtido, evidência,
severidade sugerida (justifique). Marque o que precisa de confirmação humana."""),
        exercise("Declaração de uso de IA",
                 ["Liste cada momento do projeto em que a turma usou IA até agora.",
                  "Para cada um, anote o que foi aceito, adaptado ou rejeitado.",
                  "Escreva a declaração de créditos com base no modelo."],
                 "um texto curto, verdadeiro e verificável, que deixa claro que a autoria e as gravações são humanas "
                 "e descreve com precisão o apoio da IA."),
    ]


SHORTCUTS = [
    ("Projeto", [
        ("Novo projeto", "Command-N"), ("Abrir projeto", "Command-O"), ("Salvar", "Command-S"),
        ("Salvar como", "Shift-Command-S"), ("Fechar projeto", "Command-W"), ("Abrir Ajustes", "Command-,"),
    ]),
    ("Trilhas", [
        ("Nova trilha", "Option-Command-N"), ("Nova trilha de áudio", "Option-Command-A"),
        ("Nova trilha de instrumento de software", "Option-Command-S"), ("Duplicar trilha selecionada", "Command-D"),
        ("Apagar trilha selecionada", "Command-Delete"), ("Renomear trilha", "Shift-Return"),
        ("Mostrar/ocultar trilha máster", "Shift-Command-M"), ("Configurar cabeçalho da trilha", "Option-T"),
        ("Patch seguinte / anterior", "] ou ["), ("Importar arquivo de áudio na trilha", "Shift-Command-I"),
    ]),
    ("Transporte e modos", [
        ("Tocar / parar", "Space"), ("Tocar a partir da seleção", "Shift-Space"), ("Gravar", "R"),
        ("Ir para o início", "Return"), ("Compasso anterior / seguinte", ", ou ."), ("Repetição (Cycle)", "C"),
        ("Metrônomo", "K"), ("Contagem preparatória", "Shift-K"), ("Solo / Mudo da trilha", "S ou M"),
        ("Desligar mudo de todas as trilhas", "Control-Shift-M"), ("Monitoração da trilha de áudio", "Control-I"),
        ("Ativar gravação da trilha de áudio", "Control-R"), ("Alinhar à grade (Snap to Grid)", "Command-G"),
        ("Acompanhar o cursor (Catch Playhead)", "`"),
    ]),
    ("Janelas e áreas", [
        ("Biblioteca", "Y"), ("Smart Controls", "B"), ("Editores", "E"), ("Rolo de Piano", "P"),
        ("Editor de Partitura", "N"), ("Navegador de Loops", "O"), ("Digitação Musical", "Command-K"),
        ("Bloco de notas", "Option-Command-P"), ("Ajuda Rápida", "Shift-/"), ("Paleta de cores", "Option-C"),
        ("Trilha de arranjo", "Shift-Command-A"), ("Trilha de andamento", "Shift-Command-T"),
    ]),
    ("Edição", [
        ("Desfazer / refazer", "Command-Z ou Shift-Command-Z"), ("Selecionar tudo / nada", "Command-A ou Shift-D"),
        ("Dividir no cursor", "Command-T"), ("Unir regiões ou notas", "Command-J"), ("Loop da região liga/desliga", "L"),
        ("Quantizar eventos selecionados", "Q"), ("Mostrar/ocultar automação", "A"), ("Renomear regiões", "Shift-N"),
        ("Zoom horizontal − / +", "Command-← ou Command-→"), ("Transpor notas ± semitom (editores)", "Option-↑ ou Option-↓"),
        ("Transpor notas ± oitava (editores)", "Option-Shift-↑ ou Option-Shift-↓"), ("Flex liga/desliga (Editor de Áudio)", "Command-F"),
        ("Ouvir o áudio selecionado (Editor de Áudio)", "Option-Space"),
    ]),
]

GLOSSARY = [
    ("Arrangement Track", "Trilha do Arranjo", "Trilha global com marcadores de seção (intro, verso, refrão…)"),
    ("Automation", "Automação", "Mudanças de parâmetros (volume, pan, efeitos) ao longo do tempo"),
    ("Beats &amp; Project", "Batidas e Projeto", "Modo do LCD que mostra posição (compassos e tempos), andamento, tom e fórmula de compasso"),
    ("Count-in", "Contagem Preparatória", "Compassos de metrônomo antes de a gravação começar"),
    ("Cycle", "Repetição", "Modo que repete a área marcada na régua"),
    ("Editors", "Editores", "Área inferior com Rolo de Piano, Editor de Áudio, Partitura e Drummer"),
    ("Export Song to Disk", "Exportar Música para o Disco", "Gera o arquivo de áudio estéreo (menu Share/Compartilhar)"),
    ("Groove Track", "Trilha de Ritmo", "Trilha de referência cujo tempo outras trilhas podem seguir"),
    ("Input Monitoring", "Monitoramento de Entrada", "Ouvir o sinal do microfone/instrumento enquanto toca"),
    ("Library", "Biblioteca", "Lista de patches para a trilha selecionada"),
    ("Loop Browser", "Navegador de Loops", "Busca de Apple Loops"),
    ("Master Echo / Master Reverb", "Eco Principal / Reverberação Principal", "Efeitos compartilhados por todas as trilhas"),
    ("Master Track", "Trilha Máster / Trilha Principal", "Controla volume, automação e efeitos do projeto inteiro"),
    ("Metronome", "Metrônomo", "Clique no andamento do projeto"),
    ("Mix", "Mixagem", "Menu com automação e fade-out"),
    ("Musical Typing", "Digitação Musical", "Tocar instrumentos com o teclado do Mac"),
    ("Pan", "Balanço (pan)", "Posição da trilha entre esquerda e direita"),
    ("Piano Roll", "Rolo de Piano", "Editor de notas MIDI"),
    ("Quantize / Time Quantize", "Quantizar / Quantizar Tempo", "Alinhar notas ou áudio à grade"),
    ("Record Enable", "Ativar Gravação", "Preparar a trilha para gravar"),
    ("Region", "Região", "Bloco de material na linha do tempo"),
    ("Share", "Compartilhar", "Menu de exportação e compartilhamento"),
    ("Snap to Grid", "Alinhar à Grade", "Faz itens “grudarem” na grade"),
    ("Software Instrument", "Instrumento de Software", "Trilha que grava MIDI e toca um instrumento virtual"),
    ("Split / Join Regions", "Dividir / Unir Regiões", "Cortar no cursor / juntar regiões"),
    ("Take", "Tomada", "Uma passagem de gravação; várias formam a pasta de tomadas"),
    ("Tempo", "Andamento", "Velocidade em BPM"),
    ("Time Signature", "Compasso", "Organização dos tempos (por exemplo, 4/4)"),
    ("Track", "Trilha", "Linha da Área de Trilhas com um tipo de conteúdo"),
    ("Tuner", "Afinador", "Afinação de instrumentos (Lá = 440 Hz por padrão)"),
]

GLOSSARY_CONCEPTS = [
    ("Bubble", "Padrão rítmico de órgão no reggae que preenche os espaços entre os skanks"),
    ("Clipping", "Distorção por sinal acima de 0 dBFS"),
    ("Comping", "Montar a melhor performance a partir de várias tomadas"),
    ("dBFS / dBTP", "Nível digital em relação ao máximo / pico real estimado entre amostras"),
    ("Headroom", "Folga entre o pico do sinal e 0 dBFS"),
    ("Latência", "Atraso entre produzir e ouvir o som"),
    ("LUFS", "Unidade de loudness (percepção de volume) usada pelas plataformas"),
    ("One drop / rockers / steppers", "Levadas de bateria do reggae (bumbo no 3 / no 1 e 3 / nos quatro tempos)"),
    ("Skank", "Acordes curtos e abafados deslocados do pulso, na guitarra ou no teclado"),
    ("Smoke test", "Teste rápido e amplo que confirma que o essencial funciona"),
]

TROUBLE = [
    ("Não sai som", "Saída errada; trilha muda ou solo em outra; volume da máster baixo",
     "Confira Output Device em Settings › Audio/MIDI; desligue solos (Option-S alterna); verifique o volume na barra de controles e no Mac"),
    ("Microfone não aparece / sem sinal", "Permissão de microfone negada; entrada errada; interface sem energia",
     "Ajustes do Sistema › Privacidade e Segurança › Microfone (reinicie o GarageBand); escolha a entrada em Smart Controls › Recording Settings; confira cabo e phantom power"),
    ("Record Level esmaecido", "O nível é controlado pelo dispositivo", "Ajuste o ganho na interface ou no microfone USB"),
    ("Ouço a voz atrasada", "Monitoração por software com latência; fone Bluetooth; plug-ins pesados",
     "Use fone com fio; prefira a monitoração direta da interface e desligue a do GarageBand; grave sem efeitos pesados"),
    ("Ouço a voz duas vezes", "Monitoração direta e monitoração do GarageBand ao mesmo tempo", "Desligue uma delas (em geral, a do GarageBand)"),
    ("Microfonia (apito)", "Monitoração ligada com alto-falantes", "Use fones; desligue a monitoração quando não estiver gravando"),
    ("Clique do metrônomo na gravação", "Metrônomo saindo pelos alto-falantes", "Use fones ou zere o volume do metrônomo"),
    ("Mensagem de sobrecarga do sistema/disco", "CPU ou disco no limite", "Feche outros apps; remova plug-ins não usados; grave em disco interno com espaço livre; exporte trechos prontos e reimporte como áudio"),
    ("Teclado MIDI não toca", "Controlador não reconhecido", "Settings › Audio/MIDI › Reset MIDI Drivers; reconecte o cabo; selecione a trilha de instrumento"),
    ("Sons ou loops faltando", "Biblioteca de sons incompleta", "GarageBand › Sound Library › Download All Available Sounds (com internet)"),
    ("Exportação sem um trecho", "Caixa de exportar área de repetição marcada", "Desmarque a opção ou ajuste a área de repetição"),
    ("Projeto não abre em outro computador", "Pacote copiado sem compactar; versão diferente do app", "Compacte o .band no Finder antes de enviar; alinhe a versão do GarageBand da equipe"),
]


def shortcuts_table() -> str:
    _counters["table"] += 1
    rows = ""
    for group, items in SHORTCUTS:
        rows += f'<tr class="grp"><td colspan="4">{group}</td></tr>'
        for i in range(0, len(items), 2):
            pair = items[i:i + 2]
            cells = "".join(f"<td>{name}</td><td>{kbd(keys)}</td>" for name, keys in pair)
            if len(pair) == 1:
                cells += "<td></td><td></td>"
            rows += f"<tr>{cells}</tr>"
    return (f'<table class="data plain shortcuts"><caption>Tabela {_counters["table"]} · Atalhos do GarageBand para Mac</caption>'
            '<colgroup><col style="width:27%"><col style="width:23%"><col style="width:27%"><col style="width:23%"></colgroup>'
            '<thead><tr><th>Ação</th><th>Atalho</th><th>Ação</th><th>Atalho</th></tr></thead>'
            f'<tbody>{rows}</tbody></table>')


def cap_10() -> list[str]:
    shortcut_html = shortcuts_table()
    return [
        chapter(
            "Referência rápida",
            "Atalhos conferidos no manual oficial, glossário inglês ↔ português como aparece na interface, solução de "
            "problemas e referências consultadas.",
        ),
        section("Atalhos de teclado essenciais"),
        p("Todos os atalhos abaixo constam nas páginas “Main window shortcuts”, “Editors shortcuts” e “Global tracks "
          "shortcuts” do Manual do Usuário do GarageBand para Mac (versão 10.4.14, consultado em dezembro de 2026). "
          "Em teclados de notebook, “Delete” é a tecla de apagar e “Return” é a tecla Enter principal."),
        shortcut_html,
        section("Glossário da interface: inglês ↔ português"),
        p("Termos em português conforme a localização do GarageBand 10.4.15 (português do Brasil) e o manual em português. "
          "Em alguns pontos, o app e o manual usam traduções diferentes — ambas aparecem na tabela."),
        table(["Inglês (interface)", "Português (interface)", "O que é"],
              [[e, ptx, d] for e, ptx, d in GLOSSARY], "Glossário da interface", [28, 30, 42]),
        table(["Termo", "Definição"], [[t, d] for t, d in GLOSSARY_CONCEPTS], "Glossário de conceitos", [28, 72]),
        section("Solução de problemas"),
        table(["Sintoma", "Causas prováveis", "O que fazer"], [list(r) for r in TROUBLE],
              "Problemas comuns e soluções", [20, 32, 48]),
        callout("qa", p("Ao resolver um problema, anote sintoma, causa e solução no registro da equipe. Problemas que se "
                        "repetem viram itens de checklist — é assim que a qualidade melhora de uma sessão para a outra.")),
        section("Referências"),
        p("Fontes consultadas em <b>dezembro de 2026</b> para conferir menus, atalhos e recursos:"),
        ul([
            "Apple. <b>Manual do Usuário do GarageBand para Mac</b> (versão 10.4.14): "
            "<code>support.apple.com/guide/garageband</code> — páginas sobre projetos e propriedades, gravação e tomadas, "
            "metrônomo, Digitação Musical, quantização, Flex Time, correção de afinação, plug-ins e EQ, trilha máster, "
            "marcadores de arranjo, Drummer, trilha de groove, exportação, ajustes e atalhos de teclado.",
            "Apple. Versão em português do mesmo manual: <code>support.apple.com/pt-br/guide/garageband</code>.",
            "Interface do GarageBand 10.4.15 instalado (textos em inglês e português do Brasil) — conferência de nomes de menus e opções de exportação.",
            "Spotify for Artists. <b>Loudness normalization</b>: <code>support.spotify.com/artists/article/loudness-normalization</code>.",
            "ITU-R BS.1770 — algoritmos de medição de loudness e true peak (base dos medidores em LUFS).",
            "Open Music Theory: <code>viva.pressbooks.pub/openmusictheory</code> — teoria musical aberta.",
            "ISTQB — Syllabus CTFL 4.0 em português (incluído neste repositório) e materiais do Módulo 5: e-book "
            "<i>Garapuvu SoundLab</i> e <i>Caderno de Prompts</i>.",
        ]),
        callout("verificar", p("Não verificado nesta edição (descrito com cautela no texto): ajuste de buffer de E/S no "
                               "GarageBand 10.4.x; nomes exatos de patches e loops (dependem dos sons instalados); lista de "
                               "plug-ins da seção Output da trilha máster.")),
    ]


# === FIM DOS CAPÍTULOS ===
CHAPTER_BUILDERS = [cap_1, cap_2, cap_3, cap_4, cap_5, cap_6, cap_7, cap_8, cap_9, cap_10]


def content() -> list[str]:
    for key in _counters:
        _counters[key] = 0
    blocks: list[str] = [cover(), pagebreak(), toc_block()]
    for build in CHAPTER_BUILDERS:
        blocks.extend(build())
    blocks.append(closing())
    return blocks


def build_html() -> str:
    body = "\n".join(content())
    js = JS.replace("__FOOTER__", esc(FOOTER_LABEL))
    return f"""<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><title>{esc(DOC_TITLE)}</title>
<style>{CSS}</style></head>
<body><div id="out"></div><div id="src">{body}</div>
<script>{js}</script></body></html>"""


def render_pdf(html_text: str, pdf_path: Path) -> None:
    swift = (SWIFT_RENDERER.replace("__W__", str(PAGE_W)).replace("__H__", str(PAGE_H))
             .replace("__TITLE__", DOC_TITLE))
    with tempfile.TemporaryDirectory(prefix="garapuvu-apostila-") as temp_dir:
        html_file = Path(temp_dir) / "apostila.html"
        swift_file = Path(temp_dir) / "render.swift"
        html_file.write_text(html_text, encoding="utf-8")
        swift_file.write_text(swift, encoding="utf-8")
        subprocess.run(["swift", str(swift_file), str(html_file), str(pdf_path)], check=True, cwd=ROOT)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--html", type=Path, help="grava apenas o HTML de origem neste caminho")
    args = parser.parse_args()
    html_text = build_html()
    if args.html:
        # O HTML só pode ser gravado dentro do repositório (nada de ../../ fora dele).
        destino = args.html.resolve()
        if not destino.is_relative_to(ROOT.parent):
            parser.error(f"caminho fora do repositório: {args.html}")
        destino.write_text(html_text, encoding="utf-8")
        print(f"HTML gravado em {args.html}")
        return
    pdf = ROOT / f"{OUTPUT_STEM}.pdf"
    render_pdf(html_text, pdf)
    print(f"{pdf.name}: exportado")


if __name__ == "__main__":
    main()
