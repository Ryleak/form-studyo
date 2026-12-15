#!/usr/bin/env bash
# Kas modelini bastan uretir; ham FBX'ler ../za icindedir (bkz. README).
set -euo pipefail
cd "$(dirname "$0")"
P=${PYTHON:-python}
[ -f ../kayit.npz ] || "$P" kayit.py
[ -f ../kafa.npz ] || "$P" kafa.py
"$P" hazirla.py
"$P" uret.py
"$P" pisir.py
"$P" yaz.py
(cd ../../.. && "$P" araclar/model/betik/kanat.py)
