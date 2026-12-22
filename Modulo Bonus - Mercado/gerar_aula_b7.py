#!/usr/bin/env python3
"""Gera a Aula B7 (Engenharia reversa, segurança e governança) em PPTX e PDF.

Segue o mesmo layout das aulas B1–B6 (geometria medida na AulaB3): capa verde,
agenda em cards, sobretítulo em caixa alta, caixas "Analogia da casa" e
"Leve daqui", Resumão, Glossário e Referências. Os ícones brancos são lidos dos
próprios PPTX B1–B6 desta pasta, para não duplicar arquivos.

Cada slide vira uma lista de formas simples. A mesma lista gera o XML do PPTX e
é desenhada no PDF por um exportador Swift (macOS), que mede cada texto e falha
se algum não couber na caixa.

O experimento descrito está em experimentos-engenharia-reversa/redragon-m711-lab/.
"""

from __future__ import annotations

import json
import subprocess
import tempfile
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent
STEM = "AulaB7_Engenharia_Reversa_Seguranca_e_Governanca"
FOOTER = "Projeto Social Garapuvu 2026 · Módulo Bônus · Aula B7 — Engenharia Reversa e Segurança"
EMU = 914400

# Paleta das aulas bônus (medida nos PPTX B1–B6).
DARK = "14401A"
GREEN = "2E7D32"
LIME = "9CCC65"
LEAF = "7CB342"
GOLD = "F9A825"
INK = "1B3A1B"
MUTED = "55695C"
LINE = "D7E8C8"
MINT = "F1F8E9"
CREAM = "FFF3CC"
BROWN = "7A5200"
BROWN_TEXT = "5A4500"
FOOT = "CFE8C4"
CARD_COLORS = [GREEN, "43A047", "EF6C00", "1565C0", GOLD, LEAF]
TITLE_FONT = "Trebuchet MS"
BODY_FONT = "Calibri"
MONO_FONT = "Courier New"

# Ícones brancos das aulas B1–B6: nome → (aula, arquivo dentro do PPTX).
ICONS = {
    "casa": ("AulaB1", "image-2-6.png"),
    "lampada": ("AulaB1", "image-3-2.png"),
    "livro": ("AulaB1", "image-10-1.png"),
    "lupa": ("AulaB1", "image-2-2.png"),
    "fluxo": ("AulaB1", "image-2-3.png"),
    "camadas": ("AulaB1", "image-4-6.png"),
    "escudo": ("AulaB1", "image-6-4.png"),
    "inseto": ("AulaB1", "image-6-5.png"),
    "dinheiro": ("AulaB1", "image-7-1.png"),
    "livro_aberto": ("AulaB1", "image-9-1.png"),
    "checklist": ("AulaB2", "image-2-1.png"),
    "robo": ("AulaB2", "image-2-4.png"),
    "prancheta": ("AulaB2", "image-4-4.png"),
    "ferramentas": ("AulaB3", "image-2-3.png"),
    "balanca": ("AulaB3", "image-2-5.png"),
    "usuario_cadeado": ("AulaB3", "image-4-4.png"),
    "estrela": ("AulaB4", "image-2-6.png"),
    "alerta": ("AulaB4", "image-5-1.png"),
    "relogio": ("AulaB4", "image-5-2.png"),
    "megafone": ("AulaB4", "image-5-3.png"),
    "ok": ("AulaB4", "image-7-5.png"),
    "erro": ("AulaB4", "image-7-6.png"),
    "olho": ("AulaB5", "image-11-1.png"),
    "caixa": ("AulaB5", "image-14-1.png"),
    "cadeado": ("AulaB5", "image-4-3.png"),
    "ajustes": ("AulaB5", "image-4-4.png"),
    "usuario_escudo": ("AulaB5", "image-5-4.png"),
    "servidor": ("AulaB6", "image5.png"),
}


def load_icon(name: str) -> bytes:
    deck, member = ICONS[name]
    matches = sorted(ROOT.glob(f"{deck}_*.pptx"))
    if not matches:
        raise FileNotFoundError(f"PPTX da {deck} não encontrado em {ROOT}")
    with zipfile.ZipFile(matches[0]) as archive:
        return archive.read(f"ppt/media/{member}")


# --------------------------------------------------------------------------
# Formas básicas (a mesma lista vira PPTX e PDF)
# --------------------------------------------------------------------------

def run(text: str, size: float, color: str, bold: bool = False, font: str = BODY_FONT) -> dict:
    return {"text": text, "size": size, "color": color, "bold": bold, "font": font}


def para(*runs: dict, align: str = "l", after: float = 0) -> dict:
    return {"runs": list(runs), "align": align, "after": after}


def box(x, y, w, h, fill=None, line=None, kind="rect", radius=0.1) -> dict:
    return {"kind": kind, "x": x, "y": y, "w": w, "h": h, "fill": fill,
            "line": line, "radius": radius}


def text(x, y, w, h, paras, anchor="t") -> dict:
    return {"kind": "text", "x": x, "y": y, "w": w, "h": h, "paras": paras, "anchor": anchor}


def icon(name, cx, cy, size) -> dict:
    return {"kind": "image", "icon": name, "x": cx - size / 2, "y": cy - size / 2,
            "w": size, "h": size}


def disc(x, y, d, fill, icon_name) -> list[dict]:
    """Círculo colorido com ícone branco no centro, como nas aulas B1–B6."""
    return [box(x, y, d, d, fill=fill, kind="ellipse"), icon(icon_name, x + d / 2, y + d / 2, d * 0.52)]


def label_value(label: str, value: str, size: float, label_color: str, value_color: str,
                after: float = 0) -> dict:
    return para(run(label, size, label_color, True), run(value, size, value_color), after=after)


# --------------------------------------------------------------------------
# Peças de layout (geometria da AulaB3, em polegadas, slide 13,33 × 7,5)
# --------------------------------------------------------------------------

def header(eyebrow: str, title: str) -> list[dict]:
    return [
        text(0.57, 0.16, 12.0, 0.30, [para(run(eyebrow.upper(), 12, GOLD, True))], anchor="ctr"),
        text(0.55, 0.42, 12.2, 0.85, [para(run(title, 30, DARK, True))], anchor="ctr"),
    ]


def big_header(title: str, icon_name: str) -> list[dict]:
    return [*disc(0.55, 0.42, 0.80, GREEN, icon_name),
            text(1.50, 0.42, 11.3, 0.80, [para(run(title, 30, DARK, True))], anchor="ctr")]


def footer(number: int) -> list[dict]:
    return [
        box(0.0, 7.18, 13.333, 0.32, fill=DARK),
        text(0.40, 7.18, 9.6, 0.32, [para(run(FOOTER, 9, FOOT))], anchor="ctr"),
        text(12.40, 7.18, 0.55, 0.32, [para(run(str(number), 9, FOOT), align="r")], anchor="ctr"),
    ]


def takeaway(y: float, h: float, message: str) -> list[dict]:
    """Faixa inferior 'Leve daqui' (largura total)."""
    return [
        box(0.60, y, 12.15, h, fill=MINT, line=LEAF, kind="round"),
        *disc(0.85, y + (h - 0.62) / 2, 0.62, GOLD, "lampada"),
        text(1.65, y + 0.06, 10.85, h - 0.12,
             [label_value("Leve daqui: ", message, 13.5, GREEN, INK)], anchor="ctr"),
    ]


def house_strip(y: float, h: float, message: str) -> list[dict]:
    """Faixa inferior 'Analogia da casa' (largura total)."""
    return [
        box(0.60, y, 12.15, h, fill=CREAM, line=GOLD, kind="round"),
        *disc(0.85, y + (h - 0.62) / 2, 0.62, GOLD, "casa"),
        text(1.65, y + 0.06, 10.85, h - 0.12,
             [label_value("Analogia da casa: ", message, 13.5, BROWN, BROWN_TEXT)], anchor="ctr"),
    ]


def strip(kind: str):
    return house_strip if kind == "casa" else takeaway


# --------------------------------------------------------------------------
# Tipos de slide
# --------------------------------------------------------------------------

def s_cover(eyebrow, badge, title, subtitle, signature, icon_name):
    return {"bg": DARK, "shapes": [
        box(0.0, 0.0, 4.60, 7.50, fill=GREEN),
        box(0.0, 0.0, 0.22, 7.50, fill=GOLD),
        *disc(0.90, 0.80, 1.50, GOLD, icon_name),
        text(0.90, 2.50, 3.40, 0.50, [para(run(eyebrow, 15, LIME, True, TITLE_FONT))], anchor="ctr"),
        text(0.90, 2.95, 3.40, 0.90, [para(run(badge, 40, "FFFFFF", True, TITLE_FONT))], anchor="ctr"),
        text(5.20, 1.55, 7.60, 2.40, [para(run(title, 34, "FFFFFF", True, TITLE_FONT))], anchor="b"),
        box(5.25, 4.05, 1.50, 0.08, fill=GOLD),
        text(5.20, 4.25, 7.60, 2.10, [para(run(line, 18, "D6E9CC"), after=8) for line in subtitle]),
        text(5.20, 6.60, 7.60, 0.40, [para(run(signature, 13, "9FC98E", True))], anchor="ctr"),
    ]}


def s_grid(number, eyebrow, title, cards):
    """Até 6 cards com círculo, título e texto (agenda e listas curtas)."""
    shapes = header(eyebrow, title)
    for i, (icon_name, card_title, card_text) in enumerate(cards):
        x = 0.60 + (i % 3) * 4.13
        y = 1.62 + (i // 3) * 2.62
        shapes += [
            box(x, y, 3.88, 2.42, fill="FFFFFF", line=LINE, kind="round"),
            *disc(x + 0.28, y + 0.26, 0.70, CARD_COLORS[i % 6], icon_name),
            text(x + 0.28, y + 1.05, 3.38, 0.45, [para(run(card_title, 14.5, DARK, True, TITLE_FONT))], anchor="ctr"),
            text(x + 0.28, y + 1.50, 3.38, 0.85, [para(run(card_text, 12, MUTED))]),
        ]
    return {"bg": "FFFFFF", "shapes": shapes + footer(number)}


def s_concept(number, eyebrow, title, intro, items, analogy, lesson):
    """Slide principal da série: termos à esquerda, analogia e 'leve daqui' à direita."""
    bullets = [label_value(f"{term}: ", value, 13.5, GREEN, MUTED, after=7) for term, value in items]
    shapes = header(eyebrow, title) + [
        box(0.60, 1.55, 6.00, 4.90, fill="FFFFFF", line=LINE, kind="round"),
        text(0.85, 1.75, 5.50, 1.00, [para(run(intro, 16, INK, True))], anchor="ctr"),
        text(0.85, 2.85, 5.45, 3.50, bullets),
        box(6.90, 1.55, 5.85, 2.55, fill=CREAM, line=GOLD, kind="round"),
        *disc(7.15, 1.80, 0.75, GOLD, "casa"),
        text(8.05, 1.77, 4.50, 0.45, [para(run("Analogia da casa", 16, BROWN, True, TITLE_FONT))], anchor="ctr"),
        text(8.05, 2.23, 4.50, 1.80, [para(run(analogy, 14, BROWN_TEXT))]),
        box(6.90, 4.30, 5.85, 2.15, fill=MINT, line=LEAF, kind="round"),
        *disc(7.15, 5.07, 0.62, GOLD, "lampada"),
        text(7.95, 4.40, 4.60, 1.95, [label_value("Leve daqui: ", lesson, 13.5, GREEN, INK)], anchor="ctr"),
    ]
    return {"bg": "FFFFFF", "shapes": shapes + footer(number)}


def s_compare(number, eyebrow, title, left, right, bottom, bottom_kind="leve"):
    """Duas colunas (verde × amarela) e uma faixa inferior."""
    shapes = header(eyebrow, title)
    columns = ((left, 0.60, MINT, LEAF, GREEN, INK, GREEN),
               (right, 6.90, CREAM, GOLD, BROWN, BROWN_TEXT, GOLD))
    for (icon_name, col_title, lines), x, fill, line, head, body, disc_fill in columns:
        shapes += [
            box(x, 1.55, 5.95, 4.05, fill=fill, line=line, kind="round"),
            *disc(x + 0.30, 1.80, 0.80, disc_fill, icon_name),
            text(x + 1.25, 1.85, 4.50, 0.70, [para(run(col_title, 18, head, True, TITLE_FONT))], anchor="ctr"),
            text(x + 0.35, 2.75, 5.30, 2.75, [label_value(f"{a}: ", b, 13.5, head, body, after=8) for a, b in lines]),
        ]
    return {"bg": "FFFFFF", "shapes": shapes + strip(bottom_kind)(5.75, 0.95, bottom) + footer(number)}


def s_cases(number, eyebrow, title, intro, cases, lesson):
    """Casos reais: quatro cards laranja em 2 × 2."""
    shapes = header(eyebrow, title) + [
        text(0.60, 1.40, 12.10, 0.60, [para(run(intro, 15, INK, True))], anchor="ctr"),
    ]
    for i, (icon_name, case_title, case_text) in enumerate(cases):
        x = 0.60 + (i % 2) * 6.20
        y = 2.10 + (i // 2) * 1.82
        shapes += [
            box(x, y, 5.95, 1.70, fill="FFE0B2", line="EF6C00", kind="round"),
            *disc(x + 0.25, y + 0.22, 0.60, "EF6C00", icon_name),
            text(x + 1.05, y + 0.20, 4.70, 0.62, [para(run(case_title, 15, "8A2A00", True, TITLE_FONT))], anchor="ctr"),
            text(x + 0.28, y + 0.86, 5.45, 0.80, [para(run(case_text, 12.5, "6B3000"))]),
        ]
    return {"bg": "FFFFFF", "shapes": shapes + takeaway(5.85, 0.95, lesson) + footer(number)}


def s_code(number, eyebrow, title, intro, code, bottom, bottom_kind="leve", code_size=12.0):
    """Painel monoespaçado (protocolo, tabelas, comandos) com faixa inferior."""
    shapes = header(eyebrow, title) + [
        text(0.60, 1.35, 12.10, 0.55, [para(run(intro, 15, INK, True))], anchor="ctr"),
        box(0.60, 1.95, 12.15, 3.65, fill=INK, kind="round"),
        text(0.85, 2.05, 11.70, 3.45,
             [para(run(line or " ", code_size, "E8F5E1", False, MONO_FONT)) for line in code.split("\n")],
             anchor="ctr"),
    ]
    return {"bg": "FFFFFF", "shapes": shapes + strip(bottom_kind)(5.75, 0.95, bottom) + footer(number)}


def s_summary(number, items):
    shapes = [
        box(0.0, 0.0, 13.333, 0.18, fill=GOLD),
        *disc(0.60, 0.55, 0.90, GOLD, "checklist"),
        text(1.70, 0.55, 11.0, 0.90, [para(run("Resumão da aula", 30, "FFFFFF", True))], anchor="ctr"),
    ]
    for i, item in enumerate(items):
        y = 1.67 + i * 0.85
        shapes += [
            box(0.70, y + 0.11, 0.40, 0.40, fill=LEAF, kind="ellipse"),
            text(1.35, y, 11.30, 0.62, [para(run(item, 15, "EAF5E2"))], anchor="ctr"),
        ]
    return {"bg": DARK, "shapes": shapes + footer(number)}


def s_glossary(number, terms):
    shapes = big_header("Glossário da aula", "livro_aberto")
    for i, (term, definition) in enumerate(terms):
        x = 0.55 + (i // 7) * 6.30
        y = 1.42 + (i % 7) * 0.80
        shapes += [
            box(x, y, 5.90, 0.70, fill="FFFFFF", line=LINE, kind="round"),
            box(x, y, 0.09, 0.70, fill=GOLD),
            text(x + 0.22, y, 5.55, 0.70,
                 [para(run(f"{term} ", 12, GREEN, True), run(f"— {definition}", 12, MUTED))], anchor="ctr"),
        ]
    return {"bg": "FFFFFF", "shapes": shapes + footer(number)}


def s_references(number, refs):
    shapes = big_header("Referências e para aprofundar", "livro")
    for i, (name, description) in enumerate(refs):
        y = 1.42 + i * 0.70
        shapes += [
            box(0.55, y, 12.20, 0.60, fill=MINT, line=LINE, kind="round"),
            box(0.55, y, 0.09, 0.60, fill=GREEN),
            text(0.80, y, 11.80, 0.60,
                 [para(run(name, 12.5, DARK, True), run(f"  {description}", 12.5, MUTED))], anchor="ctr"),
        ]
    return {"bg": "FFFFFF", "shapes": shapes + footer(number)}


# --------------------------------------------------------------------------
# Slides especiais: RGB e paleta
# --------------------------------------------------------------------------

def swatch(x, y, w, h, hex_color, caption):
    return [box(x, y, w, h, fill=hex_color, line="B8C9B0", kind="round", radius=0.06),
            text(x - 0.12, y + h + 0.03, w + 0.24, 0.42,
                 [para(run(line, 10, MUTED, True), align="ctr") for line in caption.split("\n")])]


def s_rgb(number):
    """A matemática por trás das cores, com o registro de LED do mouse."""
    items = [
        ("Três canais", "vermelho (R), verde (G) e azul (B), cada um de 0 a 255: 1 byte (8 bits)."),
        ("Quantas cores", "256 × 256 × 256 = 2²⁴ = 16.777.216 combinações."),
        ("Hexadecimal", "#FF4500 → FF, 45, 00 → 255, 69, 0. Cada par de dígitos é um canal."),
        ("Luz soma", "R+G = amarelo, G+B = ciano, R+B = magenta, os três no máximo = branco."),
        ("No mouse", "o registro de LED guarda a cor em 3 bytes: 80 FF 45 00 01 02 …"),
    ]
    shapes = header("Cores e RGB", "RGB: a matemática por trás das cores") + [
        box(0.60, 1.50, 6.00, 4.10, fill="FFFFFF", line=LINE, kind="round"),
        text(0.85, 1.62, 5.50, 0.75,
             [para(run("Toda cor de tela ou de LED é a mistura de três luzes, cada uma com uma intensidade.", 15, INK, True))],
             anchor="ctr"),
        text(0.85, 2.45, 5.45, 3.10, [label_value(f"{a}: ", b, 13, GREEN, MUTED, after=5) for a, b in items]),
        text(6.90, 1.45, 5.85, 0.35, [para(run("MISTURA ADITIVA (LUZ)", 11, GREEN, True))], anchor="ctr"),
    ]
    mixes = [("FF0000", "R\n255,0,0"), ("00FF00", "G\n0,255,0"), ("0000FF", "B\n0,0,255"),
             ("FFFF00", "R+G"), ("00FFFF", "G+B"), ("FF00FF", "R+B"), ("FFFFFF", "R+G+B")]
    for i, (hex_color, caption) in enumerate(mixes):
        shapes += swatch(6.95 + i * 0.83, 1.85, 0.68, 0.55, hex_color, caption)
    shapes.append(text(6.90, 2.95, 5.85, 0.35,
                       [para(run("A PEGADINHA DO LED: POUCO VERMELHO MUDA MUITO", 11, GREEN, True))], anchor="ctr"))
    led = [("1400FF", "#1400FF\nsaiu azul"), ("1800FF", "#1800FF\nluz negra"),
           ("1C00FF", "#1C00FF\nsaiu roxo"), ("FF4500", "#FF4500\nlaranja fixo")]
    for i, (hex_color, caption) in enumerate(led):
        shapes += swatch(6.95 + i * 1.47, 3.32, 1.25, 0.55, hex_color, caption)
    shapes.append(text(6.90, 4.40, 5.85, 1.15,
                       [para(run("Na tela, #1400FF e #1C00FF quase não se distinguem. No LED do mouse, 8 unidades "
                                 "de vermelho (0x14 = 20 → 0x1C = 28) mudaram a cor percebida: o LED e o olho "
                                 "não respondem de forma linear.", 12, MUTED))]))
    shapes += house_strip(5.80, 0.95, "três lâmpadas (vermelha, verde e azul) num quarto escuro, cada uma com "
                                      "um dimmer de 0 a 255. A cor do quarto é a soma das três; todas no máximo, "
                                      "o quarto fica branco.")
    return {"bg": "FFFFFF", "shapes": shapes + footer(number)}


def contrast_chip(x, y, fg, bg, ratio, verdict, ok):
    return [
        box(x, y, 1.60, 0.58, fill=bg, line="B8C9B0", kind="round", radius=0.06),
        text(x, y, 1.60, 0.58, [para(run("Texto", 15, fg, True), align="ctr")], anchor="ctr"),
        text(x + 1.75, y, 3.80, 0.58,
             [para(run(f"#{fg} sobre #{bg}", 11, INK, True)),
              para(run(f"{ratio} : 1 · {verdict}", 11, GREEN if ok else "B71C1C", True))], anchor="ctr"),
    ]


def s_palette(number):
    """Paleta de cores com olhar de QA (acessibilidade) e de Design (experiência)."""
    shapes = header("Cores e RGB", "Paleta de cores: olhar de QA e de Design")
    shapes += [
        box(0.60, 1.45, 5.95, 4.20, fill=MINT, line=LEAF, kind="round"),
        *disc(0.85, 1.60, 0.65, GREEN, "olho"),
        text(1.65, 1.60, 4.75, 0.65, [para(run("QA: acessibilidade (WCAG 2.2)", 16, GREEN, True, TITLE_FONT))], anchor="ctr"),
        text(0.85, 2.35, 5.55, 1.40, [
            label_value("Contraste: ", "(L1 + 0,05) ÷ (L2 + 0,05); L é a luminância relativa da cor.", 12, GREEN, INK, after=3),
            label_value("Mínimo AA: ", "4,5 : 1 texto comum; 3 : 1 texto grande e ícones.", 12, GREEN, INK, after=3),
            label_value("Nunca só a cor: ", "erro em vermelho também leva ícone ou texto.", 12, GREEN, INK),
        ]),
    ]
    shapes += contrast_chip(0.85, 3.82, "2E7D32", "FFFFFF", "5,13", "passa no AA", True)
    shapes += contrast_chip(0.85, 4.47, "F9A825", "FFFFFF", "1,97", "reprova", False)
    shapes.append(text(0.85, 5.10, 5.55, 0.50,
                       [para(run("Achado de QA: o sobretítulo amarelo destes slides reprova. Amarelo pede texto escuro por cima (5,99 : 1).", 11, MUTED))],
                       anchor="ctr"))
    shapes += [
        box(6.80, 1.45, 5.95, 4.20, fill=CREAM, line=GOLD, kind="round"),
        *disc(7.05, 1.60, 0.65, GOLD, "estrela"),
        text(7.85, 1.60, 4.75, 0.65, [para(run("Design: experiência", 16, BROWN, True, TITLE_FONT))], anchor="ctr"),
        text(7.05, 2.35, 5.55, 1.85, [
            label_value("Regra 60-30-10: ", "60% cor de fundo, 30% cor de apoio, 10% destaque.", 12, BROWN, BROWN_TEXT, after=3),
            label_value("Cor com significado: ", "verde = sucesso, vermelho = erro, amarelo = atenção, sempre igual.", 12, BROWN, BROWN_TEXT, after=3),
            label_value("Identidade: ", "a paleta conta quem é o produto, como o verde do Garapuvu.", 12, BROWN, BROWN_TEXT),
        ]),
    ]
    x = 7.05
    for hex_color, caption, w in (("F3F8EE", "60% fundo", 3.15), ("2E7D32", "30% apoio", 1.55), ("F9A825", "10%", 0.62)):
        shapes += [box(x, 4.32, w, 0.55, fill=hex_color, line="B8C9B0"),
                   text(x - 0.05, 4.90, w + 0.10, 0.28, [para(run(caption, 10, BROWN_TEXT, True), align="ctr")])]
        x += w + 0.05
    shapes.append(text(7.05, 5.20, 5.55, 0.40,
                       [para(run("A paleta desta aula: fundo claro, verde de apoio e amarelo de destaque.", 11, BROWN_TEXT))],
                       anchor="ctr"))
    shapes += takeaway(5.80, 0.95, "o Design escolhe a paleta pensando na experiência; o QA mede o contraste e "
                                   "testa sem cor (tons de cinza, simulador de daltonismo). Os dois olham a mesma tela.")
    return {"bg": "FFFFFF", "shapes": shapes + footer(number)}


# --------------------------------------------------------------------------
# Conteúdo da aula
# --------------------------------------------------------------------------

def build_slides() -> list[dict]:  # noqa: PLR0915 - roteiro linear da aula
    slides: list[dict] = []

    def add(fn, *args, **kwargs):
        slides.append(fn(len(slides), *args, **kwargs))

    slides.append(s_cover(
        "MÓDULO BÔNUS · AULA B7", "Bônus 7", "Engenharia reversa, segurança e governança",
        ["Do mouse Redragon M711 às permissões do macOS: riscos, cuidados, cores e o custo de um experimento feito com IA.",
         "Encontro 20 · última aula de 2026"],
        "Instrutor: Douglas Adriano Queiroz", "escudo"))

    add(s_grid, "Bônus 7", "O que vamos ver hoje", [
        ("lupa", "O experimento", "Um mouse sem app para Mac e uma tarde de testes com IA."),
        ("fluxo", "Engenharia reversa", "O que é, quando é legítima e o método que usamos."),
        ("ajustes", "Cores e RGB", "A matemática das cores e a paleta com olhar de QA e Design."),
        ("cadeado", "Segurança e permissões", "As travas do código e como o macOS protege o que é sensível."),
        ("balanca", "Riscos e governança", "Menor privilégio, regras salvas e o agente de IA."),
        ("dinheiro", "CodeBurn", "Quanto custou o experimento em tokens."),
    ])

    # ---------------- O experimento ----------------
    add(s_concept, "O experimento", "Um mouse que piscava sem parar",
        "Redragon Cobra M711 no Mac: a cor mudava pelo botão, mas nunca ficava fixa.",
        [("O problema", "o software oficial só roda no Windows; no Mac não havia como escolher cor nem efeito."),
         ("A pergunta", "dá para descobrir como o software conversa com o mouse e fazer um app nosso?"),
         ("As regras", "o mouse é meu, começamos só lendo, backup antes de gravar e parar se ficar arriscado."),
         ("A dupla", "o Claude Code propunha e executava os testes; eu olhava o mouse e dizia o que aconteceu.")],
        "Você comprou uma casa com luzes inteligentes, mas o controle só funciona com o app de outro sistema. "
        "Antes de mexer na fiação, você observa o quadro de luz e descobre como ele responde.",
        "o objetivo era interoperabilidade: fazer o seu próprio aparelho funcionar no seu sistema.")

    add(s_concept, "O experimento", "Linha do tempo de uma tarde",
        "Cerca de 2h50 entre a primeira pergunta e o app instalado com cinco perfis (18/12/2026).",
        [("13h38 · Só leitura", "achamos o mouse no USB (04d9:fc62, chip Holtek) e salvamos os 8 KB da memória."),
         ("13h55 · Cor fixa", "o efeito é um par de bytes e mexíamos em um só; com 01,02 o laranja parou."),
         ("14h06 · App instalado", "serviço que sobe no login e um atalho na Mesa que abre a interface."),
         ("14h08–15h17 · Ampliação", "perfis Avaí, Pink e Luz negra; tentativa no teclado HyperX, encerrada.")],
        "Como reformar um cômodo por vez: primeiro você mede tudo, depois troca uma lâmpada, confere, "
        "e só então passa para o próximo cômodo.",
        "passos pequenos e registrados deixam o experimento rápido e reversível.")

    add(s_compare, "O experimento", "O que deu certo e o que não deu",
        ("ok", "Funcionou", [
            ("No mouse", "5 perfis gravados no próprio mouse, ligar e desligar as luzes, DPI único e loading de 6 s."),
            ("Com o app ligado", "Brasil e Avaí alternando cores: o app regrava a memória a cada troca."),
        ]),
        ("erro", "Não deu", [
            ("No mouse", "cor diferente por LED (só existe uma cor por perfil) e laranja no modo respirar."),
            ("No teclado", "no HyperX Mars as cores mudam dentro do firmware pelo Fn: nada passa pelo USB."),
        ]),
        "registrar o que não funcionou também é resultado de teste e evita que outra pessoa repita o caminho.")

    # ---------------- Engenharia reversa ----------------
    add(s_concept, "Engenharia reversa", "O que é engenharia reversa",
        "Descobrir como algo funciona observando o comportamento, sem ter o projeto ou o código-fonte.",
        [("Usos legítimos", "interoperabilidade, pesquisa de segurança, manutenção e estudo."),
         ("QA já faz isso", "teste caixa-preta, exploratório e de API sem documentação."),
         ("Limites", "use em aparelhos e sistemas seus; leia termos de uso e licença e confira a lei."),
         ("O que não é", "burlar proteção de cópia, invadir sistema alheio ou distribuir firmware da marca.")],
        "É o chaveiro que entende uma fechadura testando a chave e sentindo os pinos, sem a planta do "
        "fabricante. Na sua porta é ofício; na porta do vizinho é invasão.",
        "engenharia reversa é método. O que a torna legítima é de quem é o aparelho e qual é o objetivo.")

    add(s_concept, "Engenharia reversa", "O método que usamos",
        "O mesmo ciclo de um bom teste exploratório: hipótese pequena, evidência, registro.",
        [("1. Observar só lendo", "listar o aparelho e as interfaces USB e ler a memória várias vezes."),
         ("2. Pesquisar o que existe", "projetos abertos (mouse_m908, OpenRGB) já mapeavam mouses parecidos."),
         ("3. Mudar uma coisa por vez", "gravar um byte, perguntar o que aconteceu e anotar no log."),
         ("4. Confirmar e consolidar", "reler a memória e só virar botão do app o que foi aprovado.")],
        "Descobrir qual disjuntor liga qual cômodo: você desliga um de cada vez e alguém grita de lá "
        "\"apagou a cozinha!\". Desligar todos juntos não ensina nada.",
        "uma variável por vez, com evidência, é o que transforma tentativa em conhecimento.")

    add(s_code, "Engenharia reversa", "O protocolo que descobrimos",
        "Feature reports HID na interface de fabricante 0xFFA0 do mouse.",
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
        "  fixo 01,02   respirar 01,04   piscar 01,10   onda 02,00   desligado 00,00",
        "a memória é uma rua com 8.192 casas numeradas, cada uma guardando um byte. A luz do perfil 0 "
        "mora a partir do número 0x0448.", bottom_kind="casa")

    add(s_concept, "Engenharia reversa", "Teste com uma pessoa no circuito",
        "O oráculo do teste era o olho humano: só quem via o mouse sabia se tinha dado certo.",
        [("O app pergunta", "ficou fixo, respira, pisca, troca suave, apagou ou nada mudou?"),
         ("O log registra", "cada pacote enviado e recebido, cada resposta e cada nota no sessao.log."),
         ("A cor engana", "#1400FF saía azul, #1C00FF roxo e #1800FF luz negra."),
         ("Ligação com a CTFL", "teste exploratório em sessão, oráculo humano e evidência rastreável.")],
        "Uma pessoa mexe no quadro de luz e outra fica no quarto dizendo o que acendeu. Sem quem está "
        "no quarto, quem mexe no quadro trabalha no escuro.",
        "quando a saída não pode ser medida por código, a pessoa vira o oráculo e precisa de registro.")

    # ---------------- Cores ----------------
    slides.append(s_rgb(len(slides)))
    slides.append(s_palette(len(slides)))

    # ---------------- Segurança ----------------
    add(s_concept, "Segurança", "As travas que colocamos no código",
        "Mexer na memória de um aparelho exige defesas antes da primeira gravação.",
        [("Lista de permitidos", "só F1, F2, F3 e F5 saem do app; comandos de firmware são recusados."),
         ("Backup e releitura", "backup completo antes de gravar e releitura conferindo byte a byte."),
         ("Faixas seguras", "DPI fora de 1–400 e perfis fora de 0–4 nem chegam ao mouse."),
         ("Só esta máquina", "servidor em 127.0.0.1, checagem de Host e Origin e cabeçalho obrigatório.")],
        "O porteiro tem a lista de convidados: quem não está nela não entra, por mais educado que seja. "
        "E antes da reforma você fotografa cada cômodo, para poder voltar ao que era.",
        "validar antes de agir e ter como desfazer são as duas travas mais baratas que existem.")

    add(s_cases, "Casos reais", "Os sustos de verdade",
        "Quatro problemas reais da sessão. Todos foram percebidos e corrigidos, mas ensinam muito.",
        [("caixa", "Backup corrompido", "O primeiro backup veio errado e só vimos depois. Backup nunca conferido não é garantia."),
         ("alerta", "Teclado travado", "O hidapi abre em modo exclusivo no Mac, e o ajudante segurou todas as teclas."),
         ("inseto", "Bug que gravou lixo", "Uma animação continuou rodando escondida e gravou bytes inválidos no perfil 2."),
         ("usuario_cadeado", "Root esquecido", "Apagar os arquivos não parou o processo com sudo: foi preciso encerrá-lo à mão.")],
        "cada susto virou uma regra no código ou no checklist. Incidente sem lição é só azar.")

    add(s_concept, "Segurança", "Bug: o mouse volta ao efeito de fábrica",
        "De vez em quando a cor escolhida some e o mouse roda um efeito de cores do próprio chip.",
        [("Evidência", "os backups mostram a memória intacta: só o efeito virou onda (02 08 00)."),
         ("Quem grava", "o firmware. Em 21/12 e 22/12 não havia gravação do app no log."),
         ("Teste no mouse real", "tocar no botão de LED é só prévia: volta sozinho, mesmo sem o guardião."),
         ("Ainda em aberto", "candidatos: reboot ou sono do Mac. Ler, reiniciar sem tocar, ler de novo.")],
        "É a casa inteligente que, depois de uma queda de energia, volta para a cena de fábrica. "
        "Seu ajuste continua salvo; quem trocou a cena foi a própria casa.",
        "investigue com evidência antes de culpar o código. Aqui a causa segue em aberto, e tudo bem dizer isso.")

    add(s_code, "Segurança", "A prova estava nos backups",
        "Registro de LED: [?] [R] [G] [B] [modoA] [velocidade] [modoB] [brilho]. Horário local.",
        "QUANDO        PERFIL  REGISTRO                  QUEM MUDOU\n"
        "18/12 14:59   0       80 ff 45 00 01 02 02 03   app (fixo)\n"
        "18/12 15:02   0       80 ff 45 00 02 08 00 03   pessoa, botões do mouse\n"
        "18/12 17:14   0       80 ff 45 00 01 08 02 03   app (fixo)\n"
        "21/12 11:56   0       80 ff 45 00 02 08 00 03   firmware\n"
        "22/12 09:46   0 e 2   .. .. .. .. 02 08 00 03   firmware\n"
        "\n"
        "• a cor (RGB) continua gravada: o modo onda só a ignora\n"
        "• toque no botão de LED com o guardião desligado: volta sozinho\n"
        "• falta isolar o reboot: ler, reiniciar sem tocar, ler de novo",
        "backup datado é evidência. Comparar registros no tempo mostrou quem mudou o quê e quando.")

    add(s_concept, "Segurança", "A correção: guardião de cores",
        "Não depende de saber o gatilho: o app guarda o que você escolheu e confere a memória.",
        [("Lembrar", "cada cor gravada pelo app vai para estado.json, a referência do que o mouse deve ter."),
         ("Conferir", "a cada 30 s lê 40 bytes; se um perfil divergir, regrava só ele e loga [GUARDA]."),
         ("Ao ligar o Mac", "confere na hora; no mouse real corrigiu 3 perfis na 1ª conferência."),
         ("Testado", "100 testes (100% de cobertura) e 8 testes de interface no Chrome.")],
        "É o zelador que passa a cada meia hora conferindo se as luzes estão como o morador deixou. "
        "Ele não sabe quem mexeu, mas arruma e anota no caderno.",
        "quando a causa ainda é desconhecida, uma verificação periódica com registro protege o usuário.")

    # ---------------- Permissões ----------------
    add(s_concept, "Permissões do macOS", "Como o macOS protege o que é sensível",
        "Em Ajustes do Sistema › Privacidade e Segurança, cada app precisa de autorização explícita.",
        [("Monitoramento de Entrada", "ler o que você digita em qualquer app: é o que um keylogger quer."),
         ("Acessibilidade", "controlar o computador: clicar, digitar e ler a tela de outros apps."),
         ("Acesso Total ao Disco", "e-mails, mensagens, histórico do navegador e backups."),
         ("Automação e Gravação de Tela", "um app comandando outro e capturando tudo o que aparece.")],
        "Cada permissão é uma chave diferente: a do portão, a da porta, a do cofre. Você não entrega "
        "a chave do cofre para quem só vem regar as plantas.",
        "o macOS chama esse controle de TCC. Revise-o como revisa quem tem cópia da chave da sua casa.")

    add(s_concept, "Permissões do macOS", "O que o macOS fez no nosso experimento",
        "Mouse e teclado usam o mesmo protocolo (HID), mas recebem tratamentos diferentes.",
        [("Mouse liberado", "a interface 0xFFA0 é de fabricante: abriu como usuário comum, sem senha."),
         ("Teclado bloqueado", "sem root: privilege violation (0xE00002C1). Teclado é dado sensível."),
         ("Root abre tudo", "com sudo o teclado abriu e um escutador viu as teclas. Poder demais."),
         ("Serviço sem pedir", "o LaunchAgent sobe no login e reinicia se cair, sem permissão especial.")],
        "O mouse é a campainha: qualquer visita pode tocar. O teclado é a fechadura da porta: só abre com "
        "autorização. O root é a chave-mestra do prédio inteiro.",
        "o sistema separa o que é sensível. Usar root para contornar isso desliga a proteção toda.")

    add(s_concept, "Permissões do macOS", "Declarar não é ganhar permissão",
        "O atalho da Mesa é um applet AppleScript, e o Info.plist dele lista textos de pedido de acesso.",
        [("Declarado", "câmera, microfone, contatos, fotos, calendário, HomeKit, Siri e Apple Events."),
         ("Por quê", "é o modelo padrão do Editor de Scripts; o pedido só aparece se o script tentar usar."),
         ("O que faz", "duas linhas: liga o serviço com launchctl e abre http://127.0.0.1:8711."),
         ("A lição", "quem pede microfone para abrir um site merece suspeita.")],
        "O prestador traz uma lista dizendo \"posso precisar entrar no quarto, no banheiro e no escritório\". "
        "Pedir não é entrar: quem decide abrir cada porta é você, na hora.",
        "leia o pedido antes de clicar em Permitir e compare com o que o app realmente faz.")

    # ---------------- Riscos e governança ----------------
    add(s_concept, "Riscos e cuidados", "Riscos de dar permissão demais",
        "Cada permissão é uma porta. O risco cresce com o tempo em que ela fica aberta.",
        [("Inutilizar o aparelho", "um comando de firmware às cegas pode deixar o periférico sem volta."),
         ("Capturar dados", "root mais acesso ao teclado é um keylogger: não digite senhas na escuta."),
         ("Persistência esquecida", "serviços com KeepAlive e processos root seguem depois do teste."),
         ("Desgaste e ataque web", "~1.800 gravações/h no chip; sem checar a origem, um site mandaria comandos.")],
        "Deixar a janela aberta enquanto você está em casa é um risco pequeno. Viajar duas semanas com ela "
        "aberta é outro risco: a mesma janela, mais tempo exposta.",
        "conceda a permissão pelo menor tempo possível e anote para lembrar de tirar.")

    add(s_concept, "Governança", "Governança: regras antes do experimento",
        "Governança é decidir antes quem pode o quê, por quanto tempo e com que registro.",
        [("Menor privilégio", "comece sem sudo; root só sob demanda, numa janela de Terminal."),
         ("Inventário", "anote serviços, apps autorizados, permissões dadas e como remover cada um."),
         ("Critério de parada", "no teclado paramos quando o próximo passo seria gravar às cegas."),
         ("Rastreabilidade", "log de cada pacote, backup datado e código versionado.")],
        "São as regras do condomínio: quem tem a chave da garagem, até que horas pode ter obra e o "
        "caderno da portaria. Combinadas antes, não depois do problema.",
        "governança não atrasa o experimento: ela define até onde dá para ir com segurança.")

    add(s_concept, "Governança", "Governança do agente de IA",
        "O Claude Code também opera com permissões. Quem decide o limite é você.",
        [("A senha nunca foi para a IA", "o sudo sem senha falhou; eu rodei o comando no meu Terminal."),
         ("Pessoa no circuito", "48 perguntas: depois de cada teste, eu dizia o que o mouse fez."),
         ("Modos de permissão", "defina o que o agente faz sem pedir e o que sempre exige aprovação."),
         ("Revisar o que ele diz", "o agente admitiu o erro do modo exclusivo; confira com evidência.")],
        "O agente é um prestador com a chave de alguns cômodos. Você diz onde ele pode entrar sozinho "
        "e onde precisa chamar você antes. A chave do cofre fica com você.",
        "a IA acelera o experimento; a responsabilidade e a senha continuam com a pessoa.")

    add(s_concept, "Governança", "Permissões do Claude Code no experimento",
        "Modo auto: um classificador decide cada ação. 236 ações aceitas, nenhuma recusada.",
        [("Liberado pelo classificador", "162 comandos Bash, 7 arquivos escritos, 6 buscas e 4 subagentes."),
         ("Liberado sem perguntar", "3 leituras, 4 paradas de processo e 2 notas na memória do agente."),
         ("Ficou com a pessoa", "48 respostas sobre o que o mouse fez depois de cada teste."),
         ("Não liberado", "senha de admin: sudo -n falhou. Mas criar scripts com sudo foi aceito.")],
        "O porteiro eletrônico deixou o prestador entrar 236 vezes sem tocar o interfone. Funcionou, "
        "mas foi o morador olhando cada cômodo que segurou o risco.",
        "um classificador automático ajuda, mas não substitui a revisão humana nos passos perigosos.")

    add(s_code, "Governança", "O que cada permissão permitiu fazer",
        "A mesma sessão, ferramenta por ferramenta. O freio real foi a pessoa conferindo cada teste.",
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
        "Permissões do macOS  nenhuma pedida: o mouse abre como usuário comum",
        "leia a lista de ferramentas como um extrato: cada linha é algo que o agente pôde fazer na sua máquina.",
        code_size=11.5)

    add(s_concept, "Governança", "Regras salvas no repositório",
        "O .claude/settings.json do repositório guarda 14 regras de aulas anteriores, válidas em qualquer sessão.",
        [("De onde vieram", "cliques em \"Sim, não perguntar de novo\" na Aula 0.1 e na landing."),
         ("Risco alto", "npx firebase * publica sem perguntar; python3 -c ' * roda qualquer código."),
         ("Risco médio", "pkill do Chrome fecha todas as janelas; Read em /Applications lê tudo."),
         ("Regras mortas", "4 regras e 2 pastas extras apontam para um usuário antigo deste Mac.")],
        "É a cópia da chave que você deu ao pedreiro da reforma do ano passado. A obra acabou, mas a "
        "chave continua com ele até você pedir de volta.",
        "permissão permanente precisa de revisão periódica, como qualquer cópia de chave.")

    add(s_code, "Governança", "As 14 regras, uma a uma",
        "Regra exata é segura. Regra com * libera uma família inteira de comandos.",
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
        "14 python3 -c \"print(...count(...))\"      contar palavra      baixo",
        "regra com * é chave-mestra; regra exata é a chave de uma porta só.",
        bottom_kind="casa", code_size=11)

    add(s_code, "Governança", "Checklist: revisar permissões no seu Mac",
        "Faça ao terminar um experimento e pelo menos uma vez por mês.",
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
        "   launchctl bootout gui/$(id -u)/com.local.m711lab",
        "a vistoria da casa: portas, janelas e quem ainda tem chave. Uma vez por mês e ao fim de "
        "toda reforma.", bottom_kind="casa", code_size=11.5)

    add(s_concept, "Governança", "Do protótipo a um código confiável",
        "Depois do experimento, o laboratório ganhou portões automáticos antes de cada commit e PR.",
        [("Validar toda entrada", "perfil, cor, efeito e faixas; pedido inválido recebe 400."),
         ("100% de cobertura", "100 testes de unidade, integração e segurança com um mouse simulado."),
         ("Husky no commit", "gitleaks procura segredos; Ruff, Bandit e pip-audit rodam se o lab mudou."),
         ("Actions e Sonar no PR", "repete tudo, soma o Semgrep e manda a cobertura ao Sonar.")],
        "É instalar alarme, trinco e câmera depois que a casa ficou pronta: o morador não precisa "
        "lembrar de tudo, a casa avisa sozinha quando algo ficou aberto.",
        "o que é verificado automaticamente em todo commit não depende da memória de ninguém.")

    add(s_concept, "Riscos e cuidados", "E se o app fosse publicado?",
        "Funcionar no meu mouse não basta. Publicar envolve marca, direitos e responsabilidade.",
        [("Marca Redragon", "não usar nome nem logo como identidade; dizer só \"compatível com o M711\"."),
         ("Direitos autorais", "não copiamos o software oficial; nunca distribuir firmware da marca."),
         ("Licenças", "código do mouse_m908 (GPL-3.0) tornaria o app GPL; o repo ainda não tem licença."),
         ("Quem usa", "avisos de risco e garantia, app assinado pela Apple, sem sudo. Consulte um advogado.")],
        "Você pode dizer que sua casa usa tomadas de certa marca, mas não pode pintar o logo dela na "
        "fachada e vender a casa como se fosse da fabricante.",
        "publicar muda o jogo: o risco deixa de ser só seu e passa a ser de quem instala.")

    # ---------------- CodeBurn ----------------
    add(s_concept, "CodeBurn", "CodeBurn: para onde vão os tokens",
        "Ferramenta open source (MIT) que lê os registros de sessão do Claude Code e mostra o gasto.",
        [("De onde lê", "dos arquivos que o Claude Code já grava em ~/.claude/; não pede cadastro."),
         ("O que mostra", "gasto por projeto, modelo, ferramenta, tarefa e sessão, com painel."),
         ("Achar desperdício", "codeburn optimize aponta onde os tokens foram gastos à toa."),
         ("Cuidado", "é código de terceiros lendo todas as suas sessões, inclusive as de trabalho.")],
        "É o medidor de luz por cômodo: a conta diz quanto você pagou, o medidor mostra que foi o "
        "chuveiro do banheiro, e não a geladeira.",
        "medir o custo da IA também é governança: o que não é medido não é gerenciado.")

    add(s_grid, "CodeBurn", "Quanto custou o experimento", [
        ("relogio", "Uma sessão de ~2h50", "18/12, das 13h27 às 16h19, com o Claude Opus (log da sessão)."),
        ("robo", "254 respostas", "Cada resposta do modelo é uma ida e volta da conversa."),
        ("megafone", "190 mil tokens gerados", "Código, explicações e o post do LinkedIn: a parte mais cara."),
        ("camadas", "52,5 milhões relidos", "Contexto relido do cache a cada resposta: sessão longa acumula."),
        ("ferramentas", "162 comandos", "Cada comando no Terminal aparece no registro da sessão."),
        ("usuario_escudo", "48 perguntas", "As confirmações humanas também ficam registradas."),
    ])

    add(s_code, "CodeBurn", "Comandos do CodeBurn para a aula",
        "Comandos conferidos na versão 0.7.2. Pede Node.js 22 ou mais recente.",
        "npx codeburn                      # painel interativo, sem instalar\n"
        "npm install -g codeburn           # ou instalar de vez\n"
        "\n"
        "codeburn status                   # hoje, semana e mês numa linha\n"
        "codeburn today                    # painel de hoje\n"
        "codeburn month                    # painel do mês\n"
        "codeburn report -p 30days         # últimos 30 dias\n"
        "codeburn report --format json     # mesmo relatório em JSON\n"
        "codeburn report --project garapuvu\n"
        "codeburn export                   # CSV ou JSON (1, 7 e 30 dias)\n"
        "codeburn optimize                 # onde há desperdício de tokens\n"
        "codeburn menubar                  # resumo na barra de menus do Mac",
        "os números da sessão saíram do log; o CodeBurn faz essa conta para todas as sessões. "
        "Repositório: github.com/getagentseal/codeburn", code_size=11.5)

    add(s_grid, "Prática", "Atividade: sua própria auditoria", [
        ("prancheta", "1. Inventário", "Liste os apps com Monitoramento de Entrada, Acessibilidade e Disco."),
        ("servidor", "2. Persistência", "Rode o checklist de serviços. Algum é de um app que você já removeu?"),
        ("lupa", "3. Leia um pedido", "Abra o Info.plist de um app e compare com o que ele faz."),
        ("olho", "4. Contraste", "Meça o contraste de 2 cores de um site que você usa (meta: 4,5 : 1)."),
        ("erro", "5. Critério de parada", "Em 3 linhas: quando você pararia um experimento como o do mouse?"),
        ("checklist", "6. Relatório", "Em duplas, registrem os achados como um relatório de teste."),
    ])

    # ---------------- Fechamento ----------------
    add(s_summary, [
        "Engenharia reversa é método de teste: legítima no seu aparelho e com objetivo de interoperar.",
        "Uma variável por vez, com backup, releitura e log, deixa o experimento reversível.",
        "RGB são 3 bytes de luz; contraste mínimo de 4,5 : 1 e nunca passar informação só pela cor.",
        "O macOS protege teclado, tela e disco (TCC); usar root desliga a proteção inteira.",
        "Governança: menor privilégio, inventário, critério de parada e revisão das regras salvas.",
        "IA também tem permissões e custo: limite o agente, mantenha a pessoa no circuito e meça.",
    ])

    add(s_glossary, [
        ("Engenharia reversa", "entender algo pelo comportamento, sem o projeto"),
        ("HID", "padrão USB de mouse, teclado e similares"),
        ("Feature report", "pacote HID de configuração do aparelho"),
        ("Firmware", "programa gravado dentro do próprio aparelho"),
        ("Oráculo", "fonte que diz se o resultado do teste está certo"),
        ("RGB", "cor formada por vermelho, verde e azul (0–255)"),
        ("Hexadecimal", "base 16: #FF4500 = 255, 69, 0"),
        ("Contraste (WCAG)", "razão entre luminâncias; mínimo 4,5 : 1 (AA)"),
        ("TCC", "controle de privacidade do macOS, app por app"),
        ("Root / sudo", "superusuário: pode tudo no sistema"),
        ("LaunchAgent", "serviço do macOS que sobe no login"),
        ("Menor privilégio", "só o acesso necessário, pelo tempo necessário"),
        ("Governança", "regras de quem pode o quê, com registro"),
        ("Token", "pedaço de texto que o modelo lê ou gera (e cobra)"),
    ])

    add(s_references, [
        ("Laboratório do experimento.", "experimentos-engenharia-reversa/redragon-m711-lab/ — código, testes, SEGURANCA.md e PUBLICACAO.md."),
        ("mouse_m908 e OpenRGB.", "github.com/dokutan/mouse_m908 · gitlab.com/CalcProgrammer1/OpenRGB — mouses mapeados pela comunidade."),
        ("hidapi.", "github.com/libusb/hidapi — biblioteca usada para falar com o mouse pelo USB."),
        ("Apple Platform Security.", "support.apple.com/guide/security — como o macOS protege dados e permissões."),
        ("WCAG 2.2 — critérios 1.4.1 e 1.4.3.", "w3.org/TR/WCAG22 — uso da cor e contraste mínimo."),
        ("Claude Code — permissões.", "docs.claude.com/en/docs/claude-code — modos de permissão e regras salvas."),
        ("CodeBurn.", "github.com/getagentseal/codeburn — custo de tokens por projeto, modelo e sessão."),
        ("Aula B5 — Segurança de software.", "Módulo Bônus deste curso: OWASP, ZAP e a analogia da casa."),
    ])

    slides.append(s_cover(
        "ENCONTRO 20 · 2026", "Obrigado!", "Obrigado, turma Garapuvu!",
        ["Vinte encontros aprendendo qualidade juntos.",
         "Obrigado a cada aluno, aluna, colega e parceiro que dedicou seu tempo a aprender e "
         "ensinar QA neste ano. Boas festas, e nos vemos em 2027!"],
        "Douglas Adriano Queiroz", "estrela"))
    return slides


# --------------------------------------------------------------------------
# PPTX
# --------------------------------------------------------------------------

def esc(value: str) -> str:
    return (value.replace("&", "&amp;").replace("<", "&lt;")
            .replace(">", "&gt;").replace('"', "&quot;"))


def emu(value: float) -> int:
    return round(value * EMU)


def xfrm(s: dict) -> str:
    return (f'<a:xfrm><a:off x="{emu(s["x"])}" y="{emu(s["y"])}"/>'
            f'<a:ext cx="{emu(s["w"])}" cy="{emu(s["h"])}"/></a:xfrm>')


def run_xml(r: dict) -> str:
    font = esc(r["font"])
    return (f'<a:r><a:rPr lang="pt-BR" sz="{round(r["size"] * 100)}" b="{1 if r["bold"] else 0}" dirty="0">'
            f'<a:solidFill><a:srgbClr val="{r["color"]}"/></a:solidFill>'
            f'<a:latin typeface="{font}"/><a:ea typeface="{font}"/><a:cs typeface="{font}"/></a:rPr>'
            f'<a:t xml:space="preserve">{esc(r["text"])}</a:t></a:r>')


def paragraph_xml(p: dict) -> str:
    spacing = f'<a:spcAft><a:spcPts val="{round(p["after"] * 100)}"/></a:spcAft>' if p["after"] else ""
    return (f'<a:p><a:pPr marL="0" indent="0" algn="{p["align"]}">{spacing}<a:buNone/></a:pPr>'
            + "".join(run_xml(r) for r in p["runs"])
            + f'<a:endParaRPr lang="pt-BR" sz="{round(p["runs"][-1]["size"] * 100)}" dirty="0"/></a:p>')


def shape_xml(s: dict, sid: int, rid: str | None = None) -> str:
    if s["kind"] == "image":
        return (f'<p:pic><p:nvPicPr><p:cNvPr id="{sid}" name="Ícone {sid}" descr="ícone"/>'
                '<p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr>'
                f'<p:blipFill><a:blip r:embed="{rid}"/><a:stretch><a:fillRect/></a:stretch></p:blipFill>'
                f'<p:spPr>{xfrm(s)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>')
    if s["kind"] == "text":
        return (f'<p:sp><p:nvSpPr><p:cNvPr id="{sid}" name="Texto {sid}"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>'
                f'<p:spPr>{xfrm(s)}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/>'
                '<a:ln><a:noFill/></a:ln></p:spPr>'
                '<p:txBody><a:bodyPr wrap="square" lIns="0" tIns="0" rIns="0" bIns="0" '
                f'rtlCol="0" anchor="{s["anchor"]}"><a:noAutofit/></a:bodyPr><a:lstStyle/>'
                + "".join(paragraph_xml(p) for p in s["paras"]) + "</p:txBody></p:sp>")
    geom = {"rect": "rect", "round": "roundRect", "ellipse": "ellipse"}[s["kind"]]
    avlst = ""
    if geom == "roundRect":
        adj = min(50000, round(s["radius"] / min(s["w"], s["h"]) * 100000))
        avlst = f'<a:gd name="adj" fmla="val {adj}"/>'
    fill = f'<a:solidFill><a:srgbClr val="{s["fill"]}"/></a:solidFill>' if s["fill"] else "<a:noFill/>"
    line = (f'<a:ln w="12700"><a:solidFill><a:srgbClr val="{s["line"]}"/></a:solidFill></a:ln>'
            if s["line"] else "<a:ln><a:noFill/></a:ln>")
    return (f'<p:sp><p:nvSpPr><p:cNvPr id="{sid}" name="Forma {sid}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>'
            f'<p:spPr>{xfrm(s)}<a:prstGeom prst="{geom}"><a:avLst>{avlst}</a:avLst></a:prstGeom>{fill}{line}</p:spPr>'
            '<p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:endParaRPr lang="pt-BR"/></a:p></p:txBody></p:sp>')


NS = ('xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" '
      'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '
      'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"')
REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships"
PKG_REL = "http://schemas.openxmlformats.org/package/2006/relationships"
EMPTY_TREE = ('<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>'
              '<p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/>'
              '<a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>')
XML_HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
CT = "application/vnd.openxmlformats-officedocument.presentationml"


def rels(entries: list[tuple[str, str, str]]) -> str:
    return (XML_HEAD + f'<Relationships xmlns="{PKG_REL}">'
            + "".join(f'<Relationship Id="{i}" Type="{REL}/{t}" Target="{target}"/>' for i, t, target in entries)
            + "</Relationships>")


def theme_xml() -> str:
    colors = [("dk1", "000000"), ("lt1", "FFFFFF"), ("dk2", DARK), ("lt2", "F3F8EE"),
              ("accent1", GREEN), ("accent2", GOLD), ("accent3", LEAF), ("accent4", "EF6C00"),
              ("accent5", "1565C0"), ("accent6", MUTED), ("hlink", "1565C0"), ("folHlink", "6A1B9A")]
    solid = '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>'
    return (XML_HEAD + '<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Garapuvu Bônus">'
            '<a:themeElements><a:clrScheme name="Garapuvu Bônus">'
            + "".join(f'<a:{tag}><a:srgbClr val="{val}"/></a:{tag}>' for tag, val in colors)
            + f'</a:clrScheme><a:fontScheme name="Garapuvu"><a:majorFont><a:latin typeface="{TITLE_FONT}"/>'
            f'<a:ea typeface=""/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="{BODY_FONT}"/>'
            '<a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme>'
            f'<a:fmtScheme name="Garapuvu"><a:fillStyleLst>{solid * 3}</a:fillStyleLst><a:lnStyleLst>'
            + '<a:ln w="6350"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:ln>' * 3
            + '</a:lnStyleLst><a:effectStyleLst>' + '<a:effectStyle><a:effectLst/></a:effectStyle>' * 3
            + f'</a:effectStyleLst><a:bgFillStyleLst>{solid * 3}</a:bgFillStyleLst></a:fmtScheme>'
            '</a:themeElements></a:theme>')


def slide_parts(slide: dict, icon_files: dict[str, str]) -> tuple[str, str]:
    entries = [("rId1", "slideLayout", "../slideLayouts/slideLayout1.xml")]
    rid_of: dict[str, str] = {}
    body = []
    for sid, s in enumerate(slide["shapes"], 2):
        rid = None
        if s["kind"] == "image":
            if s["icon"] not in rid_of:
                rid_of[s["icon"]] = f"rId{len(entries) + 1}"
                entries.append((rid_of[s["icon"]], "image", f"../media/{icon_files[s['icon']]}"))
            rid = rid_of[s["icon"]]
        body.append(shape_xml(s, sid, rid))
    xml = (XML_HEAD + f'<p:sld {NS}><p:cSld><p:bg><p:bgPr><a:solidFill><a:srgbClr val="{slide["bg"]}"/>'
           f'</a:solidFill><a:effectLst/></p:bgPr></p:bg><p:spTree>{EMPTY_TREE}{"".join(body)}</p:spTree></p:cSld>'
           "<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>")
    return xml, rels(entries)


def write_pptx(slides: list[dict], output: Path) -> None:
    total = len(slides)
    files: dict[str, str | bytes] = {}
    icon_files: dict[str, str] = {}
    for s in (s for slide in slides for s in slide["shapes"] if s["kind"] == "image"):
        if s["icon"] not in icon_files:
            icon_files[s["icon"]] = f"icone-{s['icon']}.png"
            files[f"ppt/media/{icon_files[s['icon']]}"] = load_icon(s["icon"])

    files["[Content_Types].xml"] = (
        XML_HEAD + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
        '<Default Extension="xml" ContentType="application/xml"/>'
        '<Default Extension="png" ContentType="image/png"/>'
        f'<Override PartName="/ppt/presentation.xml" ContentType="{CT}.presentation.main+xml"/>'
        f'<Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="{CT}.slideMaster+xml"/>'
        f'<Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="{CT}.slideLayout+xml"/>'
        '<Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>'
        '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>'
        + "".join(f'<Override PartName="/ppt/slides/slide{i}.xml" ContentType="{CT}.slide+xml"/>'
                  for i in range(1, total + 1))
        + "</Types>")
    files["_rels/.rels"] = (
        XML_HEAD + f'<Relationships xmlns="{PKG_REL}">'
        f'<Relationship Id="rId1" Type="{REL}/officeDocument" Target="ppt/presentation.xml"/>'
        f'<Relationship Id="rId2" Type="{PKG_REL}/metadata/core-properties" Target="docProps/core.xml"/>'
        "</Relationships>")
    files["docProps/core.xml"] = (
        XML_HEAD + '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" '
        'xmlns:dc="http://purl.org/dc/elements/1.1/">'
        "<dc:title>Aula B7 — Engenharia reversa, segurança e governança</dc:title>"
        "<dc:creator>Douglas Adriano Queiroz</dc:creator></cp:coreProperties>")
    files["ppt/presentation.xml"] = (
        XML_HEAD + f"<p:presentation {NS}>"
        '<p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>'
        + "".join(f'<p:sldId id="{255 + i}" r:id="rId{i + 1}"/>' for i in range(1, total + 1))
        + '</p:sldIdLst><p:sldSz cx="12192000" cy="6858000" type="screen16x9"/>'
        '<p:notesSz cx="6858000" cy="9144000"/></p:presentation>')
    files["ppt/_rels/presentation.xml.rels"] = rels(
        [("rId1", "slideMaster", "slideMasters/slideMaster1.xml")]
        + [(f"rId{i + 1}", "slide", f"slides/slide{i}.xml") for i in range(1, total + 1)])
    files["ppt/slideMasters/slideMaster1.xml"] = (
        XML_HEAD + f"<p:sldMaster {NS}><p:cSld><p:spTree>{EMPTY_TREE}</p:spTree></p:cSld>"
        '<p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" '
        'accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>'
        '<p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>')
    files["ppt/slideMasters/_rels/slideMaster1.xml.rels"] = rels(
        [("rId1", "slideLayout", "../slideLayouts/slideLayout1.xml"), ("rId2", "theme", "../theme/theme1.xml")])
    files["ppt/slideLayouts/slideLayout1.xml"] = (
        XML_HEAD + f'<p:sldLayout {NS} type="blank"><p:cSld name="Blank"><p:spTree>{EMPTY_TREE}</p:spTree></p:cSld>'
        "<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>")
    files["ppt/slideLayouts/_rels/slideLayout1.xml.rels"] = rels(
        [("rId1", "slideMaster", "../slideMasters/slideMaster1.xml")])
    files["ppt/theme/theme1.xml"] = theme_xml()
    for i, slide in enumerate(slides, 1):
        files[f"ppt/slides/slide{i}.xml"], files[f"ppt/slides/_rels/slide{i}.xml.rels"] = slide_parts(slide, icon_files)

    with zipfile.ZipFile(output, "w", compression=zipfile.ZIP_DEFLATED) as archive:
        archive.writestr("[Content_Types].xml", files.pop("[Content_Types].xml"))
        for name, value in files.items():
            archive.writestr(name, value.encode("utf-8") if isinstance(value, str) else value)


# --------------------------------------------------------------------------
# PDF (Swift + AppKit, mesmo modelo de formas)
# --------------------------------------------------------------------------

SWIFT_EXPORTER = r'''
import AppKit
import Foundation

let scale: CGFloat = 72
let pageWidth: CGFloat = 13.333 * scale
let pageHeight: CGFloat = 7.5 * scale

func color(_ hex: String) -> NSColor {
    let v = UInt64(hex, radix: 16) ?? 0
    return NSColor(srgbRed: CGFloat((v >> 16) & 0xff) / 255, green: CGFloat((v >> 8) & 0xff) / 255,
                   blue: CGFloat(v & 0xff) / 255, alpha: 1)
}

// Calibri não vem no macOS: Arial é mais larga, então se couber no PDF cabe no PPTX.
func font(_ family: String, _ size: CGFloat, _ bold: Bool) -> NSFont {
    let names: [String: (String, String)] = [
        "Calibri": ("ArialMT", "Arial-BoldMT"),
        "Trebuchet MS": ("TrebuchetMS", "TrebuchetMS-Bold"),
        "Courier New": ("CourierNewPSMT", "CourierNewPS-BoldMT"),
    ]
    let pair = names[family] ?? ("ArialMT", "Arial-BoldMT")
    return NSFont(name: bold ? pair.1 : pair.0, size: size) ?? NSFont.systemFont(ofSize: size)
}

func frame(_ s: [String: Any]) -> CGRect {
    let x = s["x"] as! Double, y = s["y"] as! Double, w = s["w"] as! Double, h = s["h"] as! Double
    return CGRect(x: x * 72, y: Double(pageHeight) - (y + h) * 72, width: w * 72, height: h * 72)
}

var overflow: [String] = []

func drawText(_ s: [String: Any], page: Int) {
    let result = NSMutableAttributedString()
    let paras = s["paras"] as! [[String: Any]]
    for (index, p) in paras.enumerated() {
        let style = NSMutableParagraphStyle()
        style.alignment = ["l": .left, "ctr": .center, "r": .right][p["align"] as! String] ?? .left
        style.lineBreakMode = .byWordWrapping
        style.paragraphSpacing = CGFloat(p["after"] as! Double)
        let runs = p["runs"] as! [[String: Any]]
        for r in runs {
            result.append(NSAttributedString(string: r["text"] as! String, attributes: [
                .font: font(r["font"] as! String, CGFloat(r["size"] as! Double), r["bold"] as! Bool),
                .foregroundColor: color(r["color"] as! String),
                .paragraphStyle: style,
            ]))
        }
        if index < paras.count - 1 {
            let last = runs.last!
            result.append(NSAttributedString(string: "\n", attributes: [.paragraphStyle: style,
                .font: font(last["font"] as! String, CGFloat(last["size"] as! Double), false)]))
        }
    }
    var box = frame(s)
    let needed = ceil(result.boundingRect(with: CGSize(width: box.width, height: 10000),
                                          options: [.usesLineFragmentOrigin, .usesFontLeading]).height)
    if needed > box.height + 1 {
        let first = (result.string.split(separator: "\n").first ?? "").prefix(60)
        overflow.append("slide \(page): precisa \(Int(needed)) pt, cabe \(Int(box.height)) pt — \(first)")
    }
    switch s["anchor"] as! String {
    case "ctr": box.size.height = min(box.height, needed + max(0, (box.height - needed) / 2))
    case "b": box.size.height = min(box.height, needed)
    default: break
    }
    result.draw(with: box, options: [.usesLineFragmentOrigin, .usesFontLeading])
}

let args = CommandLine.arguments
let data = try! Data(contentsOf: URL(fileURLWithPath: args[1]))
let root = try! JSONSerialization.jsonObject(with: data) as! [String: Any]
let slides = root["slides"] as! [[String: Any]]
let icons = root["icons"] as! [String: String]
var images: [String: NSImage] = [:]
for (name, path) in icons { images[name] = NSImage(contentsOfFile: path) }

var media = CGRect(x: 0, y: 0, width: pageWidth, height: pageHeight)
let ctx = CGContext(URL(fileURLWithPath: args[2]) as CFURL, mediaBox: &media, nil)!
for (index, slide) in slides.enumerated() {
    ctx.beginPDFPage(nil)
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = NSGraphicsContext(cgContext: ctx, flipped: false)
    color(slide["bg"] as! String).setFill()
    CGRect(x: 0, y: 0, width: pageWidth, height: pageHeight).fill()
    for s in slide["shapes"] as! [[String: Any]] {
        let kind = s["kind"] as! String
        let r = frame(s)
        switch kind {
        case "text": drawText(s, page: index + 1)
        case "image": images[s["icon"] as! String]?.draw(in: r)
        default:
            let radius = CGFloat(s["radius"] as! Double) * scale
            let path = kind == "ellipse" ? NSBezierPath(ovalIn: r)
                : kind == "round" ? NSBezierPath(roundedRect: r, xRadius: radius, yRadius: radius)
                : NSBezierPath(rect: r)
            if let fill = s["fill"] as? String { color(fill).setFill(); path.fill() }
            if let line = s["line"] as? String { color(line).setStroke(); path.lineWidth = 1; path.stroke() }
        }
    }
    NSGraphicsContext.restoreGraphicsState()
    ctx.endPDFPage()
}
ctx.closePDF()
if !overflow.isEmpty {
    fputs("Texto não coube na caixa:\n" + overflow.joined(separator: "\n") + "\n", stderr)
    exit(2)
}
print("PDF gerado: \(args[2]) (\(slides.count) páginas)")
'''


def write_pdf(slides: list[dict], output: Path) -> None:
    with tempfile.TemporaryDirectory(prefix="garapuvu-b7-") as temp:
        temp_dir = Path(temp)
        icons = {}
        for name in {s["icon"] for slide in slides for s in slide["shapes"] if s["kind"] == "image"}:
            path = temp_dir / f"{name}.png"
            path.write_bytes(load_icon(name))
            icons[name] = str(path)
        data = temp_dir / "slides.json"
        data.write_text(json.dumps({"slides": slides, "icons": icons}, ensure_ascii=False), encoding="utf-8")
        script = temp_dir / "export.swift"
        script.write_text(SWIFT_EXPORTER, encoding="utf-8")
        subprocess.run(["swift", str(script), str(data), str(output)], check=True)  # noqa: S603, S607


def main() -> None:
    slides = build_slides()
    pptx = ROOT / f"{STEM}.pptx"
    pdf = ROOT / f"{STEM}.pdf"
    write_pptx(slides, pptx)
    write_pdf(slides, pdf)
    print(f"{pptx.name}: {len(slides)} slides")


if __name__ == "__main__":
    main()
