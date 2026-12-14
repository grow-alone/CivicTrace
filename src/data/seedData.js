export const DEMO_STORAGE_KEY = 'civictrace_banjar_clean_v5';

export const BANJAR_BOUNDS = {
  minLat: -7.435,
  maxLat: -7.315,
  minLng: 108.485,
  maxLng: 108.62,
};

export const BANJAR_DISTRICTS = [
  'Kecamatan Banjar',
  'Kecamatan Pataruman',
  'Kecamatan Purwaharja',
  'Kecamatan Langensari',
];

export function isWithinBanjarBounds(lat, lng) {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= BANJAR_BOUNDS.minLat &&
    lat <= BANJAR_BOUNDS.maxLat &&
    lng >= BANJAR_BOUNDS.minLng &&
    lng <= BANJAR_BOUNDS.maxLng
  );
}

/**
 * Transparent rule for recurring infrastructure issues:
 * A location is flagged as "Berulang" when it has >= 2 incidents
 * with type === 'Kerusakan' recorded at the same location.
 */
export function getDamageIncidentCount(item) {
  return item.incidents.filter((inc) => inc.type === 'Kerusakan').length;
}

export function isRecurringLocation(item) {
  return getDamageIncidentCount(item) >= 2;
}

/**
 * Active recurring rule:
 * Returns true only when a location has >= 2 damage incidents AND
 * has not yet been resolved (condition !== 'Baik' && resolutionStatus !== 'Selesai').
 */
export function isActiveRecurringLocation(item) {
  return (
    getDamageIncidentCount(item) >= 2 &&
    item.condition !== 'Baik' &&
    item.resolutionStatus !== 'Selesai'
  );
}

// Starts completely empty so only genuine reports submitted by citizens appear
export const SEED_INFRASTRUCTURES = [];
