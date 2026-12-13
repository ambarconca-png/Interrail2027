/* Interrail 2027 – Reise-App
   Alle Daten liegen im localStorage des Geräts. Über "Infos → Daten teilen"
   lassen sie sich exportieren und auf einem anderen Handy importieren. */
'use strict';

const STORAGE_KEY = 'interrail2027-data';
const uid = () => Math.random().toString(36).slice(2, 10);

/* ---------- Startdaten ---------- */
const DATA_VERSION = 2;
const emptyStay = () => ({ name: '', address: '', link: '', price: '', checkin: '', booked: false, notes: '' });

function defaultData() {
  const bern = uid(), berlin = uid(), danzig = uid(), breslau = uid(), prag = uid(), bernBack = uid();
  const act = (stopId, title, cat, notes = '') => ({ id: uid(), stopId, title, cat, date: '', done: false, notes, link: '' });
  const item = (text, who = 'Beide') => ({ id: uid(), text, done: false, who });
  const list = (name, texts) => ({ id: uid(), name, items: texts.map((t) => item(t)) });
  return {
    version: DATA_VERSION,
    trip: { name: 'Interrail 2027', start: '2027-01-02', end: '2027-01-16', travelers: ['Ambar', 'Dällen'] },
    stops: [
      { id: bern, city: 'Bern', flag: '🇨🇭', home: true, arrive: '', depart: '2027-01-02', stay: emptyStay(), notes: 'Start 🚀' },
      { id: berlin, city: 'Berlin', flag: '🇩🇪', arrive: '2027-01-02', depart: '2027-01-06', stay: emptyStay(), notes: '' },
      { id: danzig, city: 'Danzig (Gdańsk)', flag: '🇵🇱', arrive: '2027-01-06', depart: '2027-01-10', stay: emptyStay(), notes: '' },
      { id: breslau, city: 'Breslau (Wrocław)', flag: '🇵🇱', arrive: '2027-01-10', depart: '2027-01-13', stay: emptyStay(), notes: '' },
      { id: prag, city: 'Prag (Praha)', flag: '🇨🇿', arrive: '2027-01-13', depart: '2027-01-15', stay: emptyStay(), notes: '' },
      { id: bernBack, city: 'Bern', flag: '🇨🇭', home: true, arrive: '2027-01-16', depart: '', stay: emptyStay(), notes: 'Wieder zu Hause 🏠' },
    ],
    legs: [
      { id: uid(), fromId: bern, toId: berlin, date: '2027-01-02', dep: '', arr: '', train: 'Bern → Basel SBB → Berlin Hbf', booked: false,
        notes: 'Tagesverbindung ab Basel SBB um 10:16 oder 12:16 – noch entscheiden.' },
      { id: uid(), fromId: berlin, toId: danzig, date: '2027-01-06', dep: '14:50', arr: '20:24', train: 'Berlin Hbf → Gdańsk Główny', booked: false,
        notes: 'Direkt, ca. 5 h 34 min. Reservierung prüfen (in polnischen IC-Zügen Pflicht).' },
      { id: uid(), fromId: danzig, toId: breslau, date: '2027-01-10', dep: '12:30', arr: '16:47', train: 'Gdańsk Główny → Wrocław Główny', booked: false,
        notes: 'Direkt, ca. 4 h 17 min. PKP Intercity: Reservierung Pflicht.' },
      { id: uid(), fromId: breslau, toId: prag, date: '2027-01-13', dep: '09:13', arr: '13:14', train: 'Wrocław Główny → Praha hl. n.', booked: false,
        notes: 'Direkt, ca. 4 h.' },
      { id: uid(), fromId: prag, toId: bernBack, date: '2027-01-15', dep: '18:31', arr: '08:21', train: 'Nachtzug Praha hl. n. → Basel SBB', booked: false,
        notes: 'Ca. 13 h 50 min, Reservierung erforderlich. Am 16.1. weiter Basel → Bern.' },
    ],
    activities: [
      act(berlin, 'Gut essen gehen', 'Essen & Trinken'),
      act(danzig, 'Die Werft besichtigen', 'Sightseeing', 'Gleich daneben: Europäisches Solidarność-Zentrum.'),
      act(danzig, 'Pierogi essen', 'Essen & Trinken'),
      act(danzig, 'Wellness / Spa', 'Wellness', 'Stadt noch offen – unter „Wo?“ verschieben.'),
      act(breslau, 'Gut essen gehen', 'Essen & Trinken'),
      act(prag, 'Gut essen gehen', 'Essen & Trinken'),
    ],
    lists: [
      list('To-dos', [
        'Interrail Global Pass kaufen',
        'Rail-Planner-App installieren & Pass hinzufügen',
        'Reservierung Berlin → Danzig prüfen',
        'Reservierung Danzig → Breslau (Pflicht)',
        'Nachtzug Prag → Basel reservieren (Pflicht)',
        'Entscheiden: ab Basel 10:16 oder 12:16',
        'Unterkunft Berlin buchen',
        'Unterkunft Danzig buchen',
        'Unterkunft Breslau buchen',
        'Unterkunft Prag buchen',
      ]),
      list('Packliste', [
        'ID / Reisepass', 'Reiseticket', 'Handy', 'Portemonnaie',
        'Regenjacke / Jacke', 'Regenschirm', 'Sonnenbrille', 'Brille',
        'Schuhe', 'Hausschuhe', 'Lange Hosen 2×', 'Oberteile 4×', 'Pullover 2×',
        'Unterwäsche 4×', 'Socken 4×', 'Halstuch', 'Buchtäschli / Tasche',
        'Stift', 'Teeflasche', 'Tee',
        'Laptop', 'Ladekabel Laptop', 'Powerbank', 'Kopfhörer',
      ]),
      list('Necessaire', [
        'Zahnpasta & Zahnbürstli', 'Tageslinsen', 'Desinfektionsmittel', 'Feuchttücher',
        'Pinzette', 'Öl', 'Bürste', 'Lippenpomade', 'Medis',
      ]),
    ],
    settings: { rates: { CHF: 0.93, PLN: 4.25, CZK: 25 } },
  };
}

/* ---------- Speicher ---------- */
let data = load();
function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const d = JSON.parse(raw);
      if ((d.version || 1) >= DATA_VERSION) return d;
    }
  } catch (e) { console.warn('Konnte Daten nicht laden', e); }
  return defaultData();
}
function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

/* Wer benutzt dieses Handy? Wird nur lokal gespeichert, nicht exportiert. */
const ME_KEY = 'interrail2027-me';
const getMe = () => localStorage.getItem(ME_KEY) || '';
const setMe = (name) => localStorage.setItem(ME_KEY, name);

/* ---------- Helfer ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nl2br = (s) => esc(s).replace(/\n/g, '<br>');
const safeUrl = (u) => /^https?:\/\//i.test(u || '') ? u : '';

function fmtDate(iso, withWeekday = true) {
  if (!iso) return '';
  const d = new Date(iso + 'T12:00:00');
  if (isNaN(d)) return iso;
  return d.toLocaleDateString('de-DE', withWeekday ? { weekday: 'short', day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' });
}
function nights(a, b) {
  if (!a || !b) return null;
  const n = Math.round((new Date(b) - new Date(a)) / 86400000);
  return n >= 0 ? n : null;
}
const stopById = (id) => data.stops.find((s) => s.id === id);
const stopName = (id) => stopById(id)?.city || '?';

/* ---------- Kopfzeile ---------- */
function renderHeader() {
  $('#trip-name').textContent = data.trip.name || 'Interrail 2027';
  const cities = data.stops.map((s) => s.city.replace(/\s*\(.*\)/, '')).join(' → ');
  const range = data.trip.start ? `${fmtDate(data.trip.start, false)}${data.trip.end ? ' – ' + fmtDate(data.trip.end, false) : ''}` : 'Datum noch offen';
  $('#trip-sub').textContent = `${cities} · ${range}`;

  const cd = $('#countdown');
  cd.textContent = '';
  if (data.trip.start) {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const start = new Date(data.trip.start + 'T00:00:00');
    const end = data.trip.end ? new Date(data.trip.end + 'T00:00:00') : null;
    const diff = Math.round((start - today) / 86400000);
    if (diff > 1) cd.textContent = `⏳ Noch ${diff} Tage bis zur Abfahrt`;
    else if (diff === 1) cd.textContent = '⏳ Morgen geht’s los!';
    else if (diff === 0) cd.textContent = '🎉 Heute geht’s los!';
    else if (!end || today <= end) cd.textContent = `🚆 Reisetag ${1 - diff}`;
  }
}

/* ---------- Ablauf ---------- */
function renderAblauf() {
  const parts = [];
  data.stops.forEach((s, i) => {
    const n = nights(s.arrive, s.depart);
    const st = s.stay || {};
    const acts = data.activities.filter((a) => a.stopId === s.id);
    const done = acts.filter((a) => a.done).length;
    const dates = [s.arrive && `an ${fmtDate(s.arrive)}`, s.depart && `ab ${fmtDate(s.depart)}`, n != null && `${n} ${n === 1 ? 'Nacht' : 'Nächte'}`].filter(Boolean).join(' · ');

    parts.push(`
      <article class="card stop">
        <div class="row between">
          <div class="row"><span class="flag">${esc(s.flag)}</span>
            <div><h3>${esc(s.city)}</h3><div class="stop-dates">${dates || 'Daten noch offen'}</div></div>
          </div>
          <button class="btn small ghost" data-edit-stop="${s.id}">Bearbeiten</button>
        </div>
        ${s.notes ? `<p class="small">${nl2br(s.notes)}</p>` : ''}
        ${s.home && !st.name ? '' : `
        <div class="sub-block" data-edit-stay="${s.id}" style="cursor:pointer">
          <div class="label">Unterkunft</div>
          ${st.name ? `
            <div class="row between"><strong>${esc(st.name)}</strong>
              <span class="badge ${st.booked ? 'ok' : 'open'}">${st.booked ? 'gebucht' : 'offen'}</span></div>
            ${st.address ? `<div class="small">📍 <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(st.address)}" target="_blank" rel="noopener">${esc(st.address)}</a></div>` : ''}
            <div class="muted small">${[st.checkin && 'Check-in ' + esc(st.checkin), st.price && esc(st.price)].filter(Boolean).join(' · ')}</div>
            ${safeUrl(st.link) ? `<div class="small"><a href="${esc(st.link)}" target="_blank" rel="noopener">Buchung öffnen ↗</a></div>` : ''}
            ${st.notes ? `<div class="small">${nl2br(st.notes)}</div>` : ''}
          ` : `<span class="muted small">+ Unterkunft eintragen</span>`}
        </div>`}
        ${s.home && acts.length === 0 ? '' : `
        <div class="sub-block">
          <div class="label">Unternehmungen</div>
          <button class="linkish small" data-goto-acts="${s.id}">${acts.length ? `${done}/${acts.length} erledigt – ansehen →` : '+ Ideen sammeln'}</button>
        </div>`}
      </article>`);

    const next = data.stops[i + 1];
    if (next) {
      const leg = data.legs.find((l) => l.fromId === s.id && l.toId === next.id);
      if (leg) {
        const times = [leg.dep, leg.arr && (leg.arr + (leg.dep && leg.arr < leg.dep ? ' (+1 Tag)' : ''))].filter(Boolean).join(' – ');
        parts.push(`
          <div class="leg" data-edit-leg="${leg.id}">
            <div class="row between">
              <span class="train">${esc(leg.train || 'Zug noch offen')}</span>
              <span class="badge ${leg.booked ? 'ok' : 'open'}">${leg.booked ? 'reserviert' : 'nicht reserviert'}</span>
            </div>
            <div class="muted small">${esc(stopName(leg.fromId).replace(/\s*\(.*\)/, ''))} → ${esc(stopName(leg.toId).replace(/\s*\(.*\)/, ''))}${leg.date ? ' · ' + fmtDate(leg.date) : ''}${times ? ' · ' + esc(times) : ''}</div>
            ${leg.notes ? `<div class="small">${nl2br(leg.notes)}</div>` : ''}
          </div>`);
      } else {
        parts.push(`<div class="leg add" data-add-leg="${s.id}|${next.id}">+ Zugverbindung eintragen</div>`);
      }
    }
  });

  return `
    ${parts.join('')}
    <div class="row" style="gap:8px; margin-top:8px">
      <button class="btn primary" id="add-stop">+ Station hinzufügen</button>
    </div>`;
}

function bindAblauf() {
  document.querySelectorAll('[data-edit-stop]').forEach((b) => b.onclick = () => editStop(b.dataset.editStop));
  document.querySelectorAll('[data-edit-stay]').forEach((b) => b.onclick = () => editStay(b.dataset.editStay));
  document.querySelectorAll('[data-edit-leg]').forEach((b) => b.onclick = () => editLeg(b.dataset.editLeg));
  document.querySelectorAll('[data-add-leg]').forEach((b) => b.onclick = () => {
    const [fromId, toId] = b.dataset.addLeg.split('|');
    editLeg(null, { fromId, toId });
  });
  document.querySelectorAll('[data-goto-acts]').forEach((b) => b.onclick = () => { actFilter = b.dataset.gotoActs; show('unternehmungen'); });
  $('#add-stop').onclick = () => editStop(null);
}

function editStop(id) {
  const s = id ? stopById(id) : { city: '', flag: '', arrive: '', depart: '', notes: '' };
  const idx = id ? data.stops.indexOf(s) : -1;
  openForm(id ? s.city : 'Neue Station', [
    { key: 'city', label: 'Stadt', required: true },
    { key: 'flag', label: 'Flagge / Emoji', placeholder: '🇵🇱' },
    { row: [{ key: 'arrive', label: 'Ankunft', type: 'date' }, { key: 'depart', label: 'Abreise', type: 'date' }] },
    { key: 'notes', label: 'Notizen', type: 'textarea' },
    ...(id ? [{ key: '_pos', label: 'Position in der Route', type: 'select',
      options: data.stops.map((_, i) => ({ value: String(i), label: `${i + 1}.` })) }] : []),
  ], { ...s, _pos: String(idx) }, (v) => {
    if (id) {
      Object.assign(s, { city: v.city, flag: v.flag, arrive: v.arrive, depart: v.depart, notes: v.notes });
      const newPos = Number(v._pos);
      if (newPos !== idx) { data.stops.splice(idx, 1); data.stops.splice(newPos, 0, s); }
    } else {
      data.stops.push({ id: uid(), city: v.city, flag: v.flag, arrive: v.arrive, depart: v.depart, notes: v.notes,
        stay: { name: '', address: '', link: '', price: '', checkin: '', booked: false, notes: '' } });
    }
  }, id ? () => {
    if (!confirm(`${s.city} mit Unterkunft und Unternehmungen löschen?`)) return false;
    data.stops = data.stops.filter((x) => x.id !== id);
    data.legs = data.legs.filter((l) => l.fromId !== id && l.toId !== id);
    data.activities = data.activities.filter((a) => a.stopId !== id);
  } : null);
}

function editStay(stopId) {
  const s = stopById(stopId);
  s.stay = s.stay || {};
  openForm(`Unterkunft in ${s.city}`, [
    { key: 'name', label: 'Name', placeholder: 'z. B. Hostel …' },
    { key: 'address', label: 'Adresse' },
    { row: [{ key: 'checkin', label: 'Check-in ab', placeholder: '15:00' }, { key: 'price', label: 'Preis', placeholder: '60 € / Nacht' }] },
    { key: 'link', label: 'Link zur Buchung', type: 'url', placeholder: 'https://…' },
    { key: 'booked', label: 'Gebucht', type: 'checkbox' },
    { key: 'notes', label: 'Notizen (Buchungsnr., Code fürs Tor …)', type: 'textarea' },
  ], s.stay, (v) => { Object.assign(s.stay, v); }, s.stay.name ? () => {
    s.stay = { name: '', address: '', link: '', price: '', checkin: '', booked: false, notes: '' };
  } : null);
}

function editLeg(id, preset) {
  const leg = id ? data.legs.find((l) => l.id === id) : { ...preset, date: '', dep: '', arr: '', train: '', booked: false, notes: '' };
  openForm(`${stopName(leg.fromId)} → ${stopName(leg.toId)}`, [
    { key: 'train', label: 'Zug / Verbindung', placeholder: 'z. B. EC 41 oder „Bus + Zug“' },
    { key: 'date', label: 'Datum', type: 'date' },
    { row: [{ key: 'dep', label: 'Abfahrt', type: 'time' }, { key: 'arr', label: 'Ankunft', type: 'time' }] },
    { key: 'booked', label: 'Platz reserviert', type: 'checkbox' },
    { key: 'notes', label: 'Notizen (Gleis, Wagen/Platz, Umstieg …)', type: 'textarea' },
  ], leg, (v) => {
    Object.assign(leg, v);
    if (!id) data.legs.push({ id: uid(), ...leg });
  }, id ? () => { data.legs = data.legs.filter((l) => l.id !== id); } : null);
}

/* ---------- Unternehmungen ---------- */
let actFilter = 'all';
const CATS = ['Sightseeing', 'Museum', 'Essen & Trinken', 'Wellness', 'Workshop / Kurs', 'Abends', 'Ausflug', 'Sonstiges'];

/* Überraschungen: Inhalt wird verschlüsselt-ähnlich (Base64) abgelegt, damit er
   in der Exportdatei nicht direkt lesbar ist. Kein echter Schutz – aber
   genug, damit man nicht aus Versehen etwas sieht. */
const encodeSecret = (obj) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(obj))));
const decodeSecret = (s) => {
  try { return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)))); }
  catch { return { title: '', notes: '', link: '' }; }
};
const content = (a) => a.surprise ? decodeSecret(a.secret) : { title: a.title, notes: a.notes, link: a.link };
const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const isRevealDay = (a) => !a.surprise.reveal || todayISO() >= a.surprise.reveal;
/* 'open'    → normal anzeigen
   'giver'   → normal anzeigen, mit Hinweis „geheim für …“
   'wrapped' → Empfänger, Tag ist da: auspacken
   'locked'  → Empfänger (oder unbekannt), noch zu früh */
function surpriseState(a) {
  if (!a.surprise) return 'open';
  const me = getMe();
  if (me && me !== a.surprise.for) return 'giver';
  if (a.surprise.opened) return 'open';
  if (me && isRevealDay(a)) return 'wrapped';
  return 'locked';
}

function renderActItem(a) {
  const st = surpriseState(a);
  const s = a.surprise;
  if (st === 'locked' || st === 'wrapped') {
    return `
      <div class="gift ${st}">
        <div class="gift-icon">🎁</div>
        <div class="gift-text">
          <div class="title">Überraschung von ${esc(s.from || 'jemandem')}</div>
          ${s.teaser ? `<div class="small">${nl2br(s.teaser)}</div>` : ''}
          ${a.date ? `<div class="small">📅 ${fmtDate(a.date)}</div>` : ''}
          ${st === 'locked'
            ? `<div class="small muted">${getMe() ? `Lässt sich am ${fmtDate(s.reveal)} öffnen.` : 'Wähle unter Infos aus, wer du bist.'}</div>`
            : `<button class="btn primary small" data-unwrap="${a.id}" style="margin-top:6px">Auspacken!</button>`}
        </div>
      </div>`;
  }
  const c = content(a);
  return `
    <div class="check-item ${a.done ? 'done' : ''}">
      <input type="checkbox" data-toggle-act="${a.id}" ${a.done ? 'checked' : ''} aria-label="erledigt">
      <div class="text" data-edit-act="${a.id}">
        <div class="title">${esc(c.title)}</div>
        <div class="row" style="flex-wrap:wrap; gap:6px; margin-top:2px">
          ${st === 'giver' ? `<span class="badge gift-badge">🎁 geheim für ${esc(s.for)}${s.reveal && !isRevealDay(a) ? ' bis ' + fmtDate(s.reveal, false) : ''}</span>` : ''}
          ${s && st === 'open' ? `<span class="badge gift-badge">🎁 von ${esc(s.from)}</span>` : ''}
          ${a.cat ? `<span class="badge cat">${esc(a.cat)}</span>` : ''}
          ${a.date ? `<span class="muted small">${fmtDate(a.date)}</span>` : ''}
        </div>
        ${c.notes ? `<div class="muted small">${nl2br(c.notes)}</div>` : ''}
        ${safeUrl(c.link) ? `<a class="small" href="${esc(c.link)}" target="_blank" rel="noopener">Link ↗</a>` : ''}
      </div>
    </div>`;
}

function renderUnternehmungen() {
  const stops = data.stops.filter((s) => !s.home || data.activities.some((a) => a.stopId === s.id));
  if (actFilter !== 'all' && !stopById(actFilter)) actFilter = 'all';
  const chips = [`<button class="chip ${actFilter === 'all' ? 'active' : ''}" data-filter="all">Alle</button>`,
    ...stops.map((s) => `<button class="chip ${actFilter === s.id ? 'active' : ''}" data-filter="${s.id}">${esc(s.flag)} ${esc(s.city.replace(/\s*\(.*\)/, ''))}</button>`)].join('');

  const groups = stops.filter((s) => actFilter === 'all' || s.id === actFilter).map((s) => {
    const acts = data.activities.filter((a) => a.stopId === s.id)
      .sort((a, b) => a.done - b.done || (a.date || '9').localeCompare(b.date || '9'));
    return `
      <div class="section-title"><h2>${esc(s.flag)} ${esc(s.city)}</h2>
        <button class="btn small ghost" data-add-act="${s.id}">+ Idee</button></div>
      <div class="card">
        ${acts.length ? acts.map(renderActItem).join('') : '<div class="empty">Noch keine Ideen.</div>'}
      </div>`;
  }).join('');

  return `<div class="chips">${chips}</div>${groups || '<div class="empty">Noch keine Unternehmungen eingetragen.</div>'}`;
}

function bindUnternehmungen() {
  document.querySelectorAll('[data-filter]').forEach((b) => b.onclick = () => { actFilter = b.dataset.filter; render(); });
  document.querySelectorAll('[data-add-act]').forEach((b) => b.onclick = () => editAct(null, b.dataset.addAct));
  document.querySelectorAll('[data-edit-act]').forEach((b) => b.onclick = () => editAct(b.dataset.editAct));
  document.querySelectorAll('[data-toggle-act]').forEach((b) => b.onchange = () => {
    const a = data.activities.find((x) => x.id === b.dataset.toggleAct);
    a.done = b.checked; save(); render();
  });
  document.querySelectorAll('[data-unwrap]').forEach((b) => b.onclick = () => {
    const a = data.activities.find((x) => x.id === b.dataset.unwrap);
    a.surprise.opened = true; save(); render();
    confetti();
  });
}

function confetti() {
  const box = document.createElement('div');
  box.className = 'confetti';
  const bits = ['🎉', '✨', '🎁', '❤️', '🚆', '⭐'];
  for (let i = 0; i < 40; i++) {
    const s = document.createElement('span');
    s.textContent = bits[i % bits.length];
    s.style.left = Math.random() * 100 + 'vw';
    s.style.animationDelay = Math.random() * 0.6 + 's';
    s.style.fontSize = 16 + Math.random() * 20 + 'px';
    box.appendChild(s);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 3500);
}

function editAct(id, stopId) {
  const me = getMe();
  const others = data.trip.travelers.filter((t) => t !== me);
  const a = id ? data.activities.find((x) => x.id === id)
    : { stopId, title: '', cat: 'Sightseeing', date: '', notes: '', link: '', done: false };
  const c = content(a);
  const s = a.surprise || {};
  const values = { ...a, ...c, isSurprise: !!a.surprise, sFor: s.for || others[0] || '', sReveal: s.reveal || '2026-12-24', sTeaser: s.teaser || '' };

  openForm(id ? 'Unternehmung' : 'Neue Unternehmung', [
    { key: 'title', label: 'Was?', required: true },
    { key: 'stopId', label: 'Wo?', type: 'select', options: data.stops.map((x) => ({ value: x.id, label: x.city })) },
    { row: [{ key: 'cat', label: 'Kategorie', type: 'select', options: CATS.map((x) => ({ value: x, label: x })) },
            { key: 'date', label: 'Geplant am', type: 'date' }] },
    { key: 'link', label: 'Link', type: 'url', placeholder: 'https://…' },
    { key: 'notes', label: 'Notizen (Öffnungszeiten, Preis …)', type: 'textarea' },
    { key: 'done', label: 'Erledigt', type: 'checkbox' },
    { key: 'isSurprise', label: '🎁 Als Überraschung verstecken', type: 'checkbox', group: 'gift' },
    { row: [{ key: 'sFor', label: 'Für', type: 'select', options: data.trip.travelers.map((t) => ({ value: t, label: t })) },
            { key: 'sReveal', label: 'Öffnen ab', type: 'date' }], group: 'gift-detail' },
    { key: 'sTeaser', label: 'Hinweis, den man vorher schon sieht (optional)', placeholder: 'z. B. „Zieh bequeme Kleider an“', group: 'gift-detail' },
  ], values, (v) => {
    const target = id ? a : { id: uid() };
    Object.assign(target, { stopId: v.stopId, cat: v.cat, date: v.date, done: v.done });
    const inner = { title: v.title, notes: v.notes, link: v.link };
    if (v.isSurprise) {
      target.surprise = { ...(a.surprise || {}), for: v.sFor, from: a.surprise?.from || me || 'jemandem', reveal: v.sReveal, teaser: v.sTeaser, opened: false };
      target.secret = encodeSecret(inner);
      Object.assign(target, { title: '', notes: '', link: '' });
    } else {
      delete target.surprise; delete target.secret;
      Object.assign(target, inner);
    }
    if (!id) data.activities.push(target);
  }, id ? () => { data.activities = data.activities.filter((x) => x.id !== id); } : null);

  // Geschenk-Felder nur zeigen, wenn die Checkbox aktiv ist
  const cb = document.querySelector('#modal-fields input[name=isSurprise]');
  const toggle = () => document.querySelectorAll('#modal-fields [data-group="gift-detail"]').forEach((el) => el.style.display = cb.checked ? '' : 'none');
  cb.onchange = toggle; toggle();
}

/* ---------- Listen ---------- */
function renderListen() {
  const travelers = data.trip.travelers;
  return data.lists.map((l) => {
    const done = l.items.filter((i) => i.done).length;
    const pct = l.items.length ? Math.round((done / l.items.length) * 100) : 0;
    return `
      <div class="section-title"><h2>${esc(l.name)}</h2>
        <button class="btn small ghost" data-edit-list="${l.id}">✎</button></div>
      <div class="card">
        <div class="muted small">${done} von ${l.items.length} erledigt</div>
        <div class="progress"><div style="width:${pct}%"></div></div>
        ${l.items.map((i) => `
          <div class="check-item ${i.done ? 'done' : ''}">
            <input type="checkbox" data-toggle-item="${l.id}|${i.id}" ${i.done ? 'checked' : ''} aria-label="erledigt">
            <div class="text" data-edit-item="${l.id}|${i.id}">
              <div class="title">${esc(i.text)}</div>
              ${i.who && i.who !== 'Beide' ? `<div class="who">👤 ${esc(i.who)}</div>` : ''}
            </div>
          </div>`).join('')}
        <form class="quick-add" data-quick-add="${l.id}">
          <input placeholder="Neuer Eintrag …" aria-label="Neuer Eintrag">
          <select aria-label="Wer?" style="width:auto">${['Beide', ...travelers].map((t) => `<option>${esc(t)}</option>`).join('')}</select>
          <button class="btn primary" type="submit">+</button>
        </form>
      </div>`;
  }).join('') + `<button class="btn ghost" id="add-list" style="width:100%">+ Neue Liste</button>`;
}

function bindListen() {
  document.querySelectorAll('[data-toggle-item]').forEach((b) => b.onchange = () => {
    const [lid, iid] = b.dataset.toggleItem.split('|');
    const it = data.lists.find((l) => l.id === lid).items.find((i) => i.id === iid);
    it.done = b.checked; save(); render();
  });
  document.querySelectorAll('[data-edit-item]').forEach((b) => b.onclick = () => {
    const [lid, iid] = b.dataset.editItem.split('|');
    const list = data.lists.find((l) => l.id === lid);
    const it = list.items.find((i) => i.id === iid);
    openForm('Eintrag', [
      { key: 'text', label: 'Text', required: true },
      { key: 'who', label: 'Wer kümmert sich?', type: 'select', options: ['Beide', ...data.trip.travelers].map((t) => ({ value: t, label: t })) },
      { key: 'done', label: 'Erledigt', type: 'checkbox' },
    ], it, (v) => Object.assign(it, v), () => { list.items = list.items.filter((i) => i.id !== iid); });
  });
  document.querySelectorAll('[data-quick-add]').forEach((f) => f.onsubmit = (e) => {
    e.preventDefault();
    const input = f.querySelector('input');
    const text = input.value.trim();
    if (!text) return;
    data.lists.find((l) => l.id === f.dataset.quickAdd).items.push({ id: uid(), text, done: false, who: f.querySelector('select').value });
    save(); render();
    $(`[data-quick-add="${f.dataset.quickAdd}"] input`)?.focus();
  });
  document.querySelectorAll('[data-edit-list]').forEach((b) => b.onclick = () => {
    const list = data.lists.find((l) => l.id === b.dataset.editList);
    openForm('Liste', [{ key: 'name', label: 'Name', required: true }], list, (v) => { list.name = v.name; }, () => {
      if (!confirm(`Liste „${list.name}“ komplett löschen?`)) return false;
      data.lists = data.lists.filter((l) => l !== list);
    });
  });
  $('#add-list').onclick = () => openForm('Neue Liste', [{ key: 'name', label: 'Name', required: true, placeholder: 'z. B. Einkaufsliste' }], {}, (v) => {
    data.lists.push({ id: uid(), name: v.name, items: [] });
  });
}

/* ---------- Infos ---------- */
const PHRASES = [
  ['Hallo / Guten Tag', 'Dzień dobry', 'Dobrý den'],
  ['Hoi / Tschüss (locker)', 'Cześć', 'Ahoj'],
  ['Danke', 'Dziękuję', 'Děkuji'],
  ['Bitte', 'Proszę', 'Prosím'],
  ['Ja / Nein', 'Tak / Nie', 'Ano / Ne'],
  ['Entschuldigung', 'Przepraszam', 'Promiňte'],
  ['Die Rechnung, bitte', 'Poproszę rachunek', 'Účet, prosím'],
  ['Lecker!', 'Pyszne!', 'Výborné!'],
  ['Prost!', 'Na zdrowie!', 'Na zdraví!'],
  ['Bahnhof', 'Dworzec', 'Nádraží'],
  ['Gleis', 'Peron / Tor', 'Nástupiště / Kolej'],
];
const CURRENCIES = [
  { code: 'CHF', sym: 'Fr.', name: 'Franken' },
  { code: 'EUR', sym: '€', name: 'Euro' },
  { code: 'PLN', sym: 'zł', name: 'Złoty' },
  { code: 'CZK', sym: 'Kč', name: 'Kronen' },
];

function renderInfos() {
  const r = data.settings.rates;
  const me = getMe();
  return `
    <div class="section-title"><h2>👤 Dieses Handy</h2></div>
    <div class="card row between">
      <span>Gehört: <strong>${esc(me || 'noch nicht ausgewählt')}</strong></span>
      <button class="btn small ghost" id="who">Ändern</button>
    </div>

    <div class="section-title"><h2>💱 Währungsrechner</h2></div>
    <div class="card">
      <div class="conv">
        <input type="number" inputmode="decimal" id="amount" value="10" aria-label="Betrag">
        <select id="from-cur" aria-label="Währung" style="width:auto">${CURRENCIES.map((c) => `<option value="${c.code}">${c.code}</option>`).join('')}</select>
      </div>
      <div id="conv-out" class="conv-out"></div>
      <div class="muted small" style="margin-top:10px">Kurse für 1 € (ungefähr, vor der Reise anpassen):</div>
      <div class="grid3" style="margin-top:6px">
        <label class="field">Franken<input type="number" step="0.01" data-rate="CHF" value="${r.CHF}"></label>
        <label class="field">Złoty<input type="number" step="0.01" data-rate="PLN" value="${r.PLN}"></label>
        <label class="field">Kronen<input type="number" step="0.1" data-rate="CZK" value="${r.CZK}"></label>
      </div>
    </div>

    <div class="section-title"><h2>🗣️ Mini-Sprachführer</h2></div>
    <div class="card">
      <table class="phrases"><thead><tr><th>Deutsch</th><th>🇵🇱 Polnisch</th><th>🇨🇿 Tschechisch</th></tr></thead>
      <tbody>${PHRASES.map((p) => `<tr><td>${p[0]}</td><td>${p[1]}</td><td>${p[2]}</td></tr>`).join('')}</tbody></table>
    </div>

    <div class="section-title"><h2>🚆 Interrail-Tipps</h2></div>
    <div class="card">
      <ul class="tips">
        <li>Den Mobile Pass in der <strong>Rail-Planner-App</strong> vor der ersten Fahrt aktivieren und jede Fahrt dort eintragen.</li>
        <li>Im Wohnsitzland (Schweiz) deckt der Global Pass nur <strong>eine Fahrt hinaus und eine zurück</strong> ab – also Bern → Basel am 2.1. und Basel → Bern am 16.1.</li>
        <li>In Polen brauchen Fernzüge von PKP Intercity (EIP, EIC, IC, TLK) eine <strong>Platzreservierung</strong>.</li>
        <li>Nachtzüge: Liege- oder Schlafwagen immer reservieren, früh buchen.</li>
        <li>Im Januar wird es in Danzig schon gegen 16 Uhr dunkel – Sightseeing lieber früh starten.</li>
        <li>Notruf in der ganzen EU: <strong>112</strong>.</li>
      </ul>
    </div>

    <div class="section-title"><h2>🔄 Daten teilen &amp; sichern</h2></div>
    <div class="card">
      <p class="small" style="margin-top:0">Die Daten liegen nur auf diesem Gerät. Exportiere sie, um sie an deine Reisebegleitung zu schicken oder als Backup zu sichern. Beim Import werden die Daten auf diesem Gerät ersetzt.</p>
      <div class="row" style="flex-wrap:wrap">
        <button class="btn primary" id="export">Exportieren / teilen</button>
        <button class="btn ghost" id="import">Importieren</button>
        <input type="file" id="import-file" accept="application/json,.json" hidden>
      </div>
      <div style="margin-top:14px"><button class="btn danger small" id="reset">Alles zurücksetzen</button></div>
    </div>`;
}

function bindInfos() {
  $('#who').onclick = askWho;
  const amount = $('#amount'), from = $('#from-cur'), out = $('#conv-out');
  const fmt = (n) => n.toLocaleString('de-CH', { maximumFractionDigits: 2 });
  const rate = (code) => code === 'EUR' ? 1 : data.settings.rates[code] || 0;
  const update = () => {
    const v = parseFloat(amount.value) || 0;
    const eur = rate(from.value) ? v / rate(from.value) : 0;
    out.innerHTML = CURRENCIES.filter((c) => c.code !== from.value)
      .map((c) => `<div><strong>${fmt(eur * rate(c.code))}</strong> ${c.sym}</div>`).join('');
  };
  amount.oninput = from.onchange = update;
  document.querySelectorAll('[data-rate]').forEach((el) => el.oninput = () => {
    data.settings.rates[el.dataset.rate] = parseFloat(el.value) || 0;
    save(); update();
  });
  update();

  $('#export').onclick = async () => {
    const json = JSON.stringify(data, null, 2);
    const file = new File([json], 'interrail2027.json', { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'Interrail 2027 – Reisedaten' }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file); a.download = file.name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  $('#import').onclick = () => $('#import-file').click();
  $('#import-file').onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      const imported = JSON.parse(await f.text());
      if (!imported.stops || !imported.lists) throw new Error('Unbekanntes Format');
      if (!confirm('Daten auf diesem Gerät durch die importierten ersetzen?')) return;
      data = imported; save(); show('ablauf');
    } catch (err) { alert('Import fehlgeschlagen: ' + err.message); }
  };
  $('#reset').onclick = () => {
    if (!confirm('Wirklich alle Daten löschen und mit den Startdaten neu beginnen?')) return;
    data = defaultData(); save(); show('ablauf');
  };
}

function askWho() {
  openForm('Wer benutzt dieses Handy?', [
    { key: 'me', label: 'Ich bin …', type: 'select', options: data.trip.travelers.map((t) => ({ value: t, label: t })) },
  ], { me: getMe() || data.trip.travelers[0] }, (v) => setMe(v.me));
}

/* ---------- Reise bearbeiten ---------- */
function editTrip() {
  const t = data.trip;
  openForm('Reise', [
    { key: 'name', label: 'Name der Reise', required: true },
    { row: [{ key: 'start', label: 'Start', type: 'date' }, { key: 'end', label: 'Ende', type: 'date' }] },
    { key: 'travelers', label: 'Mitreisende (mit Komma getrennt)' },
  ], { ...t, travelers: t.travelers.join(', ') }, (v) => {
    t.name = v.name; t.start = v.start; t.end = v.end;
    t.travelers = v.travelers.split(',').map((x) => x.trim()).filter(Boolean);
  });
}

/* ---------- Formular-Dialog ---------- */
function openForm(title, fields, values, onSave, onDelete) {
  const modal = $('#modal');
  $('#modal-title').textContent = title;
  const fieldHtml = (f) => {
    const v = values?.[f.key];
    const req = f.required ? 'required' : '';
    const ph = f.placeholder ? `placeholder="${esc(f.placeholder)}"` : '';
    if (f.type === 'checkbox') return `<label class="inline"${f.group ? ` data-group="${f.group}"` : ''}><input type="checkbox" name="${f.key}" ${v ? 'checked' : ''}> ${esc(f.label)}</label>`;
    let input;
    if (f.type === 'textarea') input = `<textarea name="${f.key}" ${ph}>${esc(v)}</textarea>`;
    else if (f.type === 'select') input = `<select name="${f.key}">${f.options.map((o) => `<option value="${esc(o.value)}" ${String(v) === String(o.value) ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}</select>`;
    else input = `<input type="${f.type || 'text'}" name="${f.key}" value="${esc(v)}" ${ph} ${req}>`;
    return `<label class="field"${f.group ? ` data-group="${f.group}"` : ''}>${esc(f.label)}${input}</label>`;
  };
  $('#modal-fields').innerHTML = fields.map((f) => f.row ? `<div class="grid2"${f.group ? ` data-group="${f.group}"` : ''}>${f.row.map(fieldHtml).join('')}</div>` : fieldHtml(f)).join('');
  const flat = fields.flatMap((f) => f.row || [f]);

  const del = $('#modal-delete');
  del.style.display = onDelete ? '' : 'none';
  del.onclick = () => {
    if (onDelete() === false) return;
    save(); modal.close(); render();
  };
  $('#modal-cancel').onclick = () => modal.close();
  $('#modal-form').onsubmit = (e) => {
    e.preventDefault();
    const form = e.target;
    const out = {};
    flat.forEach((f) => {
      const el = form.elements[f.key];
      out[f.key] = f.type === 'checkbox' ? el.checked : el.value.trim();
    });
    onSave(out);
    save(); modal.close(); render();
  };
  modal.showModal();
  const first = modal.querySelector('input:not([type=checkbox]), textarea');
  if (first && !('ontouchstart' in window)) first.focus();
}

/* ---------- Navigation ---------- */
let current = 'ablauf';
const VIEWS = {
  ablauf: [renderAblauf, bindAblauf],
  unternehmungen: [renderUnternehmungen, bindUnternehmungen],
  listen: [renderListen, bindListen],
  infos: [renderInfos, bindInfos],
};
function render() {
  renderHeader();
  const [r, b] = VIEWS[current];
  $('#view').innerHTML = r();
  b();
}
function show(tab) {
  current = tab;
  document.querySelectorAll('.tabs button').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  render();
  window.scrollTo(0, 0);
}
document.querySelectorAll('.tabs button').forEach((b) => b.onclick = () => {
  if (b.dataset.tab === 'unternehmungen' && current !== 'unternehmungen') actFilter = 'all';
  show(b.dataset.tab);
});
$('#edit-trip').onclick = editTrip;

save();
render();
if (!getMe()) askWho();

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
