# Carnet de cuisine

Un livre de recettes relié à un planning de repas. Il compte les calories de chaque journée, imprime une fiche pour le frigo et fait la liste de courses. C'est une seule page web, sans installation ni compte : tes données restent dans ton navigateur.

**Ouvrir le carnet : https://antoine-marco.github.io/kitchen-help/**

![Planning de la semaine](docs/planning.webp)

<p>
  <img src="docs/recettes.webp" alt="Page des recettes, rangées en rayons" width="49%">
  <img src="docs/recette.webp" alt="Fiche d'une recette avec ses calories" width="49%">
</p>

## Ce qu'il fait

- **150 recettes** françaises, italiennes, asiatiques et du monde, dont une quarantaine sans viande ni poisson. Chacune existe en version équilibrée, proposée par défaut, et en version généreuse. Elle donne ses calories, ses protéines, ses glucides et ses lipides, des étapes courtes ou détaillées, et la cuisson au four ou au air fryer.
- **La recherche** marche par nom ou par ingrédient. Des filtres trient par pays, protéine, féculent, plat chaud ou froid, calories, temps et saison. Tu peux mettre des favoris, noter les recettes et masquer celles que tu n'aimes pas. Les recettes s'affichent en rayons ou en liste, regroupées par protéine, cuisine, légume, féculent ou ordre alphabétique.
- **Le planning** démarre vierge sur la période de ton choix. Tu y glisses les plats du déjeuner et du dîner ; le petit-déjeuner est facultatif. Chaque jour affiche ses calories et ce qu'il te reste.
- **La fiche frigo en PDF** donne le menu de la période, puis ses recettes. Une seconde fiche aide à doser petits-déjeuners et à-côtés. **La liste de courses** est rangée par rayon, avec les légumes frais en saison et surgelés sinon. Chaque article tient sur une ligne ; touche sa quantité pour voir les recettes qui l’utilisent. Après les courses, « Vider la liste » la remet à zéro sans toucher au planning : un plat ajouté ensuite n’y ramène que ce qu’il demande en plus.
- **Les courses du quotidien** s'ajoutent à la même liste : sel, papier toilette, lessive… Tu les choisis parmi 170 articles courants rangés par rayon, ou tu tapes les tiens, que le carnet garde pour la fois suivante. Une précision s'écrit après une virgule (« lait, 6 briques »).
- **Ton objectif** (maintien, sèche douce ou prise de masse) est calculé à partir de ton poids, ta taille, ton âge et ton activité.
- **Les courses à deux** : deux téléphones peuvent partager le même carnet, et une case cochée en magasin apparaît sur l'autre téléphone en une seconde environ.

## Lancer le carnet

Le plus simple est d'ouvrir la version en ligne, publiée par GitHub Pages à chaque mise à jour de la branche `main`. Pour le lancer sur ton ordinateur, il te faut Python 3, déjà présent sur macOS et Linux, ou n'importe quel serveur web statique.

```bash
git clone https://github.com/antoine-marco/kitchen-help.git
cd kitchen-help
python3 -m http.server 8000
```

Ouvre ensuite http://localhost:8000. Un double-clic sur `index.html` ne suffit pas : le navigateur refuse alors de lire les fichiers de recettes. Il faut une connexion internet pour la police de caractères et pour fabriquer les PDF, car la bibliothèque jsPDF est chargée à la demande.

Tes réglages, ton planning, tes favoris et tes notes sont enregistrés dans le navigateur. Ils restent d'une visite à l'autre, et vider les données du site les efface. Pour les retrouver sur un autre téléphone, partage le carnet (voir ci-dessous).

La même page tourne aussi comme artifact sur claude.ai, où la sauvegarde se fait en ligne.

## Faire les courses à deux

1. Sur le téléphone qui a le planning, dans **Réglages**, carte « Faire les courses à deux », touche « Créer le lien de partage », puis « Envoyer le lien ».
2. Sur l'autre téléphone, ouvre le lien dans Safari ou Chrome et touche « Rejoindre le carnet partagé ». Si le lien s'est ouvert dans la fenêtre de WhatsApp, copie-le et colle-le dans la même carte, champ « Tu as reçu un lien ? ». Le planning, les réglages, les notes et la liste de courses de ce téléphone sont remplacés par ceux du carnet partagé.
3. Ensuite, tout changement fait sur un téléphone arrive sur l'autre, en une seconde environ quand les deux sont ouverts. Un téléphone resté fermé se remet à jour à sa prochaine ouverture, même si l'autre est éteint.

En haut de l'écran et sur la page Courses, un point indique l'état du partage. Vert : les téléphones sont reliés. Orange : l'autre téléphone n'est pas encore relié. Rouge : pas de connexion au relais (certains Wi-Fi le bloquent ; la 4G marche). Sur iPhone, l'icône ajoutée à l'écran d'accueil a sa propre mémoire, séparée de Safari : relie-la elle aussi en y collant le lien.

Chaque téléphone publie son carnet sur un relais MQTT public et gratuit (`broker.hivemq.com`), qui en garde la dernière version. Le contenu est chiffré dans le navigateur (AES-GCM) avec une clé qui n'existe que dans le lien de partage : le relais ne voit que du texte illisible. Quiconque a le lien peut en revanche voir et modifier le carnet. Le relais est un service de test sans garantie : s'il ne répond plus, chaque téléphone garde son carnet, mais les deux ne se synchronisent plus. En cas de modifications simultanées du même champ, la plus récente gagne. La période affichée dans le planning est commune aux deux téléphones. Le partage demande une adresse en https, comme celle de GitHub Pages, ou `localhost`.

## D'où viennent les chiffres

- Le besoin de la journée vient de la formule de Mifflin-St Jeor, multipliée par ton niveau d'activité. Il est ensuite réduit de 15 % pour la sèche douce, ou augmenté de 10 % pour la prise de masse.
- Les recettes sont écrites pour une journée de référence de 1 700 kcal : environ 625 kcal par déjeuner ou dîner et 450 kcal par petit-déjeuner. Le carnet agrandit ou réduit toutes les quantités pour que tes plats fassent la taille choisie dans les Réglages.
- Les valeurs nutritionnelles des ingrédients sont données pour 100 g dans `ingredients.json`. Les calories affichées sont justes à environ 10 % près.

## Organisation

| Fichier | Rôle |
|---|---|
| `index.html` | Toute l'appli : interface, calculs et PDF, sans étape de compilation ni dépendance à installer |
| `recettes.json` | Les recettes, une par ligne |
| `ingredients.json` | Les ingrédients : valeurs pour 100 g, rayon, saison, version fraîche ou surgelée |
| `photos/` | Une photo par recette, nommée `<id>.webp` |
| `verifier-donnees.js` | Le contrôle des données, à lancer après chaque modification |
| `CREDITS.md` | Les auteurs et licences des photos |

## Ajouter une recette

1. Copie dans `recettes.json` une recette proche, puis change son `id`.
2. Remplis ses champs :
   - `n` nom, `t` type (`plat`, `salade`, `soupe` ou `pdj`), `cu` code du pays, `tm` durée en minutes et `tt` durée en texte ;
   - `L` ingrédients, sous la forme `[id, grammes, note ou "=nom affiché", quantité en texte si 0 g]` ;
   - `s` 4 étapes courtes au plus, imprimées sur la fiche frigo, et `sl` 5 à 8 étapes détaillées, affichées dans l'appli ;
   - `G` ce qui change dans la version généreuse en plus des règles automatiques (`[id, g]`, `["ancien>nouveau", g]`, 0 pour retirer), et `gn` sa phrase ;
   - `af` et `afl` remplacent chaque étape au four par sa variante au air fryer, en version courte et détaillée ;
   - `froid: 1` pour un plat qui se mange froid, `f: 1` pour un plat de fête, `b` pour un plat préparé en plusieurs portions d'un coup, `ph` pour la photo.
3. Vise environ 625 kcal pour la version équilibrée d'un plat (entre 520 et 760) et 450 kcal pour un petit-déjeuner (entre 380 et 520). La version généreuse apporte 15 à 70 % de plus. Un plat de fête peut dépasser.
4. Chaque ingrédient doit exister dans `ingredients.json`. Sinon, ajoute-le sur le modèle d'un ingrédient proche.
5. Pour la photo, recadre une image sous licence libre en 720 × 480 pixels, enregistre-la dans `photos/<id>.webp`, remplis `ph` avec `[auteur, licence, lien]` et ajoute sa ligne dans `CREDITS.md`. Sans photo, la recette s'affiche avec une simple vignette.
6. Lance `node verifier-donnees.js .` (Node 18 ou plus). Il signale les erreurs, par exemple un ingrédient inconnu ou une étape au four sans variante, et les calories hors des bornes, puis affiche les valeurs de chaque recette.

## Crédits

Les photos viennent de Wikimedia Commons, sous des licences Creative Commons ou dans le domaine public : leurs auteurs sont listés dans [CREDITS.md](CREDITS.md). Les recettes ont été écrites ou réécrites pour ce carnet ; certaines s'inspirent de recettes trouvées en ligne.
