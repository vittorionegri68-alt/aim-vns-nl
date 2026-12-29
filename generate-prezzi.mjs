// generate-prezzi.mjs
// Unica sorgente dei prezzi: prezzi.json. Lo leggono sia le schede React sia
// questo generatore, che scrive gli stessi numeri nel pre-render e nello schema
// di ogni pagina lingua. Cosi' un prezzo si cambia in un posto solo e lo vede
// anche chi non esegue JavaScript, cioe' i motori AI.
//
// DA ADATTARE: niente. Tutto quello che cambia da sito a sito sta in prezzi.json,
// compreso l'elenco delle pagine e l'ancora dopo cui inserire il blocco.
import { readFileSync, writeFileSync } from 'node:fs';

const INIZIO = '<!-- PREZZI-PRERENDER-START (generato da generate-prezzi.mjs, non modificare a mano) -->';
const FINE = '<!-- PREZZI-PRERENDER-END -->';
const fuga = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const listino = JSON.parse(readFileSync('./prezzi.json', 'utf8'));
const pagine = listino.pagine && listino.pagine.length ? listino.pagine : ['index.html'];

for (const pagina of pagine) {
  let html = readFileSync(pagina, 'utf8');

  // 1. Blocco visibile nel pre-render, subito dopo l'ancora dichiarata.
  const frase = listino.pacchetti.map((p) => p.prerender).join('. ') + '. '
    + listino.coda.replace('{lingua}', String(listino.linguaAggiuntiva));
  const blocco = `${INIZIO}\n        <p>${listino.intro}. ${frase}</p>\n        ${FINE}`;

  if (html.includes(INIZIO)) {
    html = html.replace(new RegExp(fuga(INIZIO) + '[\\s\\S]*?' + fuga(FINE)), blocco);
  } else {
    const ancora = html.indexOf(listino.ancora);
    if (ancora < 0) throw new Error(`${pagina}: ancora ${listino.ancora} non trovata nel pre-render`);
    const fineParagrafo = html.indexOf('</p>', ancora) + '</p>'.length;
    html = html.slice(0, fineParagrafo) + '\n        ' + blocco + html.slice(fineParagrafo);
  }

  // 2. Prezzo dentro ogni Offer dello schema, riconosciuta dal nome.
  for (const p of listino.pacchetti) {
    const spec = { '@type': 'PriceSpecification', minPrice: p.minPrice, priceCurrency: listino.valuta, valueAddedTaxIncluded: listino.ivaInclusa };
    if (p.ricorrenza) { spec['@type'] = 'UnitPriceSpecification'; spec.billingDuration = p.ricorrenza; }
    const riga = `"name": "${p.nome}",`;
    const i = html.indexOf(riga);
    if (i < 0) throw new Error(`${pagina}: Offer "${p.nome}" non trovata nello schema`);
    const indentazione = html.slice(html.lastIndexOf('\n', i) + 1, i);
    const dopo = i + riga.length;
    const resto = html.slice(dopo);
    const gia = resto.match(/^\n\s*"priceSpecification": \{[^\n]*\},/);
    html = html.slice(0, dopo) + (gia ? resto.slice(gia[0].length) : resto);
    html = html.slice(0, dopo) + `\n${indentazione}"priceSpecification": ${JSON.stringify(spec)},` + html.slice(dopo);
  }

  // 3. Rete di sicurezza: lo schema deve restare JSON valido con i prezzi giusti.
  const apertura = html.indexOf('<script type="application/ld+json">');
  if (apertura < 0) throw new Error(`${pagina}: blocco JSON-LD non trovato`);
  const grafo = JSON.parse(html.slice(html.indexOf('>', apertura) + 1, html.indexOf('</script>', apertura)));
  const scritti = (JSON.stringify(grafo).match(/"minPrice":\d+/g) || []).length;
  if (scritti !== listino.pacchetti.length) throw new Error(`${pagina}: prezzi scritti su ${scritti} offerte su ${listino.pacchetti.length}`);

  writeFileSync(pagina, html);
  console.log(`Prezzi aggiornati in ${pagina}: ${listino.pacchetti.map((p) => p.nome + ' ' + p.minPrice).join(', ')}`);
}
