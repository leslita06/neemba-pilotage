/* Neemba CI, pilotage de la direction. Données fictives de démonstration. */
(function () {
'use strict';
const $ = (s, r) => (r || document).querySelector(s);
const C = { navy: '#25455E', dark: '#143852', blue: '#003B83', gold: '#B39843', yellow: '#FDC911', grey: '#8C8C8C', line: '#E3E7EB', ok: '#1E8E5A', warn: '#B7791F', bad: '#C2413A', sky: '#7FA3BF' };
const SITE_COL = { ABJ: C.dark, SPY: C.gold, BKE: C.sky };
const ACT_COL = { NEUF: C.dark, LOC: C.blue, PIE: C.gold, SAV: C.sky };
const MOISN = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const MOISL = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const ml = m => MOISN[+m.slice(5) - 1] + ' ' + m.slice(2, 4);
const fmt = (v, d = 0) => (v == null || isNaN(v)) ? '-' : v.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d }).replace(/\u202f/g, '\u00a0');
const mf = v => v >= 1000 ? fmt(v / 1000, 2) + ' Md' : fmt(v, 0) + ' M';
const pct = (a, b) => b ? (a / b - 1) * 100 : null;
const dlt = (v, inv, unit = '%') => { if (v == null || !isFinite(v)) return '<span class="flat">-</span>'; const good = inv ? v < 0 : v > 0; const cls = Math.abs(v) < 0.5 ? 'flat' : (good ? 'up' : 'down'); return `<span class="${cls}">${v > 0 ? '+' : ''}${fmt(v, 1)}${unit}</span>`; };
const sum = (a, f) => a.reduce((s, x) => s + (f ? f(x) : x), 0);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dfr = iso => { const d = new Date(iso + 'T00:00:00'); return d.getDate() + ' ' + MOISN[d.getMonth()]; };

/* icônes (traits, 24 px) */
const P = {
  chain: '<path d="M9 17H7A5 5 0 0 1 7 7h2"/><path d="M15 7h2a5 5 0 1 1 0 10h-2"/><line x1="8" x2="16" y1="12" y2="12"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  radar: '<path d="M19.07 4.93A10 10 0 0 0 6.99 3.34"/><path d="M4 6h.01"/><path d="M2.29 9.62A10 10 0 1 0 21.31 8.35"/><path d="M16.24 7.76A6 6 0 1 0 8.23 16.67"/><path d="M12 18h.01"/><path d="M17.99 11.66A6 6 0 0 1 15.77 16.67"/><circle cx="12" cy="12" r="2"/><path d="m13.41 10.59 5.66-5.66"/>',
  cart: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
  calc: '<rect width="16" height="20" x="4" y="2" rx="2"/><line x1="8" x2="16" y1="6" y2="6"/><path d="M16 14v4M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M8 18h.01M12 18h.01"/>',
  truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  box: '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
  wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  gauge: '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
  chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/><path d="M8 12h.01M12 12h.01M16 12h.01"/>',
  eye: '<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/>',
  bar: '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9M13 17V5M8 17v-3"/>',
  tractor: '<path d="M10 12V5h4l3 5"/><circle cx="7" cy="16" r="4"/><circle cx="18" cy="17" r="3"/><path d="M11 16h4M3 12h10l5 1"/>',
  bot: '<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2M20 14h2M15 13v2M9 13v2"/>',
  ext: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  play: '<polygon points="6 3 20 12 6 21 6 3"/>'
};
const ic = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P[n] || ''}</svg>`;

let D, charts = [];
const F = { site: 'ALL', per: 'q', act: 'ALL' };
let VIEW = 'chaine', NODE = 'prospecter';
const AG_STATE = {};

const VIEWS = [
  { id: 'chaine', nom: "Chaîne de valeur", ic: 'chain' },
  { id: 'lundi', nom: 'Lundi matin', ic: 'sun' },
  { sep: 'Métiers' },
  { id: 'commercial', nom: 'Commercial', ic: 'cart' },
  { id: 'atelier', nom: 'Atelier', ic: 'wrench' },
  { id: 'pieces', nom: 'Pièces', ic: 'box' },
  { id: 'parc', nom: 'Parc et maintenance', ic: 'tractor' },
  { id: 'cofimba', nom: 'Financement COFIMBA', ic: 'calc' },
  { sep: 'Intelligence' },
  { id: 'agents', nom: 'Agents IA', ic: 'bot' }
];

/* ---------- périodes et filtres ---------- */
function periods() {
  const M = D.meta.mois, n = M.length;
  return {
    m: { nom: 'Novembre 2026', mois: M.slice(n - 1), prev: M.slice(n - 2, n - 1), cmp: 'vs octobre' },
    m1: { nom: 'Octobre 2026', mois: M.slice(n - 2, n - 1), prev: M.slice(n - 3, n - 2), cmp: 'vs septembre' },
    q: { nom: '3 derniers mois', mois: M.slice(n - 3), prev: M.slice(n - 6, n - 3), cmp: 'vs les 3 mois d’avant' },
    ytd: { nom: 'Depuis janvier 2026', mois: M.filter(m => m >= '2026-01'), prev: M.filter(m => m < '2026-01').slice(0, 11), cmp: 'vs même période 2025' }
  };
}
const PER = () => periods()[F.per];
const inSite = s => F.site === 'ALL' || s === F.site;
const siteNom = () => F.site === 'ALL' ? 'les 3 sites' : D.meta.sites.find(s => s.code === F.site).nom;
const actNom = () => F.act === 'ALL' ? 'toutes activités' : D.meta.metiers.find(a => a.code === F.act).nom.toLowerCase();

function rowsM(arr, mois, si = 1) { return arr.filter(r => mois.includes(r[0]) && inSite(r[si])); }
function com(mois, act) { const a = act || F.act; return rowsM(D.commercial, mois).filter(r => a === 'ALL' || r[2] === a); }

/* ---------- indicateurs par maillon ---------- */
function K() {
  const p = PER(), M = p.mois, Pv = p.prev, last = M[M.length - 1];
  const ca = sum(com(M), r => r[3]), bud = sum(com(M), r => r[4]), caP = sum(com(Pv), r => r[3]), mg = sum(com(M), r => r[5]);
  const venteLoc = sum(com(M).filter(r => r[2] === 'NEUF' || r[2] === 'LOC'), r => r[3]);
  const venteLocB = sum(com(M).filter(r => r[2] === 'NEUF' || r[2] === 'LOC'), r => r[4]);
  const pr = rowsM(D.prospection, M), prP = rowsM(D.prospection, Pv);
  const rep = sum(pr, r => r[2]), gag = sum(pr, r => r[4]), repP = sum(prP, r => r[2]);
  const opp = D.opportunites.filter(o => inSite(o.site));
  const pipe = sum(opp, o => o.montant * o.proba / 100);
  const cofM = D.cofimba.mois.find(r => r[0] === last), cofP = D.cofimba.mois.find(r => r[0] === Pv[Pv.length - 1]);
  const ctr = D.cofimba.contrats.filter(c => inSite(c.site));
  const shareSite = F.site === 'ALL' ? 1 : sum(ctr, c => c.restant) / sum(D.cofimba.contrats, c => c.restant);
  const encours = cofM[1] * shareSite, encoursP = cofP ? cofP[1] * shareSite : null;
  const ctrRet = ctr.filter(c => c.statut.startsWith('Retard')).length;
  const lv = rowsM(D.livraisons, M), lvP = rowsM(D.livraisons, Pv);
  const nbLiv = sum(lv, r => r[2]), delai = lv.length ? sum(lv, r => r[3] * r[2]) / nbLiv : null;
  const delaiP = lvP.length ? sum(lvP, r => r[3] * r[2]) / sum(lvP, r => r[2]) : null;
  const pi = rowsM(D.pieces, M), piP = rowsM(D.pieces, Pv);
  const ts = pi.length ? sum(pi, r => r[2]) / pi.length : null, tsP = piP.length ? sum(piP, r => r[2]) / piP.length : null;
  const rupt = D.ruptures.filter(r => inSite(r.site)).length;
  const at = rowsM(D.atelier, M), atP = rowsM(D.atelier, Pv);
  const occ = sum(at, r => r[3]) / sum(at, r => r[2]) * 100, occP = atP.length ? sum(atP, r => r[3]) / sum(atP, r => r[2]) * 100 : null;
  const otR = D.ot_retard.filter(o => inSite(o.site)).length;
  const rev30 = D.parc.filter(x => inSite(x.site) && x.jours <= 30).length;
  const en = rowsM(D.encaissements, M), enP = rowsM(D.encaissements, Pv);
  const encaisse = sum(en, r => r[2]), encP = sum(enP, r => r[2]);
  const dso = en.length ? sum(en, r => r[3] * r[2]) / encaisse : null, dsoP = enP.length ? sum(enP, r => r[3] * r[2]) / encP : null;
  const retard60 = sum(en.filter(r => r[0] === last), r => r[4]);
  const alertes = otR + rupt + ctrRet + D.parc.filter(x => inSite(x.site) && x.reste < 0).length;
  return { ca, bud, caP, mg, venteLoc, venteLocB, rep, repP, gag, pipe, encours, encoursP, ctrRet, nbLiv, delai, delaiP, ts, tsP, rupt, occ, occP, otR, rev30, encaisse, encP, dso, dsoP, retard60, alertes, last };
}

const AGENT_OF = m => D.agents.find(a => a.maillon === m);
function NODES(k) {
  const act = F.act;
  return [
    { id: 'prospecter', nom: 'Prospecter', ic: 'radar', rel: ['NEUF', 'LOC'],
      m: [[fmt(k.rep), 'chantiers repérés'], [fmt(k.gag), 'affaires gagnées']], st: k.repP ? pct(k.rep, k.repP) : null, stL: 'repérage', vue: 'commercial' },
    { id: 'vendre', nom: 'Vendre et louer', ic: 'cart', rel: ['NEUF', 'LOC'],
      m: [[mf(k.venteLoc), 'ventes et location'], [fmt(k.venteLocB ? k.venteLoc / k.venteLocB * 100 : 0, 0) + ' %', 'du budget']], st: k.venteLocB ? (k.venteLoc / k.venteLocB - 1) * 100 : null, stL: 'vs budget', vue: 'commercial' },
    { id: 'financer', nom: 'Financer COFIMBA', ic: 'calc', rel: ['NEUF'],
      m: [[mf(k.encours), 'encours'], [fmt(k.ctrRet), 'contrats en retard']], st: k.encoursP ? pct(k.encours, k.encoursP) : null, stL: 'encours', vue: 'cofimba' },
    { id: 'livrer', nom: 'Livrer', ic: 'truck', rel: ['NEUF', 'LOC'],
      m: [[fmt(k.nbLiv), 'machines livrées'], [fmt(k.delai, 0) + ' j', 'délai commande à mise en service']], st: k.delaiP ? -pct(k.delai, k.delaiP) : null, stL: 'délai', vue: 'commercial' },
    { id: 'pieces', nom: 'Pièces', ic: 'box', rel: ['PIE'],
      m: [[fmt(k.ts, 1) + ' %', 'taux de service'], [fmt(k.rupt), 'ruptures ouvertes']], st: k.ts - D.meta.objectifs.taux_service, stL: 'vs objectif', unit: ' pt', vue: 'pieces' },
    { id: 'atelier', nom: 'Atelier et maintenance', ic: 'wrench', rel: ['SAV'],
      m: [[fmt(k.occ, 0) + ' %', 'occupation atelier'], [fmt(k.otR), 'ordres en retard']], st: k.occP ? k.occ - k.occP : null, stL: 'occupation', unit: ' pt', vue: 'atelier' },
    { id: 'encaisser', nom: 'Encaisser', ic: 'wallet', rel: ['NEUF', 'LOC', 'PIE', 'SAV'],
      m: [[mf(k.encaisse), 'encaissé'], [fmt(k.dso, 0) + ' j', 'délai moyen de paiement']], st: k.dsoP ? -pct(k.dso, k.dsoP) : null, stL: 'délai de paiement', vue: 'lundi' },
    { id: 'piloter', nom: 'Piloter', ic: 'gauge', rel: ['NEUF', 'LOC', 'PIE', 'SAV'],
      m: [[fmt(k.bud ? k.ca / k.bud * 100 : 0, 0) + ' %', 'chiffre d’affaires vs budget'], [fmt(k.alertes), 'alertes ouvertes']], st: k.caP ? pct(k.ca, k.caP) : null, stL: 'CA ' + PER().cmp, vue: 'lundi' }
  ].map(n => Object.assign(n, { agent: AGENT_OF(n.id), dim: act !== 'ALL' && !n.rel.includes(act) }));
}

/* ---------- graphiques ---------- */
Chart.defaults.font.family = 'Inter, system-ui, sans-serif';
Chart.defaults.font.size = 11.5;
Chart.defaults.color = '#7D8A95';
Chart.defaults.plugins.legend.labels.boxWidth = 10;
Chart.defaults.plugins.legend.labels.boxHeight = 10;
Chart.defaults.plugins.legend.labels.usePointStyle = true;
Chart.defaults.plugins.tooltip.backgroundColor = '#143852';
Chart.defaults.plugins.tooltip.padding = 10;
Chart.defaults.plugins.tooltip.cornerRadius = 8;
Chart.defaults.animation.duration = 450;
const grid = { color: '#EEF1F4', drawTicks: false }, nog = { display: false };
function mk(id, cfg) { const el = document.getElementById(id); if (!el) return; charts.push(new Chart(el, cfg)); }
const axes = (yFmt, extra) => Object.assign({ x: { grid: nog, border: { display: false } }, y: { grid, border: { display: false }, ticks: { callback: yFmt || (v => fmt(v)), padding: 6 } } }, extra || {});
const legendTop = { position: 'top', align: 'end' };
function tipM(sfx) { return { callbacks: { label: c => ` ${c.dataset.label} : ${fmt(c.parsed.y != null ? c.parsed.y : c.parsed, sfx === '%' ? 1 : 0)}${sfx || ' M FCFA'}` } }; }
const sitesShown = () => D.meta.sites.filter(s => inSite(s.code));
const months12 = () => { const M = D.meta.mois; return M.slice(M.length - 12); };

/* ---------- rendu commun ---------- */
const kpi = (icn, label, val, unit, d, note) => `<div class="kpi"><div class="kl">${ic(icn)}${label}</div><div class="kv">${val}${unit ? ` <small>${unit}</small>` : ''}</div><div class="kd">${d || ''}${note ? ` <span class="muted">${note}</span>` : ''}</div></div>`;
const card = (t, sub, body, cls) => `<div class="card ${cls || ''}"><h2>${t}</h2>${sub ? `<p class="sub">${sub}</p>` : ''}${body}</div>`;
const cv = (id, cls) => `<div class="chart ${cls || ''}"><canvas id="${id}"></canvas></div>`;
const tag = (txt, cls) => `<span class="tag ${cls}">${esc(txt)}</span>`;
const stCls = s => s.startsWith('À jour') ? 'ok' : s.startsWith('Échéance') ? 'warn' : 'bad';
function agentBadge(a) {
  if (!a) return '<div class="agb none">Pas encore d’agent sur ce maillon</div>';
  const st = AG_STATE[a.id] || {};
  return `<div class="agb"><span class="on-b"><span class="pulse"></span>Agent actif</span><span class="an">${esc(a.nom)}</span><span class="tm">${esc(st.action || a.action)}</span><span class="tm">${ic('clock').replace('<svg', '<svg style="width:11px;height:11px;vertical-align:-1px"')} aujourd’hui ${esc(st.heure || a.heure)}</span></div>`;
}
function agentLink(a, cls) {
  const st = AG_STATE[a.id] || {};
  if (st.ok) return `<a class="btn ${cls || ''}" href="${a.page}" target="_blank" rel="noopener">${ic('ext')}Ouvrir l’agent</a>`;
  return `<span class="btn ${cls || ''}" aria-disabled="true">${ic('clock')}Page de l’agent en préparation</span>`;
}

/* ---------- vue : chaîne de valeur ---------- */
function vChaine() {
  const k = K(), N = NODES(k), p = PER();
  const actifs = D.agents.length;
  let h = `<div class="kpis">
    ${kpi('bar', 'Chiffre d’affaires', mf(k.ca), 'FCFA', dlt(pct(k.ca, k.caP)), p.cmp)}
    ${kpi('gauge', 'Réalisé vs budget', fmt(k.bud ? k.ca / k.bud * 100 : 0, 1), '%', `<span class="${k.ca >= k.bud ? 'up' : 'down'}">${k.ca >= k.bud ? 'au-dessus' : 'en dessous'} du budget</span>`, '')}
    ${kpi('bot', 'Agents IA actifs', actifs, 'sur 8 maillons', '<span class="up">5 maillons couverts</span>', '')}
    ${kpi('alert', 'Alertes ouvertes', fmt(k.alertes), '', '<span class="down">à traiter</span>', 'retards, ruptures, révisions')}
  </div>`;
  h += `<div class="card"><div class="chain-head"><div><h2>La chaîne de Neemba, du chantier repéré à l’encaissement</h2><p>${esc(p.nom)}, ${esc(siteNom())}, ${esc(actNom())}. Cliquez sur un maillon pour voir son détail et l’agent IA qui y travaille.</p></div>
    <div class="legend-ag"><span><i style="background:var(--navy)"></i>maillon avec agent IA</span><span><i style="background:#EEF2F6;border:1px solid #CBD5DE"></i>sans agent</span></div></div>
    <div class="chain" id="chain">${N.map((n, i) => {
      const st = n.st == null ? '' : `<span class="st ${(n.st >= 0) ? 'ok' : 'bad'}">${n.st > 0 ? '+' : ''}${fmt(n.st, 1)}${n.unit || ' %'} ${esc(n.stL)}</span>`;
      return `<button class="node ${n.agent ? 'ag' : ''} ${n.id === NODE ? 'on' : ''}" data-node="${n.id}" style="${n.dim ? 'opacity:.45' : ''}">
        <div class="step"><span class="ic">${ic(n.ic)}</span><div><div class="num">${String(i + 1).padStart(2, '0')}</div><div class="nm">${esc(n.nom)}</div></div></div>
        <div class="m">${n.m.map(x => `<div><b>${x[0]}</b><span>${esc(x[1])}</span></div>`).join('')}</div>${st}
        ${agentBadge(n.agent)}</button>`;
    }).join('')}</div></div>`;
  h += `<div id="nodeDetail"></div>`;
  h += `<div class="grid g32">${card('Ce que les agents ont fait aujourd’hui', 'Dernière action de chaque agent, lundi 30 novembre', `<div class="feed">${[...D.agents].sort((a, b) => (AG_STATE[a.id]?.heure || a.heure) < (AG_STATE[b.id]?.heure || b.heure) ? 1 : -1).map(a => { const st = AG_STATE[a.id] || {}; return `<div class="fi"><span class="h">${esc(st.heure || a.heure)}</span><span class="ic">${ic(a.icone)}</span><div class="t"><b>${esc(a.nom)}</b><span>${esc(st.action || a.action)}</span></div>${st.ok ? `<a href="${a.page}" target="_blank" rel="noopener">Ouvrir</a>` : '<span class="soon">en préparation</span>'}</div>`; }).join('')}</div>`)}
    ${card('Chiffre d’affaires par maillon de valeur', `${p.nom}, en millions de FCFA, par activité`, cv('cMix', 'sm'))}</div>`;
  $('#view').innerHTML = h;
  $('#chain').addEventListener('click', e => { const b = e.target.closest('.node'); if (!b) return; NODE = b.dataset.node; document.querySelectorAll('.node').forEach(x => x.classList.toggle('on', x === b)); nodeDetail(N); if (innerWidth < 900) $('#nodeDetail').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  const mix = D.meta.metiers.map(a => sum(com(p.mois, a.code), r => r[3]));
  mk('cMix', { type: 'doughnut', data: { labels: D.meta.metiers.map(a => a.nom), datasets: [{ data: mix, backgroundColor: D.meta.metiers.map(a => ACT_COL[a.code]), borderWidth: 2, borderColor: '#fff' }] },
    options: { maintainAspectRatio: false, cutout: '64%', plugins: { legend: { position: 'right' }, tooltip: { callbacks: { label: c => ` ${c.label} : ${fmt(c.parsed)} M FCFA` } } } } });
  nodeDetail(N);
}

function nodeDetail(N) {
  const n = N.find(x => x.id === NODE), a = n.agent, M12 = months12();
  let chartT = '', chartS = '';
  const box = $('#nodeDetail');
  const agentPart = a ? `<div class="dt-ag"><h3>${ic(a.icone)}${esc(a.nom)}</h3><div class="meta"><span class="chip">Expert IA ${esc(a.expert)}</span><span class="chip g">Agent actif</span></div><p>${esc(a.role)}</p><p><b style="color:#fff">Dernière action, ${esc((AG_STATE[a.id] || {}).heure || a.heure)} :</b> ${esc((AG_STATE[a.id] || {}).action || a.action)}</p><div class="row-btn">${agentLink(a, 'pri')}<button class="btn ghost" data-go="${n.vue}">${ic('arrow')}Voir les chiffres</button></div></div>`
    : `<div class="dt-ag" style="background:linear-gradient(160deg,#5E6E7C,#7D8A95)"><h3>${ic('bot')}Pas encore d’agent sur ce maillon</h3><p>${n.id === 'vendre' ? 'Piste : un agent qui prépare l’offre et le devis machine à partir du besoin repéré par le chasseur de chantiers.' : n.id === 'livrer' ? 'Piste : un agent qui suit chaque commande machine, de l’usine à la mise en service, et prévient le client à chaque étape.' : 'Piste : un agent qui relance les factures échues avec le bon ton et propose un échéancier au commercial.'}</p><div class="row-btn"><button class="btn ghost" data-go="${n.vue}">${ic('arrow')}Voir les chiffres</button></div></div>`;
  const t = {
    prospecter: ['Chantiers repérés et affaires gagnées', '12 derniers mois, par mois'],
    vendre: ['Ventes machines et location, réalisé et budget', '12 derniers mois, M FCFA'],
    financer: ['Encours COFIMBA et nouveaux financements', '12 derniers mois, M FCFA'],
    livrer: ['Machines livrées et délai de mise en service', '12 derniers mois'],
    pieces: ['Taux de service pièces par site', '12 derniers mois, objectif 92 %'],
    atelier: ['Occupation de l’atelier par site', '12 derniers mois, cible entre 75 et 92 %'],
    encaisser: ['Encaissements et délai moyen de paiement', '12 derniers mois'],
    piloter: ['Chiffre d’affaires mensuel, réalisé et budget', '12 derniers mois, M FCFA, toutes activités filtrées']
  }[n.id];
  box.innerHTML = `<div class="detail">${card(t[0], t[1] + ', ' + siteNom(), cv('cNode'))}${agentPart}</div>`;
  box.querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
  charts = charts.filter(c => { if (c.canvas.id === 'cNode') { c.destroy(); return false; } return true; });
  const bym = (arr, f, i) => M12.map(m => sum(rowsM(arr, [m]), r => r[i]));
  const lbl = M12.map(ml);
  if (n.id === 'prospecter') mk('cNode', { type: 'bar', data: { labels: lbl, datasets: [{ label: 'Chantiers repérés', data: bym(D.prospection, 0, 2), backgroundColor: '#C9D6E0', borderRadius: 5 }, { label: 'Contacts qualifiés', data: bym(D.prospection, 0, 3), backgroundColor: C.navy, borderRadius: 5 }, { label: 'Affaires gagnées', data: bym(D.prospection, 0, 4), backgroundColor: C.gold, borderRadius: 5 }] }, options: { maintainAspectRatio: false, plugins: { legend: legendTop }, scales: axes() } });
  if (n.id === 'vendre' || n.id === 'piloter') { const acts = n.id === 'vendre' ? ['NEUF', 'LOC'] : null; const f = (m, i) => sum(com([m]).filter(r => !acts || acts.includes(r[2])), r => r[i]); mk('cNode', { type: 'bar', data: { labels: lbl, datasets: [{ type: 'line', label: 'Budget', data: M12.map(m => f(m, 4)), borderColor: C.gold, backgroundColor: C.gold, borderDash: [5, 4], pointRadius: 0, tension: .3 }, { label: 'Réalisé', data: M12.map(m => f(m, 3)), backgroundColor: C.dark, borderRadius: 5 }] }, options: { maintainAspectRatio: false, plugins: { legend: legendTop, tooltip: tipM() }, scales: axes() } }); }
  if (n.id === 'financer') { const r = D.cofimba.mois.filter(x => M12.includes(x[0])); mk('cNode', { type: 'bar', data: { labels: lbl, datasets: [{ type: 'line', label: 'Encours', data: r.map(x => x[1]), borderColor: C.dark, backgroundColor: 'rgba(20,56,82,.08)', fill: true, tension: .35, pointRadius: 0, yAxisID: 'y' }, { label: 'Nouveaux financements', data: r.map(x => x[2]), backgroundColor: C.gold, borderRadius: 5, yAxisID: 'y1' }] }, options: { maintainAspectRatio: false, plugins: { legend: legendTop, tooltip: tipM() }, scales: axes(null, { y1: { position: 'right', grid: nog, border: { display: false } } }) } }); }
  if (n.id === 'livrer') mk('cNode', { type: 'bar', data: { labels: lbl, datasets: [{ type: 'line', label: 'Délai moyen (jours)', data: M12.map(m => { const r = rowsM(D.livraisons, [m]); return sum(r, x => x[3] * x[2]) / sum(r, x => x[2]); }), borderColor: C.gold, pointRadius: 0, tension: .35, yAxisID: 'y1' }, { label: 'Machines livrées', data: bym(D.livraisons, 0, 2), backgroundColor: C.navy, borderRadius: 5 }] }, options: { maintainAspectRatio: false, plugins: { legend: legendTop }, scales: axes(null, { y1: { position: 'right', grid: nog, border: { display: false }, ticks: { callback: v => v + ' j' } } }) } });
  if (n.id === 'pieces' || n.id === 'atelier') { const ds = sitesShown().map(s => ({ label: s.nom, data: M12.map(m => { const r = (n.id === 'pieces' ? D.pieces : D.atelier).find(x => x[0] === m && x[1] === s.code); return n.id === 'pieces' ? r[2] : r[3] / r[2] * 100; }), borderColor: SITE_COL[s.code], backgroundColor: SITE_COL[s.code], tension: .35, pointRadius: 2 })); const obj = n.id === 'pieces' ? 92 : 75; ds.push({ label: n.id === 'pieces' ? 'Objectif' : 'Seuil bas', data: M12.map(() => obj), borderColor: C.bad, borderDash: [4, 4], pointRadius: 0, borderWidth: 1.5 }); mk('cNode', { type: 'line', data: { labels: lbl, datasets: ds }, options: { maintainAspectRatio: false, plugins: { legend: legendTop, tooltip: tipM('%') }, scales: axes(v => v + ' %') } }); }
  if (n.id === 'encaisser') mk('cNode', { type: 'bar', data: { labels: lbl, datasets: [{ type: 'line', label: 'Délai moyen de paiement (jours)', data: M12.map(m => { const r = rowsM(D.encaissements, [m]); return sum(r, x => x[3] * x[2]) / sum(r, x => x[2]); }), borderColor: C.gold, pointRadius: 0, tension: .35, yAxisID: 'y1' }, { label: 'Encaissé (M FCFA)', data: bym(D.encaissements, 0, 2), backgroundColor: C.dark, borderRadius: 5 }] }, options: { maintainAspectRatio: false, plugins: { legend: legendTop }, scales: axes(null, { y1: { position: 'right', grid: nog, border: { display: false }, ticks: { callback: v => v + ' j' } } }) } });
}

/* ---------- vue : lundi matin ---------- */
function vLundi() {
  const k = K();
  const otR = D.ot_retard.filter(o => inSite(o.site)).sort((a, b) => b.retard - a.retard);
  const rup = D.ruptures.filter(r => inSite(r.site)).sort((a, b) => b.ot - a.ot);
  const dep = D.parc.filter(x => inSite(x.site) && x.reste < 0).sort((a, b) => a.reste - b.reste);
  const ctr = D.cofimba.contrats.filter(c => inSite(c.site) && c.statut.startsWith('Retard'));
  const opp = D.opportunites.filter(o => inSite(o.site)).sort((a, b) => a.cloture < b.cloture ? -1 : 1);
  const pts = [
    otR.length && { t: `${otR.length} ordres de travail en retard`, d: `Le plus ancien : ${otR[0].machine} chez ${otR[0].client}, ${otR[0].retard} jours de retard (${otR[0].cause.toLowerCase()}).`, tg: ['Atelier', 'bad'], go: 'atelier' },
    dep.length && { t: `${dep.length} machines clients ont dépassé leur révision`, d: `Dont ${dep[0].modele} chez ${dep[0].client}, ${fmt(-dep[0].reste)} heures au-delà. L’agent atelier a préparé les ordres de travail.`, tg: ['Maintenance', 'bad'], go: 'parc' },
    rup.length && { t: `${rup.length} ruptures de pièces bloquent des réparations`, d: `${rup[0].designation} (${rup[0].ref}) bloque ${rup[0].ot} ordres de travail, arrivée prévue le ${dfr(rup[0].arrivee)}.`, tg: ['Pièces', 'warn'], go: 'pieces' },
    ctr.length && { t: `${ctr.length} contrats COFIMBA en retard de paiement`, d: `Encours concerné : ${mf(sum(ctr, c => c.restant))} FCFA. Appeler les clients avant la prochaine échéance.`, tg: ['Financement', 'warn'], go: 'cofimba' },
    opp.length && { t: `${opp.length} affaires machines à conclure`, d: `Prochaine décision : ${opp[0].client}, ${opp[0].machine}, ${mf(opp[0].montant)} FCFA, attendue le ${dfr(opp[0].cloture)}.`, tg: ['Commercial', 'ok'], go: 'commercial' }
  ].filter(Boolean).slice(0, 5);
  let h = `<div class="kpis">${kpi('bar', 'Chiffre d’affaires', mf(k.ca), 'FCFA', dlt(pct(k.ca, k.caP)), PER().cmp)}${kpi('wallet', 'Encaissé', mf(k.encaisse), 'FCFA', dlt(pct(k.encaisse, k.encP)), PER().cmp)}${kpi('clock', 'Délai moyen de paiement', fmt(k.dso, 0), 'jours', dlt(pct(k.dso, k.dsoP), true), PER().cmp)}${kpi('alert', 'Factures à plus de 60 jours', mf(k.retard60), 'FCFA', '', 'fin de période')}</div>`;
  h += `<div class="grid g32">${card('Les 5 points à traiter cette semaine', `Semaine du 30 novembre, ${siteNom()}`, `<div class="list">${pts.map((p, i) => `<div class="li" style="cursor:pointer" data-go="${p.go}"><span class="n">${i + 1}</span><div><b>${esc(p.t)}</b><span>${esc(p.d)}</span></div>${tag(p.tg[0], p.tg[1])}</div>`).join('') || '<div class="empty">Rien à signaler sur ce périmètre.</div>'}</div>`)}
    ${card('Échéances COFIMBA des 8 prochaines semaines', 'M FCFA attendus, par site', cv('cEch', 'sm'))}</div>`;
  h += card('Encaissements et chiffre d’affaires', '12 derniers mois, M FCFA', cv('cEnc'));
  $('#view').innerHTML = h;
  $('#view').querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
  const S = D.cofimba.semaines;
  mk('cEch', { type: 'bar', data: { labels: S.map(s => 'sem. ' + dfr(s.semaine)), datasets: sitesShown().map(s => ({ label: s.nom, data: S.map(w => w[s.code]), backgroundColor: SITE_COL[s.code], borderRadius: 4 })) }, options: { maintainAspectRatio: false, plugins: { legend: legendTop, tooltip: tipM() }, scales: axes(null, { x: { stacked: true, grid: nog }, y: { stacked: true, grid, border: { display: false } } }) } });
  const M12 = months12();
  mk('cEnc', { type: 'bar', data: { labels: M12.map(ml), datasets: [{ label: 'Chiffre d’affaires', data: M12.map(m => sum(com([m], 'ALL'), r => r[3])), backgroundColor: '#C9D6E0', borderRadius: 5 }, { label: 'Encaissé', data: M12.map(m => sum(rowsM(D.encaissements, [m]), r => r[2])), backgroundColor: C.dark, borderRadius: 5 }] }, options: { maintainAspectRatio: false, plugins: { legend: legendTop, tooltip: tipM() }, scales: axes() } });
}

/* ---------- vue : commercial ---------- */
function vCommercial() {
  const p = PER(), k = K(), M12 = months12();
  const opp = D.opportunites.filter(o => inSite(o.site)).sort((a, b) => b.montant * b.proba - a.montant * a.proba);
  let h = `<div class="kpis">${kpi('bar', 'Chiffre d’affaires', mf(k.ca), 'FCFA', dlt(pct(k.ca, k.caP)), p.cmp)}${kpi('gauge', 'Réalisé vs budget', fmt(k.bud ? k.ca / k.bud * 100 : 0, 0), '%', dlt(k.bud ? (k.ca / k.bud - 1) * 100 : null), 'écart au budget')}${kpi('wallet', 'Marge brute', fmt(k.ca ? k.mg / k.ca * 100 : 0, 1), '%', '', mf(k.mg) + ' FCFA')}${kpi('radar', 'Pipeline pondéré', mf(k.pipe), 'FCFA', '', opp.length + ' affaires ouvertes')}</div>`;
  h += `<div class="grid g2">${card('Chiffre d’affaires mensuel par activité', `12 derniers mois, M FCFA, ${siteNom()}`, cv('cCa'))}${card('Réalisé et budget par site', `${p.nom}, M FCFA, ${actNom()}`, cv('cSite'))}</div>`;
  h += card('Affaires machines en cours', 'Classées par valeur pondérée. Le badge indique un financement COFIMBA proposé.', `<div class="tbl-w"><table><thead><tr><th>Client</th><th>Machine</th><th>Site</th><th>Étape</th><th class="r">Montant</th><th class="r">Probabilité</th><th class="r">Décision</th></tr></thead><tbody>${opp.map(o => `<tr><td><b>${esc(o.client)}</b>${o.cofimba ? ' ' + tag('COFIMBA', 'ok') : ''}</td><td>${esc(o.machine)}<div class="muted">${esc(o.type)}</div></td><td>${esc(D.meta.sites.find(s => s.code === o.site).nom)}</td><td>${esc(o.etape)}</td><td class="r">${mf(o.montant)}</td><td class="r">${o.proba} %</td><td class="r">${dfr(o.cloture)}</td></tr>`).join('')}</tbody></table></div>`);
  $('#view').innerHTML = h;
  const acts = D.meta.metiers.filter(a => F.act === 'ALL' || a.code === F.act);
  mk('cCa', { type: 'bar', data: { labels: M12.map(ml), datasets: acts.map(a => ({ label: a.nom, data: M12.map(m => sum(com([m], a.code), r => r[3])), backgroundColor: ACT_COL[a.code], borderRadius: 3 })) }, options: { maintainAspectRatio: false, plugins: { legend: legendTop, tooltip: tipM() }, scales: axes(null, { x: { stacked: true, grid: nog }, y: { stacked: true, grid, border: { display: false } } }) } });
  const ss = sitesShown();
  mk('cSite', { type: 'bar', data: { labels: ss.map(s => s.nom), datasets: [{ label: 'Réalisé', data: ss.map(s => sum(com(p.mois).filter(r => r[1] === s.code), r => r[3])), backgroundColor: C.dark, borderRadius: 5 }, { label: 'Budget', data: ss.map(s => sum(com(p.mois).filter(r => r[1] === s.code), r => r[4])), backgroundColor: '#E8DDBA', borderRadius: 5 }] }, options: { maintainAspectRatio: false, plugins: { legend: legendTop, tooltip: tipM() }, scales: axes() } });
}

/* ---------- vue : atelier ---------- */
function vAtelier() {
  const p = PER(), k = K(), M12 = months12();
  const at = rowsM(D.atelier, p.mois), immo = at.length ? sum(at, r => r[6]) / at.length : null;
  const ot = D.ot_retard.filter(o => inSite(o.site)).sort((a, b) => b.retard - a.retard);
  const causes = {}; ot.forEach(o => causes[o.cause] = (causes[o.cause] || 0) + 1);
  let h = `<div class="kpis">${kpi('gauge', 'Occupation atelier', fmt(k.occ, 1), '%', dlt(k.occP ? k.occ - k.occP : null, false, ' pt'), p.cmp)}${kpi('alert', 'Ordres de travail en retard', ot.length, '', '', 'situation au 29 nov.')}${kpi('clock', 'Immobilisation moyenne', fmt(immo, 1), 'jours', `<span class="${immo <= 7 ? 'up' : 'down'}">objectif 7 jours</span>`, '')}${kpi('tractor', 'Révisions dues sous 30 jours', k.rev30, 'machines', '', 'alertes heures moteur')}</div>`;
  h += `<div class="grid g2">${card('Occupation par site', '12 derniers mois, cible entre 75 et 92 %', cv('cOcc'))}${card('Pourquoi les ordres de travail sont en retard', 'Nombre d’ordres par cause', cv('cCause'))}</div>`;
  h += card('Ordres de travail en retard', 'Du plus ancien au plus récent', `<div class="tbl-w"><table><thead><tr><th>Ordre</th><th>Client et machine</th><th>Panne</th><th>Site</th><th class="r">Promis</th><th class="r">Retard</th></tr></thead><tbody>${ot.map(o => `<tr><td><b>${o.ot}</b></td><td>${esc(o.client)}<div class="muted">${esc(o.machine)}</div></td><td>${esc(o.panne)}<div class="muted">${esc(o.cause)}</div></td><td>${esc(D.meta.sites.find(s => s.code === o.site).nom)}</td><td class="r">${dfr(o.promis)}</td><td class="r">${tag(o.retard + ' j', o.retard > 14 ? 'bad' : 'warn')}</td></tr>`).join('') || '<tr><td colspan="6" class="empty">Aucun retard</td></tr>'}</tbody></table></div>`);
  $('#view').innerHTML = h;
  mk('cOcc', { type: 'line', data: { labels: M12.map(ml), datasets: sitesShown().map(s => ({ label: s.nom, data: M12.map(m => { const r = D.atelier.find(x => x[0] === m && x[1] === s.code); return r[3] / r[2] * 100; }), borderColor: SITE_COL[s.code], backgroundColor: SITE_COL[s.code], tension: .35, pointRadius: 2 })) }, options: { maintainAspectRatio: false, plugins: { legend: legendTop, tooltip: tipM('%') }, scales: axes(v => v + ' %') } });
  const ck = Object.keys(causes).sort((a, b) => causes[b] - causes[a]);
  mk('cCause', { type: 'bar', data: { labels: ck, datasets: [{ label: 'Ordres', data: ck.map(c => causes[c]), backgroundColor: C.navy, borderRadius: 5 }] }, options: { indexAxis: 'y', maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid, border: { display: false }, ticks: { precision: 0 } }, y: { grid: nog, border: { display: false } } } } });
}

/* ---------- vue : pièces ---------- */
function vPieces() {
  const p = PER(), k = K(), M12 = months12();
  const pi = rowsM(D.pieces, p.mois), last = rowsM(D.pieces, [k.last]);
  const rup = D.ruptures.filter(r => inSite(r.site)).sort((a, b) => b.ot - a.ot);
  const dor = D.dormant.filter(r => inSite(r.site)).sort((a, b) => b.valeur - a.valeur);
  let h = `<div class="kpis">${kpi('gauge', 'Taux de service', fmt(k.ts, 1), '%', dlt(k.ts - 92, false, ' pt'), 'vs objectif 92 %')}${kpi('alert', 'Ruptures ouvertes', rup.length, '', '', sum(rup, r => r.ot) + ' ordres bloqués')}${kpi('box', 'Valeur du stock', mf(sum(last, r => r[4])), 'FCFA', '', 'fin de période')}${kpi('clock', 'Stock dormant', mf(sum(last, r => r[5])), 'FCFA', '', 'sans mouvement depuis 12 mois')}</div>`;
  h += `<div class="grid g2">${card('Taux de service par site', '12 derniers mois, objectif 92 %', cv('cTs'))}${card('Stock et stock dormant', '12 derniers mois, M FCFA', cv('cStock'))}</div>`;
  h += `<div class="grid g2">${card('Ruptures qui bloquent des réparations', 'L’assistant WhatsApp prévient les clients concernés', `<div class="tbl-w"><table><thead><tr><th>Pièce</th><th>Site</th><th class="r">Ordres bloqués</th><th class="r">Arrivée</th></tr></thead><tbody>${rup.map(r => `<tr><td><b>${esc(r.designation)}</b><div class="muted">${r.ref}${r.transfert ? ', transfert possible depuis un autre site' : ''}</div></td><td>${esc(D.meta.sites.find(s => s.code === r.site).nom)}</td><td class="r">${r.ot}</td><td class="r">${dfr(r.arrivee)}</td></tr>`).join('')}</tbody></table></div>`)}
    ${card('Stock dormant à écouler', 'Valeur en M FCFA et mois sans mouvement', `<div class="tbl-w"><table><thead><tr><th>Pièce</th><th>Site</th><th class="r">Valeur</th><th class="r">Sans mouvement</th></tr></thead><tbody>${dor.map(r => `<tr><td><b>${esc(r.designation)}</b><div class="muted">${r.ref}</div></td><td>${esc(D.meta.sites.find(s => s.code === r.site).nom)}</td><td class="r">${fmt(r.valeur, 1)}</td><td class="r">${r.mois} mois</td></tr>`).join('')}</tbody></table></div>`)}</div>`;
  $('#view').innerHTML = h;
  mk('cTs', { type: 'line', data: { labels: M12.map(ml), datasets: sitesShown().map(s => ({ label: s.nom, data: M12.map(m => D.pieces.find(x => x[0] === m && x[1] === s.code)[2]), borderColor: SITE_COL[s.code], backgroundColor: SITE_COL[s.code], tension: .35, pointRadius: 2 })).concat([{ label: 'Objectif', data: M12.map(() => 92), borderColor: C.bad, borderDash: [4, 4], pointRadius: 0, borderWidth: 1.5 }]) }, options: { maintainAspectRatio: false, plugins: { legend: legendTop, tooltip: tipM('%') }, scales: axes(v => v + ' %') } });
  mk('cStock', { type: 'bar', data: { labels: M12.map(ml), datasets: [{ label: 'Stock actif', data: M12.map(m => sum(rowsM(D.pieces, [m]), r => r[4] - r[5])), backgroundColor: C.navy, borderRadius: 3 }, { label: 'Stock dormant', data: M12.map(m => sum(rowsM(D.pieces, [m]), r => r[5])), backgroundColor: C.gold, borderRadius: 3 }] }, options: { maintainAspectRatio: false, plugins: { legend: legendTop, tooltip: tipM() }, scales: axes(null, { x: { stacked: true, grid: nog }, y: { stacked: true, grid, border: { display: false } } }) } });
}

/* ---------- vue : parc ---------- */
function vParc() {
  const parc = D.parc.filter(x => inSite(x.site));
  const due = parc.filter(x => x.jours <= 30).sort((a, b) => a.jours - b.jours);
  const gar = D.garanties.filter(x => inSite(x.site)).sort((a, b) => a.garantie < b.garantie ? -1 : 1);
  const b = [['Dépassée', x => x.reste < 0], ['0 à 7 j', x => x.reste >= 0 && x.jours <= 7], ['8 à 30 j', x => x.jours > 7 && x.jours <= 30], ['31 à 90 j', x => x.jours > 30 && x.jours <= 90], ['Plus de 90 j', x => x.jours > 90]];
  let h = `<div class="kpis">${kpi('tractor', 'Machines suivies', parc.length, '', '', 'heures moteur remontées')}${kpi('alert', 'Révisions dépassées', parc.filter(x => x.reste < 0).length, '', '<span class="down">à planifier</span>', '')}${kpi('clock', 'Révisions sous 30 jours', due.filter(x => x.reste >= 0).length, '', '', '')}${kpi('box', 'Garanties qui expirent', gar.length, '', '', 'dans les 90 jours')}</div>`;
  h += `<div class="grid g2">${card('Quand tombe la prochaine révision', 'Nombre de machines par échéance', cv('cDue'))}${card('Machines suivies par type', 'Parc clients, ' + siteNom(), cv('cType'))}</div>`;
  h += card('Machines à entretenir dans les 30 jours', `Les 20 plus urgentes sur ${due.length}. L’agent atelier ouvre l’ordre de travail et réserve les pièces. Cliquez sur une ligne pour la fiche.`, `<div class="tbl-w"><table><thead><tr><th>Machine</th><th>Client</th><th>Révision</th><th class="r">Heures</th><th class="r">Échéance</th></tr></thead><tbody>${due.slice(0, 20).map(x => `<tr style="cursor:pointer" data-m="${x.id}"><td><b>${x.modele}</b><div class="muted">${x.id}, ${esc(x.type.toLowerCase())}</div></td><td>${esc(x.client)}</td><td>${x.revision}</td><td class="r">${fmt(x.heures)}</td><td class="r">${x.reste < 0 ? tag('dépassée de ' + fmt(-x.reste) + ' h', 'bad') : tag('dans ' + Math.max(0, Math.round(x.jours)) + ' j', x.jours <= 7 ? 'warn' : 'ok')}</td></tr>`).join('')}</tbody></table></div>`);
  $('#view').innerHTML = h;
  $('#view').querySelectorAll('[data-m]').forEach(r => r.onclick = () => fiche(D.parc.find(x => x.id === r.dataset.m)));
  mk('cDue', { type: 'bar', data: { labels: b.map(x => x[0]), datasets: [{ label: 'Machines', data: b.map(x => parc.filter(x[1]).length), backgroundColor: [C.bad, C.warn, C.gold, C.navy, '#C9D6E0'], borderRadius: 6 }] }, options: { maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: axes(v => v) } });
  const types = {}; parc.forEach(x => types[x.type] = (types[x.type] || 0) + 1);
  const tk = Object.keys(types).sort((a, b) => types[b] - types[a]);
  mk('cType', { type: 'doughnut', data: { labels: tk, datasets: [{ data: tk.map(t => types[t]), backgroundColor: [C.dark, C.navy, C.blue, C.gold, C.sky, '#C9D6E0', C.yellow, '#A9B7C3'], borderWidth: 2, borderColor: '#fff' }] }, options: { maintainAspectRatio: false, cutout: '60%', plugins: { legend: { position: 'right' } } } });
}
function fiche(x) {
  $('#drawerBody').innerHTML = `<h3>${x.modele}</h3><div class="muted">${x.id}, ${esc(x.type)}</div><dl class="kvl"><dt>Client</dt><dd>${esc(x.client)}</dd><dt>Site</dt><dd>${D.meta.sites.find(s => s.code === x.site).nom}</dd><dt>Heures moteur</dt><dd>${fmt(x.heures)} h</dd><dt>Usage moyen</dt><dd>${x.hpj} h par jour</dd><dt>Prochaine révision</dt><dd>${x.revision}, à ${fmt(x.prochaine)} h</dd><dt>Échéance</dt><dd>${x.reste < 0 ? 'dépassée de ' + fmt(-x.reste) + ' h' : 'dans ' + Math.round(x.jours) + ' jours'}</dd><dt>Garantie</dt><dd>jusqu’au ${dfr(x.garantie)} ${x.garantie.slice(0, 4)}</dd><dt>Kit de pièces</dt><dd>${x.kit ? 'en stock, réservé par l’agent' : 'à commander'}</dd></dl>
  <div class="card" style="margin-top:16px;background:#F7F9FB"><h2 style="display:flex;gap:8px;align-items:center">${ic('bot').replace('<svg', '<svg style="width:16px;height:16px"')}Proposition de l’agent atelier</h2><p class="sub" style="margin:6px 0 0">Ordre de travail préparé pour ${x.revision}, technicien du site ${D.meta.sites.find(s => s.code === x.site).nom}, ${x.kit ? 'kit réservé' : 'commande du kit lancée'}. Rendez-vous à confirmer avec le client.</p></div>`;
  $('#drawer').hidden = false;
}

/* ---------- vue : COFIMBA ---------- */
function vCofimba() {
  const k = K(), M12 = months12();
  const ctr = D.cofimba.contrats.filter(c => inSite(c.site));
  const st = {}; ctr.forEach(c => st[c.statut] = (st[c.statut] || 0) + 1);
  const ordre = ['À jour', 'Échéance cette semaine', 'Retard de 1 à 30 jours', 'Retard de plus de 30 jours'];
  const sem = D.cofimba.semaines;
  let h = `<div class="kpis">${kpi('calc', 'Encours financé', mf(k.encours), 'FCFA', dlt(k.encoursP ? pct(k.encours, k.encoursP) : null), PER().cmp)}${kpi('tractor', 'Contrats actifs', ctr.length, '', '', 'PME clientes')}${kpi('clock', 'Échéances cette semaine', fmt(sum(sem.slice(0, 1), w => sitesShown().reduce((s, x) => s + w[x.code], 0)), 1), 'M FCFA', '', '')}${kpi('alert', 'Contrats en retard', k.ctrRet, '', `<span class="${k.ctrRet ? 'down' : 'up'}">${mf(sum(ctr.filter(c => c.statut.startsWith('Retard')), c => c.restant))} FCFA d’encours</span>`, '')}</div>`;
  h += `<div class="grid g2">${card('Encours COFIMBA', '12 derniers mois, M FCFA, ensemble du portefeuille', cv('cEncours'))}${card('État des contrats', 'Nombre de contrats par statut', cv('cStat'))}</div>`;
  h += card('Contrats à suivre', 'Retards et échéances de la semaine en tête', `<div class="tbl-w"><table><thead><tr><th>Contrat</th><th>Client et machine</th><th>Site</th><th class="r">Capital restant</th><th class="r">Échéance</th><th>Statut</th></tr></thead><tbody>${ctr.sort((a, b) => ordre.indexOf(b.statut) - ordre.indexOf(a.statut)).slice(0, 14).map(c => `<tr><td><b>${c.id}</b><div class="muted">${c.duree} mois</div></td><td>${esc(c.client)}<div class="muted">${esc(c.machine)}</div></td><td>${D.meta.sites.find(s => s.code === c.site).nom}</td><td class="r">${fmt(c.restant, 1)} M</td><td class="r">${fmt(c.echeance, 2)} M<div class="muted">${dfr(c.prochaine)}</div></td><td>${tag(c.statut, stCls(c.statut))}</td></tr>`).join('')}</tbody></table></div>`);
  $('#view').innerHTML = h;
  const r = D.cofimba.mois.filter(x => M12.includes(x[0]));
  mk('cEncours', { type: 'bar', data: { labels: M12.map(ml), datasets: [{ type: 'line', label: 'Encours', data: r.map(x => x[1]), borderColor: C.dark, backgroundColor: 'rgba(20,56,82,.08)', fill: true, tension: .35, pointRadius: 0, yAxisID: 'y' }, { label: 'Nouveaux financements', data: r.map(x => x[2]), backgroundColor: C.gold, borderRadius: 4, yAxisID: 'y1' }, { label: 'Remboursé', data: r.map(x => x[3]), backgroundColor: '#C9D6E0', borderRadius: 4, yAxisID: 'y1' }] }, options: { maintainAspectRatio: false, plugins: { legend: legendTop, tooltip: tipM() }, scales: axes(null, { y1: { position: 'right', grid: nog, border: { display: false } } }) } });
  mk('cStat', { type: 'doughnut', data: { labels: ordre, datasets: [{ data: ordre.map(o => st[o] || 0), backgroundColor: [C.ok, C.gold, C.warn, C.bad], borderWidth: 2, borderColor: '#fff' }] }, options: { maintainAspectRatio: false, cutout: '62%', plugins: { legend: { position: 'right' } } } });
}

/* ---------- vue : agents ---------- */
function vAgents() {
  const N = NODES(K());
  let h = `<div class="card"><h2>Cinq agents IA travaillent déjà sur la chaîne de Neemba</h2><p class="sub" style="margin:4px 0 0">Chacun tient un maillon, lit les données du métier, prépare le travail et laisse la décision à l’équipe. Rien ne part chez un client sans validation.</p></div>`;
  h += `<div class="ag-grid">${D.agents.map(a => { const st = AG_STATE[a.id] || {}; const n = N.find(x => x.id === a.maillon); return `<div class="card ag-card"><div class="ag-top"><span class="ic">${ic(a.icone)}</span><div><b>${esc(a.nom)}</b><span>Maillon ${esc(n.nom.toLowerCase())}, Expert IA ${esc(a.expert)}</span></div></div>
    <span class="agb" style="border:0;padding:0;margin:0"><span class="on-b"><span class="pulse"></span>Agent actif</span></span>
    <p>${esc(a.role)}</p>
    <div class="ag-last"><b>Aujourd’hui ${esc(st.heure || a.heure)}</b> : ${esc(st.action || a.action)}</div>
    <div class="ag-last" style="display:flex;gap:18px">${n.m.map(m => `<div><b style="font-family:Poppins;font-size:15px">${m[0]}</b><div class="muted">${esc(m[1])}</div></div>`).join('')}</div>
    <div class="row-btn">${agentLink(a, 'pri')}<button class="btn" data-n="${a.maillon}">${ic('chain')}Voir le maillon</button></div></div>`; }).join('')}</div>`;
  $('#view').innerHTML = h;
  $('#view').querySelectorAll('[data-n]').forEach(b => b.onclick = () => { NODE = b.dataset.n; go('chaine'); });
}

/* ---------- navigation ---------- */
const R = { chaine: vChaine, lundi: vLundi, commercial: vCommercial, atelier: vAtelier, pieces: vPieces, parc: vParc, cofimba: vCofimba, agents: vAgents };
function render() {
  charts.forEach(c => c.destroy()); charts = [];
  const v = VIEWS.find(x => x.id === VIEW);
  $('#titre').textContent = v.nom;
  document.title = 'Neemba CI, ' + v.nom.toLowerCase();
  document.querySelectorAll('[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === VIEW));
  R[VIEW]();
}
function go(v) { VIEW = v; if (location.hash !== '#' + v) history.replaceState(null, '', '#' + v); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); const t = document.querySelector('.tabs-m .on'); if (t) t.scrollIntoView({ inline: 'center', block: 'nearest' }); }
function nav() {
  const k = K();
  $('#nav').innerHTML = VIEWS.map(v => v.sep ? `<div class="sep">${v.sep}</div>` : `<button data-v="${v.id}">${ic(v.ic)}${v.nom}${v.id === 'lundi' ? `<span class="badge-n">5</span>` : v.id === 'agents' ? `<span class="badge-n">${D.agents.length}</span>` : ''}</button>`).join('');
  $('#tabsM').innerHTML = VIEWS.filter(v => !v.sep).map(v => `<button data-v="${v.id}">${v.nom}</button>`).join('');
  document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => go(b.dataset.v));
}
function filters() {
  $('#fSite').innerHTML = '<option value="ALL">Les 3 sites</option>' + D.meta.sites.map(s => `<option value="${s.code}">${s.nom}</option>`).join('');
  const P = periods(); $('#fPer').innerHTML = Object.keys(P).map(k => `<option value="${k}">${P[k].nom}</option>`).join('');
  $('#fAct').innerHTML = '<option value="ALL">Toutes activités</option>' + D.meta.metiers.map(a => `<option value="${a.code}">${a.nom}</option>`).join('');
  const sync = () => { $('#fSite').value = F.site; $('#fPer').value = F.per; $('#fAct').value = F.act; };
  sync();
  $('#fSite').onchange = e => { F.site = e.target.value; render(); };
  $('#fPer').onchange = e => { F.per = e.target.value; render(); };
  $('#fAct').onchange = e => { F.act = e.target.value; render(); };
  $('#fReset').onclick = () => { F.site = 'ALL'; F.per = 'q'; F.act = 'ALL'; sync(); render(); };
}
/* état des pages d’agents : vérifié à la publication (champ en_ligne), aucune requête depuis la page */
function probeAgents() { D.agents.forEach(a => { AG_STATE[a.id] = { ok: !!a.en_ligne }; }); return Promise.resolve(); }
document.addEventListener('click', e => { if (e.target.closest('[data-close]')) $('#drawer').hidden = true; });
document.addEventListener('keydown', e => { if (e.key === 'Escape') $('#drawer').hidden = true; });

fetch('data/donnees.json?v=20261130a').then(r => r.json()).then(d => {
  D = d;
  probeAgents();
  const h = location.hash.slice(1); if (R[h]) VIEW = h;
  nav(); filters(); render();
  $('#liveTxt').textContent = D.agents.length + ' agents actifs';
});
})();
