# Une vidéo par sortie

1. Repère le panneau **Raspberry 01**, puis la carte **HDMI 1**.
2. Sur cette carte, touche **Importer** pour choisir un fichier du téléphone ou de l’ordinateur. Sur Mac, tu peux aussi déposer le fichier sur l’aperçu. Pour réutiliser un média existant, touche **Changer**.
3. Attends la fin de la préparation puis lance la lecture. Répète sur HDMI 2 pour une autre vidéo. Laisse les deux cartes en mode **Indépendant** si tu veux des commandes séparées.

Le bouton **Importer** en haut de page ajoute un fichier à la médiathèque. Pour viser directement un écran, utilise celui de sa carte.

## Formats et réglages

Pour le premier essai, privilégie un MP4 H.264 720p court. FFmpeg analyse les vidéos, y compris HEVC, MOV, AVI, MKV et WebM selon le codec. Un aperçu réussi ne garantit pas la fluidité du fichier original sur le Pi. Limites du serveur de la bêta : 2 Go par fichier, 50 Mo par photo et 10 Go de médias cumulés. Prévoir en plus de l’espace pour les aperçus. Photos JPEG, PNG ou WebP.

Dans la roue dentée, ouvre **Image** pour ajuster la rotation et le cadrage. Pour une image verticale ou 4/3, commence par conserver le cadre entier. Le remplissage peut couper les bords. Les réglages de cadrage concernent l’aperçu web. Le test HDMI lit l’original.

Pour un diaporama, choisis **Créer un diaporama**, sélectionne les photos dans l’ordre, indique les secondes par photo puis choisis les écrans.

## Son

Dans **Son**, active la piste de la sortie, puis la préécoute sur ton navigateur dans **Son et préécoute**. Commence à faible volume. Garde **Une seule piste par groupe** pour éviter le doublage. La bêta ne diffuse aucun son via HDMI.
