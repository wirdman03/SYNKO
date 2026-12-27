#!/bin/bash
set -eu
umask 077
touch /run/synko.auth
xauth -f /run/synko.auth add :0 . "$(mcookie)"
chown root:synko /run/synko.auth
chmod 640 /run/synko.auth
while true; do
 if test -f /run/synko/hdmi; then
  printf '\033[3J\033[2J\033[HSYNKO  /  HDMI\n' >/dev/tty1
  /usr/lib/xorg/Xorg :0 vt2 -nolisten tcp -noreset -auth /run/synko.auth &
  pid=$!
  while test -f /run/synko/hdmi && kill -0 "$pid" 2>/dev/null; do sleep 0.3; done
  kill "$pid" 2>/dev/null || true
  wait "$pid" || true
  chvt 1
  while test -f /run/synko/hdmi; do sleep 1; done
 fi
 sleep 0.3
done
