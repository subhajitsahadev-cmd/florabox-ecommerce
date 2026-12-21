const host = window.location.hostname.replace('www.', '');

const domains = {
  'florabox.com': { country: 'US', currency: 'USD', symbol: '$', name: 'Florabox USA' },
  'florabox.jp':  { country: 'JP', currency: 'JPY', symbol: '¥', name: 'Florabox Japan' },
  'florabox.de':  { country: 'DE', currency: 'EUR', symbol: '€', name: 'Florabox Germany' },
  'florabox.fr':  { country: 'FR', currency: 'EUR', symbol: '€', name: 'Florabox France' },
  'florabox.it':  { country: 'IT', currency: 'EUR', symbol: '€', name: 'Florabox Italy' },
  'florabox.es':  { country: 'ES', currency: 'EUR', symbol: '€', name: 'Florabox Spain' },
};

export const activeStore = domains[host] || domains['florabox.com'];
// export const API_URL = 'http://127.0.0.1:8000/api'; 
export const API_URL = 'https://florabox-backend.up.railway.app/api';