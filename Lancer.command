#!/bin/bash
cd "$(dirname "$0")"
export PATH=/opt/homebrew/bin:/usr/local/bin:$PATH
echo "SYNKO V2.1 • Pour arrêter le serveur, presse Ctrl+C dans cette fenêtre."
exec /usr/local/bin/node app/session.cjs --ouvrir
