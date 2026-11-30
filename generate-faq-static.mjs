// generate-faq-static.mjs — AI'm by VNS
// Allinea il nodo FAQPage del JSON-LD, il blocco FAQ del pre-render e quello del noscript di
// index.html alle domande di src/data/qanda.jsx, che resta l'unica fonte.
// Idempotente: rieseguirlo non duplica mai il contenuto.
// Agganciato al comando "build" di package.json, prima di vite build.
//
// Perche' esiste: la Q&A visibile e' React, quindi i crawler che non eseguono
// JavaScript non la leggono. Le uniche due superfici che leggono sono il
// JSON-LD e il noscript, e fino a oggi andavano aggiornate a mano.

import fs from "fs";

// --- CONFIGURAZIONE (identica nei tre repo) ---
const QANDA_FILE = "./src/data/qanda.jsx";
const INDEX_FILE = "./index.html";
const TITOLI_FAQ = ["Domande frequenti", "FAQ", "Veelgestelde vragen",
                    "Frequently asked questions"];
// Due posti, entrambi letti dai crawler: il blocco pre-render in div#root,
// che e' il percorso di scoperta, e il noscript, che resta come rete di
// sicurezza. Vanno riempiti tutti e due dallo stesso passaggio.
const COPPIE = [
  ["<!-- FAQ-PRERENDER-START -->", "<!-- FAQ-PRERENDER-END -->"],
  ["<!-- FAQ-STATIC-START -->", "<!-- FAQ-STATIC-END -->"],
];
// ----------------------------------------------

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function loadQanda(filePath) {
  const raw = fs.readFileSync(filePath, "utf8").replace(/^﻿/, "");
  const match = raw.match(/qanda\s*=\s*(\[[\s\S]*\])\s*;?\s*$/);
  if (!match) throw new Error("Impossibile trovare l'array qanda nel file " + filePath);
  const voci = new Function(`return ${match[1]};`)();
  const male = voci.filter((v) => !v || !v.q || !v.a);
  if (male.length) throw new Error(`${male.length} voci di qanda.jsx senza q oppure a`);
  return voci;
}

// Delimita un oggetto JSON nel testo partendo da una graffa aperta,
// saltando correttamente le stringhe e gli escape.
function fineOggetto(testo, inizio) {
  let prof = 0;
  for (let i = inizio; i < testo.length; i++) {
    const c = testo[i];
    if (c === '"') {
      i++;
      while (i < testo.length) {
        if (testo[i] === "\\") { i += 2; continue; }
        if (testo[i] === '"') break;
        i++;
      }
      continue;
    }
    if (c === "{") prof++;
    else if (c === "}") { prof--; if (prof === 0) return i + 1; }
  }
  return -1;
}

function aggiornaFaqPage(html, qanda) {
  const seg = '"@type": "FAQPage"';
  const pos = html.indexOf(seg);
  if (pos < 0) throw new Error("Nodo FAQPage non trovato nel JSON-LD di index.html");
  const inizio = html.lastIndexOf("{", pos);
  const fine = fineOggetto(html, inizio);
  if (fine < 0) throw new Error("Impossibile delimitare il nodo FAQPage");

  const vecchio = JSON.parse(html.slice(inizio, fine));
  const nodo = {
    "@type": "FAQPage",
    ...(vecchio["@id"] ? { "@id": vecchio["@id"] } : {}),
    mainEntity: qanda.map((v) => ({
      "@type": "Question",
      name: v.q,
      acceptedAnswer: { "@type": "Answer", text: v.a },
    })),
  };
  const rientro = " ".repeat(inizio - (html.lastIndexOf("\n", inizio) + 1));
  const testo = JSON.stringify(nodo, null, 2)
    .split("\n")
    .map((riga, i) => (i === 0 ? riga : rientro + riga))
    .join("\n");
  return html.slice(0, inizio) + testo + html.slice(fine);
}

function aggiornaBlocchi(html, qanda) {
  const blocco = qanda
    .map((v) => `      <h3>${escapeHtml(v.q)}</h3>\n      <p>${escapeHtml(v.a)}</p>`)
    .join("\n");
  let trovati = 0;
  for (const [START, END] of COPPIE) {
    if (!html.includes(START) || !html.includes(END)) continue;
    const a = html.lastIndexOf("\n", html.indexOf(START)) + 1;
    const b = html.indexOf(END) + END.length;
    const rientro = " ".repeat(html.indexOf(START) - a);
    const nuovo = `${rientro}${START}\n${blocco}\n${rientro}${END}`;
    html = html.slice(0, a) + nuovo + html.slice(b);
    trovati++;
  }
  if (trovati === 0) {
    throw new Error(
      "nessun blocco FAQ trovato in index.html: servono i marcatori " +
        "FAQ-PRERENDER-START/END dentro div#prerender, oppure FAQ-STATIC-START/END nel noscript"
    );
  }
  return { html, trovati };
}


const qanda = loadQanda(QANDA_FILE);
let html = fs.readFileSync(INDEX_FILE, "utf8");
html = aggiornaFaqPage(html, qanda);
const esito = aggiornaBlocchi(html, qanda);
fs.writeFileSync(INDEX_FILE, esito.html);

const misurate = qanda.filter((v) => v.misurata).length;
console.log(
  `FAQ statica aggiornata: ${qanda.length} domande nel FAQPage e in ${esito.trovati} blocco/i HTML` +
    (misurate ? ` (${misurate} misurate dal workflow N8N)` : "")
);
