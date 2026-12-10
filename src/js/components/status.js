/**
 * Affiche un message dans une zone de statut (aria-live dans le HTML),
 * pour que les lecteurs d'écran annoncent chargements, résultats et erreurs.
 *
 * @param {HTMLElement} region
 * @param {string} message Chaîne vide pour masquer la zone.
 * @param {'info' | 'loading' | 'error'} [type]
 */
export function setStatus(region, message, type = 'info') {
  region.textContent = message;
  region.dataset.type = type;
  region.hidden = message === '';
}
