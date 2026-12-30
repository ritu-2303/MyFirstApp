// Public OpenStreetMap server. Read and follow its usage policy:
// https://operations.osmfoundation.org/policies/nominatim/
// Limit: 1 request per second for the WHOLE app (all users together).
const BASE_URL = 'https://nominatim.openstreetmap.org';
const USER_AGENT = 'MyFirstApp/1.0 (com.myfirstapp)'; // add your contact email

const cache = new Map();
let nextSlot = 0;

export async function reverseGeocode(latitude, longitude) {
  const key = `${latitude.toFixed(5)},${longitude.toFixed(5)}`;
  if (cache.has(key)) return cache.get(key);

  // Keep at least 1.1 s between requests from this phone.
  const wait = Math.max(0, nextSlot - Date.now());
  nextSlot = Date.now() + wait + 1100;
  if (wait) await new Promise(resolve => setTimeout(resolve, wait));

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(
      `${BASE_URL}/reverse?format=jsonv2&addressdetails=1&zoom=18&lat=${latitude}&lon=${longitude}`,
      {
        headers: { 'User-Agent': USER_AGENT, 'Accept-Language': 'en' },
        signal: controller.signal,
      },
    );
    if (!response.ok) throw new Error(`Address lookup failed (${response.status})`);
    const data = await response.json();
    if (!data.address) throw new Error('No address found for this point');
    const a = data.address;
    const result = {
      house: a.house_number || a.building || '',
      road: a.road || '',
      area: a.neighbourhood || a.suburb || a.village || a.hamlet || '',
      city: a.city || a.town || a.municipality || a.county || a.state_district || a.village || '',
      state: a.state || '',
      postalCode: String(a.postcode || '').replace(/\s/g, ''),
      country: a.country || '',
    };
    cache.set(key, result);
    return result;
  } finally {
    clearTimeout(timer);
  }
}
