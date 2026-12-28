![SYNKO](app/web/SYNKO.png)

# SYNKO · Orangerie · Prototype à 11 sorties

Cinq Raspberry Pi à deux sorties HDMI et un sixième à une sortie. Boucle d’attente, départ commun sur commande et retour automatique. Le principal peut créer sa borne ou rejoindre un routeur Wi-Fi dédié hors Internet.

**Simulation sur Mac** · Installe Node.js 22 et FFmpeg, puis lance ces commandes depuis la racine du projet.

```sh
npm ci
npm run build
bash "Simulation Orangerie.command"
```

[Guide et plan de banc](ORANGERIE-2027.md) · [Mesures des 10 déclenchements](validation/bascule-11.json)

Sur onze aperçus dans Chrome, délai médian de 85,8 ms et aucun noir observé aux transitions. La synchronisation Wi-Fi, le son et la continuité HDMI restent à vérifier sur matériel.

**Cette branche ne fournit pas d’image SD.** [La version principale et son image 2.3](https://github.com/wirdman03/SYNKO) restent disponibles séparément.
