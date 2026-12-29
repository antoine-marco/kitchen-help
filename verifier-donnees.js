// Contrôle des données du carnet : node verifier-donnees.js . (depuis ce dossier). Identifiants, calories des deux versions, tags, saison.
const fs = require('fs');
const dir = process.argv[2];
const ING = Object.fromEntries(JSON.parse(fs.readFileSync(dir + '/ingredients.json', 'utf8')).map(i => [i.id, i]));
const R = JSON.parse(fs.readFileSync(dir + '/recettes.json', 'utf8'));
const CU = 'fr it jp cn tw th vn kr in id my hi mx us uk ch tr tn ma lb gr es ar pe re sn ml kh la'.split(' ');
const TYPES = ['pdj', 'plat', 'soupe', 'salade'];
// Mêmes règles que la page : version généreuse = ingrédients plus riches, plus de matière grasse, de fromage et de sucre.
const SCG = {st: 1.15, fa: 1.8, ch: 1.5, su: 1.5, nu: 1.5, cr: 1.3};
const errs = [], warn = [];
const nut = L => { const t = {k: 0, p: 0, g: 0, l: 0}; for (const [id, q] of L) { const I = ING[id]; for (const f of 'kpgl') t[f] += I[f] * q / 100; } for (const f of 'kpgl') t[f] = Math.round(t[f]); return t; };
function gen(r) {
  let L = r.L.map(x => x.slice());
  L = L.map(([id, q, n, a]) => {
    if (!q || r.gR === 0) return [id, q, n, a];
    const I = ING[id], nid = I.ri && ING[I.ri] ? I.ri : id, J = ING[nid], f = SCG[J.ro] || 1;
    let nq = q * f; if (J.ro === 'fa') nq = Math.max(nq, q + 4);
    if (J.pc && J.pc < 100 && f !== 1) nq = Math.max(1, Math.round(nq / J.pc)) * J.pc;
    return [nid, Math.round(nq), n, nid === id && nq === q ? a : undefined];
  });
  for (const [key, q, n] of r.G || []) {
    const [from, to] = key.includes('>') ? key.split('>') : [key, key];
    const i = L.findIndex(x => x[0] === from || (ING[from].ri && x[0] === ING[from].ri));
    if (i >= 0) { if (q === 0) L.splice(i, 1); else L[i] = [to, q, n || L[i][2]]; }
    else if (q) L.push([to, q, n]);
  }
  return L;
}
const ids = new Set();
const used = new Set();
const rows = [];
for (const r of R) {
  if (ids.has(r.id)) errs.push('doublon ' + r.id); ids.add(r.id);
  if (!TYPES.includes(r.t)) errs.push(r.id + ' type ' + r.t);
  if (!CU.includes(r.cu)) errs.push(r.id + ' cuisine ' + r.cu);
  if (!r.s || !r.s.length) errs.push(r.id + ' sans étapes');
  if (!(r.tm > 0)) errs.push(r.id + ' temps');
  for (const x of r.L) { if (!ING[x[0]]) errs.push(r.id + ' ingrédient inconnu ' + x[0]); else used.add(x[0]); if (ING[x[0]] && ING[x[0]].neg && x[1]) warn.push(r.id + ' quantité sur ingrédient négligeable ' + x[0]); if (ING[x[0]] && !ING[x[0]].neg && !x[1]) errs.push(r.id + ' quantité nulle ' + x[0]); if (x[1] === 0 && !x[3]) errs.push(r.id + ' quantité texte manquante ' + x[0]); }
  for (const [key] of r.G || []) for (const k of key.split('>')) { if (!ING[k]) errs.push(r.id + ' G inconnu ' + k); else used.add(k); }
  // Cuisson air fryer : étapes remplacées qui existent ; plat servi froid : 1 ou absent
  if (r.af && !(Array.isArray(r.af.s) && r.af.s.length && r.af.s.every(x => Number.isInteger(x[0]) && r.s[x[0]] != null && typeof x[1] === 'string' && x[1].length > 20) && r.af.s.some(x => /air fryer/i.test(x[1])))) errs.push(r.id + ' af mal formé');
  // Étapes détaillées (appli seulement) et leurs remplacements au air fryer
  if (!(Array.isArray(r.sl) && r.sl.length >= 3 && r.sl.every(x => typeof x === 'string' && x.length > 30 && x.length <= 340))) errs.push(r.id + ' : étapes détaillées absentes ou mal formées');
  else if (r.af ? !(Array.isArray(r.afl) && r.afl.length && r.afl.every(x => Number.isInteger(x[0]) && r.sl[x[0]] != null && typeof x[1] === 'string') && r.sl.every((x, j) => !/\bfour\b|enfourne/i.test(x) || r.afl.some(y => y[0] === j))) : r.afl) errs.push(r.id + ' : remplacements air fryer des étapes détaillées incomplets');
  if (r.froid != null && r.froid !== 1) errs.push(r.id + ' froid doit valoir 1');
  if (errs.length) continue;
  const E = nut(r.L), GL = gen(r), G = nut(GL);
  for (const x of GL) used.add(x[0]);
  const cats = new Set(r.L.map(x => ING[x[0]].c).filter(Boolean));
  const pr = ['vol', 'boeuf', 'porc', 'agneau', 'poisson', 'mer'].filter(c => cats.has(c));
  const nv = r.L.some(x => ING[x[0]].nv);
  const veg = !pr.length && !nv, vegan = veg && !['oeuf', 'lait', 'miel'].some(c => cats.has(c));
  const band = r.t === 'pdj' ? [380, 520] : [520, 760];
  if (!r.f && (E.k < band[0] || E.k > band[1])) warn.push(r.id + ' équilibrée ' + E.k + ' kcal hors ' + band.join('-'));
  const up = G.k / E.k - 1;
  if (up < 0.15) warn.push(r.id + ' généreuse seulement +' + Math.round(up * 100) + ' %');
  if (up > 0.7) warn.push(r.id + ' généreuse +' + Math.round(up * 100) + ' %');
  if (!pr.length && !veg) warn.push(r.id + ' ni viande ni poisson mais pas végé (sauce)');
  const off = m => r.L.filter(x => ING[x[0]].sm && x[1] >= 30 && !ING[x[0]].sm.includes(m)).map(x => x[0]);
  rows.push({id: r.id, t: r.t, cu: r.cu, k: E.k, p: E.p, g: E.g, l: E.l, kg: G.k, pr: pr.join('+') || (vegan ? 'vegan' : 'vege'), dec: off(12).join(','), jul: off(7).join(',')});
}
for (const id of Object.keys(ING)) if (!used.has(id) && !ING[id].x) warn.push('ingrédient inutilisé ' + id);
// Légumes en deux versions : noms, facteur, saison du frais, part perdue à l'épluchage
for (const i of Object.values(ING)) {
  if (i.w != null && !(i.w >= 0 && i.w < .9)) errs.push(i.id + ' w hors bornes');
  if (!i.alt) continue;
  const a = i.alt;
  if (typeof a.n !== 'string' || typeof a.d !== 'string') errs.push(i.id + ' alt sans nom');
  if (a.k != null && !(a.k > 0 && a.k < 5)) errs.push(i.id + ' alt.k hors bornes');
  if (a.sm != null && !(Array.isArray(a.sm) && a.sm.every(m => Number.isInteger(m) && m >= 1 && m <= 12))) errs.push(i.id + ' alt.sm mal formé');
  if (i.r === 'sg' && !a.sm) warn.push(i.id + ' surgelé sans saison pour sa version fraîche');
}
console.log('air fryer', R.filter(r => r.af).length, '· servies froides', R.filter(r => r.froid).length, '· légumes en deux versions', Object.values(ING).filter(i => i.alt).length);
console.log('ERREURS', errs.length); errs.forEach(e => console.log('  ' + e));
console.log('ALERTES', warn.length); warn.forEach(e => console.log('  ' + e));
const pad = (s, n) => String(s).padEnd(n);
for (const x of rows) console.log(pad(x.id, 22), pad(x.t, 6), pad(x.cu, 3), pad(x.k, 5), pad('P' + x.p, 5), pad('G' + x.g, 5), pad('L' + x.l, 5), pad('gen ' + x.kg, 9), pad(x.pr, 13), 'déc:' + (x.dec || 'ok'));
const cnt = (f) => rows.reduce((m, x) => (m[f(x)] = (m[f(x)] || 0) + 1, m), {});
const grp = c => ({fr: 'FR', it: 'IT'}[c] || ('jp cn tw th vn kr in id my hi'.split(' ').includes(c) ? 'AS' : 'MO'));
console.log('types', cnt(x => x.t));
console.log('cuisines (plats)', cnt(x => x.t === 'pdj' ? 'pdj' : grp(x.cu)));
console.log('protéines (plats)', cnt(x => x.t === 'pdj' ? 'pdj' : x.pr.split('+')[0]));
console.log('de saison en décembre', rows.filter(x => !x.dec).length, '/', rows.length, ' en juillet', rows.filter(x => !x.jul).length);
const avg = (t, f) => { const a = rows.filter(x => t.includes(x.t)); return Math.round(a.reduce((s, x) => s + x[f], 0) / a.length); };
console.log('moyenne pdj', avg(['pdj'], 'k'), 'plats', avg(['plat', 'soupe', 'salade'], 'k'), 'généreuse plats', avg(['plat', 'soupe', 'salade'], 'kg'));
