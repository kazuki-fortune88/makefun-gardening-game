// Kebun Empat Musim — kalender musim + cuaca.
// Semua aturan musim/cuaca tinggal di sini; seasons.js tidak menggambar.

import { SEASONS, TOTAL_DAYS, seasonOf, dayInSeason } from './config.js';
import { weatherFor } from './state.js';

export { seasonOf, dayInSeason, weatherFor };

export function seasonName(day) {
  return seasonOf(day).name;
}

export function isLastDay(day) {
  return day >= TOTAL_DAYS;
}

// Terapkan cuaca hari ini ke taman: hujan menyiram semua bed sampai penuh.
export function applyWeather(state) {
  if (state.weather === 'hujan') {
    for (const bed of state.beds) bed.moisture = 100;
  }
}

// Roll cuaca untuk hari tertentu (murni, seeded).
export function weatherForDay(seed, day) {
  return weatherFor(seed, day);
}

export function calendarText(day) {
  const s = seasonOf(day);
  return `${s.name} · Hari ${dayInSeason(day)}/7 · Hari ke-${day}/${TOTAL_DAYS}`;
}

export function seasonProgress(day) {
  return day / TOTAL_DAYS;
}

export { SEASONS };
