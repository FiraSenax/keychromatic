# Français · KeyTatou Studio

> Avec $keytatou, crée le verso d’une clé pour « Éloïse », sans numéro. Je voudrais deux crocs au-dessus du trou de l’anneau et un lettrage blanc sur du velours rouge. Envoie-moi le projet du studio.

**[Ouvrir le studio en français](https://firasenax.github.io/keytatou/?lang=fr)**

## Choisir l’outil de création

Demande à Claude d’utiliser KeyTatou. Commence par `/keytatou` dans Claude Code ou `$keytatou` dans Codex. Vérifie si la conversation permet de générer des fichiers image. Pour une référence, utilise un outil de retouche. Sans générateur, propose un motif du catalogue et une consigne séparée pour GPT Image, un modèle Gemini capable de créer des images ou un outil équivalent. Dans le Studio, choisis **Créer avec l’IA → Modèle d’image**. Laisse la personne choisir le service. Garde les noms des réglages hors de la consigne du fond. Relis le texte libre avant tout partage. Précise comment l’image a été créée. [Outils et transfert](image-tools.md).

## De la demande au motif

Reprends les noms, la face, le modèle et le procédé demandés. Par défaut, prépare le verso d’une YubiKey 5C NFC en impression UV avec le profil scan-v2. Numérote uniquement sur demande. Conserve « Éloïse #2 » tel quel. Pour une série, reprends la séquence convenue pour chaque nom. Dans le studio, laisse le nom vide pour obtenir un motif sans texte.

Cherche un motif avec `node scripts/studio-project.mjs --list --lang fr --search croc`. Ajoute `--mode laser` pour la gravure. Reporte la valeur `id` dans `styleId`. Si la personne hésite sur le style, présente jusqu’à trois aperçus avec les découpes. Pour une illustration originale, utilise l’outil de création d’images de la conversation s’il est disponible. À défaut, propose un motif du catalogue ou une description prête à utiliser. Précise la méthode employée. Réserve ComfyUI aux demandes de traitement local. Transmets les références uniquement à un service autorisé.

Compose un fond bord à bord au format 32 sur 17, sans nom, appareil, trou ni repères. Sur le profil scan-v2, la zone à évider pour l’anneau mesure 6 mm de diamètre. Son centre se situe à gauche, à 4,0 mm du bord gauche et à 8,5 mm du haut. Place les crocs, les yeux et les cœurs des fleurs au-dessus ou en dessous. Dégage la zone de texte à droite. Au recto, préserve le contact ou le capteur et, sur le modèle Bio, les deux voyants. Vérifie le profil choisi. Si un détail est coupé, déplace le motif en gardant le masque fixe. Évite les symboles religieux. Pour la gravure, dessine des formes noires nettes sur fond blanc. Écarte la couleur, la sous-couche blanche et le vernis.

## Lettrage et remise du projet

Pour une série, utilise l’alphabet au pinceau ou une police locale qui couvre tous les caractères. Pour un lettrage sur mesure, crée un PNG transparent séparé. Vérifie chaque lettre, accent et chiffre sur un fond sombre. Associe le lettrage à un seul libellé identique. Modifier le nom supprime cette association. Si le texte fait déjà partie de l’image, vérifie l’ensemble et utilise `--text-in-art` avec le moteur de rendu.

Enregistre le dernier bloc JSON de la demande du studio dans `settings.json`, dans un dossier privé `JOB`. Pour un nouveau projet, commence par exemple avec `{"names":["Éloïse"],"styleId":"atelier-biss"}`. Depuis le dossier du skill, exécute la commande suivante.

```sh
node scripts/studio-project.mjs --lang fr --config "$JOB/settings.json" --out "$JOB/Brouillon.json"
```

Ajoute `--art "$JOB/image.png"` pour ton illustration et `--lettering "$JOB/nom.png" --lettering-text "Éloïse"` pour le lettrage. Charge le JSON avec **Ouvrir**. Vérifie l’aperçu avec les découpes et joins-le au projet. Si tu ne peux pas exécuter de fichiers, fournis les images disponibles comme brouillons à vérifier, à importer avec **Votre image** et **Importer un lettrage**.

Utilise le **Gabarit** à taille réelle (32 × 17 mm). Vérifie le contour et le trou de l’anneau sur la clé physique, ainsi que toutes les zones fonctionnelles au recto. Le projet reste un brouillon jusqu’à cette vérification. Consulte les [outils](skill-tools.md) pour les commandes, les couches et la validation. Évite de prescrire des réglages de machine.

## Calques et autocollants

Choisissez **Disposer** pour placer le motif, le lettrage et le symbole séparément. Faites glisser un calque ou utilisez la poignée pour le faire pivoter et le redimensionner. Les champs acceptent les mm, les pourcentages et les degrés. La **Galerie de symboles** contient 43 dessins. Au changement de procédé, une gravure encore intacte suit le motif UV. Le studio conserve les choix manuels pour chaque procédé pendant la session.

En mode UV, **Autocollant** fournit le visuel et les tracés de découpe du profil sélectionné. Le SVG contient les calques Print et Cut. Masquez Cut à l’impression. Dans le ZIP, imprimez le PNG et utilisez cut.svg pour la découpe. Le format est de 32 × 17 mm sans fond perdu. Testez un échantillon. **Comparer la photo** affiche votre photo à côté de la maquette et l’efface à la fermeture. Une photo ne valide pas l’ajustement.

Conservez `placement` et `mark` de la demande. Utilisez `--mark` pour importer un symbole personnel. Avec Chrome ou Playwright Chromium et playwright-core, la commande suivante crée un aperçu du premier nom du projet JSON. Sans navigateur, ouvrez le JSON dans le studio ou livrez le projet pour contrôle visuel.

```sh
node scripts/studio-preview.mjs --lang fr --project "$JOB/Brouillon.json" --out "$JOB/preview.png"
```
