# Ciné Village 🎬

Application web du cinéma d'un petit village : elle présente les films à l'affiche, permet de rechercher un film et d'en consulter la fiche détaillée. Les données proviennent de l'[OMDb API](https://www.omdbapi.com/).

**Binôme :** Nadhir BEN SMIDA · Kylian MATHORE

**Dépôt GitHub :** https://github.com/Nadhir954/cine-village

---

## Pages

| Page          | Rôle                                                                                                                   |
| ------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `index.html`  | Films tendance (affiche, titre, année et genre, résumé court, lien « En savoir plus ») + bouton « Voir plus de films » |
| `search.html` | Recherche en temps réel (sans rechargement de page) + bouton « Charger plus de résultats »                             |
| `movie.html`  | Fiche complète : titre, affiche, résumé long, genres, acteurs, réalisation, notes, date de sortie DVD (jj/mm/aaaa)     |

## Installation

Prérequis : Node.js 18 ou plus récent.

```bash
npm install
cp .env.example .env      # puis renseigner VITE_OMDB_API_KEY
npm start                 # serveur de développement : http://localhost:5173
```

Autres scripts :

```bash
npm run build     # bundle de production dans dist/ (un bundle JS par page)
npm run preview   # sert le dossier dist/ en local
```

> La clé API n'est jamais versionnée : elle se trouve dans `.env`, ignoré par Git.
> Pour la correction, la clé peut être fournie dans l'archive Moodle (fichier `.env`).

## Choix techniques

- **Vite** en bundler multi-pages : chaque page a son propre point d'entrée JS (`src/js/pages/*.js`) et donc son propre bundle ; le code partagé (API, composants, utilitaires) est mutualisé automatiquement dans un chunk commun.
- **JavaScript natif en modules ES**, sans framework.
- **Tendances** : OMDb n'a pas d'endpoint « tendances » ; la programmation est donc une liste d'identifiants IMDb choisie par le cinéma (`src/js/data/trending.js`), chargée par lots de 6.
- **Recherche en temps réel** : saisie temporisée (`debounce`, 350 ms), requête précédente annulée par `AbortController`, `preventDefault` sur le formulaire (aucun rechargement, même avec Entrée). La recherche est gardée dans l'URL via `history.replaceState` pour la retrouver après un retour depuis une fiche.
- **Sécurité** : tout le contenu venant de l'API est inséré via `textContent` (aucun `innerHTML`).

## Arborescence

```
├── index.html / search.html / movie.html
├── public/                  # favicon, affiche de remplacement
├── src/
│   ├── css/
│   │   ├── main.css         # point d'entrée des styles
│   │   ├── base/            # variables, reset, typographie
│   │   ├── layout/          # en-tête, pied de page
│   │   ├── components/      # boutons, cartes, recherche, statuts
│   │   └── pages/           # styles propres à une page
│   └── js/
│       ├── config.js
│       ├── api/omdb.js      # accès à l'API + traduction des erreurs
│       ├── data/trending.js
│       ├── components/      # carte film, affiche, zone de statut
│       ├── utils/           # dom, debounce, formatage des dates
│       └── pages/           # home.js, search.js, movie.js (1 par page)
└── vite.config.js
```

## Responsive & accessibilité

- CSS **mobile-first** : grille de 2 colonnes sur mobile, puis colonnes automatiques ; fiche film empilée sur mobile, en deux colonnes à partir de 768 px.
- Lien d'évitement « Aller au contenu », repères (`header`, `nav`, `main`, `footer`), `aria-current` sur la page active.
- Zones `role="status"` / `aria-live` qui annoncent chargements, nombre de résultats et erreurs.
- Champ de recherche avec `label` visible et aide liée par `aria-describedby`.
- Focus visible partout ; après « Voir plus », le focus passe au premier nouveau film.
- Textes alternatifs sur les affiches, contrastes conformes WCAG AA, cibles tactiles de 44 px, `prefers-reduced-motion` respecté.

## Workflow Git

Branches :

- `main` : version stable, rendue. On n'y pousse jamais directement.
- `develop` : branche d'intégration.
- `feature/<nom>` : une branche par fonctionnalité, créée depuis `develop` et fusionnée par Pull Request (relue par l'autre membre du binôme).

Messages de commit au format [Conventional Commits](https://www.conventionalcommits.org/fr/) :
`feat:`, `fix:`, `style:`, `refactor:`, `docs:`, `chore:`.

Exemple de découpage :

| Branche                  | Exemple de commits                                                                                                    |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `feature/setup`          | `chore: initialise le projet Vite multi-pages` · `chore: ajoute .env.example et .gitignore`                           |
| `feature/api-client`     | `feat(api): ajoute le client OMDb et la traduction des erreurs`                                                       |
| `feature/design-system`  | `style: ajoute variables, reset et typographie` · `style: ajoute en-tête et pied de page`                             |
| `feature/home-page`      | `feat(home): affiche les films tendance` · `feat(home): ajoute le bouton voir plus`                                   |
| `feature/search-page`    | `feat(search): recherche en temps réel avec debounce` · `feat(search): pagination des résultats`                      |
| `feature/movie-page`     | `feat(movie): affiche la fiche détaillée` · `feat(movie): formate la date DVD en jj/mm/aaaa`                          |
| `feature/accessibility`  | `fix(a11y): annonce les résultats aux lecteurs d'écran`                                                               |
| `docs/readme`            | `docs: rédige le README`                                                                                              |
