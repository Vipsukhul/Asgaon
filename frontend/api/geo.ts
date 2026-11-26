export const config = {
  runtime: 'edge'
};

const ASGAON_LAT = 20.8084579;
const ASGAON_LON = 79.7242461;

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

function decodeHeader(val: string | null): string | null {
  if (!val) return null;
  try {
    return decodeURIComponent(val);
  } catch {
    return val;
  }
}

export default function handler(request: Request): Response {
  const h = request.headers;
  const country = h.get('x-vercel-ip-country');
  const region = h.get('x-vercel-ip-country-region');
  const city = decodeHeader(h.get('x-vercel-ip-city'));
  const timezone = h.get('x-vercel-ip-timezone');
  const latRaw = h.get('x-vercel-ip-latitude');
  const lonRaw = h.get('x-vercel-ip-longitude');

  const latitude = latRaw ? Number(latRaw) : null;
  const longitude = lonRaw ? Number(lonRaw) : null;

  const distanceToAsgaonKm =
    latitude !== null && longitude !== null && !Number.isNaN(latitude) && !Number.isNaN(longitude)
      ? haversineKm(latitude, longitude, ASGAON_LAT, ASGAON_LON)
      : null;

  const isNearAsgaon = distanceToAsgaonKm !== null ? distanceToAsgaonKm <= 50 : region === 'MH';

  return new Response(
    JSON.stringify({
      country,
      region,
      city,
      latitude,
      longitude,
      timezone,
      distanceToAsgaonKm,
      isNearAsgaon,
      source: country ? 'vercel-edge' : 'fallback'
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store'
      }
    }
  );
}
