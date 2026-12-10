// balicek s databazi
const jsondb = require('simple-json-db');
const db = new jsondb('./data/maily.json');

// inicializace databaze mailu prazdnym seznamem
if(!db.has('maily')) {
    db.set('maily', []);
    db.sync();
}

// balicek s aplikaci
const express = require('express');
const app = express();
const port = 8000;

// hostovani klientske casti aplikace
app.use(express.static('public'));
// DULEZITE - povoleny prijem JSON dat
app.use(express.json());

function updateSubscription(req, res, subscribe) {
    const rawAddress = req.body && req.body.adresa;
    if (typeof rawAddress !== 'string') {
        return res.status(400).json({ message: 'Zadejte platnou e-mailovou adresu.' });
    }

    const address = rawAddress.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
        return res.status(400).json({ message: 'Zadejte platnou e-mailovou adresu.' });
    }

    const addresses = db.get('maily');
    const existingIndex = addresses.findIndex(
        savedAddress => typeof savedAddress === 'string'
            && savedAddress.trim().toLowerCase() === address
    );
    let message;

    if (subscribe && existingIndex === -1) {
        addresses.push(address);
        message = 'E-mail byl přihlášen k odběru.';
    } else if (subscribe) {
        message = 'Tento e-mail už je přihlášen k odběru.';
    } else if (existingIndex !== -1) {
        addresses.splice(existingIndex, 1);
        message = 'E-mail byl odhlášen z odběru.';
    } else {
        message = 'Tento e-mail nebyl přihlášen k odběru.';
    }

    db.set('maily', addresses);
    db.sync();
    res.json({ message, addresses });
}

app.post('/subscribe', (req, res) => updateSubscription(req, res, true));
app.post('/unsubscribe', (req, res) => updateSubscription(req, res, false));

// spusteni aplikace
app.listen(port, () => {
  console.log(`Server běží na http://localhost:${port}`);
});
