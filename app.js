/* P'tits Plats — application de menus bébé (vanilla JS, aucune dépendance) */
(function () {
  'use strict';

  /* =================== Utilitaires =================== */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
  const MONTHS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  const MONTHS_L = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

  const parseDate = s => { if (!s) return null; const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const isoDate = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const addDays = (d, n) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; };
  const today = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
  const mondayOf = d => addDays(d, -((d.getDay() + 6) % 7));
  const isoWeek = d => {
    const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day);
    const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    return Math.ceil(((t - y0) / 86400000 + 1) / 7);
  };
  const fmtShort = d => `${d.getDate()} ${MONTHS[d.getMonth()]}`;
  const fmtLong = d => `${DAYS[(d.getDay() + 6) % 7].toLowerCase()} ${d.getDate()} ${MONTHS_L[d.getMonth()]}`;
  const daysBetween = (a, b) => Math.round((b - a) / 86400000);
  const seasonOf = d => { const m = d.getMonth() + 1; return (m === 12 || m <= 2) ? 'H' : m <= 5 ? 'P' : m <= 8 ? 'E' : 'A'; };
  const listFr = arr => arr.length <= 1 ? (arr[0] || '') : arr.slice(0, -1).join(', ') + ' et ' + arr[arr.length - 1];
  const fracTxt = f => { const i = Math.floor(f), r = Math.round((f - i) * 4) / 4; const m = { 0: '', 0.25: '¼', 0.5: '½', 0.75: '¾' }[r] || ''; return (i ? i : '') + (i && m ? ' ' : '') + (m || (i ? '' : '¼')); };
  const num = n => String(n).replace('.', ',');

  /* =================== État & stockage =================== */
  const LS_KEY = 'ptitsPlats.v1';
  function load() { try { return JSON.parse(localStorage.getItem(LS_KEY)) || {}; } catch (e) { return {}; } }
  const S = Object.assign({ settings: {}, overrides: {}, shop: {}, allergens: {}, likes: {}, ui: {} }, load());
  /* Complète les réglages manquants ou invalides : au démarrage, après un import, ou si une date est effacée */
  const isObj = o => !!o && typeof o === 'object' && !Array.isArray(o);
  const isDate = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
  function normalize() {
    ['settings', 'overrides', 'shop', 'allergens', 'likes', 'ui'].forEach(k => { if (!isObj(S[k])) S[k] = {}; });
    S.settings = Object.assign({ name: '', birth: '', divStart: 4, planStart: '', cookDay: 'dim', stageForce: 'auto', season: 'pref' }, S.settings);
    S.settings.app = Object.assign({ thermomix: true, four: true, casserole: true }, S.settings.app);
    S.settings.adult = Object.assign({ on: true, persons: 2, variety: 4 }, S.settings.adult);
    if (!isDate(S.settings.birth)) S.settings.birth = '';
    if (!isDate(S.settings.planStart)) S.settings.planStart = isoDate(addDays(mondayOf(today()), ((today().getDay() + 6) % 7) >= 4 ? 7 : 0));
  }
  normalize();
  const cache = new Map();
  function save() { cache.clear(); try { localStorage.setItem(LS_KEY, JSON.stringify(S)); } catch (e) { /* stockage indisponible */ } }
  save();

  let viewMonday = mondayOf(today());

  /* =================== Âge & étapes =================== */
  function ageMonths(d) { const b = parseDate(S.settings.birth); return b ? daysBetween(b, d) / 30.4375 : null; }
  function stageAt(d) {
    if (S.settings.stageForce !== 'auto') return +S.settings.stageForce;
    const m = ageMonths(d);
    if (m == null) return 2;
    if (m < Math.min(6, +S.settings.divStart || 4)) return 0;
    if (m < 6) return 1; if (m < 8) return 2; if (m < 12) return 3; return 4;
  }
  function ageTxt(d) {
    const b = parseDate(S.settings.birth); if (!b) return '';
    let months = (d.getFullYear() - b.getFullYear()) * 12 + d.getMonth() - b.getMonth();
    let days = d.getDate() - b.getDate();
    if (days < 0) { months--; days += new Date(d.getFullYear(), d.getMonth(), 0).getDate(); }
    if (months < 0) return 'pas encore né';
    if (months < 1) return `${Math.max(0, days)} jours`;
    if (months >= 24) return `${Math.floor(months / 12)} ans${months % 12 ? ' ' + (months % 12) + ' mois' : ''}`;
    return `${months} mois${days >= 14 ? ' ½' : ''}`;
  }

  /* =================== Recettes : helpers =================== */
  const byId = id => BASES.find(r => r.id === id) || COMPOTES.find(r => r.id === id);
  const sn = k => ING[k].l.split(' (')[0].toLowerCase();
  const isSpice = k => ['épice', 'botte'].includes(ING[k].u);
  const PULSES = ['lentilles_corail', 'lentilles_vertes', 'pois_chiches', 'haricots_blancs'];
  const FEC = ['semoule', 'pates_alphabet', 'coquillettes', 'orzo', 'boulgour', 'riz', 'quinoa', 'polenta'];
  function recAllergens(r) { const s = new Set(); (r.ing || []).forEach(([k]) => (ING[k].a || []).forEach(a => s.add(a))); if (r.id === 'b-pois-chiches' && !excluded().has('sesame')) s.add('sesame*'); return [...s]; }
  function excluded() { const ex = new Set(); Object.entries(S.allergens).forEach(([k, v]) => { if (v && v.status === 'exclu') ex.add(k); }); return ex; }
  const hasExcluded = (r, ex) => recAllergens(r).some(a => ex.has(a));
  /* Textes sans l'aliment exclu (allergie déclarée) */
  function oilTxt(st) {
    const ex = excluded(); let t = st.oil;
    if (ex.has('lait')) t = t.replace(' ou 1 noisette de beurre', '');
    if (ex.has('fruits_coque')) t = t.replace('colza, noix ou olive', 'colza ou olive').replace(/colza \/ noix( en alternance)?/, 'colza');
    return t;
  }
  const milkTxt = st => excluded().has('lait') ? 'Allergie au lait : lait adapté prescrit par votre médecin. Voyez avec lui les quantités et par quoi remplacer les laitages.' : st.milk;
  const NO_DAIRY = '<li><i class="dot dairy"></i>Sans lait : équivalent du laitage conseillé par votre médecin</li>';
  function tipOf(r) {
    const ex = excluded(); const t = r.tip || '';
    if (ex.has('sesame') && /tahini|sésame/i.test(t)) return '';
    if (ex.has('lait') && /un peu de lait/i.test(t)) return '';
    return t;
  }
  function ingLabel(k) {
    const ex = excluded();
    if (k === 'huile' && ex.has('fruits_coque')) return 'Huile de colza';
    if (k === 'lait_infantile' && ex.has('lait')) return 'Lait adapté prescrit par le médecin (vérifier le stock)';
    return ING[k].l;
  }
  const inSeason = (r, s) => r.s.includes('T') || r.s.includes(s);
  const factorFor = (r, stage) => (STAGES[stage].portion || 150) / (r.ref || 150);
  const portionG = stage => STAGES[stage].portion || 150;

  /* Préférence de saison : 'strict' (uniquement de saison), 'pref' (saison + toute l'année), 'off' (tout) */
  /* Disponible pour le choix automatique : ajout récent (since) ou recette « à éviter » (likes) */
  function avail(r, key) {
    if (r.since && key < r.since) return false;
    const l = S.likes[r.id];
    return !(l && l.v === 'no' && key >= l.from);
  }
  const keepAvail = (list, key) => { const a = list.filter(r => avail(r, key)); return a.length >= 4 ? a : list.filter(r => !r.since || key >= r.since); };
  const strictSeason = (r, s) => r.s.includes(s);
  function seasonFilter(list, season, min) {
    const mode = S.settings.season || 'pref';
    if (mode === 'off') return list;
    const pref = list.filter(r => inSeason(r, season));
    if (mode === 'strict') {
      const strict = list.filter(r => strictSeason(r, season));
      if (strict.length >= min) return strict;
    }
    return pref.length >= min ? pref : list;
  }
  function baseCandidates(stage, season, ex, key) {
    const list = keepAvail(BASES.filter(r => stage >= r.st[0] && stage <= r.st[1] && !recAllergens(r).some(a => ex.has(a))), key);
    return seasonFilter(list, season, 4);
  }
  function compoteCandidates(season, key) { return seasonFilter(keepAvail(COMPOTES, key), season, 3); }
  function pickLRU(cands, lastUsed, k, avoid) {
    let best = null, bs = Infinity;
    for (const r of cands) {
      if (avoid.has(r.id)) continue;
      const lu = lastUsed[r.id] == null ? -1000 : lastUsed[r.id];
      const sc = lu * 10000 + (hash(r.id + ':' + k) % 10000);
      if (sc < bs) { bs = sc; best = r; }
    }
    return best || cands[0];
  }

  /* =================== Planificateur =================== */
  function buildWeek(monday, k, prev, lastUsed) {
    const mid = addDays(monday, 3);
    const stage = stageAt(mid), season = seasonOf(mid);
    const wk = { monday, key: isoDate(monday), k, stage, season, code: 'S' + pad(isoWeek(monday)) };
    wk.adult = adultPlan(wk, prev, lastUsed, k);
    if (stage === 0) return wk;
    const ex = excluded();
    const ov = S.overrides[wk.key] || {};
    const launch = !prev || prev.stage === 0;
    wk.launch = launch;
    wk.transition = !!(prev && prev.stage > 0 && prev.stage !== stage);
    const avoid = new Set(prev && prev.bases ? prev.bases : []);
    const cands = baseCandidates(stage, season, ex, wk.key);
    const chosen = [];
    const slots = launch ? 3 : 2;
    for (let i = 0; i < slots; i++) {
      let r = ov['b' + i] && BASES.find(x => x.id === ov['b' + i]);
      if (r && hasExcluded(r, ex)) r = null; // choisie avant que l'allergie soit déclarée
      if (!r) {
        let pool = cands;
        if (stage === 4) { const plats = cands.filter(x => x.cat === 'plat'), autres = cands.filter(x => x.cat !== 'plat'); pool = (i === 0 && plats.length) ? plats : (autres.length ? autres : cands); }
        if (stage === 1 && i !== 1) { const dec = cands.filter(x => x.cat === 'decouverte'); if (dec.length) pool = dec; }
        r = pickLRU(pool, lastUsed, k, new Set([...avoid, ...chosen.map(c => c.id)]));
        if (!r || avoid.has(r.id) || chosen.some(c => c.id === r.id)) r = pickLRU(cands, lastUsed, k, new Set([...avoid, ...chosen.map(c => c.id)]));
        if (!r || chosen.some(c => c.id === r.id)) {
          const all = keepAvail(BASES.filter(x => stage >= x.st[0] && stage <= x.st[1] && !recAllergens(x).some(a => ex.has(a))), wk.key);
          r = pickLRU(all, lastUsed, k, new Set([...avoid, ...chosen.map(c => c.id)]));
        }
      }
      chosen.push(r); lastUsed[r.id] = k;
    }
    wk.bases = [chosen[0].id, chosen[1].id];
    wk.launchBase = launch ? chosen[2].id : null;
    // compote
    let c = ov.c && COMPOTES.find(x => x.id === ov.c);
    if (!c) c = pickLRU(compoteCandidates(season, wk.key), lastUsed, k, new Set(prev && prev.compote ? [prev.compote] : []));
    lastUsed[c.id] = k; wk.compote = c.id;
    wk.prevCompote = launch ? null : prev.compote;
    // plateau protéines
    let t = ov.t && TRAYS.find(x => x.id === ov.t);
    if (!t) {
      const tl = {}; TRAYS.forEach(x => { if (lastUsed['tray:' + x.id] != null) tl[x.id] = lastUsed['tray:' + x.id]; });
      t = pickLRU(keepAvail(TRAYS, wk.key), tl, k, new Set(prev && prev.tray ? [prev.tray] : []));
    }
    lastUsed['tray:' + t.id] = k; wk.tray = t.id;
    // allergène de la semaine
    const touches = Object.keys(ALLERGEN_TOUCHES).filter(a => !ex.has(a));
    wk.touch = touches.length ? touches[k % touches.length] : null;
    wk.prevBases = launch ? null : prev.bases;
    wk.days = allocate(wk, ex);
    return wk;
  }

  /* Dîners des parents */
  const findAdult = id => ADULTS.find(a => a.id === id);
  function adultPlan(wk, prev, lastUsed, k) {
    const A = S.settings.adult; if (!A || !A.on) return null;
    const n = +A.variety === 7 ? 7 : 4;
    const ov = S.overrides[wk.key] || {};
    const pool = keepAvail(ADULTS, wk.key);
    const cands = seasonFilter(pool, wk.season, n + 2);
    const avoid = new Set(prev && prev.adult ? prev.adult.recipes : []);
    const chosen = [];
    for (let i = 0; i < n; i++) {
      let r = ov['a' + i] && findAdult(ov['a' + i]);
      if (!r) {
        const av = new Set([...avoid, ...chosen.map(c => c.id)]);
        r = pickLRU(cands, lastUsed, k, av);
        if (!r || av.has(r.id)) r = pickLRU(pool, lastUsed, k, av);
      }
      chosen.push(r); lastUsed[r.id] = k;
    }
    const ids = chosen.map(r => r.id);
    const nights = n === 7 ? ids.slice() : [ids[0], ids[1], ids[2], ids[0], ids[1], ids[2], ids[3]];
    return { recipes: ids, nights };
  }
  const adultNights = (wk, id) => wk.adult.nights.filter(x => x === id).length;
  function adultFactor(wk, id) { return (+S.settings.adult.persons || 2) * adultNights(wk, id) / 4; }
  function scaleAdult(r, f) {
    return r.ing.map(([k, q]) => {
      const u = ING[k].u;
      if (['épice', 'botte', 'tête', 'pot', 'paquet'].includes(u)) return [k, q];
      if (['pièce', 'rouleau'].includes(u)) return [k, Math.max(1, Math.ceil(q * f))];
      return [k, q * f];
    });
  }

  function roundRobin(groups) {
    const g = groups.map(([id, n]) => [id, n]); const out = [];
    let left = g.reduce((a, x) => a + x[1], 0);
    while (left > 0) { for (const x of g) if (x[1] > 0) { out.push(x[0]); x[1]--; left--; } }
    return out;
  }
  function repair(A, B) {
    for (let i = 0; i < A.length; i++) {
      if (A[i] !== B[i]) continue;
      for (let j = 0; j < A.length; j++) {
        if (j !== i && A[i] !== B[j] && A[j] !== B[i]) { const t = B[i]; B[i] = B[j]; B[j] = t; break; }
      }
    }
  }
  function proteinPattern(ex) {
    let p = ['v1', 'gras', 'oeuf', 'v2', 'maigre', 'v1', 'v2'];
    if (ex.has('poisson')) p = p.map(x => x === 'gras' ? 'v1' : x === 'maigre' ? 'v2' : x);
    if (ex.has('oeuf')) p = p.map(x => x === 'oeuf' ? 'v2' : x);
    return p;
  }
  function fingerFor(wk, ex, i) {
    const l = DOIGTS.filter(d => inSeason(d, wk.season) && !(d.a || []).some(a => ex.has(a)));
    return l[(wk.k * 3 + [1, 4, 6].indexOf(i)) % l.length];
  }
  function allocate(wk, ex) {
    const st = STAGES[wk.stage];
    const groups = wk.launch
      ? [[wk.launchBase, 6], [wk.bases[0], 4], [wk.bases[1], 4]]
      : [[wk.prevBases[0], 3], [wk.bases[0], 4], [wk.prevBases[1], 3], [wk.bases[1], 4]];
    const seq = roundRobin(groups);
    const A = seq.slice(0, 7), B = seq.slice(7, 14);
    repair(A, B);
    const tray = TRAYS.find(t => t.id === wk.tray);
    const prot = proteinPattern(ex).map(p => p === 'oeuf' ? 'oeuf' : tray[p]);
    // Réordonne les jours pour maximiser le nombre de déjeuners différents (purée(s) + protéine)
    const lunchKey = i => (st.perMeal === 2 ? [A[i], B[i]].sort().join('+') : A[i]) + '|' + prot[i];
    const score = () => new Set(A.map((_, i) => lunchKey(i))).size;
    let best = score(), improved = true;
    while (improved && best < 7) {
      improved = false;
      for (let i = 0; i < 7 && !improved; i++) for (let j = i + 1; j < 7 && !improved; j++) {
        [A[i], A[j]] = [A[j], A[i]]; [B[i], B[j]] = [B[j], B[i]];
        const s = score(); if (s > best) { best = s; improved = true; } else { [A[i], A[j]] = [A[j], A[i]]; [B[i], B[j]] = [B[j], B[i]]; }
      }
    }
    let fruits;
    if (wk.launch) { const fr = FRESH_FRUITS[wk.season].map(x => S.settings.season === 'strict' && x === 'banane' ? (wk.season === 'E' ? 'peche' : 'poire') : x); fruits = [{ c: wk.compote }, { fresh: fr[0] }, { c: wk.compote }, { fresh: fr[1] }, { c: wk.compote }, { fresh: fr[2] }, { c: wk.compote }]; }
    else fruits = [wk.prevCompote, wk.compote, wk.prevCompote, wk.compote, wk.prevCompote, wk.compote, wk.compote].map(c => ({ c }));
    return A.map((a, i) => ({
      date: addDays(wk.monday, i),
      lunch: st.perMeal === 2 ? [a, B[i]] : [a],
      dinner: st.perMeal === 2 ? null : B[i],
      prot: prot[i], fruit: fruits[i],
      touch: wk.touch && (i === 0 || i === 3) ? wk.touch : null,
      doigts: wk.stage === 3 && [1, 4, 6].includes(i) ? fingerFor(wk, ex, i) : null
    }));
  }

  function getPlan(monday) {
    const key = isoDate(monday);
    if (cache.has(key)) return cache.get(key);
    const start = mondayOf(parseDate(S.settings.planStart));
    if (monday < start) return { before: true, monday, key, stage: stageAt(addDays(monday, 3)) };
    const lastUsed = {}; let prev = null, k = 0;
    for (let m = start; m <= monday; m = addDays(m, 7), k++) {
      const mk = isoDate(m);
      let wk = cache.get(mk);
      if (!wk || wk._lu == null) { wk = buildWeek(m, k, prev, lastUsed); wk._lu = 1; cache.set(mk, wk); }
      else { // reconstituer l'historique LRU
        (wk.bases || []).concat(wk.launchBase || []).forEach(id => { lastUsed[id] = k; });
        if (wk.compote) lastUsed[wk.compote] = k; if (wk.tray) lastUsed['tray:' + wk.tray] = k;
        if (wk.adult) wk.adult.recipes.forEach(id => { lastUsed[id] = k; });
      }
      prev = wk;
    }
    return cache.get(key);
  }

  /* =================== Sessions de cuisine =================== */
  function scaleIng(r, f) { return r.ing.map(([k, q]) => [k, isSpice(k) ? q : q * f]); }
  function trayCounts(wk) {
    const ex = excluded(); const tray = TRAYS.find(t => t.id === wk.tray); const counts = {};
    proteinPattern(ex).forEach(p => { if (p !== 'oeuf') { const k = tray[p]; counts[k] = (counts[k] || 0) + 1; } });
    return counts;
  }
  function trayIng(wk) {
    const g = STAGES[wk.stage].protein; const c = trayCounts(wk);
    return Object.entries(c).map(([k, n]) => [k, Math.ceil(n * g / ((ING[k].a || []).includes('poisson') ? 0.8 : 0.75) / 5) * 5]);
  }
  const PROC_TIME = { vapeur: 35, vapeur_fec: 40, mijote: 35 };
  function adultSessions(wk) {
    if (!wk || !wk.adult) return [];
    return wk.adult.recipes.map((id, i) => {
      const r = findAdult(id); const f = adultFactor(wk, id);
      const app = S.settings.app[r.app] ? r.app : (S.settings.app.four && r.app !== 'thermomix' ? 'four' : S.settings.app.casserole ? 'casserole' : (['thermomix', 'four'].find(a => S.settings.app[a]) || 'casserole'));
      return { kind: 'adult', slot: 'a' + i, recipe: r, code: `${wk.code}-D${i + 1}`, factor: f, ing: scaleAdult(r, f),
        servings: Math.round(f * 4), nights: adultNights(wk, id), appliance: app, time: r.time };
    });
  }
  function sessionsOf(wk) {
    if (!wk) return [];
    if (!wk.bases) return adultSessions(wk);
    const st = STAGES[wk.stage];
    const prefs = ['thermomix', 'four', 'casserole'].filter(a => S.settings.app[a]);
    const ap = prefs.length ? prefs : ['casserole'];
    const out = [];
    const baseSlots = [[wk.bases[0], 'A', 'b0'], [wk.bases[1], 'B', 'b1']];
    if (wk.launch) baseSlots.push([wk.launchBase, 'C', 'b2']);
    baseSlots.forEach(([id, letter, slot], i) => {
      const r = byId(id); const f = factorFor(r, wk.stage);
      const thisWeek = wk.days.reduce((n, d) => n + d.lunch.filter(x => x === id).length + (d.dinner === id ? 1 : 0), 0);
      out.push({ kind: 'base', slot, recipe: r, code: `${wk.code}-${letter}`, factor: f, ing: scaleIng(r, f),
        portion: portionG(wk.stage), thisWeek, nextWeek: 7 - thisWeek, appliance: ap[i % ap.length],
        time: r.time || PROC_TIME[r.proc] || 40 });
    });
    const c = byId(wk.compote);
    const cThis = wk.days.filter(d => d.fruit.c === wk.compote).length;
    out.push({ kind: 'compote', slot: 'c', recipe: c, code: `${wk.code}-F`, factor: 1, ing: c.ing, portion: 100, thisWeek: cThis, nextWeek: 7 - cThis,
      appliance: S.settings.app.casserole ? 'casserole' : ap[0], time: 25 });
    const tray = TRAYS.find(t => t.id === wk.tray);
    out.push({ kind: 'tray', slot: 't', recipe: tray, code: `${wk.code}-P`, factor: 1, ing: trayIng(wk), portion: st.protein, thisWeek: 6, nextWeek: 0,
      appliance: S.settings.app.four ? 'four' : (S.settings.app.casserole ? 'casserole' : 'thermomix'), time: 30 });
    return out.concat(adultSessions(wk));
  }
  function cookDate(wk) { return addDays(wk.monday, S.settings.cookDay === 'sam' ? -2 : -1); }

  /* =================== Générateur d'étapes =================== */
  function textureStep(stage, method) {
    const tm = method === 'thermomix';
    if (stage <= 2) return tm ? 'Mixez 1 min en montant progressivement de la vitesse 5 à 10 : la purée doit être parfaitement lisse.' : 'Mixez au mixeur plongeant jusqu\'à obtenir une purée bien lisse, sans grumeaux.';
    if (stage === 3) return tm ? 'Mixez 10 à 15 s/vitesse 5 : texture moulinée, avec de petits grumeaux.' : 'Mixez par brèves impulsions (ou passez au moulin à légumes) : texture épaisse avec de petits grumeaux.';
    return tm ? 'Mixez 3 à 4 s/sens inverse/vitesse 4, ou écrasez à la fourchette : gardez de petits morceaux fondants.' : 'Écrasez au presse-purée ou à la fourchette en gardant de petits morceaux fondants.';
  }
  function fecSteps(fk, q, method, stage) {
    const n = sn(fk); const g = Math.round(q / 5) * 5;
    switch (fk) {
      case 'semoule': return [`Versez ${g} g de semoule dans un saladier, couvrez de ${Math.round(g * 1.2 / 10) * 10} ml d'eau de cuisson bouillante, couvrez 5 min puis égrainez à la fourchette.`];
      case 'riz': case 'quinoa':
        if (method === 'thermomix') return [];
        return [`Rincez ${g} g de ${n} et cuisez-le dans 3 fois son volume d'eau non salée, ${fk === 'riz' ? '20' : '15'} min : il doit être très tendre. Égouttez.`];
      case 'polenta':
        if (method === 'thermomix') return [`Pendant que les légumes reposent, remettez ${g * 4} g d'eau dans le bol : 7 min/100 °C/vitesse 1, ajoutez la polenta par l'orifice : 5 min/90 °C/sens inverse/vitesse 2.`];
        return [`Portez ${g * 4} ml d'eau à frémissement, versez ${g} g de polenta en pluie et remuez 5 min jusqu'à épaississement.`];
      case 'boulgour': return [`Cuisez ${g} g de boulgour dans 2 fois son volume d'eau non salée, 12 min à couvert, jusqu'à absorption.`];
      default:
        if (method === 'thermomix') return [`Remettez 1 L d'eau dans le bol : 9 min/100 °C/vitesse 1. Ajoutez ${g} g de ${n} : temps du paquet + 2 min/100 °C/sens inverse/vitesse mijotage. Égouttez.`];
        return [`Cuisez ${g} g de ${n} dans un grand volume d'eau non salée (temps du paquet + 2 min, elles doivent être très tendres). Égouttez.`];
    }
  }
  function combineFec(stage) {
    if (stage <= 2) return 'Ajoutez le féculent dans les légumes et mixez le tout ensemble.';
    if (stage === 3) return 'Ajoutez le féculent et mixez très brièvement (ou écrasez) pour garder de la mâche.';
    return 'Mélangez simplement le féculent aux légumes écrasés.';
  }
  function methodSteps(r, method, stage) {
    const f = factorFor(r, stage);
    if (r.proc === 'custom') return r.steps[method].slice();
    const ing = scaleIng(r, f);
    const q = k => (ing.find(x => x[0] === k) || [0, 0])[1];
    const veg = ing.filter(([k]) => !isSpice(k) && !FEC.includes(k)).map(([k]) => k);
    const spice = r.spice ? `, puis ${r.spice}` : '';
    const liq = Math.round(120 * f / 10) * 10;
    const liqName = r.liquid || 'eau de cuisson';
    const steps = [];
    const big = f > 1.25;
    if (r.proc === 'mijote') {
      const pulses = veg.filter(k => PULSES.includes(k)); const others = veg.filter(k => !PULSES.includes(k) && k !== 'lait_coco' && k !== 'tomate_concassee');
      const water = Math.round((r.water || 600) * f / 10) * 10;
      const coco = veg.includes('lait_coco');
      if (pulses.length) steps.push(`Rincez ${listFr(pulses.map(sn))} à l'eau froide${pulses.some(k => k !== 'lentilles_corail') ? ' (égouttez les conserves)' : ''}.`);
      steps.push(`Épluchez et coupez ${listFr(others.map(sn))} en petits morceaux.`);
      if (method === 'casserole') {
        steps.push(`Mettez tout dans une casserole avec ${water} ml d'eau${veg.includes('tomate_concassee') ? ' et les tomates concassées' : ''}${r.spice ? ' et ' + r.spice : ''}. Portez à ébullition puis laissez mijoter à couvert 20-25 min en remuant de temps en temps : tout doit être fondant.`);
      } else if (method === 'four') {
        steps.unshift('Préchauffez le four à 180 °C.');
        steps.push(`Mettez tout dans une cocotte avec ${water} ml d'eau bouillante${veg.includes('tomate_concassee') ? ', les tomates concassées' : ''}${r.spice ? ' et ' + r.spice : ''}. Couvrez.`);
        steps.push('Enfournez 45-50 min, en remuant à mi-cuisson (ajoutez un peu d\'eau si nécessaire).');
      } else {
        steps.push(`Mettez les légumes dans le bol : 4 s/vitesse 5 pour les hacher grossièrement.`);
        steps.push(`Ajoutez ${pulses.length ? listFr(pulses.map(sn)) + ', ' : ''}${water} g d'eau${veg.includes('tomate_concassee') ? ', les tomates concassées' : ''}${r.spice ? ' et ' + r.spice : ''} : 25 min/100 °C/vitesse 1.`);
        if (big) steps.push('Attention : le bol est presque plein (max 2,2 L) — faites la recette en 2 fois si nécessaire.');
      }
      if (coco) steps.push(`Ajoutez ${Math.round(q('lait_coco') / 10) * 10} ml de lait de coco en fin de cuisson.`);
      steps.push(textureStep(stage, method));
      return steps;
    }
    // vapeur / vapeur_fec
    const hard = (r.hard || []).map(sn), soft = (r.soft || []).map(sn);
    const st = r.softTime || 10;
    const fec = r.proc === 'vapeur_fec' ? r.fec : null;
    const fecQ = fec ? q(fec) : 0;
    const leafy = (r.soft || []).includes('epinards');
    const frozen = (r.hard || []).concat(r.soft || []).filter(k => ING[k].r === 'su' || ING[k].r === 'ep');
    const fresh = k => !frozen.includes(k);
    const cutParts = [];
    const hFresh = (r.hard || []).filter(fresh).map(sn), sFresh = (r.soft || []).filter(fresh).map(sn);
    if (hFresh.length) cutParts.push(`${listFr(hFresh)} en cubes de 2 cm`);
    if (sFresh.length) cutParts.push(`${listFr(sFresh)} en morceaux`);
    const prep = (cutParts.length ? `Lavez et épluchez les légumes, puis coupez ${listFr(cutParts)}.` : '') +
      (frozen.length ? ` ${frozen.map(sn).map(x => x[0].toUpperCase() + x.slice(1)).join(', ')} : s'utilisent tels quels${frozen.some(k => ING[k].r === 'ep') ? ' (rincés et égouttés)' : ', sans décongélation'}.` : '');
    if (method === 'casserole') {
      steps.push(prep.trim());
      if (hard.length && soft.length) steps.push(`Cuisez à la vapeur (cuit-vapeur ou panier au-dessus de 3 cm d'eau, couvert) : ${listFr(hard)} 20-25 min ; ajoutez ${listFr(soft)} pour les ${st} dernières minutes.`);
      else if (hard.length) steps.push('Cuisez à la vapeur 20-25 min, jusqu\'à ce que la pointe d\'un couteau s\'enfonce sans résistance.');
      else steps.push(`Cuisez à la vapeur ${Math.max(st, 12)} min, jusqu'à ce que tout soit très tendre.`);
      steps.push('À défaut de vapeur : cuisson à l\'eau frémissante non salée, juste à hauteur (gardez l\'eau).');
      if (fec) steps.push(...fecSteps(fec, fecQ, method, stage));
      steps.push(`Mixez les légumes en ajoutant ${liqName} petit à petit (≈ ${liq} ml) jusqu'à la consistance voulue${spice}.`);
      steps.push(textureStep(stage, method));
      if (fec) steps.push(combineFec(stage));
    } else if (method === 'four') {
      steps.push('Préchauffez le four à 200 °C (chaleur tournante 180 °C).');
      if (prep.trim()) steps.push(prep.trim());
      steps.push(`Étalez les légumes${hard.length ? ' durs' : ''} sur une plaque avec papier cuisson, arrosez de ${Math.max(3, Math.round(4 * f))} c. à soupe d'eau et couvrez hermétiquement de papier aluminium${big ? ' (2 plaques si besoin)' : ''}.`);
      const softOven = soft.filter(x => x !== sn('epinards'));
      if (hard.length && softOven.length) steps.push(`Enfournez 35-40 min ; ajoutez ${listFr(softOven)} après 15 min.`);
      else if (hard.length) steps.push('Enfournez 35-40 min, jusqu\'à ce que tout soit très tendre.');
      else steps.push('Enfournez 30-35 min, jusqu\'à ce que tout soit très tendre.');
      if (leafy) steps.push(`Pendant ce temps, faites cuire les épinards 5 min à la casserole avec un fond d'eau.`);
      if (fec) steps.push(...fecSteps(fec, fecQ, method, stage));
      steps.push(`Mixez avec ${liqName === 'eau de cuisson' ? 'de l\'eau chaude' : liqName} ajouté(e) petit à petit (≈ ${liq} ml)${spice}.`);
      steps.push(textureStep(stage, method));
      if (fec) steps.push(combineFec(stage));
    } else { // thermomix
      const panierFec = fec === 'riz' || fec === 'quinoa';
      const water = panierFec ? 1000 : 500;
      let place;
      if (panierFec) place = `Placez ${fecQ ? Math.round(fecQ / 5) * 5 + ' g de ' : 'le '}${sn(fec)} rincé dans le panier de cuisson et ${listFr(hard.concat(soft))} (en cubes de 2 cm) dans le Varoma.`;
      else if (hard.length && soft.length) place = `Placez ${listFr(hard)} (cubes de 2 cm) dans le panier de cuisson et ${listFr(soft)} dans le Varoma.`;
      else if (hard.length) place = `Placez ${listFr(hard)} en cubes de 2 cm dans le panier de cuisson et, s'il déborde, le reste dans le Varoma.`;
      else place = `Placez ${listFr(soft)} en morceaux dans le Varoma (et le panier si besoin).`;
      if (prep.trim()) steps.push(prep.trim());
      steps.push(`Versez ${water} g d'eau dans le bol. ${place.replace(/ \((en )?cubes de 2 cm\)/, '').replace(' en cubes de 2 cm', '')}`);
      if (hard.length && soft.length && st <= 8 && !panierFec) steps.push(`Cuisez 25 min/Varoma/vitesse 1, en ne posant le Varoma avec ${listFr(soft)} que pour les ${st + 2} dernières minutes.`);
      else steps.push(`Cuisez ${hard.length || panierFec ? 25 : Math.max(st, 15) + 5} min/Varoma/vitesse 1.`);
      if (big) steps.push('Pour cette quantité, utilisez aussi le plateau du Varoma ; vérifiez la cuisson avec la pointe d\'un couteau et prolongez de 5 min si besoin.');
      steps.push('Retirez le panier et le Varoma, réservez l\'eau de cuisson dans un bol et videz le bol du Thermomix.');
      if (fec && !panierFec) steps.push(...fecSteps(fec, fecQ, method, stage));
      steps.push(`Mettez les légumes ${panierFec ? 'et le ' + sn(fec) + ' ' : ''}dans le bol avec ≈ ${liq} g d'${liqName === 'eau de cuisson' ? 'eau de cuisson' : liqName}${spice}.`);
      steps.push(textureStep(stage, method));
      if (fec && !panierFec) steps.push(combineFec(stage));
    }
    return steps;
  }
  function compoteSteps(c, method, stage) {
    const fruits = c.ing.filter(([k]) => !isSpice(k)).map(([k]) => sn(k));
    const sp = c.spice ? ` et ${c.spice}` : '';
    const s = [];
    s.push(`Lavez, épluchez, épépinez et coupez ${listFr(fruits)} en morceaux.`);
    if (method === 'casserole') s.push(`Mettez-les dans une casserole avec 5 cl d'eau${sp}. Couvrez et laissez compoter 15-20 min à feu doux.`);
    else if (method === 'four') { s.unshift('Préchauffez le four à 180 °C.'); s.push(`Mettez les fruits dans un plat avec 5 cl d'eau${sp}, couvrez d'aluminium et enfournez 25-30 min.`); }
    else s.push(`Mettez les fruits dans le bol avec 50 g d'eau${sp} : 15 min/100 °C/sens inverse/vitesse 1.`);
    if (c.note) s.push(c.note);
    if (c.spice && c.spice.includes('vanille')) s.push('Retirez la gousse de vanille (grattez les graines dans la compote).');
    s.push(stage <= 2 ? (method === 'thermomix' ? 'Mixez 30 s/vitesse 5 → 8 : compote bien lisse.' : 'Mixez finement.') : stage === 3 ? 'Mixez brièvement ou écrasez à la fourchette.' : 'Écrasez grossièrement à la fourchette : gardez des petits morceaux.');
    s.push('Aucun sucre ajouté : les fruits bien mûrs suffisent.');
    return s;
  }
  function traySteps(wk, method) {
    const counts = trayCounts(wk);
    const keys = Object.keys(counts);
    const fish = keys.filter(k => (ING[k].a || []).includes('poisson')).map(sn);
    const meat = keys.filter(k => !(ING[k].a || []).includes('poisson')).map(sn);
    const st = STAGES[wk.stage]; const s = [];
    if (meat.length) s.push(`Retirez gras, peau et nerfs, coupez ${listFr(meat)} en fines lamelles (le bœuf haché en petits morceaux).`);
    if (method === 'casserole') {
      s.push(`Cuit-vapeur ou panier vapeur : viandes 15-20 min${fish.length ? ` ; ajoutez ${listFr(fish)} (posés sur un papier cuisson) pour les 8-10 dernières minutes` : ''}.`);
    } else if (method === 'four') {
      s.unshift('Préchauffez le four à 180 °C (il peut cuire en même temps qu\'une plaque de légumes à 190 °C).');
      s.push(`Faites une papillote par aliment avec 1 c. à soupe d'eau. Viandes 25 min${fish.length ? `, poissons 12-15 min` : ''}.`);
    } else {
      s.push(`Versez 500 g d'eau dans le bol. Viandes dans le Varoma${fish.length ? `, ${listFr(fish)} sur le plateau Varoma (sur papier cuisson)` : ''} : 25 min/Varoma/vitesse 1.`);
    }
    s.push('Vérifiez la cuisson à cœur : volaille bien blanche, bœuf plus du tout rosé, poisson qui s\'effeuille.');
    if (fish.length) s.push('Passez le doigt sur les filets de poisson pour retirer toutes les arêtes.');
    s.push(wk.stage <= 2 ? 'Mixez chaque aliment séparément, très finement, avec un peu d\'eau de cuisson.' : wk.stage === 3 ? 'Hachez finement chaque aliment séparément.' : 'Émiettez ou coupez en tout petits morceaux.');
    s.push(`Pesez des portions de ${st.proteinTxt}, déposez-les dans des mini-bacs ou un bac à glaçons en notant l'aliment, et congelez. Le reste cuit peut faire le repas des parents !`);
    if (!excluded().has('oeuf')) s.push(`L'œuf se prépare frais le jour J (l'œuf dur se congèle mal) : 10 min dans l'eau bouillante, écalez et écrasez ${st.egg} dans la purée.`);
    return s;
  }

  /* =================== Liste de courses =================== */
  function shopping(wk) {
    const items = new Map();
    const add = (k, q, src) => {
      if (!ING[k]) return;
      const it = items.get(k) || { k, q: 0, src: new Set() };
      it.q = ['épice', 'botte', 'pot', 'sachet', 'bouteille', 'rappel', 'tête', 'paquet'].includes(ING[k].u) ? Math.max(it.q, q, 1) : it.q + q;
      if (src) it.src.add(src);
      items.set(k, it);
    };
    sessionsOf(wk).forEach(s => s.ing.forEach(([k, q]) => add(k, q, s.kind === 'tray' ? 'protéines' : s.kind === 'adult' ? 'dîner : ' + s.recipe.name : s.recipe.name)));
    if (!wk.bases) { const g = {}; items.forEach(it => { const r = ING[it.k].r; (g[r] = g[r] || []).push(it); }); return g; }
    if (!excluded().has('oeuf')) add('oeuf', 1, 'œuf du mercredi');
    if (wk.launch) wk.days.forEach(d => { if (d.fruit.fresh) add(d.fruit.fresh, ING[d.fruit.fresh].p || 120, 'fruit frais écrasé'); });
    if (wk.touch) add(ALLERGEN_TOUCHES[wk.touch].item, 1, 'allergène de la semaine');
    const noMilk = excluded().has('lait');
    if (wk.stage >= 3 && !noMilk) add('yaourt', 7, 'laitages');
    if (wk.stage === 4 && !noMilk) add('fromage_past', 140, '20 g/jour');
    add('huile', 1, 'à ajouter dans chaque purée');
    add('lait_infantile', 1, '');
    const groups = {};
    items.forEach(it => { const r = ING[it.k].r; (groups[r] = groups[r] || []).push(it); });
    return groups;
  }
  const plur = (w, many) => !many ? w : w.replace(/^(\S+?)(s|x)?(?= |$)/, (m, a, z) => z ? m : a + (a.endsWith('eau') ? 'x' : 's'));
  function fmtQty(k, q) {
    const it = ING[k];
    if (it.u === 'épice') return 'au placard';
    if (it.u === 'botte') return '1 botte';
    if (it.u === 'tête') return '1 tête';
    if (it.u === 'paquet') return `${q} paquet${q > 1 ? 's' : ''}`;
    if (it.u === 'rouleau') return `${q} rouleau${q > 1 ? 'x' : ''}`;
    if (k === 'pesto') return `${q} pot`;
    if (k === 'pain') return `${q} pain`;
    if (it.u === 'pièce') return `${q} ${k === 'oeuf' ? 'œuf' + (q > 1 ? 's' : '') : 'pièce' + (q > 1 ? 's' : '')}`;
    if (it.u === 'ml') return `${Math.ceil(q / 10) * 10} ml`;
    if (['pot', 'sachet', 'bouteille'].includes(it.u)) return `1 ${it.u} (si besoin)`;
    if (it.u === 'rappel') return '';
    const g = q < 100 ? Math.ceil(q / 5) * 5 : Math.ceil(q / 10) * 10;
    let s = g >= 1000 ? num((g / 1000).toFixed(2).replace(/0+$/, '').replace(/\.$/, '')) + ' kg' : g + ' g';
    if (it.p) {
      const n = g / it.p; const pn = it.pn;
      if (it.r === 'bp' || (it.p >= 250 && n < 3)) { const fr = Math.max(0.25, Math.ceil(n * 4) / 4); s += ` (≈ ${fracTxt(fr)} ${plur(pn || 'pièce', fr >= 2)})`; }
      else { const c = Math.max(1, Math.ceil(n)); s += ` (≈ ${c}${pn ? ' ' + plur(pn, c > 1) : ''})`; }
    }
    return s;
  }

  /* =================== Rendu : composants =================== */
  const app = $('#app');
  const METHOD_LABEL = { thermomix: 'Thermomix', four: 'Four', casserole: 'Casserole / vapeur' };
  const METHOD_ICON = { thermomix: '⚙️', four: '🔥', casserole: '🍲' };

  function weekNav(wk) {
    const sun = addDays(wk.monday, 6);
    const isCurrent = isoDate(mondayOf(today())) === wk.key;
    return `<div class="weeknav">
      <button class="icon-btn" data-week="-1" aria-label="Semaine précédente">‹</button>
      <div class="weeknav-title"><small>${isCurrent ? 'Cette semaine' : 'Semaine ' + isoWeek(wk.monday)}</small>
        <strong>du ${fmtShort(wk.monday)} au ${fmtShort(sun)}</strong></div>
      <button class="icon-btn" data-week="1" aria-label="Semaine suivante">›</button>
    </div>${isCurrent ? '' : '<button class="link-btn center" data-week="0">↺ Revenir à cette semaine</button>'}`;
  }
  function stageChip(stage) { const s = STAGES[stage]; return `<span class="chip" style="--c:${s.color}">${s.label} · ${s.short}</span>`; }
  function baseName(id) { const r = byId(id); return r ? r.name : '?'; }
  function protLabel(p, stage) { const st = STAGES[stage]; return p === 'oeuf' ? `Œuf dur frais : ${st.egg}` : `${PROT_SHORT[p][0].toUpperCase() + PROT_SHORT[p].slice(1)} · ${st.proteinTxt}`; }
  function codeOf(wk, id) {
    if (!wk) return '';
    const own = sessionsOf(wk).find(s => s.recipe.id === id); if (own) return own.code;
    const prev = getPlan(addDays(wk.monday, -7)); const ps = prev && !prev.before ? sessionsOf(prev).find(s => s.recipe.id === id) : null;
    return ps ? ps.code : '';
  }
  function portionOf(wk, id) {
    if ((wk.bases || []).includes(id) || wk.launchBase === id) return portionG(wk.stage);
    const prev = getPlan(addDays(wk.monday, -7));
    return prev && !prev.before && prev.stage ? portionG(prev.stage) : portionG(wk.stage);
  }
  const cubesTxt = g => g <= 170 ? ` (${Math.round(g / 30)} cubes)` : '';
  const qty = txt => `<span class="qty">${txt}</span>`;
  function fruitLabel(fr, wk) {
    if (fr.fresh) return `${{ banane: 'Banane', poire: 'Poire', peche: 'Pêche', abricot: 'Abricots' }[fr.fresh] || 'Fruit'} très mûr(e) écrasé(e), sans cuisson ${qty(fr.fresh === 'abricot' ? '2-3 abricots ≈ 100 g' : '≈ 100 g' + (fr.fresh === 'banane' ? ' (1 petite banane)' : fr.fresh === 'poire' ? ' (½ poire)' : ' (¾ pêche)'))}`;
    return `${rlink(fr.c, wk.stage, 'Compote ' + byId(fr.c).name.toLowerCase())} ${qty('100 g (3 cubes)')} <span class="code">${codeOf(wk, fr.c)}</span>`;
  }
  function distinctMeals(wk) {
    const L = new Set(), D = new Set();
    wk.days.forEach(d => { L.add(d.lunch.slice().sort().join('+') + '|' + d.prot); if (d.dinner) D.add(d.dinner); });
    return { lunch: L.size, dinner: D.size, total: L.size + D.size };
  }
  function defrostFor(wk, i) {
    let d, w = wk;
    if (i < 6) d = wk.days[i + 1];
    else { w = getPlan(addDays(wk.monday, 7)); if (!w || w.before || !w.days) return ''; d = w.days[0]; }
    const items = [];
    d.lunch.forEach(id => items.push(`${baseName(id)} <span class="code">${codeOf(w, id)}</span>`));
    if (d.prot !== 'oeuf') items.push(`${PROT_SHORT[d.prot]} <span class="code">${w.code}-P</span>`);
    if (d.dinner) items.push(`${baseName(d.dinner)} <span class="code">${codeOf(w, d.dinner)}</span>`);
    if (d.fruit.c) items.push(`compote ${byId(d.fruit.c).name.toLowerCase()}`);
    const ni = i < 6 ? i + 1 : 0;
    if (w.adult && ni >= 3) items.push(`<b>dîner</b> : ${esc(findAdult(w.adult.nights[ni]).name)}`);
    return `<div class="defrost"><span aria-hidden="true">🧊</span><div><b>Ce soir, au frigo pour demain :</b> ${items.join(' · ')}</div></div>`;
  }

  function rlink(id, stage, label) { return `<button class="rlink" data-recipe="${id}" data-stage="${stage}">${esc(label || baseName(id))}</button>`; }
  function restartBanner(wk) {
    if (wk.launch || !wk.prevBases) return '';
    const prev = getPlan(addDays(wk.monday, -7));
    if (!(prev && prev.launch) && wk.k !== 1) return '';
    return `<div class="callout warn"><b>Vous n'avez pas cuisiné la semaine du ${fmtShort(prev.monday)} ?</b> Les menus de cette semaine utilisent les 3 dernières portions des recettes de la semaine précédente (${listFr(wk.prevBases.map(id => esc(baseName(id))))}), qui ne sont donc ni dans la session cuisine ni dans la liste de courses.
      <div class="actions"><button class="btn small" data-setstart="${wk.key}">🚀 Démarrer mon plan cette semaine</button></div></div>`;
  }
  function frozenStock(wk) {
    if (wk.launch || !wk.prevBases) return '';
    const prev = getPlan(addDays(wk.monday, -7));
    const items = wk.prevBases.map(id => ({ id, code: codeOf(prev, id) }));
    if (wk.prevCompote) items.push({ id: wk.prevCompote, code: prev.code + '-F' });
    return `<section class="card stock"><h3>🧊 Déjà au congélateur (cuisiné la semaine dernière)</h3>
      <p class="small muted">Ces préparations figurent aussi dans les menus de la semaine (3 portions chacune). Rien à racheter ni à recuisiner.</p>
      <ul class="stock-list">${items.map(x => `<li>${rlink(x.id, prev.stage)} <span class="code">${x.code}</span></li>`).join('')}</ul></section>`;
  }

  function weekRecipes(wk) {
    const sess = sessionsOf(wk);
    return `<section class="card wrec"><h3>Recettes cuisinées pour cette semaine</h3>
      <p class="small muted">Changez une recette : menus, session cuisine et liste de courses se mettent à jour.</p>
      <ul>${sess.map(x => `<li><span class="type type-${x.kind}">${x.kind === 'tray' ? 'Protéines' : x.kind === 'compote' ? 'Compote' : x.kind === 'adult' ? 'Dîner' : 'Purée'}</span>
        ${x.kind === 'tray' ? esc(trayDesc(wk)) : x.kind === 'adult' ? alink(x.recipe.id) : rlink(x.recipe.id, wk.stage)} <span class="code">${x.code}</span>
        <button class="btn small ghost" data-swap="${x.slot}">🔄 Changer</button></li>`).join('')}</ul></section>`;
  }

  function alink(id) { const r = findAdult(id); return `<button class="rlink" data-adult="${id}">${esc(r.name)}</button>`; }
  function adultStorage(i) { return i <= 2 ? '🧊 frigo' : '❄️ congélateur'; }
  function adultDayBlock(wk, i) {
    const id = wk.adult.nights[i]; const idx = wk.adult.recipes.indexOf(id);
    const pers = +S.settings.adult.persons || 2;
    return `<div class="meal adult"><span class="mlabel">Dîner parents</span><ul>
      <li><i class="dot adultdot"></i>${alink(id)} <span class="qty">${pers} portion${pers > 1 ? 's' : ''} généreuse${pers > 1 ? 's' : ''}</span> <span class="code">${wk.code}-D${idx + 1}</span></li>
      <li class="sub">${i <= 2 ? 'Au frigo depuis dimanche : réchauffer' : 'Sorti du congélateur la veille : réchauffer à cœur'}</li></ul></div>`;
  }
  function adultWeekList(wk) {
    if (!wk.adult) return '';
    return `<section class="card"><h3>🍽️ Dîners des parents</h3><ul class="stock-list">${wk.adult.nights.map((id, i) => `<li><b>${DAYS[i]}</b> · ${alink(id)} <span class="muted small">${adultStorage(i)}</span></li>`).join('')}</ul>
      <div class="actions"><a class="btn small" href="#cuisine">Voir la session</a><a class="btn small ghost" href="#courses">Courses</a></div></section>`;
  }
  function adultCard(wk, s, idx) {
    const r = s.recipe; const pers = +S.settings.adult.persons || 2;
    const days = wk.adult.nights.map((x, i) => x === r.id ? i : -1).filter(i => i >= 0);
    const ingList = s.ing.map(([k, q]) => `<li><span>${esc(ING[k].l)}</span><b>${esc(fmtQty(k, q))}</b></li>`).join('');
    return `<article class="session card adultcard" id="sess-${idx}">
      <header><div><span class="type type-adult">Dîner parents${r.veg ? ' · végétarien' : ''}</span><h3>${esc(r.name)}</h3>
        <div class="meta"><span class="code big">${s.code}</span><span>${s.servings} portions généreuses</span><span>⏱ ${r.time} min</span><span>${METHOD_ICON[s.appliance]} ${METHOD_LABEL[s.appliance]}</span></div></div>
        <button class="btn small ghost" data-swap="${s.slot}">🔄 Changer</button></header>
      <details class="portions" open><summary>Répartition</summary>
        <table class="ptable"><thead><tr><th>Soir</th><th>Quantité</th><th>Conservation</th></tr></thead><tbody>
        ${days.map(i => `<tr><td>${DAYS[i]} ${wk.days ? wk.days[i].date.getDate() : addDays(wk.monday, i).getDate()}</td><td><b>${pers} portion${pers > 1 ? 's' : ''}</b></td><td>${i <= 2 ? '🧊 frigo (3 jours max)' : '❄️ congélateur'}</td></tr>`).join('')}
        </tbody></table>
        <p class="small muted">Répartissez en boîtes de ${pers} portion${pers > 1 ? 's' : ''} (1 boîte = 1 soir). Ce qui est mangé à partir du jeudi va au congélateur dès que c'est tiède.</p></details>
      <details class="ing" open><summary>Ingrédients (${s.servings} portions)</summary><ul class="ing-list">${ingList}</ul></details>
      <ol class="steps">${r.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
      ${S.settings.app.thermomix && r.tm ? `<p class="tip">⚙️ ${esc(r.tm)}</p>` : ''}
      ${r.tip ? `<p class="tip">💡 ${esc(r.tip)}</p>` : ''}
      <p class="freeze">🏷️ Étiquette : <b>${s.code}</b> · ${esc(r.name)} · ${fmtShort(cookDate(wk))}</p>
    </article>`;
  }
  function adultModal(id) {
    const r = findAdult(id); const pers = +S.settings.adult.persons || 2; const f = pers * 2 / 4;
    return `<h2 id="modalTitle">${esc(r.name)}</h2>
      <div class="meta"><span>${Math.round(f * 4)} portions généreuses (2 soirs pour ${pers})</span><span>⏱ ${r.time} min</span><span>${r.s.split('').map(x => SEASON_NAMES[x]).join(', ')}</span></div>
      ${likeBar(id)}
      <h3>Ingrédients</h3><ul class="ing-list">${scaleAdult(r, f).map(([k, q]) => `<li><span>${esc(ING[k].l)}</span><b>${esc(fmtQty(k, q))}</b></li>`).join('')}</ul>
      <ol class="steps">${r.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
      ${r.tm ? `<p class="tip">⚙️ ${esc(r.tm)}</p>` : ''}${r.tip ? `<p class="tip">💡 ${esc(r.tip)}</p>` : ''}
      <p class="freeze">Se garde 3 jours au frigo, 3 mois au congélateur.</p>`;
  }

  /* =================== Âge : repères du mois & prochaine étape =================== */
  function birthdayMonth(n) { const b = parseDate(S.settings.birth); const last = new Date(b.getFullYear(), b.getMonth() + n + 1, 0).getDate(); return new Date(b.getFullYear(), b.getMonth() + n, Math.min(b.getDate(), last)); }
  function fullMonths(d) { let n = 0; while (n < 60 && birthdayMonth(n + 1) <= d) n++; return n; }
  /* Premier lundi dont les menus passent à une nouvelle étape */
  function nextStage(from) {
    if (S.settings.stageForce !== 'auto' || !S.settings.birth) return null;
    const cur = stageAt(addDays(from, 3));
    for (let i = 1; i < 110; i++) { const m = addDays(from, 7 * i); const s = stageAt(addDays(m, 3)); if (s !== cur) return { monday: m, stage: s }; }
    return null;
  }
  function ageCard() {
    if (S.settings.stageForce !== 'auto') return `<div class="callout warn"><b>Étape bloquée sur ${STAGES[+S.settings.stageForce].label}.</b> Les menus ne suivent plus l'âge de bébé. Remettez « Automatique » dans <a href="#reglages">Réglages</a>.</div>`;
    const b = parseDate(S.settings.birth); if (!b || b > today()) return '';
    const m = fullMonths(today()); if (m < 4 || m >= 24) return '';
    const k = Object.keys(MOIS).map(Number).filter(x => x <= m).pop();
    const nx = nextStage(mondayOf(today()));
    return `<details class="card agecard"><summary><span>🌱 <b>${esc(S.settings.name || 'Bébé')} a ${m} mois</b></span><small>${m + 1} mois le ${fmtShort(birthdayMonth(m + 1))}</small></summary>
      <ul class="checks">${MOIS[k].map(x => `<li>${esc(x)}</li>`).join('')}</ul>
      ${nx ? `<p class="small next">📅 Menus <b>${STAGES[nx.stage].label}</b> à partir du <b>${fmtLong(nx.monday)}</b> : portions de ${STAGES[nx.stage].portion} g, texture « ${STAGES[nx.stage].textureTxt.toLowerCase()} ». Le changement est automatique.</p>` : ''}
      <p class="small muted">Chaque bébé avance à son rythme : ce sont des repères, à adapter avec votre pédiatre.</p></details>`;
  }

  /* =================== Goûts de bébé =================== */
  function likeBar(id) {
    const v = (S.likes[id] || {}).v;
    return `<div class="likes" role="group" aria-label="Votre avis"><button class="lbtn${v === 'yes' ? ' on' : ''}" data-like="${id}:yes" aria-pressed="${v === 'yes'}">❤️ On aime</button><button class="lbtn${v === 'no' ? ' on' : ''}" data-like="${id}:no" aria-pressed="${v === 'no'}">🚫 Ne plus proposer</button></div>
      ${v === 'no' ? `<p class="small muted">Écartée des choix automatiques à partir du ${fmtLong(parseDate(S.likes[id].from))}. Les semaines déjà prévues ne bougent pas.</p>` : ''}`;
  }
  const likeMark = id => (S.likes[id] || {}).v === 'yes' ? '❤️ ' : (S.likes[id] || {}).v === 'no' ? '🚫 ' : '';

  /* =================== Détails d'une recette =================== */
  function highlights(r) {
    const ks = r.ing.map(([k]) => k), has = (...a) => a.some(k => ks.includes(k)), o = [];
    if (ks.some(k => PULSES.includes(k))) o.push('🫘 Légumes secs : fibres et protéines végétales');
    if (has('carotte', 'butternut', 'potimarron', 'potiron', 'patate_douce', 'epinards')) o.push('🧡 Riche en bêta-carotène (vitamine A)');
    if (has('brocoli', 'chou_fleur', 'kiwi', 'orange', 'clementine', 'fraise', 'poivron')) o.push('🍊 Apporte de la vitamine C');
    if (has('pruneaux', 'poire', 'petits_pois', 'framboise')) o.push('🌿 Bonne source de fibres');
    if (!ks.some(k => (ING[k].a || []).includes('gluten')) && ks.some(k => FEC.includes(k))) o.push('🌾 Féculent sans gluten');
    return o;
  }
  function serveTips(r, stage) {
    const st = STAGES[stage];
    return `<h3>Au moment de servir (${st.label})</h3><ul class="checks small">
      <li><b>${st.portion} g</b> par repas, ${esc(st.textureTxt.toLowerCase())}.</li>
      <li>Ajoutez ${esc(oilTxt(st))}, hors du feu.</li>
      <li>Trop épais ? Un peu d'eau ou du lait habituel de bébé. Trop liquide ? Une cuillère de ${excluded().has('gluten') ? '' : 'semoule fine ou de '}pomme de terre écrasée.</li>
      ${stage >= 3 ? '<li>Gardez quelques morceaux très fondants à part, à prendre avec les doigts.</li>' : ''}</ul>`;
  }

  /* =================== Page : Menus =================== */
  function pageSemaine() {
    const wk = getPlan(viewMonday);
    let h = weekNav(wk);
    if (!S.settings.birth && S.settings.stageForce === 'auto') h += `<div class="callout info"><b>Bienvenue !</b> Renseignez la date de naissance de bébé dans <a href="#reglages">Réglages</a> pour adapter automatiquement les menus à son âge. En attendant, les menus sont calculés pour 6-8 mois.</div>`;
    if (wk.before) {
      h += `<div class="empty"><p>Cette semaine est avant le début de votre plan (${fmtShort(parseDate(S.settings.planStart))}).</p><button class="btn" data-setstart="${wk.key}">Démarrer le plan cette semaine</button></div>`;
      return h;
    }
    if (wk.stage === 0) return h + stage0View(wk) + adultWeekList(wk);
    const st = STAGES[wk.stage]; const dm = distinctMeals(wk);
    h += `<section class="week-head">
      <div class="wh-row">${stageChip(wk.stage)}<span class="chip ghost">${S.settings.season === 'off' ? SEASON_NAMES[wk.season] : '🌿 ' + SEASON_NAMES[wk.season] + (S.settings.season === 'strict' ? ' · 100 % saison' : ' · de saison')}</span></div>
      <div class="stats">
        <div class="stat"><b>${dm.total}</b><span>repas différents</span></div>
        <div class="stat"><b>${sessionsOf(wk).length}</b><span>sessions de cuisine</span></div>
        <div class="stat"><b>${7 * (st.perMeal === 2 ? 1 : 2)}</b><span>repas maison</span></div>
      </div>
      <p class="milk"><span aria-hidden="true">🍼</span> ${esc(milkTxt(st))}</p>
    </section>`;
    const isCur = wk.key === isoDate(mondayOf(today()));
    if (isCur) h += `${ageCard()}<div class="jump"><button class="btn small" data-today>↓ Voir aujourd'hui</button></div>`;
    h += restartBanner(wk);
    if (wk.launch) h += `<div class="callout start"><b>Semaine de lancement 🚀</b> Pas encore de stock au congélateur : vous cuisinez <b>3 purées</b> cette fois (au lieu de 2). Ensuite, chaque préparation se répartit sur 2 semaines : 4 portions cette semaine, 3 la suivante. Une portion « joker » reste en réserve.</div>`;
    if (wk.transition) h += `<div class="callout info"><b>Nouvelle étape : ${st.label}.</b> Les portions cuisinées la semaine passée sont au format précédent : complétez avec un peu de purée ou de féculent si bébé a encore faim. Texture conseillée : ${st.textureTxt.toLowerCase()}.</div>`;
    h += weekRecipes(wk);
    h += '<div class="days">';
    wk.days.forEach((d, i) => {
      const isToday = isoDate(d.date) === isoDate(today());
      const lunch = d.lunch.map(id => `<li><i class="dot base"></i>${rlink(id, wk.stage)} ${qty(portionOf(wk, id) + ' g' + cubesTxt(portionOf(wk, id)))} <span class="code">${codeOf(wk, id)}</span></li>`).join('');
      const touch = d.touch ? `<li class="touch"><i class="dot allergen"></i>${esc(ALLERGEN_TOUCHES[d.touch].txt)}</li>` : '';
      const exA = excluded(), noMilk = exA.has('lait');
      const dairyMid = wk.stage === 4 ? noMilk ? NO_DAIRY : '<li><i class="dot dairy"></i>Fromage pasteurisé <span class="qty">20 g</span> ou 1 laitage nature</li>' : '';
      const snackDairy = wk.stage >= 3 ? noMilk ? NO_DAIRY : '<li><i class="dot dairy"></i>Yaourt nature, fromage blanc ou petit-suisse <span class="qty">1 petit pot (≈ 100 g)</span>' + (wk.stage === 4 && !exA.has('gluten') ? ' + pain <span class="qty">1 tranche (≈ 20 g)</span>' : '') + '</li>' : '';
      const snack = `<li><i class="dot fruit"></i>${fruitLabel(d.fruit, wk)}</li>${snackDairy}${touch}`;
      h += `<article class="day${isToday ? ' today' : ''}"${isToday ? ' id="today"' : ''}>
        <header><span class="dname">${DAYS[i]}</span><span class="ddate">${fmtShort(d.date)}${isToday ? ' · aujourd\'hui' : ''}</span></header>
        <div class="meal"><span class="mlabel">Midi</span><ul>
          ${lunch}${st.perMeal === 2 ? `<li class="sub">soit ${st.portion * 2} g au total, mélangées ou côte à côte</li>` : ''}
          <li><i class="dot prot"></i>${d.prot === 'oeuf' ? 'Œuf dur frais ' + qty(esc(st.egg)) : esc(PROT_SHORT[d.prot][0].toUpperCase() + PROT_SHORT[d.prot].slice(1)) + ' ' + qty(esc(st.proteinTxt))} <span class="code">${d.prot === 'oeuf' ? '' : wk.code + '-P'}</span></li>
          <li class="sub">+ ${esc(oilTxt(st))}</li>${d.doigts ? `<li class="finger">✋ <b>En option :</b> ${esc(d.doigts.n)}<small>${esc(d.doigts.how)} Doit s'écraser entre deux doigts.</small></li>` : ''}${dairyMid}
          ${st.perMeal === 2 ? snack : ''}
        </ul></div>
        ${st.perMeal === 2 ? '' : `<div class="meal"><span class="mlabel">Goûter</span><ul>${snack}</ul></div>`}
        ${d.dinner ? `<div class="meal"><span class="mlabel">Soir</span><ul>
          <li><i class="dot base"></i>${rlink(d.dinner, wk.stage)} ${qty(portionOf(wk, d.dinner) + ' g' + cubesTxt(portionOf(wk, d.dinner)))} <span class="code">${codeOf(wk, d.dinner)}</span>${wk.stage === 2 ? ' <span class="muted">(selon l\'appétit)</span>' : ''}</li>
          <li class="sub">+ ${esc(oilTxt(st))} · sans viande ni poisson</li>
          ${wk.stage === 4 ? noMilk ? NO_DAIRY : '<li><i class="dot dairy"></i>Laitage nature <span class="qty">1 pot</span></li>' : ''}
        </ul></div>` : ''}
        ${wk.adult ? adultDayBlock(wk, i) : ''}
        ${defrostFor(wk, i)}
      </article>`;
    });
    h += '</div>';
    h += `<div class="actions"><a class="btn" href="#cuisine">👩‍🍳 Voir la session cuisine</a><a class="btn ghost" href="#courses">🛒 Liste de courses</a><button class="btn ghost" data-print>🖨️ Imprimer</button></div>`;
    return h;
  }
  function stage0View(wk) {
    const b = parseDate(S.settings.birth);
    let when = '';
    if (b) { const start = new Date(b.getFullYear(), b.getMonth() + Math.floor(+S.settings.divStart || 4), b.getDate() + ((+S.settings.divStart || 4) % 1 ? 15 : 0)); when = `<p>Début prévu de la diversification : <b>${fmtLong(start)}</b> (réglable dans Réglages, à décider avec votre pédiatre : entre 4 et 6 mois révolus).</p>`; }
    return `<section class="stage0">${stageChip(0)}
      <h2>Pour l'instant, que du lait 🍼</h2>
      <p>${esc(STAGES[0].milk)}</p>${when}
      <ul class="checks">
        <li>Allaitement : à la demande. Lait infantile : respectez la dose de la boîte (1 mesurette pour 30 ml d'eau).</li>
        <li>Pas d'eau sucrée, de tisane, de jus, ni de céréales dans le biberon.</li>
        <li>Profitez-en pour vous équiper : bacs à glaçons en silicone, petits pots en verre, mixeur, balance.</li>
        <li>Préparez-vous : lisez l'onglet <a href="#conseils">Conseils</a> et la liste des <a href="#allergenes">allergènes</a> à introduire dès le début.</li>
      </ul></section>`;
  }

  /* =================== Page : Cuisine =================== */
  function pageCuisine() {
    const wk = getPlan(viewMonday);
    let h = weekNav(wk);
    if (wk.before || ((wk.stage === 0 || !wk.bases) && !wk.adult)) return h + `<div class="empty"><p>Pas de session cuisine cette semaine.</p></div>`;
    const sess = sessionsOf(wk);
    const byApp = {}; sess.forEach(s => { byApp[s.appliance] = (byApp[s.appliance] || 0) + s.time; });
    const times = sess.map(x => x.time); const total = Math.max(Math.max(...times), Math.round(times.reduce((x, y) => x + y, 0) / 2.5)) + 15;
    h += restartBanner(wk);
    h += `<section class="cook-head">
      <h2>Session du ${fmtLong(cookDate(wk))}</h2>
      <p>${sess.filter(x => x.kind !== 'adult').length ? sess.filter(x => x.kind !== 'adult').length + ' préparations bébé de 7 portions' : ''}${wk.adult && wk.bases ? ' + ' : ''}${wk.adult ? wk.adult.recipes.length + ' plats pour les dîners des parents' : ''} · environ <b>${Math.floor(total / 60)} h ${pad(total % 60)}</b> en cuisinant en parallèle.</p>
      <ol class="plan">
        <li>Sortez bacs à glaçons, pots et étiquettes. Épluchez et coupez tous les légumes d'abord.</li>
        ${sess.map(s => `<li>${METHOD_ICON[s.appliance]} <b>${METHOD_LABEL[s.appliance]}</b> : ${s.kind === 'tray' ? 'plateau protéines' : esc(s.recipe.name)}${s.kind === 'adult' ? ' <span class="muted">(dîner parents)</span>' : ''}</li>`).join('')}
        ${wk.adult ? '<li>Assaisonnez les plats des parents <b>après</b> avoir prélevé ce qui peut servir à bébé (légumes, viande nature).</li>' : ''}
        <li>Laissez tiédir, portionnez, étiquetez (codes ci-dessous) et congelez dans les 2 heures.</li>
      </ol>
      <p class="muted small">Les appareils proposés suivent vos réglages ; changez-les librement dans chaque fiche.</p>
    </section>`;
    sess.forEach((s, idx) => { if (s.kind === 'adult' && (idx === 0 || sess[idx - 1].kind !== 'adult')) h += `<h2 class="sec-title">🍽️ Dîners des parents</h2>`; h += s.kind === 'adult' ? adultCard(wk, s, idx) : sessionCard(wk, s, idx); });
    h += frozenStock(wk);
    return h;
  }
  /* Répartition détaillée des 7 portions d'une session */
  const DSHORT = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
  function usesOf(w, id, kind) {
    const out = [];
    if (!w || w.before || !w.days) return out;
    w.days.forEach((d, i) => {
      const lbl = `${DSHORT[i]} ${d.date.getDate()}`;
      if (kind === 'compote') { if (d.fruit.c === id) out.push({ when: lbl, meal: STAGES[w.stage].perMeal === 2 ? 'dessert' : 'goûter', d: d.date }); return; }
      d.lunch.forEach(x => { if (x === id) out.push({ when: lbl, meal: 'midi', d: d.date }); });
      if (d.dinner === id) out.push({ when: lbl, meal: 'soir', d: d.date });
    });
    return out;
  }
  function perPortionIng(s) {
    return s.ing.filter(([k]) => !isSpice(k))
      .map(([k, q]) => { const v = q / 7; const u = ING[k].u === 'ml' ? 'ml' : 'g'; return `${v < 10 ? Math.round(v * 2) / 2 : Math.round(v)} ${u} ${sn(k)}`.replace('.', ','); });
  }
  function portionTable(wk, s) {
    const st = STAGES[wk.stage];
    if (s.kind === 'tray') {
      const rows = [];
      wk.days.forEach((d, i) => {
        if (d.prot === 'oeuf') rows.push([`${DSHORT[i]} ${d.date.getDate()}`, 'Œuf (frais, le jour même)', st.egg, '—']);
        else {
          const raw = Math.round(st.protein / ((ING[d.prot].a || []).includes('poisson') ? 0.8 : 0.75));
          rows.push([`${DSHORT[i]} ${d.date.getDate()}`, PROT_SHORT[d.prot][0].toUpperCase() + PROT_SHORT[d.prot].slice(1), `${st.protein} g`, `≈ ${raw} g`]);
        }
      });
      return `<details class="portions" open><summary>Répartition des 7 portions</summary>
        <table class="ptable"><thead><tr><th>#</th><th>Midi</th><th>Aliment</th><th>Portion</th><th>Cru</th></tr></thead><tbody>
        ${rows.map((r, i) => `<tr><td>${i + 1}</td><td>${r[0]}</td><td>${esc(r[1])}</td><td><b>${esc(r[2])}</b></td><td class="muted">${r[3]}</td></tr>`).join('')}
        </tbody></table>
        <p class="small muted">Repère : 10 g = 2 c. à café rases de viande ou poisson mixé · 20 g = 4 c. à café. Notez le nom de l'aliment sur chaque mini-portion.</p></details>`;
    }
    const id = s.recipe.id;
    const kind = s.kind === 'compote' ? 'compote' : 'base';
    const now = usesOf(wk, id, kind).map(u => ({ ...u, wk: 'cette sem.' }));
    const nextW = getPlan(addDays(wk.monday, 7));
    const later = usesOf(nextW, id, kind).map(u => ({ ...u, wk: 'sem. suiv.' }));
    const dest = now.concat(later);
    while (dest.length < 7) dest.push({ when: 'Réserve', meal: 'joker', wk: 'dépannage' });
    const pg = s.portion;
    const cubes = pg <= 170 ? `${Math.round(pg / 30)} cubes de 30 g` : 'petite boîte';
    const total = Math.round(pg * 7 / 10) * 10;
    const per = perPortionIng(s);
    return `<details class="portions" open><summary>Répartition des 7 portions</summary>
      <p class="small"><b>Chaque portion : ${pg} g</b> de préparation finie (${cubes}), soit environ ${esc(listFr(per))} (poids à l'achat).<br>
      <span class="muted">Astuce : pesez la préparation terminée (≈ ${total} g) et divisez par 7 ; s'il y en a un peu plus, répartissez le surplus équitablement.</span></p>
      <table class="ptable"><thead><tr><th>#</th><th>Pour</th><th>Semaine</th><th>Quantité</th></tr></thead><tbody>
      ${dest.slice(0, 7).map((u, i) => `<tr class="${u.wk === 'cette sem.' ? '' : 'later'}"><td>${i + 1}</td><td>${u.when} · ${u.meal}</td><td>${u.wk}</td><td><b>${pg} g</b></td></tr>`).join('')}
      </tbody></table>
      ${st.perMeal === 2 && kind === 'base' ? `<p class="small muted">À 4-6 mois, chaque repas associe 2 purées différentes de ${pg} g (≈ ${pg * 2} g au total).</p>` : ''}
      </details>`;
  }

  function sessionCard(wk, s, idx) {
    const st = STAGES[wk.stage];
    const title = s.kind === 'tray' ? 'Plateau protéines de la semaine' : s.recipe.name;
    const typeLbl = { base: s.recipe.cat === 'plat' ? 'Plat' : s.recipe.cat === 'decouverte' ? 'Purée découverte' : 'Purée légumes & féculents', compote: 'Compote', tray: 'Protéines' }[s.kind];
    const ingList = s.ing.map(([k, q]) => `<li><span>${esc(ING[k].l)}</span><b>${esc(fmtQty(k, q))}</b></li>`).join('');
    const dispatch = s.kind === 'tray'
      ? `6 mini-portions de ${st.proteinTxt} pour les midis de cette semaine${excluded().has('oeuf') ? '' : ' (+ l\'œuf frais le mercredi)'}.`
      : `<b>${s.thisWeek}</b> portion${s.thisWeek > 1 ? 's' : ''} cette semaine · ${wk.launch && s.slot === 'b2' ? '+ <b>1</b> portion joker en réserve' : `<b>${s.nextWeek}</b> la semaine prochaine`}.`;
    const size = s.kind === 'tray' ? '' : `7 portions de ${s.portion} g${s.portion <= 170 ? ` (≈ ${Math.round(s.portion / 30)} cubes de 30 g)` : ' (petites boîtes)'}`;
    const methods = ['thermomix', 'four', 'casserole'];
    const steps = m => s.kind === 'tray' ? traySteps(wk, m) : s.kind === 'compote' ? compoteSteps(s.recipe, m, wk.stage) : methodSteps(s.recipe, m, wk.stage);
    const allerg = s.kind === 'tray' ? [] : recAllergens(s.recipe);
    return `<article class="session card" id="sess-${idx}">
      <header>
        <div><span class="type type-${s.kind}">${typeLbl}</span><h3>${esc(title)}</h3>
        <div class="meta"><span class="code big">${s.code}</span>${size ? `<span>${size}</span>` : ''}<span>⏱ ${s.time} min</span></div></div>
        <button class="btn small ghost" data-swap="${s.slot}" title="Choisir une autre recette">🔄 Changer</button>
      </header>
      ${s.kind === 'tray' ? `<p class="tray-sum">${trayDesc(wk)}</p>` : ''}
      <p class="dispatch">📦 ${dispatch}</p>
      ${allerg.length ? `<p class="allergens">Contient : ${allerg.map(a => allergenBadge(a)).join(' ')}</p>` : ''}
      <details class="ing" open><summary>Ingrédients (pour les 7 portions)</summary><ul class="ing-list">${ingList}</ul></details>
      ${portionTable(wk, s)}
      <div class="method-tabs" role="tablist">${methods.map(m => `<button role="tab" class="mtab${m === s.appliance ? ' on' : ''}" data-mtab="${idx}:${m}">${METHOD_ICON[m]} ${METHOD_LABEL[m]}</button>`).join('')}</div>
      ${methods.map(m => `<ol class="steps" data-mpanel="${idx}:${m}" ${m === s.appliance ? '' : 'hidden'}>${steps(m).map(x => `<li>${esc(x)}</li>`).join('')}</ol>`).join('')}
      ${tipOf(s.recipe) ? `<p class="tip">💡 ${esc(tipOf(s.recipe))}</p>` : ''}
      <p class="freeze">🧊 Étiquette : <b>${s.code}</b> · ${esc(title)} · ${fmtShort(cookDate(wk))}</p>
    </article>`;
  }
  function trayDesc(wk) {
    const c = trayCounts(wk);
    return Object.entries(c).map(([k, n]) => `${n} × ${PROT_SHORT[k]}`).join(' · ') + (excluded().has('oeuf') ? '' : ' · 1 × œuf frais');
  }
  function allergenBadge(a) {
    const opt = a.endsWith('*'); const k = opt ? a.slice(0, -1) : a; const al = ALLERGENS.find(x => x.k === k);
    return `<span class="badge">${al ? al.e + ' ' + al.l.split(' (')[0] : k}${opt ? ' (option)' : ''}</span>`;
  }

  /* =================== Page : Courses =================== */
  function pageCourses() {
    const wk = getPlan(viewMonday);
    let h = weekNav(wk);
    if (wk.before || ((wk.stage === 0 || !wk.bases) && !wk.adult)) return h + `<div class="empty"><p>Pas de courses cette semaine.</p></div>`;
    const groups = shopping(wk);
    const checked = S.shop[wk.key] || {};
    const order = ['fl', 'su', 'bp', 'cr', 'ep', 'ba'];
    let total = 0, done = 0;
    h += restartBanner(wk);
    if (!wk.launch && wk.prevBases) h += `<p class="small muted">ℹ️ Les menus utilisent aussi des portions déjà congelées la semaine dernière (${listFr(wk.prevBases.concat(wk.prevCompote ? [wk.prevCompote] : []).map(id => esc(byId(id).name)))}) : leurs ingrédients ne sont pas dans cette liste.</p>`;
    h += `<section class="shop-head"><h2>Courses pour la session du ${fmtLong(cookDate(wk))}</h2>
      <p class="muted">Quantités pour les ${sessionsOf(wk).length} préparations de la semaine, poids à l'achat (avant épluchage).</p>
      <div class="actions"><button class="btn small" data-copy>📋 Copier</button>${navigator.share ? '<button class="btn small ghost" data-share>📤 Partager</button>' : ''}<button class="btn small ghost" data-print>🖨️ Imprimer</button><button class="btn small ghost" data-uncheck>↺ Tout décocher</button></div></section>`;
    order.forEach(r => {
      const list = groups[r]; if (!list) return;
      list.sort((a, b) => ING[a.k].l.localeCompare(ING[b.k].l, 'fr'));
      h += `<section class="shop-group"><h3>${RAYONS[r].icon} ${RAYONS[r].label}</h3><ul>`;
      list.forEach(it => {
        total++; const q = fmtQty(it.k, it.q); const on = checked[it.k] === q; if (on) done++;
        h += `<li class="${on ? 'done' : ''}"><label><input type="checkbox" data-shop="${it.k}" data-q="${esc(q)}" ${on ? 'checked' : ''}>
          <span class="si-name">${esc(ingLabel(it.k))}${it.src.size ? `<small>${esc([...it.src].join(' · '))}</small>` : ''}</span>
          <span class="si-q">${esc(q)}</span></label></li>`;
      });
      h += '</ul></section>';
    });
    h = h.replace('<section class="shop-head">', `<div class="progress" aria-label="Progression"><span style="width:${total ? Math.round(done / total * 100) : 0}%"></span></div><section class="shop-head">`);
    return h;
  }
  function shoppingText(wk) {
    const groups = shopping(wk); const order = ['fl', 'su', 'bp', 'cr', 'ep', 'ba'];
    let t = `🛒 Courses bébé – semaine du ${fmtShort(wk.monday)}\n`;
    order.forEach(r => { if (!groups[r]) return; t += `\n${RAYONS[r].label.toUpperCase()}\n`; groups[r].forEach(it => { const q = fmtQty(it.k, it.q); t += `☐ ${ingLabel(it.k)}${q ? ' — ' + q : ''}\n`; }); });
    return t;
  }

  /* =================== Page : Recettes =================== */
  function pageRecettes() {
    const f = S.ui.rf || { cat: 'all', stage: String(currentStage() || 2), season: 'all', q: '' };
    S.ui.rf = f;
    const cats = [['all', 'Toutes'], ['decouverte', 'Découverte 4-6 m'], ['base', 'Purées 6-24 m'], ['plat', 'Plats 12-24 m'], ['compote', 'Compotes'], ['tray', 'Protéines'], ['adulte', 'Dîners parents'], ['aime', '❤️ On aime'], ['nouveau', '✨ Nouveautés']];
    let h = `<section class="filters">
      <div class="chips">${cats.map(([k, l]) => `<button class="fchip${f.cat === k ? ' on' : ''}" data-rcat="${k}">${l}</button>`).join('')}</div>
      <div class="frow">
        <label>Quantités pour <select data-rstage>${[1, 2, 3, 4].map(s => `<option value="${s}" ${+f.stage === s ? 'selected' : ''}>${STAGES[s].label}</option>`).join('')}</select></label>
        <label>Saison <select data-rseason><option value="all">Toutes</option>${['H', 'P', 'E', 'A'].map(s => `<option value="${s}" ${f.season === s ? 'selected' : ''}>${SEASON_NAMES[s]}</option>`).join('')}</select></label>
        <input type="search" placeholder="Rechercher (ex. courge)" value="${esc(f.q)}" data-rq>
      </div></section>`;
    const q = f.q.trim().toLowerCase();
    const match = r => (!q || (r.name + ' ' + r.ing.map(([k]) => ING[k].l).join(' ')).toLowerCase().includes(q)) && (f.season === 'all' || inSeason(r, f.season));
    let list = [];
    const special = { aime: r => (S.likes[r.id] || {}).v === 'yes', nouveau: r => !!r.since }[f.cat];
    if (special) list = BASES.filter(r => special(r) && match(r)).map(r => ({ r, t: 'base' })).concat(COMPOTES.filter(r => special(r) && match(r)).map(r => ({ r, t: 'compote' })));
    if (f.cat === 'all' || ['decouverte', 'base', 'plat'].includes(f.cat)) list = list.concat(BASES.filter(r => (f.cat === 'all' || r.cat === f.cat) && match(r)).map(r => ({ r, t: 'base' })));
    if (f.cat === 'all' || f.cat === 'compote') list = list.concat(COMPOTES.filter(match).map(r => ({ r, t: 'compote' })));
    h += `<p class="muted small">${list.length} recette${list.length > 1 ? 's' : ''} · chaque recette fait 7 portions.</p><div class="rgrid">`;
    if (special) h = h.replace(/<p class="muted small">\d+ recettes?[^<]*<\/p>/, '');
    list.forEach(({ r, t }) => {
      const cat = t === 'compote' ? 'Compote' : r.cat === 'decouverte' ? 'Découverte' : r.cat === 'plat' ? 'Plat 12-24 m' : 'Purée';
      const ages = t === 'compote' ? 'dès 4 mois' : `${STAGES[r.st[0]].label.split('–')[0]}–${STAGES[r.st[1]].label.split('–')[1]}`;
      h += `<button class="rcard" data-recipe="${r.id}"><span class="type type-${t === 'compote' ? 'compote' : 'base'}">${cat}</span>
        <b>${likeMark(r.id)}${esc(r.name)}</b><small>${r.since ? '<span class="new">Nouveau</span> ' : ''}${ages} · ${r.s.split('').map(s => SEASON_NAMES[s]).join(', ')}</small></button>`;
    });
    const ad = special ? ADULTS.filter(special) : ADULTS;
    if (special && !list.length && !ad.length) h += '<p class="muted">Aucune recette pour l\'instant. Ouvrez une recette et touchez « On aime ».</p>';
    if (f.cat === 'all' || f.cat === 'adulte' || special) {
      ad.filter(r => (!q || (r.name + ' ' + r.ing.map(([k]) => ING[k].l).join(' ')).toLowerCase().includes(q)) && (f.season === 'all' || inSeason(r, f.season)))
        .forEach(r => { h += `<button class="rcard" data-adult="${r.id}"><span class="type type-adult">Dîner parents${r.veg ? ' · végé' : ''}</span><b>${likeMark(r.id)}${esc(r.name)}</b><small>${r.since ? '<span class="new">Nouveau</span> ' : ''}⏱ ${r.time} min · ${r.s.split('').map(x => SEASON_NAMES[x]).join(', ')}</small></button>`; });
    }
    if (f.cat === 'all' || f.cat === 'tray') {
      TRAYS.forEach(t => { h += `<button class="rcard" data-tray="${t.id}"><span class="type type-tray">Protéines</span><b>Plateau ${t.id.slice(1)} : ${PROT_SHORT[t.gras]}, ${PROT_SHORT[t.maigre]}, ${PROT_SHORT[t.v1]}, ${PROT_SHORT[t.v2]}</b><small>6 portions + 1 œuf</small></button>`; });
    }
    h += '</div>';
    return h;
  }
  function currentStage() { const w = getPlan(mondayOf(today())); return w ? w.stage : 2; }
  function recipeModal(id, stage) {
    const r = byId(id); const isC = !!COMPOTES.find(c => c.id === id);
    stage = Math.max(isC ? 1 : r.st[0], Math.min(isC ? 4 : r.st[1], stage));
    const f = isC ? 1 : factorFor(r, stage);
    const ing = isC ? r.ing : scaleIng(r, f);
    const methods = ['thermomix', 'four', 'casserole'];
    const steps = m => isC ? compoteSteps(r, m, stage) : methodSteps(r, m, stage);
    const def = ['thermomix', 'four', 'casserole'].find(a => S.settings.app[a]) || 'casserole';
    const al = recAllergens(r);
    const stOpts = isC ? [1, 2, 3, 4] : [1, 2, 3, 4].filter(s => s >= r.st[0] && s <= r.st[1]);
    return `<h2 id="modalTitle">${esc(r.name)}</h2>
      <div class="meta"><span>7 portions de ${isC ? 100 : portionG(stage)} g</span><span>${r.s.split('').map(s => SEASON_NAMES[s]).join(', ')}</span></div>
      ${stOpts.length > 1 ? `<label class="inline">Âge : <select data-mstage="${id}">${stOpts.map(s => `<option value="${s}" ${s === stage ? 'selected' : ''}>${STAGES[s].label}</option>`).join('')}</select></label>` : ''}
      ${al.length ? `<p class="allergens">Contient : ${al.map(allergenBadge).join(' ')}</p>` : ''}
      ${highlights(r).length ? `<ul class="hl">${highlights(r).map(x => `<li>${x}</li>`).join('')}</ul>` : ''}
      ${likeBar(id)}
      <h3>Ingrédients</h3><ul class="ing-list">${ing.map(([k, q]) => `<li><span>${esc(ING[k].l)}</span><b>${esc(fmtQty(k, q))}</b></li>`).join('')}</ul>
      <div class="method-tabs">${methods.map(m => `<button class="mtab${m === def ? ' on' : ''}" data-mtab="m:${m}">${METHOD_ICON[m]} ${METHOD_LABEL[m]}</button>`).join('')}</div>
      ${methods.map(m => `<ol class="steps" data-mpanel="m:${m}" ${m === def ? '' : 'hidden'}>${steps(m).map(x => `<li>${esc(x)}</li>`).join('')}</ol>`).join('')}
      ${isC ? '' : serveTips(r, stage)}
      ${tipOf(r) ? `<p class="tip">💡 ${esc(tipOf(r))}</p>` : ''}
      <p class="freeze">🧊 Congélation : répartir en 7 portions, consommer dans les 2 semaines (jusqu'à 2-3 mois possible). Huile à ajouter au moment de servir.</p>`;
  }

  /* =================== Page : Allergènes =================== */
  function pageAllergenes() {
    const majors = ['lait', 'oeuf', 'arachide', 'fruits_coque', 'gluten', 'poisson', 'sesame', 'soja'];
    const intro = majors.filter(k => S.allergens[k] && S.allergens[k].status === 'ok').length;
    let h = `<section class="al-head"><h2>Allergènes</h2>
      <p>Les recommandations actuelles invitent à <b>introduire tous les allergènes dès le début de la diversification (4-6 mois)</b>, sans attendre, puis à les garder régulièrement au menu. L'appli ajoute chaque semaine une « touche allergène » au goûter (lundi et jeudi).</p>
      <div class="progress"><span style="width:${Math.round(intro / majors.length * 100)}%"></span></div>
      <p class="muted small">${intro}/${majors.length} allergènes majeurs introduits</p>
      <div class="callout warn">En cas de gêne respiratoire, gonflement du visage, malaise ou vomissements répétés après un repas : <b>appelez le 15 ou le 112</b>. Si une allergie est confirmée, choisissez « Allergie : exclure » : l'aliment disparaît des repas de bébé et de leurs courses. Les dîners des parents ne sont pas filtrés.</div>
    </section><div class="al-list">`;
    ALLERGENS.forEach(a => {
      const v = S.allergens[a.k] || {};
      h += `<article class="al card st-${v.status || 'none'}">
        <div class="al-top"><span class="al-e">${a.e}</span><b>${esc(a.l)}</b>${majors.includes(a.k) ? '<span class="chip tiny">majeur</span>' : ''}</div>
        <p class="small">${esc(a.how)}</p>
        <div class="al-ctrl">
          <select data-alstatus="${a.k}">
            <option value="" ${!v.status ? 'selected' : ''}>Pas encore introduit</option>
            <option value="ok" ${v.status === 'ok' ? 'selected' : ''}>✅ Introduit, bien toléré</option>
            <option value="watch" ${v.status === 'watch' ? 'selected' : ''}>⚠️ Réaction légère : en parler au médecin</option>
            <option value="exclu" ${v.status === 'exclu' ? 'selected' : ''}>⛔ Allergie : exclure des menus</option>
          </select>
          <input type="date" data-aldate="${a.k}" value="${esc(v.date || '')}" aria-label="Date d'introduction">
        </div></article>`;
    });
    return h + '</div>';
  }

  /* =================== Page : Conseils =================== */
  function pageConseils() {
    return `<section class="conseils"><h2>Conseils pratiques</h2>
      <p class="muted">D'après les repères de Santé publique France (2021), de l'Anses et de mpedia (Association française de pédiatrie ambulatoire). Ils ne remplacent pas l'avis de votre pédiatre.</p>
      ${CONSEILS.map((c, i) => `<details class="card conseil" ${i === 0 ? 'open' : ''}><summary><span>${c.icon}</span> ${esc(c.title)}</summary><div class="cbody">${c.html}</div></details>`).join('')}
    </section>`;
  }

  /* =================== Page : Réglages =================== */
  function pageReglages() {
    const s = S.settings;
    const b = parseDate(s.birth);
    return `<section class="settings card"><h2>Bébé</h2>
      <label>Prénom <input type="text" data-set="name" value="${esc(s.name)}" placeholder="ex. Léa"></label>
      <label>Date de naissance <input type="date" data-set="birth" value="${esc(s.birth)}"></label>
      ${b ? `<p class="muted small">Âge aujourd'hui : ${ageTxt(today())} · étape : ${STAGES[stageAt(today())].label}</p>` : ''}
      <label>Début de la diversification
        <select data-set="divStart">${[4, 4.5, 5, 5.5, 6].map(m => `<option value="${m}" ${+s.divStart === m ? 'selected' : ''}>à ${num(m)} mois</option>`).join('')}</select></label>
      <p class="muted small">À décider avec votre pédiatre : jamais avant 4 mois révolus, idéalement pas après 6 mois.</p>
      <label>Étape alimentaire
        <select data-set="stageForce"><option value="auto" ${s.stageForce === 'auto' ? 'selected' : ''}>Automatique (selon l'âge)</option>${[1, 2, 3, 4].map(k => `<option value="${k}" ${s.stageForce === String(k) ? 'selected' : ''}>Forcer : ${STAGES[k].label}</option>`).join('')}</select></label>
    </section>
    <section class="settings card"><h2>Organisation</h2>
      <label>Début du plan (semaine de lancement) <input type="date" data-set="planStart" value="${esc(s.planStart)}"></label>
      <label>Fruits & légumes de saison
        <select data-set="season">
          <option value="strict" ${s.season === 'strict' ? 'selected' : ''}>🌿 Uniquement de saison (le plus local possible)</option>
          <option value="pref" ${(s.season || 'pref') === 'pref' ? 'selected' : ''}>Saison + basiques toute l'année (carotte, surgelés…)</option>
          <option value="off" ${s.season === 'off' ? 'selected' : ''}>Peu importe : toutes les recettes</option>
        </select></label>
      <p class="muted small">« Uniquement de saison » écarte aussi les fruits exotiques (mangue, banane en compote) ; si trop peu de recettes conviennent pour une étape, les basiques de toute l'année complètent.</p>
      <label>Jour de la session cuisine
        <select data-set="cookDay"><option value="dim" ${s.cookDay === 'dim' ? 'selected' : ''}>Dimanche (veille de la semaine)</option><option value="sam" ${s.cookDay === 'sam' ? 'selected' : ''}>Samedi</option></select></label>
      <fieldset><legend>Mes appareils</legend>
        ${['thermomix', 'four', 'casserole'].map(a => `<label class="check"><input type="checkbox" data-app="${a}" ${s.app[a] ? 'checked' : ''}> ${METHOD_ICON[a]} ${METHOD_LABEL[a]}</label>`).join('')}
      </fieldset>
      <p class="muted small">Les sessions sont réparties entre vos appareils pour cuisiner en parallèle.</p>
    </section>
    <section class="settings card"><h2>Dîners des parents</h2>
      <label class="check"><input type="checkbox" data-adult-set="on" ${s.adult.on ? 'checked' : ''}> Préparer aussi nos dîners pendant la session du dimanche</label>
      <label>Nombre de personnes <select data-adult-set="persons">${[1, 2, 3, 4].map(n => `<option value="${n}" ${+s.adult.persons === n ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label>Variété
        <select data-adult-set="variety">
          <option value="4" ${+s.adult.variety !== 7 ? 'selected' : ''}>4 plats, chacun pour 2 soirs (session plus courte)</option>
          <option value="7" ${+s.adult.variety === 7 ? 'selected' : ''}>7 plats différents, un par soir</option>
        </select></label>
      <p class="muted small">Portions généreuses. Lundi-mercredi : frigo ; jeudi-dimanche : congélateur (l'appli rappelle quoi sortir la veille).</p>
    </section>
    <section class="settings card"><h2>Sauvegarde</h2>
      <p class="small">Vos données restent sur cet appareil (navigateur). Exportez-les pour les transférer sur un autre téléphone.</p>
      <div class="actions"><button class="btn small" data-export>⬇️ Exporter</button><label class="btn small ghost">⬆️ Importer<input type="file" accept="application/json" data-import hidden></label>
      <button class="btn small danger" data-reset>Réinitialiser</button></div>
    </section>`;
  }

  /* =================== Swap (changer une recette) =================== */
  function swapModal(slot) {
    const wk = getPlan(viewMonday); const ex = excluded();
    let list, current;
    if (slot === 'c') { list = COMPOTES.slice().sort((a, b) => inSeason(b, wk.season) - inSeason(a, wk.season)); current = wk.compote; }
    else if (slot[0] === 'a') { list = ADULTS.slice().sort((a, b) => inSeason(b, wk.season) - inSeason(a, wk.season) || a.name.localeCompare(b.name, 'fr')); current = wk.adult.recipes[+slot.slice(1)]; }
    else if (slot === 't') { list = TRAYS.map(t => ({ id: t.id, name: `${PROT_SHORT[t.gras]}, ${PROT_SHORT[t.maigre]}, ${PROT_SHORT[t.v1]}, ${PROT_SHORT[t.v2]}`, s: 'T' })); current = wk.tray; }
    else {
      list = BASES.filter(r => wk.stage >= r.st[0] && wk.stage <= r.st[1] && !recAllergens(r).some(a => ex.has(a)))
        .sort((a, b) => inSeason(b, wk.season) - inSeason(a, wk.season) || a.name.localeCompare(b.name, 'fr'));
      current = slot === 'b2' ? wk.launchBase : wk.bases[+slot.slice(1)];
    }
    return `<h2 id="modalTitle">Choisir une autre recette</h2>
      <p class="muted small">Pour la semaine du ${fmtLong(wk.monday)}. Les recettes de saison sont en premier. Les menus de cette semaine et de la suivante, la session cuisine et la liste de courses seront recalculés.</p>
      <input type="search" class="swap-q" placeholder="Filtrer (ex. brocoli, riz)" aria-label="Filtrer les recettes" data-swapq>
      <div class="swap-list">${list.map(r => `<button class="swap-item${r.id === current ? ' on' : ''}" data-pick="${slot}:${r.id}" data-txt="${esc((r.name + ' ' + (r.ing || []).map(([k]) => ING[k].l).join(' ')).toLowerCase())}"><span><b>${likeMark(r.id)}${esc(r.name)}</b>${r.ing ? `<em>${esc(r.ing.filter(([k]) => !isSpice(k)).slice(0, 4).map(([k]) => sn(k)).join(', '))}${r.time ? ' · ' + r.time + ' min' : ''}</em>` : ''}</span>${inSeason(r, wk.season) ? '<small>de saison</small>' : ''}</button>`).join('')}</div>
      <button class="link-btn" data-pick="${slot}:">↺ Revenir au choix automatique</button>`;
  }

  /* =================== Routeur & évènements =================== */
  const PAGES = { semaine: pageSemaine, cuisine: pageCuisine, courses: pageCourses, recettes: pageRecettes, allergenes: pageAllergenes, conseils: pageConseils, reglages: pageReglages };
  function route() { const h = (location.hash || '#semaine').slice(1); return PAGES[h] ? h : 'semaine'; }
  function render() {
    const r = route();
    app.innerHTML = PAGES[r]();
    $$('#tabs a').forEach(a => a.classList.toggle('on', a.dataset.tab === r));
    const chip = $('#babyChip');
    const st = currentStage();
    chip.innerHTML = S.settings.birth ? `${esc(S.settings.name || 'Bébé')} · ${ageTxt(today())}` : `<a href="#reglages">Ajouter bébé</a>`;
    chip.style.setProperty('--c', (STAGES[st] || STAGES[2]).color);
  }
  function openModal(html) { $('#modalBody').innerHTML = html; $('#modal').hidden = false; document.body.classList.add('noscroll'); }
  function closeModal() { $('#modal').hidden = true; document.body.classList.remove('noscroll'); }
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2200); }

  window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
  document.addEventListener('click', e => {
    const t = e.target.closest('button, [data-close], a');
    if (!t) return;
    const d = t.dataset;
    if (d.close != null) return closeModal();
    if (d.week != null) { viewMonday = d.week === '0' ? mondayOf(today()) : addDays(viewMonday, 7 * +d.week); return render(); }
    if (d.setstart) { S.settings.planStart = d.setstart; save(); return render(); }
    if (d.mtab) {
      const [g, m] = d.mtab.split(':'); const root = t.closest('.session, .modal-card') || document;
      $$(`[data-mtab^="${g}:"]`, root).forEach(b => b.classList.toggle('on', b === t));
      $$(`[data-mpanel^="${g}:"]`, root).forEach(p => { p.hidden = p.dataset.mpanel !== `${g}:${m}`; });
      return;
    }
    if (d.today != null) { const el = $('#today'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    if (d.like) {
      const [id, v] = d.like.split(':');
      if ((S.likes[id] || {}).v === v) delete S.likes[id];
      else S.likes[id] = { v, from: isoDate(addDays(mondayOf(today()), 14)) }; // laisse intacte la semaine en cours et la suivante
      save(); const box = t.closest('.likes'); const note = box.nextElementSibling; if (note && note.matches('p.muted')) note.remove();
      box.outerHTML = likeBar(id); const top = $('.modal-card').scrollTop; render(); $('.modal-card').scrollTop = top; toast('Avis enregistré'); return;
    }
    if (d.swap) return openModal(swapModal(d.swap));
    if (d.pick != null) {
      const [slot, id] = d.pick.split(':'); const key = isoDate(viewMonday);
      const ov = S.overrides[key] = S.overrides[key] || {};
      if (id) ov[slot] = id; else delete ov[slot];
      save(); closeModal(); render(); toast(id ? 'Recette remplacée : menus et courses mis à jour ✔' : 'Choix automatique rétabli'); return;
    }
    if (d.adult) { openModal(adultModal(d.adult)); return; }
    if (d.recipe) { openModal(recipeModal(d.recipe, +d.stage || +(S.ui.rf && S.ui.rf.stage) || 2)); return; }
    if (d.tray) { const t2 = TRAYS.find(x => x.id === d.tray); const st = STAGES[+(S.ui.rf && S.ui.rf.stage) || 2];
      openModal(`<h2 id="modalTitle">Plateau protéines ${t2.id.slice(1)}</h2><p>Une session = 6 mini-portions de ${st.proteinTxt} cuites ensemble + 1 œuf frais :</p>
      <ul><li>1 × ${PROT_SHORT[t2.gras]} (poisson gras)</li><li>1 × ${PROT_SHORT[t2.maigre]} (poisson maigre)</li><li>2 × ${PROT_SHORT[t2.v1]}</li><li>2 × ${PROT_SHORT[t2.v2]}</li><li>1 × œuf dur (frais, le jour même)</li></ul>
      <p class="tip">💡 Respecte le repère : poisson 2 fois par semaine (1 gras + 1 maigre), une seule portion de protéines animales par jour, le midi.</p>`); return; }
    if (d.rcat) { S.ui.rf.cat = d.rcat; save(); return render(); }
    if (d.print != null) return window.print();
    if (d.copy != null || d.share != null) {
      const wk = getPlan(viewMonday); const txt = shoppingText(wk);
      if (d.share != null && navigator.share) { navigator.share({ title: 'Courses bébé', text: txt }).catch(() => {}); return; }
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(() => toast('Liste copiée ✔')).catch(() => { openModal(`<h2 id="modalTitle">Liste de courses</h2><textarea class="copybox" readonly>${esc(txt)}</textarea>`); });
      return;
    }
    if (d.uncheck != null) { delete S.shop[isoDate(viewMonday)]; save(); return render(); }
    if (d.export != null) {
      const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'ptits-plats-sauvegarde.json'; a.click(); return;
    }
    if (d.reset != null) { if (confirm('Effacer toutes les données de l\'application sur cet appareil ?')) { try { localStorage.removeItem(LS_KEY); } catch (er) { /* */ } location.reload(); } return; }
  });
  document.addEventListener('change', e => {
    const t = e.target, d = t.dataset;
    if (d.shop) { const key = isoDate(viewMonday); const m = S.shop[key] = S.shop[key] || {}; if (t.checked) m[d.shop] = d.q; else delete m[d.shop]; save(); t.closest('li').classList.toggle('done', t.checked);
      const all = $$('[data-shop]'); const done = all.filter(x => x.checked).length; const bar = $('.progress span'); if (bar) bar.style.width = Math.round(done / all.length * 100) + '%'; return; }
    if (d.set) { S.settings[d.set] = t.value; if (d.set === 'planStart' && t.value) S.settings.planStart = isoDate(mondayOf(parseDate(t.value))); normalize(); save(); render(); toast('Enregistré'); return; }
    if (d.adultSet) { S.settings.adult[d.adultSet] = d.adultSet === 'on' ? t.checked : +t.value; save(); render(); toast('Enregistré'); return; }
    if (d.app) { S.settings.app[d.app] = t.checked; save(); return; }
    if (d.alstatus) { const v = S.allergens[d.alstatus] = S.allergens[d.alstatus] || {}; v.status = t.value; if (t.value === 'ok' && !v.date) v.date = isoDate(today()); save(); render(); return; }
    if (d.aldate) { const v = S.allergens[d.aldate] = S.allergens[d.aldate] || {}; v.date = t.value; save(); return; }
    if (d.rstage != null) { S.ui.rf.stage = t.value; save(); return; }
    if (d.rseason != null) { S.ui.rf.season = t.value; save(); return render(); }
    if (d.mstage) { $('#modalBody').innerHTML = recipeModal(d.mstage, +t.value); return; }
    if (d.import != null && t.files[0]) {
      const fr = new FileReader(); fr.onload = () => { try { const o = JSON.parse(fr.result); const ks = ['settings', 'overrides', 'shop', 'allergens', 'likes', 'ui'].filter(k => isObj(o) && isObj(o[k])); if (!ks.length) throw new Error('vide'); ks.forEach(k => { S[k] = o[k]; }); normalize(); save(); render(); toast('Données importées ✔'); } catch (er) { toast('Fichier invalide'); } }; fr.readAsText(t.files[0]);
    }
  });
  document.addEventListener('input', e => {
    const d = e.target.dataset;
    if (d.swapq != null) { const q = e.target.value.trim().toLowerCase(); $$('.swap-item').forEach(b => { b.hidden = !!q && !b.dataset.txt.includes(q); }); return; }
    if (d.rq != null) { S.ui.rf.q = e.target.value; clearTimeout(render._q); render._q = setTimeout(() => { const pos = e.target.selectionStart; render(); const i = $('[data-rq]'); if (i) { i.focus(); i.setSelectionRange(pos, pos); } }, 250); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden) closeModal(); });

  // Appli laissée ouverte (écran d'accueil) : recalcule la date, l'âge et la semaine au retour
  let lastDay = isoDate(today());
  function refreshDay() {
    const n = isoDate(today()); if (n === lastDay) return;
    if (isoDate(viewMonday) === isoDate(mondayOf(parseDate(lastDay)))) viewMonday = mondayOf(today());
    lastDay = n; cache.clear(); render();
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshDay(); });
  window.addEventListener('pageshow', refreshDay);
  setInterval(refreshDay, 60000);
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

  // Exposé pour les tests
  window.PtitsPlats = { getPlan, sessionsOf, shopping, distinctMeals, mondayOf, addDays, S, save, methodSteps };

  render();
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
