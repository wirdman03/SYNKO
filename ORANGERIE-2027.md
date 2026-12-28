# SYNKO · Orangerie · 11 sorties

Branche expérimentale du 28 décembre 2026 issue du commit 4209762 de SYNKO 2.3 bêta 3 révision 1. Travail de banc. Essais en simulation. Aucune image SD pour cette branche. Les liens GitHub du README historique désignent encore la V2.3, qui ne contient pas cette adaptation.

## Essai sur le Mac

Depuis la racine du projet, avec Node.js 22 et FFmpeg installés, exécute `npm ci` puis `npm run build`.

1. Double-clique sur **Simulation Orangerie.command**. Le navigateur ouvre une page privée sur 127.0.0.1, port 18727. Laisse le Terminal ouvert. La simulation utilise son propre dossier data-simulation, six instances logicielles dans un serveur Node et cinq connexions TLS locales. Aucun accès au réseau des Pi.
2. Ouvre **Choisir les vidéos des 11 sorties**. Les six mires fournies servent d’exemple. Pour tes propres vidéos, utilise **Importer**, puis ferme le dialogue de diffusion pour les sélectionner dans le tableau. Chaque sortie a une boucle d’attente et une séquence. Les séquences doivent avoir la même durée à une image de 24 i/s près. Le temps commun utilise la plus courte. La sélection est mémorisée sur ce poste.
3. Choisis **Préparer les 11 sorties**. Vérifie les six états, puis **Lancer l’attente**. L’application prépare les sources, contrôle les empreintes SHA-256 et décode la première image des fichiers concernés. Chaque lecteur reçoit ses originaux avant l’armement.
4. En **Boucle d’attente**, appuie sur **Déclencher la séquence**. Un seul départ est accepté. Attends **Aperçus prêts · 11/11** en simulation. Les 1,8 s de mise en route concernent uniquement l’armement. Une fois prêt, le principal programme le départ commun 55 ms après réception de la commande. La fin commune est calculée à l’avance. L’attente repart au début. Les autres appuis sont ignorés pendant le départ, la lecture et les 600 ms suivant la fin.
5. Essaie **Simuler la perte du Pi 06**, puis **Reconnecter le Pi 06**. Si le groupe est incomplet, le départ est bloqué. Une perte en cours de lecture provoque le désarmement. La reconnexion seule ne redémarre rien. **Arrêter** désarme. **Modifier les affectations** libère les sorties. Ctrl+C dans le Terminal ferme la simulation.

Node et FFmpeg avec ffprobe et libx264 sont nécessaires. Compile les fichiers web avec `npm ci` puis `npm run build`. Les sorties physiques sont désarmées au démarrage. La simulation ne pilote aucun HDMI. Le lanceur générique Lancer.command reste celui de la simulation historique.

## Configuration de banc à valider avant tout déploiement

**Trajet** — téléphone ou Mac → point d’accès du routeur dédié → Pi 01 principal → cinq lecteurs sur le même réseau → fichiers locaux → HDMI. Internet et DNS ne sont pas requis. Sur le principal, les deux premières vidéos sont lues directement. Les commandes sont transportées par TLS avec une clé propre à chaque lecteur. Les originaux restent sur les cartes.

| Pi | Exemple d’adresse | Sorties |
| --- | --- | --- |
| 01 principal | 192.168.71.20 | 01, 02 |
| 02 | 192.168.71.21 | 03, 04 |
| 03 | 192.168.71.22 | 05, 06 |
| 04 | 192.168.71.23 | 07, 08 |
| 05 | 192.168.71.24 | 09, 10 |
| 06 | 192.168.71.25 | 11 centrale sur HDMI 1. HDMI 2 hors conduite |

Ces adresses sont fictives. Le mode routeur utilise **six adresses fixes consécutives** dans un /24 privé RFC 1918, première adresse entre 1 et 249. Il faut confirmer la plage disponible hors pool DHCP, hors passerelle et sans autre appareil. Le réseau 10.42.0.0/24 reste réservé au secours. Le profil demande un contrôle des conflits IPv4. Il n’y a ni balayage du réseau, ni attribution DHCP pour les Pi, ni découverte multicast. La découverte se fait par adresse prévue et confirmation du lecteur appairé. Le client de régie doit être dans le même /24. Le routeur doit autoriser la communication entre stations. Prévoir un SSID WPA2 Personnel, sans portail captif. Clé ASCII de 8 à 63 caractères. Ni point-virgule, ni barre oblique inverse, ni espaces en bordure du nom ou de la clé.

- Commencer avec six cartes de banc distinctes portant cette copie, sans lecteur associé. Garder les cartes d’origine hors du banc. L’interface réseau est disponible dans le mode Pi uniquement.
- Sur le premier Pi, depuis sa borne privée, ouvrir **Wi-Fi et accès → Routeur Wi-Fi dédié**. Renseigner le SSID, la clé, la première adresse et le mot de passe Admin. Le profil station n’active aucun serveur DHCP. Le téléphone rejoint ensuite le routeur. Ouvrir par exemple https://192.168.71.20:8762/ et comparer l’empreinte du certificat à celle du moniteur privé. Le changement d’interface ferme les sessions. L’ancien port 8760 redirige vers HTTPS. Host, origine des POST et réseau client sont contrôlés.
- Depuis le principal, créer une invitation Wi-Fi distincte par lecteur, dans l’ordre. Sur le Wi-Fi initial de chacun, ouvrir **Rejoindre un réseau** puis coller son invitation. Les invitations contiennent les accès au routeur et un secret de liaison. Ne jamais les publier. Les lecteurs acceptent la synchronisation sur leur adresse prévue depuis le principal désigné, port TCP 8761, avec authentification TLS. Le routeur ne reçoit aucune commande de configuration de SYNKO.
- Appairages et cache restent sur la carte après redémarrage. Revérifier les lignes après tout changement d’ordre. En cas d’échec d’association radio, la borne locale revient temporairement avant nouvel essai. Si l’association réussit mais que le routeur isole ses clients, la régie peut rester inaccessible. Vérifier le réseau sur banc. La récupération physique V2.3 reste possible sur carte de test. Elle réinitialise les accès et l’appairage.
- Pour changer de mode, arrêter et libérer la conduite. Retirer les lecteurs associés avant de revenir à la borne. Chaque lecteur doit ensuite être reconfiguré. Pour revenir à la version précédente, arrêter proprement, mettre hors tension et remettre les cartes d’origine. Ne pas manipuler une carte en écriture.

## Entrée et sûreté de lecture

Le bouton à l’écran sert de test. Pour un futur adaptateur, la variable d’environnement **SYNKO_INPUT=local** active une socket UNIX réservée au compte du service, **/run/synko/go.sock** sur le principal ou **go.sock** dans le dossier de simulation. Une connexion par pression, message ASCII GO suivi d’un saut de ligne. Réponses OK, IGNORÉ ou BLOQUÉ. Désactivée par défaut. Aucun GPIO ni tension choisis. L’adaptateur devra attendre le relâchement et filtrer les rebonds.

Le principal envoie immédiatement une proposition aux cinq lecteurs. Sans leurs cinq confirmations avant les 15 dernières millisecondes, il annule et désarme. Sinon il transmet le départ confirmé. Une perte du dernier message peut encore provoquer un départ partiel. Une rupture peut couper les sorties. Aucune garantie de transition continue en cas de panne. Une nouvelle activation manuelle est nécessaire. Utiliser la même version sur les six Pi.

## Mesures du 28 décembre 2026

**10 appuis, 11 aperçus, 0 noir détecté dans les deux sens.** Le changement visible après appui prend de 80,8 à 95,9 ms, médiane 85,8 ms. Pour chaque appui les onze images passent ensemble à la séquence puis reviennent ensemble à l’attente, au même rafraîchissement observé. La séquence de 1,5 s revient à l’attente entre 1 579,6 et 1 596,9 ms après l’appui.

- [Mesures brutes](validation/bascule-11.json) et [essai reproductible](validation/mesure.cjs). Depuis cette copie avec Playwright accessible à Node, Chrome et FFmpeg, lancer `node validation/mesure.cjs`. Le test utilise un dossier temporaire indépendant, 22 mires animées distinctes, attente rouge et séquence verte, 24 images/s. Il chronomètre depuis la pression du pointeur sur le bouton jusqu’à la détection de la couleur dans les canevas 512 × 288. À chaque rafraîchissement du navigateur pendant 1,9 s, il contrôle la visibilité et échantillonne chaque aperçu en 16 × 9. Noir si les trois moyennes RVB sont inférieures à 20/255. Sur 12 573 observations, aucun aperçu manquant, noir ou de phase différente. Intervalle maximal entre mesures de 35,6 ms. Une coupure plus brève entre deux observations peut échapper au test. Un même navigateur dessine les onze aperçus.
- [Essai séparé du moteur](validation/tests-bascule.txt). Six instances dans un processus, cinq liaisons TLS locales, décalages d’horloge simulés. Sur un appui avec séquences de 2 s, les onze changements de source logique sont observés de 55,95 à 55,99 ms et les retours de 2 057,80 à 2 057,82 ms après la commande interne. Ces délais ne s’additionnent pas à ceux du navigateur.
- La simulation garde les deux débuts décodés et conserve la dernière image tant que le groupe suivant est incomplet. Sur Pi, le prototype utilise [mpv intégré](https://manpages.debian.org/trixie/mpv/mpv.1.en.html), [XComposite](https://manpages.debian.org/trixie/libxcomposite-dev/XCompositeRedirectWindow.3.en.html) et [XRaiseWindow](https://xorg.freedesktop.org/archive/current/doc/libX11/libX11/libX11.html). Deux plans par sortie, quatre lecteurs par Pi double. Le plan masqué est rembobiné après confirmation du changement par X11. Test de commande avec doublures uniquement. Vérifier Python 3, libXcomposite, X11 EGL, la charge, le son ALSA partagé, le délai de réarmement sur clips courts et la continuité à l’écran. Aucun essai HDMI physique ni mesure Wi-Fi réelle. Les noirs encodés dans les médias restent présents.
- Retour arrière. Ferme le simulateur avec Ctrl+C. Utilise une copie séparée de la [version de référence](https://github.com/wirdman03/SYNKO/tree/4209762d698a20f9e97e5277290a7ba25a280171) pour retrouver la version précédente.

## Résultats et plan de banc

- Voir [les tests Node](validation/tests-bascule.txt) et [la validation des profils](validation/profils-nmcli.txt). Les treize tests incluent une simulation à six instances, 22 mires animées de teintes distinctes, 11 positions de lecture, une horloge différente par lecteur, l’entrée UNIX, l’appui répété, l’absence d’accusé, la rupture et la copie altérée. Les écrans sont simulés. Tests réseau hors ligne avec NetworkManager 1.52.1. Parcours navigateur local sous Chrome avec vue mobile à 390 pixels.
- Étape 1. Confirmer les modèles, les alimentations, les adaptateurs, les résolutions, les codecs et la cadence des écrans. Vérifier un Pi double puis cinq avec deux films réellement différents chacun. Mesurer température, images perdues, son et stabilité prolongée. Vérifier le grand écran sur HDMI 1 du sixième.
- Étape 2. Hors Internet sur le routeur dédié, contrôler les six adresses, les certificats, l’appairage, le débit des copies et le retour après perte du Wi-Fi ou redémarrage du principal. Tester aussi le mode borne sur cartes séparées. Vérifier qu’aucune sortie ne repart seule.
- Étape 3. Filmer simultanément les onze compteurs d’images au départ, aux deux transitions et sur les boucles. Mesurer l’écart maximal entre écrans, le délai bouton-image et les éventuels noirs avec les vrais médias. Vérifier une coupure pendant le compte à rebours et pendant la séquence. Confirmer les seuils acceptables avec la régie avant exploitation.

Sources techniques consultées le 28.12.2026 — [NetworkManager](https://networkmanager.pages.freedesktop.org/NetworkManager/NetworkManager/nm-settings-nmcli.html), [Node TLS](https://nodejs.org/docs/latest-v20.x/api/tls.html), [mpv](https://mpv.io/manual/stable/).
