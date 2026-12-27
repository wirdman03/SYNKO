#!/bin/bash
# Dans un espace de construction neuf, sur la copie de la partition racine.
set -euo pipefail
test -f piroot.ext4
test ! -e inject.commands
sha256sum packages.tar synko.tar > synko.sha256
touch cloud.disabled
{
 for file in packages.tar synko.tar synko.sha256 pi/boot.sh pi/display.sh pi/radio.py; do
  echo "write $file /opt/$(basename "$file")"
 done
 echo "write cloud.disabled /etc/cloud/cloud-init.disabled"
 for unit in userconfig getty@tty1; do
  dir=/etc/systemd/system/$unit.service.d
  echo "mkdir $dir"
  echo "write pi/console.conf $dir/synko.conf"
 done
 for file in pi/*.service; do
  target=/etc/systemd/system/$(basename "$file")
  echo "write $file $target"
  echo "sif $target mode 0100644"
 done
 echo 'symlink /etc/systemd/system/multi-user.target.wants/synko-install.service ../synko-install.service'
} >inject.commands
debugfs -w -f inject.commands piroot.ext4
e2fsck -fn piroot.ext4
for file in packages.tar synko.tar synko.sha256 pi/boot.sh pi/display.sh pi/radio.py; do
 debugfs -R "cat /opt/$(basename "$file")" piroot.ext4 | cmp - "$file"
done
