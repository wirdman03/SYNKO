#!/bin/bash
set -Eeuo pipefail
cd /opt
notice(){ printf '\nSYNKO   %s\n' "$1" >/dev/tty1; }
trap 'notice "Echec au demarrage. Verifier la carte SD et le Wi-Fi. Nouvelle tentative automatique."' ERR
chvt 1 || true
if ! test -f /opt/synko-installed; then
 notice "Installation hors ligne. Ne coupe pas le courant."
 sha256sum -c synko.sha256
 install -d -m755 offline synko
 tar xf packages.tar -C offline
 DEBIAN_FRONTEND=noninteractive dpkg -i offline/*.deb
 node -v
 ffmpeg -version >/dev/null
 mpv --version >/dev/null
 tar xf synko.tar --no-same-owner -C synko
 chmod -R a+rX synko
 id synko >/dev/null 2>&1 || useradd --system --create-home -d /var/lib/synko -s /usr/sbin/nologin synko
 touch /opt/synko-installed
fi
umask 077
code=/etc/synko-code
if ! test -s "$code" || test -f /boot/firmware/SYNKO-RESET.txt; then
 a=$(( 1 + 16#$(openssl rand -hex 2) % 254 ))
 b=$(( 1 + 16#$(openssl rand -hex 2) % 254 ))
 secret=$(openssl rand -base64 16 | tr '+/' '-_' | tr -d '=')
 printf '%s.%s %s\n' "$a" "$b" "$secret" > "$code.tmp"
 chown root:synko "$code.tmp"
 chmod 640 "$code.tmp"
 mv "$code.tmp" "$code"
fi
lan=/etc/NetworkManager/system-connections/synko-lan.nmconnection
if ! test -s "$lan" || test -f /boot/firmware/SYNKO-RESET.txt; then
 cat > "$lan.tmp" <<CFG
[connection]
id=SYNKO-LAN
uuid=$(cat /proc/sys/kernel/random/uuid)
type=ethernet
interface-name=eth0
autoconnect=true
autoconnect-priority=999
[ipv4]
method=manual
address1=169.254.$(cut -d' ' -f1 "$code")/16
dad-timeout=1200
never-default=true
[ipv6]
method=disabled
CFG
 mv "$lan.tmp" "$lan"
fi
if test ! -s /etc/synko.crt || test ! -s /etc/synko.key; then
 openssl req -x509 -newkey rsa:2048 -nodes -keyout /etc/synko.key -out /etc/synko.crt -days 3650 -subj /CN=SYNKO -addext 'subjectAltName=IP:10.42.0.1'
fi
chown root:synko /etc/synko.key /etc/synko.crt
chmod 640 /etc/synko.key /etc/synko.crt
python3 -I /opt/radio.py --init
notice "Demarrage du Wi-Fi local..."
iw reg set CH
rfkill unblock wifi
nmcli radio wifi on
nmcli connection reload
if test -d /sys/class/net/eth0; then nmcli --wait 12 connection up SYNKO-LAN ifname eth0 || true; fi
setterm --blank 0 </dev/tty1 >/dev/tty1 || true
