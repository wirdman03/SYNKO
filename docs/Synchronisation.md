# Synchroniser de 1 à 15 Raspberry Pi

**Téléphone ou Mac → Wi-Fi du Pi principal → lecteurs Wi-Fi ou Ethernet → fichiers locaux → sorties HDMI.**

## Ajouter les lecteurs

[Procédure pas à pas en Wi-Fi, capacité et accès](https://github.com/wirdman03/SYNKO/wiki/WiFi). Pour ajouter des lecteurs par câble, relie le principal et les Pi concernés au même switch isolé. Sur le principal, utilise **Ajouter par Ethernet** puis le code privé de chaque Pi.

Le principal porte le numéro 01. Les suivants sont numérotés dans l’ordre d’ajout. Le plafond logiciel est de 15 Pi en incluant le principal, avec 6 lecteurs sans fil par défaut ou jusqu’à 9 en essai. Les Pi 3 B/B+ ont une sortie, les Pi 4 B et 5 en ont deux. Conserve de la place sur les cartes pour les copies locales. Traite chaque carte comme un support contenant des médias privés.

## Départ et boucle

1. Pour un premier essai, affecte le même clip court avec compteur d’images à trois sorties. Attends **Prêt** sur chaque Pi.
2. Touche **Tout suspendre**. Règle le son à faible niveau, puis **Activer les sorties HDMI**. Attends que les lecteurs aient chargé les fichiers.
3. Coche les boutons HDMI des trois cartes. Touche **Synchroniser** puis lance la lecture. La lettre de groupe identifie les commandes partagées. **Dissocier** rend sa liberté à une sortie.
4. Pour rejoindre un groupe pendant la lecture, sélectionne d’abord la sortie en cours puis les autres. La première sortie déjà en lecture dans la sélection fournit le temps de référence.
5. Pour changer les fichiers, arrête les sorties HDMI, affecte les nouveaux médias, puis réactive après la copie. **Tout suspendre** laisse l’image visible. **Arrêter toutes les sorties HDMI** ferme les lecteurs.

## Principe du calage

Le principal utilise 10.42.0.1, les lecteurs Wi-Fi 10.42.0.201 à 209 et les Pi câblés une adresse locale 169.254.x.y. La régie contacte les lecteurs en TLS avec une clé prépartagée sur TCP 8761. La copie est contrôlée par SHA-256. Les horloges monotones sont comparées environ toutes les 120 ms et le meilleur aller-retour récent sert à estimer le décalage. Les départs sont programmés 500 ms à l’avance.

mpv lit en boucle sur chaque appareil. Le correcteur tient compte du passage par zéro. Il module la vitesse jusqu’à 2,5 % au-delà de 18 ms d’écart et repositionne au-delà de 150 ms. Ce sont des paramètres logiciels, pas des résultats de précision. Des clips de durées différentes ne rebouclent pas ensemble. La régie ne synchronise pas les oscillateurs des écrans.

## Résultats logiciels et validation à faire

Huit tests Node ont passé sur Mac et dans le système ARM64 extrait. Ils couvrent 15 instances locales dont 14 récepteurs TLS, 30 affectations, les copies, les décalages d’horloge, le rejet du seizième Pi, la coupure et le non-redémarrage. Les écrans et les cartes son étaient simulés. La V2.3 ajoute des tests de reprise de configuration, de rotation et d’authentification. Les profils de borne et de lecteur ont été vérifiés hors ligne avec nmcli. Chrome et WebKit ont testé la connexion, l’invitation et le changement de mot de passe avec une copie locale de la régie, des identifiants fictifs et un certificat de test. Le Wi-Fi réel et l’acceptation du certificat sur téléphone restent à vérifier.

mpv a décodé le clip de contrôle et accepté les commandes de lecture et de volume. Le périphérique fictif ALSA null a signalé une désynchronisation. Avec le pilote null cadencé par mpv, l’horloge interne est restée calée sur un passage en boucle. Aucun résultat ne valide le son HDMI réel.

Sur banc, filme les moniteurs simultanément avec un compteur visible. Compare les images au départ, à la jonction, sur cinq boucles puis après une lecture prolongée. Vérifie les impulsions sonores une sortie à la fois. Contrôle que le débranchement Ethernet sur le banc arrête les sorties et que la reconnexion seule ne lance rien. Commence à deux Pi avant de monter à quinze.
