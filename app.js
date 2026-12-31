'use strict';
/* Service Αυτοκινήτων — PWA, όλα τα δεδομένα τοπικά (localStorage + IndexedDB) */

const LS_KEY = 'carServiceApp.v1';
const APP_VERSION = '47 · 31/12/2026';
const DAY = 86400000;

const DEFAULT_TASKS = [
  { name: 'Λάδια + φίλτρο λαδιού', km: 7500, months: 12, source: 'Toyota EU: 15.000 χλμ/12 μήνες (βαριά χρήση 7.500/6)· προτίμηση ιδιοκτήτη 7.500/12.' },
  { name: 'Φίλτρο αέρα', km: 45000, months: 48, source: 'Toyota EU: 45.000 χλμ/48 μήνες.' },
  { name: 'Φίλτρο καμπίνας', km: 30000, months: 24, source: 'Toyota EU: ~30.000 χλμ/24 μήνες.' },
  { name: 'Μπουζί', km: 90000, months: null, source: 'Toyota EU: ιριδίου 90.000 χλμ.' },
  { name: 'Τακάκια εμπρός', km: null, months: null, source: 'Toyota: μόνο έλεγχος 12 μήνες. Αλλαγή με φθορά (<3mm).' },
  { name: 'Τακάκια πίσω', km: null, months: null, source: 'Toyota: μόνο έλεγχος 12 μήνες. Αλλαγή με φθορά.' },
  { name: 'Δίσκοι εμπρός', km: null, months: null, source: 'Toyota: μόνο έλεγχος. Αλλαγή στο MIN TH.' },
  { name: 'Δίσκοι πίσω', km: null, months: null, source: 'Toyota: μόνο έλεγχος. Αλλαγή στο MIN TH.' },
  { name: 'Υγρό φρένων', km: null, months: 24, source: 'Toyota EU: 24 μήνες.' },
  { name: 'Ψυκτικό υγρό', km: 60000, months: 36, source: 'Toyota LLC: 60.000/36, μετά 30.000/24· S-LLC 150.000/90.000.' },
  { name: 'Μπαταρία', km: null, months: 48, source: 'Toyota: μόνο έλεγχος· πρακτική ζωή 3–5 έτη.' },
  { name: 'Ελαστικά εμπρός', km: 50000, months: 60, source: 'Έλεγχος/εναλλαγή· πρακτική αλλαγή έως 10 έτη/φθορά.' },
  { name: 'Ελαστικά πίσω', km: 50000, months: 60, source: 'Έλεγχος/εναλλαγή· πρακτική αλλαγή έως 10 έτη/φθορά.' },
  { name: 'Αμορτισέρ', km: null, months: null, source: 'Toyota: έλεγχος ανάρτησης 24 μήνες· KYB αλλαγή ~80.000 χλμ.' },
  { name: 'Ευθυγράμμιση', km: 20000, months: 24, source: 'Πρακτική: κάθε χρόνο/16.000–19.000 χλμ.' },
  { name: 'Βαλβολίνες (κιβώτιο)', km: 80000, months: 48, source: 'Toyota: έλεγχος 48 μήνες· πρακτική 48.000–97.000 χλμ.' },
  { name: 'Ιμάντας/καδένα χρονισμού', km: null, months: null, source: 'Καδένα: χωρίς αλλαγή. Ιμάντας: όριο κατασκευαστή.' },
  { name: 'ΚΤΕΟ', km: null, months: 24, source: 'Νομική υποχρέωση 24 μήνες.' },
  { name: 'Τέλη κυκλοφορίας', km: null, months: 12, source: 'Ετήσια.' }
];

/* Λέξεις-κλειδιά (ελληνικά) για αναγνώριση εργασιών σε σημειώσεις Joplin */
const TASK_KEYWORDS = [
  ['Λάδια κινητήρα',   ['λάδια', 'λαδια', 'αλλαγή λαδιών', 'αλλαγη λαδιων', 'oil']],
  ['Φίλτρο λαδιού',    ['φίλτρο λαδιού', 'φιλτρο λαδιου', 'φίλτρο λαδιών']],
  ['Φίλτρο αέρα',      ['φίλτρο αέρα', 'φιλτρο αερα']],
  ['Φίλτρο καμπίνας',  ['φίλτρο καμπίνας', 'φιλτρο καμπινας', 'φίλτρο γύρης']],
  ['Μπουζί',           ['μπουζί', 'μπουζι', 'spark']],
  ['Υγρό φρένων',      ['υγρό φρένων', 'υγρο φρενων', 'υγρό φρενών']],
  ['Ψυκτικό υγρό',     ['αντιψυκτικό', 'αντιψυκτικο', 'ψυκτικό', 'ψυκτικο', 'παραφλού']],
  ['Ιμάντας χρονισμού',['ιμάντας χρονισμού', 'ιμαντας χρονισμου', 'ιμάντα χρονισμού', 'timing belt']],
  ['Τακάκια φρένων',   ['τακάκια', 'τακακια']],
  ['Δίσκοι φρένων',    ['δίσκοι', 'δισκοι', 'δίσκους']],
  ['Μπαταρία',         ['μπαταρία', 'μπαταρια', 'battery']],
  ['Ελαστικά',         ['ελαστικά', 'ελαστικα', 'λάστιχα', 'λαστιχα', 'ζυγοστάθμιση']],
  ['Ευθυγράμμιση',     ['ευθυγράμμιση', 'ευθυγραμμιση']],
  ['Αμορτισέρ',        ['αμορτισέρ', 'αμορτισερ']],
  ['Λάδι κιβωτίου',    ['λάδι κιβωτίου', 'λαδι κιβωτιου', 'βαλβολίνη', 'βαλβολινη', 'κιβώτιο', 'κιβωτιο']],
  ['ΚΤΕΟ',             ['κτεο', 'κτέο']],
  ['Συμπλέκτης',       ['συμπλέκτης', 'συμπλεκτης', 'δίσκος συμπλέκτη']],
  ['Διαφορικό',        ['διαφορικό', 'διαφορικο']],
  ['Αντλία νερού',     ['αντλία νερού', 'αντλια νερου']],
  ['Θερμοστάτης',      ['θερμοστάτης', 'θερμοστατης']]
];

let state = loadState();
let currentVehicleId = null;

function uid() { return 'id' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

function loadState() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) { const s = JSON.parse(raw); if (s && s.vehicles && s.history) return s; }
  } catch (e) { /* ignore */ }
  return { vehicles: [], history: [] };
}
function saveState() {
  localStorage.setItem(LS_KEY, JSON.stringify(state));
  scheduleSnapshot();
  scheduleGithubSync();
}

/* ---------- IndexedDB για φωτογραφίες ---------- */
function idbOpen() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('carServicePhotos', 2);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('photos')) db.createObjectStore('photos');
      if (!db.objectStoreNames.contains('snapshots')) db.createObjectStore('snapshots');
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function photoPut(id, blob) {
  const db = await idbOpen();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('photos', 'readwrite');
    tx.objectStore('photos').put(blob, id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
async function photoGet(id) {
  const db = await idbOpen();
  return new Promise((resolve, reject) => {
    const req = db.transaction('photos', 'readonly').objectStore('photos').get(id);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}
async function photoDelete(id) {
  const db = await idbOpen();
  return new Promise((resolve) => {
    const tx = db.transaction('photos', 'readwrite');
    tx.objectStore('photos').delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}
/* Σμίκρυνση φωτογραφιών (max 1600 px, JPEG) πριν την αποθήκευση */
async function compressImage(file) {
  try {
    if (!file || !/^image\//.test(file.type) || /gif|svg/.test(file.type)) return file;
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const MAX = 1600;
    const scale = Math.min(1, MAX / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size < 400000 && file.type === 'image/jpeg') { if (bmp.close) bmp.close(); return file; }
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale); canvas.height = Math.round(bmp.height * scale);
    canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
    if (bmp.close) bmp.close();
    const out = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', 0.82));
    return out && out.size < file.size ? out : file;
  } catch (e) { return file; }
}
function blobToDataURL(blob) {
  return new Promise((resolve) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.readAsDataURL(blob);
  });
}
function dataURLToBlob(dataURL) {
  const parts = dataURL.split(',');
  const mime = (parts[0].match(/:(.*?);/) || [])[1] || 'image/jpeg';
  const bin = atob(parts[1]);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new Blob([arr], { type: mime });
}

/* ---------- Βοηθητικά ημερομηνιών/αριθμών ---------- */
function todayISO() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function fmtDate(iso) {
  if (!iso) return '—';
  const p = iso.split('-');
  return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : iso;
}
function fmtKm(n) {
  if (n == null || isNaN(n)) return '—';
  return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' χλμ';
}
function fmtMoney(n) {
  if (n == null || isNaN(n)) return '';
  return n.toFixed(2).replace('.', ',') + ' €';
}
function addMonths(iso, months) {
  const d = new Date(iso + 'T00:00:00');
  const day = d.getDate();
  d.setDate(1); d.setMonth(d.getMonth() + months);
  d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function daysBetween(isoA, isoB) {
  return Math.round((new Date(isoB + 'T00:00:00') - new Date(isoA + 'T00:00:00')) / DAY);
}
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function parseNum(v) {
  if (v === '' || v == null) return null;
  const n = parseFloat(String(v).replace(/\s/g, '').replace(',', '.'));
  return isNaN(n) ? null : n;
}

/* ---------- Μηχανή κατάστασης (status engine) ---------- */
function vehicleById(id) { return state.vehicles.find((v) => v.id === id) || null; }

const INSPECT_DEFAULTS = [
  [/Τακάκια/, 15000, 12], [/Δίσκοι/, 30000, 24], [/Ελαστικά/, 10000, 12],
  [/Ευθυγράμμιση/, 20000, 24], [/Αμορτισέρ/, 30000, 24], [/Μπαταρία/, null, 12],
  [/Καδένα/, 100000, 60], [/Ιμάντας/, 30000, 24]
];
function inspectInterval(task) {
  if (task.inspectKm !== undefined || task.inspectMonths !== undefined)
    return { km: task.inspectKm ?? null, months: task.inspectMonths ?? null };
  for (const [re, km, mo] of INSPECT_DEFAULTS) if (re.test(task.name)) return { km, months: mo };
  return { km: null, months: null };
}
function lastInspectionForTask(vehicleId, task) {
  const entries = state.history.filter((h) =>
    h.vehicleId === vehicleId && h.kind === 'inspection' && h.taskId === task.id);
  if (!entries.length) return null;
  entries.sort((a, b) => (a.date < b.date ? 1 : -1) || ((b.km || 0) - (a.km || 0)));
  return entries[0];
}
function lastEntryForTask(vehicleId, task) {
  const entries = state.history.filter((h) =>
    h.vehicleId === vehicleId && h.kind !== 'inspection' && (h.taskId === task.id || (h.taskIds || []).includes(task.id) || h.taskName === task.name));
  if (!entries.length) return null;
  entries.sort((a, b) => (a.date < b.date ? 1 : -1) || ((b.km || 0) - (a.km || 0)));
  return entries[0];
}

/* Μέσος όρος χλμ/μήνα από ιστορικό χιλιομέτρων + καταχωρήσεις */
function avgKmPerMonth(vehicle) {
  const pts = [];
  (vehicle.odometerLog || []).forEach((o) => { if (o.date && o.km != null) pts.push(o); });
  state.history.filter((h) => h.vehicleId === vehicle.id && h.date && h.km != null)
    .forEach((h) => pts.push({ date: h.date, km: h.km }));
  if (vehicle.odometer != null) pts.push({ date: todayISO(), km: vehicle.odometer });
  if (pts.length < 2) return null;
  pts.sort((a, b) => (a.date < b.date ? -1 : 1));
  const first = pts[0], last = pts[pts.length - 1];
  const days = daysBetween(first.date, last.date);
  if (days < 20 || last.km <= first.km) return null;
  return (last.km - first.km) / (days / 30.44);
}

/* Επιστρέφει {status:'ok'|'soon'|'overdue'|'unknown', last, dueDate, dueKm, remKm, remDays, estDate, sortKey} */
function isNoteTask(t) {
  return t.note === true || (t.source || '').indexOf('Σημείωσή σου') === 0;
}

function sortedNotes(v) {
  return v.tasks.filter(isNoteTask).sort((a, b) => (a.noteOrder ?? 0) - (b.noteOrder ?? 0));
}
function reorderNotes(v, fromIdx, toIdx) {
  const notes = sortedNotes(v);
  if (fromIdx < 0 || toIdx < 0 || fromIdx >= notes.length || toIdx >= notes.length) return false;
  const moved = notes.splice(fromIdx, 1)[0];
  notes.splice(toIdx, 0, moved);
  notes.forEach((n, i) => { n.noteOrder = i * 10; });
  return true;
}
function noteToTop(v, tid) {
  const notes = sortedNotes(v);
  const idx = notes.findIndex((n) => n.id === tid);
  if (idx <= 0) return false;
  return reorderNotes(v, idx, 0);
}
if (typeof window !== 'undefined') { window.reorderNotes = reorderNotes; window.noteToTop = noteToTop; }
function noteText(t) {
  return (t.source || '').replace(/^Σημείωσή σου \(Microsoft To Do, 19\/12\/2026\)\.\s*/, '');
}

function taskStatus(vehicle, task) {
  if (task.recheckKm != null && isNoteTask(task) && !task.noteDone) {
    const remKm = vehicle.odometer != null ? task.recheckKm - vehicle.odometer : null;
    const status = remKm != null && remKm < 0 ? 'overdue' : (remKm != null && remKm <= 500 ? 'soon' : 'ok');
    return { status, last: { date: todayISO(), km: vehicle.odometer }, dueDate: null, dueKm: task.recheckKm, remKm, remDays: null, estDate: null, sortKey: status === 'overdue' ? 0 : status === 'soon' ? 1 : 2, urgency: remKm != null ? remKm / 15 : 99999, recheck: true };
  }
  const last = lastEntryForTask(vehicle.id, task);
  if (!last) return { status: 'unknown', last: null, sortKey: 3 };
  const today = todayISO();
  let dueDate = null, dueKm = null, remKm = null, remDays = null, estDate = null;

  if (task.months && last.date) dueDate = addMonths(last.date, task.months);
  if (task.km && last.km != null) dueKm = last.km + task.km;
  if (dueKm != null && vehicle.odometer != null) remKm = dueKm - vehicle.odometer;
  if (dueDate) remDays = daysBetween(today, dueDate);

  /* Εκτίμηση ημερομηνίας λήξης χλμ με βάση μέσο όρο */
  if (remKm != null) {
    const avg = avgKmPerMonth(vehicle);
    if (avg && avg > 0) {
      const d = new Date(Date.now() + (remKm / avg) * 30.44 * DAY);
      estDate = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }
  }

  /* Αναβολή (snooze): μεταθέτει την ενεργή λήξη */
  let effRemDays = remDays, effRemKm = remKm;
  if (task.snoozeDate) effRemDays = daysBetween(today, task.snoozeDate);
  if (task.snoozeKm != null && vehicle.odometer != null) effRemKm = task.snoozeKm - vehicle.odometer;

  const overdue = (effRemDays != null && effRemDays < 0) || (effRemKm != null && effRemKm < 0);
  const soon = !overdue && ((effRemDays != null && effRemDays <= 30) || (effRemKm != null && effRemKm <= 500));

  /* Έλεγχος χωρίς αντικατάσταση: ο τελευταίος έλεγχος OK μεταθέτει την κρίση στον επόμενο έλεγχο */
  const insp = lastInspectionForTask(vehicle.id, task);
  const iv = inspectInterval(task);
  let nextInspectDate = null, nextInspectKm = null, inspectDue = false, inspectedOk = false;
  if (insp && insp.date >= last.date) {
    nextInspectDate = task.nextInspectDate || (iv.months ? addMonths(insp.date, iv.months) : null);
    nextInspectKm = task.nextInspectKm != null ? task.nextInspectKm : (iv.km && insp.km != null ? insp.km + iv.km : null);
    const iRemDays = nextInspectDate ? daysBetween(today, nextInspectDate) : null;
    const iRemKm = (nextInspectKm != null && vehicle.odometer != null) ? nextInspectKm - vehicle.odometer : null;
    inspectDue = (iRemDays != null && iRemDays <= 30) || (iRemKm != null && iRemKm <= 500);
    inspectedOk = !inspectDue;
  } else if (iv.km || iv.months) {
    nextInspectDate = iv.months && last.date ? addMonths(last.date, iv.months) : null;
    nextInspectKm = task.nextInspectKm != null ? task.nextInspectKm : (iv.km && last.km != null ? last.km + iv.km : null);
    const iRemDays = nextInspectDate ? daysBetween(today, nextInspectDate) : null;
    const iRemKm = (nextInspectKm != null && vehicle.odometer != null) ? nextInspectKm - vehicle.odometer : null;
    inspectDue = (iRemDays != null && iRemDays <= 30) || (iRemKm != null && iRemKm <= 500);
  }

  let status, sortKey;
  const noDue = dueDate == null && dueKm == null && !inspectDue && !insp && !iv.km && !iv.months;
  if (inspectedOk) { status = 'ok'; sortKey = 2; }
  else if (overdue) { status = 'overdue'; sortKey = 0; }
  else if (inspectDue) { status = 'inspect'; sortKey = 1; }
  else if (soon) { status = 'soon'; sortKey = 1; }
  else if (noDue) { status = 'unknown'; sortKey = 3; }
  else { status = 'ok'; sortKey = 2; }
  const iRemKmU = (nextInspectKm != null && vehicle.odometer != null) ? (nextInspectKm - vehicle.odometer) / 15 : 99999;
  const urgency = Math.min(
    effRemDays != null ? effRemDays : 99999,
    effRemKm != null ? effRemKm / 15 : 99999,
    iRemKmU);
  return { status, last, dueDate, dueKm, remKm, remDays, estDate, sortKey, urgency, insp, nextInspectDate, nextInspectKm, inspectedOk };
}

function statusChip(st) {
  if (st.status === 'overdue') return '<span class="chip overdue">Εκπρόθεσμη</span>';
  if (st.status === 'soon') return '<span class="chip soon">Πλησιάζει</span>';
  if (st.status === 'inspect') return '<span class="chip soon">🔍 Ώρα για έλεγχο</span>';
  if (st.status === 'ok') return '<span class="chip ok">' + (st.inspectedOk ? 'Ελέγχθηκε OK' : 'ΟΚ') + '</span>';
  return '<span class="chip unknown">Χωρίς ιστορικό</span>';
}

function dueText(vehicle, task, st) {
  if (st.recheck) return '🔁 Επανέλεγχος παρατήρησης στα ' + fmtKm(st.dueKm) + (st.remKm != null ? (st.remKm >= 0 ? ' — απομένουν ' + fmtKm(st.remKm) : ' — πέρασες κατά ' + fmtKm(-st.remKm) + ', ώρα ελέγχου!') : '');
  if (!st.last) return 'Δεν έχει καταχωρηθεί ποτέ — τσέκαρέ την όταν γίνει.';
  const parts = [];
  parts.push('Τελευταία: ' + fmtDate(st.last.date) + (st.last.km != null ? ' · ' + fmtKm(st.last.km) : ''));
  const dueParts = [];
  if (st.dueDate) dueParts.push(fmtDate(st.dueDate));
  if (st.dueKm != null) dueParts.push(fmtKm(st.dueKm));
  if (dueParts.length) parts.push('Επόμενη: ' + dueParts.join(' ή '));
  const rem = [];
  if (st.remKm != null) rem.push(st.remKm >= 0 ? 'απομένουν ' + fmtKm(st.remKm) : 'πέρασες κατά ' + fmtKm(-st.remKm));
  if (st.remDays != null) rem.push(st.remDays >= 0 ? st.remDays + ' ημέρες' : 'πριν ' + (-st.remDays) + ' ημέρες');
  if (rem.length) parts.push(rem.join(' · '));
  if (st.estDate && st.remKm != null && st.remKm >= 0) parts.push('εκτίμηση λήξης χλμ: ~' + fmtDate(st.estDate));
  if (task.snoozeDate || task.snoozeKm != null) parts.push('⏸ αναβολή ενεργή');
  if (st.insp) parts.push('🔍 Τελευταίος έλεγχος: ' + fmtDate(st.insp.date) + (st.insp.km != null ? ' · ' + fmtKm(st.insp.km) : '') + ' — OK, χωρίς αλλαγή');
  if (st.nextInspectDate || st.nextInspectKm != null) {
    const np = [];
    if (st.nextInspectDate) np.push(fmtDate(st.nextInspectDate));
    if (st.nextInspectKm != null) np.push(fmtKm(st.nextInspectKm));
    parts.push('Επόμενος έλεγχος: ' + np.join(' ή '));
  }
  return parts.join('<br>');
}


let expandedTaskId = null;
let expandedKey = null;
function shortDue(st) {
  if (!st.last) return 'χωρίς ιστορικό';
  if (st.status === 'inspect') return 'ώρα για έλεγχο';
  const bits = [];
  if (st.nextInspectKm != null) bits.push('🔍 ' + fmtKm(st.nextInspectKm));
  if (st.remKm != null) bits.push(st.remKm >= 0 ? 'σε ' + fmtKm(st.remKm) : 'πέρασες ' + fmtKm(-st.remKm));
  if (st.remDays != null) bits.push(st.remDays >= 0 ? 'σε ' + st.remDays + ' ημ.' : 'πριν ' + (-st.remDays) + ' ημ.');
  return bits.join(' · ') || '—';
}
function statusDot(st) {
  const c = st.status === 'overdue' ? '#d64545' : (st.status === 'soon' || st.status === 'inspect') ? '#e8a13a' : st.status === 'ok' ? '#3aa655' : '#9aa3ad';
  return '<span class="dot" style="background:' + c + '"></span>';
}

/* ---------- Modal ---------- */
const backdrop = document.getElementById('modal-backdrop');
const modalContent = document.getElementById('modal-content');
function openModal(html) { modalContent.innerHTML = html; backdrop.classList.remove('hidden'); }
function closeModal() { backdrop.classList.add('hidden'); modalContent.innerHTML = ''; }
backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeModal(); });

/* ---------- Κεντρική οθόνη ---------- */
function goHome() {
  closeModal();
  if (history.state && history.state.vehicleId) { history.back(); return; }
  currentVehicleId = null;
  render();
  window.scrollTo(0, 0);
}
function openVehicle(id, fromPop) {
  currentVehicleId = id;
  if (!fromPop && !(history.state && history.state.vehicleId === id)) { try { history.pushState({ vehicleId: id }, ''); } catch (e) { /* ignore */ } }
  render();
  window.scrollTo(0, 0);
}
function render() {
  const home = document.getElementById('view-home');
  const veh = document.getElementById('view-vehicle');
  try {
    if (currentVehicleId && vehicleById(currentVehicleId)) {
      home.classList.add('hidden'); veh.classList.remove('hidden');
      renderVehicleDetail(vehicleById(currentVehicleId));
    } else {
      currentVehicleId = null;
      veh.classList.add('hidden'); home.classList.remove('hidden');
      renderHome();
    }
  } catch (err) {
    /* Αν κάτι σπάσει στην εμφάνιση, δείξε σφάλμα με έξοδο διαφυγής αντί να κολλήσει η οθόνη */
    veh.classList.add('hidden'); home.classList.remove('hidden');
    currentVehicleId = null;
    const sum = document.getElementById('summary');
    sum.innerHTML = '<div class="card"><h2>⚠️ Κάτι πήγε στραβά στην εμφάνιση</h2>' +
      '<p class="task-meta">' + esc(err && err.message ? err.message : String(err)) + '</p>' +
      '<div class="btn-row"><button class="btn primary" id="err-home">← Αρχική οθόνη</button>' +
      '<button class="btn" id="err-reload">🔄 Επαναφόρτωση</button></div></div>';
    document.getElementById('err-home').addEventListener('click', () => { try { renderHome(); } catch (e) { location.reload(); } });
    document.getElementById('err-reload').addEventListener('click', () => location.reload());
  }
  document.getElementById('nav-home').classList.toggle('active', !currentVehicleId);
}

function renderHome() {
  const fr = document.getElementById('firstrun');
  const sum = document.getElementById('summary');
  fr.classList.toggle('hidden', state.vehicles.length > 0);
  sum.innerHTML = '';
  if (state.vehicles.length) {
    const h = document.createElement('h2');
    h.className = 'picker-title';
    h.textContent = 'Διάλεξε αυτοκίνητο';
    sum.appendChild(h);
  }
  state.vehicles.forEach((v) => {
    const rows = v.tasks.map((t) => ({ t, st: taskStatus(v, t) }))
      .sort((a, b) => (a.st.sortKey - b.st.sortKey) || ((a.st.urgency ?? 99999) - (b.st.urgency ?? 99999)));
    const overdueCount = rows.filter((r) => r.st.status === 'overdue').length;
    const soonCount = rows.filter((r) => r.st.status === 'soon').length;
    const inspectCount = rows.filter((r) => r.st.status === 'inspect').length;
    const noteCount = v.tasks.filter((t) => isNoteTask(t) && !t.noteDone).length;
    const nextRow = rows.find((r) => r.st.status === 'overdue' || r.st.status === 'soon' || r.st.status === 'inspect');
    const card = document.createElement('div');
    card.className = 'vehicle-card picker-card';
    card.setAttribute('data-open', v.id);
    card.innerHTML =
      '<div class="picker-main"><h2>🚗 ' + esc(v.name) + '</h2>' +
      '<div class="vehicle-sub">' + esc([v.model, v.year, v.plate].filter(Boolean).join(' · ')) + '</div>' +
      '<div class="vehicle-sub">' +
        (noteCount ? '<b style="color:var(--amber)">⚠️ ' + noteCount + ' παρατηρήσεις</b> ' : '') +
        (overdueCount ? '<b style="color:var(--red)">' + overdueCount + ' εκπρόθεσμες</b> ' : '') +
        (soonCount ? '<b style="color:var(--amber)">' + soonCount + ' πλησιάζουν</b> ' : '') +
        (inspectCount ? '<b style="color:var(--amber)">🔍 ' + inspectCount + ' για έλεγχο</b>' : '') +
        (!noteCount && !overdueCount && !soonCount && !inspectCount ? 'Όλα εντάξει ✓' : '') +
      '</div>' +
      (nextRow ? '<div class="vehicle-sub">Επόμενη δουλειά: <b>' + esc(nextRow.t.name) + '</b></div>' : '') +
      '</div>' +
      '<div class="picker-side"><div class="odo">' + fmtKm(v.odometer) + '</div><div class="picker-arrow">›</div></div>';
    sum.appendChild(card);
  });
  bindHomeEvents(sum);
}

function bindHomeEvents(root) {
  root.querySelectorAll('[data-open]').forEach((el) => el.addEventListener('click', () => {
    openVehicle(el.getAttribute('data-open'));
  }));
  root.querySelectorAll('[data-tick]').forEach((el) => el.addEventListener('click', () => {
    const [vid, tid] = el.getAttribute('data-tick').split('|');
    openDoneForm(vehicleById(vid), vehicleById(vid).tasks.find((t) => t.id === tid));
  }));
  root.querySelectorAll('[data-odo]').forEach((el) => el.addEventListener('click', () =>
    openOdometerForm(vehicleById(el.getAttribute('data-odo')))));
  root.querySelectorAll('[data-addhist]').forEach((el) => el.addEventListener('click', () =>
    openHistoryForm(el.getAttribute('data-addhist'))));
  root.querySelectorAll('[data-parts]').forEach((el) => el.addEventListener('click', () => {
    const [vid, tid] = el.getAttribute('data-parts').split('|');
    const veh = vehicleById(vid);
    openPartSearch(veh, veh.tasks.find((t) => t.id === tid).name.toLowerCase());
  }));
  root.querySelectorAll('[data-taskmenu]').forEach((el) => el.addEventListener('click', () => {
    const [vid, tid] = el.getAttribute('data-taskmenu').split('|');
    openTaskMenu(vehicleById(vid), vehicleById(vid).tasks.find((t) => t.id === tid));
  }));
}

/* ---------- Οθόνη οχήματος ---------- */
function renderVehicleDetail(v) {
  const el = document.getElementById('vehicle-detail');
  const hist = state.history.filter((h) => h.vehicleId === v.id)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
  const byYear = {};
  hist.forEach((h) => { const y = (h.date || '').slice(0, 4) || '?'; byYear[y] = (byYear[y] || 0) + (h.cost || 0); });
  const years = Object.keys(byYear).sort().reverse();

  const vin = cleanVin(v.vin);
  const vInfo = vinInfoText(vin);
  const vProblems = validateVin(vin);
  let html = '<div class="card"><h2>🚗 ' + esc(v.name) + '</h2>' +
    '<div class="vehicle-sub">' + esc([v.model, v.year, v.engine, v.plate].filter(Boolean).join(' · ')) + '</div>' +
    '<p>Τρέχοντα χιλιόμετρα: <b>' + fmtKm(v.odometer) + '</b>' +
    (avgKmPerMonth(v) ? ' · μέσος όρος ~' + fmtKm(avgKmPerMonth(v)) + '/μήνα' : '') + '</p>' +
    (vin
      ? '<p>VIN: <b>' + esc(vin) + '</b> <button class="btn small" id="vd-copyvin">📋 Αντιγραφή</button>' +
        (vInfo ? '<br><span class="task-meta">' + esc(vInfo) + '</span>' : '') +
        (vProblems.length ? '<br><span style="color:var(--amber)">⚠️ ' + esc(vProblems.join(' ')) + '</span>' : '') + '</p>'
      : '<p class="task-meta">VIN: δεν έχει καταχωρηθεί — πρόσθεσέ το από την επεξεργασία οχήματος για αναζήτηση ανταλλακτικών.</p>') +
    '<div class="btn-row">' +
    '<button class="btn small primary" id="vd-odo">🔢 Ενημέρωση χλμ</button>' +
    '<button class="btn small" id="vd-addhist">➕ Νέα καταχώρηση</button>' +
    '<button class="btn small" id="vd-parts">🔎 Εύρεση ανταλλακτικού</button>' +
    '<button class="btn small" id="vd-edit">✏️ Επεξεργασία οχήματος</button>' +
     '<button class="btn small" id="vd-tasks">🛠 Πρόγραμμα service</button>' +
    '<button class="btn small" id="vd-fixkm">🔧 Διόρθωση χλμ εγγραφών</button>' +
    '</div></div>';

  html += renderManualCard(v);
  const noteTasks = v.tasks.filter(isNoteTask)
    .sort((a, b) => ((a.noteDone ? 1 : 0) - (b.noteDone ? 1 : 0)) || ((a.noteOrder ?? 0) - (b.noteOrder ?? 0)));
  if (noteTasks.length) {
    html += '<div class="card notes-card"><h3>⚠️ Παρατηρήσεις — να ελεγχθούν / να ρωτήσω τον μηχανικό (' + noteTasks.filter((t) => !t.noteDone).length + ')</h3>';
    noteTasks.forEach((t) => {
      const open = expandedTaskId === t.id;
      html += '<div class="task-line note-line' + (open ? ' open' : '') + (t.noteDone ? ' note-done' : '') + '" data-expand="' + t.id + '">' +
        '<span class="note-dot">' + (t.noteDone ? '✓' : '⚠️') + '</span>' +
        '<span class="task-line-name' + (t.noteDone ? ' struck' : '') + '">' + esc(t.name) + '</span>' +
        (t.recheckKm != null && !t.noteDone ? '<span class="task-line-due" style="' + ((v.odometer||0) >= t.recheckKm ? 'color:var(--red,#c0392b);font-weight:bold' : '') + '">🔁 ' + fmtKm(t.recheckKm) + ((v.odometer||0) >= t.recheckKm ? ' — ώρα ελέγχου!' : ' (σε ' + fmtKm(t.recheckKm - (v.odometer||0)) + ')') + '</span>' : '') +
        '<button type="button" class="note-drag" data-drag="' + t.id + '" title="Σύρε για αναδιάταξη" aria-label="Σύρε για αναδιάταξη">☰</button>' +
        (t.noteDone ? '' : '<button class="tick-btn small-tick" data-notedone="' + v.id + '|' + t.id + '" title="Έγινε / ελέγχθηκε">✓</button>') +
        '<span class="chev">' + (open ? '▾' : '▸') + '</span></div>';
      if (open) {
        const comments = t.comments || [];
        html += '<div class="task-detail">' +
          (noteText(t) ? '<div class="task-meta">📝 ' + esc(noteText(t)) + '</div>' : '') +
          comments.map((c, ci) =>
            '<div class="task-meta comment-line">💬 <b>' + fmtDate(c.date) + '</b> ' + esc(c.text) +
            ' <button class="btn small danger" data-delcomment="' + v.id + '|' + t.id + '|' + ci + '" title="Διαγραφή σχολίου">✕</button></div>').join('') +
          '<div class="btn-row">' +
          (t.noteDone
            ? '<button class="btn small" data-noteundo="' + v.id + '|' + t.id + '">↩ Επαναφορά</button>' +
              '<button class="btn small danger" data-notedel="' + v.id + '|' + t.id + '">🗑 Διαγραφή οριστικά</button>'
            : '<button class="btn small primary" data-notedone="' + v.id + '|' + t.id + '">✓ Έγινε / ελέγχθηκε</button>') +
          '<button class="btn small" data-noteedit="' + v.id + '|' + t.id + '">✏️ Επεξεργασία</button>' +
          '<button class="btn small" data-addcomment="' + v.id + '|' + t.id + '">💬 Σχόλιο</button>' +
          '<button class="btn small" data-notetop="' + v.id + '|' + t.id + '">⏫ Πάνω-πάνω</button>' +
          '<button class="btn small" data-noteup="' + v.id + '|' + t.id + '">⬆ Πιο επείγον</button>' +
          '<button class="btn small" data-notedown="' + v.id + '|' + t.id + '">⬇ Λιγότερο επείγον</button>' +
          '<button class="btn small" data-parts="' + v.id + '|' + t.id + '">🔎 Ανταλλακτικό</button>' +
          '<button class="btn small" data-msearch="' + v.id + '|' + t.id + '">📚 Ψάξε στα manual</button>' +
          '<button class="btn small" data-askai="' + v.id + '|' + t.id + '">🤖 Ρώτα AI</button>' +
          '<button class="btn small" data-manual="' + v.id + '|' + t.id + '">📖 Manual</button>' +
          '<button class="btn small" data-taskmenu="' + v.id + '|' + t.id + '">⋯ Περισσότερα</button>' +
          '</div></div>';
      }
    });
    html += '<div class="btn-row"><button class="btn small" id="vd-addnote">＋ Νέα παρατήρηση</button></div></div>';
  }

  const taskRows = v.tasks.filter((t) => !isNoteTask(t) || (t.recheckKm != null && !t.noteDone)).map((t) => ({ t, st: taskStatus(v, t) }))
    .sort((a, b) => (a.st.sortKey - b.st.sortKey) || ((a.st.urgency ?? 99999) - (b.st.urgency ?? 99999)));
  html += '<div class="card"><h3>🧰 Δουλειές service</h3>';
  taskRows.forEach(({ t, st }) => {
    const open = expandedTaskId === t.id;
    html += '<div class="task-line' + (open ? ' open' : '') + '" data-expand="' + t.id + '">' +
      statusDot(st) +
      '<span class="task-line-name">' + esc(t.name) + '</span>' +
      '<span class="task-line-due">' + esc(shortDue(st)) + '</span>' +
      (isNoteTask(t) ? '<button class="tick-btn small-tick" data-notedone="' + v.id + '|' + t.id + '" title="Ελέγχθηκε">✓</button>' : '<button class="tick-btn small-tick" data-tick="' + v.id + '|' + t.id + '" title="Έγινε">✓</button>') +
      '<span class="chev">' + (open ? '▾' : '▸') + '</span></div>';
    if (open) {
      const iv = [];
      if (t.km) iv.push('κάθε ' + fmtKm(t.km));
      if (t.months) iv.push('κάθε ' + t.months + ' μήνες');
      html += '<div class="task-detail">' +
        '<div class="task-meta">' + dueText(v, t, st) + '</div>' +
        (iv.length ? '<div class="task-meta">Διάστημα: ' + iv.join(' ή ') + '</div>' : '') +
        (t.source ? '<div class="task-meta">📖 ' + esc(t.source) + '</div>' : '') +
        '<div class="btn-row">' +
        '<button class="btn small primary" data-tick="' + v.id + '|' + t.id + '">✓ Έγινε τώρα</button>' +
        '<button class="btn small" data-inspect="' + v.id + '|' + t.id + '">🔍 Έλεγχος OK</button>' +
        '<button class="btn small" data-parts="' + v.id + '|' + t.id + '">🔎 Ανταλλακτικό</button>' +
        '<button class="btn small" data-msearch="' + v.id + '|' + t.id + '">📚 Ψάξε στα manual</button>' +
          '<button class="btn small" data-askai="' + v.id + '|' + t.id + '">🤖 Ρώτα AI</button>' +
        '<button class="btn small" data-manual="' + v.id + '|' + t.id + '">📖 Manual</button>' +
        '<button class="btn small" data-taskmenu="' + v.id + '|' + t.id + '">⋯ Περισσότερα</button>' +
        '</div></div>';
    }
  });
  html += '</div>';

  html += renderPartsSpecs(v);

  html += '<div class="card"><h3>💶 Κόστος ανά έτος</h3>';
  if (!years.length) html += '<p class="empty">Δεν υπάρχουν καταχωρήσεις ακόμη.</p>';
  years.forEach((y) => {
    html += '<div class="total-line"><span>' + esc(y) + '</span><b>' + fmtMoney(byYear[y]) + '</b></div>';
  });
  html += '</div>';

  html += '<div class="card"><h3>📋 Ιστορικό παρεμβάσεων</h3>';
  if (!hist.length) html += '<p class="empty">Καμία καταχώρηση ακόμη. Πρόσθεσε την πρώτη ή εισήγαγε από Joplin.</p>';
  hist.forEach((h) => {
    const open = expandedKey === 'h:' + h.id;
    html += '<div class="task-line' + (open ? ' open' : '') + '" data-xpand="h:' + h.id + '">' +
      '<span class="task-line-name">' + esc(h.taskName || 'Εργασία') + '</span>' +
      '<span class="task-line-due">' + fmtDate(h.date) + (h.cost != null ? ' · ' + fmtMoney(h.cost) : '') + '</span>' +
      '<span class="chev">' + (open ? '▾' : '▸') + '</span></div>';
    if (open) {
      html += '<div class="task-detail"><div class="task-meta">' + fmtDate(h.date) + (h.km != null ? ' · ' + fmtKm(h.km) : '') +
        (h.cost != null ? ' · <b>' + fmtMoney(h.cost) + '</b>' : '') +
        (h.parts ? '<br>🔩 ' + esc(h.parts) : '') +
        (h.notes ? '<br>📝 ' + esc(h.notes) : '') + '</div>' +
        (h.photoIds && h.photoIds.length ? '<div class="thumbs" data-thumbs="' + h.id + '"></div>' : '') +
        '<div class="btn-row"><button class="btn small" data-histmenu="' + h.id + '">⋯ Επιλογές καταχώρησης</button></div></div>';
    }
  });
  html += '</div>';
  el.innerHTML = html;

  document.getElementById('vd-odo').addEventListener('click', () => openOdometerForm(v));
  document.getElementById('vd-parts').addEventListener('click', () => openPartSearch(v, ''));
  const cvBtn = document.getElementById('vd-copyvin');
  if (cvBtn) cvBtn.addEventListener('click', () => copyText(vin, cvBtn));
  document.getElementById('vd-addhist').addEventListener('click', () => openHistoryForm(v.id));
  document.getElementById('vd-edit').addEventListener('click', () => openVehicleForm(v));
  document.getElementById('vd-tasks').addEventListener('click', () => openTasksEditor(v));
  document.getElementById('vd-fixkm').addEventListener('click', () => {
    const crit = prompt('Ποιες εγγραφές να διορθωθούν;\n• Ακριβώς: 267000\n• Ξεκινούν από: 267\n• Πάνω από: >261631\n• Κάτω από: <200000', '>261631');
    if (crit === null) return;
    const to = prompt('Νέα τιμή χλμ για όλες αυτές:', '261000');
    if (to === null) return;
    const t = parseInt(String(to).replace(/[^0-9]/g,''),10);
    if (!t) { alert('Δώσε αριθμό χλμ.'); return; }
    const c = String(crit).trim();
    let match, desc;
    if (c.startsWith('>')) { const n=parseInt(c.slice(1).replace(/[^0-9]/g,''),10); match=(km)=>km>n; desc='πάνω από '+n.toLocaleString('el-GR'); }
    else if (c.startsWith('<')) { const n=parseInt(c.slice(1).replace(/[^0-9]/g,''),10); match=(km)=>km<n; desc='κάτω από '+n.toLocaleString('el-GR'); }
    else if (c.replace(/[^0-9]/g,'').length<=4) { const pre=c.replace(/[^0-9]/g,''); match=(km)=>String(km).startsWith(pre); desc='που ξεκινούν από '+pre; }
    else { const n=parseInt(c.replace(/[^0-9]/g,''),10); match=(km)=>km===n; desc='ακριβώς '+n.toLocaleString('el-GR'); }
    const hits = state.history.filter((h) => h.vehicleId === v.id && h.km && match(h.km));
    if (!hits.length) { alert('Δεν βρέθηκε καμία εγγραφή ' + desc + ' σε αυτό το όχημα.'); return; }
    const list = hits.slice(0,15).map((h)=>'• '+(h.date||'')+' · '+h.km.toLocaleString('el-GR')+' χλμ').join('\n');
    if (!confirm('Βρέθηκαν '+hits.length+' εγγραφές '+desc+':\n'+list+(hits.length>15?'\n…και άλλες '+(hits.length-15):'')+'\n\nΌλες να γίνουν '+t.toLocaleString('el-GR')+' χλμ;')) return;
    hits.forEach((h) => { h.km = t; });
    saveState(); render();
    alert('Διορθώθηκαν ' + hits.length + ' εγγραφές σε ' + t.toLocaleString('el-GR') + ' χλμ.');
  });
  const addNoteBtn = document.getElementById('vd-addnote');
  if (addNoteBtn) addNoteBtn.addEventListener('click', () => openTaskEdit(v, null, true));
  el.querySelectorAll('[data-noteedit]').forEach((b) => b.addEventListener('click', () => {
    const tid = b.getAttribute('data-noteedit').split('|')[1];
    openTaskEdit(v, v.tasks.find((t) => t.id === tid));
  }));
  el.querySelectorAll('[data-addcomment]').forEach((b) => b.addEventListener('click', () => {
    const tid = b.getAttribute('data-addcomment').split('|')[1];
    openCommentForm(v, v.tasks.find((t) => t.id === tid));
  }));
  el.querySelectorAll('[data-delcomment]').forEach((b) => b.addEventListener('click', () => {
    const parts = b.getAttribute('data-delcomment').split('|');
    const task = v.tasks.find((t) => t.id === parts[1]);
    if (!task || !task.comments) return;
    if (!confirm('Διαγραφή αυτού του σχολίου;')) return;
    task.comments.splice(parseInt(parts[2], 10), 1);
    saveState(); render();
  }));
  const moveNote = (tid, dir) => {
    const notes = v.tasks.filter(isNoteTask).sort((a, b) => (a.noteOrder ?? 0) - (b.noteOrder ?? 0));
    notes.forEach((n, i) => { if (n.noteOrder == null) n.noteOrder = i * 10; });
    const idx = notes.findIndex((n) => n.id === tid);
    const swap = idx + dir;
    if (idx < 0 || swap < 0 || swap >= notes.length) return;
    const tmp = notes[idx].noteOrder;
    notes[idx].noteOrder = notes[swap].noteOrder;
    notes[swap].noteOrder = tmp;
    saveState(); render();
  };
  el.querySelectorAll('[data-noteup]').forEach((b) => b.addEventListener('click', () =>
    moveNote(b.getAttribute('data-noteup').split('|')[1], -1)));
  el.querySelectorAll('[data-notedown]').forEach((b) => b.addEventListener('click', () =>
    moveNote(b.getAttribute('data-notedown').split('|')[1], 1)));
  el.querySelectorAll('[data-notetop]').forEach((b) => b.addEventListener('click', () => {
    noteToTop(v, b.getAttribute('data-notetop').split('|')[1]);
    saveState(); render();
  }));
  // Σύρσιμο παρατηρήσεων από τη λαβή ☰
  el.querySelectorAll('[data-drag]').forEach((handle) => {
    handle.addEventListener('pointerdown', (e) => {
      e.preventDefault(); e.stopPropagation();
      const rows = Array.from(el.querySelectorAll('.note-line'));
      const row = handle.closest('.note-line');
      const fromIdx = rows.indexOf(row);
      if (fromIdx < 0) return;
      const rects = rows.map((r) => r.getBoundingClientRect());
      const startY = e.clientY;
      let toIdx = fromIdx;
      row.classList.add('dragging');
      try { handle.setPointerCapture(e.pointerId); } catch (err) {}
      const onMove = (ev) => {
        const dy = ev.clientY - startY;
        row.style.transform = 'translateY(' + dy + 'px)';
        const mid = rects[fromIdx].top + rects[fromIdx].height / 2 + dy;
        toIdx = fromIdx;
        rows.forEach((r, i) => {
          if (i === fromIdx) return;
          const c = rects[i].top + rects[i].height / 2;
          if (i < fromIdx && mid < c) toIdx = Math.min(toIdx, i);
          if (i > fromIdx && mid > c) toIdx = Math.max(toIdx, i);
        });
        rows.forEach((r, i) => {
          if (i === fromIdx) return;
          let shift = 0;
          if (fromIdx < toIdx && i > fromIdx && i <= toIdx) shift = -rects[fromIdx].height;
          if (fromIdx > toIdx && i < fromIdx && i >= toIdx) shift = rects[fromIdx].height;
          r.style.transform = shift ? 'translateY(' + shift + 'px)' : '';
        });
      };
      const onUp = () => {
        handle.removeEventListener('pointermove', onMove);
        handle.removeEventListener('pointerup', onUp);
        handle.removeEventListener('pointercancel', onUp);
        rows.forEach((r) => { r.style.transform = ''; });
        row.classList.remove('dragging');
        if (toIdx !== fromIdx) {
          const visual = v.tasks.filter(isNoteTask).sort((a, b) => ((a.noteDone ? 1 : 0) - (b.noteDone ? 1 : 0)) || ((a.noteOrder ?? 0) - (b.noteOrder ?? 0)));
          const moved = visual.splice(fromIdx, 1)[0];
          visual.splice(toIdx, 0, moved);
          visual.forEach((n, i) => { n.noteOrder = i * 10; });
          saveState();
        }
        render();
      };
      handle.addEventListener('pointermove', onMove);
      handle.addEventListener('pointerup', onUp);
      handle.addEventListener('pointercancel', onUp);
    });
    handle.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); });
  });
  el.querySelectorAll('[data-tick]').forEach((b) => b.addEventListener('click', () => {
    const tid = b.getAttribute('data-tick').split('|')[1];
    openDoneForm(v, v.tasks.find((t) => t.id === tid));
  }));
  el.querySelectorAll('[data-notedone]').forEach((b) => b.addEventListener('click', () => {
    const tid = b.getAttribute('data-notedone').split('|')[1];
    openNoteDoneChoice(v, v.tasks.find((t) => t.id === tid));
  }));
  el.querySelectorAll('[data-noteundo]').forEach((b) => b.addEventListener('click', () => {
    const tid = b.getAttribute('data-noteundo').split('|')[1];
    const t = v.tasks.find((x) => x.id === tid); if (t) { t.noteDone = false; t.noteDoneDate = null; }
    saveState(); render();
  }));
  el.querySelectorAll('[data-notedel]').forEach((b) => b.addEventListener('click', () => {
    const tid = b.getAttribute('data-notedel').split('|')[1];
    if (!confirm('Διαγραφή παρατήρησης οριστικά;')) return;
    v.tasks = v.tasks.filter((x) => x.id !== tid);
    saveState(); render();
  }));
  el.querySelectorAll('[data-parts]').forEach((b) => b.addEventListener('click', () => {
    const tid = b.getAttribute('data-parts').split('|')[1];
    openPartSearch(v, v.tasks.find((t) => t.id === tid).name.toLowerCase());
  }));
  el.querySelectorAll('[data-taskmenu]').forEach((b) => b.addEventListener('click', () => {
    const tid = b.getAttribute('data-taskmenu').split('|')[1];
    openTaskMenu(v, v.tasks.find((t) => t.id === tid));
  }));
  el.querySelectorAll('[data-askai]').forEach((b) => b.addEventListener('click', () => {
    const tid = b.getAttribute('data-askai').split('|')[1];
    const t = v.tasks.find((x) => x.id === tid);
    openAskAI(v, t ? t.name : '');
  }));
  el.querySelectorAll('[data-expand]').forEach((row) => row.addEventListener('click', (e) => {
    if (e.target.closest('button')) return;
    const tid = row.getAttribute('data-expand');
    expandedTaskId = expandedTaskId === tid ? null : tid;
    render();
  }));
  el.querySelectorAll('[data-inspect]').forEach((b) => b.addEventListener('click', () => {
    const tid = b.getAttribute('data-inspect').split('|')[1];
    openInspectForm(v, v.tasks.find((t) => t.id === tid));
  }));
  el.querySelectorAll('[data-manual]').forEach((b) => b.addEventListener('click', () => {
    const tid = b.getAttribute('data-manual').split('|')[1];
    const task = v.tasks.find((t) => t.id === tid);
    const spec = (v.specs || []).find((sp) => sp.link && task.name.toLowerCase().includes(sp.item.toLowerCase().split(' ')[0]));
    if (spec) window.open(spec.link, '_blank', 'noopener');
    else openVehicleManualSearch(v, task.name);
  }));
  el.querySelectorAll('[data-histmenu]').forEach((b) => b.addEventListener('click', () =>
    openHistoryMenu(state.history.find((h) => h.id === b.getAttribute('data-histmenu')))));
  bindPartsSpecs(el, v);
  hist.forEach((h) => { if (h.photoIds && h.photoIds.length) loadThumbs(h); });
}

async function loadThumbs(h) {
  const box = document.querySelector('[data-thumbs="' + h.id + '"]');
  if (!box) return;
  for (const pid of h.photoIds) {
    const blob = await photoGet(pid);
    if (!blob) continue;
    const url = URL.createObjectURL(blob);
    const img = document.createElement('img');
    img.src = url; img.alt = 'φωτογραφία';
    img.addEventListener('click', () => openModal(
      '<h2>' + esc(h.taskName || 'Φωτογραφία') + '</h2><img class="big-photo" src="' + url + '">' +
      '<div class="btn-row"><button class="btn" onclick="closeModal()">Κλείσιμο</button></div>'));
    box.appendChild(img);
  }
}

/* ---------- Φόρμες ---------- */
function openVehicleForm(existing) {
  const v = existing || { name: '', model: '', year: '', engine: '', plate: '', odometer: '' };
  openModal('<h2>' + (existing ? 'Επεξεργασία οχήματος' : 'Νέο όχημα') + '</h2>' +
    '<label class="field">Όνομα (π.χ. «Το οικογενειακό»)<input id="vf-name" value="' + esc(v.name) + '"></label>' +
    '<div class="field-row"><label class="field">Μοντέλο<input id="vf-model" value="' + esc(v.model) + '"></label>' +
    '<label class="field">Έτος<input id="vf-year" inputmode="numeric" value="' + esc(v.year) + '"></label></div>' +
    '<div class="field-row"><label class="field">Κινητήρας<input id="vf-engine" value="' + esc(v.engine) + '"></label>' +
    '<label class="field">Πινακίδα<input id="vf-plate" value="' + esc(v.plate) + '"></label></div>' +
    '<label class="field">Τρέχοντα χιλιόμετρα<input id="vf-odo" type="number" inputmode="numeric" value="' + (v.odometer ?? '') + '"></label>' +
    '<label class="field">VIN (αριθμός πλαισίου, 17 χαρακτήρες)<input id="vf-vin" maxlength="20" style="text-transform:uppercase" value="' + esc(v.vin || '') + '" placeholder="π.χ. JTDBR32E852012345"></label>' +
    '<div id="vf-vin-info" class="task-meta" style="margin:-6px 0 12px"></div>' +
    '<div class="btn-row"><button class="btn primary" id="vf-save">Αποθήκευση</button>' +
    '<button class="btn" onclick="closeModal()">Άκυρο</button>' +
    (existing ? '<button class="btn danger" id="vf-delete">Διαγραφή οχήματος</button>' : '') + '</div>');
  const vinInput = document.getElementById('vf-vin');
  function vinPreview() {
    const val = vinInput.value;
    const problems = validateVin(val);
    const info = vinInfoText(val);
    document.getElementById('vf-vin-info').innerHTML =
      (problems.length ? '<span style="color:var(--amber)">⚠️ ' + esc(problems.join(' ')) + '</span><br>' : '') +
      (info ? esc(info) : '');
  }
  vinInput.addEventListener('input', vinPreview);
  vinPreview();
  document.getElementById('vf-save').addEventListener('click', () => {
    const name = document.getElementById('vf-name').value.trim() || document.getElementById('vf-model').value.trim() || 'Όχημα';
    const odo = parseNum(document.getElementById('vf-odo').value);
    const vin = cleanVin(vinInput.value);
    if (existing) {
      Object.assign(existing, {
        name, model: document.getElementById('vf-model').value.trim(),
        year: document.getElementById('vf-year').value.trim(),
        engine: document.getElementById('vf-engine').value.trim(),
        plate: document.getElementById('vf-plate').value.trim(),
        vin
      });
      if (odo != null && odo !== existing.odometer) {
        existing.odometer = odo;
        existing.odometerLog = existing.odometerLog || [];
        existing.odometerLog.push({ date: todayISO(), km: odo });
      }
    } else {
      state.vehicles.push({
        id: uid(), name,
        model: document.getElementById('vf-model').value.trim(),
        year: document.getElementById('vf-year').value.trim(),
        engine: document.getElementById('vf-engine').value.trim(),
        plate: document.getElementById('vf-plate').value.trim(),
        vin,
        odometer: odo,
        odometerLog: odo != null ? [{ date: todayISO(), km: odo }] : [],
        tasks: DEFAULT_TASKS.map((t) => ({ id: uid(), name: t.name, km: t.km, months: t.months, source: t.source || '', snoozeDate: null, snoozeKm: null }))
      });
    }
    saveState(); closeModal(); render();
  });
  const del = document.getElementById('vf-delete');
  if (del) del.addEventListener('click', async () => {
    if (!confirm('Διαγραφή του οχήματος «' + existing.name + '» και όλου του ιστορικού του;')) return;
    for (const h of state.history.filter((x) => x.vehicleId === existing.id))
      for (const pid of (h.photoIds || [])) await photoDelete(pid);
    state.history = state.history.filter((x) => x.vehicleId !== existing.id);
    state.vehicles = state.vehicles.filter((x) => x.id !== existing.id);
    currentVehicleId = null; saveState(); closeModal(); render();
  });
}

function openOdometerForm(v) {
  openModal('<h2>Χιλιόμετρα — ' + esc(v.name) + '</h2>' +
    '<label class="field">Τρέχοντα χιλιόμετρα<input id="of-km" type="number" inputmode="numeric" value="' + (v.odometer ?? '') + '"></label>' +
    '<label class="field">Ημερομηνία<input id="of-date" type="date" value="' + todayISO() + '"></label>' +
    '<div class="btn-row"><button class="btn primary" id="of-save">Αποθήκευση</button>' +
    '<button class="btn" onclick="closeModal()">Άκυρο</button></div>');
  document.getElementById('of-save').addEventListener('click', () => {
    const km = parseNum(document.getElementById('of-km').value);
    const date = document.getElementById('of-date').value || todayISO();
    if (km == null) { alert('Δώσε χιλιόμετρα.'); return; }
    v.odometer = km;
    v.odometerLog = v.odometerLog || [];
    v.odometerLog.push({ date, km });
    saveState(); closeModal(); render();
  });
}

function taskOptions(v, selectedId) {
  let html = '<option value="">— Άλλη εργασία —</option>';
  v.tasks.forEach((t) => {
    html += '<option value="' + t.id + '"' + (t.id === selectedId ? ' selected' : '') + '>' + esc(t.name) + '</option>';
  });
  return html;
}

function taskChecksHtml(v, checkedIds, prefix) {
  const checked = new Set(checkedIds || []);
  const tasks = v.tasks.filter((t) => !isNoteTask(t));
  if (!tasks.length) return '<p class="task-meta">Καμία εργασία στο πρόγραμμα αυτού του οχήματος.</p>';
  return '<div class="task-checks" id="' + prefix + '-checks">' + tasks.map((t) =>
    '<label class="task-check"><input type="checkbox" value="' + t.id + '"' + (checked.has(t.id) ? ' checked' : '') + '>' +
    '<span>' + esc(t.name) + '</span></label>').join('') + '</div>';
}
function selectedTasks(v, prefix) {
  const box = document.getElementById(prefix + '-checks');
  if (!box) return [];
  const ids = Array.from(box.querySelectorAll('input[type=checkbox]:checked')).map((c) => c.value);
  return ids.map((id) => v.tasks.find((t) => t.id === id)).filter(Boolean);
}
function clearTaskSnooze(tasks) {
  tasks.forEach((t) => { t.snoozeDate = null; t.snoozeKm = null; t.nextInspectDate = null; t.nextInspectKm = null; });
}

function openHistoryForm(vehicleId, presetTaskId) {
  const v = vehicleById(vehicleId) || state.vehicles[0];
  if (!v) { alert('Πρόσθεσε πρώτα ένα όχημα.'); return; }
  openModal('<h2>Νέα καταχώρηση service</h2>' +
    '<label class="field">Όχημα<select id="hf-vehicle">' +
      state.vehicles.map((x) => '<option value="' + x.id + '"' + (x.id === v.id ? ' selected' : '') + '>' + esc(x.name) + '</option>').join('') +
    '</select></label>' +
    '<div class="field">Εργασίες που έγιναν (μία ή περισσότερες)<div id="hf-checks-wrap">' + taskChecksHtml(v, presetTaskId ? [presetTaskId] : [], 'hf') + '</div></div>' +
    '<label class="field">Άλλη εργασία (όνομα)<input id="hf-custom" placeholder="μόνο αν δεν είναι στη λίστα"></label>' +
    '<div class="field-row"><label class="field">Ημερομηνία<input id="hf-date" type="date" value="' + todayISO() + '"></label>' +
    '<label class="field">Χιλιόμετρα<input id="hf-km" type="number" inputmode="numeric" value="' + (v.odometer ?? '') + '"></label></div>' +
    '<div class="field-row"><label class="field">Κόστος (€)<input id="hf-cost" type="number" step="0.01" inputmode="decimal"></label>' +
    '<label class="field">Ανταλλακτικά / υλικά<input id="hf-parts" placeholder="π.χ. λάδι 5W-30, φίλτρο Bosch"></label></div>' +
    '<label class="field">Σημειώσεις<textarea id="hf-notes" rows="3"></textarea></label>' +
    '<label class="field">Φωτογραφίες / screenshots<input id="hf-photos" type="file" accept="image/*" multiple></label>' +
    '<div class="btn-row"><button class="btn primary" id="hf-save">Αποθήκευση</button>' +
    '<button class="btn" onclick="closeModal()">Άκυρο</button></div>');

  const vehSel = document.getElementById('hf-vehicle');
  vehSel.addEventListener('change', () => {
    const nv = vehicleById(vehSel.value);
    document.getElementById('hf-checks-wrap').innerHTML = taskChecksHtml(nv, [], 'hf');
    document.getElementById('hf-km').value = nv.odometer ?? '';
  });

  document.getElementById('hf-save').addEventListener('click', async () => {
    const veh = vehicleById(vehSel.value);
    const tasks = selectedTasks(veh, 'hf');
    const custom = document.getElementById('hf-custom').value.trim();
    const names = tasks.map((t) => t.name);
    if (!tasks.length && custom) names.push(custom);
    const taskName = names.join(' + ') || 'Εργασία';
    const km = parseNum(document.getElementById('hf-km').value);
    const date = document.getElementById('hf-date').value || todayISO();
    const entry = {
      id: uid(), vehicleId: veh.id, taskId: tasks.length ? tasks[0].id : null,
      taskIds: tasks.map((t) => t.id), taskName,
      date, km, cost: parseNum(document.getElementById('hf-cost').value),
      parts: document.getElementById('hf-parts').value.trim(),
      notes: document.getElementById('hf-notes').value.trim(), photoIds: []
    };
    const files = document.getElementById('hf-photos').files;
    for (const f of files) { const pid = uid(); await photoPut(pid, await compressImage(f)); entry.photoIds.push(pid); }
    state.history.push(entry);
    if (km != null && (veh.odometer == null || km > veh.odometer)) {
      veh.odometer = km;
      veh.odometerLog = veh.odometerLog || [];
      veh.odometerLog.push({ date, km });
    }
    clearTaskSnooze(tasks);
    saveState(); closeModal(); render();
  });
}

function openInspectForm(v, task) {
  const iv = inspectInterval(task);
  openModal('<h2>🔍 Έλεγχος: ' + esc(task.name) + '</h2><p>' + esc(v.name) + '</p>' +
    '<p class="task-meta">Καταγράφει ότι ελέγχθηκε και δεν χρειάζεται αντικατάσταση. Η εφαρμογή θα σου ζητήσει ξανά έλεγχο στο διάστημα που ορίζεις εδώ (προεπιλογή από τον κατασκευαστή/πρακτική, αλλάζεις ό,τι θέλεις).</p>' +
    '<div class="field-row"><label class="field">Ημερομηνία ελέγχου<input id="if-date" type="date" value="' + todayISO() + '"></label>' +
    '<label class="field">Χιλιόμετρα<input id="if-km" type="number" inputmode="numeric" value="' + (v.odometer ?? '') + '"></label></div>' +
    '<div class="field-row"><label class="field">Επόμενος έλεγχος σε (χλμ)<input id="if-nextkm" type="number" inputmode="numeric" value="' + (iv.km ?? '') + '" placeholder="κενό = χωρίς όριο"></label>' +
    '<label class="field">Επόμενος έλεγχος σε (μήνες)<input id="if-nextmo" type="number" inputmode="numeric" value="' + (iv.months ?? '') + '" placeholder="κενό = χωρίς όριο"></label></div>' +
    '<div class="btn-row"><button type="button" class="btn small" data-ifadd="1000">+1.000</button><button type="button" class="btn small" data-ifadd="3000">+3.000</button><button type="button" class="btn small" data-ifadd="5000">+5.000</button><button type="button" class="btn small" data-ifadd="10000">+10.000</button></div>' +
    '<p class="task-meta">Τα κουμπιά βάζουν «επόμενος έλεγχος σε» τόσα χλμ από τώρα — π.χ. τακάκια λεπτά αλλά OK: +5.000.</p>' +
    '<label class="field">Σημειώσεις ελέγχου (π.χ. πάχος τακακιών)<textarea id="if-notes" rows="2"></textarea></label>' +
    '<div class="btn-row"><button class="btn primary" id="if-save">Καταχώρηση ελέγχου</button>' +
    '<button class="btn" onclick="closeModal()">Άκυρο</button></div>');
  document.querySelectorAll('[data-ifadd]').forEach((b) => b.addEventListener('click', () => {
    document.getElementById('if-nextkm').value = b.getAttribute('data-ifadd');
  }));
  document.getElementById('if-save').addEventListener('click', () => {
    const km = parseNum(document.getElementById('if-km').value);
    const date = document.getElementById('if-date').value || todayISO();
    const nkm = parseNum(document.getElementById('if-nextkm').value);
    const nmo = parseNum(document.getElementById('if-nextmo').value);
    state.history.push({
      id: uid(), vehicleId: v.id, taskId: task.id, taskName: task.name + ' (έλεγχος)', kind: 'inspection',
      date, km, cost: null, parts: '', notes: document.getElementById('if-notes').value.trim(), photoIds: []
    });
    task.inspectKm = nkm; task.inspectMonths = nmo;
    task.nextInspectKm = (nkm != null && km != null) ? km + nkm : null;
    task.nextInspectDate = nmo ? addMonths(date, nmo) : null;
    if (km != null && (v.odometer == null || km > v.odometer)) {
      v.odometer = km; v.odometerLog = v.odometerLog || [];
      v.odometerLog.push({ date, km });
    }
    saveState(); closeModal(); render();
  });
}

function openNoteDoneChoice(v, task) {
  openModal('<h2>✓ Έγινε: ' + esc(task.name) + '</h2><p>' + esc(v.name) + '</p>' +
    '<p class="task-meta">Τι να γίνει η παρατήρηση;</p>' +
    '<div class="btn-row">' +
    '<button class="btn primary" id="nd-strike">✎ Να φαίνεται διαγραμμένη (μένει στη λίστα)</button>' +
    '<button class="btn danger" id="nd-delete">🗑 Να σβηστεί εντελώς</button>' +
    '<button class="btn" id="nd-history">📋 Καταχώρηση στο ιστορικό (κόστος/χλμ) και διαγραφή</button>' +
    '<button class="btn" onclick="closeModal()">Άκυρο</button></div>');
  document.getElementById('nd-strike').addEventListener('click', () => {
    task.noteDone = true; task.noteDoneDate = todayISO();
    saveState(); closeModal(); render();
  });
  document.getElementById('nd-delete').addEventListener('click', () => {
    v.tasks = v.tasks.filter((x) => x.id !== task.id);
    saveState(); closeModal(); render();
  });
  document.getElementById('nd-history').addEventListener('click', () => {
    openDoneForm(v, task, () => { v.tasks = v.tasks.filter((x) => x.id !== task.id); });
  });
}

function openDoneForm(v, task, afterSave) {
  openModal('<h2>✓ Έγινε: ' + esc(task.name) + '</h2><p>' + esc(v.name) + '</p>' +
    '<div class="field">Έγιναν μαζί και:' + taskChecksHtml(v, [task.id], 'df') + '</div>' +
    '<div class="field-row"><label class="field">Ημερομηνία<input id="df-date" type="date" value="' + todayISO() + '"></label>' +
    '<label class="field">Χιλιόμετρα<input id="df-km" type="number" inputmode="numeric" value="' + (v.odometer ?? '') + '"></label></div>' +
    '<div class="field-row"><label class="field">Κόστος (€)<input id="df-cost" type="number" step="0.01" inputmode="decimal"></label>' +
    '<label class="field">Ανταλλακτικά / υλικά<input id="df-parts"></label></div>' +
    '<label class="field">Σημειώσεις<textarea id="df-notes" rows="2"></textarea></label>' +
    '<label class="field">Φωτογραφίες<input id="df-photos" type="file" accept="image/*" multiple></label>' +
    '<div class="btn-row"><button class="btn primary" id="df-save">Καταχώρηση</button>' +
    '<button class="btn" onclick="closeModal()">Άκυρο</button></div>');
  document.getElementById('df-save').addEventListener('click', async () => {
    const km = parseNum(document.getElementById('df-km').value);
    const date = document.getElementById('df-date').value || todayISO();
    const tasks = selectedTasks(v, 'df');
    if (!tasks.some((t) => t.id === task.id)) tasks.unshift(task);
    const entry = {
      id: uid(), vehicleId: v.id, taskId: task.id, taskIds: tasks.map((t) => t.id),
      taskName: tasks.map((t) => t.name).join(' + '), date, km,
      cost: parseNum(document.getElementById('df-cost').value),
      parts: document.getElementById('df-parts').value.trim(),
      notes: document.getElementById('df-notes').value.trim(), photoIds: []
    };
    for (const f of document.getElementById('df-photos').files) {
      const pid = uid(); await photoPut(pid, await compressImage(f)); entry.photoIds.push(pid);
    }
    state.history.push(entry);
    clearTaskSnooze(tasks);
    if (km != null && (v.odometer == null || km > v.odometer)) {
      v.odometer = km; v.odometerLog = v.odometerLog || [];
      v.odometerLog.push({ date, km });
    }
    if (afterSave) afterSave();
    saveState(); closeModal(); render();
  });
}

function openTaskMenu(v, task) {
  const st = taskStatus(v, task);
  openModal('<h2>' + esc(task.name) + '</h2><p>' + esc(v.name) + '</p>' +
    '<p class="task-meta">' + dueText(v, task, st) + '</p>' +
    (task.source ? '<p class="task-meta">📖 ' + esc(task.source) + '</p>' : '') +
    '<div class="btn-row">' +
    '<button class="btn primary" id="tm-done">✓ Έγινε τώρα</button>' +
    '<button class="btn" id="tm-inspect">🔍 Έλεγχος έγινε — OK, χωρίς αλλαγή</button>' +
    '<button class="btn" id="tm-parts">🔎 Εύρεση ανταλλακτικού</button>' +
    '<button class="btn" data-msearch="' + v.id + '|' + task.id + '">📚 Ψάξε στα manual (όλες οι σελίδες)</button>' +
    '<button class="btn" id="tm-manual">📖 Manual — δες την επισκευή</button>' +
    '<button class="btn" id="tm-snooze30">⏸ Αναβολή +30 ημέρες</button>' +
    '<button class="btn" id="tm-snooze500">⏸ Αναβολή +500 χλμ</button>' +
    ((task.snoozeDate || task.snoozeKm != null) ? '<button class="btn" id="tm-unsnooze">Άρση αναβολής</button>' : '') +
    '<button class="btn" id="tm-edit">✏️ Επεξεργασία διαστήματος</button>' +
    '<button class="btn danger" id="tm-delete">Διαγραφή εργασίας</button>' +
    '<button class="btn" onclick="closeModal()">Κλείσιμο</button></div>');
  document.getElementById('tm-done').addEventListener('click', () => openDoneForm(v, task));
  document.getElementById('tm-inspect').addEventListener('click', () => openInspectForm(v, task));
  document.getElementById('tm-parts').addEventListener('click', () => openPartSearch(v, task.name.toLowerCase()));
  const tmManual = document.getElementById('tm-manual');
  if (tmManual) tmManual.addEventListener('click', () => {
    closeModal();
    const spec = (v.specs || []).find((s) => s.link && task.name.toLowerCase().includes(s.item.toLowerCase().split(' ')[0]));
    if (spec) window.open(spec.link, '_blank', 'noopener');
    else openVehicleManualSearch(v, task.name);
  });
  document.getElementById('tm-snooze30').addEventListener('click', () => {
    const base = st.dueDate && st.dueDate > todayISO() ? st.dueDate : todayISO();
    const d = new Date(new Date(base + 'T00:00:00').getTime() + 30 * DAY);
    task.snoozeDate = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    saveState(); closeModal(); render();
  });
  document.getElementById('tm-snooze500').addEventListener('click', () => {
    const baseKm = st.dueKm != null && v.odometer != null && st.dueKm > v.odometer ? st.dueKm : (v.odometer || 0);
    task.snoozeKm = baseKm + 500;
    saveState(); closeModal(); render();
  });
  const un = document.getElementById('tm-unsnooze');
  if (un) un.addEventListener('click', () => { task.snoozeDate = null; task.snoozeKm = null; saveState(); closeModal(); render(); });
  document.getElementById('tm-edit').addEventListener('click', () => openTaskEdit(v, task));
  document.getElementById('tm-delete').addEventListener('click', () => {
    if (!confirm('Διαγραφή της εργασίας «' + task.name + '» από το πρόγραμμα; Το ιστορικό μένει.')) return;
    v.tasks = v.tasks.filter((t) => t.id !== task.id);
    saveState(); closeModal(); render();
  });
}

function openCommentForm(v, task) {
  openModal('<h2>💬 Σχόλιο — ' + esc(task.name) + '</h2>' +
    '<label class="field">Σχόλιο<textarea id="cf-text" rows="3" placeholder="π.χ. Ο μηχανικός είπε να το δούμε στο επόμενο service"></textarea></label>' +
    '<div class="btn-row"><button class="btn primary" id="cf-save">Αποθήκευση</button>' +
    '<button class="btn" onclick="closeModal()">Άκυρο</button></div>');
  document.getElementById('cf-save').addEventListener('click', () => {
    const text = document.getElementById('cf-text').value.trim();
    if (!text) { alert('Γράψε ένα σχόλιο.'); return; }
    task.comments = task.comments || [];
    task.comments.push({ date: todayISO(), text });
    saveState(); closeModal(); render();
  });
}

function openTaskEdit(v, task, asNote) {
  const isNew = !task;
  task = task || { name: '', km: null, months: null };
  const noteChecked = asNote || isNoteTask(task);
  openModal('<h2>' + (isNew ? (asNote ? 'Νέα παρατήρηση' : 'Νέα εργασία service') : 'Επεξεργασία εργασίας') + '</h2>' +
    '<label class="field">Όνομα<input id="te-name" value="' + esc(task.name) + '"></label>' +
    '<label class="field check-field"><input type="checkbox" id="te-note"' + (noteChecked ? ' checked' : '') + '> ⚠️ Παρατήρηση για έλεγχο / να ρωτήσω τον μηχανικό (φαίνεται πάνω-πάνω, εκτός προγράμματος service)</label>' +
    '<label class="field">🔁 Επανέλεγχος στα χλμ (παρατήρηση)<input id="te-recheck" type="number" inputmode="numeric" value="' + (task.recheckKm ?? '') + '" placeholder="π.χ. ' + ((v.odometer||0)+5000) + ' = +5.000 από τώρα"></label>' +
    '<div class="btn-row"><button type="button" class="btn small" data-recheckadd="1000">+1.000</button><button type="button" class="btn small" data-recheckadd="3000">+3.000</button><button type="button" class="btn small" data-recheckadd="5000">+5.000</button><button type="button" class="btn small" data-recheckadd="10000">+10.000</button></div>' +
    '<p class="task-meta">Για παρατήρηση: στα πόσα χλμ να ξαναελεγχθεί. Τα κουμπιά βάζουν τρέχοντα χλμ + διάστημα.</p>' +
    '<label class="field">🔍 Επόμενος έλεγχος εργασίας στα χλμ<input id="te-nextinspect" type="number" inputmode="numeric" value="' + (task.nextInspectKm ?? '') + '" placeholder="π.χ. ' + ((v.odometer||0)+5000) + ' = +5.000 από τώρα"></label>' +
    '<div class="btn-row"><button type="button" class="btn small" data-nextadd="1000">+1.000</button><button type="button" class="btn small" data-nextadd="3000">+3.000</button><button type="button" class="btn small" data-nextadd="5000">+5.000</button><button type="button" class="btn small" data-nextadd="10000">+10.000</button></div>' +
    '<p class="task-meta">Για εργασία που ελέγξατε σήμερα χωρίς αλλαγή (π.χ. τακάκια εμπρός): στα πόσα χλμ να ξαναελεγχθεί. Εμφανίζεται στις Δουλειές service.</p>' +
    '<div class="field-row"><label class="field">Κάθε (χλμ)<input id="te-km" type="number" inputmode="numeric" value="' + (task.km ?? '') + '" placeholder="κενό = χωρίς όριο χλμ"></label>' +
    '<label class="field">Κάθε (μήνες)<input id="te-months" type="number" inputmode="numeric" value="' + (task.months ?? '') + '" placeholder="κενό = χωρίς όριο χρόνου"></label></div>' +
    '<p class="task-meta">Η εργασία λήγει όποιο όριο έρθει πρώτο. Παράδειγμα: λάδια 7500 χλμ / 12 μήνες.</p>' +
    '<div class="field-row"><label class="field">Έλεγχος κάθε (χλμ)<input id="te-ikm" type="number" inputmode="numeric" value="' + (task.inspectKm ?? '') + '" placeholder="κενό = προεπιλογή"></label>' +
    '<label class="field">Έλεγχος κάθε (μήνες)<input id="te-imo" type="number" inputmode="numeric" value="' + (task.inspectMonths ?? '') + '" placeholder="κενό = προεπιλογή"></label></div>' +
    '<p class="task-meta">Για δουλειές που κρίνονται με οπτικό έλεγχο (τακάκια, ελαστικά κ.λπ.): κάθε πότε να ξαναελέγχεται αν δεν χρειάζεται αλλαγή.</p>' +
    '<label class="field">Πηγή διαστήματος ή σχόλια παρατήρησης<textarea id="te-source" rows="2">' + esc(task.source || '') + '</textarea></label>' +
    '<div class="btn-row"><button class="btn primary" id="te-save">Αποθήκευση</button>' +
    '<button class="btn" onclick="closeModal()">Άκυρο</button></div>');
  document.querySelectorAll('[data-recheckadd]').forEach((b) => b.addEventListener('click', () => {
    document.getElementById('te-recheck').value = (v.odometer || 0) + Number(b.getAttribute('data-recheckadd'));
  }));
  document.querySelectorAll('[data-nextadd]').forEach((b) => b.addEventListener('click', () => {
    document.getElementById('te-nextinspect').value = (v.odometer || 0) + Number(b.getAttribute('data-nextadd'));
  }));
  document.getElementById('te-save').addEventListener('click', () => {
    const name = document.getElementById('te-name').value.trim();
    if (!name) { alert('Δώσε όνομα εργασίας.'); return; }
    const km = parseNum(document.getElementById('te-km').value);
    const months = parseNum(document.getElementById('te-months').value);
    const ikm = parseNum(document.getElementById('te-ikm').value);
    const imo = parseNum(document.getElementById('te-imo').value);
    const src = document.getElementById('te-source').value.trim();
    const recheckKm = parseNum(document.getElementById('te-recheck').value);
    const nextInspectKm = parseNum(document.getElementById('te-nextinspect').value);
    const isNote = document.getElementById('te-note').checked;
    const nextNoteOrder = () => {
      const orders = v.tasks.filter(isNoteTask).map((n) => n.noteOrder ?? 0);
      return (orders.length ? Math.max(...orders) : 0) + 10;
    };
    if (isNew) v.tasks.push({ id: uid(), name, km, months, inspectKm: ikm, inspectMonths: imo, source: src, note: isNote, noteOrder: isNote ? nextNoteOrder() : null, recheckKm, snoozeDate: null, snoozeKm: null });
    else { const prevNextInspectKm = task.nextInspectKm ?? null;
      task.name = name; task.km = km; task.months = months; task.inspectKm = ikm; task.inspectMonths = imo; task.source = src; task.recheckKm = recheckKm; task.nextInspectKm = nextInspectKm;
      if (nextInspectKm != null) {
        const dup = state.history.some((h) => h.vehicleId === v.id && h.taskId === task.id && h.kind === 'inspection' && h.date === todayISO() && (h.notes || '').indexOf(fmtKm(nextInspectKm)) >= 0);
        if (!dup) state.history.push({ id: uid(), vehicleId: v.id, taskId: task.id, taskName: task.name + ' (έλεγχος)', kind: 'inspection', date: todayISO(), km: v.odometer ?? null, cost: null, parts: '', notes: 'Ελέγχθηκε σήμερα — επανέλεγχος στα ' + fmtKm(nextInspectKm) + '.', photoIds: [] });
      } if (isNote && task.noteOrder == null) task.noteOrder = nextNoteOrder(); task.note = isNote; }
    saveState(); closeModal(); render();
  });
}

function openTasksEditor(v) {
  let html = '<h2>🛠 Πρόγραμμα service — ' + esc(v.name) + '</h2>' +
    '<table><tr><th>Εργασία</th><th>Χλμ</th><th>Μήνες</th><th></th></tr>';
  v.tasks.forEach((t) => {
    html += '<tr><td>' + (isNoteTask(t) ? '⚠️ ' : '') + esc(t.name) + '</td><td>' + (t.km != null ? fmtKm(t.km) : '—') + '</td><td>' +
      (t.months != null ? t.months : '—') + '</td>' +
      '<td><button class="btn small" data-te="' + t.id + '">✏️</button></td></tr>';
  });
  html += '</table><div class="btn-row"><button class="btn primary" id="ts-add">＋ Νέα εργασία</button>' +
    '<button class="btn" onclick="closeModal()">Κλείσιμο</button></div>';
  openModal(html);
  document.querySelectorAll('[data-te]').forEach((b) => b.addEventListener('click', () =>
    openTaskEdit(v, v.tasks.find((t) => t.id === b.getAttribute('data-te')))));
  document.getElementById('ts-add').addEventListener('click', () => openTaskEdit(v, null));
}

function openHistoryMenu(h) {
  if (!h) return;
  openModal('<h2>' + esc(h.taskName || 'Καταχώρηση') + '</h2>' +
    '<p class="task-meta">' + fmtDate(h.date) + (h.km != null ? ' · ' + fmtKm(h.km) : '') +
    (h.cost != null ? ' · ' + fmtMoney(h.cost) : '') + '</p>' +
    '<div class="btn-row"><button class="btn" id="hm-edit">✏️ Επεξεργασία</button>' +
    '<button class="btn danger" id="hm-delete">Διαγραφή</button>' +
    '<button class="btn" onclick="closeModal()">Κλείσιμο</button></div>');
  document.getElementById('hm-delete').addEventListener('click', async () => {
    if (!confirm('Διαγραφή αυτής της καταχώρησης;')) return;
    for (const pid of (h.photoIds || [])) await photoDelete(pid);
    (state.deletedHistoryIds = state.deletedHistoryIds || []).push(h.id); state.history = state.history.filter((x) => x.id !== h.id);
    saveState(); closeModal(); render();
  });
  document.getElementById('hm-edit').addEventListener('click', () => {
    openModal('<h2>Επεξεργασία καταχώρησης</h2>' +
      '<label class="field">Εργασία<input id="he-name" value="' + esc(h.taskName) + '"></label>' +
      '<div class="field-row"><label class="field">Ημερομηνία<input id="he-date" type="date" value="' + (h.date || '') + '"></label>' +
      '<label class="field">Χιλιόμετρα<input id="he-km" type="number" inputmode="numeric" value="' + (h.km ?? '') + '"></label></div>' +
      '<div class="field-row"><label class="field">Κόστος (€)<input id="he-cost" type="number" step="0.01" inputmode="decimal" value="' + (h.cost ?? '') + '"></label>' +
      '<label class="field">Ανταλλακτικά<input id="he-parts" value="' + esc(h.parts) + '"></label></div>' +
      '<label class="field">Σημειώσεις<textarea id="he-notes" rows="3">' + esc(h.notes) + '</textarea></label>' +
      '<label class="field">Πρόσθεσε φωτογραφίες<input id="he-photos" type="file" accept="image/*" multiple></label>' +
      '<div class="btn-row"><button class="btn primary" id="he-save">Αποθήκευση</button>' +
      '<button class="btn" onclick="closeModal()">Άκυρο</button></div>');
    document.getElementById('he-save').addEventListener('click', async () => {
      h.taskName = document.getElementById('he-name').value.trim() || h.taskName;
      h.date = document.getElementById('he-date').value || h.date;
      h.km = parseNum(document.getElementById('he-km').value);
      h.cost = parseNum(document.getElementById('he-cost').value);
      h.parts = document.getElementById('he-parts').value.trim();
      h.notes = document.getElementById('he-notes').value.trim();
      h.photoIds = h.photoIds || [];
      for (const f of document.getElementById('he-photos').files) {
        const pid = uid(); await photoPut(pid, await compressImage(f)); h.photoIds.push(pid);
      }
      saveState(); closeModal(); render();
    });
  });
}

/* ---------- Εισαγωγή Joplin ---------- */
function parseDateFromText(text) {
  let m = text.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return m[1] + '-' + m[2].padStart(2, '0') + '-' + m[3].padStart(2, '0');
  m = text.match(/(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})/);
  if (m) return m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0');
  m = text.match(/(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2})\b/);
  if (m) return '20' + m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0');
  return null;
}
function parseKmFromText(text) {
  const m = text.match(/(\d[\d.\s]{2,})\s*(χλμ|km|χιλιόμετρα|χιλιομετρα)/i);
  if (!m) return null;
  const n = parseInt(m[1].replace(/[.\s]/g, ''), 10);
  return isNaN(n) ? null : n;
}
function parseCostFromText(text) {
  const m = text.match(/(\d+(?:[.,]\d{1,2})?)\s*(€|ευρώ|ευρω|eur)/i) || text.match(/(€|ευρώ)\s*(\d+(?:[.,]\d{1,2})?)/i);
  if (!m) return null;
  const raw = m[1].match(/\d/) ? m[1] : m[2];
  return parseNum(raw);
}
function matchTasks(text) {
  const low = text.toLowerCase();
  const found = [];
  TASK_KEYWORDS.forEach(([name, kws]) => {
    if (kws.some((k) => low.includes(k))) found.push(name);
  });
  return found;
}

async function handleJoplinFiles(fileList) {
  const files = Array.from(fileList);
  if (!files.length) return;
  const parsed = [];
  for (const f of files) {
    const text = await f.text();
    const titleLine = (text.match(/^#\s+(.+)$/m) || [])[1] || f.name.replace(/\.(md|txt|markdown)$/i, '');
    const date = parseDateFromText(text) || parseDateFromText(f.name) || todayISO();
    const km = parseKmFromText(text);
    const cost = parseCostFromText(text);
    const tasks = matchTasks(text);
    const excerpt = text.replace(/^#.*$/m, '').trim().slice(0, 400);
    if (!tasks.length) {
      parsed.push({ src: f.name, title: titleLine, date, km, cost, taskName: '', notes: excerpt });
    } else {
      tasks.forEach((tn) => parsed.push({ src: f.name, title: titleLine, date, km, cost, taskName: tn, notes: excerpt }));
    }
  }
  openImportConfirm(parsed);
}

function openImportConfirm(parsed) {
  if (!state.vehicles.length) {
    alert('Πρόσθεσε πρώτα ένα όχημα, για να ξέρω πού ανήκουν οι καταχωρήσεις.');
    return;
  }
  let html = '<h2>📥 Εισαγωγή από Joplin — επιβεβαίωση</h2>' +
    '<div class="notice">Βρέθηκαν ' + parsed.length + ' πιθανές καταχωρήσεις. Έλεγξε και διόρθωσε ό,τι χρειάζεται· τίποτα δεν αποθηκεύεται χωρίς την επιβεβαίωσή σου. Ξετίκαρε όσες δεν θέλεις.</div>';
  parsed.forEach((p, i) => {
    html += '<div class="import-row" data-row="' + i + '">' +
      '<div class="src">📄 ' + esc(p.src) + ' — ' + esc(p.title) + '</div>' +
      '<label style="font-weight:600"><input type="checkbox" class="imp-use" checked> Εισαγωγή</label>' +
      '<div class="field-row"><label class="field">Όχημα<select class="imp-vehicle">' +
        state.vehicles.map((v) => '<option value="' + v.id + '">' + esc(v.name) + '</option>').join('') +
      '</select></label>' +
      '<label class="field">Εργασία<input class="imp-task" list="tasknames" value="' + esc(p.taskName) + '" placeholder="π.χ. Λάδια κινητήρα"></label></div>' +
      '<div class="field-row"><label class="field">Ημερομηνία<input class="imp-date" type="date" value="' + p.date + '"></label>' +
      '<label class="field">Χιλιόμετρα<input class="imp-km" type="number" inputmode="numeric" value="' + (p.km ?? '') + '"></label>' +
      '<label class="field">Κόστος (€)<input class="imp-cost" type="number" step="0.01" inputmode="decimal" value="' + (p.cost ?? '') + '"></label></div>' +
      '<label class="field">Σημειώσεις<textarea class="imp-notes" rows="2">' + esc(p.notes) + '</textarea></label>' +
      '</div>';
  });
  const allNames = [...new Set(state.vehicles.flatMap((v) => v.tasks.map((t) => t.name)))];
  html += '<datalist id="tasknames">' + allNames.map((n) => '<option value="' + esc(n) + '">').join('') + '</datalist>' +
    '<div class="btn-row"><button class="btn primary" id="imp-save">Αποθήκευση επιλεγμένων</button>' +
    '<button class="btn" onclick="closeModal()">Άκυρο</button></div>';
  openModal(html);
  document.getElementById('imp-save').addEventListener('click', () => {
    let count = 0;
    document.querySelectorAll('.import-row').forEach((row) => {
      if (!row.querySelector('.imp-use').checked) return;
      const vid = row.querySelector('.imp-vehicle').value;
      const v = vehicleById(vid);
      const taskName = row.querySelector('.imp-task').value.trim() || 'Εργασία';
      const task = v.tasks.find((t) => t.name === taskName) || null;
      const km = parseNum(row.querySelector('.imp-km').value);
      const date = row.querySelector('.imp-date').value || todayISO();
      state.history.push({
        id: uid(), vehicleId: vid, taskId: task ? task.id : null, taskName,
        date, km, cost: parseNum(row.querySelector('.imp-cost').value),
        parts: '', notes: row.querySelector('.imp-notes').value.trim(), photoIds: []
      });
      if (km != null && (v.odometer == null || km > v.odometer)) {
        v.odometer = km; v.odometerLog = v.odometerLog || [];
        v.odometerLog.push({ date, km });
      }
      count++;
    });
    saveState(); closeModal(); render();
    alert('Εισήχθησαν ' + count + ' καταχωρήσεις.');
  });
}

/* ---------- Αυτόματα αντίγραφα ---------- */
const AUTO_KEY = 'carServiceApp.lastAutoBackup';
const GH_KEY = 'carServiceApp.githubSync';
let snapTimer = null, ghTimer = null;

function idbPut(store, key, val) {
  return idbOpen().then((db) => new Promise((res, rej) => {
    const tx = db.transaction(store, 'readwrite');
    tx.objectStore(store).put(val, key);
    tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error);
  }));
}
function idbGet(store, key) {
  return idbOpen().then((db) => new Promise((res, rej) => {
    const rq = db.transaction(store, 'readonly').objectStore(store).get(key);
    rq.onsuccess = () => res(rq.result); rq.onerror = () => rej(rq.error);
  }));
}
function idbKeys(store) {
  return idbOpen().then((db) => new Promise((res, rej) => {
    const rq = db.transaction(store, 'readonly').objectStore(store).getAllKeys();
    rq.onsuccess = () => res(rq.result || []); rq.onerror = () => rej(rq.error);
  }));
}
function idbDel(store, key) {
  return idbOpen().then((db) => new Promise((res, rej) => {
    const tx = db.transaction(store, 'readwrite');
    tx.objectStore(store).delete(key);
    tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error);
  }));
}

/* Στιγμιότυπο σε IndexedDB μετά από κάθε αλλαγή (κρατά τα 5 τελευταία) */
function scheduleSnapshot() {
  clearTimeout(snapTimer);
  snapTimer = setTimeout(async () => {
    try {
      const key = 'snap-' + new Date().toISOString();
      await idbPut('snapshots', key, JSON.stringify(state));
      const keys = (await idbKeys('snapshots')).sort();
      while (keys.length > 5) await idbDel('snapshots', keys.shift());
    } catch (e) { /* η IndexedDB μπορεί να μην είναι διαθέσιμη */ }
  }, 1500);
}
async function restoreLatestSnapshot() {
  try {
    const keys = (await idbKeys('snapshots')).sort();
    if (!keys.length) { alert('Δεν υπάρχει αυτόματο στιγμιότυπο ακόμη.'); return; }
    const raw = await idbGet('snapshots', keys[keys.length - 1]);
    const snap = JSON.parse(raw);
    if (!snap || !snap.vehicles) throw new Error('bad');
    if (!confirm('Επαναφορά από το αυτόματο στιγμιότυπο ' + keys[keys.length - 1].replace('snap-', '').slice(0, 16).replace('T', ' ') + '; Θα αντικαταστήσει τα τρέχοντα δεδομένα.')) return;
    state = snap;
    localStorage.setItem(LS_KEY, JSON.stringify(state));
    currentVehicleId = null; render();
    alert('Η επαναφορά από στιγμιότυπο ολοκληρώθηκε.');
  } catch (e) { alert('Δεν βρέθηκε έγκυρο στιγμιότυπο.'); }
}

/* Αυτόματη λήψη αρχείου backup στις Λήψεις κάθε 7 ημέρες */
async function maybeAutoDownload() {
  try {
    if (!state.vehicles.length) return;
    const last = localStorage.getItem(AUTO_KEY);
    const due = !last || (Date.now() - new Date(last).getTime() > 7 * 24 * 3600 * 1000);
    if (!due) return;
    await exportBackup();
    localStorage.setItem(AUTO_KEY, new Date().toISOString());
  } catch (e) { /* ignore */ }
}

/* Συγχρονισμός backup σε ιδιωτικό GitHub repository (προαιρετικό) */
function ghConfig() {
  try { return JSON.parse(localStorage.getItem(GH_KEY) || 'null'); } catch (e) { return null; }
}
function scheduleGithubSync() {
  const cfg = ghConfig();
  if (!cfg || !cfg.token || !cfg.repo) return;
  clearTimeout(ghTimer);
  ghTimer = setTimeout(() => { githubSyncNow(false).catch(() => {}); }, 4000);
}
const GH_EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/heic': 'heic', 'image/heif': 'heif' };
const GH_MIME = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp', heic: 'image/heic', heif: 'image/heif' };
let ghBusy = false, ghAgain = false;
function ghApi(cfg, path) { return 'https://api.github.com/repos/' + cfg.repo + '/contents/' + path; }
function ghHeaders(cfg, raw) {
  return { 'Authorization': 'Bearer ' + cfg.token, 'Accept': raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json' };
}
function blobToBase64(blob) { return blobToDataURL(blob).then((d) => d.split(',')[1]); }
function allPhotoIds() {
  const ids = [];
  for (const h of state.history) for (const pid of (h.photoIds || [])) ids.push(pid);
  return ids;
}
/* Λίστα φωτογραφιών στο repo: { id: filename } */
async function ghListPhotos(cfg) {
  const r = await fetch(ghApi(cfg, 'photos'), { headers: ghHeaders(cfg) });
  if (r.status === 404) return {};
  if (!r.ok) throw new Error('GitHub ' + r.status);
  const map = {};
  (await r.json()).forEach((f) => { map[f.name.replace(/\.[^.]+$/, '')] = f.name; });
  return map;
}
async function githubSyncNow(manual) {
  const cfg = ghConfig();
  if (!cfg || !cfg.token || !cfg.repo) { if (manual) alert('Συμπλήρωσε πρώτα repository και token στις Ρυθμίσεις.'); return; }
  if (ghBusy) { ghAgain = true; return; }
  ghBusy = true;
  try {
    const ids = allPhotoIds();
    const existing = await ghListPhotos(cfg);
    /* Κάθε φωτογραφία ανεβαίνει μία φορά, ως δικό της αρχείο· το backup.json δεν τις περιέχει */
    for (const pid of ids) {
      if (existing[pid]) continue;
      const blob = await photoGet(pid);
      if (!blob) continue;
      const ext = GH_EXT[blob.type] || 'jpg';
      const put = await fetch(ghApi(cfg, 'photos/' + pid + '.' + ext), {
        method: 'PUT', headers: ghHeaders(cfg),
        body: JSON.stringify({ message: 'Φωτογραφία ' + pid, content: await blobToBase64(blob) })
      });
      if (!put.ok) throw new Error('GitHub ' + put.status + ' (φωτογραφία)');
    }
    const payload = { app: 'car-service', version: 2, exportedAt: new Date().toISOString(), state, photoIds: ids };
    const content = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
    const api = ghApi(cfg, 'backup.json');
    let putResp = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      let sha = null;
      const getResp = await fetch(api + '?t=' + Date.now(), { headers: ghHeaders(cfg), cache: 'no-store' });
      if (getResp.ok) { const j = await getResp.json(); sha = j.sha; }
      const body = { message: 'Αυτόματο αντίγραφο ' + todayISO(), content };
      if (sha) body.sha = sha;
      putResp = await fetch(api, { method: 'PUT', headers: ghHeaders(cfg), body: JSON.stringify(body) });
      if (putResp.ok) break;
      if (putResp.status !== 409 && putResp.status !== 422) break;
      await new Promise((r) => setTimeout(r, 1200));
    }
    if (!putResp.ok) {
      let detail = '';
      try { detail = (await putResp.json()).message || ''; } catch (e) {}
      throw new Error('GitHub ' + putResp.status + (detail ? ' — ' + detail : ''));
    }
    localStorage.setItem(AUTO_KEY, new Date().toISOString());
    if (manual) alert('Το αντίγραφο ανέβηκε στο GitHub (' + cfg.repo + ').');
  } finally {
    ghBusy = false;
    if (ghAgain) { ghAgain = false; scheduleGithubSync(); }
  }
}
/* Επαναφορά από το ιδιωτικό repo (backup.json + φάκελος photos) */
async function githubRestore() {
  const cfg = ghConfig();
  if (!cfg || !cfg.token || !cfg.repo) { alert('Συμπλήρωσε πρώτα repository και token στις Ρυθμίσεις.'); return; }
  try {
    const r = await fetch(ghApi(cfg, 'backup.json'), { headers: ghHeaders(cfg, true) });
    if (!r.ok) throw new Error('GitHub ' + r.status + ' — δεν βρέθηκε backup.json');
    const payload = JSON.parse(await r.text());
    if (!payload.state || !payload.state.vehicles || !payload.state.history) throw new Error('μη έγκυρο backup.json');
    const cnt = payload.state.vehicles.length + ' οχήματα, ' + payload.state.history.length + ' καταχωρήσεις';
    if (!confirm('Επαναφορά από το GitHub (' + cnt + ', αντίγραφο ' + String(payload.exportedAt || '').slice(0, 16).replace('T', ' ') + '); Θα αντικαταστήσει τα τρέχοντα δεδομένα.')) return;
    let missing = 0;
    if (payload.photos) {
      for (const pid of Object.keys(payload.photos)) await photoPut(pid, dataURLToBlob(payload.photos[pid]));
    } else {
      const files = await ghListPhotos(cfg);
      const ids = [];
      for (const h of payload.state.history) for (const pid of (h.photoIds || [])) ids.push(pid);
      for (const pid of ids) {
        const fn = files[pid];
        if (!fn) { missing++; continue; }
        const pr = await fetch(ghApi(cfg, 'photos/' + fn), { headers: ghHeaders(cfg, true) });
        if (!pr.ok) { missing++; continue; }
        const ext = fn.split('.').pop().toLowerCase();
        await photoPut(pid, new Blob([await pr.blob()], { type: GH_MIME[ext] || 'image/jpeg' }));
      }
    }
    state = payload.state;
    saveState();
    currentVehicleId = null; render();
    alert('Η επαναφορά από το GitHub ολοκληρώθηκε.' + (missing ? ' Δεν βρέθηκαν ' + missing + ' φωτογραφίες.' : ''));
  } catch (e) { alert('Η επαναφορά απέτυχε: ' + e.message); }
}

/* ---------- Backup ---------- */
async function exportBackup(onlyVehicleId) {
  const only = onlyVehicleId ? state.vehicles.find((v) => v.id === onlyVehicleId) : null;
  const history = only ? state.history.filter((h) => h.vehicleId === only.id) : state.history;
  const photos = {};
  for (const h of history) {
    for (const pid of (h.photoIds || [])) {
      const blob = await photoGet(pid);
      if (blob) photos[pid] = await blobToDataURL(blob);
    }
  }
  const exportState = only
    ? { vehicles: [only], history, deletedHistoryIds: state.deletedHistoryIds || [] }
    : state;
  const payload = { app: 'car-service', version: 1, exportedAt: new Date().toISOString(), state: exportState, photos };
  const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  const slug = only ? only.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') : 'backup';
  a.download = 'car-service-' + (slug || 'vehicle') + '-' + todayISO() + '.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
async function importBackup(file) {
  try {
    const payload = JSON.parse(await file.text());
    if (!payload.state || !payload.state.vehicles) throw new Error('bad format');
    if (!confirm('Η επαναφορά θα αντικαταστήσει όλα τα τρέχοντα δεδομένα. Συνέχεια;')) return;
    state = payload.state;
    saveState();
    if (payload.photos) {
      for (const pid of Object.keys(payload.photos)) await photoPut(pid, dataURLToBlob(payload.photos[pid]));
    }
    currentVehicleId = null; render();
    alert('Η επαναφορά ολοκληρώθηκε.');
  } catch (e) { alert('Το αρχείο δεν είναι έγκυρο αντίγραφο ασφαλείας.'); }
}


async function mergeBackup(file) {
  try {
    const payload = JSON.parse(await file.text());
    if (!payload.state || !payload.state.vehicles) throw new Error('bad format');
    if (!confirm('Η συγχώνευση θα προσθέσει/ενημερώσει οχήματα και εγγραφές από το αρχείο, χωρίς να διαγράψει τα υπάρχοντα. Συνέχεια;')) return;
    const inc = payload.state;
    let addedV = 0, updV = 0, addedH = 0;
    const taskScore = (t) => ((t.comments || []).length * 10) + (t.lastDone ? 5 : 0) + (t.note ? 1 : 0);
    inc.vehicles.forEach((iv) => {
      const cur = state.vehicles.find((v) => v.id === iv.id);
      if (!cur) { state.vehicles.push(iv); addedV++; return; }
      updV++;
      const byId = {};
      (cur.tasks || []).forEach((t) => { byId[t.id] = t; });
      (iv.tasks || []).forEach((t) => {
        if (!byId[t.id]) { cur.tasks.push(t); byId[t.id] = t; }
        else if (JSON.stringify(byId[t.id]) !== JSON.stringify(t) && taskScore(t) >= taskScore(byId[t.id])) {
          const i = cur.tasks.indexOf(byId[t.id]); cur.tasks[i] = t; byId[t.id] = t;
        }
      });
      ['parts', 'specs'].forEach((k) => {
        const names = {};
        (cur[k] || []).forEach((x) => { names[x.name] = x; });
        (iv[k] || []).forEach((x) => { if (!names[x.name]) cur[k].push(x); else Object.assign(names[x.name], x); });
      });
      const manIds = {};
      (cur.manuals || []).forEach((m) => { manIds[m.id] = 1; });
      (iv.manuals || []).forEach((m) => { if (!manIds[m.id]) cur.manuals.push(m); });
      if ((iv.odometer || 0) > (cur.odometer || 0)) cur.odometer = iv.odometer;
      ['name', 'model', 'year', 'plate', 'vin', 'notes'].forEach((k) => { if (iv[k]) cur[k] = iv[k]; });
    });
    const tomb = new Set([...(state.deletedHistoryIds || []), ...(inc.deletedHistoryIds || [])]);
    state.deletedHistoryIds = [...tomb];
    state.history = (state.history || []).filter((h) => !tomb.has(h.id));
    const hById = {};
    (state.history || []).forEach((h) => { hById[h.id] = h; });
    (inc.history || []).filter((h) => !tomb.has(h.id)).forEach((h) => {
      if (!hById[h.id]) { state.history.push(h); hById[h.id] = h; addedH++; }
      else if (JSON.stringify(hById[h.id]) !== JSON.stringify(h)) { Object.assign(hById[h.id], h); }
    });
    if (payload.photos) {
      for (const pid of Object.keys(payload.photos)) await photoPut(pid, dataURLToBlob(payload.photos[pid]));
    }
    saveState(); render();
    alert('Η συγχώνευση ολοκληρώθηκε: ' + addedV + ' νέα οχήματα, ' + updV + ' ενημερωμένα, ' + addedH + ' νέες εγγραφές ιστορικού.');
  } catch (e) { alert('Το αρχείο δεν είναι έγκυρο αντίγραφο ασφαλείας.'); }
}

function openSettings() {
  openModal('<h2>⚙️ Ρυθμίσεις & δεδομένα</h2>' +
    '<p>Όλα τα δεδομένα μένουν <b>τοπικά</b> στη συσκευή σου (localStorage + IndexedDB). Κανένας λογαριασμός, κανένα cloud.</p>' +
    '<div class="btn-row">' +
    '<button class="btn primary" id="set-export">⬇️ Εξαγωγή αντιγράφου (JSON)</button>' +
    state.vehicles.map((v) => '<button class="btn" data-export-vehicle="' + esc(v.id) + '">⬇️ Εξαγωγή μόνο ' + esc(v.name) + ' (JSON)</button>').join('') +
     '<button class="btn" id="set-import">⬆️ Επαναφορά από αντίγραφο</button>' +
    '<button class="btn" id="set-merge">🔀 Συγχώνευση αντιγράφου</button>' +
    '<button class="btn" id="set-joplin">📥 Εισαγωγή από Joplin (.md)</button>' +
    '<button class="btn" id="set-demo">🧪 Δοκιμαστικά δεδομένα</button>' +
    '</div>' +
    '<h3>Εισαγωγή Joplin</h3><p class="task-meta">Στο Joplin: File → Export → Markdown (ή εξαγωγή notebook). Μετά εδώ πάτα «Εισαγωγή από Joplin» και διάλεξε τα αρχεία .md. Η εφαρμογή αναγνωρίζει ημερομηνία, χιλιόμετρα και είδος εργασίας και σου δείχνει οθόνη επιβεβαίωσης.</p>' +
    '<h3>Αυτόματα αντίγραφα ασφαλείας</h3>' +
    '<p class="task-meta">Η εφαρμογή κρατά αυτόματα τα 5 τελευταία στιγμιότυπα των δεδομένων και κατεβάζει αρχείο αντιγράφου στις Λήψεις κάθε 7 ημέρες. Τελευταίο αυτόματο αντίγραφο: <b>' + esc(lastAutoText()) + '</b>.</p>' +
    '<div class="btn-row"><button class="btn" id="set-snapshot">↩️ Επαναφορά από αυτόματο στιγμιότυπο</button></div>' +
    '<h3>Συγχρονισμός στο GitHub (προαιρετικό, για πλήρη ασφάλεια)</h3>' +
    '<p class="task-meta">Αν συνδέσεις ένα <b>ιδιωτικό</b> GitHub repository, κάθε αλλαγή ανεβάζει αυτόματα αντίγραφο εκεί — ακόμη κι αν χαθεί το κινητό, τα δεδομένα μένουν. Χρειάζεται token με δικαίωμα Contents μόνο σε αυτό το repository.</p>' +
    '<label class="field">Repository (π.χ. mirodias3/car-service-backup)<input id="gh-repo" value="' + esc((ghConfig() || {}).repo || '') + '"></label>' +
    '<label class="field">Token<input id="gh-token" type="password" value="' + esc((ghConfig() || {}).token || '') + '"></label>' +
    '<div class="btn-row"><button class="btn" id="gh-save">💾 Αποθήκευση σύνδεσης GitHub</button>' +
    '<button class="btn" id="gh-now">☁️ Ανέβασμα αντιγράφου τώρα</button>' +
    '<button class="btn" id="gh-restore">⬇️ Επαναφορά από GitHub</button></div>' +
    '<h3>Εγκατάσταση στο Android</h3><p class="task-meta">Άνοιξε τη σελίδα στο Chrome → μενού ⋮ → «Εγκατάσταση εφαρμογής» ή «Προσθήκη στην αρχική οθόνη». Μετά δουλεύει και offline.</p>' +
    '<h3>Έκδοση εφαρμογής</h3><p class="task-meta">Έκδοση ' + APP_VERSION + '. Αν δεν βλέπεις αυτή την έκδοση μετά από ενημέρωση, πάτα το κουμπί ενημέρωσης — καθαρίζει μόνο την προσωρινή μνήμη, τα δεδομένα σου μένουν.</p>' +
    '<div class="btn-row"><button class="btn" id="set-update">🔄 Έλεγχος για ενημέρωση</button></div>' +
    '<div class="btn-row"><button class="btn" onclick="closeModal()">Κλείσιμο</button></div>');
  document.getElementById('set-export').addEventListener('click', () => exportBackup());
  document.querySelectorAll('[data-export-vehicle]').forEach((b) =>
    b.addEventListener('click', () => exportBackup(b.getAttribute('data-export-vehicle'))));
  document.getElementById('set-import').addEventListener('click', () => document.getElementById('backup-input').click());
  document.getElementById('set-merge').addEventListener('click', () => document.getElementById('merge-input').click());
  document.getElementById('set-joplin').addEventListener('click', () => document.getElementById('joplin-input').click());
  document.getElementById('set-demo').addEventListener('click', loadDemo);
  document.getElementById('set-update').addEventListener('click', forceUpdate);
  document.getElementById('set-snapshot').addEventListener('click', restoreLatestSnapshot);
  document.getElementById('gh-save').addEventListener('click', () => {
    const repo = document.getElementById('gh-repo').value.trim();
    const token = document.getElementById('gh-token').value.trim();
    if (!repo || !token) { alert('Συμπλήρωσε repository και token.'); return; }
    localStorage.setItem(GH_KEY, JSON.stringify({ repo, token }));
    alert('Η σύνδεση GitHub αποθηκεύτηκε. Πάτα «Ανέβασμα αντιγράφου τώρα» για δοκιμή.');
  });
  document.getElementById('gh-restore').addEventListener('click', githubRestore);
  document.getElementById('gh-now').addEventListener('click', () => {
    githubSyncNow(true).catch((e) => alert('Το ανέβασμα απέτυχε: ' + e.message + '. Έλεγξε repository και token.'));
  });
}

function lastAutoText() {
  const last = localStorage.getItem(AUTO_KEY);
  return last ? fmtDate(last.slice(0, 10)) : 'κανένα ακόμη';
}

/* ---------- Δοκιμαστικά δεδομένα ---------- */
function loadDemo() {
  if (state.vehicles.some((v) => v.demo)) { alert('Τα δοκιμαστικά δεδομένα υπάρχουν ήδη.'); return; }
  const v = {
    id: uid(), demo: true, name: '🧪 Δοκιμαστικό — Toyota Corolla', model: 'Corolla 1.6', year: '2018',
    engine: '1.6 βενζίνη', plate: 'ΔΟΚ-1234', vin: 'JTDBR32E852012345', odometer: 142300,
    odometerLog: [
      { date: '2025-06-10', km: 131000 }, { date: '2025-12-10', km: 137500 }, { date: '2026-06-10', km: 142300 }
    ],
    tasks: DEFAULT_TASKS.map((t) => ({ id: uid(), name: t.name, km: t.km, months: t.months, source: t.source || '', snoozeDate: null, snoozeKm: null }))
  };
  const tid = (name) => (v.tasks.find((t) => t.name === name) || {}).id || null;
  const H = (taskName, date, km, cost, parts, notes) => ({
    id: uid(), vehicleId: v.id, taskId: tid(taskName), taskName, date, km, cost, parts, notes, photoIds: []
  });
  state.vehicles.push(v);
  state.history.push(
    H('Λάδια κινητήρα', '2026-06-10', 142300, 42.50, 'Λάδι 5W-30 4L', 'Δοκιμαστική καταχώρηση'),
    H('Φίλτρο λαδιού', '2026-06-10', 142300, 8.90, 'Φίλτρο λαδιού', ''),
    H('Φίλτρο αέρα', '2025-12-10', 137500, 14.00, '', ''),
    H('Μπουζί', '2024-03-15', 108000, 36.00, '4× ιριδίου', ''),
    H('Τακάκια φρένων', '2025-09-02', 133800, 55.00, 'Εμπρός τακάκια', 'Πίσω ακόμη καλά'),
    H('Μπαταρία', '2023-11-20', 98000, 95.00, '60Ah', ''),
    H('Υγρό φρένων', '2025-01-18', 124000, 18.00, 'DOT4', ''),
    H('Ελαστικά', '2025-04-05', 128500, 320.00, '4× 205/55 R16', 'Ζυγοστάθμιση μαζί')
  );
  saveState(); closeModal(); render();
  alert('Φορτώθηκε το δοκιμαστικό όχημα. Μπορείς να το διαγράψεις από την επεξεργασία οχήματος.');
}

/* ---------- VIN (αριθμός πλαισίου) ---------- */
const WMI_TABLE = {
  JTD: 'Toyota', JTE: 'Toyota', JTM: 'Toyota', SB1: 'Toyota', AHT: 'Toyota', NMT: 'Toyota',
  '2T1': 'Toyota', '2T3': 'Toyota', '4T1': 'Toyota', '5TD': 'Toyota',
  WVW: 'Volkswagen', WV1: 'Volkswagen', WV2: 'Volkswagen', WVG: 'Volkswagen', '3VW': 'Volkswagen', '9BW': 'Volkswagen',
  TMB: 'Skoda', VSS: 'Seat',
  WAU: 'Audi', WA1: 'Audi', TRU: 'Audi',
  WBA: 'BMW', WBS: 'BMW', WBX: 'BMW', '4US': 'BMW', '5UX': 'BMW', '5YM': 'BMW',
  WDB: 'Mercedes-Benz', WDC: 'Mercedes-Benz', WDD: 'Mercedes-Benz', W1K: 'Mercedes-Benz', W1N: 'Mercedes-Benz', '4JG': 'Mercedes-Benz',
  W0L: 'Opel', W0V: 'Opel',
  VF3: 'Peugeot', VF7: 'Citroën', VF1: 'Renault', VF6: 'Renault',
  ZFA: 'Fiat',
  KMH: 'Hyundai', KM8: 'Hyundai', NLH: 'Hyundai', TMA: 'Hyundai', '5NP': 'Hyundai', MAL: 'Hyundai',
  KNA: 'Kia', KND: 'Kia', U5Y: 'Kia', '5XY': 'Kia',
  JN1: 'Nissan', JN8: 'Nissan', SJN: 'Nissan', VSK: 'Nissan', '1N4': 'Nissan', '5N1': 'Nissan', MNT: 'Nissan',
  WF0: 'Ford', WF1: 'Ford', '1FA': 'Ford', '1FT': 'Ford', '1FM': 'Ford', '3FA': 'Ford', VS6: 'Ford',
  JS1: 'Suzuki', JS2: 'Suzuki', JS3: 'Suzuki', TSM: 'Suzuki', MA3: 'Suzuki', MMS: 'Suzuki',
  JA3: 'Mitsubishi', JA4: 'Mitsubishi', JMB: 'Mitsubishi', MMC: 'Mitsubishi',
  JHM: 'Honda', JH2: 'Honda', SHS: 'Honda', '1HG': 'Honda', '2HG': 'Honda', '5FN': 'Honda', NLA: 'Honda',
  JM1: 'Mazda', JMZ: 'Mazda', JM7: 'Mazda',
  YV1: 'Volvo', YV4: 'Volvo', LVY: 'Volvo',
  '1J4': 'Jeep', '1J8': 'Jeep', '3C4': 'Jeep', ZAC: 'Jeep',
  UU1: 'Dacia', ZAR: 'Alfa Romeo', ZLA: 'Lancia', WMW: 'Mini', SAL: 'Land Rover',
  '1G1': 'Chevrolet', '3G1': 'Chevrolet', '9BG': 'Chevrolet', KLA: 'Daewoo/Chevrolet', KL1: 'Daewoo/Chevrolet'
};
const VIN_COUNTRY = {
  '1': 'ΗΠΑ', '4': 'ΗΠΑ', '5': 'ΗΠΑ', '2': 'Καναδάς', '3': 'Μεξικό', '6': 'Αυστραλία',
  '7': 'Νέα Ζηλανδία', '8': 'Αργεντινή', '9': 'Βραζιλία', J: 'Ιαπωνία', K: 'Ν. Κορέα',
  L: 'Κίνα', M: 'Ινδία/Ταϊλάνδη', N: 'Τουρκία', S: 'Ην. Βασίλειο', T: 'Τσεχία/Ουγγαρία',
  U: 'Ρουμανία', V: 'Γαλλία/Ισπανία', W: 'Γερμανία', X: 'Ρωσία', Y: 'Σουηδία/Φινλανδία', Z: 'Ιταλία'
};
const VIN_YEAR = {
  A: 2010, B: 2011, C: 2012, D: 2013, E: 2014, F: 2015, G: 2016, H: 2017, J: 2018, K: 2019,
  L: 2020, M: 2021, N: 2022, P: 2023, R: 2024, S: 2025, T: 2026, V: 2027, W: 2028, X: 2029, Y: 2030,
  '1': 2031, '2': 2032, '3': 2033, '4': 2034, '5': 2035, '6': 2036, '7': 2037, '8': 2038, '9': 2039
};
function cleanVin(v) { return String(v || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
function validateVin(vin) {
  const v = cleanVin(vin);
  const problems = [];
  if (!v) return problems;
  if (v.length !== 17) problems.push('Το VIN έχει ' + v.length + ' χαρακτήρες αντί για 17.');
  if (/[IOQ]/.test(v)) problems.push('Το VIN δεν περιέχει ποτέ τα γράμματα I, O, Q.');
  return problems;
}
function decodeVin(vin) {
  const v = cleanVin(vin);
  if (v.length !== 17) return null;
  const wmi = v.slice(0, 3);
  const make = WMI_TABLE[wmi] || null;
  const country = VIN_COUNTRY[v[0]] || null;
  let year = VIN_YEAR[v[9]] || null;
  if (year && /[0-9]/.test(v[6])) year -= 30; /* 7ος χαρακτήρας αριθμός → παλαιότερος κύκλος 1980–2009 */
  return { make, country, year, wmi };
}
function vinInfoText(vin) {
  const d = decodeVin(vin);
  if (!d) return '';
  const parts = [];
  if (d.make) parts.push('🏭 ' + d.make);
  if (d.country) parts.push('🌍 ' + d.country);
  if (d.year) parts.push('📅 Έτος μοντέλου ~' + d.year);
  return parts.join(' · ');
}
function copyText(text, btn) {
  const done = () => { if (btn) { const old = btn.textContent; btn.textContent = '✓ Αντιγράφηκε'; setTimeout(() => { btn.textContent = old; }, 1600); } };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
  } else fallbackCopy(text, done);
}
function fallbackCopy(text, done) {
  const ta = document.createElement('textarea');
  ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); } catch (e) { /* ignore */ }
  document.body.removeChild(ta); done();
}

/* ---------- Ανταλλακτικά και ροπές/ποσότητες ---------- */
/* Οι τιμές ροπών ΔΕΝ προσυμπληρώνονται: συμπληρώνονται από το επίσημο manual του κάθε οχήματος, με πηγή. */
const SPEC_TEMPLATE = [
  'Τάπα λαδιού κινητήρα (ροπή)', 'Μπουζί (ροπή)', 'Παξιμάδια τροχών (ροπή)',
  'Λάδι κινητήρα με φίλτρο (ποσότητα)', 'Ψυκτικό υγρό (ποσότητα)', 'Λάδι κιβωτίου (ποσότητα)', 'Υγρό φρένων (προδιαγραφή)'
];

function manualScopeFor(v) {
  const t = ((v.name || '') + ' ' + (v.model || '')).toLowerCase();
  if (t.includes('rav')) return 'RAV4';
  if (t.includes('celica')) return 'Celica';
  if (t.includes('alfa') || t.includes('147')) return 'Alfa 147';
  return (v.name || 'all');
}
function openVehicleManualSearch(v, query) {
  if (typeof openManualSearch === 'function') openManualSearch({ scope: manualScopeFor(v), query: query || undefined });
}


/* Ιδιωτικά manual: λήψη από το ιδιωτικό repo με το GitHub token των Ρυθμίσεων */
window.fetchPrivateManual = async function (path) {
  const cfg = ghConfig();
  if (!cfg.token) throw new Error('Λείπει το GitHub token από τις Ρυθμίσεις.');
  const name = path.replace(/^manuals\//, '');
  const r = await fetch('https://api.github.com/repos/' + cfg.repo + '/contents/manuals/' + encodeURIComponent(name) + '?t=' + Date.now(), {
    headers: { 'Authorization': 'Bearer ' + cfg.token, 'Accept': 'application/vnd.github.raw', 'X-GitHub-Api-Version': '2022-11-28' },
    cache: 'no-store'
  });
  if (!r.ok) throw new Error('Ιδιωτικό manual ' + name + ': GitHub ' + r.status);
  return r;
};

/* ===== Offline manual: λήψη PDF + ευρετηρίου στο κινητό (Cache API) ===== */
const MANUALS_CACHE_NAME = 'car-manuals-v1';
function offlineMeta() { try { return JSON.parse(localStorage.getItem('manualsOffline') || '{}'); } catch (e) { return {}; } }
function setOfflineMeta(m) { try { localStorage.setItem('manualsOffline', JSON.stringify(m)); } catch (e) {} }
function fmtMB(bytes) { return (bytes / 1048576).toFixed(bytes > 10485760 ? 0 : 1) + ' MB'; }
async function fetchManualIndex() {
  try { const r = await window.fetchPrivateManual('manuals/search-index.json'); return r.json(); }
  catch (e) { const r = await fetch('manuals/search-index.json'); if (!r.ok) throw new Error('Δεν βρέθηκε το ευρετήριο manual.'); return r.json(); }
}
async function downloadManualsOffline(v, statusEl, btn) {
  const group = manualScopeFor(v);
  if (['RAV4', 'Celica', 'Alfa 147'].indexOf(group) < 0) { statusEl.textContent = 'Τα προσωπικά manual είναι ήδη στη συσκευή — δεν χρειάζονται λήψη.'; return; }
  if (!window.caches) { statusEl.textContent = 'Το κινητό δεν υποστηρίζει offline αποθήκευση εδώ.'; return; }
  btn.disabled = true;
  try {
    statusEl.textContent = 'Λήψη ευρετηρίου…';
    const idx = await fetchManualIndex();
    const files = idx.manuals.filter((m) => m.group === group).map((m) => m.file);
    if (!files.length) { statusEl.textContent = 'Δεν βρέθηκαν PDF για αυτό το όχημα.'; return; }
    const cache = await caches.open(MANUALS_CACHE_NAME);
    try { const ir = await window.fetchPrivateManual('manuals/search-index.json'); await cache.put('manuals/search-index.json', ir); }
    catch (e) { const ir2 = await fetch('manuals/search-index.json'); await cache.put('manuals/search-index.json', ir2); }
    let doneBytes = 0;
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      statusEl.textContent = 'Λήψη ' + (i + 1) + '/' + files.length + '… (' + fmtMB(doneBytes) + ')';
      let resp;
      try { resp = await window.fetchPrivateManual(f); }
      catch (e) { resp = await fetch(f); }
      if (!resp.ok) throw new Error('Απέτυχε η λήψη: ' + f);
      const toStore = resp.clone();
      const buf = await resp.arrayBuffer();
      doneBytes += buf.byteLength;
      await cache.put(f, toStore);
    }
    const meta = offlineMeta();
    meta[group] = { at: new Date().toISOString(), files: files, bytes: doneBytes, sig: idx.manuals.filter((m) => m.group === group).map((m) => m.id + ':' + m.pages.length).join(',') };
    setOfflineMeta(meta);
    statusEl.textContent = '✅ Offline έτοιμο: ' + files.length + ' αρχεία, ' + fmtMB(doneBytes) + '. Η αναζήτηση δουλεύει χωρίς σύνδεση.';
  } catch (e) {
    statusEl.textContent = '⚠️ ' + e.message + ' Δοκίμασε ξανά με σύνδεση (κατά προτίμηση Wi-Fi).';
  } finally { btn.disabled = false; render(); }
}
async function deleteManualsOffline(v, statusEl) {
  const group = manualScopeFor(v);
  const meta = offlineMeta();
  const files = (meta[group] && meta[group].files) || [];
  try {
    const cache = await caches.open(MANUALS_CACHE_NAME);
    for (const f of files) await cache.delete(f);
    delete meta[group]; setOfflineMeta(meta);
    statusEl.textContent = 'Τα offline αρχεία διαγράφηκαν.';
  } catch (e) { statusEl.textContent = '⚠️ ' + e.message; }
  render();
}
async function checkManualUpdate(v, statusEl) {
  const group = manualScopeFor(v);
  const meta = offlineMeta();
  if (!meta[group] || !navigator.onLine) return;
  try {
    const idx = await fetchManualIndex();
    const sig = idx.manuals.filter((m) => m.group === group).map((m) => m.id + ':' + m.pages.length).join(',');
    if (sig !== meta[group].sig) statusEl.textContent += ' Υπάρχει ενημέρωση manual — πάτα ξανά «Λήψη για offline».';
  } catch (e) { /* σιωπηλά */ }
}


/* ===== Προσωπικά manual: PDF από αρχεία του κινητού, τοπικό ευρετήριο (IndexedDB) ===== */
function pmDb() {
  return new Promise((res, rej) => {
    const rq = indexedDB.open('carServiceManuals', 1);
    rq.onupgradeneeded = () => { rq.result.createObjectStore('manuals', { keyPath: 'id' }); };
    rq.onsuccess = () => res(rq.result);
    rq.onerror = () => rej(rq.error);
  });
}
async function pmAll() {
  const db = await pmDb();
  return new Promise((res, rej) => {
    const rq = db.transaction('manuals').objectStore('manuals').getAll();
    rq.onsuccess = () => res(rq.result || []); rq.onerror = () => rej(rq.error);
  });
}
async function pmPut(rec) {
  const db = await pmDb();
  return new Promise((res, rej) => {
    const tx = db.transaction('manuals', 'readwrite');
    tx.objectStore('manuals').put(rec);
    tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error);
  });
}
async function pmDelete(id) {
  const db = await pmDb();
  return new Promise((res, rej) => {
    const tx = db.transaction('manuals', 'readwrite');
    tx.objectStore('manuals').delete(id);
    tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error);
  });
}
window.manualsUnlocked = function () {
  try { const c = ghConfig(); if (c && c.token) return true; } catch (e) {}
  try { return Object.keys(offlineMeta()).length > 0; } catch (e) { return false; }
};
window.getPersonalManuals = async function () {
  const all = await pmAll();
  return all.map((m) => ({ id: 'pm-' + m.id, title: m.title, group: m.group, file: 'personal:' + m.id, pages: m.pages }));
};
window.getPersonalManualData = async function (id) {
  const all = await pmAll();
  const m = all.find((x) => x.id === id);
  return m ? m.data : null;
};
async function addPersonalManual(v, file, statusEl) {
  try {
    statusEl.textContent = 'Ανάγνωση PDF…';
    const buf = await file.arrayBuffer();
    const pages = await window.extractPdfText(buf, (i, n) => { statusEl.textContent = 'Εξαγωγή κειμένου: σελίδα ' + i + '/' + n + '…'; });
    const withText = pages.filter((t) => t.length >= 15).length;
    const rec = { id: 'm' + Date.now().toString(36), vehicleId: v.id, group: manualScopeFor(v), title: file.name.replace(/\.pdf$/i, ''), pages: pages, data: buf, addedAt: new Date().toISOString() };
    await pmPut(rec);
    statusEl.textContent = '✅ Προστέθηκε: ' + rec.title + ' (' + pages.length + ' σελίδες, ' + withText + ' με κείμενο). Η αναζήτηση το περιλαμβάνει πλέον.';
    render();
  } catch (e) {
    statusEl.textContent = '⚠️ Δεν διαβάστηκε το PDF: ' + e.message;
  }
}
async function addCloudManual(v, statusEl) {
  const url = prompt('Σύνδεσμος προς PDF manual (απευθείας PDF ή δημόσιο cloud link):');
  if (!url) return;
  try {
    statusEl.textContent = 'Λήψη manual από σύνδεσμο…';
    let u = url.trim();
    const drive = u.match(/drive\.google\.com\/file\/d\/([^/]+)/);
    if (drive) u = 'https://drive.google.com/uc?export=download&id=' + drive[1];
    const r = await fetch(u);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const buf = await r.arrayBuffer();
    const head = new TextDecoder().decode(new Uint8Array(buf.slice(0, 5)));
    if (head.indexOf('%PDF') !== 0) throw new Error('Ο σύνδεσμος δεν έδωσε απευθείας PDF. Κατέβασέ το και βάλε το με «Manual από αρχείο».');
    const name = decodeURIComponent((u.split('/').pop() || 'manual').split('?')[0]).replace(/\.pdf$/i, '') || 'Manual από σύνδεσμο';
    const pages = await window.extractPdfText(buf, (i, n) => { statusEl.textContent = 'Εξαγωγή κειμένου: σελίδα ' + i + '/' + n + '…'; });
    const rec = { id: 'm' + Date.now().toString(36), vehicleId: v.id, group: manualScopeFor(v), title: name, pages: pages, data: buf, addedAt: new Date().toISOString(), sourceUrl: url.trim() };
    await pmPut(rec);
    statusEl.textContent = '✅ Προστέθηκε από σύνδεσμο: ' + name + ' (' + pages.length + ' σελίδες). Δουλεύει και offline.';
    render();
  } catch (e) {
    statusEl.textContent = '⚠️ Δεν κατέβηκε: ' + e.message + ' Αν το cloud δεν επιτρέπει απευθείας λήψη, κατέβασέ το στη συσκευή και βάλε το από αρχείο.';
  }
}
async function renderPersonalManuals(v) {
  const el = document.getElementById('vd-pmlist');
  if (!el) return;
  try {
    const all = (await pmAll()).filter((m) => m.vehicleId === v.id);
    el.innerHTML = all.length ? all.map((m) =>
      '<div class="spec-row"><span>📕 ' + esc(m.title) + ' <span class="task-meta">(' + m.pages.length + ' σελ.)</span></span>' +
      '<button class="btn small danger" data-pmdel="' + m.id + '">🗑</button></div>').join('')
      : '<div class="task-meta">Κανένα προσωπικό manual ακόμη.</div>';
    el.querySelectorAll('[data-pmdel]').forEach((b) => b.addEventListener('click', async () => {
      if (!confirm('Διαγραφή αυτού του manual από τη συσκευή;')) return;
      await pmDelete(b.getAttribute('data-pmdel')); render();
    }));
  } catch (e) { el.innerHTML = '<div class="task-meta">⚠️ ' + esc(e.message) + '</div>'; }
}


function openAskAI(v, preset) {
  const choice = localStorage.getItem('aiChoice') || 'copy';
  openModal('<h2>🤖 Ρώτα AI — ' + esc(v.name) + '</h2>' +
    '<p class="task-meta">Η εφαρμογή ψάχνει πρώτα στα manual του οχήματος και ετοιμάζει ερώτηση με τα σχετικά αποσπάσματα, όχημα και χλμ. Διαλέγεις πού θα σταλεί.</p>' +
    '<label class="field">Ερώτηση<input id="ai-q" value="' + esc(preset || '') + '" placeholder="π.χ. αλλαγή ακρόμπαρου"></label>' +
    '<label class="field">AI<select id="ai-choice">' +
    '<option value="copy"' + (choice === 'copy' ? ' selected' : '') + '>Σούλα / Muse (αντιγραφή + άνοιγμα)</option>' +
    '<option value="gemini"' + (choice === 'gemini' ? ' selected' : '') + '>Gemini</option>' +
    '<option value="chatgpt"' + (choice === 'chatgpt' ? ' selected' : '') + '>ChatGPT</option>' +
    '<option value="claude"' + (choice === 'claude' ? ' selected' : '') + '>Claude</option></select></label>' +
    '<div id="ai-status" class="task-meta"></div>' +
    '<div class="btn-row"><button class="btn primary" id="ai-go">Ετοίμασε και στείλε</button>' +
    '<button class="btn" onclick="closeModal()">Άκυρο</button></div>');
  document.getElementById('ai-go').addEventListener('click', async () => {
    const q = document.getElementById('ai-q').value.trim();
    if (!q) { alert('Γράψε ερώτηση.'); return; }
    const dest = document.getElementById('ai-choice').value;
    localStorage.setItem('aiChoice', dest);
    const st = document.getElementById('ai-status');
    st.textContent = 'Αναζήτηση στα manual…';
    let excerpts = [];
    try { if (typeof window.manualExcerpts === 'function') excerpts = await window.manualExcerpts(manualScopeFor(v), q, 4); } catch (e) {}
    const hist = state.history.filter((h) => h.vehicleId === v.id).sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 8)
      .map((h) => '- ' + h.date + ' · ' + (h.km != null ? fmtKm(h.km) : '') + ' · ' + h.taskName).join('\n');
    const prompt = 'Είσαι έμπειρος μηχανικός αυτοκινήτων. Απάντα στα ελληνικά, ουσιαστικά και πρακτικά, όχι με παράθεση σελίδων.\n\n' +
      'ΟΧΗΜΑ: ' + [v.name, v.model, v.year, v.engine, v.plate].filter(Boolean).join(' · ') + '\n' +
      (v.vin ? 'VIN: ' + v.vin + '\n' : '') +
      'Τρέχοντα χλμ: ' + fmtKm(v.odometer) + '\n' +
      (hist ? 'Πρόσφατο ιστορικό:\n' + hist + '\n' : '') +
      '\nΕΡΩΤΗΣΗ: ' + q + '\n\n' +
      (excerpts.length ? 'ΑΠΟΣΠΑΣΜΑΤΑ ΑΠΟ ΤΑ MANUAL ΤΟΥ ΟΧΗΜΑΤΟΣ (πρωταρχική πηγή — βασίσου πρώτα σε αυτά και ανάφερε manual/σελίδα):\n' +
        excerpts.map((e, i) => '[' + (i + 1) + '] ' + e.manual + ', σελ. ' + e.page + ':\n' + e.text).join('\n\n') + '\n\n'
        : 'Δεν βρέθηκαν σχετικά αποσπάσματα στα manual μου — πες το καθαρά και συνέχισε με γενική γνώση/ίντερνετ.\n\n') +
      'ΖΗΤΟΥΜΕΝΗ ΑΠΑΝΤΗΣΗ:\n1. Τι ακριβώς χρειάζεται και γιατί (διάγνωση/έλεγχος πρώτα, αν ταιριάζει).\n' +
      '2. Ανταλλακτικά με κωδικούς OEM/ισοδύναμα και τι άλλο αλλάζεται μαζί (φούσκες, παξιμάδια, ασφάλειες).\n' +
      '3. Βήματα εργασίας με ροπές σύσφιξης από το manual, εργαλεία, δυσκολία και χρόνος.\n' +
      '4. Τι να προσέξω / συνηθισμένα λάθη, και αν χρειάζεται ευθυγράμμιση ή άλλη ρύθμιση μετά.\n' +
      '5. Εκτιμώμενο κόστος ανταλλακτικών στην Ελλάδα και κόστος εργασίας σε συνεργείο.\n' +
      '6. Πραγματικά links για how-to video/σχέδια (όχι οδηγία να ψάξω μόνος μου).\n' +
      'Όπου τα manual δεν καλύπτουν κάτι, πες το ρητά και συμπλήρωσε από ίντερνετ/γενική πρακτική, ξεχωρίζοντας τις πηγές.';
    const yt = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(v.name + ' ' + v.model + ' ' + q + ' how to');
    if (dest === 'copy' || dest === 'gemini') {
      try { await navigator.clipboard.writeText(prompt); } catch (e) {}
      st.innerHTML = '✅ Αντιγράφηκε (' + excerpts.length + ' αποσπάσματα). Κόλλησέ το στο πλαίσιο του AI (παρατεταμένο πάτημα → Επικόλληση). <a href="' + yt + '" target="_blank" rel="noopener">▶ Video στο YouTube</a>';
      window.open(dest === 'gemini' ? 'https://gemini.google.com/app' : 'https://muse.ai', '_blank');
      return;
    }
    const urls = { gemini: 'https://gemini.google.com/app?q=', chatgpt: 'https://chatgpt.com/?q=', claude: 'https://claude.ai/new?q=' };
    if (prompt.length > 7000) {
      try { await navigator.clipboard.writeText(prompt); } catch (e) {}
      st.textContent = 'Το prompt είναι μεγάλο για σύνδεσμο — αντιγράφηκε, άνοιξε το AI και κόλλησέ το.';
      window.open(urls[dest].split('?')[0], '_blank');
      return;
    }
    st.innerHTML = 'Ανοίγει με ' + excerpts.length + ' αποσπάσματα manual… <a href="' + yt + '" target="_blank" rel="noopener">▶ Video στο YouTube</a>';
    window.open(urls[dest] + encodeURIComponent(prompt), '_blank');
  });
}

function renderManualCard(v) {
  v.parts = v.parts || []; v.specs = v.specs || []; v.manuals = v.manuals || [];
  let h = '<div class="card"><h3>📖 Manual</h3>';
  h += '<div class="btn-row"><button class="btn primary" id="vd-msearch">📚 Αναζήτηση στο manual</button><button class="btn primary" id="vd-askai">🤖 Ρώτα AI</button></div>' +
    '<p class="task-meta">Ψάχνει σε όλες τις σελίδες του manual αυτού του οχήματος και ανοίγει τη σελίδα μέσα στην εφαρμογή.</p>';
  const offMeta = offlineMeta()[manualScopeFor(v)];
  h += '<div class="task-meta" id="vd-offstatus">' + (offMeta
    ? '✅ Offline: ' + offMeta.files.length + ' αρχεία (' + fmtMB(offMeta.bytes) + '), λήψη ' + offMeta.at.slice(0, 10) + '.'
    : 'Χωρίς offline αντίγραφο — η αναζήτηση θέλει σύνδεση.') + '</div>' +
    '<div class="btn-row"><button class="btn small" id="vd-offdl">⬇ Λήψη για offline</button>' +
    (offMeta ? '<button class="btn small danger" id="vd-offdel">🗑 Διαγραφή offline</button>' : '') + '</div>';
  h += '<div class="specs-title">Τα manual μου για αυτό το όχημα</div>' +
    '<div id="vd-pmlist"><div class="task-meta">Φόρτωση…</div></div>' +
     '<div class="btn-row"><button class="btn primary" id="vd-pmadd">＋ Manual από αρχείο (PDF)</button>' +
    '<button class="btn primary" id="vd-pmcloud">☁️ Manual από σύνδεσμο (cloud)</button></div>' +
    '<input type="file" id="vd-pmfile" accept="application/pdf" class="hidden">' +
    '<p class="task-meta">Το PDF μένει στη συσκευή σου και ψάχνεται από την αναζήτηση manual. Αν είναι σκαναρισμένο χωρίς κείμενο, η αναζήτηση δεν θα βρίσκει λέξεις μέσα του.</p>';
  const localManuals = v.manuals.filter((m) => m.local);
  localManuals.forEach((m) => {
    const open = expandedKey === 'm:' + m.id;
    h += '<div class="task-line' + (open ? ' open' : '') + '" data-xpand="m:' + m.id + '">' +
      '<span class="task-line-name">' + esc(m.name) + '</span>' +
      '<span class="task-line-due">📱 τοπικό</span>' +
      '<span class="chev">' + (open ? '▾' : '▸') + '</span></div>';
    if (open) {
      h += '<div class="task-detail"><div class="task-meta">📱 Τοπικό αρχείο στο κινητό' + (m.notes ? '<br>📝 ' + esc(m.notes) : '') + '</div>' +
        '<div class="btn-row"><button class="btn small primary" data-mlocal="' + m.id + '">📖 Άνοιγμα</button>' +
        '<button class="btn small" data-medit="' + m.id + '">✏️ Επεξεργασία</button></div></div>';
    }
  });
  h += '<div class="btn-row"><button class="btn small" id="vd-madd">＋ Τοπικό manual</button></div></div>';
  return h;
}
function renderPartsSpecs(v) {
  v.parts = v.parts || []; v.specs = v.specs || []; v.manuals = v.manuals || [];
  let h = '<div class="card"><h3>🔩 Ανταλλακτικά</h3>';
  if (!v.parts.length) h += '<p class="empty">Καμία γραμμή ακόμη.</p>';
  v.parts.forEach((p) => {
    const meta = [p.partNo && ('Κωδ. ' + p.partNo), p.brand, p.price != null ? fmtMoney(p.price) : '', p.shop].filter(Boolean).map(esc).join(' · ');
    const open = expandedKey === 'p:' + p.id;
    const right = p.partNo ? esc(p.partNo) : (p.price != null ? fmtMoney(p.price) : '');
    h += '<div class="task-line' + (open ? ' open' : '') + '" data-xpand="p:' + p.id + '">' +
      '<span class="task-line-name">' + esc(p.name) + '</span>' +
      (right ? '<span class="task-line-due">' + right + '</span>' : '') +
      '<span class="chev">' + (open ? '▾' : '▸') + '</span></div>';
    if (open) {
      h += '<div class="task-detail">' +
        (meta ? '<div class="task-meta">' + meta + '</div>' : '<div class="task-meta">Χωρίς κωδικό/τιμή ακόμη.</div>') +
        (p.notes ? '<div class="task-meta">📝 ' + esc(p.notes) + '</div>' : '') +
        '<div class="btn-row"><button class="btn small" data-psearch="' + p.id + '">🔎 Εύρεση</button>' +
        '<button class="btn small" data-pedit="' + p.id + '">✏️ Επεξεργασία</button></div></div>';
    }
  });
  h += '<div class="btn-row"><button class="btn small primary" id="vd-padd">＋ Ανταλλακτικό</button>' +
    '<button class="btn small" id="vd-pfromtasks">Γραμμές από το πρόγραμμα service</button></div></div>';

  h += '<div class="card"><h3>🔧 Ροπές και ποσότητες</h3>';
  if (!v.specs.length) h += '<p class="empty">Καμία γραμμή ακόμη.</p>';
  v.specs.forEach((sp) => {
    const open = expandedKey === 's:' + sp.id;
    h += '<div class="task-line' + (open ? ' open' : '') + '" data-xpand="s:' + sp.id + '">' +
      '<span class="task-line-name">' + esc(sp.item) + '</span>' +
      '<span class="task-line-due">' + (sp.value ? '<b>' + esc(sp.value) + '</b>' : '—') + '</span>' +
      '<span class="chev">' + (open ? '▾' : '▸') + '</span></div>';
    if (open) {
      h += '<div class="task-detail">' +
        (sp.value ? '<div class="task-meta"><b>' + esc(sp.value) + '</b></div>' : '<div class="task-meta">— συμπλήρωσε από το manual</div>') +
        (sp.source ? '<div class="task-meta">Πηγή: ' + esc(sp.source) + '</div>' : '') +
        (sp.notes ? '<div class="task-meta">📝 ' + esc(sp.notes) + '</div>' : '') +
        '<div class="btn-row">' +
        (sp.link ? '<a class="btn small primary" href="' + esc(sp.link) + '" target="_blank" rel="noopener">📖 Δες το στο manual</a>' : '') +
        '<button class="btn small" data-sbuy="' + sp.id + '">🛒 Αναζήτηση για αγορά</button>' +
        '<button class="btn small" data-sedit="' + sp.id + '">✏️ Επεξεργασία</button></div></div>';
    }
  });
  h += '<div class="btn-row"><button class="btn small primary" id="vd-sadd">＋ Ροπή / ποσότητα</button>' +
    '<button class="btn small" id="vd-sfromtpl">Κενές γραμμές-πρότυπο</button></div>' +
    '<p class="task-meta">Γράφε μόνο τιμές από το επίσημο manual του οχήματος και σημείωσε την πηγή (π.χ. «Repair Manual RM… σελ. …»).</p></div>';
  return h;
}
function bindPartsSpecs(el, v) {
  const on = (sel, fn) => el.querySelectorAll(sel).forEach((b) => b.addEventListener('click', () => fn(b)));
  document.getElementById('vd-padd').addEventListener('click', () => openPartForm(v, null));
  document.getElementById('vd-sadd').addEventListener('click', () => openSpecForm(v, null));
  document.getElementById('vd-pfromtasks').addEventListener('click', () => {
    let added = 0;
    v.tasks.forEach((t) => {
      if (!v.parts.some((p) => p.name.toLowerCase() === t.name.toLowerCase())) { v.parts.push({ id: uid(), name: t.name, partNo: '', brand: '', price: null, shop: '', notes: '' }); added++; }
    });
    if (added) { saveState(); render(); } else alert('Υπάρχουν ήδη όλες οι γραμμές.');
  });
  document.getElementById('vd-sfromtpl').addEventListener('click', () => {
    let added = 0;
    SPEC_TEMPLATE.forEach((it) => {
      if (!v.specs.some((x) => x.item === it)) { v.specs.push({ id: uid(), item: it, value: '', source: '', notes: '' }); added++; }
    });
    if (added) { saveState(); render(); } else alert('Υπάρχουν ήδη όλες οι γραμμές.');
  });
  on('[data-pedit]', (b) => openPartForm(v, v.parts.find((p) => p.id === b.getAttribute('data-pedit'))));
  on('[data-sedit]', (b) => openSpecForm(v, v.specs.find((x) => x.id === b.getAttribute('data-sedit'))));
  on('[data-sbuy]', (b) => { const sp = v.specs.find((x) => x.id === b.getAttribute('data-sbuy')); if (sp) openPartSearch(v, specBuyPrefill(sp)); });
  on('[data-psearch]', (b) => openPartSearch(v, v.parts.find((p) => p.id === b.getAttribute('data-psearch')).name.toLowerCase()));
  document.getElementById('vd-madd').addEventListener('click', () => openManualForm(v, null));
  const msb = document.getElementById('vd-msearch'); if (msb) msb.addEventListener('click', () => openVehicleManualSearch(v));
  const aib = document.getElementById('vd-askai'); if (aib) aib.addEventListener('click', () => openAskAI(v, ''));
  const offStatus = document.getElementById('vd-offstatus');
  const offDl = document.getElementById('vd-offdl');
  if (offDl) offDl.addEventListener('click', () => downloadManualsOffline(v, offStatus, offDl));
  const offDel = document.getElementById('vd-offdel');
  if (offDel) offDel.addEventListener('click', () => deleteManualsOffline(v, offStatus));
  if (offStatus) checkManualUpdate(v, offStatus);
  renderPersonalManuals(v);
  const pmAdd = document.getElementById('vd-pmadd');
  const pmFile = document.getElementById('vd-pmfile');
  if (pmAdd && pmFile) {
    pmAdd.addEventListener('click', () => pmFile.click());
    pmFile.addEventListener('change', () => { if (pmFile.files && pmFile.files[0]) addPersonalManual(v, pmFile.files[0], offStatus); });
  }
  const pmCloud = document.getElementById('vd-pmcloud');
  if (pmCloud) pmCloud.addEventListener('click', () => addCloudManual(v, offStatus));
  on('[data-medit]', (b) => openManualForm(v, v.manuals.find((x) => x.id === b.getAttribute('data-medit'))));
  on('[data-mlocal]', (b) => openLocalManual(v.manuals.find((x) => x.id === b.getAttribute('data-mlocal'))));
  on('[data-xpand]', (b) => {
    const key = b.getAttribute('data-xpand');
    expandedKey = expandedKey === key ? null : key;
    render();
  });
}

/* Τοπικά manual: το αρχείο μένει στον φάκελο του κινητού, η εφαρμογή κρατά μόνο αναφορά */
function idbManualHandles() {
  return new Promise((res, rej) => {
    const r = indexedDB.open('carServiceManuals', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('handles');
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
}
async function storeManualHandle(id, handle) {
  try { const db = await idbManualHandles(); await new Promise((res, rej) => { const tx = db.transaction('handles', 'readwrite'); tx.objectStore('handles').put(handle, id); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }); } catch (e) { /* χωρίς αποθήκευση αναφοράς */ }
}
async function loadManualHandle(id) {
  try { const db = await idbManualHandles(); return await new Promise((res, rej) => { const rq = db.transaction('handles').objectStore('handles').get(id); rq.onsuccess = () => res(rq.result || null); rq.onerror = () => rej(rq.error); }); } catch (e) { return null; }
}
function openFileObject(file) {
  const url = URL.createObjectURL(file);
  window.open(url, '_blank', 'noopener');
}
async function openLocalManual(m) {
  if (!m) return;
  const handle = await loadManualHandle(m.id);
  if (handle && handle.queryPermission) {
    try {
      let perm = await handle.queryPermission({ mode: 'read' });
      if (perm !== 'granted') perm = await handle.requestPermission({ mode: 'read' });
      if (perm === 'granted') { openFileObject(await handle.getFile()); return; }
    } catch (e) { /* πέφτει στον επιλογέα αρχείου */ }
  }
  if (window.showOpenFilePicker) {
    try {
      const [h] = await window.showOpenFilePicker({ types: [{ description: 'PDF', accept: { 'application/pdf': ['.pdf'] } }], multiple: false });
      await storeManualHandle(m.id, h);
      openFileObject(await h.getFile());
      return;
    } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  const inp = document.createElement('input');
  inp.type = 'file'; inp.accept = 'application/pdf,.pdf';
  inp.addEventListener('change', () => { if (inp.files && inp.files[0]) openFileObject(inp.files[0]); });
  inp.click();
}

function openManualForm(v, m) {
  const isNew = !m; m = m || { name: '', url: '', notes: '', local: false };
  openModal('<h2>' + (isNew ? 'Νέο manual' : 'Manual') + '</h2>' +
    '<label class="field">Όνομα (π.χ. Repair Manual Τόμος 1)<input id="mf-name" value="' + esc(m.name) + '"></label>' +
    '<label class="field"><input type="checkbox" id="mf-local"' + (m.local ? ' checked' : '') + '> Τοπικό αρχείο στο κινητό (το επιλέγεις από τον φάκελό σου, δεν αποθηκεύεται στην εφαρμογή)</label>' +
    '<label class="field">Σύνδεσμος (URL) — μόνο για manual στο internet<input id="mf-url" value="' + esc(m.url) + '" placeholder="https://…"></label>' +
    '<label class="field">Σημειώσεις<textarea id="mf-notes" rows="2">' + esc(m.notes) + '</textarea></label>' +
    '<div class="btn-row"><button class="btn primary" id="mf-save">Αποθήκευση</button>' +
    (isNew ? '' : '<button class="btn" id="mf-del">🗑 Διαγραφή</button>') +
    '<button class="btn" onclick="closeModal()">Άκυρο</button></div>');
  document.getElementById('mf-save').addEventListener('click', () => {
    const name = document.getElementById('mf-name').value.trim();
    const url = document.getElementById('mf-url').value.trim();
    const local = document.getElementById('mf-local').checked;
    if (!name || (!local && !url)) { alert('Δώσε όνομα και σύνδεσμο, ή σημείωσε τοπικό αρχείο.'); return; }
    Object.assign(m, { name, url: local ? '' : url, local, notes: document.getElementById('mf-notes').value.trim() });
    if (isNew) { m.id = uid(); v.manuals.push(m); }
    saveState(); closeModal(); render();
  });
  const del = document.getElementById('mf-del');
  if (del) del.addEventListener('click', () => {
    if (!confirm('Διαγραφή «' + m.name + '»;')) return;
    v.manuals = v.manuals.filter((x) => x.id !== m.id); saveState(); closeModal(); render();
  });
}
function openPartForm(v, p) {
  const isNew = !p; p = p || { name: '', partNo: '', brand: '', price: null, shop: '', notes: '' };
  openModal('<h2>' + (isNew ? 'Νέο ανταλλακτικό' : 'Ανταλλακτικό') + '</h2>' +
    '<label class="field">Όνομα<input id="pf-name" value="' + esc(p.name) + '"></label>' +
    '<div class="field-row"><label class="field">Κωδικός (OEM / εναλλακτικός)<input id="pf-no" value="' + esc(p.partNo) + '"></label>' +
    '<label class="field">Μάρκα<input id="pf-brand" value="' + esc(p.brand) + '"></label></div>' +
    '<div class="field-row"><label class="field">Τελευταία τιμή (€)<input id="pf-price" type="number" step="0.01" inputmode="decimal" value="' + (p.price ?? '') + '"></label>' +
    '<label class="field">Κατάστημα<input id="pf-shop" value="' + esc(p.shop) + '"></label></div>' +
    '<label class="field">Σημειώσεις<textarea id="pf-notes" rows="2">' + esc(p.notes) + '</textarea></label>' +
    '<div class="btn-row"><button class="btn primary" id="pf-save">Αποθήκευση</button>' +
    (isNew ? '' : '<button class="btn" id="pf-del">🗑 Διαγραφή</button>') +
    '<button class="btn" onclick="closeModal()">Άκυρο</button></div>');
  document.getElementById('pf-save').addEventListener('click', () => {
    const name = document.getElementById('pf-name').value.trim();
    if (!name) { alert('Δώσε όνομα.'); return; }
    Object.assign(p, { name, partNo: document.getElementById('pf-no').value.trim(), brand: document.getElementById('pf-brand').value.trim(),
      price: parseNum(document.getElementById('pf-price').value), shop: document.getElementById('pf-shop').value.trim(),
      notes: document.getElementById('pf-notes').value.trim() });
    if (isNew) { p.id = uid(); v.parts.push(p); }
    saveState(); closeModal(); render();
  });
  const del = document.getElementById('pf-del');
  if (del) del.addEventListener('click', () => {
    if (!confirm('Διαγραφή «' + p.name + '»;')) return;
    v.parts = v.parts.filter((x) => x.id !== p.id); saveState(); closeModal(); render();
  });
}
function openSpecForm(v, sp) {
  const isNew = !sp; sp = sp || { item: '', value: '', source: '', notes: '', link: '' };
  openModal('<h2>' + (isNew ? 'Νέα ροπή / ποσότητα' : 'Ροπή / ποσότητα') + '</h2>' +
    '<label class="field">Εξάρτημα / υγρό<input id="sf-item" value="' + esc(sp.item) + '"></label>' +
    '<label class="field">Τιμή (π.χ. 38 Nm ή 4,2 L)<input id="sf-value" value="' + esc(sp.value) + '"></label>' +
    '<label class="field">Πηγή (manual, σελίδα)<input id="sf-source" value="' + esc(sp.source) + '"></label>' +
    '<label class="field">Σημειώσεις (π.χ. νέα ροδέλα, 2 φάσεις)<textarea id="sf-notes" rows="2">' + esc(sp.notes) + '</textarea></label>' +
    '<label class="field">Σύνδεσμος στο manual (π.χ. …/manual.pdf#page=251)<input id="sf-link" value="' + esc(sp.link || '') + '"></label>' +
    '<div class="btn-row"><button class="btn primary" id="sf-save">Αποθήκευση</button>' +
    (isNew ? '' : '<button class="btn" id="sf-del">🗑 Διαγραφή</button>') +
    '<button class="btn" onclick="closeModal()">Άκυρο</button></div>');
  document.getElementById('sf-save').addEventListener('click', () => {
    const item = document.getElementById('sf-item').value.trim();
    if (!item) { alert('Δώσε όνομα.'); return; }
    Object.assign(sp, { item, value: document.getElementById('sf-value').value.trim(),
      source: document.getElementById('sf-source').value.trim(), notes: document.getElementById('sf-notes').value.trim(),
      link: document.getElementById('sf-link').value.trim() });
    if (isNew) { sp.id = uid(); v.specs.push(sp); }
    saveState(); closeModal(); render();
  });
  const del = document.getElementById('sf-del');
  if (del) del.addEventListener('click', () => {
    if (!confirm('Διαγραφή «' + sp.item + '»;')) return;
    v.specs = v.specs.filter((x) => x.id !== sp.id); saveState(); closeModal(); render();
  });
}

/* ---------- Εύρεση ανταλλακτικού ---------- */
// Κωδικός ανταλλακτικού από την τιμή ροπής/ποσότητας (π.χ. «NGK BKR6EKPA»), αλλιώς το όνομα γραμμής.
function specBuyPrefill(sp) {
  const brands = ['NGK', 'Denso', 'Bosch', 'Champion', 'Beru', 'Mann', 'Mahle', 'Febi', 'SKF', 'INA', 'Gates', 'Dayco', 'Valeo', 'Sachs', 'Bilstein', 'KYB', 'Monroe', 'Brembo', 'ATE', 'Textar', 'Ferodo', 'TRW', 'Lemförder', 'Delphi', 'Magneti', 'Marelli', 'Selenia', 'Tutela', 'Paraflu', 'Castrol', 'Mobil', 'Shell', 'Total', 'Elf', 'Motul', 'Liqui'];
  const tokens = String(sp.value || '').split(/[\s,;+]+/).filter(Boolean);
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i].replace(/[()]/g, '');
    if (t.length < 4) continue;
    if (!/^[A-Za-z0-9][A-Za-z0-9-]*$/.test(t)) continue;
    if (!/[A-Za-z]/.test(t) || !/[0-9]/.test(t)) continue;
    if (/^\d+W-\d+$/i.test(t)) continue; // ιξώδες λαδιού, όχι κωδικός
    const prev = i > 0 ? tokens[i - 1].replace(/[()]/g, '') : '';
    const brand = brands.find((b) => b.toLowerCase() === prev.toLowerCase());
    return brand ? brand + ' ' + t : t;
  }
  return String(sp.item || '').replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
}
function partSearchLinks(v, part) {
  const vin = cleanVin(v.vin);
  const make = (decodeVin(vin) || {}).make || '';
  const carDesc = [make, v.model, v.year].filter(Boolean).join(' ');
  const q = (s) => encodeURIComponent(s);
  const links = [];
  links.push({ label: '🛒 Skroutz', url: 'https://www.skroutz.gr/search?keyphrase=' + q(part) });
  links.push({ label: '🛒 Google Shopping', url: 'https://www.google.com/search?tbm=shop&q=' + q(part) });
  if (vin) links.push({ label: '🔎 Google: VIN + ανταλλακτικό', url: 'https://www.google.com/search?q=' + q(vin + ' ' + part) });
  links.push({ label: '🔎 Google: μοντέλο + ανταλλακτικό', url: 'https://www.google.com/search?q=' + q(carDesc + ' ' + part + ' ανταλλακτικό') });
  links.push({ label: '🚗 car.gr ανταλλακτικά', url: 'https://www.car.gr/parts/?q=' + q(part + ' ' + carDesc) });
  links.push({ label: '🚗 Google site:car.gr', url: 'https://www.google.com/search?q=' + q('site:car.gr ' + part + ' ' + carDesc) });
  links.push({ label: '📰 xe.gr', url: 'https://www.xe.gr/search?q=' + q(part + ' ' + carDesc) });
  links.push({ label: '📰 Google site:xe.gr', url: 'https://www.google.com/search?q=' + q('site:xe.gr ' + part + ' ' + carDesc) });
  links.push({ label: '📘 Facebook Marketplace', url: 'https://www.facebook.com/marketplace/search/?query=' + q(part + ' ' + carDesc) });
  if (vin) {
    links.push({ label: '📚 Partsouq (κατάλογος OEM με VIN)', url: 'https://partsouq.com/en/search/all?q=' + q(vin) });
    links.push({ label: '📚 7zap (κατάλογοι ανταλλακτικών)', url: 'https://7zap.com/en/catalog/cars/' });
    if (/BMW|Mini/.test(make)) {
      links.push({ label: '📚 RealOEM (BMW/Mini με VIN)', url: 'https://www.realoem.com/bmw/enUS/select?vin=' + q(vin.slice(-7)) });
    } else {
      links.push({ label: '📚 RealOEM (μόνο BMW/Mini)', url: 'https://www.realoem.com/bmw/enUS/select' });
    }
  }
  return links;
}
function openPartSearch(v, prefillPart) {
  const vin = cleanVin(v.vin);
  const info = vinInfoText(vin);
  openModal('<h2>🔎 Εύρεση ανταλλακτικού</h2>' +
    '<p><b>' + esc(v.name) + '</b>' + (v.model ? ' · ' + esc(v.model) : '') + (v.year ? ' · ' + esc(v.year) : '') + '</p>' +
    (vin
      ? '<p class="task-meta">VIN: <b>' + esc(vin) + '</b> <button class="btn small" id="ps-copy">📋 Αντιγραφή VIN</button>' +
        (info ? '<br>' + esc(info) : '') + '</p>'
      : '<div class="notice">Δεν έχεις καταχωρήσει VIN για αυτό το όχημα. Πρόσθεσέ το από την επεξεργασία οχήματος για ακριβέστερη αναζήτηση.</div>') +
    '<label class="field">Ανταλλακτικό<input id="ps-part" value="' + esc(prefillPart || '') + '" placeholder="π.χ. φίλτρο λαδιού"></label>' +
    '<div id="ps-links"></div>' +
    '<p class="task-meta">Οι σύνδεσμοι ανοίγουν σε νέα καρτέλα και χρειάζονται σύνδεση στο διαδίκτυο. Για καταλόγους OEM (7zap, RealOEM) επικόλλησε το VIN στη σελίδα αναζήτησης.</p>' +
    '<h3>Έκδοση εφαρμογής</h3><p class="task-meta">Έκδοση ' + APP_VERSION + '. Αν δεν βλέπεις αυτή την έκδοση μετά από ενημέρωση, πάτα το κουμπί ενημέρωσης — καθαρίζει μόνο την προσωρινή μνήμη, τα δεδομένα σου μένουν.</p>' +
    '<div class="btn-row"><button class="btn" id="set-update">🔄 Έλεγχος για ενημέρωση</button></div>' +
    '<div class="btn-row"><button class="btn" onclick="closeModal()">Κλείσιμο</button></div>');
  const input = document.getElementById('ps-part');
  function refresh() {
    const part = input.value.trim() || 'ανταλλακτικό';
    document.getElementById('ps-links').innerHTML =
      partSearchLinks(v, part).map((l) =>
        '<p style="margin:8px 0"><a href="' + l.url + '" target="_blank" rel="noopener">' + esc(l.label) + '</a></p>').join('');
  }
  input.addEventListener('input', refresh);
  refresh();
  const cp = document.getElementById('ps-copy');
  if (cp) cp.addEventListener('click', () => copyText(vin, cp));
}

/* ---------- Συνδέσεις UI ---------- */
document.getElementById('btn-add-vehicle').addEventListener('click', () => openVehicleForm(null));
document.getElementById('btn-import-joplin').addEventListener('click', () => document.getElementById('joplin-input').click());
document.getElementById('btn-backup').addEventListener('click', openSettings);
document.getElementById('nav-home').addEventListener('click', goHome);
document.getElementById('nav-add-history').addEventListener('click', () => openHistoryForm(currentVehicleId));
document.getElementById('nav-settings').addEventListener('click', openSettings);
document.getElementById('btn-back').addEventListener('click', goHome);
document.getElementById('app-title').addEventListener('click', goHome);
window.addEventListener('popstate', (e) => { const id = e.state && e.state.vehicleId; if (id && id === currentVehicleId) { history.back(); return; } if (id && vehicleById(id)) openVehicle(id, true); else { currentVehicleId = null; closeModal(); render(); window.scrollTo(0, 0); } });
document.getElementById('fr-add-vehicle').addEventListener('click', () => openVehicleForm(null));
document.getElementById('fr-import').addEventListener('click', () => document.getElementById('joplin-input').click());
document.getElementById('fr-demo').addEventListener('click', loadDemo);
document.getElementById('joplin-input').addEventListener('change', (e) => { handleJoplinFiles(e.target.files); e.target.value = ''; });
document.getElementById('backup-input').addEventListener('change', (e) => {
  if (e.target.files[0]) importBackup(e.target.files[0]);
  e.target.value = '';
});
document.getElementById('merge-input').addEventListener('change', (e) => {
  if (e.target.files[0]) mergeBackup(e.target.files[0]);
  e.target.value = '';
});

/* ---------- Service Worker ---------- */
async function forceUpdate() {
  try {
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) await reg.update();
    }
    if (window.caches) {
      const keys = await caches.keys();
      await Promise.all(keys.map((k) => caches.delete(k)));
    }
  } catch (e) { /* συνεχίζουμε με επαναφόρτωση */ }
  location.reload();
}
window.addEventListener('error', (e) => {
  if (document.getElementById('error-banner')) return;
  const b = document.createElement('div');
  b.id = 'error-banner';
  b.innerHTML = '<b>⚠️ Σφάλμα εφαρμογής:</b> ' + esc(e.message || 'άγνωστο σφάλμα') +
    '<div class="btn-row"><button class="btn primary" id="eb-home">← Αρχική οθόνη</button>' +
    '<button class="btn" id="eb-reload">🔄 Επαναφόρτωση</button></div>';
  document.body.appendChild(b);
  document.getElementById('eb-home').addEventListener('click', () => { b.remove(); goHome(); });
  document.getElementById('eb-reload').addEventListener('click', () => location.reload());
});
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').then((reg) => { reg.update().catch(() => {}); }).catch(() => {});
  });
  let swReloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (swReloaded) return; swReloaded = true; location.reload();
  });
}

render();
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
setTimeout(maybeAutoDownload, 2500);
