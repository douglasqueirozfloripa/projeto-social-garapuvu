#!/bin/sh
# Verificações de segurança do laboratório Redragon M711.
# Usado pelo hook do Husky (pre-commit) e pela GitHub Actions.
#
#   sh scripts/verificar-seguranca.sh          # tudo
#   sh scripts/verificar-seguranca.sh --rapido # sem Semgrep e sem testes de interface (pre-commit)
#
# Ferramentas: usa `uvx` quando existe (baixa cada ferramenta sob demanda).
# Sem `uvx`, usa a ferramenta instalada no PATH. Na CI, ferramenta ausente é falha;
# na máquina local, vira aviso (a CI continua sendo o portão obrigatório).
# Instalar no Mac: brew install uv gitleaks

set -u
cd "$(dirname "$0")/.." || exit 1

RAPIDO=0
[ "${1:-}" = "--rapido" ] && RAPIDO=1
FALHOU=0

rodar() {  # rodar <nome> <pacote-uvx> <comando...>
  nome=$1; pacote=$2; shift 2
  echo "▶ $nome"
  if command -v uvx >/dev/null 2>&1; then
    uvx --quiet --python 3.12 --from "$pacote" "$@" || FALHOU=1
  elif command -v "$1" >/dev/null 2>&1; then
    "$@" || FALHOU=1
  elif [ -n "${CI:-}" ]; then
    echo "  ✗ $1 não encontrado na CI"; FALHOU=1
  else
    echo "  ⚠ $1 não instalado: pulei (instale com: brew install uv)"
  fi
}

rodar "Ruff: lint + regras de segurança (S)" ruff ruff check .
rodar "Bandit: análise estática de segurança" "bandit[toml]" bandit -q -c pyproject.toml -r .
rodar "pip-audit: dependências com vulnerabilidade conhecida" pip-audit pip-audit -r requirements.txt
if [ "$RAPIDO" -eq 0 ]; then
  rodar "Semgrep: Python, JavaScript e segredos" semgrep semgrep scan --metrics=off --error --quiet \
    --config p/python --config p/javascript --config p/secrets .
fi

echo "▶ Testes unitários, de integração e de segurança (mouse simulado) + cobertura"
if command -v uvx >/dev/null 2>&1; then
  COV="uvx --quiet --python 3.12 --from coverage[toml] coverage"
  rm -f .coverage
  $COV run -m unittest discover -s tests -q || FALHOU=1
  $COV report || FALHOU=1          # exige 100% (fail_under no pyproject.toml)
  $COV xml -q -o coverage.xml || FALHOU=1  # relatório lido pelo Sonar
else
  python3 -m unittest discover -s tests -q || FALHOU=1
  echo "  ⚠ sem uv: testes rodaram, mas a cobertura não foi medida"
fi

if [ "$RAPIDO" -eq 0 ]; then
  echo "▶ Testes de interface: página real no Chrome (Playwright) + servidor + mouse simulado"
  if command -v uv >/dev/null 2>&1; then
    uv run --no-project --no-build --quiet --python 3.12 --with playwright \
      python -m unittest discover -s tests_ui -q || FALHOU=1
  elif [ -n "${CI:-}" ]; then
    echo "  ✗ uv não encontrado na CI"; FALHOU=1
  else
    echo "  ⚠ sem uv: testes de interface pulados (brew install uv)"
  fi
fi

if [ "$FALHOU" -ne 0 ]; then
  echo "✗ Verificação de segurança falhou. Corrija antes de seguir."
  exit 1
fi
echo "✓ Verificação de segurança ok"
