/**
 * Retarde l'appel de `callback` jusqu'à ce que `delay` ms se soient écoulées
 * sans nouvel appel. Utilisé pour la recherche en temps réel.
 */
export function debounce(callback, delay) {
  let timeoutId;

  const debounced = (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => callback(...args), delay);
  };

  debounced.cancel = () => clearTimeout(timeoutId);
  return debounced;
}
