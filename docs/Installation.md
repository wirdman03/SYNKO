## SYNKO pour Raspberry Pi 3 B/B+, 4 B et 5 avec Wi-Fi et Ethernet intégré

**Bêta de banc, à valider sur Raspberry physique.** Une seule image ARM64 pour les trois modèles visés. Le mot de passe Wi-Fi est créé sur chaque carte au premier démarrage.

1. Télécharge [SYNKO-2.3-beta3-r1-arm64.img.xz](https://github.com/wirdman03/SYNKO/releases/download/v2.3.0-beta.3.1/SYNKO-2.3-beta3-r1-arm64.img.xz). Laisse le fichier compressé.
2. Dans [Raspberry Pi Imager](https://www.raspberrypi.com/software/), sélectionne ton modèle, puis **Utiliser une image personnalisée** et ce fichier. Choisis une microSD de test vide (16 Go conseillés ou plus). L’écriture efface la carte sélectionnée. Ignore la personnalisation et laisse Imager vérifier l’écriture.
3. Branche un moniteur de contrôle en HDMI avant d’allumer le Pi. Laisse finir l’installation hors ligne. Le nom SYNKO-xxxxxx et la clé Wi-Fi doivent apparaître sur le moniteur.
4. Rejoins ce Wi-Fi depuis ton téléphone ou ton ordinateur et ouvre **https://10.42.0.1:8762/**. Reste connecté même si ton appareil indique « sans Internet ».

Compare l’empreinte SHA-256 du certificat auto-signé avec celle du moniteur avant de saisir le code Admin. Garde l’écran de mise en service privé. Une carte neuve par lecteur, sans cloner une carte déjà démarrée. Les identifiants sont générés sur chaque Pi.

[Créer ou rejoindre le réseau et modifier les mots de passe](https://github.com/wirdman03/SYNKO/wiki/WiFi)

[Ajouter des lecteurs et synchroniser](https://github.com/wirdman03/SYNKO/wiki/Synchronisation) · [Choisir la sortie audio](https://github.com/wirdman03/SYNKO/wiki/Medias)

[Guide de terrain](https://github.com/wirdman03/SYNKO/wiki) · [Construction](https://github.com/wirdman03/SYNKO/tree/main/pi)


## Avant le premier test

Garde la carte d’origine de côté. Commence avec un moniteur privé sur la sortie principale. Le Pi 3 a une sortie HDMI. Les Pi 4 et 5 ont deux prises micro-HDMI. Sur Pi 4 et 5, HDMI 1 correspond au port marqué HDMI0 et HDMI 2 au port HDMI1. [Guide officiel Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html)

Le premier démarrage peut prendre plusieurs minutes. L’installation des paquets se fait sur la carte, sans accès Internet. Ne coupe pas le courant pendant l’installation. L’image utilise le domaine radio suisse CH. Aucun réseau existant n’est requis.

## Simulation sur ordinateur

Après le [lancement local](https://github.com/wirdman03/SYNKO#lancer-la-régie-virtuelle), ouvre **Téléphone** et scanne le QR depuis un appareil sur le même réseau privé. Le lien change à chaque redémarrage du serveur. Sur ordinateur, le schéma Wi-Fi est uniquement simulé.
