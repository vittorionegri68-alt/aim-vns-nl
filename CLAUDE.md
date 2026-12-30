# CLAUDE.md: aim-vns-nl

## Progetto
AI'm by VNS, sito olandese
URL live: https://nl.aim-vns.com
Repo: github.com/vittorionegri68-alt/aim-vns-nl
Cartella locale: D:\AI-m_by_VNS\SITO\aim-vns-nl

## Stack
React 18 + Vite + Vercel + GitHub
Node: latest LTS | Package manager: npm

## Struttura critica
- index.html = shell Vite (schema.org, meta tag, GA4, pre-render, noscript) e unico entry point. Non esiste piu' nessun file sorgente separato: vedi la regola sotto
- public/resources/index.html = shell pagina resources, unico entry point anche qui
- src/ = tutto il contenuto visivo React/JSX (CTA, sezioni, componenti)
- App.jsx = entry point, aggiornare import se si rinomina un componente

## Regole obbligatorie (non derogabili)
- index.html e' l'unico entry point. I file index-IT.html, index-NL.html, index-EN.html e le loro copie in public/resources/ sono stati eliminati il 30/11/2026: erano dichiarati sorgente ma nessuno li aggiornava piu' da un mese (289 righe di diff su IT), mentre tutto il lavoro e i tre generatori scrivevano su index.html. Chi eseguiva il `cp` della vecchia procedura cancellava un mese di lavoro. Stessa pulizia gia' fatta su casa-cavour a giugno (commit e9cb5c5). Non reintrodurli
- MAI str_replace parziali su index.html per modifiche a mano: ricreare SEMPRE il file completo. Diverso il caso dei blocchi fra marcatori (BLOG-STATIC, BLOG-INDEX, FAQ-PRERENDER, FAQ-STATIC): quelli li riscrivono i generatori a ogni build e non si toccano a mano
- vercel.json sta nella ROOT del repo, mai in public/: Vercel legge solo quello in root. Verificato il 27/11/2026, finche' e' stato in public/ non veniva applicato e gli header di sicurezza erano assenti in produzione
- vercel.json: MAI un redirect della radice "/" verso un altro dominio dentro un sottodominio, perche' causa ERR_TOO_MANY_REDIRECTS. I redirect da path a path sullo stesso host sono ammessi anche sui sottodomini
- vercel.json: non mettere insieme permanent e statusCode nello stesso redirect, e non rimandare con un rewrite a index-XX.html, che la build di Vite non copia nel dist
- noscript: SEMPRE nel body dopo div#root, MAI nel head (Vite/parse5 rifiuta)
- GA4 senza cookie: Consent Mode v2 con analytics_storage 'denied', dichiarato PRIMA del tag che carica gtag.js. MAI client_storage ne' anonymize_ip: sono parametri di Universal Analytics, GA4 li ignora e il sito scrive i cookie _ga e _ga_<ID> (misurato in browser il 23/11/2026)
- MAI em dash in qualsiasi testo prodotto
- Schema Person: chiedere sempre nome e URL del gestore prima di scrivere
- File mancante: fermarsi e chiedere, non ricostruire da zero

## Autore dei commit (non derogabile)
L'email dell'autore deve essere `vittorionegri68@gmail.com`, l'indirizzo collegato all'account GitHub. Vercel blocca il deploy se l'email del commit non corrisponde a nessun account GitHub: misurato il 29/12/2026 sul repo della Suite, due deploy in stato BLOCKED con il messaggio "The deployment was blocked because the commit email info@aim-vns.com could not be matched to a GitHub account". `info@aim-vns.com` resta l'indirizzo di contatto del progetto, in fondo a questo file, ma non si usa come autore dei commit.

## Procedura deploy standard
```bash
npm install
npm run build
git status
git add <solo i file modificati, mai `git add .` o `-A`>
git commit -m "feat: descrizione modifica"
git push origin main
```
Vercel deploya automaticamente da main. La build locale va eseguita prima del push: la riga `build` lancia generate-blog-noscript.mjs, generate-blog-pages.mjs e generate-faq-static.mjs, che riscrivono index.html fra i marcatori. Committare anche index.html quando i generatori lo cambiano.

## Procedura git (se repo non collegato)
```bash
git config --global --add safe.directory D:/AI-m_by_VNS/SITO/aim-vns-nl
git config --global user.name "Vittorio Negri"
git config --global user.email "vittorionegri68@gmail.com"
git remote add origin https://github.com/vittorionegri68-alt/aim-vns-nl.git
git fetch origin
git update-ref refs/heads/main refs/remotes/origin/main
git symbolic-ref HEAD refs/heads/main
git reset HEAD
git branch --set-upstream-to=origin/main main
```

## File obbligatori (verificare prima di ogni deploy)
- index.html (shell Vite, unico entry point)
- public/robots.txt (due blocchi: visibilita' con Googlebot, Bingbot, OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User, Meta-WebIndexer, Meta-ExternalFetcher, MistralAI-Index, MistralAI-User, DuckAssistBot, Applebot, Amzn-SearchBot, Amzn-User; addestramento con GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, Meta-ExternalAgent, MistralAI-Training, Amazonbot, CCBot. Mai anthropic-ai ne' cohere-ai, token legacy senza effetto. Standard skill master-website-generator v4.8)
- public/sitemap.xml (no changefreq, no priority)
- public/llms.txt (con sezione AI Permissions)
- public/ai.txt
- vercel.json nella root del repo (headers di sicurezza, piu' i redirect ammessi dalla regola sopra)
- public/privacy.html

## Schema.org
Tipo: @graph unificato in index.html
Tipi inclusi: ProfessionalService + Person + WebSite + BreadcrumbList + FAQPage (10 domande GEO)
NON modificare schema senza leggere il documento di contesto aggiornato.

## GA4
ID: G-Y73KX5Z2DJ
Configurazione: Consent Mode v2 con ad_storage, ad_user_data, ad_personalization e
analytics_storage tutti 'denied', dichiarato prima del caricamento di gtag.js, piu'
allow_google_signals: false e allow_ad_personalization_signals: false nel config.
Effetto verificato in browser: nessun cookie scritto, ping con gcs=G100. Il prezzo e'
che il client id non persiste, quindi nessun riconoscimento dei visitatori che tornano.
Il blocco GA4 e' presente in due file: index.html e public/resources/index.html.
Vanno aggiornati tutti e due.
Finche' la configurazione resta questa il sito non scrive cookie e non serve il banner di consenso.
Se si aggiunge qualcosa che raccoglie informazioni sui visitatori (chat, pixel pubblicitari, mappe o
video incorporati, prenotazioni, oppure le statistiche complete con il riconoscimento di chi torna),
vanno rivalutati il banner e l'informativa in privacy.html, che deve descrivere quello che il sito fa
davvero: una dichiarazione falsa nell'informativa e' piu' grave del cookie in se'.

## Calendly
CTA principale: https://calendly.com/aim-vns-info/30min

## PDF resources
Percorso: public/assets/pdf/
- ai-zichtbaarheid-gids-deel1-nl.pdf
- ai-zichtbaarheid-gids-deel2-nl.pdf

## Vercel
Team ID: team_MBDCILrQ2mSTeCxO2UbjujfO
Connettore Claude attivo.

## Contatti progetto
Vittorio Negri | info@aim-vns.com | +31613078576
Sede: Steen van Ommerenstraat 14, 3861AW Nijkerk, NL
