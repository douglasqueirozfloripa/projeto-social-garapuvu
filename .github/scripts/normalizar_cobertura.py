#!/usr/bin/env python3
"""Junta os relatórios de cobertura dos projetos em cobertura-ci/, com caminhos
relativos à raiz do repositório (é assim que o Sonar encontra cada arquivo).

Uso: normalizar_cobertura.py <tipo>:<pasta-do-projeto>:<relatório> ...
  tipo lcov  → relatório LCOV (Vitest, Jest)
  tipo xml   → relatório Cobertura XML (coverage.py, pytest-cov)

Cada projeto gera caminhos do seu jeito (relativos à própria pasta ou absolutos);
aqui todos viram "pasta/do/projeto/arquivo.js".
"""

from __future__ import annotations

import posixpath
import sys
import xml.etree.ElementTree as ET  # noqa: S405 - relatório gerado pela própria CI
from pathlib import Path

RAIZ = Path.cwd().resolve()
SAIDA = RAIZ / "cobertura-ci"


def relativo(projeto: Path, caminho: str) -> str:
    """Caminho do relatório → caminho relativo à raiz, só manipulando texto.

    Não consulta o disco (nada de resolve/exists) e recusa o que sair do repositório.
    """
    raiz = RAIZ.as_posix()
    absoluto = posixpath.normpath(posixpath.join(projeto.as_posix(), caminho.replace("\\", "/")))
    if not absoluto.startswith(raiz + "/"):
        raise ValueError(f"caminho fora do repositório no relatório: {caminho!r}")
    return absoluto[len(raiz) + 1 :]


def lcov(projeto: Path, relatorio: Path, destino: Path) -> int:
    linhas, arquivos = [], 0
    for linha in relatorio.read_text(encoding="utf-8").splitlines():
        if linha.startswith("SF:"):
            linha = "SF:" + relativo(projeto, linha[3:])
            arquivos += 1
        linhas.append(linha)
    destino.write_text("\n".join(linhas) + "\n", encoding="utf-8")
    return arquivos


def cobertura_xml(projeto: Path, relatorio: Path, destino: Path) -> int:
    arvore = ET.parse(relatorio)  # noqa: S314 - relatório gerado pela própria CI
    raiz = arvore.getroot()
    fontes = [Path(s.text or ".") for s in raiz.iter("source")]
    base = fontes[0] if fontes else Path(".")
    if not base.is_absolute():
        base = projeto / base
    arquivos = 0
    for classe in raiz.iter("class"):
        classe.set("filename", relativo(base, classe.get("filename", "")))
        arquivos += 1
    # Um único <source> (a raiz): com dois iguais o Sonar acusa ambiguidade e
    # descarta a cobertura do arquivo.
    for pai in raiz.iter("sources"):
        for extra in list(pai)[1:]:
            pai.remove(extra)
    for fonte in raiz.iter("source"):
        fonte.text = str(RAIZ)
    arvore.write(destino, encoding="utf-8", xml_declaration=True)
    return arquivos


def main(argumentos: list[str]) -> int:
    SAIDA.mkdir(exist_ok=True)
    for indice, argumento in enumerate(argumentos):
        tipo, pasta, arquivo = argumento.split(":", 2)
        projeto = RAIZ / pasta
        relatorio = projeto / arquivo
        if not relatorio.is_file():
            print(f"✗ relatório não encontrado: {relatorio}")
            return 1
        if tipo == "lcov":
            total = lcov(projeto, relatorio, SAIDA / f"{indice:02d}.lcov")
        else:
            total = cobertura_xml(projeto, relatorio, SAIDA / f"{indice:02d}.xml")
        print(f"✓ {pasta}: {total} arquivos")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
