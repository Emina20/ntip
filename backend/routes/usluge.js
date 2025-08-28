const express = require('express');
const router = express.Router();
const Usluge = require('../models/Usluge');

// GET sve usluge
router.get('/', (req, res) => {
  Usluge.getAll((err, rows) => {
    if (err) return res.status(500).json({ error: 'Greška pri dohvaćanju usluga.' });
    res.json(rows);
  });
});

// GET usluga po ID
router.get('/:id', (req, res) => {
  Usluge.getById(req.params.id, (err, row) => {
    if (err) return res.status(500).json({ error: 'Greška.' });
    if (!row) return res.status(404).json({ error: 'Nije pronađena.' });
    res.json(row);
  });
});

// POST nova usluga
router.post('/', (req, res) => {
  const { naziv, opis, cijena, trajanje_minuta } = req.body;
  if (!naziv || !cijena || !trajanje_minuta) {
    return res.status(400).json({ error: 'Nedostaju obavezna polja.' });
  }

  Usluge.create({ naziv, opis, cijena, trajanje_minuta }, (err, result) => {
    if (err) return res.status(500).json({ error: 'Greška pri dodavanju.' });
    res.status(201).json({ message: 'Usluga dodana.', id: result.id });
  });
});

// PUT update usluge
router.put('/:id', (req, res) => {
  Usluge.update(req.params.id, req.body, (err, result) => {
    if (err) return res.status(500).json({ error: 'Greška pri ažuriranju.' });
    res.json({ message: 'Usluga ažurirana.', changes: result.changes });
  });
});

// DELETE usluga
router.delete('/:id', (req, res) => {
  Usluge.delete(req.params.id, (err, result) => {
    if (err) return res.status(500).json({ error: 'Greška pri brisanju.' });
    res.json({ message: 'Usluga obrisana.', changes: result.changes });
  });
});

module.exports = router;
