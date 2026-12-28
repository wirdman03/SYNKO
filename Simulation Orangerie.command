#!/bin/bash
set -eu
cd "$(dirname "$0")"
export PATH=/opt/homebrew/bin:/usr/local/bin:$PATH
export SYNKO_ORANGERIE=1 SYNKO_PI=0 SYNKO_IP=127.0.0.1 SYNKO_HOME="$PWD/data-simulation" SYNKO_PORT=18727
echo "Orangerie 2027 • Simulation locale • Ctrl+C pour arrêter"
exec node app/serveur.cjs --ouvrir
