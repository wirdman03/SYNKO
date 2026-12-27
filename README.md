![SYNKO](app/web/SYNKO.png)

# SYNKO · 2.1 bêta 1

## [⬇ Télécharger l’image Raspberry Pi · 806 Mio](https://github.com/wirdman03/SYNKO/releases/download/v2.1.0-beta.1/SYNKO-2.1-beta1-arm64.img.xz)

**Pi 3, 4 et 5 avec Wi-Fi · ARM64 · Bêta 1 à tester sur matériel**

1. Ouvre [Raspberry Pi Imager](https://www.raspberrypi.com/software/), puis choisis **Utiliser une image personnalisée** et le fichier `.img.xz` sans le décompresser.
2. Écris sur une microSD vide de test, sans personnalisation. **La carte choisie sera effacée.**
3. Branche un moniteur HDMI privé puis démarre le Pi. Rejoins le réseau et saisis la clé affichés à l’écran. Ouvre **http://10.42.0.1:8760/**.

[Installation détaillée](https://github.com/wirdman03/SYNKO/wiki/Installation) · [Notes de version](https://github.com/wirdman03/SYNKO/releases/tag/v2.1.0-beta.1) · [Empreinte SHA-256](https://github.com/wirdman03/SYNKO/releases/download/v2.1.0-beta.1/SYNKO-2.1-beta1-arm64.img.xz.sha256)

Régie vidéo locale pour distribuer des vidéos et des photos depuis un téléphone ou un ordinateur.

[Wiki](https://github.com/wirdman03/SYNKO/wiki) · [Guide de terrain](docs/Home.md) · [Construire la carte SD](pi/README.md)

| Fonction | État |
| --- | --- |
| 3 Raspberry virtuels, 6 aperçus, groupes et boucles | Simulation web |
| Import, glisser-déposer, diaporama et préécoute | Navigateur |
| Point d’accès autonome pour un Pi | Prévu dans l’image, à tester sur carte |
| HDMI local | Essai muet sur le premier panneau, désarmé au démarrage |
| Plusieurs Pi physiques synchronisés, audio HDMI et lecture USB automatique | Non implémentés |

## Lancer la régie virtuelle

Installer Node.js 20 ou supérieur, npm et FFmpeg avec ffprobe et libx264. Dans le dossier cloné, lancer

```sh
npm ci
npm run build
npm test
npm start
```

Ouvrir le lien unique affiché dans le terminal. Sur Mac, le serveur utilise en0 par défaut. Pour limiter l’accès à cet ordinateur, lancer `SYNKO_IP=127.0.0.1 npm start`. Pour un téléphone, choisir l’adresse IPv4 de l’ordinateur sur un réseau de confiance. Port par défaut 8765. Arrêt avec Ctrl+C.

Le dossier local `data/` conserve les médias et les aperçus. Garder le lien privé. La régie HTTP ne fournit ni compte ni chiffrement applicatif. Ne pas l’exposer sur Internet. Utiliser uniquement des fichiers de confiance.

Les six mires sont synthétiques, générées par `mires.sh`. Les sources du logo figurent dans `app/web/`. Les dépendances sont listées dans package-lock.json et conservent leurs licences respectives.
