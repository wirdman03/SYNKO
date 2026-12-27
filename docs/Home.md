# SYNKO · Guide de régie

## [⬇ Télécharger l’image Raspberry Pi · ARM64](https://github.com/wirdman03/SYNKO/releases/download/v2.3.0-beta.3.1/SYNKO-2.3-beta3-r1-arm64.img.xz)

**Pi 3 B/B+, 4 B et 5 avec Wi-Fi et Ethernet · ARM64 · Bêta 3 à tester sur matériel**

1. Ouvre [Raspberry Pi Imager](https://www.raspberrypi.com/software/), puis choisis **Utiliser une image personnalisée** et le fichier `.img.xz` sans le décompresser.
2. Écris sur une microSD vide de test, sans personnalisation. **La carte choisie sera effacée.**
3. Branche un moniteur HDMI privé puis démarre le Pi. Rejoins le réseau et saisis la clé affichés à l’écran. Ouvre **https://10.42.0.1:8762/**. Vérifie l’empreinte du certificat local sur le moniteur avant de saisir le code Admin.

**[Ajouter des lecteurs en Wi-Fi et régler les mots de passe](https://github.com/wirdman03/SYNKO/wiki/WiFi)**

[Installation détaillée](https://github.com/wirdman03/SYNKO/wiki/Installation) · [Notes de version](https://github.com/wirdman03/SYNKO/releases/tag/v2.3.0-beta.3.1) · [Empreinte SHA-256](https://github.com/wirdman03/SYNKO/releases/download/v2.3.0-beta.3.1/SYNKO-2.3-beta3-r1-arm64.img.xz.sha256)

## Que veux-tu faire ?

- [Préparer une carte et connecter un téléphone](https://github.com/wirdman03/SYNKO/wiki/Installation)
- [Choisir une vidéo pour HDMI 1, importer une photo ou régler le son](https://github.com/wirdman03/SYNKO/wiki/Medias)
- [Lier des sorties et vérifier la boucle](https://github.com/wirdman03/SYNKO/wiki/Synchronisation)
- [Retrouver la connexion ou arrêter le test](https://github.com/wirdman03/SYNKO/wiki/Depannage)

## De 1 à 15 Raspberry

Téléphone → Wi-Fi du principal → lecteurs Wi-Fi ou Ethernet → écrans HDMI.

Ouvre [Ajouter des Pi et synchroniser les sorties](https://github.com/wirdman03/SYNKO/wiki/Synchronisation). La version ordinateur garde trois Raspberry virtuels. L’image SD contient le protocole de commande et le son HDMI. Essais sur matériel encore nécessaires.

[Sources et lancement de la simulation sur ordinateur](https://github.com/wirdman03/SYNKO#lancer-la-régie-virtuelle)
