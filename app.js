/* Interrail 2027 – Reise-App
   Alle Daten liegen im localStorage des Geräts. Über "Infos → Daten teilen"
   lassen sie sich exportieren und auf einem anderen Handy importieren. */
'use strict';

const STORAGE_KEY = 'interrail2027-data';
const uid = () => Math.random().toString(36).slice(2, 10);

/* ---------- Startdaten ---------- */
function defaultData() {
  const berlin = uid(), danzig = uid(), breslau = uid(), prag = uid();
  const stay = () => ({ name: '', address: '', link: '', price: '', checkin: '', booked: false, notes: '' });
  const act = (stopId, title, cat, notes = '') => ({ id: uid(), stopId, title, cat, date: '', done: false, notes, link: '' });
  const item = (text, who = 'Beide') => ({ id: uid(), text, done: false, who });
  return {
    version: 1,
    trip: { name: 'Interrail 2027', start: '', end: '', travelers: ['Ich', 'Dällen'] },
    stops: [
      { id: berlin, city: 'Berlin', flag: '🇩🇪', arrive: '', depart: '', stay: stay(), notes: 'Startpunkt' },
      { id: danzig, city: 'Danzig (Gdańsk)', flag: '🇵🇱', arrive: '', depart: '', stay: stay(), notes: '' },
      { id: breslau, city: 'Breslau (Wrocław)', flag: '🇵🇱', arrive: '', depart: '', stay: stay(), notes: '' },
      { id: prag, city: 'Prag (Praha)', flag: '🇨🇿', arrive: '', depart: '', stay: stay(), notes: '' },
    ],
    legs: [
      { id: uid(), fromId: berlin, toId: danzig, date: '', dep: '', arr: '', train: '', booked: false, notes: 'Polnische IC/EIC-Züge: Platzreservierung für Interrail Pflicht.' },
      { id: uid(), fromId: danzig, toId: breslau, date: '', dep: '', arr: '', train: '', booked: false, notes: 'Lange Fahrt quer durch Polen – Snacks einpacken. Reservierung bei PKP Intercity nötig.' },
      { id: uid(), fromId: breslau, toId: prag, date: '', dep: '', arr: '', train: '', booked: false, notes: 'Verbindung in der Rail-Planner-App prüfen (Direktzug oder Umstieg).' },
    ],
    activities: [
      act(danzig, 'Langer Markt & Neptunbrunnen', 'Sightseeing'),
      act(danzig, 'Europäisches Solidarność-Zentrum', 'Museum'),
      act(danzig, 'Westerplatte', 'Sightseeing'),
      act(danzig, 'Tagesausflug nach Sopot (Seebrücke, Strand)', 'Ausflug'),
      act(breslau, 'Zwerge in der Altstadt suchen', 'Sightseeing'),
      act(breslau, 'Marktplatz (Rynek) & Rathaus', 'Sightseeing'),
      act(breslau, 'Dominsel am Abend', 'Sightseeing'),
      act(breslau, 'Panorama von Racławice', 'Museum'),
      act(prag, 'Karlsbrücke (früh morgens!)', 'Sightseeing'),
      act(prag, 'Prager Burg', 'Sightseeing'),
      act(prag, 'Altstädter Ring & Astronomische Uhr', 'Sightseeing'),
      act(prag, 'Sonnenuntergang im Letná-Park', 'Abends'),
      act(prag, 'Vyšehrad', 'Sightseeing'),
    ],
    lists: [
      { id: uid(), name: 'To-dos', items: [
        item('Interrail-Pass kaufen'),
        item('Rail-Planner-App installieren & Pass hinzufügen'),
        item('Sitzplatzreservierungen für polnische Züge buchen'),
        item('Unterkünfte buchen'),
        item('Rückfahrt ab Prag klären'),
        item('Auslandskrankenversicherung prüfen'),
      ] },
      { id: uid(), name: 'Packliste', items: [
        item('Personalausweis / Reisepass'),
        item('Krankenkassenkarte'),
        item('Kreditkarte (ohne Auslandsgebühr)'),
        item('Handy + Ladekabel'),
        item('Powerbank'),
        item('Kopfhörer'),
        item('Wasserflasche'),
        item('Regenjacke'),
        item('Bequeme Schuhe'),
        item('Badesachen (Ostsee!)'),
        item('Reiseapotheke'),
        item('Vorhängeschloss fürs Hostel'),
      ] },
    ],
    settings: { rates: { PLN: 4.3, CZK: 25 } },
  };
}

/* ---------- Speicher ---------- */
let data = load();
function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { console.warn('Konnte Daten nicht laden', e); }
  return defaultData();
}
function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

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
        ${i === 0 && !st.name ? '' : `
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
        ${i === 0 && acts.length === 0 ? '' : `
        <div class="sub-block">
          <div class="label">Unternehmungen</div>
          <button class="linkish small" data-goto-acts="${s.id}">${acts.length ? `${done}/${acts.length} erledigt – ansehen →` : '+ Ideen sammeln'}</button>
        </div>`}
      </article>`);

    const next = data.stops[i + 1];
    if (next) {
      const leg = data.legs.find((l) => l.fromId === s.id && l.toId === next.id);
      if (leg) {
        const times = [leg.dep, leg.arr].filter(Boolean).join(' – ');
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
const CATS = ['Sightseeing', 'Museum', 'Essen & Trinken', 'Abends', 'Ausflug', 'Sonstiges'];

function renderUnternehmungen() {
  const stops = data.stops;
  if (actFilter !== 'all' && !stopById(actFilter)) actFilter = 'all';
  const chips = [`<button class="chip ${actFilter === 'all' ? 'active' : ''}" data-filter="all">Alle</button>`,
    ...stops.map((s) => `<button class="chip ${actFilter === s.id ? 'active' : ''}" data-filter="${s.id}">${esc(s.flag)} ${esc(s.city.replace(/\s*\(.*\)/, ''))}</button>`)].join('');

  const groups = stops.filter((s) => actFilter === 'all' || s.id === actFilter).map((s) => {
    const acts = data.activities.filter((a) => a.stopId === s.id)
      .sort((a, b) => a.done - b.done || (a.date || '9').localeCompare(b.date || '9'));
    if (actFilter === 'all' && acts.length === 0) return '';
    return `
      <div class="section-title"><h2>${esc(s.flag)} ${esc(s.city)}</h2>
        <button class="btn small ghost" data-add-act="${s.id}">+ Idee</button></div>
      <div class="card">
        ${acts.length ? acts.map((a) => `
          <div class="check-item ${a.done ? 'done' : ''}">
            <input type="checkbox" data-toggle-act="${a.id}" ${a.done ? 'checked' : ''} aria-label="erledigt">
            <div class="text" data-edit-act="${a.id}">
              <div class="title">${esc(a.title)}</div>
              <div class="row" style="flex-wrap:wrap; gap:6px; margin-top:2px">
                ${a.cat ? `<span class="badge cat">${esc(a.cat)}</span>` : ''}
                ${a.date ? `<span class="muted small">${fmtDate(a.date)}</span>` : ''}
              </div>
              ${a.notes ? `<div class="muted small">${nl2br(a.notes)}</div>` : ''}
              ${safeUrl(a.link) ? `<a class="small" href="${esc(a.link)}" target="_blank" rel="noopener">Link ↗</a>` : ''}
            </div>
          </div>`).join('') : '<div class="empty">Noch keine Ideen.</div>'}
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
}

function editAct(id, stopId) {
  const a = id ? data.activities.find((x) => x.id === id) : { stopId, title: '', cat: 'Sightseeing', date: '', notes: '', link: '', done: false };
  openForm(id ? 'Unternehmung' : 'Neue Unternehmung', [
    { key: 'title', label: 'Was?', required: true },
    { key: 'stopId', label: 'Wo?', type: 'select', options: data.stops.map((s) => ({ value: s.id, label: s.city })) },
    { row: [{ key: 'cat', label: 'Kategorie', type: 'select', options: CATS.map((c) => ({ value: c, label: c })) },
            { key: 'date', label: 'Geplant am', type: 'date' }] },
    { key: 'link', label: 'Link', type: 'url', placeholder: 'https://…' },
    { key: 'notes', label: 'Notizen (Öffnungszeiten, Preis …)', type: 'textarea' },
    { key: 'done', label: 'Erledigt', type: 'checkbox' },
  ], a, (v) => {
    Object.assign(a, v);
    if (!id) data.activities.push({ id: uid(), ...a });
  }, id ? () => { data.activities = data.activities.filter((x) => x.id !== id); } : null);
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
  ['Hi / Tschüss (locker)', 'Cześć', 'Ahoj'],
  ['Danke', 'Dziękuję', 'Děkuji'],
  ['Bitte', 'Proszę', 'Prosím'],
  ['Ja / Nein', 'Tak / Nie', 'Ano / Ne'],
  ['Entschuldigung', 'Przepraszam', 'Promiňte'],
  ['Die Rechnung, bitte', 'Poproszę rachunek', 'Účet, prosím'],
  ['Ein Bier, bitte', 'Jedno piwo, proszę', 'Jedno pivo, prosím'],
  ['Prost!', 'Na zdrowie!', 'Na zdraví!'],
  ['Bahnhof', 'Dworzec', 'Nádraží'],
  ['Gleis', 'Peron / Tor', 'Nástupiště / Kolej'],
];

function renderInfos() {
  const r = data.settings.rates;
  return `
    <div class="section-title"><h2>💱 Währungsrechner</h2></div>
    <div class="card">
      <div class="conv"><input type="number" inputmode="decimal" id="eur" placeholder="Euro" value="10"><span>€ =</span><div id="conv-out"></div></div>
      <div class="muted small">Kurse (ungefähr, bitte vor der Reise anpassen):</div>
      <div class="grid2" style="margin-top:6px">
        <label class="field">1 € = … Złoty (PLN)<input type="number" step="0.01" id="rate-pln" value="${r.PLN}"></label>
        <label class="field">1 € = … Kronen (CZK)<input type="number" step="0.1" id="rate-czk" value="${r.CZK}"></label>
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
        <li>In Polen brauchen Fernzüge von PKP Intercity (EIP, EIC, IC, TLK) eine <strong>Platzreservierung</strong> – rechtzeitig buchen, besonders im Sommer.</li>
        <li>In Tschechien sind Reservierungen meist optional, im Sommer aber empfehlenswert.</li>
        <li>Im Wohnsitzland (Deutschland) deckt der Global Pass nur <strong>eine Fahrt hinaus und eine zurück</strong> ab – Berlin → Danzig zählt als die Hinfahrt.</li>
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
  const eur = $('#eur'), pln = $('#rate-pln'), czk = $('#rate-czk'), out = $('#conv-out');
  const fmt = (n) => n.toLocaleString('de-DE', { maximumFractionDigits: 2 });
  const update = () => {
    const v = parseFloat(eur.value) || 0;
    data.settings.rates.PLN = parseFloat(pln.value) || 0;
    data.settings.rates.CZK = parseFloat(czk.value) || 0;
    out.innerHTML = `<strong>${fmt(v * data.settings.rates.PLN)}</strong> zł<br><strong>${fmt(v * data.settings.rates.CZK)}</strong> Kč`;
  };
  eur.oninput = update;
  pln.oninput = czk.oninput = () => { update(); save(); };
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
    if (!confirm('Wirklich alle Daten löschen und mit den Beispieldaten neu starten?')) return;
    data = defaultData(); save(); show('ablauf');
  };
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
    if (f.type === 'checkbox') return `<label class="inline"><input type="checkbox" name="${f.key}" ${v ? 'checked' : ''}> ${esc(f.label)}</label>`;
    let input;
    if (f.type === 'textarea') input = `<textarea name="${f.key}" ${ph}>${esc(v)}</textarea>`;
    else if (f.type === 'select') input = `<select name="${f.key}">${f.options.map((o) => `<option value="${esc(o.value)}" ${String(v) === String(o.value) ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}</select>`;
    else input = `<input type="${f.type || 'text'}" name="${f.key}" value="${esc(v)}" ${ph} ${req}>`;
    return `<label class="field">${esc(f.label)}${input}</label>`;
  };
  $('#modal-fields').innerHTML = fields.map((f) => f.row ? `<div class="grid2">${f.row.map(fieldHtml).join('')}</div>` : fieldHtml(f)).join('');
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

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
