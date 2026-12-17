const $ = id => document.getElementById(id);
const bangkok = findThaiCapital('กรุงเทพมหานคร');
const fields = {
  current: 'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code,is_day',
  hourly: 'temperature_2m,precipitation_probability,wind_speed_10m,weather_code,is_day',
  daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
  timezone: 'auto', wind_speed_unit: 'kmh', forecast_days: 7
};
const state = {
  place: bangkok, data: null, unit: 'C', metric: 'temperature_2m',
  firstHour: 0, offline: false
};
let activeRequest;

// API timestamps are local to the requested city. Keep calendar dates independent of the browser's time zone.
function formatDate(iso, options) {
  return new Date(iso.slice(0, 10) + 'T12:00Z').toLocaleDateString('th-TH', { timeZone: 'UTC', ...options });
}

function temperature(celsius) {
  return state.unit === 'C' ? celsius : celsius * 1.8 + 32;
}

function condition(code, day = true) {
  if (code === 0) return 'ท้องฟ้าแจ่มใส';
  if (code === 1) return day ? 'แดดออกเป็นส่วนใหญ่' : 'มีเมฆเล็กน้อย';
  if (code === 2) return 'มีเมฆบางส่วน';
  if (code === 3) return 'เมฆมาก';
  if (code <= 48) return 'มีหมอก';
  if (code <= 57) return 'ฝนปรอย';
  if (code <= 67) return code === 65 ? 'ฝนตกหนัก' : 'ฝนตก';
  if (code <= 77 || code === 85 || code === 86) return 'หิมะตก';
  if (code <= 82) return 'ฝนตกเป็นช่วง ๆ';
  return 'ฝนฟ้าคะนอง';
}

function currentHour(data) {
  return data.hourly.time.indexOf(data.current.time.slice(0, 13) + ':00');
}

function validateForecast(data) {
  if (currentHour(data) < 0 || data.daily.time.length !== fields.forecast_days) {
    throw new Error('Incomplete forecast');
  }
  for (const group of ['current', 'hourly', 'daily']) {
    const series = data[group];
    if (group !== 'current' && !series.time.every(date => /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/.test(date))) {
      throw new Error('Invalid date');
    }
    for (const key of fields[group].split(',')) {
      const values = group === 'current' ? [series[key]] : series[key];
      const valid = value => Number.isFinite(value) || (value === null && key.startsWith('precipitation'));
      if ((group !== 'current' && values.length !== series.time.length) || !values.every(valid)) {
        throw new Error('Invalid weather data: ' + key);
      }
    }
  }
}

function renderCurrent() {
  const { current, hourly } = state.data;
  const hour = currentHour(state.data);
  const time = current.time.slice(11, 16);
  const date = formatDate(current.time, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  $('city-name').textContent = state.place.name;
  $('date-text').textContent = date + '  ·  ' + time + ' น.';
  $('updated').textContent = state.offline ? 'ลองอีกครั้ง' : 'อัปเดตข้อมูล';
  $('main-icon').innerHTML = weatherIcon(current.weather_code, current.is_day);
  $('temp').textContent = Math.round(temperature(current.temperature_2m));
  $('unit').textContent = '°' + state.unit;
  $('description').textContent = condition(current.weather_code, current.is_day);
  $('feels-like').textContent = Math.round(temperature(current.apparent_temperature)) + '°' + state.unit;
  $('humidity').textContent = current.relative_humidity_2m + '%';
  $('wind-speed').textContent = current.wind_speed_10m;
  $('rain-chance').textContent = percent(hourly.precipitation_probability[hour]);
}

function percent(value) {
  return value == null ? '–' : value + '%';
}

function renderDays() {
  const daily = state.data.daily;
  const min = Math.min(...daily.temperature_2m_min);
  const max = Math.max(...daily.temperature_2m_max);
  const scale = 100 / Math.max(max - min, 1);
  const rows = daily.time.map((date, index) => {
    const low = daily.temperature_2m_min[index];
    const high = daily.temperature_2m_max[index];
    const lowLabel = Math.round(temperature(low)) + '°';
    const highLabel = Math.round(temperature(high)) + '°';
    const code = daily.weather_code[index];
    const name = !index && !state.offline ? 'วันนี้' : formatDate(date, { weekday: 'long' }).replace(/^วัน/, '');
    const rain = percent(daily.precipitation_probability_max[index]);
    const button = document.createElement('button');
    button.className = 'day';
    button.dataset.date = date;
    button.setAttribute('aria-label', `${name} ${condition(code)} โอกาสฝน ${rain} ต่ำสุด ${lowLabel} สูงสุด ${highLabel}`);
    button.innerHTML = `
      <span class="day-name">${name}</span>${weatherIcon(code)}
      <span class="rain">${icon('drop')}${rain}</span>
      <span class="low">${lowLabel}</span>
      <span class="bar"><span style="margin-left:${(low - min) * scale}%;width:${(high - low) * scale}%"></span></span>
      <span class="high">${highLabel}</span>`;
    button.addEventListener('click', () => {
      state.firstHour = index === 0 ? currentHour(state.data) :
        state.data.hourly.time.findIndex(time => time.startsWith(date));
      renderHours();
      if (window.matchMedia('(max-width: 820px)').matches) {
        document.querySelector('.hourly').scrollIntoView({ block: 'nearest' });
      }
    });
    return button;
  });
  $('days').replaceChildren(...rows);
}

// Construct a smooth curve between samples without overshooting the measured range.
function plot(heights) {
  const width = heights.length * 100;
  let line = 'M0 ' + heights[0] + ' H50';
  heights.slice(1).forEach((height, index) => {
    const x = (index + 1) * 100;
    line += ` C${x} ${heights[index]} ${x} ${height} ${x + 50} ${height}`;
  });
  line += ' H' + width;
  return `<svg class="plot" aria-hidden="true" viewBox="0 0 ${width} 100" preserveAspectRatio="none">
    <defs>
      <linearGradient id="area" x2="0" y2="1">
        <stop stop-color="#55adff" stop-opacity=".34"/>
        <stop offset="1" stop-color="#55adff" stop-opacity=".02"/>
      </linearGradient>
    </defs>
    <path d="${line} V100 H0Z" fill="url(#area)"/>
    <path d="${line}" stroke="#2883fb" fill="none" stroke-width="3" vector-effect="non-scaling-stroke"/>
  </svg>`;
}

function pageSize() {
  return Math.max(4, Math.min(8, Math.floor($('chart').clientWidth / 64)));
}

function timeRange(start, end) {
  const shortDate = date => formatDate(date, { day: 'numeric', month: 'short' });
  const date = start.slice(0, 10);
  const label = date === state.data.daily.time[0] && !state.offline ? 'วันนี้' : shortDate(start);
  const nextDate = end.startsWith(date) ? '' : shortDate(end) + ' ';
  const unit = state.metric === 'wind_speed_10m' ? ' (กม./ชม.)' : '';
  return label + ' · ' + start.slice(11) + ' – ' + nextDate + end.slice(11) + ' น.' + unit;
}

function renderHours() {
  if (!state.data) return;
  const { hourly, current } = state.data;
  const currentIndex = currentHour(state.data);
  const { metric, firstHour } = state;
  const start = hourly.time[firstHour];
  const times = hourly.time.slice(firstHour, firstHour + pageSize());
  const isTemp = metric === 'temperature_2m';
  const isRain = metric === 'precipitation_probability';
  const values = times.map((_, i) => {
    const index = firstHour + i;
    const value = index === currentIndex && !isRain ? current[metric] : hourly[metric][index];
    return value == null ? null : isTemp ? temperature(value) : value;
  });
  const valid = values.filter(Number.isFinite);
  const min = isRain ? 0 : Math.min(...valid);
  const max = isRain ? 100 : Math.max(...valid);
  const heights = values.map(value => max === min || value == null ? 70 : 86 - (value - min) / (max - min) * 31);
  const slots = times.map((time, i) => {
    const index = firstHour + i;
    const now = !state.offline && index === currentIndex;
    const code = now ? current.weather_code : hourly.weather_code[index];
    const day = now ? current.is_day : hourly.is_day[index];
    const value = values[i];
    const label = value == null ? '–' : isTemp ? Math.round(value) + '°' : isRain ? percent(value) : value;
    const hour = time.slice(11, 16);
    const title = hour + ' น. · ' + condition(code, day);
    const position = `style="top:${heights[i]}%"`;
    return `<div class="hour${now ? ' current' : ''}" title="${title}">
      <span>${now ? 'ตอนนี้' : hour}</span>
      ${weatherIcon(code, day)}
      <span class="value" ${position}>${label}</span>
      ${value == null ? '' : `<span class="point" ${position}></span>`}
    </div>`;
  });
  $('chart').innerHTML = slots.join('') + (valid.length === times.length ? plot(heights) : '');
  const date = start.slice(0, 10);
  $('range').textContent = timeRange(start, times.at(-1));
  $('prev').disabled = firstHour === 0;
  $('next').disabled = firstHour + times.length >= hourly.time.length;
  for (const day of $('days').children) {
    day.setAttribute('aria-pressed', day.dataset.date === date);
  }
}

function renderForecast() {
  if (!state.data) return;
  renderCurrent();
  renderDays();
  renderHours();
}

function updateMap({ latitude: lat, longitude: lon }) {
  const bbox = [lon - 0.12, lat - 0.065, lon + 0.12, lat + 0.065];
  const params = new URLSearchParams({ bbox, layer: 'mapnik', marker: [lat, lon] });
  const base = 'https://www.openstreetmap.org/';
  $('map').src = base + 'export/embed.html?' + params;
  $('map-link').href = base + '?mlat=' + lat + '&mlon=' + lon + '#map=12/' + lat + '/' + lon;
}

async function request(endpoint, params, signal) {
  const response = await fetch(endpoint + '?' + new URLSearchParams(params), { signal });
  if (!response.ok) throw new Error('HTTP ' + response.status);
  return response.json();
}

async function searchCities(query, signal, count) {
  const { results = [] } = await request('https://geocoding-api.open-meteo.com/v1/search',
    { name: query, language: 'th', count }, signal);
  return results.map(({ name, latitude, longitude, admin1, country }) => ({
    name, latitude, longitude, detail: [admin1, country].filter(part => part && part !== name).join(', ')
  }));
}

async function findCity(query, signal) {
  const capital = findThaiCapital(query);
  if (capital) return capital;
  const [city] = await searchCities(query, signal, 1);
  if (!city) throw new RangeError('ไม่พบเมืองนี้ กรุณาตรวจสอบชื่อแล้วลองอีกครั้ง');
  return city;
}

function gpsLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new RangeError('เบราว์เซอร์นี้ไม่รองรับการระบุตำแหน่ง'));
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ name: 'ตำแหน่งของฉัน', latitude: coords.latitude, longitude: coords.longitude }),
      error => reject(new RangeError(error.code === 1 ?
        'กรุณาอนุญาตการเข้าถึงตำแหน่ง หรือค้นหาด้วยชื่อเมือง' : 'หาตำแหน่งไม่ได้ กรุณาลองอีกครั้ง')),
      { timeout: 10000, maximumAge: 60000 }
    );
  });
}

function display(place, data, offline = false) {
  Object.assign(state, { place, data, firstHour: currentHour(data), offline });
  renderForecast();
  updateMap(place);
}

const offlineMessage = 'เชื่อมต่อไม่ได้ กำลังแสดงข้อมูลกรุงเทพฯ ที่บันทึกไว้เมื่อ ' +
  formatDate(bangkokSnapshot.current.time, { dateStyle: 'long' });

async function loadForecast(source) {
  activeRequest?.abort();
  const controller = new AbortController();
  activeRequest = controller;
  const { signal } = controller;
  const timeout = setTimeout(() => controller.abort(), 14000);
  $('refresh').disabled = true;
  $('status').textContent = '';
  try {
    const place = await source(signal);
    if (controller !== activeRequest) return;
    const { latitude, longitude } = place;
    const data = await request('https://api.open-meteo.com/v1/forecast',
      { latitude, longitude, ...fields }, signal);
    if (controller !== activeRequest) return;
    validateForecast(data);
    display(place, data);
  } catch (error) {
    if (controller !== activeRequest) return;
    if (!state.data) display(bangkok, bangkokSnapshot, true);
    $('status').textContent = error instanceof RangeError ? error.message + (state.offline ? ' · ' + offlineMessage : '') :
      state.offline ? offlineMessage : 'อัปเดตไม่สำเร็จ ยังแสดงข้อมูลเดิมอยู่';
    if (!(error instanceof RangeError)) {
      const retry = document.createElement('button');
      retry.textContent = 'ลองอีกครั้ง';
      retry.onclick = () => loadForecast(source);
      $('status').append(retry);
    }
  } finally {
    clearTimeout(timeout);
    if (controller === activeRequest) $('refresh').disabled = false;
  }
}

function setupCitySearch() {
  const form = $('search');
  const input = $('search-input');
  const list = $('city-options');
  const limit = 6;
  let timer, controller;
  let places = [];
  let active = -1;

  function close() {
    clearTimeout(timer);
    controller?.abort();
    places = [];
    active = -1;
    list.hidden = true;
    list.replaceChildren();
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
  }

  function choose(place) {
    input.value = place.name;
    close();
    input.blur();
    loadForecast(() => place);
  }

  function addOptions(cities) {
    for (const city of cities) {
      if (places.length >= limit) break;
      if (places.some(p => p.latitude === city.latitude && p.longitude === city.longitude)) continue;
      const option = document.createElement('li');
      option.id = 'city-option-' + places.length;
      option.setAttribute('role', 'option');
      option.setAttribute('aria-selected', 'false');
      option.innerHTML = icon('pin');
      const detail = document.createElement('small');
      detail.textContent = city.detail;
      option.append(city.name, detail);
      option.addEventListener('click', () => choose(city));
      places.push(city);
      list.append(option);
    }
    list.hidden = !places.length;
    input.setAttribute('aria-expanded', String(!list.hidden));
  }

  function suggest() {
    close();
    const query = input.value.trim();
    if (!query) return;
    addOptions(suggestThaiCapitals(query));
    if (places.length === limit || query.length < 3 || findThaiCapital(query)) return;

    // Keep local suggestions available while looking up other towns and international cities.
    controller = new AbortController();
    const { signal } = controller;
    timer = setTimeout(async () => {
      try {
        const cities = await searchCities(query, signal, limit);
        if (!signal.aborted) addOptions(cities);
      } catch {
        // Submitting the form still works and reports connection errors.
      }
    }, 300);
  }

  input.addEventListener('input', suggest);
  input.addEventListener('focus', suggest);
  list.addEventListener('mousedown', event => event.preventDefault());
  form.addEventListener('focusout', event => {
    if (!form.contains(event.relatedTarget)) close();
  });
  input.addEventListener('keydown', event => {
    if (event.isComposing) return;
    if (event.key === 'Escape' && !list.hidden) {
      event.preventDefault();
      close();
      return;
    }
    if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    if (list.hidden) suggest();
    if (!places.length) return;
    const down = event.key === 'ArrowDown';
    const previous = list.children[active];
    previous?.setAttribute('aria-selected', 'false');
    active = down ? (active + 1) % places.length : active <= 0 ? places.length - 1 : active - 1;
    const option = list.children[active];
    option.setAttribute('aria-selected', 'true');
    input.setAttribute('aria-activedescendant', option.id);
    option.scrollIntoView({ block: 'nearest' });
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    const query = input.value.trim();
    if (!query) return;
    const choice = places[active] ?? places[0];
    if (choice) return choose(choice);
    close();
    loadForecast(signal => findCity(query, signal));
  });
}

setupCitySearch();
$('gps').addEventListener('click', () => loadForecast(gpsLocation));
$('refresh').addEventListener('click', () => loadForecast(() => state.place));

function bindToggle(id, key, render) {
  const buttons = $(id).querySelectorAll('button');
  for (const button of buttons) {
    button.addEventListener('click', () => {
      state[key] = button.dataset[key];
      for (const option of buttons) option.setAttribute('aria-pressed', option === button);
      render();
    });
  }
}
bindToggle('units', 'unit', renderForecast);
bindToggle('metrics', 'metric', renderHours);

$('prev').addEventListener('click', () => {
  state.firstHour = Math.max(0, state.firstHour - pageSize());
  renderHours();
});
$('next').addEventListener('click', () => {
  if (!state.data) return;
  state.firstHour = Math.min(state.data.hourly.time.length - pageSize(), state.firstHour + pageSize());
  renderHours();
});

new ResizeObserver(renderHours).observe($('chart'));
loadForecast(() => bangkok);
