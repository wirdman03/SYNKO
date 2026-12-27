## SYNKO pour Raspberry Pi 3, 4 et 5 avec Wi-Fi intégré

**Bêta de banc, à valider sur Raspberry physique.** Une seule image ARM64 pour les trois modèles visés. Le mot de passe Wi-Fi est créé sur chaque carte au premier démarrage.

1. Télécharge [SYNKO-2.1-beta1-arm64.img.xz](https://github.com/wirdman03/SYNKO/releases/download/v2.1.0-beta.1/SYNKO-2.1-beta1-arm64.img.xz). Laisse le fichier compressé.
2. Dans [Raspberry Pi Imager](https://www.raspberrypi.com/software/), sélectionne ton modèle, puis **Utiliser une image personnalisée** et ce fichier. Choisis une microSD de test vide (16 Go conseillés ou plus). L’écriture efface la carte sélectionnée. Ignore la personnalisation et laisse Imager vérifier l’écriture.
3. Branche un moniteur de contrôle en HDMI avant d’allumer le Pi. Laisse finir l’installation hors ligne. Le nom SYNKO-xxxxxx et la clé Wi-Fi doivent apparaître sur le moniteur.
4. Rejoins ce Wi-Fi depuis ton téléphone ou ton ordinateur et ouvre **http://10.42.0.1:8760/**. Reste connecté même si ton appareil indique « sans Internet ».

Ne projette pas l’écran de connexion devant un public. La clé donne le contrôle de la régie. Réseau local prévu pour la Suisse. Test HDMI muet désactivé au démarrage. Les groupes entre Pi physiques, le son HDMI et la lecture automatique USB ne sont pas disponibles. Utilise un banc isolé.

[Guide de terrain](https://github.com/wirdman03/SYNKO/wiki) · [Construction](https://github.com/wirdman03/SYNKO/tree/main/pi)


## Avant le premier test

Garde la carte d’origine de côté. Commence avec un moniteur privé sur la sortie principale. Le Pi 3 a une sortie HDMI. Les Pi 4 et 5 ont deux prises micro-HDMI. Le test affecte HDMI 1 au premier écran détecté, même si tu utilises le deuxième connecteur seul. [Guide officiel Raspberry Pi](https://www.raspberrypi.com/documentation/computers/getting-started.html)

Le premier démarrage peut prendre plusieurs minutes. L’installation des paquets se fait sur la carte, sans accès Internet. Ne coupe pas le courant pendant l’installation. L’image utilise le domaine radio suisse CH. Aucun réseau existant n’est requis.

## Simulation sur ordinateur

Après le [lancement local](https://github.com/wirdman03/SYNKO#lancer-la-régie-virtuelle), ouvre **Téléphone** et scanne le QR depuis un appareil sur le même réseau privé. Le lien change à chaque redémarrage du serveur. Sur ordinateur, le schéma Wi-Fi est uniquement simulé.
