# Wi-Fi direct et accès privés

Le téléphone communique avec le Pi principal sur le Wi-Fi créé par ce Pi. Le principal copie les fichiers vers les lecteurs. Chaque lecteur lit ses fichiers sur sa propre carte et reçoit les commandes de synchronisation. Ni box, ni Internet, ni switch requis pour ce mode.

## Premier Pi

1. Démarre le Pi sur un moniteur de contrôle privé. Note le réseau SYNKO, sa clé, le mot de passe Admin et l’empreinte du certificat. Les identifiants sont générés sur cette carte. Ne photographie pas les codes pour une publication.
2. Connecte ton téléphone au Wi-Fi affiché et choisis de rester connecté sans Internet.
3. Ouvre **https://10.42.0.1:8762/**. Un certificat local auto-signé est généré sur chaque carte. Compare son empreinte SHA-256 avec les deux lignes du moniteur avant de lui faire confiance. Si ton navigateur ne permet pas cette vérification, utilise un ordinateur qui affiche les détails du certificat. En cas de différence, arrête la connexion.
4. Saisis le mot de passe **Admin**. Le Pi est déjà prêt à servir de principal. Dans **Wi-Fi et accès**, **Créer mon réseau** permet de choisir ton nom et ta clé. Le nom peut contenir 1 à 32 lettres ASCII, chiffres, points, tirets ou tirets bas. Utilise un nom différent sur chaque réseau.
5. Personnalise **Mot de passe administrateur**. Cette action ferme les sessions ouvertes et masque les codes sur la console. Garde tes accès en lieu sûr.

## Ajouter un lecteur sans câble

1. Sur le principal, touche **Gérer les Raspberry → Inviter un Pi en Wi-Fi → Copier l’invitation**. Une place est réservée immédiatement. Le nouveau Pi est hors ligne pendant sa préparation.
2. Démarre le nouveau Pi sur une carte flashée séparément. Rejoins son Wi-Fi initial sur le même téléphone. Ouvre à nouveau https://10.42.0.1:8762/ avec les identifiants et le certificat de **ce nouveau Pi**. Les adresses sont identiques, le réseau choisi détermine le Pi.
3. Dans **Wi-Fi et accès → Rejoindre un réseau**, colle l’invitation complète et valide. Le réseau initial de ce lecteur disparaît quand il passe en mode client.
4. Reconnecte le téléphone au Wi-Fi du principal et ouvre la régie. Vérifie que le lecteur passe à **Prêt**. Si une invitation est perdue, utilise le bouton **Invitation** du lecteur déjà réservé. Une nouvelle invitation ajoute une place supplémentaire.
5. Répète une fois par appareil. Ne réutilise jamais une invitation sur deux Pi. Chaque invitation contient la clé du réseau, une adresse réservée et une clé de liaison privée. Efface-la du presse-papiers après usage. Une réservation inutilisée peut être retirée.

Au prochain démarrage, le lecteur rejoint automatiquement le principal. La liste des lecteurs et les médias sont conservés sur leurs cartes respectives. Les affectations des sorties et les groupes sont à refaire. Les sorties restent désarmées. [Préparer une lecture synchronisée](https://github.com/wirdman03/SYNKO/wiki/Synchronisation).

## Nombre d’appareils

| Réglage | Lecteurs Wi-Fi | Pi principal | Téléphone | Clients radio |
| --- | ---: | ---: | ---: | ---: |
| Par défaut | 6 | 1 | 1 | 7 |
| Maximum configurable | 9 | 1 | 1 | 10 |

Le Pi principal émet le Wi-Fi. Seuls ses clients comptent dans la dernière colonne. Un Mac connecté en même temps que le téléphone ajoute un client radio. Le plafond de SYNKO limite les invitations Wi-Fi, sans réserver physiquement une place pour le téléphone. Évite les connexions inutiles.

Dans **Capacité du Wi-Fi**, monte de 6 à 9 par étapes uniquement après essai. La capacité varie avec le matériel, le firmware et les conditions radio. Des retours sur le firmware standard rapportent 7 à 10 clients. Le projet Raspberry Pi ne donne pas de maximum fiable commun. Cette image conserve le firmware standard. [Discussion Raspberry Pi](https://github.com/raspberrypi/documentation/issues/2520) et [explication technique](https://github.com/raspberrypi/linux/issues/3010#issuecomment-748484728).

Le mode mixte accepte jusqu’à **15 Pi au total**. Par exemple, un principal, six lecteurs Wi-Fi et huit en Ethernet sur un switch isolé. Un Pi utilise une seule liaison de régie. Pour le câble, choisis **Ajouter par Ethernet** sur le principal. Le lecteur garde son profil indépendant. Son code est disponible dans **Mon code Ethernet**.

## Gérer les mots de passe et les lecteurs

Arrête toutes les sorties avant de modifier les accès. Ne change rien pendant une projection ou une copie.

- **Clé Wi-Fi** — ouvre **Créer mon réseau** ou **Nom et clé du Wi-Fi local**. Utilise 12 à 63 caractères parmi les lettres non accentuées, les chiffres et les signes `! @ % + . _ = -`. Saisis le mot de passe administrateur actuel. Les lecteurs Wi-Fi connectés reçoivent la modification via leur liaison TLS. Le téléphone est déconnecté. Rejoins le nouveau réseau. Pour un lecteur absent, récupère l’invitation à jour et utilise son Wi-Fi de secours.
- **Administration** — définis un mot de passe différent, de 12 à 128 caractères. Les autres sessions sont invalidées. Après cinq échecs, attends une minute. Une session dure au maximum douze heures. Sur un appareil partagé, touche **Déconnexion**.
- **QR Wi-Fi** — contient la clé du réseau. Le QR de **Téléphone** contient uniquement l’adresse de la régie sur Pi. La connexion administrateur reste nécessaire.
- **Retirer** — supprime la place et renumérote les Pi suivants. Vérifie tes affectations. Pour empêcher un ancien lecteur de rejoindre le Wi-Fi, retire-le puis change aussi la clé Wi-Fi. Les fichiers copiés restent sur sa carte.

[Retrouver les accès et diagnostiquer une panne](https://github.com/wirdman03/SYNKO/wiki/Depannage)
