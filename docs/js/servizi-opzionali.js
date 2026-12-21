/* Servizi opzionali che richiedono il consenso (cookie o tracciamento).
   Oggi nessuno: la pagina non mostra il banner e non salva nulla.

   Per aggiungerne uno, inserisci un oggetto nell'array, per esempio:
   {
     id: 'statistiche',
     name: 'Statistiche di visita',
     purpose: 'Conta le visite in forma aggregata. Fornitore: ...',
     load: () => { const s = document.createElement('script'); s.src = 'https://...'; document.head.append(s); }
   }
   Ricorda di aggiornare anche la CSP in index.html (aggiungendo l'host del servizio),
   l'informativa e il paragrafo "Servizi opzionali". load() parte solo dopo il consenso. */
window.SERVIZI_OPZIONALI = [];
