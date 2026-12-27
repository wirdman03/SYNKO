# Construction expérimentale ARM64

Base [Raspberry Pi OS Lite Trixie 64 bits du 24 décembre 2026](https://downloads.raspberrypi.com/raspios_lite_arm64/images/raspios_lite_arm64-2026-12-24/2026-12-24-raspios-trixie-arm64-lite.img.xz). Utiliser une copie de travail vierge. Ces offsets ne valent que pour cette image. Ne jamais utiliser un périphérique réel comme destination.

Après npm ci et npm run build, depuis la racine du dépôt, sous Debian Trixie ARM64 avec apt, tar, xz-utils, e2fsprogs, fdisk et le fichier de base renommé raspberry-os.img.xz, dans un environnement de construction jetable avec les droits root

```bash
set -euo pipefail
echo "32c714792587ada27dc9fb56fce9fe6f5232705d2321635ee6866078427e8e34  raspberry-os.img.xz" | sha256sum -c -
xz -dk raspberry-os.img.xz
fdisk -l raspberry-os.img
# Début de la partition racine au secteur 1064960, secteurs de 512 octets
dd if=raspberry-os.img bs=1M skip=520 of=piroot.ext4
debugfs -R 'dump /var/lib/dpkg/status /tmp/pi-status' piroot.ext4
mkdir -p debs/partial
apt-get update
apt-get -o Dir::State::status=/tmp/pi-status -o Dir::Cache::archives="$PWD/debs" --download-only -y --no-install-recommends install nodejs ffmpeg mpv xserver-xorg-core xserver-xorg-input-libinput xinit x11-xserver-utils xauth
(cd debs && tar cf ../packages.tar *.deb)
tar --exclude='._*' -cf synko.tar app/*.cjs app/web public qr.cjs
bash pi/inject.sh
(dd if=raspberry-os.img bs=1M count=520 && cat piroot.ext4) | xz -T4 -2 > SYNKO.img.xz
xz -t SYNKO.img.xz
sha256sum SYNKO.img.xz > SYNKO.img.xz.sha256
```

Les versions apt peuvent évoluer. Vérifier les dépendances et les licences avant redistribution. Le premier démarrage installe les paquets embarqués, désactive l’assistant interactif et cloud-init, crée un compte système et un profil NetworkManager local pour la Suisse. Pas de personnalisation Imager. La clé est générée sur le Pi et affichée sur la console. Tester sur un banc isolé. Conserver la carte précédente pour revenir en arrière.
