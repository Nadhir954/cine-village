/**
 * Configuration globale de l'application.
 * La clé API est lue depuis le fichier .env (jamais versionné).
 */
export const OMDB_API_KEY = import.meta.env.VITE_OMDB_API_KEY;
export const OMDB_BASE_URL = 'https://www.omdbapi.com/';

/** Nombre de caractères minimum avant de lancer une recherche. */
export const SEARCH_MIN_LENGTH = 3;

/** Délai (ms) d'attente après la dernière frappe avant de rechercher. */
export const SEARCH_DEBOUNCE_DELAY = 350;

/** Nombre de films tendance chargés à chaque clic sur « Voir plus ». */
export const TRENDING_BATCH_SIZE = 6;
