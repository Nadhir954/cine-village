/**
 * Crée un élément DOM de façon déclarative.
 * Le texte passe toujours par textContent : aucune donnée de l'API n'est
 * injectée en HTML brut (protection XSS).
 *
 * @param {string} tag
 * @param {Record<string, any>} [attributes] `className`, `text`, `dataset` ou tout attribut HTML.
 * @param {(Node | string | null | false)[]} [children]
 */
export function createElement(tag, attributes = {}, children = []) {
  const element = document.createElement(tag);

  Object.entries(attributes).forEach(([key, value]) => {
    if (value === undefined || value === null || value === false) return;

    if (key === 'className') element.className = value;
    else if (key === 'text') element.textContent = value;
    else if (key === 'dataset') Object.assign(element.dataset, value);
    else element.setAttribute(key, value === true ? '' : value);
  });

  children
    .filter((child) => child !== null && child !== undefined && child !== false)
    .forEach((child) => element.append(child));

  return element;
}

/** Met un bouton en état de chargement (désactivé + annonce aux lecteurs d'écran). */
export function setButtonLoading(button, isLoading, loadingLabel = 'Chargement…') {
  if (!button.dataset.label) button.dataset.label = button.textContent;

  button.disabled = isLoading;
  button.setAttribute('aria-busy', String(isLoading));
  button.textContent = isLoading ? loadingLabel : button.dataset.label;
}
