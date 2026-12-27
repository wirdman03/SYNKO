#!/bin/bash
set -eu
cd "$(dirname "$0")"
export NODE_PATH="${SYNKO_MODULES:-$PWD/node_modules}"
"$NODE_PATH/.bin/esbuild" "$NODE_PATH/qrcode/lib/index.js" --bundle --platform=node --outfile=qr.cjs --minify
"$NODE_PATH/.bin/esbuild" app/app.jsx --bundle --outfile=app/web/app.js --minify
"$NODE_PATH/.bin/esbuild" decode.js --bundle --outfile=app/web/decode.js --minify
