export interface Helpline {
  name: string;
  number: string;
  description: string;
  available: string;
  type: 'call' | 'text' | 'both';
}

export interface CountryHelplines {
  country: string;
  flag: string;
  code: string;
  helplines: Helpline[];
}

/** Phone link for a displayed number. "800-HOPE (4673)" must dial 8004673, not the letters too. */
export function telHref(number: string): string {
  return `tel:${number.replace(/[^\d+]/g, '')}`;
}

/**
 * Checked against each organisation's own site, and gov.uk travel advice for emergency numbers, in December 2026.
 * Never write "24/7" unless the official source says so. Order: emergency, then 24/7 lines, then limited hours.
 */
export const helplineData: CountryHelplines[] = [
  {
    country: "India",
    flag: "🇮🇳",
    code: "IN",
    helplines: [
      { name: "Emergency services", number: "112", description: "Police, ambulance and fire. Call if you or your baby are in danger now", available: "24/7", type: "call" },
      { name: "Tele MANAS", number: "14416", description: "Government mental health helpline, many Indian languages", available: "24/7", type: "call" },
      { name: "Vandrevala Foundation", number: "+91 9999 666 555", description: "Mental health helpline, multilingual support", available: "24/7", type: "call" },
      { name: "Sneha India", number: "044-24640050", description: "Emotional support and suicide prevention", available: "24/7", type: "call" },
      { name: "Mpower", number: "1800-120-820050", description: "Free mental health helpline", available: "24/7", type: "call" },
      { name: "iCall (TISS)", number: "9152987821", description: "Psychosocial helpline by Tata Institute", available: "Mon-Sat, 10am-8pm", type: "call" },
    ]
  },
  {
    country: "United States",
    flag: "🇺🇸",
    code: "US",
    helplines: [
      { name: "Emergency services", number: "911", description: "Police, ambulance and fire. Call if you or your baby are in danger now", available: "24/7", type: "call" },
      { name: "National Maternal Mental Health Hotline", number: "1-833-852-6262", description: "Support during pregnancy and after birth", available: "24/7", type: "both" },
      { name: "988 Suicide & Crisis Lifeline", number: "988", description: "Mental health crisis support", available: "24/7", type: "both" },
      { name: "Crisis Text Line", number: "Text HOME to 741741", description: "Free crisis counseling via text", available: "24/7", type: "text" },
      { name: "SAMHSA Helpline", number: "1-800-662-4357", description: "Substance abuse and mental health", available: "24/7", type: "call" },
      { name: "Postpartum Support International", number: "1-800-944-4773", description: "Perinatal support. Not a crisis line: leave a message and they call back", available: "Calls returned 8am-11pm Eastern", type: "both" },
    ]
  },
  {
    country: "United Kingdom",
    flag: "🇬🇧",
    code: "UK",
    helplines: [
      { name: "Emergency services", number: "999", description: "Police, ambulance and fire. Call if you or your baby are in danger now", available: "24/7", type: "call" },
      { name: "Samaritans", number: "116 123", description: "Emotional support for anyone in distress", available: "24/7", type: "call" },
      { name: "NHS Mental Health", number: "111", description: "NHS urgent mental health support", available: "24/7", type: "call" },
      { name: "Mind Infoline", number: "0300 123 3393", description: "Mental health information and support", available: "Mon-Fri, 9am-6pm", type: "call" },
    ]
  },
  {
    country: "Australia",
    flag: "🇦🇺",
    code: "AU",
    helplines: [
      { name: "Emergency services", number: "000", description: "Police, ambulance and fire. Call if you or your baby are in danger now", available: "24/7", type: "call" },
      { name: "Lifeline", number: "13 11 14", description: "Crisis support and suicide prevention", available: "24/7", type: "both" },
      { name: "Beyond Blue", number: "1300 22 4636", description: "Anxiety, depression, and suicide prevention", available: "24/7", type: "call" },
      { name: "PANDA", number: "1300 726 306", description: "Perinatal anxiety and depression helpline", available: "Mon-Fri 9am-7:30pm, weekends and holidays 9am-4pm", type: "call" },
    ]
  },
  {
    country: "Canada",
    flag: "🇨🇦",
    code: "CA",
    helplines: [
      { name: "Emergency services", number: "911", description: "Police, ambulance and fire. Call if you or your baby are in danger now", available: "24/7", type: "call" },
      { name: "988 Suicide Crisis Helpline", number: "988", description: "Suicide prevention and crisis support", available: "24/7", type: "both" },
      { name: "Crisis Text Line", number: "Text CONNECT to 686868", description: "Free crisis support via text", available: "24/7", type: "text" },
      { name: "Pacific Post Partum Support", number: "855-255-7999", description: "Postpartum depression support", available: "Mon-Fri, 10am-3pm Pacific", type: "call" },
    ]
  },
  {
    country: "South Africa",
    flag: "🇿🇦",
    code: "ZA",
    helplines: [
      { name: "Emergency services", number: "112", description: "Police, ambulance and fire, from a mobile", available: "24/7", type: "call" },
      { name: "SADAG", number: "0800 567 567", description: "South African Depression and Anxiety Group", available: "24/7", type: "call" },
      { name: "Lifeline South Africa", number: "0861 322 322", description: "Crisis intervention and counselling", available: "24/7", type: "call" },
    ]
  },
  {
    country: "Kenya",
    flag: "🇰🇪",
    code: "KE",
    helplines: [
      { name: "Emergency services", number: "999", description: "Police, ambulance and fire. Call if you or your baby are in danger now", available: "24/7", type: "call" },
      { name: "Befrienders Kenya", number: "+254 722 178 177", description: "Emotional support helpline", available: "Hours not confirmed, may not be 24/7", type: "call" },
    ]
  },
  {
    country: "Nigeria",
    flag: "🇳🇬",
    code: "NG",
    helplines: [
      { name: "Emergency services", number: "112", description: "Police and fire. Ambulances are limited, so ask someone near you to help you get to a hospital", available: "24/7", type: "call" },
      { name: "MANI (Mentally Aware Nigeria)", number: "+234 809 111 6264", description: "Mental health support", available: "Hours not confirmed, may be weekdays only", type: "call" },
    ]
  },
  {
    country: "Germany",
    flag: "🇩🇪",
    code: "DE",
    helplines: [
      { name: "Emergency services", number: "112", description: "Police, ambulance and fire. Call if you or your baby are in danger now", available: "24/7", type: "call" },
      { name: "Telefonseelsorge", number: "0800 111 0 111", description: "Free crisis and counseling hotline", available: "24/7", type: "call" },
    ]
  },
  {
    country: "France",
    flag: "🇫🇷",
    code: "FR",
    helplines: [
      { name: "Emergency services", number: "112", description: "Police, ambulance and fire. Call if you or your baby are in danger now", available: "24/7", type: "call" },
      { name: "SOS Amitie", number: "09 72 39 40 50", description: "Emotional support and crisis helpline", available: "24/7", type: "call" },
    ]
  },
  {
    country: "Brazil",
    flag: "🇧🇷",
    code: "BR",
    helplines: [
      { name: "Emergency services", number: "192", description: "Ambulance. For police, call 190", available: "24/7", type: "call" },
      { name: "CVV", number: "188", description: "Centro de Valorização da Vida", available: "24/7", type: "both" },
    ]
  },
  {
    country: "Japan",
    flag: "🇯🇵",
    code: "JP",
    helplines: [
      { name: "Emergency services", number: "119", description: "Ambulance. For police, call 110", available: "24/7", type: "call" },
      { name: "TELL Lifeline", number: "0800-300-8355", description: "Mental health support in English", available: "Not 24/7. Sat morning to Mon evening, set hours Tue-Fri", type: "call" },
    ]
  },
  {
    country: "Philippines",
    flag: "🇵🇭",
    code: "PH",
    helplines: [
      { name: "Emergency services", number: "911", description: "Police, ambulance and fire. Call if you or your baby are in danger now", available: "24/7", type: "call" },
      { name: "Hopeline", number: "0917-558-4673", description: "Crisis intervention center", available: "Hours not confirmed, may not be 24/7", type: "both" },
    ]
  },
  {
    country: "UAE",
    flag: "🇦🇪",
    code: "AE",
    helplines: [
      { name: "Emergency services", number: "998", description: "Ambulance. For police, call 999", available: "24/7", type: "call" },
      { name: "Mental Health Helpline", number: "800-HOPE (4673)", description: "Government mental health support", available: "Hours not confirmed, may not be 24/7", type: "call" },
    ]
  },
];
