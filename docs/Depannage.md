# Dépannage sur banc

| Symptôme | Vérification |
| --- | --- |
| Wi-Fi invisible | Consulte le moniteur privé et attends la fin de l’installation. Vérifie que le Pi dispose du Wi-Fi intégré. |
| Téléphone connecté, page inaccessible | Reste connecté sans Internet. Rouvre https://10.42.0.1:8762/ après un redémarrage. |
| Ajout par Ethernet impossible | Vérifie le câble, le voyant du switch, la casse du code et l’absence d’un autre principal. Deux codes commençant par la même adresse indiquent un conflit. Prépare une carte vierge séparément pour un des deux Pi. |
| Copie bloquée | Vérifie la place disponible sur la carte du lecteur et la liaison Wi-Fi ou Ethernet. La copie réserve une marge de 512 Mo. |
| Aperçu visible, écran noir | Vérifie la bonne entrée du moniteur et le câble. Branche-le avant activation. Le statut du lecteur ne prouve pas la réception HDMI. |
| Pas de son | Vérifie la présence de la piste, le HDMI choisi, le volume du moniteur, le niveau général et la règle d’une seule piste par groupe. Vérifie le message de la sortie. |
| Décalage | Essaie le même MP4 H.264 court en 720p, attends la fin des conversions et compare les compteurs sur les moniteurs. |

## Wi-Fi de secours

Quand un lecteur ne parvient plus à rejoindre son principal, il tente de recréer son propre réseau de configuration pendant trois minutes avant un nouvel essai. Utilise son nom et sa clé locaux. Sur le principal, copie d’abord **Invitation** pour le lecteur concerné. Sur le réseau de secours, ouvre https://10.42.0.1:8762/ puis **Rejoindre un réseau** et colle cette invitation. **Quitter le réseau principal** redonne au lecteur un rôle indépendant. Si l’écran montre le réseau de secours, les identifiants sont ceux du lecteur, pas ceux du principal.

La radio peut saturer avant le plafond logiciel. Déconnecte les appareils inutiles et réduis le groupe. Si la régie ne répond plus, débranche un lecteur du réseau de test après arrêt propre pour libérer une place. Pour davantage de lecteurs, utilise le mode mixte.

## Mot de passe oublié

Si la clé Wi-Fi est perdue mais qu’une session reste ouverte, affiche le QR Wi-Fi en privé. Pour une récupération physique complète, éteins proprement le Pi et insère sa carte sur ton ordinateur. Crée un fichier vide nommé exactement **SYNKO-RESET.txt** à la racine de la partition de démarrage visible. Éjecte la carte et remets-la dans le Pi hors tension. Au prochain démarrage, utilise un moniteur privé.

Cette action renouvelle les accès Wi-Fi et Admin, le code et l’adresse Ethernet et invalide la configuration des lecteurs de cet appareil. Elle conserve les fichiers médias. Le marqueur prend un nom terminé par .used après traitement. Réassocie les lecteurs concernés. Ne laisse pas la carte sans surveillance.

## Coupure et retour arrière

En cas de perte de liaison, la régie désarme les sorties. Un lecteur isolé doit s’arrêter après environ 1,8 seconde sans commande. Vérifie les câbles puis réactive manuellement. Si le principal redémarre, attends les reconnexions puis refais les affectations et les groupes. Les fichiers sont conservés. Les codes s’affichent au démarrage sur un moniteur privé.

L’arrêt HDMI ne met pas le système hors tension. La bêta n’a pas de bouton d’extinction système. Ne retire jamais une carte en cours d’écriture. Pour revenir en arrière, une fois le Pi éteint et hors tension, remets sa carte précédente ou prépare une autre carte avec la [bêta 2](https://github.com/wirdman03/SYNKO/releases/tag/v2.2.0-beta.2).
