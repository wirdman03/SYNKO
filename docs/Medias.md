# Une vidéo par sortie

1. Repère le panneau **Raspberry 01**, puis la carte **HDMI 1**.
2. Sur cette carte, touche **Importer** pour choisir un fichier du téléphone ou de l’ordinateur. Sur Mac, tu peux aussi déposer le fichier sur l’aperçu. Pour réutiliser un média existant, touche **Changer**.
3. Attends la fin de la préparation puis lance la lecture. Répète sur HDMI 2 pour une autre vidéo. Laisse les deux cartes en mode **Indépendant** si tu veux des commandes séparées.

Le bouton **Importer** en haut de page ajoute un fichier à la médiathèque. Pour viser directement un écran, utilise celui de sa carte.

## Formats et réglages

Pour le premier essai, privilégie un MP4 H.264 720p court. FFmpeg analyse les vidéos, y compris HEVC, MOV, AVI, MKV et WebM selon le codec. Un aperçu réussi ne garantit pas la fluidité du fichier original sur le Pi. Limites du serveur de la bêta : 2 Go par fichier, 50 Mo par photo et 10 Go de médias cumulés. Prévoir en plus de l’espace pour les aperçus. Photos JPEG, PNG ou WebP.

Dans la roue dentée, ouvre **Image** pour ajuster la rotation et le cadrage. Pour une image verticale ou 4/3, commence par conserver le cadre entier. Le remplissage peut couper les bords. Les réglages de cadrage concernent l’aperçu web. Le lecteur HDMI lit l’original.

Pour un diaporama, choisis **Créer un diaporama**, sélectionne les photos dans l’ordre, indique les secondes par photo puis choisis les écrans.

## Son HDMI

1. Arrête les sorties pour changer les médias. Choisis un clip avec piste audio et attends la préparation de la piste.
2. Sur sa carte, touche la roue dentée puis **Son**. Choisis HDMI 1 ou HDMI 2 sur ce Pi et règle le volume bas pour commencer.
3. Touche **Activer le son**, puis **Appliquer**. Vérifie le niveau général dans **Son et préécoute**.
4. Active les sorties HDMI et lance la lecture. Vérifie sur le moniteur destinataire que tu entends la bonne piste. Le statut logiciel indique l’ouverture de la sortie ALSA.

Les sorties démarrent en sourdine. Une nouvelle affectation coupe la piste si le média change. Le dernier réglage actif prend la sortie audio choisie sur le Pi. Une seule piste par groupe est active par défaut. Décoche **Une seule piste par groupe** avant d’activer plusieurs pistes sur des sorties distinctes. La commutation peut relancer le lecteur vidéo. Fais ce réglage avant le départ.

**Écouter ici** active uniquement la préécoute dans le navigateur. Le Pi lit le son du fichier original. Branche les moniteurs avant l’activation. Le réglage d’image concerne l’aperçu. Sur la version Mac, tout le routage HDMI reste simulé.
