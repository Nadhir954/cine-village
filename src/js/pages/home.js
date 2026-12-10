import { getMovieById } from '../api/omdb.js';
import { appendMovieCards } from '../components/movieCard.js';
import { setStatus } from '../components/status.js';
import { TRENDING_BATCH_SIZE } from '../config.js';
import { TRENDING_MOVIE_IDS } from '../data/trending.js';
import { setButtonLoading } from '../utils/dom.js';

const list = document.querySelector('#trending-list');
const loadMoreButton = document.querySelector('#trending-load-more');
const status = document.querySelector('#trending-status');

let nextIndex = 0;

async function loadNextBatch() {
  const ids = TRENDING_MOVIE_IDS.slice(nextIndex, nextIndex + TRENDING_BATCH_SIZE);
  const isFirstBatch = nextIndex === 0;

  setButtonLoading(loadMoreButton, true);
  setStatus(status, 'Chargement des films à l’affiche…', 'loading');

  // allSettled : un film en erreur n'empêche pas d'afficher les autres.
  const results = await Promise.allSettled(ids.map((id) => getMovieById(id)));
  const movies = results.filter((r) => r.status === 'fulfilled').map((r) => r.value);

  setButtonLoading(loadMoreButton, false);

  if (movies.length === 0) {
    const firstError = results.find((r) => r.status === 'rejected')?.reason;
    setStatus(status, firstError?.message ?? 'Impossible de charger les films.', 'error');
    return;
  }

  nextIndex += ids.length;
  const firstNewLink = appendMovieCards(list, movies);

  // Après « Voir plus », le focus va sur le premier nouveau film.
  if (!isFirstBatch) firstNewLink?.focus();

  setStatus(status, `${list.children.length} films à l’affiche affichés.`);

  loadMoreButton.hidden = nextIndex >= TRENDING_MOVIE_IDS.length;
}

loadMoreButton.addEventListener('click', loadNextBatch);
loadNextBatch();
