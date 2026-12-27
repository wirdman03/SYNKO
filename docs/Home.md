# SYNKO · Guide de régie

## [⬇ Télécharger l’image Raspberry Pi · 806 Mio](https://github.com/wirdman03/SYNKO/releases/download/v2.1.0-beta.1/SYNKO-2.1-beta1-arm64.img.xz)

**Pi 3, 4 et 5 avec Wi-Fi · ARM64 · Bêta 1 à tester sur matériel**

1. Ouvre [Raspberry Pi Imager](https://www.raspberrypi.com/software/), puis choisis **Utiliser une image personnalisée** et le fichier `.img.xz` sans le décompresser.
2. Écris sur une microSD vide de test, sans personnalisation. **La carte choisie sera effacée.**
3. Branche un moniteur HDMI privé puis démarre le Pi. Rejoins le réseau et saisis la clé affichés à l’écran. Ouvre **http://10.42.0.1:8760/**.

[Installation détaillée](https://github.com/wirdman03/SYNKO/wiki/Installation) · [Notes de version](https://github.com/wirdman03/SYNKO/releases/tag/v2.1.0-beta.1) · [Empreinte SHA-256](https://github.com/wirdman03/SYNKO/releases/download/v2.1.0-beta.1/SYNKO-2.1-beta1-arm64.img.xz.sha256)

## Que veux-tu faire ?

- [Préparer une carte et connecter un téléphone](https://github.com/wirdman03/SYNKO/wiki/Installation)
- [Choisir une vidéo pour HDMI 1, importer une photo ou régler le son](https://github.com/wirdman03/SYNKO/wiki/Medias)
- [Lier des sorties et vérifier la boucle](https://github.com/wirdman03/SYNKO/wiki/Synchronisation)
- [Retrouver la connexion ou arrêter le test](https://github.com/wirdman03/SYNKO/wiki/Depannage)

**Périmètre de la bêta** — Les six aperçus représentent trois Raspberry virtuels. Sur la carte, seul le premier panneau sert au test HDMI local muet. Chaque Pi crée son propre réseau. La synchronisation entre appareils physiques reste à développer.

[Sources et lancement de la simulation sur ordinateur](https://github.com/wirdman03/SYNKO#lancer-la-régie-virtuelle)
