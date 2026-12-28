// generate-prezzi.mjs
// Unica sorgente dei prezzi: prezzi.json. Lo leggono sia le schede React sia
// questo generatore, che scrive gli stessi numeri nel pre-render e nello schema
// di index.html. Cosi' un prezzo si cambia in un posto solo e lo vede anche
// chi non esegue JavaScript, cioe' i motori AI.
import { readFileSync, writeFileSync } from 'node:fs';

const FILE = './index.html';
const INIZIO = '<!-- PREZZI-PRERENDER-START (generato da generate-prezzi.mjs, non modificare a mano) -->';
const FINE = '<!-- PREZZI-PRERENDER-END -->';

const listino = JSON.parse(readFileSync('./prezzi.json', 'utf8'));
let html = readFileSync(FILE, 'utf8');

// 1. Blocco visibile nel pre-render, subito dopo il paragrafo dei servizi.
const frase = listino.pacchetti.map((p) => p.prerender).join('. ') + '. '
  + listino.coda.replace('{lingua}', String(listino.linguaAggiuntiva));
const blocco = `${INIZIO}\n        <p>${listino.intro}. ${frase}</p>\n        ${FINE}`;

if (html.includes(INIZIO)) {
  html = html.replace(new RegExp(INIZIO.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[\\s\\S]*?' + FINE), blocco);
} else {
  // Prima esecuzione: il blocco va dopo il paragrafo che descrive i servizi.
  const ancora = html.indexOf(listino.ancora);
  if (ancora < 0) throw new Error(`pre-render: ancora ${listino.ancora} non trovata`);
  const fineParagrafo = html.indexOf('</p>', ancora) + '</p>'.length;
  html = html.slice(0, fineParagrafo) + '\n        ' + blocco + html.slice(fineParagrafo);
}

// 2. Prezzo dentro ogni Offer dello schema, riconosciuta dal nome.
for (const p of listino.pacchetti) {
  const spec = { '@type': 'PriceSpecification', minPrice: p.minPrice, priceCurrency: listino.valuta, valueAddedTaxIncluded: listino.ivaInclusa };
  if (p.ricorrenza) { spec['@type'] = 'UnitPriceSpecification'; spec.billingDuration = p.ricorrenza; }
  const riga = `"name": "${p.nome}",`;
  const i = html.indexOf(riga);
  if (i < 0) throw new Error(`schema: Offer "${p.nome}" non trovata`);
  const indentazione = html.slice(html.lastIndexOf('\n', i) + 1, i);
  const dopo = i + riga.length;
  const resto = html.slice(dopo);
  const gia = resto.match(/^\n\s*"priceSpecification": \{[^\n]*\},/);
  html = html.slice(0, dopo) + (gia ? resto.slice(gia[0].length) : resto);
  html = html.slice(0, dopo) + `\n${indentazione}"priceSpecification": ${JSON.stringify(spec)},` + html.slice(dopo);
}

// 3. Rete di sicurezza: lo schema deve restare JSON valido con i prezzi giusti.
const apertura = html.indexOf('<script type="application/ld+json">');
const grafo = JSON.parse(html.slice(html.indexOf('>', apertura) + 1, html.indexOf('</script>', apertura)));
const offerte = JSON.stringify(grafo).match(/"minPrice":\d+/g) || [];
if (offerte.length !== listino.pacchetti.length) throw new Error('schema: prezzi non scritti su tutte le offerte');

writeFileSync(FILE, html);
console.log(`Prezzi aggiornati in ${FILE}: ${listino.pacchetti.map((p) => p.nome + ' ' + p.minPrice).join(', ')}`);
