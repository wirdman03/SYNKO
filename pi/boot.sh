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
profile=/etc/NetworkManager/system-connections/synko.nmconnection
if ! test -s "$profile"; then
 ssid="SYNKO-$(openssl rand -hex 3)"
 key=$(openssl rand -hex 8)
 cat > "$profile.tmp" <<CFG
[connection]
id=SYNKO
uuid=$(cat /proc/sys/kernel/random/uuid)
type=wifi
interface-name=wlan0
autoconnect=true
autoconnect-priority=100
[wifi]
mode=ap
band=bg
channel=6
ssid=$ssid
[wifi-security]
key-mgmt=wpa-psk
proto=rsn;
psk=$key
[ipv4]
address1=10.42.0.1/24
method=manual
never-default=true
[ipv6]
method=disabled
CFG
 mv "$profile.tmp" "$profile"
fi
notice "Demarrage du Wi-Fi local..."
iw reg set CH
rfkill unblock wifi
nmcli radio wifi on
nmcli connection reload
nmcli --wait 45 connection up SYNKO ifname wlan0
setterm --blank 0 </dev/tty1 >/dev/tty1 || true
printf '\033[2J\033[H\n   SYNKO  /  REGIE LOCALE\n\n   Wi-Fi     %s\n   Cle       %s\n   Adresse   http://10.42.0.1:8760/\n\n   Reste connecte sans Internet.\n' "$(sed -n 's/^ssid=//p' "$profile")" "$(sed -n 's/^psk=//p' "$profile")" >/dev/tty1
