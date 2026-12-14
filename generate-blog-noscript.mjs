// generate-blog-noscript.mjs: AI'm by VNS
// Genera HTML statico dagli articoli attivi di src/data/posts.jsx e lo inserisce
// nel blocco <noscript> di index.html, tra i marcatori BLOG-STATIC-START/END.
// Idempotente: rieseguirlo non duplica mai il contenuto.
// Agganciato al comando "build" di package.json:
//   "build": "node generate-blog-noscript.mjs && vite build"

import fs from "fs";

// --- CONFIGURAZIONE (questo repo) ---
const POSTS_FILE = "./src/data/posts.jsx";
const INDEX_FILE = "./index.html";
const LOCALE = "nl-NL";
// ------------------------------------

// slugify identica a quella di generate-blog-pages.mjs: i link del noscript
// devono puntare esattamente ai file generati in public/post/.
function slugify(id) {
  return String(id)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Link interni [[etichetta|id-articolo]]: stessa regex di generate-blog-pages.mjs,
// cosi' il noscript punta agli stessi file generati in public/post/.
const INTERNAL_LINK_RE = /\[\[([^\]|]+)\|([^\]]+)\]\]/g;

function renderParagraphWithLinks(testo, idToSlug) {
  let result = "";
  let lastIndex = 0;
  let match;
  INTERNAL_LINK_RE.lastIndex = 0;
  while ((match = INTERNAL_LINK_RE.exec(testo)) !== null) {
    const [full, label, targetId] = match;
    result += escapeHtml(testo.slice(lastIndex, match.index));
    const slug = idToSlug.get(targetId);
    if (!slug) {
      throw new Error(
        `generate-blog-noscript: link interno verso id "${targetId}" non trovato tra gli articoli attivi (etichetta: "${label}"). Correggere l'id in src/data/posts.jsx.`
      );
    }
    result += `<a href="/post/${slug}.html">${escapeHtml(label)}</a>`;
    lastIndex = match.index + full.length;
  }
  result += escapeHtml(testo.slice(lastIndex));
  return result;
}

// Marcatori dell'indice del blog dentro il blocco pre-render (div#prerender).
const INDEX_START_MARKER = "<!-- BLOG-INDEX-START (generato automaticamente da generate-blog-noscript.mjs, non modificare a mano) -->";
const INDEX_END_MARKER = "<!-- BLOG-INDEX-END -->";
const BLOG_TITLE = "Blogartikelen";

const READ_LABEL = "Lees het volledige artikel";

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function loadPosts(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  // Tollera "export const posts = [...]" (senza ;) e "posts = [...];".
  const match = raw.match(/posts\s*=\s*(\[[\s\S]*\])\s*;?\s*$/);
  if (!match) {
    throw new Error("Impossibile trovare l'array posts nel file " + filePath);
  }
  return new Function(`return ${match[1]};`)();
}

function renderPost(post, locale, idToSlug) {
  const dateFormatted = new Date(post.data).toLocaleDateString(locale, {
    day: "numeric", month: "long", year: "numeric"
  });

  const body = post.contenuto.map((blocco) => {
    if (blocco.tipo === "paragrafo") return `<p>${renderParagraphWithLinks(blocco.testo, idToSlug)}</p>`;
    if (blocco.tipo === "titoletto") return `<h3>${escapeHtml(blocco.testo)}</h3>`;
    if (blocco.tipo === "link") {
      const label = blocco.etichetta ? escapeHtml(blocco.etichetta) : escapeHtml(blocco.testo);
      return `<p><a href="${escapeHtml(blocco.testo)}">${label}</a></p>`;
    }
    return "";
  }).join("\n          ");

  return `
        <article>
          <h2>${escapeHtml(post.titolo)}</h2>
          <time datetime="${escapeHtml(post.data)}">${dateFormatted}</time>
          <p>${escapeHtml(post.sommario)}</p>
          ${body}
          <p><a href="/post/${slugify(post.id)}.html">${escapeHtml(READ_LABEL)}</a></p>
        </article>`;
}

// Indice del blog per il blocco pre-render dentro div#root. E' l'unico punto in
// cui un crawler che non esegue JavaScript trova un link verso le pagine
// /post/: non rimuoverlo e non spostarlo dentro <noscript>.
function renderIndex(posts, locale) {
  const items = posts.map((post) => {
    const dateFormatted = new Date(post.data).toLocaleDateString(locale, {
      day: "numeric", month: "long", year: "numeric"
    });
    return [
      `        <li>`,
      `          <a href="/post/${slugify(post.id)}.html">${escapeHtml(post.titolo)}</a>`,
      `          <time datetime="${escapeHtml(post.data)}">${escapeHtml(dateFormatted)}</time>`,
      `        </li>`,
    ].join("\n");
  }).join("\n");

  return [
    `        <h2>${escapeHtml(BLOG_TITLE)}</h2>`,
    `        <ul>`,
    items,
    `        </ul>`,
  ].join("\n");
}

function main() {
  const posts = loadPosts(POSTS_FILE).filter((p) => p.attivo === true);
  const idToSlug = new Map(posts.map((p) => [p.id, slugify(p.id)]));
  const html = posts.map((p) => renderPost(p, LOCALE, idToSlug)).join("\n");

  const indexHtml = fs.readFileSync(INDEX_FILE, "utf8");
  const startMarker = "<!-- BLOG-STATIC-START -->";
  const endMarker = "<!-- BLOG-STATIC-END -->";

  const startIdx = indexHtml.indexOf(startMarker);
  const endIdx = indexHtml.indexOf(endMarker);

  if (startIdx === -1 || endIdx === -1) {
    throw new Error(
      `Marcatori ${startMarker} / ${endMarker} non trovati in ${INDEX_FILE}. ` +
      `Vanno aggiunti una volta dentro il blocco <noscript> esistente.`
    );
  }

  const before = indexHtml.slice(0, startIdx + startMarker.length);
  const after = indexHtml.slice(endIdx);
  let updated = `${before}\n${html}\n        ${after}`;

  // Secondo blocco: l'indice del blog dentro il pre-render. Prima era una lista
  // mantenuta a mano dentro NAV-STATIC, quindi un articolo nuovo restava senza
  // link crawlabile finche qualcuno non se ne ricordava.
  const idxStart = updated.indexOf(INDEX_START_MARKER);
  const idxEnd = updated.indexOf(INDEX_END_MARKER);

  if (idxStart === -1 || idxEnd === -1) {
    throw new Error(
      `Marcatori BLOG-INDEX-START / BLOG-INDEX-END non trovati in ${INDEX_FILE}. ` +
      `L'indice del blog dentro div#prerender e' l'unico link crawlabile verso le ` +
      `pagine /post/: ripristinare i marcatori nel blocco pre-render.`
    );
  }
  if (idxEnd < idxStart) {
    throw new Error(
      `In ${INDEX_FILE} il marcatore BLOG-INDEX-END precede BLOG-INDEX-START: correggere l'ordine.`
    );
  }

  updated =
    updated.slice(0, idxStart + INDEX_START_MARKER.length) +
    `\n${renderIndex(posts, LOCALE)}\n        ` +
    updated.slice(idxEnd);

  fs.writeFileSync(INDEX_FILE, updated, "utf8");
  console.log(`OK: ${posts.length} articoli attivi nel noscript e nell'indice pre-render di ${INDEX_FILE} (locale ${LOCALE})`);
}

main();
