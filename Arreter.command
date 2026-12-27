#!/bin/bash
cd "$(dirname "$0")"
exec /usr/local/bin/node app/session.cjs --stop
