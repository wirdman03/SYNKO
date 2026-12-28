![SYNKO](app/web/SYNKO.png)

# SYNKO · 2.3 bêta 3 · révision 1

> **[Essayer Orangerie · 11 écrans synchronisés](https://github.com/wirdman03/SYNKO/tree/orangerie-2027)** · Simulation sur Mac et prototype pour six Raspberry Pi. [Résultats et mode d’emploi](https://github.com/wirdman03/SYNKO/blob/orangerie-2027/ORANGERIE-2027.md). Les essais HDMI restent à faire. L’image 2.3 ci-dessous ne contient pas ce prototype.

## [⬇ Télécharger l’image Raspberry Pi · ARM64](https://github.com/wirdman03/SYNKO/releases/download/v2.3.0-beta.3.1/SYNKO-2.3-beta3-r1-arm64.img.xz)

**Pi 3 B/B+, 4 B et 5 avec Wi-Fi et Ethernet · ARM64 · Bêta 3 à tester sur matériel**

1. Ouvre [Raspberry Pi Imager](https://www.raspberrypi.com/software/), puis choisis **Utiliser une image personnalisée** et le fichier `.img.xz` sans le décompresser.
2. Écris sur une microSD vide de test, sans personnalisation. **La carte choisie sera effacée.**
3. Branche un moniteur HDMI privé puis démarre le Pi. Rejoins le réseau et saisis la clé affichés à l’écran. Ouvre **https://10.42.0.1:8762/**. Vérifie l’empreinte du certificat local sur le moniteur avant de saisir le code Admin.

**[Ajouter des lecteurs en Wi-Fi et régler les mots de passe](https://github.com/wirdman03/SYNKO/wiki/WiFi)**

[Installation détaillée](https://github.com/wirdman03/SYNKO/wiki/Installation) · [Notes de version](https://github.com/wirdman03/SYNKO/releases/tag/v2.3.0-beta.3.1) · [Empreinte SHA-256](https://github.com/wirdman03/SYNKO/releases/download/v2.3.0-beta.3.1/SYNKO-2.3-beta3-r1-arm64.img.xz.sha256)

Régie vidéo locale pour distribuer des vidéos et des photos depuis un téléphone ou un ordinateur.

[Wiki](https://github.com/wirdman03/SYNKO/wiki) · [Guide de terrain](docs/Home.md) · [Construire la carte SD](pi/README.md)

| Fonction | État |
| --- | --- |
| 3 Raspberry virtuels, 6 aperçus, groupes et boucles | Simulation web |
| Import, glisser-déposer, diaporama et préécoute | Navigateur |
| Wi-Fi direct et régie HTTPS sur Pi | 6 lecteurs par défaut, jusqu’à 9 en essai, capacité radio à valider sur place |
| [Régie mixte de 1 à 15 Pi](https://github.com/wirdman03/SYNKO/wiki/Synchronisation) | Copie locale et horloge commune, testées avec 15 instances logicielles |
| [Audio HDMI](https://github.com/wirdman03/SYNKO/wiki/Medias) | Routage ALSA, muet au démarrage, à vérifier sur moniteur |
| Lecture automatique USB | Non implémentée |

**Banc de test uniquement.** Aucun démarrage physique validé. La synchro logicielle ne garantit pas une précision à l’image près. L’essai avec le périphérique ALSA fictif a signalé un décalage son/image. [Résultats et protocole de mesure](docs/Synchronisation.md). [Version précédente](https://github.com/wirdman03/SYNKO/releases/tag/v2.2.0-beta.2).

## Lancer la régie virtuelle

Installer Node.js 20 ou supérieur, npm et FFmpeg avec ffprobe et libx264. Dans le dossier cloné, lancer

```sh
npm ci
npm run build
npm test
npm start
```

Ouvrir le lien unique affiché dans le terminal. Sur Mac, le serveur utilise en0 par défaut. Pour limiter l’accès à cet ordinateur, lancer `SYNKO_IP=127.0.0.1 npm start`. Pour un téléphone, choisir l’adresse IPv4 de l’ordinateur sur un réseau de confiance. Port par défaut 8765. Arrêt avec Ctrl+C.

Le dossier local `data/` conserve les médias et les aperçus. Garder le lien privé. La simulation HTTP sur ordinateur ne fournit ni compte ni chiffrement applicatif. Ne pas l’exposer sur Internet. Utiliser uniquement des fichiers de confiance.

Les six mires sont synthétiques, générées par `mires.sh`. Les sources du logo figurent dans `app/web/`. Les dépendances sont listées dans package-lock.json et conservent leurs licences respectives.
