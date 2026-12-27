# Synchroniser de 1 à 15 Raspberry Pi

**Téléphone ou Mac → Wi-Fi du Pi principal → switch Ethernet isolé → fichiers locaux sur chaque Pi → sorties HDMI.**

## Ajouter les lecteurs

1. Prépare une carte par appareil et branche les écrans avant le démarrage. Relie les Pi par câble à un switch dédié. Pour 15 Pi, un switch 16 ports convient. Aucun modem ou serveur DHCP externe requis.
2. Choisis le Pi principal en rejoignant son Wi-Fi avec ton téléphone. Ouvre http://10.42.0.1:8760/. Reste sur ce Wi-Fi pendant toute la configuration.
3. Touche **Gérer les Raspberry**. Recopie le code de liaison du deuxième Pi, y compris le point, l’espace et les majuscules. Touche **Ajouter un Raspberry**. Répète pour chaque lecteur. La clé Wi-Fi et le code Ethernet sont différents.
4. Le principal est le numéro 01. Les suivants sont numérotés dans l’ordre d’ajout. Le bouton de retrait enlève le dernier lecteur. Arrête les sorties avant de modifier cette liste.
5. Touche **Changer** ou **Importer** sur chaque carte. Seuls les originaux nécessaires sont transférés. Ils restent en cache sur chaque carte SD. Prévois la place nécessaire et traite les cartes comme des supports contenant des fichiers privés.

Les 15 appareils incluent le principal. Un Pi 3 B/B+ a une sortie. Un Pi 4 B ou 5 en a deux. Avec 15 modèles doubles, la limite logicielle est de 30 sorties. Chaque Pi garde son propre point d’accès Wi-Fi. Le trafic de synchronisation passe par Ethernet.

## Départ et boucle

1. Pour un premier essai, affecte le même clip court avec compteur d’images à trois sorties. Attends **Prêt** sur chaque Pi.
2. Touche **Tout suspendre**. Règle le son à faible niveau, puis **Activer les sorties HDMI**. Attends que les lecteurs aient chargé les fichiers.
3. Coche les boutons HDMI des trois cartes. Touche **Synchroniser** puis lance la lecture. La lettre de groupe identifie les commandes partagées. **Dissocier** rend sa liberté à une sortie.
4. Pour rejoindre un groupe pendant la lecture, sélectionne d’abord la sortie en cours puis les autres. La première sortie déjà en lecture dans la sélection fournit le temps de référence.
5. Pour changer les fichiers, arrête les sorties HDMI, affecte les nouveaux médias, puis réactive après la copie. **Tout suspendre** laisse l’image visible. **Arrêter toutes les sorties HDMI** ferme les lecteurs.

## Principe du calage

Chaque Pi reçoit une adresse locale 169.254.x.y au premier démarrage. La régie contacte les lecteurs en TLS avec une clé prépartagée sur TCP 8761. La copie est contrôlée par SHA-256. Les horloges monotones sont comparées environ toutes les 120 ms et le meilleur aller-retour récent sert à estimer le décalage. Les départs sont programmés 500 ms à l’avance.

mpv lit en boucle sur chaque appareil. Le correcteur tient compte du passage par zéro. Il module la vitesse jusqu’à 2,5 % au-delà de 18 ms d’écart et repositionne au-delà de 150 ms. Ce sont des paramètres logiciels, pas des résultats de précision. Des clips de durées différentes ne rebouclent pas ensemble. La régie ne synchronise pas les oscillateurs des écrans.

## Résultats logiciels et validation à faire

Quatre tests Node ont passé sur Mac et dans le système ARM64 extrait. Ils couvrent 15 instances locales dont 14 récepteurs TLS, 30 affectations, les copies, les décalages d’horloge, le rejet du seizième Pi, la coupure et le non-redémarrage. Les écrans et les cartes son étaient simulés. Chrome et WebKit ont affiché une configuration mixte de 29 sorties avec des données de test.

mpv a décodé le clip de contrôle et accepté les commandes de lecture et de volume. Le périphérique fictif ALSA null a signalé une désynchronisation. Avec le pilote null cadencé par mpv, l’horloge interne est restée calée sur un passage en boucle. Aucun résultat ne valide le son HDMI réel.

Sur banc, filme les moniteurs simultanément avec un compteur visible. Compare les images au départ, à la jonction, sur cinq boucles puis après une lecture prolongée. Vérifie les impulsions sonores une sortie à la fois. Contrôle que le débranchement Ethernet sur le banc arrête les sorties et que la reconnexion seule ne lance rien. Commence à deux Pi avant de monter à quinze.
