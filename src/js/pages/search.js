import { searchMovies } from '../api/omdb.js';
import { appendMovieCards } from '../components/movieCard.js';
import { setStatus } from '../components/status.js';
import { SEARCH_DEBOUNCE_DELAY, SEARCH_MIN_LENGTH } from '../config.js';
import { debounce } from '../utils/debounce.js';
import { setButtonLoading } from '../utils/dom.js';
import { formatNumber } from '../utils/format.js';

const form = document.querySelector('#search-form');
const input = document.querySelector('#search-input');
const list = document.querySelector('#search-results');
const status = document.querySelector('#search-status');
const loadMoreButton = document.querySelector('#search-load-more');

const state = {
  query: '',
  page: 0,
  total: 0,
  controller: null,
};

function resetResults() {
  state.controller?.abort();
  state.page = 0;
  state.total = 0;
  list.replaceChildren();
  loadMoreButton.hidden = true;
}

/** Garde la recherche dans l'URL (sans rechargement) pour le bouton « Retour ». */
function syncUrl(query) {
  const url = new URL(window.location.href);
  if (query) url.searchParams.set('q', query);
  else url.searchParams.delete('q');
  window.history.replaceState(null, '', url);
}

function describeResults() {
  if (state.total === 0) return `Aucun film ne correspond à « ${state.query} ».`;

  const plural = state.total > 1 ? 's' : '';
  return `${formatNumber(state.total)} film${plural} trouvé${plural} pour « ${state.query} » (${list.children.length} affiché${list.children.length > 1 ? 's' : ''}).`;
}

async function fetchPage(page) {
  // On annule la requête précédente : seule la dernière frappe compte.
  state.controller?.abort();
  state.controller = new AbortController();
  const { signal } = state.controller;

  setStatus(status, 'Recherche en cours…', 'loading');
  if (page > 1) setButtonLoading(loadMoreButton, true);

  try {
    const { movies, total } = await searchMovies(state.query, page, { signal });

    state.page = page;
    state.total = total;
    const firstNewLink = appendMovieCards(list, movies);
    if (page > 1) firstNewLink?.focus();

    setStatus(status, describeResults());
    loadMoreButton.hidden = list.children.length >= total;
  } catch (error) {
    if (error.name === 'AbortError') return;
    setStatus(status, error.message, 'error');
  } finally {
    if (!signal.aborted) setButtonLoading(loadMoreButton, false);
  }
}

function handleQueryChange() {
  const query = input.value.trim();
  if (query === state.query) return;

  state.query = query;
  resetResults();
  syncUrl(query);

  if (query.length === 0) {
    setStatus(status, '');
  } else if (query.length < SEARCH_MIN_LENGTH) {
    setStatus(status, `Saisissez au moins ${SEARCH_MIN_LENGTH} caractères.`);
  } else {
    fetchPage(1);
  }
}

const debouncedQueryChange = debounce(handleQueryChange, SEARCH_DEBOUNCE_DELAY);

input.addEventListener('input', debouncedQueryChange);

// La touche Entrée ne doit jamais recharger la page : on lance la recherche tout de suite.
form.addEventListener('submit', (event) => {
  event.preventDefault();
  debouncedQueryChange.cancel();
  handleQueryChange();
});

loadMoreButton.addEventListener('click', () => fetchPage(state.page + 1));

// Restaure une recherche présente dans l'URL (ex. retour depuis une fiche film).
const initialQuery = new URLSearchParams(window.location.search).get('q');
if (initialQuery) {
  input.value = initialQuery;
  handleQueryChange();
}
