import { getMovieById } from '../api/omdb.js';
import { createPoster } from '../components/poster.js';
import { setStatus } from '../components/status.js';
import { createElement } from '../utils/dom.js';
import { formatNumber, formatOmdbDate, hasValue, splitList } from '../utils/format.js';

const container = document.querySelector('#movie');
const status = document.querySelector('#movie-status');

const RATING_SOURCES = {
  'Internet Movie Database': 'IMDb',
  'Rotten Tomatoes': 'Rotten Tomatoes',
  Metacritic: 'Metacritic',
};

const IMDB_ID_PATTERN = /^tt\d{7,}$/;

/* ---------- Blocs de la fiche ---------- */

function createGenres(genre) {
  const genres = splitList(genre);
  if (genres.length === 0) return null;

  return createElement(
    'ul',
    { className: 'tag-list', 'aria-label': 'Genres' },
    genres.map((name) => createElement('li', { className: 'tag', text: name })),
  );
}

function createFacts(movie) {
  const facts = [
    ['Réalisation', movie.Director],
    ['Acteurs', movie.Actors],
    ['Sortie en salles', formatOmdbDate(movie.Released)],
    ['Sortie en DVD', formatOmdbDate(movie.DVD) ?? 'Non communiquée'],
    ['Durée', movie.Runtime],
    ['Pays', movie.Country],
  ].filter(([, value]) => hasValue(value));

  return createElement(
    'dl',
    { className: 'facts' },
    facts.map(([label, value]) =>
      createElement('div', { className: 'facts__row' }, [
        createElement('dt', { text: label }),
        createElement('dd', { text: value }),
      ]),
    ),
  );
}

function createRatings(movie) {
  const ratings = (movie.Ratings ?? []).filter((rating) => hasValue(rating.Value));
  if (ratings.length === 0) return null;

  const votes = hasValue(movie.imdbVotes)
    ? createElement('p', {
        className: 'ratings__votes',
        text: `${formatNumber(Number(movie.imdbVotes.replaceAll(',', '')))} votes sur IMDb`,
      })
    : null;

  return createElement('section', { className: 'ratings', 'aria-labelledby': 'ratings-title' }, [
    createElement('h2', { id: 'ratings-title', className: 'section-title', text: 'Notes' }),
    createElement(
      'ul',
      { className: 'ratings__list' },
      ratings.map(({ Source, Value }) =>
        createElement('li', { className: 'rating' }, [
          createElement('span', { className: 'rating__value', text: Value }),
          createElement('span', { className: 'rating__source', text: RATING_SOURCES[Source] ?? Source }),
        ]),
      ),
    ),
    votes,
  ]);
}

function renderMovie(movie) {
  const meta = [movie.Year, movie.Runtime, movie.Rated].filter(hasValue).join(' · ');

  const article = createElement('article', { className: 'movie' }, [
    createElement('div', { className: 'movie__poster-wrapper' }, [
      createPoster(movie, { className: 'movie__poster', eager: true }),
    ]),
    createElement('div', { className: 'movie__content' }, [
      createElement('h1', { className: 'movie__title', text: movie.Title }),
      meta && createElement('p', { className: 'movie__meta', text: meta }),
      createGenres(movie.Genre),
      createElement('section', { 'aria-labelledby': 'plot-title' }, [
        createElement('h2', { id: 'plot-title', className: 'section-title', text: 'Résumé' }),
        createElement('p', {
          className: 'movie__plot',
          text: hasValue(movie.Plot) ? movie.Plot : 'Aucun résumé disponible.',
        }),
      ]),
      createFacts(movie),
      createRatings(movie),
    ]),
  ]);

  container.replaceChildren(article);
  document.title = `${movie.Title} — Ciné Village`;
}

function renderError(message) {
  container.replaceChildren(
    createElement('div', { className: 'empty-state' }, [
      createElement('h1', { className: 'movie__title', text: 'Film introuvable' }),
      createElement('p', { text: message }),
      createElement('a', { className: 'button', href: 'search.html', text: 'Rechercher un film' }),
    ]),
  );
  document.title = 'Film introuvable — Ciné Village';
}

/* ---------- Initialisation ---------- */

async function init() {
  const imdbId = new URLSearchParams(window.location.search).get('id');

  if (!imdbId || !IMDB_ID_PATTERN.test(imdbId)) {
    setStatus(status, '');
    renderError('Aucun film n’a été sélectionné, ou son identifiant est invalide.');
    return;
  }

  try {
    const movie = await getMovieById(imdbId, 'full');
    setStatus(status, '');
    renderMovie(movie);
  } catch (error) {
    setStatus(status, '');
    renderError(error.message);
  } finally {
    container.setAttribute('aria-busy', 'false');
  }
}

/** « Retour » revient à la page précédente du site (recherche conservée). */
document.querySelector('#back-link').addEventListener('click', (event) => {
  const cameFromSite = document.referrer.startsWith(window.location.origin);
  if (cameFromSite && window.history.length > 1) {
    event.preventDefault();
    window.history.back();
  }
});

init();
