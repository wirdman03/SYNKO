# Dépannage sur banc

| Symptôme | Vérification |
| --- | --- |
| Wi-Fi invisible | Consulte le moniteur privé et attends la fin de l’installation. Vérifie que le Pi dispose du Wi-Fi intégré. |
| Téléphone connecté, page inaccessible | Reste connecté sans Internet. Rouvre http://10.42.0.1:8760/ après un redémarrage. |
| Ajout impossible | Vérifie le câble, le voyant du switch, la casse du code et l’absence d’un autre principal. Deux codes commençant par la même adresse indiquent un conflit. Prépare une carte vierge séparément pour un des deux Pi. |
| Copie bloquée | Vérifie la place disponible sur la carte du lecteur et le câble Ethernet. La copie réserve une marge de 512 Mo. |
| Aperçu visible, écran noir | Vérifie la bonne entrée du moniteur et le câble. Branche-le avant activation. Le statut du lecteur ne prouve pas la réception HDMI. |
| Pas de son | Vérifie la présence de la piste, le HDMI choisi, le volume du moniteur, le niveau général et la règle d’une seule piste par groupe. Vérifie le message de la sortie. |
| Décalage | Essaie le même MP4 H.264 court en 720p, attends la fin des conversions et compare les compteurs sur les moniteurs. |

## Coupure et retour arrière

En cas de perte de liaison, la régie désarme les sorties. Un lecteur isolé doit s’arrêter après environ 1,8 seconde sans commande. Vérifie les câbles puis réactive manuellement. Si le principal redémarre, ajoute de nouveau les Pi et refais les affectations. Les fichiers sont conservés. Les codes s’affichent au démarrage sur un moniteur privé.

L’arrêt HDMI ne met pas le système hors tension. La bêta n’a pas de bouton d’extinction système. Ne retire jamais une carte en cours d’écriture. Pour revenir en arrière, une fois le Pi éteint et hors tension, remets sa carte précédente ou prépare une autre carte avec la [bêta 1](https://github.com/wirdman03/SYNKO/releases/tag/v2.1.0-beta.1).
