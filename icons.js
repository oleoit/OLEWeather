// All SVG markup comes from this local set. Text returned by APIs is rendered separately.
const lineIcons = {
  search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
  locate: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3"/>',
  refresh: '<path d="M21 10a9 9 0 0 0-15-5L3 8m0-5v5h5m-5 6a9 9 0 0 0 15 5l3-3m0 5v-5h-5"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
  rain: '<path d="M6 15a4.5 4.5 0 0 1 0-9 6.4 6.4 0 0 1 12 2 3.6 3.6 0 0 1 0 7M10 13l-2 5m7-5-3 8m6-3-1 3"/>',
  humidity: '<path d="M20 14a8 8 0 0 1-16 0C4 9 12 2 12 2s8 7 8 12Z"/><path d="m9.5 17 5-6m-5 .5h.25m4.5 5h.25"/>',
  wind: '<path d="M3 8h9a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-2.8-4M4 16h9a3 3 0 1 1-3 3"/>',
  clock: '<circle cx="12" cy="12" r="9.5"/><path d="M12 6.5V12l3.5 2"/>',
  thermometer: '<path d="M9 13V5a3 3 0 0 1 6 0v8a5 5 0 1 1-6 0ZM12 9v8"/><circle cx="12" cy="17" r="1"/>',
  drop: '<path d="M19.5 14a7.5 7.5 0 0 1-15 0C4.5 10 12 2 12 2s7.5 8 7.5 12Z"/>',
  left: '<path d="m14.5 6-6 6 6 6"/>',
  right: '<path d="m9.5 6 6 6-6 6"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7.5 3v4m9-4v4M3 10h18m-13 4h.1m3.9 0h.1m3.9 0h.1M8 17h.1m3.9 0h.1"/>',
  map: '<path d="m2 6 6-3 8 3 6-3v15l-6 3-8-3-6 3Zm6-3v15m8-12v15"/>',
  external: '<path d="M13 4h7v7M20 4 10 14m0-9H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-5"/>'
};

function icon(name) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${lineIcons[name]}</svg>`;
}

document.querySelectorAll('[data-icon]').forEach(el => {
  el.innerHTML = icon(el.dataset.icon);
});

document.body.insertAdjacentHTML('afterbegin', `
<svg width="0" height="0" aria-hidden="true" style="position:absolute">
  <defs>
    <linearGradient id="cloud-fill" x2="0" y2="1">
      <stop stop-color="white"/><stop offset=".48" stop-color="#f2f9ff"/><stop offset="1" stop-color="#b7d6f6"/>
    </linearGradient>
    <linearGradient id="shade" x2=".4" y2="1">
      <stop stop-color="#c8dff7"/><stop offset="1" stop-color="#6794c4"/>
    </linearGradient>
    <linearGradient id="sun-fill" x2=".3" y2="1">
      <stop stop-color="#ffe977"/><stop offset=".55" stop-color="#ffc52c"/><stop offset="1" stop-color="#ff9814"/>
    </linearGradient>
    <path id="cloud" d="M23 82C-1 82-3 49 18 46c3-23 39-31 50-4 28-4 34 40 5 40Z"/>
    <g id="sun">
      <path d="M50 5v9m0 72v9M5 50h9m72 0h9M18 18l7 7m50 50 7 7m0-64-7 7M25 75l-7 7"
        fill="none" stroke="#ffb21d" stroke-width="7" stroke-linecap="round"/>
      <circle cx="50" cy="50" r="29" fill="url(#sun-fill)"/>
    </g>
    <g id="moon">
      <path fill="url(#sun-fill)" d="M62 9a41 41 0 1 0 29 53A38 38 0 0 1 62 9Z"/>
      <path fill="#ffc337" d="m79 14 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z"/>
    </g>
  </defs>
</svg>`);

function weatherIcon(code, day = true) {
  const sky = day ? 'sun' : 'moon';
  let shape = `<use href="#${sky}"/>`;
  if (code > 0) {
    const wet = code >= 51;
    const mist = code === 45 || code === 48;
    const partly = code <= 2 || code === 51 || code === 80;
    const backdrop = partly
      ? `<use href="#${sky}" transform="translate(32 0) scale(.68)"/>`
      : '<use href="#cloud" fill="url(#shade)" transform="translate(26 -6) scale(.78)"/>';
    shape = `<g transform="translate(0 ${wet || mist ? -8 : 3})">${backdrop}
      <use href="#cloud" fill="url(#${code >= 95 ? 'shade' : 'cloud-fill'})"/></g>`;
    if (mist) {
      shape += '<path d="M18 74h66M29 89h39" stroke="#80a5c9" stroke-width="7" stroke-linecap="round"/>';
    } else if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
      shape += '<g fill="#60baff"><circle cx="28" cy="85" r="6"/><circle cx="49" cy="93" r="6"/><circle cx="70" cy="85" r="6"/></g>';
    } else if (code >= 95) {
      shape += '<path fill="#ffbb12" d="M45 57h23L51 75h11L33 100l9-20H30Z"/>';
    } else if (wet) {
      shape += '<path d="m31 72-6 13m27-9-8 18m28-22-6 13" stroke="#359cf8" stroke-width="8" stroke-linecap="round"/>';
    }
  }
  return `<svg class="weather-icon" aria-hidden="true" viewBox="0 0 100 100">${shape}</svg>`;
}
