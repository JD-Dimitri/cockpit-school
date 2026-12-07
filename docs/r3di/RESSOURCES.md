# Registre des ressources R3DI

Chaque ressource est vérifiée individuellement avant intégration. Aucune ressource payante n'est utilisée.

| Nom | Source | Auteur | Licence | Redistribution | Format | Taille | Version | Utilisation |
|---|---|---|---|---|---|---|---|---|
| Universal Animation Library (mannequin homme et animations) | quaternius.com, copie publique github.com/tilakpatell/tilakverse-assets (`quaternius/universal-animation-library/`) | Quaternius | CC0 1.0 (`License.txt` du pack) | libre, sans attribution obligatoire | glTF binaire | 1 004 512 o (`frontend/assets/r3di/humain_m.glb`, réduit : 14 animations, maillage quantifié) | UAL 1 | personnages homme ; animations marche, attente, assis, discussion, interaction |
| Universal Animation Library 2 (animations) | idem (`quaternius/universal-animation-library-2/`) | Quaternius | CC0 1.0 | libre | glTF binaire | 835 772 o (`anim_2.glb`, 5 animations, sans maillage) | UAL 2 | marche en portant, téléphone, bras croisés, « oui », ouverture de coffre |
| Mannequin femme (UAL 2) | idem (`Female Mannequin/`) | Quaternius | CC0 1.0 | libre | glTF binaire | 927 444 o (`humain_f.glb`, quantifié) | UAL 2 | personnages femme |
| GLTFLoader, SkeletonUtils | three.js r128 (`examples/js/`) | auteurs de three.js | MIT | libre avec la licence MIT | JavaScript | ≈ 110 Ko | r128 | lecture des modèles, clonage des squelettes |

Empreintes SHA-256 des fichiers intégrés :

```
a056fc837bf02e206f07fcf7082d1d99390f3aac4e514bc856072f8e85a2e1d8  humain_m.glb
4ace22157e254f7abae9ce55ba2f47718d4c843f8cbbd8ab725d905d9cb43744  humain_f.glb
5e2690df26551bc018d1090b1ceb5fe81bbe5a04178545ae1da1bcc849c7b0b5  anim_2.glb
```

Réduction reproductible : `tools/r3di_pack.mjs`.
