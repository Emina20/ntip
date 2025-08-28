const express = require('express');
const router = express.Router();
const Statistika = require('../models/Statistika');

router.get('/ukupno-termina', (req, res) => {
  Statistika.ukupnoTermina((err, row) => {
    if (err) {
      console.error('Greška (ukupno-termina):', err);
      return res.status(500).json({ error: 'Greška pri dohvaćanju statistike.' });
    }
    res.json(row || {});
  });
});

router.get('/zavrseni-termini', (req, res) => {
  Statistika.zavrseniTermini((err, row) => {
    if (err) {
      console.error('Greška (zavrseni-termini):', err);
      return res.status(500).json({ error: 'Greška pri dohvaćanju statistike.' });
    }
    res.json(row || {});
  });
});

router.get('/prosjecna-ocjena', (req, res) => {
  const radnik_id = parseInt(req.query.radnik_id);
  if (isNaN(radnik_id)) {
    return res.status(400).json({ error: 'Neispravan ili nedostaje radnik_id.' });
  }
  Statistika.prosjecnaOcjena(radnik_id, (err, row) => {
    if (err) {
      console.error('Greška (prosjecna-ocjena):', err);
      return res.status(500).json({ error: 'Greška pri dohvaćanju statistike.' });
    }
    res.json(row || {});
  });
});

router.get('/ukupni-prihod', (req, res) => {
  Statistika.ukupniPrihod((err, row) => {
    if (err) {
      console.error('Greška (ukupni-prihod):', err);
      return res.status(500).json({ error: 'Greška pri dohvaćanju statistike.' });
    }
    res.json(row || {});
  });
});

module.exports = router;
