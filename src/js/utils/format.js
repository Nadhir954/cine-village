const MONTHS = {
  Jan: '01',
  Feb: '02',
  Mar: '03',
  Apr: '04',
  May: '05',
  Jun: '06',
  Jul: '07',
  Aug: '08',
  Sep: '09',
  Oct: '10',
  Nov: '11',
  Dec: '12',
};

/** OMDb renvoie « N/A » lorsqu'une information est inconnue. */
export function hasValue(value) {
  return typeof value === 'string' && value.trim() !== '' && value !== 'N/A';
}

/**
 * Convertit une date OMDb (« 12 Jul 2016 ») au format français jj/mm/aaaa.
 * @returns {string | null} null si la date est absente ou invalide.
 */
export function formatOmdbDate(value) {
  const match = /^(\d{1,2}) ([A-Z][a-z]{2}) (\d{4})$/.exec(value ?? '');
  if (!match) return null;

  const [, day, monthName, year] = match;
  const month = MONTHS[monthName];
  return month ? `${day.padStart(2, '0')}/${month}/${year}` : null;
}

/** Transforme « Action, Drame » en ['Action', 'Drame']. */
export function splitList(value) {
  return hasValue(value) ? value.split(',').map((item) => item.trim()) : [];
}

/** Formate un nombre à la française (1 234 567). */
export function formatNumber(value) {
  return new Intl.NumberFormat('fr-FR').format(value);
}
