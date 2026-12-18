# Registre des ressources R3DI

Chaque ressource est vérifiée individuellement avant intégration. Aucune ressource payante n'est utilisée.

| Nom | Source | Auteur | Licence | Redistribution | Format | Taille intégrée | Version | Utilisation |
|---|---|---|---|---|---|---|---|---|
| Universal Base Characters (corps homme et femme texturés, visage, yeux, sourcils) | quaternius.com ; copie publique github.com/ItsJuniorDias/nephelia (`assets/models/characters/quaternius_ubc/`) ; licence vérifiée dans github.com/Lunavael-Studios/IONFALL (`licenses/quaternius-universal-base-characters.txt`) | Quaternius | CC0 1.0 (version gratuite du kit) | libre, sans attribution obligatoire | glTF binaire | `ubc_m.glb` 673 652 o, `ubc_f.glb` 731 116 o (textures réduites : couleur 1024, relief 512, rugosité 256) | version gratuite | personnages (passagers, équipage) |
| Cheveux et barbe (Universal Base Characters) | idem (`quaternius_hair/`) | Quaternius | CC0 1.0 | libre | glTF binaire | 6 fichiers `hair_*.glb` (≈ 1 Mo au total) | version gratuite | coiffures : raie, rasé, long, chignons, rasé femme ; barbe |
| Universal Animation Library 1 (animations, sans maillage) | quaternius.com ; copie publique github.com/tilakpatell/tilakverse-assets | Quaternius | CC0 1.0 | libre | glTF binaire | `anim_1.glb` 1 252 476 o (14 animations) | UAL 1 | marche, attente, assis, discussion, interaction |
| Universal Animation Library 2 (animations, sans maillage) | idem | Quaternius | CC0 1.0 | libre | glTF binaire | `anim_2.glb` 835 772 o (5 animations) | UAL 2 | marche en portant, téléphone, bras croisés, « oui », coffre |
| GLTFLoader, SkeletonUtils | three.js r128 (`examples/js/`) | auteurs de three.js | MIT | libre avec la licence MIT | JavaScript | ≈ 110 Ko | r128 | lecture des modèles, clonage des squelettes |

Les mannequins sans visage de l'Universal Animation Library (utilisés du 07/12 05:00 au 07/12 07:30) sont retirés : remplacés par les Universal Base Characters.

Empreintes SHA-256 des fichiers intégrés :

```
40a555e26fe07a9656b70b9f8b9bd3d9d9f9c5cc89ca320ca8a12f424d9ef832  anim_1.glb
5e2690df26551bc018d1090b1ceb5fe81bbe5a04178545ae1da1bcc849c7b0b5  anim_2.glb
bcbd5108d39c30005ab998680476fa92a665a5503a49bceaed4fa8f1649885c0  hair_beard.glb
be6f8b8eb3a4c8bd2d9a686021f16f6bbd3c91d95f5770bd9803a52ecb0c1483  hair_buns.glb
803ffc887b0247cd652677c077dbd0f3e58cba0950f3386f18c5cea246b0f9b4  hair_buzzed.glb
3af3c461bef17a3ae8754506bfbb88c1af4b73bf5a11ef3c4751d902ce77bb36  hair_buzzedfemale.glb
6c3ec46a5933dcc97880c2bbcd619b3c3a815fa719324a9dde5364ae2da2df98  hair_long.glb
0cb50c1d5cb2af2047d0d95d4cfec22dc845b34ad3e5954d307561b5c5729936  hair_simpleparted.glb
c362303121649b42353c71b84ed0f4728c04fd84e1a68c01fea02b5a2cd1d3d0  ubc_f.glb
7e811a4f6899ecca113802c6c0569892e68bca6a011ad302d9844fea3fb2d0ef  ubc_m.glb
```

Réduction reproductible : `tools/r3di_pack.mjs` (animations) ; textures des personnages réduites avec Pillow puis quantification gltf-transform (même principe).


### DEM de la carte (18/12/2026, RC06)
- Terrain Tiles de Mapzen (Registry of Open Data on AWS), données d'altitude mondiales, format Terrarium PNG. Accès documenté : `https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{z}/{x}/{y}.png` ; aucune clé ni abonnement. Décodage et ombrage local (pas de stockage massif). Références : https://registry.opendata.aws/terrain-tiles/ ; https://github.com/tilezen/joerd/blob/master/docs/formats.md ; conditions et crédits complets : https://github.com/tilezen/joerd/blob/master/docs/attribution.md (consultés le 18/12/2026). Les crédits sont accessibles au bas de la carte. Vérification réseau et licences de déploiement à compléter ; aucune modification d'altitude du moteur ou de la logique EGPWS dans cet incrément.
