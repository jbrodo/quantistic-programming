# Quantistic programming

Esempi eseguibili per imparare a programmare un processore quantistico con
[Qiskit](https://www.ibm.com/quantum/qiskit), dal primo circuito fino a un
algoritmo ibrido e all'esecuzione su hardware IBM reale.

Guida teorica di accompagnamento (concetti, framework, servizi cloud):
[Programmare un processore quantistico](https://claude.ai/artifact/K24NiTScfdaMfwwfyA7ztC).

## Corso interattivo

La cartella `docs/` contiene una pagina divulgativa in sei lezioni (qubit, gate,
entanglement, Grover, hardware reale, primo programma) con animazioni
[anime.js](https://animejs.com). Per vederla in locale:

```bash
cd docs && python -m http.server 8000   # poi apri http://localhost:8000
```

Per pubblicarla con GitHub Pages: Settings → Pages → branch `main`, cartella `/docs`.

Font (Inter, Space Grotesk, licenza SIL OFL 1.1) e anime.js (licenza MIT) sono
inclusi nella cartella, con i file di licenza: la pagina non contatta siti esterni
e non usa cookie. Se in futuro si aggiungono servizi opzionali (per esempio
statistiche), vanno registrati in `docs/js/servizi-opzionali.js` e il loro host va
aggiunto alla Content-Security-Policy in `docs/index.html`: il banner di consenso
compare solo allora, il servizio parte solo dopo l'accettazione e la scelta scade
dopo 6 mesi.

## Installazione

```bash
python -m venv .venv
source .venv/bin/activate          # su Windows: .venv\Scripts\activate
pip install -r requirements.txt
pip install -r requirements-braket.txt   # opzionale, solo per l'esempio 7
```

## Esempi

| File | Cosa mostra | Dove gira |
| --- | --- | --- |
| `esempi/01_stato_bell.py` | Sovrapposizione ed entanglement su 2 qubit | Simulatore locale |
| `esempi/02_ghz.py` | Entanglement su N qubit (`python esempi/02_ghz.py 8`) | Simulatore locale |
| `esempi/03_teletrasporto.py` | Teletrasporto di uno stato con una coppia di Bell | Simulatore locale |
| `esempi/04_grover.py` | Ricerca di Grover su 3 qubit (`python esempi/04_grover.py 110`) | Simulatore locale |
| `esempi/05_vqe.py` | VQE: energia della molecola H2 con ottimizzatore classico | Simulatore locale |
| `esempi/06_esegui_su_ibm.py` | Stato di Bell su un vero processore IBM | IBM Quantum (piano Open gratuito) |
| `esempi/07_braket_locale.py` | Stesso circuito con l'SDK di Amazon Braket | Simulatore locale Braket |

Ogni file si esegue con `python esempi/<nome>.py` e stampa il circuito e il risultato.

## Eseguire su hardware reale (IBM)

1. Crea un account gratuito su [IBM Quantum Platform](https://quantum.cloud.ibm.com).
2. Genera una API key e copia il CRN della tua istanza.
3. Esporta le credenziali come variabili d'ambiente, senza scriverle nel codice:

   ```bash
   export IBM_QUANTUM_TOKEN="la-tua-api-key"
   export IBM_QUANTUM_INSTANCE="crn:v1:..."
   python esempi/06_esegui_su_ibm.py
   ```

Sull'hardware vedrai anche qualche esito `01` o `10`: è il rumore del dispositivo.

## Test

```bash
pytest -q
```

I test controllano sul simulatore che ogni esempio dia il risultato atteso
(stato di Bell, teletrasporto fedele, Grover sopra l'85%, VQE entro 1 mHa dal valore esatto).
L'esempio 6 non è coperto dai test perché richiede un account IBM.

## Licenze

- Codice (esempi, test, script della pagina): [MIT](LICENSE)
- Testi della pagina in `docs/`: [CC BY-SA 4.0](docs/LICENSE-contenuti.md)
- Font e anime.js: licenze originali incluse in `docs/fonts/` e `docs/vendor/`
