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
function persistLocal() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
function save() {
  persistLocal();
  Sync.changed();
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
    const fixed = data.activities.filter((a) => a.stopId === s.id && isFixed(a)).sort(byDateTime);
    const ideas = data.activities.filter((a) => a.stopId === s.id && !isFixed(a));
    const dates = [s.arrive && `an ${fmtDate(s.arrive)}`, s.depart && `ab ${fmtDate(s.depart)}`, n != null && `${n} ${n === 1 ? 'Nacht' : 'Nächte'}`].filter(Boolean).join(' · ');

    parts.push(`
      <article class="card stop ${isCollapsed(s.id) ? 'collapsed' : ''}" id="stop-${s.id}">
        <div class="row between">
          <${s.home ? 'div class="stop-toggle fixed-open"' : `button class="stop-toggle" data-toggle-stop="${s.id}" aria-expanded="${!isCollapsed(s.id)}"`}>
            <span class="flag">${esc(s.flag)}</span>
            <span class="stop-head"><h3>${esc(s.city)}</h3><span class="stop-dates">${dates || 'Daten noch offen'}</span></span>
            ${s.home ? '' : '<span class="chevron" aria-hidden="true">›</span>'}
          </${s.home ? 'div' : 'button'}>
          <button class="btn small ghost" data-edit-stop="${s.id}">Bearbeiten</button>
        </div>
        <div class="stop-summary small muted">${[
          st.name && `🏨 ${esc(st.name)}`,
          fixed.length && `📌 ${fixed.length} ${fixed.length === 1 ? 'Termin' : 'Termine'}`,
          ideas.length && `💡 ${ideas.length} ${ideas.length === 1 ? 'Idee' : 'Ideen'}`,
        ].filter(Boolean).join(' · ') || 'Noch nichts geplant'}</div>
        <div class="stop-body">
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
            ${docLinks(st.docs)}
          ` : `<span class="muted small">+ Unterkunft eintragen</span>`}
        </div>`}
        ${s.home && !fixed.length && !ideas.length ? '' : `
        <div class="sub-block">
          <div class="label">Fix geplant</div>
          ${fixed.map(renderFixedItem).join('')}
          <div class="row between" style="margin-top:6px">
            <button class="linkish small" data-add-fixed="${s.id}">+ Termin</button>
            <button class="linkish small" data-goto-acts="${s.id}">💡 ${ideas.length ? `${ideas.length} ${ideas.length === 1 ? 'Idee' : 'Ideen'}` : 'Ideen sammeln'} →</button>
          </div>
        </div>`}
        </div>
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
            ${docLinks(leg.docs)}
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

/* Zugeklappte Stationen merkt sich jedes Handy selbst */
const COLLAPSE_KEY = 'interrail2027-collapsed';
const collapsedSet = () => { try { return new Set(JSON.parse(localStorage.getItem(COLLAPSE_KEY)) || []); } catch { return new Set(); } };
const isCollapsed = (id) => collapsedSet().has(id);
function setCollapsed(id, on) {
  const set = collapsedSet();
  on ? set.add(id) : set.delete(id);
  localStorage.setItem(COLLAPSE_KEY, JSON.stringify([...set]));
}

function bindAblauf() {
  document.querySelectorAll('[data-toggle-stop]').forEach((b) => b.onclick = () => {
    const card = b.closest('.stop');
    const on = !card.classList.contains('collapsed');
    card.classList.toggle('collapsed', on);
    b.setAttribute('aria-expanded', String(!on));
    setCollapsed(b.dataset.toggleStop, on);
  });
  document.querySelectorAll('[data-edit-stop]').forEach((b) => b.onclick = () => editStop(b.dataset.editStop));
  document.querySelectorAll('[data-edit-stay]').forEach((b) => b.onclick = () => editStay(b.dataset.editStay));
  document.querySelectorAll('[data-edit-leg]').forEach((b) => b.onclick = () => editLeg(b.dataset.editLeg));
  document.querySelectorAll('[data-add-leg]').forEach((b) => b.onclick = () => {
    const [fromId, toId] = b.dataset.addLeg.split('|');
    editLeg(null, { fromId, toId });
  });
  document.querySelectorAll('[data-goto-acts]').forEach((b) => b.onclick = () => { actFilter = b.dataset.gotoActs; show('unternehmungen'); });
  $('#add-stop').onclick = () => editStop(null);
  document.querySelectorAll('[data-add-fixed]').forEach((b) => b.onclick = () => editAct(null, b.dataset.addFixed, { fixed: true }));
  document.querySelectorAll('.fixed-item[data-edit-act]').forEach((b) => b.onclick = () => editAct(b.dataset.editAct));
  bindGifts();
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
    deleteDocs(s.stay?.docs);
    data.legs.filter((l) => l.fromId === id || l.toId === id).forEach((l) => deleteDocs(l.docs));
    data.activities.filter((a) => a.stopId === id).forEach((a) => deleteDocs(content(a).docs));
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
    ...(canDocs() ? [{ key: 'docs', label: 'Dokumente (Buchungsbestätigung …)', type: 'docs' }] : []),
  ], s.stay, async (v) => {
    const docs = await saveDocs(s.stay.docs || [], v.docs);
    if (docs === false) return false;
    Object.assign(s.stay, v, { docs });
  }, s.stay.name ? () => {
    deleteDocs(s.stay.docs);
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
    ...(canDocs() ? [{ key: 'docs', label: 'Tickets / Reservierung', type: 'docs' }] : []),
  ], leg, async (v) => {
    const docs = await saveDocs(leg.docs || [], v.docs);
    if (docs === false) return false;
    Object.assign(leg, v, { docs });
    if (!id) data.legs.push({ id: uid(), ...leg });
  }, id ? () => { deleteDocs(leg.docs); data.legs = data.legs.filter((l) => l.id !== id); } : null);
}

/* ---------- Dokumente (Tickets, Buchungen) ----------
   Liegen auf dem Server unter api/files/<id>.<endung>; im Stand steht nur
   { id, name, ext }. Einmal geladen bleiben sie offline verfügbar. */
const DOC_EXTS = ['pdf', 'jpg', 'jpeg', 'png', 'webp', 'gif', 'heic', 'pkpass'];
const DOC_MAX = 20 * 1024 * 1024;
const DOC_CACHE = 'interrail2027-files';
const docUrl = (d) => `api/files/${d.id}.${d.ext}`;
const docIcon = (d) => d.ext === 'pdf' ? '📄' : d.ext === 'pkpass' ? '🎫' : '🖼️';
// Im Formular ohne Endung bearbeiten; leer oder unverändert = bisheriger Name
const docBase = (name) => name.replace(/\.[a-z0-9]{2,6}$/i, '');
const docRow = (name) => `<input type="text" class="doc-rename" value="${esc(docBase(name))}" aria-label="Name des Dokuments" autocomplete="off"><button type="button" class="photo-x" aria-label="Dokument entfernen">✕</button>`;
const docNewName = (pick, old) => { const v = pick.querySelector('.doc-rename').value.trim(); return !v || v === docBase(old) ? old : v; };
const canDocs = () => Sync.mode === 'server';

function docLinks(docs) {
  if (!docs?.length) return '';
  return `<div class="doc-links">${docs.map((d) => `
    <a class="doc-link" href="${esc(docUrl(d))}" data-name="${esc(d.name)}" onclick="event.stopPropagation(); event.preventDefault(); openDoc(this)"><span aria-hidden="true">${docIcon(d)}</span><span class="doc-name">${esc(d.name)}</span></a>`).join('')}</div>`;
}

/* Dokument in der App anzeigen. Als Home-Bildschirm-App hat das iPhone keinen
   Zurück-Knopf – ein normaler Link würde die App durch die Datei ersetzen. */
let pdfLib;
const loadPdfLib = () => pdfLib ||= import('./vendor/pdf.min.js').then((lib) => {
  lib.GlobalWorkerOptions.workerSrc = new URL('vendor/pdf.worker.min.js', location.href).href;
  return lib;
}).catch((err) => { pdfLib = null; throw err; });

async function openDoc(link) {
  const url = link.href, name = link.dataset.name, ext = url.split('.').pop();
  const box = document.createElement('div');
  box.className = 'doc-viewer';
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', name);
  box.innerHTML = `
    <div class="dv-bar"><button class="dv-close">✕ Schliessen</button><span class="dv-name">${esc(name)}</span><button class="dv-share" hidden>Teilen</button></div>
    <div class="dv-body"><p class="dv-msg">Wird geladen …</p></div>`;
  const body = box.querySelector('.dv-body');
  let closed = false, objUrl = null, task = null;
  const close = () => {
    closed = true;
    box.remove(); document.removeEventListener('keydown', onKey);
    document.documentElement.classList.remove('no-scroll');
    if (objUrl) URL.revokeObjectURL(objUrl);
    task?.destroy();
  };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  const message = (t) => { body.innerHTML = `<p class="dv-msg">${esc(t)}</p>`; };
  box.querySelector('.dv-close').onclick = close;
  document.addEventListener('keydown', onKey);
  document.documentElement.classList.add('no-scroll');
  document.body.appendChild(box);

  let blob;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(res.status);
    blob = await res.blob();
  } catch { if (!closed) message('Das Dokument konnte nicht geladen werden. Ohne Internet gehen nur Dokumente, die schon auf diesem Handy sind.'); return; }
  if (closed) return;

  const file = new File([blob], name.toLowerCase().endsWith('.' + ext) ? name : `${name}.${ext}`, { type: blob.type });
  if (navigator.canShare?.({ files: [file] })) {
    const share = box.querySelector('.dv-share');
    share.hidden = false;
    share.onclick = () => navigator.share({ files: [file] }).catch(() => {});
  }
  // Antippen vergrössert (z. B. für den QR-Code), nochmals antippen verkleinert
  const zoom = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height, el = e.currentTarget;
    body.classList.toggle('zoomed');
    body.scrollLeft = el.offsetLeft + fx * el.offsetWidth - body.clientWidth / 2;
    body.scrollTop = el.offsetTop + fy * el.offsetHeight - body.clientHeight / 2;
  };
  const failed = 'Dieses Dokument kann hier nicht angezeigt werden.'
    + (box.querySelector('.dv-share').hidden ? '' : ' Über „Teilen“ kannst du es in einer anderen App öffnen.');

  if (ext === 'pkpass') {
    body.innerHTML = `<p class="dv-msg">🎫 Wallet-Ticket<br><br><a class="btn primary" href="${esc(url)}">In Wallet öffnen</a></p>`;
  } else if (ext === 'pdf') {
    try {
      const lib = await loadPdfLib();
      if (closed) return;
      task = lib.getDocument({ data: await blob.arrayBuffer(), standardFontDataUrl: new URL('vendor/fonts/', location.href).href, isEvalSupported: false });
      const pdf = await task.promise;
      const width = pdf.numPages <= 5 ? 1600 : 1000; // scharf genug zum Scannen, ohne den Speicher zu füllen
      for (let n = 1; n <= pdf.numPages && !closed; n++) {
        const page = await pdf.getPage(n);
        const viewport = page.getViewport({ scale: width / page.getViewport({ scale: 1 }).width });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width; canvas.height = viewport.height;
        await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
        if (closed) return;
        if (n === 1) body.innerHTML = '';
        canvas.className = 'dv-page'; canvas.onclick = zoom;
        canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', `Seite ${n} von ${pdf.numPages}`);
        body.appendChild(canvas);
      }
    } catch (err) { if (!closed) { console.error(err); message(failed); } }
  } else {
    objUrl = URL.createObjectURL(blob);
    const img = new Image();
    img.className = 'dv-page'; img.alt = name; img.onclick = zoom;
    img.onload = () => { if (!closed) body.replaceChildren(img); };
    img.onerror = () => { if (!closed) message(failed); };
    img.src = objUrl;
  }
}

/* Neue Dateien hochladen, entfernte löschen; liefert die neue Liste oder false */
async function saveDocs(oldDocs = [], v) {
  if (!v) return oldDocs;
  for (const { file: f } of v.files) {
    const ext = (f.name.split('.').pop() || '').toLowerCase();
    if (!DOC_EXTS.includes(ext)) { alert(`„${f.name}“ geht leider nicht – nur PDF, Bilder oder Wallet-Tickets.`); return false; }
    if (f.size > DOC_MAX) { alert(`„${f.name}“ ist grösser als 20 MB.`); return false; }
  }
  const added = [];
  try {
    for (const { file: f, name } of v.files) {
      const d = { id: uid() + uid(), name, ext: f.name.split('.').pop().toLowerCase() };
      const res = await fetch(docUrl(d), { method: 'PUT', body: f });
      if (!res.ok) throw new Error(`„${f.name}“ konnte nicht hochgeladen werden`);
      added.push(d);
    }
  } catch (err) {
    added.forEach(deleteDoc);
    alert(`${err instanceof TypeError ? 'Keine Verbindung zum Server' : err.message}.\nFürs Hochladen braucht es Internet – versuch es gleich nochmal.`);
    return false;
  }
  const keepIds = v.keep.map((d) => d.id);
  oldDocs.filter((d) => !keepIds.includes(d.id)).forEach(deleteDoc);
  return [...v.keep, ...added];
}
function deleteDoc(d) {
  if (window.caches) caches.open(DOC_CACHE).then((c) => c.delete(new URL(docUrl(d), location.href))).catch(() => {});
  fetch(docUrl(d), { method: 'DELETE' }).catch(() => {});
}
const deleteDocs = (docs) => (docs || []).forEach(deleteDoc);

/* Alle Dokumente vorsorglich aufs Handy laden, damit Tickets im Zug ohne Netz gehen */
let precaching = false;
async function precacheDocs() {
  if (precaching || !window.caches || !navigator.onLine) return;
  precaching = true;
  try {
    const all = [
      ...data.activities.flatMap((a) => content(a).docs || []),
      ...data.legs.flatMap((l) => l.docs || []),
      ...data.stops.flatMap((s) => s.stay?.docs || []),
    ];
    const cache = await caches.open(DOC_CACHE);
    for (const d of all) {
      const url = new URL(docUrl(d), location.href);
      if (await cache.match(url)) continue;
      const res = await fetch(url);
      if (res.ok) await cache.put(url, res);
    }
  } catch { /* nächstes Mal wieder */ } finally { precaching = false; }
}

/* ---------- Unternehmungen ---------- */
let actFilter = 'all';

/* Überraschungen: Inhalt wird verschlüsselt-ähnlich (Base64) abgelegt, damit er
   in der Exportdatei nicht direkt lesbar ist. Kein echter Schutz – aber
   genug, damit man nicht aus Versehen etwas sieht. */
const encodeSecret = (obj) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(obj))));
const decodeSecret = (s) => {
  try { return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)))); }
  catch { return { title: '', notes: '', link: '' }; }
};
const content = (a) => a.surprise ? decodeSecret(a.secret) : { title: a.title, notes: a.notes, link: a.link, docs: a.docs };
const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const isRevealDay = (a) => !a.surprise.reveal || todayISO() >= a.surprise.reveal;
/* Ob ein Geschenk geöffnet ist, merkt sich jedes Handy selbst (wird nicht
   synchronisiert) – so kann Ambar in die Überraschung hineinschauen, ohne
   dass sie bei Dällen aufgeht. */
const OPENED_KEY = 'interrail2027-opened';
const openedIds = () => { try { return new Set(JSON.parse(localStorage.getItem(OPENED_KEY)) || []); } catch { return new Set(); } };
function setOpened(id, on) {
  const ids = openedIds();
  on ? ids.add(id) : ids.delete(id);
  localStorage.setItem(OPENED_KEY, JSON.stringify([...ids]));
}
function giftRole(a) {
  const me = getMe();
  if (!me) return 'unknown';
  return me === a.surprise.for ? 'recipient' : 'giver';
}
const canOpen = (a) => giftRole(a) === 'giver' || (giftRole(a) === 'recipient' && isRevealDay(a));
const isOpen = (a) => canOpen(a) && openedIds().has(a.id);
const giftWhen = (a) => [a.date && fmtDate(a.date), a.time && esc(a.time)].filter(Boolean).join(' · ');
const byDateTime = (a, b) => (a.date || '9').localeCompare(b.date || '9') || (a.time || '').localeCompare(b.time || '');
const GIFT_COLORS = [[350, 70], [150, 45], [215, 60], [275, 45], [25, 75]];

function renderGift(a) {
  const s = a.surprise;
  const role = giftRole(a);
  if (isOpen(a)) {
    // Ausgepackt: so kompakt wie ein normaler fixer Termin, mit 🎁 statt 📌
    const c = content(a);
    const note = role === 'giver'
      ? (isRevealDay(a) ? `für ${esc(s.for)}` : `🔒 für ${esc(s.for)} – ab ${new Date(s.reveal + 'T12:00:00').toLocaleDateString('de-DE', { day: 'numeric', month: 'short' })}`)
      : `Überraschung von ${esc(s.from)}`;
    return `
      <div class="fixed-item gift-done" ${role === 'giver' ? `data-edit-act="${a.id}" role="button" tabindex="0"` : ''}>
        <div class="fixed-when"><div>${a.date ? fmtDate(a.date) : 'Datum offen'}</div>${a.time ? `<div class="fixed-time">${esc(a.time)}</div>` : ''}</div>
        <div class="fixed-what">
          <div class="title">🎁 ${esc(c.title)}</div>
          <div class="gift-note small">${note}${role === 'giver' ? ` · <button class="linkish small" data-rewrap="${a.id}">einpacken</button>` : ''}</div>
          ${c.notes ? `<details class="note-toggle small" onclick="event.stopPropagation()"><summary>Notiz</summary><div class="muted">${nl2br(c.notes)}</div></details>` : ''}
          ${safeUrl(c.link) ? `<a class="small" href="${esc(c.link)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">Link ↗</a>` : ''}
          ${docLinks(c.docs)}
        </div>
      </div>`;
  }
  const [h, l] = GIFT_COLORS[data.activities.filter((x) => x.surprise).indexOf(a) % GIFT_COLORS.length] || GIFT_COLORS[0];
  return `
    <div class="gift-card ${canOpen(a) ? 'can-open' : ''}" data-gift="${a.id}" style="--h:${h}; --l:${l}%" role="button" tabindex="0" aria-label="Überraschung öffnen">
      <div class="gift-inner"></div>
      <div class="flap flap-l"></div><div class="flap flap-r"></div>
      <div class="ribbon ribbon-v"></div><div class="ribbon ribbon-h"></div>
      <div class="bow">🎀</div>
      <div class="gift-tag">
        <div class="gift-tag-title">Für ${esc(s.for)} 🤍</div>
        <div>📅 ${giftWhen(a) || 'Termin folgt'}</div>
        ${s.teaser ? `<div>${esc(s.teaser)}</div>` : ''}
        <div class="gift-hint">${canOpen(a) ? 'Antippen zum Öffnen' : ''}</div>
      </div>
    </div>`;
}

function bindGifts() {
  document.querySelectorAll('[data-gift]').forEach((el) => {
    el.onclick = () => openGift(el);
    el.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openGift(el); } };
  });
  document.querySelectorAll('[data-rewrap]').forEach((b) => b.onclick = (e) => { e.stopPropagation(); setOpened(b.dataset.rewrap, false); render(); });
  document.querySelectorAll('.gift-done[data-edit-act]').forEach((b) => b.onclick = () => editAct(b.dataset.editAct));
}

function openGift(el) {
  const a = data.activities.find((x) => x.id === el.dataset.gift);
  if (!a || el.classList.contains('opening')) return;
  const hint = el.querySelector('.gift-hint');
  if (!canOpen(a)) {
    el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
    if (!getMe()) { hint.textContent = 'Wähle unter Infos aus, wer du bist.'; return; }
    const days = Math.ceil((new Date(a.surprise.reveal + 'T00:00:00') - new Date(todayISO() + 'T00:00:00')) / 86400000);
    hint.textContent = `Noch ${days} ${days === 1 ? 'Tag' : 'Tage'} Geduld – öffnet sich am ${fmtDate(a.surprise.reveal)} 🎄`;
    return;
  }
  const c = content(a);
  el.querySelector('.gift-inner').innerHTML = `<div class="gift-reveal-title">${esc(c.title)}</div><div class="small">📅 ${giftWhen(a) || 'Termin folgt'}</div>`;
  el.classList.add('opening');
  setTimeout(() => fireworks(el), 250);
  giftShowUntil = Date.now() + 4200;
  setTimeout(() => { giftShowUntil = 0; setOpened(a.id, true); render(); }, 4200);
}

let giftShowUntil = 0; // während ein Geschenk aufgeht, nicht neu zeichnen
const isFixed = (a) => !!(a.fixed || a.surprise);

function renderFixedItem(a) {
  if (a.surprise) return renderGift(a);
  const c = content(a);
  const [d, t] = [a.date ? fmtDate(a.date) : 'Datum offen', a.time ? esc(a.time) : ''];
  return `
    <div class="fixed-item" data-edit-act="${a.id}" role="button" tabindex="0">
      <div class="fixed-when"><div>${d}</div>${t ? `<div class="fixed-time">${t}</div>` : ''}</div>
      <div class="fixed-what">
        <div class="title">📌 ${esc(c.title)}</div>
        ${c.notes ? `<details class="note-toggle small" onclick="event.stopPropagation()"><summary>Notiz</summary><div class="muted">${nl2br(c.notes)}</div></details>` : ''}
        ${safeUrl(c.link) ? `<a class="small" href="${esc(c.link)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">Link ↗</a>` : ''}
          ${docLinks(c.docs)}
      </div>
    </div>`;
}

function renderActItem(a) {
  const c = content(a);
  return `
    <div class="check-item ${a.done ? 'done' : ''}">
      <input type="checkbox" data-toggle-act="${a.id}" ${a.done ? 'checked' : ''} aria-label="erledigt">
      <div class="text" data-edit-act="${a.id}">
        <div class="title">${esc(c.title)}</div>
        ${c.notes ? `<details class="note-toggle small" onclick="event.stopPropagation()"><summary>Notiz</summary><div class="muted">${nl2br(c.notes)}</div></details>` : ''}
        ${safeUrl(c.link) ? `<a class="small" href="${esc(c.link)}" target="_blank" rel="noopener">Link ↗</a>` : ''}
      </div>
    </div>`;
}

function renderUnternehmungen() {
  const stops = data.stops.filter((s) => !s.home || data.activities.some((a) => a.stopId === s.id && !isFixed(a)));
  if (actFilter !== 'all' && !stopById(actFilter)) actFilter = 'all';
  const chips = [`<button class="chip ${actFilter === 'all' ? 'active' : ''}" data-filter="all">Alle</button>`,
    ...stops.map((s) => `<button class="chip ${actFilter === s.id ? 'active' : ''}" data-filter="${s.id}">${esc(s.flag)} ${esc(s.city.replace(/\s*\(.*\)/, ''))}</button>`)].join('');

  const groups = stops.filter((s) => actFilter === 'all' || s.id === actFilter).map((s) => {
    const acts = data.activities.filter((a) => a.stopId === s.id && !isFixed(a)).sort((a, b) => a.done - b.done);
    const nFixed = data.activities.filter((a) => a.stopId === s.id && isFixed(a)).length;
    return `
      <div class="section-title"><h2>${esc(s.flag)} ${esc(s.city)}</h2>
        <button class="btn small ghost" data-add-act="${s.id}">+ Idee</button></div>
      <div class="card">
        ${acts.length ? acts.map(renderActItem).join('') : '<div class="empty">Noch keine Ideen.</div>'}
      </div>
      ${nFixed ? `<button class="linkish small fixed-hint" data-goto-ablauf="${s.id}">📌 ${nFixed} fix geplant – im Ablauf ansehen →</button>` : ''}`;
  }).join('');

  return `<p class="muted small intro">Ideen, die ihr spontan machen könnt. Gebuchtes mit „📌 Fix eingeplant“ markieren – es erscheint dann im Ablauf.</p>
    <div class="chips">${chips}</div>${groups || '<div class="empty">Noch keine Ideen eingetragen.</div>'}`;
}

function bindUnternehmungen() {
  document.querySelectorAll('[data-filter]').forEach((b) => b.onclick = () => { actFilter = b.dataset.filter; render(); });
  document.querySelectorAll('[data-add-act]').forEach((b) => b.onclick = () => editAct(null, b.dataset.addAct));
  document.querySelectorAll('[data-goto-ablauf]').forEach((b) => b.onclick = () => {
    setCollapsed(b.dataset.gotoAblauf, false);
    show('ablauf');
    const card = document.getElementById('stop-' + b.dataset.gotoAblauf);
    if (card) { card.scrollIntoView({ block: 'start' }); card.classList.add('flash'); }
  });
  document.querySelectorAll('[data-edit-act]').forEach((b) => b.onclick = () => editAct(b.dataset.editAct));
  document.querySelectorAll('[data-toggle-act]').forEach((b) => b.onchange = () => {
    const a = data.activities.find((x) => x.id === b.dataset.toggleAct);
    a.done = b.checked; save(); render();
  });
  bindGifts();
}

/* Kleines Feuerwerk, das aus dem Geschenk heraus nach aussen springt */
function fireworks(fromEl) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = fromEl.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height * 0.34; // bei der Schleife
  const dpr = window.devicePixelRatio || 1;
  const canvas = document.createElement('canvas');
  canvas.className = 'fireworks';
  canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const PALETTES = [  // kräftige Farben, damit es auch auf hellem Hintergrund leuchtet
    ['#f5b700', '#ff7b00', '#ffd23f'],
    ['#e63946', '#ff4d8d', '#c9184a'],
    ['#1e90ff', '#00b4d8', '#7b2cbf'],
    ['#2a9d8f', '#52b788', '#f5b700'],
  ];
  const parts = [];
  const burst = (x, y, n, speed, palette) => {
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n + Math.random() * 0.2;
      const v = speed * (0.55 + Math.random() * 0.6);
      parts.push({
        x, y, px: x, py: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        life: 1, decay: 0.012 + Math.random() * 0.012,
        size: 1.6 + Math.random() * 1.8, color: palette[i % palette.length],
        twinkle: Math.random() < 0.35,
      });
    }
  };
  // Hauptexplosion aus dem Geschenk, danach zwei kleinere darüber
  burst(cx, cy, 110, 7.5, PALETTES[0]);
  setTimeout(() => burst(cx - r.width * 0.28, cy - 70, 70, 5.5, PALETTES[1]), 260);
  setTimeout(() => burst(cx + r.width * 0.28, cy - 95, 70, 5.5, PALETTES[2]), 480);
  setTimeout(() => burst(cx, cy - 150, 60, 5, PALETTES[3]), 700);
  // weitere Raketen in Wellen, damit die Freude etwa 4 Sekunden dauert
  for (let t = 1100; t <= 3300; t += 450) {
    setTimeout(() => {
      const x = cx + (Math.random() - 0.5) * r.width * 1.1;
      const y = cy - 40 - Math.random() * 160;
      burst(x, y, 55 + Math.floor(Math.random() * 30), 4.5 + Math.random() * 2, PALETTES[Math.floor(Math.random() * PALETTES.length)]);
    }, t);
  }

  const start = performance.now();
  (function frame(now) {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of parts) {
      if (p.life <= 0) continue;
      p.px = p.x; p.py = p.y;
      p.vx *= 0.965; p.vy = p.vy * 0.965 + 0.09; // Luftwiderstand + Schwerkraft
      p.x += p.vx; p.y += p.vy;
      p.life -= p.decay;
      const alpha = Math.max(0, p.life) * (p.twinkle ? 0.5 + Math.random() * 0.5 : 1);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = p.color; ctx.lineWidth = p.size; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(p.px - p.vx * 2, p.py - p.vy * 2); ctx.lineTo(p.x, p.y); ctx.stroke();
    }
    if (now - start < 5500 && (now - start < 3500 || parts.some((p) => p.life > 0))) requestAnimationFrame(frame);
    else canvas.remove();
  })(start);
}

function editAct(id, stopId, preset = {}) {
  const a = id ? data.activities.find((x) => x.id === id)
    : { stopId, title: '', date: '', time: '', notes: '', link: '', done: false, fixed: false, ...preset };
  const c = content(a);
  const s = a.surprise;
  const values = { ...a, ...c, fixed: isFixed(a), sReveal: s?.reveal || '', sTeaser: s?.teaser || '' };
  const title = s ? `🎁 Überraschung für ${s.for}` : id ? (isFixed(a) ? 'Fixer Termin' : 'Idee') : (a.fixed ? 'Neuer Termin' : 'Neue Idee');

  openForm(title, [
    { key: 'title', label: 'Was?', required: true },
    { key: 'stopId', label: 'Wo?', type: 'select', options: data.stops.map((x) => ({ value: x.id, label: x.city })) },
    ...(s ? [] : [{ key: 'fixed', label: '📌 Fix eingeplant (gebucht) – steht dann im Ablauf', type: 'checkbox' }]),
    { row: [{ key: 'date', label: 'Datum', type: 'date' }, { key: 'time', label: 'Uhrzeit', placeholder: '19:20 oder „frei“' }], group: 'fix-detail' },
    { key: 'link', label: 'Link', type: 'url', placeholder: 'https://…' },
    { key: 'notes', label: 'Notizen (Adresse, Preis, Buchungsnr. …)', type: 'textarea' },
    ...(canDocs() ? [{ key: 'docs', label: 'Dokumente (Tickets, Buchung …)', type: 'docs', group: 'fix-detail' }] : []),
    ...(s ? [
      { key: 'sReveal', label: `${s.for} kann es öffnen ab`, type: 'date' },
      { key: 'sTeaser', label: 'Hinweis, den man vorher schon sieht (optional)', placeholder: 'z. B. „Badesachen mitnehmen“' },
    ] : []),
  ], values, async (v) => {
    const fixed = s ? true : v.fixed;
    const docs = await saveDocs(c.docs || [], fixed ? v.docs : { keep: [], files: [] });
    if (docs === false) return false;
    const target = id ? a : { id: uid(), done: false };
    Object.assign(target, { stopId: v.stopId, fixed, date: fixed ? v.date : '', time: fixed ? v.time : '' });
    delete target.cat;
    const inner = { title: v.title, notes: v.notes, link: v.link, docs };
    if (s) {
      target.surprise = { ...s, reveal: v.sReveal, teaser: v.sTeaser };
      delete target.surprise.opened;
      target.secret = encodeSecret(inner);
    } else {
      Object.assign(target, inner);
    }
    if (!id) data.activities.push(target);
  }, id ? () => {
    if (s && !confirm('Diese Überraschung wirklich löschen?')) return false;
    deleteDocs(c.docs);
    data.activities = data.activities.filter((x) => x.id !== id);
  } : null);

  // Datum/Uhrzeit nur bei fixen Terminen zeigen
  const cb = document.querySelector('#modal-fields input[name=fixed]');
  const toggle = () => document.querySelectorAll('#modal-fields [data-group="fix-detail"]')
    .forEach((el) => el.style.display = !cb || cb.checked ? '' : 'none');
  if (cb) cb.onchange = toggle;
  toggle();
}

/* ---------- Tagebuch ----------
   Freie Einträge mit Text und Fotos. Fotos werden auf dem Handy verkleinert
   (Vollbild 1600 px + Vorschau 480 px) und einzeln auf den Server geladen;
   in den Reisedaten steht nur ihre Kennung. */
const diary = () => (data.diary ||= []);
const AUTHOR_COLORS = ['#e07a3f', '#2a9d8f', '#7b2cbf', '#1e90ff'];
const authorColor = (name) => AUTHOR_COLORS[Math.max(0, data.trip.travelers.indexOf(name)) % AUTHOR_COLORS.length];
const nowLocal = () => { const d = new Date(); const p = (n) => String(n).padStart(2, '0'); return { date: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, time: `${p(d.getHours())}:${p(d.getMinutes())}` }; };

// Station, in der man an einem Datum ist (letzte Station mit Ankunft bis zu diesem Tag)
function stopForDate(date) {
  let found = null;
  for (const s of data.stops) {
    if (s.arrive && s.arrive <= date) found = s;
    if (!s.arrive && s.depart && s.depart >= date && !found) found = s;
  }
  return found || data.stops[0];
}

function renderTagebuch() {
  const entries = [...diary()].sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  const days = [];
  for (const e of entries) {
    if (!days.length || days.at(-1).date !== e.date) days.push({ date: e.date, items: [] });
    days.at(-1).items.push(e);
  }
  const me = getMe();
  return `
    <div class="row between diary-head">
      <p class="muted small" style="margin:0">Eure Erlebnisse, Gedanken und Fotos – für später.</p>
      <button class="btn primary" id="add-diary">＋ Eintrag</button>
    </div>
    ${days.length ? days.map((d) => `
      <div class="section-title"><h2>${fmtDate(d.date)}</h2><span class="muted small">${esc(stopForDate(d.date)?.city.replace(/\s*\(.*\)/, '') || '')}</span></div>
      ${d.items.map((e) => {
        const where = stopById(e.stopId);
        return `
        <article class="card diary-entry">
          <div class="row between">
            <div class="row">
              <span class="avatar" style="background:${authorColor(e.author)}">${esc((e.author || '?')[0])}</span>
              <div><strong>${esc(e.author || '?')}</strong>
                <div class="muted small">${esc(e.time || '')}${where ? ` · 📍 ${esc(where.city.replace(/\s*\(.*\)/, ''))}` : ''}</div></div>
            </div>
            ${e.author === me ? `<button class="btn small ghost" data-edit-diary="${e.id}">Bearbeiten</button>` : ''}
          </div>
          ${e.text ? `<p class="diary-text">${nl2br(e.text)}</p>` : ''}
          ${e.photos?.length ? `<div class="photo-grid n${Math.min(e.photos.length, 3)}">${e.photos.map((p, i) => `
            <img src="api/photos/${esc(p)}_t.jpg" alt="" loading="lazy" data-photo="${e.id}|${i}">`).join('')}</div>` : ''}
        </article>`;
      }).join('')}`).join('') : `
      <div class="empty diary-empty">
        <div style="font-size:2.5rem">📔</div>
        Noch keine Einträge.<br>Schreibt auf, was ihr erlebt – mit Fotos.
      </div>`}`;
}

function bindTagebuch() {
  $('#add-diary').onclick = () => editDiary(null);
  document.querySelectorAll('[data-edit-diary]').forEach((b) => b.onclick = () => editDiary(b.dataset.editDiary));
  document.querySelectorAll('[data-photo]').forEach((img) => img.onclick = () => {
    const [id, i] = img.dataset.photo.split('|');
    openLightbox(diary().find((e) => e.id === id).photos, Number(i));
  });
}

async function resizeImage(file, max, quality) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * scale); c.height = Math.round(img.naturalHeight * scale);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    return await new Promise((r) => c.toBlob(r, 'image/jpeg', quality));
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function uploadPhoto(file) {
  const id = uid() + uid();
  const [full, thumb] = await Promise.all([resizeImage(file, 1600, 0.82), resizeImage(file, 480, 0.75)]);
  for (const [name, blob] of [[`${id}.jpg`, full], [`${id}_t.jpg`, thumb]]) {
    const res = await fetch('api/photos/' + name, { method: 'PUT', headers: { 'Content-Type': 'image/jpeg' }, body: blob });
    if (!res.ok) throw new Error(res.status === 401 ? 'Nicht angemeldet' : 'Hochladen fehlgeschlagen');
  }
  return id;
}
const deletePhoto = (id) => Promise.all([`${id}.jpg`, `${id}_t.jpg`].map((n) => {
  if (window.caches) caches.open('interrail2027-photos').then((c) => c.delete(new URL('api/photos/' + n, location.href))).catch(() => {});
  return fetch('api/photos/' + n, { method: 'DELETE' }).catch(() => {});
}));

function editDiary(id) {
  const me = getMe();
  if (!me) { askWho(); return; }
  const now = nowLocal();
  const e = id ? diary().find((x) => x.id === id) : { text: '', photos: [], ...now, stopId: stopForDate(now.date)?.id };
  const canPhotos = Sync.mode === 'server';
  openForm(id ? 'Eintrag bearbeiten' : 'Neuer Tagebuch-Eintrag', [
    { key: 'text', label: 'Was habt ihr erlebt?', type: 'textarea', placeholder: 'Heute …' },
    ...(canPhotos ? [{ key: 'photos', label: 'Fotos', type: 'photos' }] : []),
    { row: [{ key: 'date', label: 'Datum', type: 'date' }, { key: 'time', label: 'Uhrzeit', type: 'time' }] },
    { key: 'stopId', label: 'Wo?', type: 'select', options: data.stops.map((s) => ({ value: s.id, label: s.city })) },
  ], e, async (v) => {
    const photos = v.photos || { keep: e.photos || [], files: [] };
    if (!v.text && !photos.keep.length && !photos.files.length) { alert('Schreib etwas oder füge ein Foto hinzu.'); return false; }
    let uploaded = [];
    try {
      for (const f of photos.files) uploaded.push(await uploadPhoto(f));
    } catch (err) {
      uploaded.forEach(deletePhoto);
      alert(`${err.message}. Fürs Hochladen von Fotos braucht es Internet – versuch es gleich nochmal.`);
      return false;
    }
    (e.photos || []).filter((p) => !photos.keep.includes(p)).forEach(deletePhoto);
    const target = id ? e : { id: uid(), author: me };
    Object.assign(target, { text: v.text, date: v.date || now.date, time: v.time, stopId: v.stopId, photos: [...photos.keep, ...uploaded] });
    if (!id) diary().push(target);
  }, id ? () => {
    if (!confirm('Diesen Eintrag mit allen Fotos löschen?')) return false;
    (e.photos || []).forEach(deletePhoto);
    data.diary = diary().filter((x) => x.id !== id);
  } : null);
}

function openLightbox(photos, index) {
  const box = document.createElement('div');
  box.className = 'lightbox';
  box.innerHTML = `
    <img alt="">
    ${photos.length > 1 ? '<button class="lb-prev" aria-label="Vorheriges Foto">‹</button><button class="lb-next" aria-label="Nächstes Foto">›</button>' : ''}
    <button class="lb-close">✕ Schliessen</button>
    <div class="lb-count"></div>`;
  const img = box.querySelector('img');
  const showAt = (i) => {
    index = (i + photos.length) % photos.length;
    img.src = `api/photos/${photos[index]}_t.jpg`; // Vorschau sofort, Vollbild danach
    const full = new Image();
    full.onload = () => { if (img.dataset.want === photos[index]) img.src = full.src; };
    img.dataset.want = photos[index];
    full.src = `api/photos/${photos[index]}.jpg`;
    box.querySelector('.lb-count').textContent = photos.length > 1 ? `${index + 1} / ${photos.length}` : '';
  };
  const close = () => { box.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = (ev) => { if (ev.key === 'Escape') close(); if (ev.key === 'ArrowLeft') showAt(index - 1); if (ev.key === 'ArrowRight') showAt(index + 1); };
  box.onclick = (ev) => {
    if (ev.target.closest('.lb-prev')) showAt(index - 1);
    else if (ev.target.closest('.lb-next')) showAt(index + 1);
    else close();
  };
  let x0 = null;
  box.ontouchstart = (ev) => { x0 = ev.touches[0].clientX; };
  box.ontouchend = (ev) => {
    if (x0 === null) return;
    const dx = ev.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50 && photos.length > 1) { ev.preventDefault(); showAt(index + (dx < 0 ? 1 : -1)); }
  };
  document.addEventListener('keydown', onKey);
  document.body.appendChild(box);
  showAt(index);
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
  { code: 'CHF', sym: 'Fr.', name: 'Franken', flag: '🇨🇭' },
  { code: 'EUR', sym: '€', name: 'Euro', flag: '🇩🇪' },
  { code: 'PLN', sym: 'zł', name: 'Złoty', flag: '🇵🇱' },
  { code: 'CZK', sym: 'Kč', name: 'Tschechische Kronen', flag: '🇨🇿' },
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
    ${me && pendingGiftsFrom(me).length ? `
    <div class="card ${codeHash(me) ? '' : 'code-missing'}">
      <div class="row between">
        <div>
          <strong>🔑 Dein Überraschungs-Code</strong>
          <div class="muted small">${codeHash(me)
            ? 'Ohne diesen Code kann niemand auf deine Ansicht wechseln, bis die Überraschungen offen sind.'
            : 'Noch nicht festgelegt – im Moment kann jedes Handy auf deine Ansicht wechseln.'}</div>
        </div>
        <button class="btn small ${codeHash(me) ? 'ghost' : 'primary'}" id="set-code">${codeHash(me) ? 'Ändern' : 'Festlegen'}</button>
      </div>
    </div>` : ''}

    <div class="section-title"><h2>💱 Währungsrechner</h2></div>
    <div class="card">
      <div class="conv">
        <input type="number" inputmode="decimal" id="amount" value="10" aria-label="Betrag">
        <select id="from-cur" aria-label="Währung" style="width:auto">${CURRENCIES.map((c) => `<option value="${c.code}">${c.flag} ${c.name}</option>`).join('')}</select>
      </div>
      <div id="conv-out" class="conv-out"></div>
      <div class="muted small" style="margin-top:10px">Kurse für 1 € (ungefähr, vor der Reise anpassen):</div>
      <div class="grid3" style="margin-top:6px">
        <label class="field">Franken<input type="number" step="0.01" data-rate="CHF" value="${r.CHF}"></label>
        <label class="field">Złoty<input type="number" step="0.01" data-rate="PLN" value="${r.PLN}"></label>
        <label class="field">Kronen (Kč)<input type="number" step="0.1" data-rate="CZK" value="${r.CZK}"></label>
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
      <p class="small" style="margin-top:0">${Sync.mode === 'server'
        ? 'Eure Daten werden automatisch zwischen euren Handys synchronisiert. Exportieren dient als Backup; ein Import ersetzt den gemeinsamen Stand.'
        : 'Die Daten liegen nur auf diesem Gerät. Exportiere sie, um sie an deine Reisebegleitung zu schicken oder als Backup zu sichern. Beim Import werden die Daten auf diesem Gerät ersetzt.'}</p>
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
  if ($('#set-code')) $('#set-code').onclick = setGiverCode;
  const amount = $('#amount'), from = $('#from-cur'), out = $('#conv-out');
  const fmt = (n) => n.toLocaleString('de-CH', { maximumFractionDigits: 2 });
  const rate = (code) => code === 'EUR' ? 1 : data.settings.rates[code] || 0;
  const update = () => {
    const v = parseFloat(amount.value) || 0;
    const eur = rate(from.value) ? v / rate(from.value) : 0;
    out.innerHTML = CURRENCIES.filter((c) => c.code !== from.value)
      .map((c) => `<div class="conv-row"><span>${c.flag} ${c.name}</span><span><strong>${fmt(eur * rate(c.code))}</strong> ${c.sym}</span></div>`).join('');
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

/* Wer noch verpackte Überraschungen verschenkt, kann sich einen Code geben.
   Bis die Überraschungen offen sind, lässt sich das Handy nur mit diesem Code
   auf diese Person umstellen. Gespeichert wird nur ein Hash des Codes. */
async function hashCode(code) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('interrail2027-code:' + code.trim()));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
const codeHash = (person) => data.settings.codes?.[person] || '';
// Überraschungen, die diese Person verschenkt und die noch nicht offen sind
const pendingGiftsFrom = (person) => data.activities.filter((a) => a.surprise && a.surprise.from === person && !isRevealDay(a));
const needsCode = (person) => person !== getMe() && !!codeHash(person) && pendingGiftsFrom(person).length > 0;

function askWho() {
  const people = data.trip.travelers;
  openForm('Wer benutzt dieses Handy?', [
    { key: 'me', label: 'Ich bin …', type: 'select', options: people.map((t) => ({ value: t, label: t })) },
    { key: 'code', label: '🔑 Code', type: 'password', placeholder: 'Nur nötig bis zu den Überraschungen', group: 'who-code' },
  ], { me: getMe() || people[0], code: '' }, async (v) => {
    if (needsCode(v.me) && (await hashCode(v.code)) !== codeHash(v.me)) {
      alert('Falscher Code.');
      return false;
    }
    setMe(v.me);
  });
  const sel = document.querySelector('#modal-fields select[name=me]');
  const toggle = () => document.querySelectorAll('#modal-fields [data-group="who-code"]')
    .forEach((el) => el.style.display = needsCode(sel.value) ? '' : 'none');
  sel.onchange = toggle; toggle();
}

function setGiverCode() {
  const me = getMe();
  openForm(`🔑 Code für ${me}`, [
    { key: 'code', label: 'Neuer Code (mind. 4 Zeichen)', type: 'password', required: true },
    { key: 'code2', label: 'Code wiederholen', type: 'password', required: true },
  ], {}, async (v) => {
    if (v.code.length < 4) { alert('Der Code braucht mindestens 4 Zeichen.'); return false; }
    if (v.code !== v.code2) { alert('Die beiden Codes sind nicht gleich.'); return false; }
    data.settings.codes = { ...(data.settings.codes || {}), [me]: await hashCode(v.code) };
  });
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
    if (f.type === 'photos') return `
      <div class="field photo-field" data-key="${f.key}">
        <div>${esc(f.label)}</div>
        <div class="photo-picks">${(v || []).map((id) => `
          <div class="photo-pick" data-id="${esc(id)}"><img src="api/photos/${esc(id)}_t.jpg" alt=""><button type="button" class="photo-x" aria-label="Foto entfernen">✕</button></div>`).join('')}</div>
        <label class="btn ghost small photo-add">📷 Fotos hinzufügen<input type="file" accept="image/*" multiple hidden></label>
      </div>`;
    if (f.type === 'docs') return `
      <div class="field doc-field" data-key="${f.key}"${f.group ? ` data-group="${f.group}"` : ''}>
        <div>${esc(f.label)}</div>
        <div class="doc-picks">${(v || []).map((d) => `
          <div class="doc-pick" data-id="${esc(d.id)}"><span>${docIcon(d)}</span>${docRow(d.name)}</div>`).join('')}</div>
        <label class="btn ghost small photo-add">📎 Dokument hinzufügen<input type="file" accept=".pdf,.pkpass,image/*,application/pdf" multiple hidden></label>
      </div>`;
    if (f.type === 'checkbox') return `<label class="inline"${f.group ? ` data-group="${f.group}"` : ''}><input type="checkbox" name="${f.key}" ${v ? 'checked' : ''}> ${esc(f.label)}</label>`;
    let input;
    if (f.type === 'textarea') input = `<textarea name="${f.key}" ${ph}>${esc(v)}</textarea>`;
    else if (f.type === 'select') input = `<select name="${f.key}">${f.options.map((o) => `<option value="${esc(o.value)}" ${String(v) === String(o.value) ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}</select>`;
    else input = `<input type="${f.type || 'text'}" name="${f.key}" value="${esc(v)}" ${ph} ${req}>`;
    return `<label class="field"${f.group ? ` data-group="${f.group}"` : ''}>${esc(f.label)}${input}</label>`;
  };
  $('#modal-fields').innerHTML = fields.map((f) => f.row ? `<div class="grid2"${f.group ? ` data-group="${f.group}"` : ''}>${f.row.map(fieldHtml).join('')}</div>` : fieldHtml(f)).join('');
  const flat = fields.flatMap((f) => f.row || [f]);
  // Foto-Felder: vorhandene Fotos entfernen, neue auswählen (mit Vorschau)
  document.querySelectorAll('#modal-fields .photo-field').forEach((pf) => {
    pf._files = [];
    const picks = pf.querySelector('.photo-picks');
    picks.onclick = (e) => {
      const x = e.target.closest('.photo-x');
      if (!x) return;
      const pick = x.closest('.photo-pick');
      if (pick.dataset.file) { pf._files = pf._files.filter((f) => f !== pick._file); URL.revokeObjectURL(pick.querySelector('img').src); }
      pick.remove();
    };
    pf.querySelector('input[type=file]').onchange = (e) => {
      for (const file of e.target.files) {
        pf._files.push(file);
        const div = document.createElement('div');
        div.className = 'photo-pick'; div.dataset.file = '1'; div._file = file;
        div.innerHTML = `<img src="${URL.createObjectURL(file)}" alt=""><button type="button" class="photo-x" aria-label="Foto entfernen">✕</button>`;
        picks.appendChild(div);
      }
      e.target.value = '';
    };
  });

  // Dokument-Felder
  document.querySelectorAll('#modal-fields .doc-field').forEach((df) => {
    const picks = df.querySelector('.doc-picks');
    picks.onclick = (e) => {
      const pick = e.target.closest('.photo-x')?.closest('.doc-pick');
      if (!pick) return;
      pick.remove();
    };
    df.querySelector('input[type=file]').onchange = (e) => {
      for (const file of e.target.files) {
        const div = document.createElement('div');
        div.className = 'doc-pick new'; div._file = file;
        div.innerHTML = `<span>📎</span>${docRow(file.name)}`;
        picks.appendChild(div);
      }
      e.target.value = '';
    };
  });

  const del = $('#modal-delete');
  del.style.display = onDelete ? '' : 'none';
  del.onclick = () => {
    if (onDelete() === false) return;
    save(); modal.close(); render();
  };
  $('#modal-cancel').onclick = () => modal.close();
  $('#modal-form').onsubmit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const out = {};
    flat.forEach((f) => {
      if (f.type === 'docs') {
        const df = form.querySelector(`.doc-field[data-key="${f.key}"]`);
        const old = values?.[f.key] || [];
        out[f.key] = { keep: [...df.querySelectorAll('.doc-pick[data-id]')].map((p) => { const d = old.find((x) => x.id === p.dataset.id); return { ...d, name: docNewName(p, d.name) }; }),
          files: [...df.querySelectorAll('.doc-pick.new')].map((p) => ({ file: p._file, name: docNewName(p, p._file.name) })) };
        return;
      }
      if (f.type === 'photos') {
        const pf = form.querySelector(`.photo-field[data-key="${f.key}"]`);
        out[f.key] = { keep: [...pf.querySelectorAll('.photo-pick[data-id]')].map((p) => p.dataset.id), files: pf._files };
        return;
      }
      const el = form.elements[f.key];
      out[f.key] = f.type === 'checkbox' ? el.checked : el.value.trim();
    });
    const btn = $('#modal-save'), label = btn.textContent;
    btn.disabled = true; btn.textContent = 'Speichern …';
    try {
      if ((await onSave(out)) === false) return;
    } finally {
      btn.disabled = false; btn.textContent = label;
    }
    save(); modal.close(); render();
  };
  modal.showModal();
  const first = modal.querySelector('input:not([type=checkbox]), textarea');
  if (first && !('ontouchstart' in window)) first.focus();
}

/* ---------- Synchronisierung ----------
   Läuft die App auf dem eigenen Server, wird der Stand dort gespeichert und
   alle 15 Sekunden abgeglichen. Haben beide Handys gleichzeitig etwas
   geändert, werden die Änderungen pro Eintrag zusammengeführt (Drei-Wege-
   Merge gegen den zuletzt gemeinsamen Stand). Auf GitHub Pages gibt es keinen
   Server – dann bleibt alles lokal wie bisher. */
const SYNC_KEY = 'interrail2027-sync';
const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
// Vergleich unabhängig von der Reihenfolge der Felder (Postgres sortiert JSON-Felder um)
const stable = (x) => Array.isArray(x) ? `[${x.map(stable).join(',')}]`
  : isObj(x) ? `{${Object.keys(x).sort().filter((k) => x[k] !== undefined).map((k) => JSON.stringify(k) + ':' + stable(x[k])).join(',')}}`
  : JSON.stringify(x);
const same = (a, b) => stable(a) === stable(b);
const isIdList = (x) => Array.isArray(x) && x.every((e) => isObj(e) && typeof e.id === 'string');
const ids = (list) => (list || []).map((e) => e.id);

function merge3(base, local, remote) {
  if (same(local, base)) return remote;
  if (same(remote, base)) return local;
  if (same(local, remote)) return local;
  if (isIdList(local) && isIdList(remote) && (base === undefined || isIdList(base))) {
    const B = new Map((base || []).map((e) => [e.id, e]));
    const L = new Map(local.map((e) => [e.id, e]));
    const R = new Map(remote.map((e) => [e.id, e]));
    // Reihenfolge: wer umsortiert hat, gewinnt
    const primary = same(ids(remote), ids(base)) ? local : remote;
    const secondary = primary === local ? remote : local;
    const order = [...ids(primary), ...ids(secondary).filter((id) => !ids(primary).includes(id))];
    const out = [];
    for (const id of order) {
      const b = B.get(id), l = L.get(id), r = R.get(id);
      if (l && r) out.push(merge3(b, l, r));
      else if (l) { if (!b || !same(l, b)) out.push(l); } // drüben gelöscht – ausser hier geändert
      else if (r) { if (!b || !same(r, b)) out.push(r); } // hier gelöscht – ausser drüben geändert
    }
    return out;
  }
  if (isObj(local) && isObj(remote)) {
    const b = isObj(base) ? base : {};
    const out = {};
    for (const k of new Set([...Object.keys(remote), ...Object.keys(local)])) {
      const v = merge3(b[k], local[k], remote[k]);
      if (v !== undefined) out[k] = v;
    }
    return out;
  }
  return local;
}

const Sync = {
  mode: 'local',
  state: '',
  meta: (() => { try { return JSON.parse(localStorage.getItem(SYNC_KEY)) || null; } catch { return null; } })()
    || { version: 0, base: null, dirty: false },
  busy: false, again: false, timer: null, listening: false, needsRender: false,

  persist() { localStorage.setItem(SYNC_KEY, JSON.stringify(this.meta)); },
  setState(s) { this.state = s; renderSyncStatus(); if (s === 'ok') precacheDocs(); },

  async start() {
    let res;
    try { res = await fetch('api/state', { cache: 'no-store' }); }
    catch {
      if (this.meta.base) { this.mode = 'server'; this.setState('offline'); this.listen(); }
      return;
    }
    if (res.status === 404 || !(res.headers.get('content-type') || '').includes('json')) return; // kein Server → lokal
    this.mode = 'server';
    this.listen();
    if (res.status === 401) return showLogin();
    if (!res.ok) return this.setState('error');
    this.applyRemote(await res.json());
    if (this.meta.dirty) this.push(); else this.setState('ok');
  },

  applyRemote({ version, data: remote }) {
    if (remote == null) { // Server ist noch leer → unseren Stand hochladen
      this.meta.version = version; this.meta.dirty = true; this.persist();
      return;
    }
    if (version === this.meta.version && this.meta.base) return;
    const fresh = () => JSON.parse(JSON.stringify(remote));  // eigene Kopie, base bleibt unverändert
    if (!this.meta.base) data = fresh();                    // erstes Mal auf diesem Handy
    else if (this.meta.dirty) data = JSON.parse(JSON.stringify(merge3(this.meta.base, data, remote)));
    else data = fresh();
    this.meta.base = remote; this.meta.version = version;
    this.persist(); persistLocal();
    requestRender();
  },

  changed() {
    this.meta.dirty = true; this.persist();
    if (this.mode !== 'server') return;
    this.setState('pending');
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.push(), 600);
  },

  async push() {
    if (this.mode !== 'server') return;
    if (this.busy) { this.again = true; return; }
    this.busy = true;
    try {
      for (let i = 0; i < 5 && this.meta.dirty; i++) {
        const snapshot = JSON.parse(JSON.stringify(data));
        const res = await fetch('api/state', {
          method: 'PUT', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ baseVersion: this.meta.version, data: snapshot }),
        });
        if (res.status === 401) { showLogin(); return; }
        if (res.status === 409) { this.applyRemote(await res.json()); continue; }
        if (!res.ok) { this.setState('error'); return; }
        this.meta.version = (await res.json()).version;
        this.meta.base = snapshot;
        if (same(data, snapshot)) this.meta.dirty = false;
        this.persist();
      }
      this.setState(this.meta.dirty ? 'pending' : 'ok');
    } catch {
      this.setState('offline');
    } finally {
      this.busy = false;
      if (this.again) { this.again = false; this.push(); }
    }
  },

  async pull() {
    if (this.mode !== 'server' || this.busy || $('#modal').open || $('#login')) return;
    try {
      const res = await fetch('api/state', { cache: 'no-store' });
      if (res.status === 401) return showLogin();
      if (!res.ok) return this.setState('error');
      this.applyRemote(await res.json());
      if (this.meta.dirty) this.push(); else this.setState('ok');
    } catch {
      this.setState('offline');
    }
  },

  listen() {
    if (this.listening) return;
    this.listening = true;
    setInterval(() => { if (document.visibilityState === 'visible') this.pull(); }, 15000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') this.pull(); });
    window.addEventListener('online', () => this.pull());
    $('#modal').addEventListener('close', () => flushRender());
    document.addEventListener('focusout', () => setTimeout(flushRender, 0));
  },
};

/* Nicht neu zeichnen, während jemand gerade tippt */
function requestRender() {
  const a = document.activeElement;
  if (Date.now() < giftShowUntil) { Sync.needsRender = true; setTimeout(flushRender, giftShowUntil - Date.now() + 50); return; }
  if ($('#modal').open || (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))) { Sync.needsRender = true; return; }
  render();
}
function flushRender() {
  if (Sync.needsRender) { Sync.needsRender = false; requestRender(); }
}

function renderSyncStatus() {
  const el = $('#sync-status');
  if (!el) return;
  const labels = {
    ok: '☁️ synchronisiert',
    pending: '⏳ wird gespeichert …',
    offline: '📴 offline – wird später synchronisiert',
    error: '⚠️ Synchronisierung fehlgeschlagen',
    login: '🔒 nicht angemeldet',
  };
  el.textContent = Sync.mode === 'server' ? labels[Sync.state] || '' : '';
}

function showLogin() {
  Sync.setState('login');
  if ($('#login')) return;
  const box = document.createElement('div');
  box.id = 'login';
  box.innerHTML = `
    <form class="card login-card">
      <div style="font-size:2.4rem">🚆</div>
      <h2>Interrail 2027</h2>
      <p class="muted small">Gib euer gemeinsames Reise-Passwort ein.</p>
      <input type="password" name="password" placeholder="Passwort" autocomplete="current-password" required>
      <p class="login-error small"></p>
      <button class="btn primary" type="submit" style="width:100%">Anmelden</button>
    </form>`;
  document.body.appendChild(box);
  const form = box.querySelector('form');
  form.onsubmit = async (e) => {
    e.preventDefault();
    const btn = form.querySelector('button');
    btn.disabled = true;
    try {
      const res = await fetch('api/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: form.password.value }),
      });
      if (!res.ok) throw new Error(res.status === 401 ? 'Falsches Passwort' : 'Anmeldung fehlgeschlagen');
      box.remove();
      await Sync.start();
      if (!getMe()) askWho();
    } catch (err) {
      form.querySelector('.login-error').textContent = err.message === 'Failed to fetch' ? 'Keine Verbindung' : err.message;
    } finally {
      btn.disabled = false;
    }
  };
}

/* ---------- Navigation ---------- */
let current = 'ablauf';
const VIEWS = {
  ablauf: [renderAblauf, bindAblauf],
  unternehmungen: [renderUnternehmungen, bindUnternehmungen],
  tagebuch: [renderTagebuch, bindTagebuch],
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

persistLocal();
render();
Sync.start().finally(() => { if (!getMe() && !$('#login')) askWho(); });

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
