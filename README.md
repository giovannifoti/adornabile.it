# Adornabile Handmade

Ecommerce boutique per **Adornabile Handmade**, un catalogo online dedicato a bouquet in cera profumata, palette floreali e creazioni personalizzate.

Il progetto nasce per trasformare un catalogo artigianale in un'esperienza digitale curata: elegante da sfogliare, semplice da acquistare e pronta a raccogliere ordini reali.

<p>
  <a href="https://adornabile.it">Visita il sito</a>
</p>

<img src="public/assets/catalog/essenza-pura-1.jpeg" alt="Anteprima del catalogo Adornabile Handmade" width="100%">

## Cosa Offre

- Catalogo prodotti responsive con immagini, descrizioni, prezzi e disponibilità.
- Schede prodotto con media gallery, varianti e dettagli di personalizzazione.
- Sezione palette con anteprime dedicate per neutra, rosa, verde salvia e azzurra.
- Carrello persistente e checkout guidato.
- Raccolta dati di spedizione, dedica, confezione premium e topper a tema.
- Pagamento tramite Stripe Checkout.
- Area riservata per consultare gli ordini ricevuti.
- Contatto WhatsApp integrato per richieste rapide e ordini assistiti.

## Perché È Interessante

Questo progetto unisce **design, prodotto e sviluppo full stack leggero** in un'unica piattaforma pubblicata online. Non è solo una vetrina: è un piccolo ecommerce funzionante, pensato per un brand reale e costruito con attenzione al tono visivo, alla conversione e alla gestione operativa.

Il lavoro mette in evidenza competenze su:

- progettazione di interfacce moderne per prodotti artigianali;
- sviluppo frontend con React e TypeScript;
- integrazione di pagamenti online con Stripe;
- funzioni serverless per checkout, webhook e ordini;
- deploy su Netlify;
- gestione sicura delle variabili ambiente;
- ottimizzazione dell'esperienza mobile.

## Stack Tecnico

- **React**
- **TypeScript**
- **Vite**
- **Stripe Checkout**
- **Netlify Functions**
- **Netlify Blobs**
- **Lucide React**

## Architettura

Il frontend è una single page application Vite. Le operazioni sensibili, come creazione del pagamento, gestione webhook e lettura degli ordini, sono eseguite lato server tramite funzioni Netlify.

Le chiavi private e le credenziali non sono incluse nel repository: il progetto usa variabili ambiente per mantenere separate configurazione pubblica e dati riservati.

## Sviluppo Locale

```bash
npm install
npm run server
```

Il sito locale viene servito su:

```text
http://localhost:4173
```

## Contatti

Sono aperto a collaborazioni, progetti ecommerce, landing page, cataloghi digitali e strumenti web su misura.

Per vedere il progetto in produzione: [adornabile.it](https://adornabile.it)

Per contattarmi, puoi farlo dal mio profilo GitHub o attraverso i canali presenti sul sito.
