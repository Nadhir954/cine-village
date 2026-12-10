import { OMDB_API_KEY, OMDB_BASE_URL } from '../config.js';

/** Messages d'erreur OMDb traduits pour l'utilisateur. */
const ERROR_MESSAGES = {
  'Movie not found!': 'Aucun film ne correspond à cette recherche.',
  'Too many results.': 'Trop de résultats : précisez votre recherche.',
  'Invalid API key!': 'La clé API OMDb est invalide.',
  'Request limit reached!': 'La limite quotidienne de requêtes OMDb est atteinte. Réessayez demain.',
  'Incorrect IMDb ID.': 'Ce film est introuvable.',
  'Error getting data.': 'Ce film est introuvable.',
};

export class OmdbError extends Error {
  /**
   * @param {string} message Message lisible par l'utilisateur.
   * @param {string} [code] Message brut renvoyé par OMDb.
   */
  constructor(message, code = '') {
    super(message);
    this.name = 'OmdbError';
    this.code = code;
  }
}

/**
 * Envoie une requête à l'API OMDb et renvoie le JSON.
 * @param {Record<string, string | number>} params
 * @param {{ signal?: AbortSignal }} [options]
 */
async function request(params, { signal } = {}) {
  if (!OMDB_API_KEY) {
    throw new OmdbError(
      'Clé API manquante : renseignez VITE_OMDB_API_KEY dans le fichier .env puis relancez le serveur.',
    );
  }

  const url = new URL(OMDB_BASE_URL);
  url.search = new URLSearchParams({ apikey: OMDB_API_KEY, ...params }).toString();

  const response = await fetch(url, { signal });

  if (!response.ok) {
    const code = response.status === 401 ? 'Invalid API key!' : '';
    throw new OmdbError(ERROR_MESSAGES[code] ?? `Erreur réseau (${response.status}).`, code);
  }

  const data = await response.json();

  if (data.Response === 'False') {
    throw new OmdbError(ERROR_MESSAGES[data.Error] ?? data.Error, data.Error);
  }

  return data;
}

/**
 * Recherche des films par titre (10 résultats par page côté OMDb).
 * @returns {Promise<{ movies: object[], total: number }>}
 */
export async function searchMovies(query, page = 1, { signal } = {}) {
  try {
    const data = await request({ s: query, type: 'movie', page }, { signal });
    return { movies: data.Search ?? [], total: Number(data.totalResults) || 0 };
  } catch (error) {
    // Une recherche sans résultat n'est pas une erreur pour l'interface.
    if (error instanceof OmdbError && error.code === 'Movie not found!') {
      return { movies: [], total: 0 };
    }
    throw error;
  }
}

/**
 * Récupère la fiche complète d'un film à partir de son identifiant IMDb.
 * @param {string} imdbId Ex. « tt0816692 »
 * @param {'short' | 'full'} [plot] Longueur du résumé.
 */
export function getMovieById(imdbId, plot = 'short', { signal } = {}) {
  return request({ i: imdbId, plot }, { signal });
}
