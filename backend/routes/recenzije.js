const express = require('express');
const router = express.Router();
const Recenzije = require('../models/Recenzije');

// GET sve recenzije
router.get('/', (req, res) => {
  Recenzije.getAll((err, rows) => {
    if (err) return res.status(500).json({ error: 'Greška pri dohvaćanju recenzija.' });
    res.json(rows);
  });
});

// GET recenzija po ID
router.get('/:id', (req, res) => {
  Recenzije.getById(req.params.id, (err, row) => {
    if (err) return res.status(500).json({ error: 'Greška pri dohvaćanju recenzije.' });
    if (!row) return res.status(404).json({ error: 'Recenzija nije pronađena.' });
    res.json(row);
  });
});

// POST nova recenzija
router.post('/', (req, res) => {
  const { korisnik_id, radnik_id, ocjena, komentar, datum } = req.body;
  if (!korisnik_id || !radnik_id || !ocjena) {
    return res.status(400).json({ error: 'Nedostaju obavezna polja.' });
  }
  const datumRecenzije = datum || new Date().toISOString().split('T')[0];

  Recenzije.create({ korisnik_id, radnik_id, ocjena, komentar, datum: datumRecenzije }, (err, result) => {
    if (err) return res.status(500).json({ error: 'Greška pri dodavanju recenzije.' });
    res.status(201).json({ message: 'Recenzija dodana.', id: result.id });
  });
});

// PUT update recenzije
router.put('/:id', (req, res) => {
  Recenzije.update(req.params.id, req.body, (err, result) => {
    if (err) return res.status(500).json({ error: 'Greška pri ažuriranju recenzije.' });
    res.json({ message: 'Recenzija ažurirana.', changes: result.changes });
  });
});

// DELETE recenzija
router.delete('/:id', (req, res) => {
  Recenzije.delete(req.params.id, (err, result) => {
    if (err) return res.status(500).json({ error: 'Greška pri brisanju recenzije.' });
    res.json({ message: 'Recenzija obrisana.', changes: result.changes });
  });
});

module.exports = router;
