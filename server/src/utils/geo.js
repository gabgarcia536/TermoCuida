const EARTH_RADIUS_KM = 6371;

function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

/**
 * Calcula a distância geodésica em quilômetros entre duas coordenadas (fórmula de Haversine).
 */
export function haversineDistanceKm(lat1, lon1, lat2, lon2) {
  const coords = [lat1, lon1, lat2, lon2];
  if (coords.some((n) => typeof n !== 'number' || !Number.isFinite(n))) {
    throw new TypeError('Coordenadas inválidas para o cálculo de distância Haversine.');
  }

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

/**
 * Lista as N estações meteorológicas operantes mais próximas de um ponto (lat, lon).
 */
export function rankStations(latitude, longitude, stations, limit = 3) {
  if (typeof latitude !== 'number' || typeof longitude !== 'number' || !Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return [];
  }

  const ranked = [];
  for (const station of stations || []) {
    if (station?.latitude == null || station?.longitude == null || station.latitude === '' || station.longitude === '') continue;
    const stLat = Number(station.latitude);
    const stLon = Number(station.longitude);
    if (!Number.isFinite(stLat) || !Number.isFinite(stLon)) {
      continue;
    }

    const distanciaKm = haversineDistanceKm(latitude, longitude, stLat, stLon);
    ranked.push({
      ...station,
      latitude: stLat,
      longitude: stLon,
      distancia_km: Number(distanciaKm.toFixed(2)),
    });
  }

  ranked.sort((a, b) => a.distancia_km - b.distancia_km);
  return ranked.slice(0, limit);
}

export function findNearestOperatingStations(latitude, longitude, stations, limit = 3) {
  return rankStations(latitude, longitude, stations.filter(s => String(s.situacao).toLowerCase() === 'operante'), limit);
}

/**
 * Seleciona a estação meteorológica operante mais próxima de um ponto (lat, lon).
 */
export function findNearestOperatingStation(latitude, longitude, stations) {
  return findNearestOperatingStations(latitude, longitude, stations, 1)[0] || null;
}
