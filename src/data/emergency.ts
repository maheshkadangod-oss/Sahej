import { helplineData } from './helplines';

// The phone's time zone is the only hint used: no location is asked for or stored.
const ZONES: Record<string, string> = {
  'Asia/Kolkata': 'IN', 'Asia/Calcutta': 'IN', 'Asia/Dubai': 'AE', 'Asia/Tokyo': 'JP', 'Asia/Manila': 'PH',
  'Europe/London': 'UK', 'Europe/Berlin': 'DE', 'Europe/Paris': 'FR',
  'Africa/Nairobi': 'KE', 'Africa/Lagos': 'NG', 'Africa/Johannesburg': 'ZA', 'America/Sao_Paulo': 'BR',
  'America/New_York': 'US', 'America/Chicago': 'US', 'America/Denver': 'US', 'America/Los_Angeles': 'US', 'America/Phoenix': 'US',
  'America/Toronto': 'CA', 'America/Vancouver': 'CA', 'America/Halifax': 'CA', 'America/Edmonton': 'CA', 'America/Winnipeg': 'CA',
};

/** Her country's emergency number, or null when we can't tell. Never guess: a wrong number costs time. */
export function localEmergency(zone = Intl.DateTimeFormat().resolvedOptions().timeZone): { country: string; number: string } | null {
  const code = zone.startsWith('Australia/') ? 'AU' : ZONES[zone];
  const match = helplineData.find(c => c.code === code);
  return match ? { country: match.country, number: match.helplines[0].number } : null;
}

export type Urgency = 'now' | 'today' | null;

/** The most serious sign wins. Nothing ticked means "no answer", never "you are fine". */
export function urgencyOf(severities: ('now' | 'today')[]): Urgency {
  if (severities.includes('now')) return 'now';
  return severities.length ? 'today' : null;
}

/** Opens WhatsApp with the words ready. She picks the person and presses send herself. */
export const whatsappLink = (message: string) => `https://wa.me/?text=${encodeURIComponent(message)}`;

export const mapsLink = 'https://www.google.com/maps/search/?api=1&query=maternity+hospital+near+me';
