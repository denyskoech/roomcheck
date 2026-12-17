// A single stroke style keeps controls legible at small sizes.
const paths = {
  calendar: 'M6 4h12a3 3 0 013 3v11a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3ZM8 2v4m8-4v4M3 10h18m-13 5h3',
  info: 'M22 12a10 10 0 11-20 0 10 10 0 0120 0ZM12 11v5m0-9v.3',
  pin: 'M20 10c0 5-8 12-8 12s-8-7-8-12a8 8 0 1116 0ZM15 10a3 3 0 11-6 0 3 3 0 016 0Z',
  clock: 'M22 12a10 10 0 11-20 0 10 10 0 0120 0ZM12 6v6l4 2',
  reset: 'M3 4v6h6M3.3 10a9 9 0 11.6 6',
  plus: 'M5 12h14M12 5v14', minus: 'M5 12h14',
  screen: 'M5 3h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2ZM12 17v4m-4 0h8',
  camera: 'M5 5h9a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2ZM16 10l6-4v12l-6-4',
  people: 'M14 20v-1a5 5 0 00-5-5H7a5 5 0 00-5 5v1m10-13a4 4 0 11-8 0 4 4 0 018 0Zm4-4a4 4 0 010 8m1 3a5 5 0 015 5v1',
  cursor: 'M4 3l16 7-7 3-3 7ZM14 14l6 6',
  expand: 'M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5',
  wifi: 'M2 8a16 16 0 0120 0M5 12a11 11 0 0114 0M8 16a6.5 6.5 0 018 0M12 20v-.3',
  offline: 'M3 3l18 18M2 8l2-1M9 5a16 16 0 0113 3M5 12l2-1m6-1a11 11 0 016 2M8 16a6 6 0 016-1M12 20v-.3',
  close: 'M5 5l14 14M19 5L5 19', check: 'M4 12l5 5L20 6',
  link: 'M8 11l-3 3a4 4 0 105 6l4-4m-4-8l4-4a4 4 0 116 6l-3 3m-9 3l8-8',
  code: 'M7 6l-6 6 6 6m10-12l6 6-6 6M14 4l-4 16',
  layers: 'M2 8l10-6 10 6-10 6ZM2 12l10 6 10-6M2 16l10 6 10-6'
};

export function icon(name) {
  return `<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
}
