import { createElement } from '../utils/dom.js';
import { hasValue } from '../utils/format.js';

const PLACEHOLDER_SRC = `${import.meta.env.BASE_URL}poster-placeholder.svg`;

/**
 * Affiche d'un film, avec image de remplacement si OMDb n'en fournit pas
 * ou si le chargement échoue.
 */
export function createPoster(movie, { className = 'poster', eager = false } = {}) {
  const img = createElement('img', {
    className,
    src: hasValue(movie.Poster) ? movie.Poster : PLACEHOLDER_SRC,
    alt: `Affiche du film ${movie.Title}`,
    width: 300,
    height: 450,
    loading: eager ? 'eager' : 'lazy',
    decoding: 'async',
  });

  img.addEventListener(
    'error',
    () => {
      img.src = PLACEHOLDER_SRC;
    },
    { once: true },
  );

  return img;
}
