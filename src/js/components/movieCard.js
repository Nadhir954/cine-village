import { createElement } from '../utils/dom.js';
import { hasValue } from '../utils/format.js';
import { createPoster } from './poster.js';

/** URL de la fiche détaillée d'un film. */
export function getMovieUrl(imdbId) {
  return `movie.html?id=${encodeURIComponent(imdbId)}`;
}

/**
 * Carte d'un film pour les listes (accueil et recherche).
 * Toute la carte est cliquable grâce au lien « étiré » en CSS, mais un seul
 * lien est présent dans le DOM : pas de doublon pour la navigation au clavier.
 *
 * @param {object} movie Données OMDb (résultat de recherche ou fiche complète).
 * @returns {HTMLLIElement}
 */
export function createMovieCard(movie) {
  const meta = [movie.Year, movie.Genre].filter(hasValue).join(' · ');

  return createElement('li', { className: 'movie-card' }, [
    createElement('article', { className: 'movie-card__inner' }, [
      createPoster(movie, { className: 'movie-card__poster' }),
      createElement('div', { className: 'movie-card__body' }, [
        createElement('h3', { className: 'movie-card__title', text: movie.Title }),
        meta && createElement('p', { className: 'movie-card__meta', text: meta }),
        hasValue(movie.Plot) && createElement('p', { className: 'movie-card__plot', text: movie.Plot }),
        createElement(
          'a',
          {
            className: 'movie-card__link',
            href: getMovieUrl(movie.imdbID),
            'aria-label': `En savoir plus sur ${movie.Title}`,
          },
          ['En savoir plus ', createElement('span', { 'aria-hidden': 'true', text: '→' })],
        ),
      ]),
    ]),
  ]);
}

/**
 * Ajoute des cartes à une liste et renvoie le lien de la première,
 * pour pouvoir y déplacer le focus après un « Voir plus ».
 */
export function appendMovieCards(list, movies) {
  const cards = movies.map(createMovieCard);
  list.append(...cards);
  return cards[0]?.querySelector('a') ?? null;
}
