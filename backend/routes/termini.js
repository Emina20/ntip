const express = require('express');
const router = express.Router();
const Termini = require('../models/Termini');

const dozvoljeniStatusi = ['zakazano', 'otkazano', 'završeno'];

// GET all appointments
router.get('/', (req, res) => {
  Termini.getAll((err, termini) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Greška pri dohvaćanju termina' });
    }
    res.json(termini);
  });
});

// GET appointments by worker and date
router.get('/radnik/:radnik_id/datum/:datum', (req, res) => {
  Termini.getByDateAndWorker(req.params.radnik_id, req.params.datum, (err, termini) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Greška pri dohvaćanju termina' });
    }
    res.json(termini);
  });
});

// GET single appointment
router.get('/:id', (req, res) => {
  Termini.getById(req.params.id, (err, termin) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Greška pri dohvaćanju termina' });
    }
    if (!termin) {
      return res.status(404).json({ error: 'Termin nije pronađen' });
    }
    res.json(termin);
  });
});

// POST create new appointment
router.post('/', (req, res) => {
  const { korisnik_id, radnik_id, usluga_ids, datum, vrijeme, status = 'zakazano' } = req.body;

  // Validation
  if (!korisnik_id || !radnik_id || !usluga_ids || !datum || !vrijeme) {
    return res.status(400).json({ error: 'Sva obavezna polja moraju biti popunjena' });
  }

  if (!Array.isArray(usluga_ids)) {
    return res.status(400).json({ error: 'Usluge moraju biti niz ID-eva' });
  }

  if (usluga_ids.length === 0) {
    return res.status(400).json({ error: 'Morate odabrati barem jednu uslugu' });
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(datum)) {
    return res.status(400).json({ error: 'Neispravan format datuma (očekivano YYYY-MM-DD)' });
  }

  if (!/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(vrijeme)) {
    return res.status(400).json({ error: 'Neispravan format vremena (očekivano HH:mm)' });
  }

  if (!dozvoljeniStatusi.includes(status)) {
    return res.status(400).json({ error: 'Neispravan status termina' });
  }

  Termini.create(
    { korisnik_id, radnik_id, usluga_ids, datum, vrijeme, status },
    (err, result) => {
      if (err) {
        console.error('Database error:', err);
        if (err.message.includes('zauzet')) {
          return res.status(409).json({ error: err.message });
        }
        return res.status(500).json({ error: 'Greška pri kreiranju termina' });
      }
      res.status(201).json({ 
        ids: result.ids,
        korisnik_id,
        radnik_id,
        usluga_ids,
        datum,
        vrijeme,
        status
      });
    }
  );
});

// Ispravite PUT rutu na sljedeći način:
router.put('/:id', (req, res) => {
  const { korisnik_id, radnik_id, usluga_id, datum, vrijeme, status } = req.body;

  console.log('Primljeni podaci:', req.body); // Dodajte za debug

  // Validacija
  if (!korisnik_id || !radnik_id || !usluga_id || !datum || !vrijeme || !status) {
    console.log('Nedostaju obavezna polja:', req.body);
    return res.status(400).json({ 
      error: 'Sva obavezna polja moraju biti popunjena',
      received: req.body
    });
  }

  // Dodatna validacija formata
  const errors = [];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datum)) {
    errors.push('Neispravan format datuma (očekivano YYYY-MM-DD)');
  }
  if (!/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(vrijeme)) {
    errors.push('Neispravan format vremena (očekivano HH:mm)');
  }
  if (!['zakazano', 'otkazano', 'završeno'].includes(status)) {
    errors.push('Neispravan status termina');
  }

  if (errors.length > 0) {
    return res.status(400).json({ 
      error: 'Validacijske greške',
      details: errors
    });
  }

  Termini.update(
    req.params.id,
    { korisnik_id, radnik_id, usluga_id, datum, vrijeme, status },
    (err, result) => {
      if (err) {
        console.error('Greška u Termini.update:', err);
        return res.status(500).json({ 
          error: 'Greška pri ažuriranju termina',
          details: err.message
        });
      }
      if (result.changes === 0) {
        return res.status(404).json({ error: 'Termin nije pronađen' });
      }
      res.json({ 
        message: 'Termin uspješno ažuriran',
        updatedFields: { korisnik_id, radnik_id, usluga_id, datum, vrijeme, status }
      });
    }
  );
});

// DELETE appointment
router.delete('/:id', (req, res) => {
  Termini.delete(req.params.id, (err, result) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Greška pri brisanju termina' });
    }
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Termin nije pronađen' });
    }
    res.json({ message: 'Termin uspješno obrisan' });
  });
});

module.exports = router;