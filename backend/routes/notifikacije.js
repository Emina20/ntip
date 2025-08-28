const express = require('express');
const router = express.Router();
const Notifikacije = require('../models/Notifikacije');

// GET sve notifikacije
router.get('/', (req, res) => {
  Notifikacije.getAll((err, rows) => {
    if (err) return res.status(500).json({ error: 'Greška pri dohvaćanju notifikacija.' });
    res.json(rows);
  });
});

// GET notifikacija po ID
router.get('/:id', (req, res) => {
  Notifikacije.getById(req.params.id, (err, row) => {
    if (err) return res.status(500).json({ error: 'Greška pri dohvaćanju notifikacije.' });
    if (!row) return res.status(404).json({ error: 'Notifikacija nije pronađena.' });
    res.json(row);
  });
});

// POST nova notifikacija
router.post('/', (req, res) => {
  const { korisnik_id, naslov, poruka, status, datum_vrijeme } = req.body;
  if (!korisnik_id || !naslov || !poruka) {
    return res.status(400).json({ error: 'Nedostaju obavezna polja.' });
  }

  Notifikacije.create({ korisnik_id, naslov, poruka, status, datum_vrijeme }, (err, result) => {
    if (err) return res.status(500).json({ error: 'Greška pri dodavanju notifikacije.' });
    res.status(201).json({ message: 'Notifikacija dodana.', id: result.id });
  });
});

// PUT označi kao pročitano
router.put('/:id/procitano', (req, res) => {
  Notifikacije.markAsRead(req.params.id, (err, result) => {
    if (err) return res.status(500).json({ error: 'Greška pri ažuriranju notifikacije.' });
    res.json({ message: 'Notifikacija označena kao pročitana.', changes: result.changes });
  });
});

// DELETE notifikacija
router.delete('/:id', (req, res) => {
  Notifikacije.delete(req.params.id, (err, result) => {
    if (err) return res.status(500).json({ error: 'Greška pri brisanju notifikacije.' });
    res.json({ message: 'Notifikacija obrisana.', changes: result.changes });
  });
});
function slanjePodsjetnika() {
  const naredniDan = new Date();
  naredniDan.setDate(naredniDan.getDate() + 1);
  const start = naredniDan.toISOString().slice(0,10) + "T00:00:00";
  const end = naredniDan.toISOString().slice(0,10) + "T23:59:59";

  const sql = `
    SELECT t.id, t.korisnik_id, t.datum_vrijeme, u.naziv
    FROM termini t
    JOIN usluge u ON t.usluga_id = u.id
    WHERE t.datum_vrijeme BETWEEN ? AND ? AND t.status = 'zakazano'
  `;

  db.all(sql, [start, end], (err, termini) => {
    if (err) {
      console.error("Greška pri dohvaćanju termina za podsjetnik:", err);
      return;
    }

    termini.forEach(termin => {
      const poruka = `Podsjetnik: Imate termin za uslugu "${termin.naziv}" zakazan za ${termin.datum_vrijeme}.`;
      Notifikacije.create({
        korisnik_id: termin.korisnik_id,
        naslov: "Podsjetnik termina",
        poruka,
        status: "nepročitano",
        datum_vrijeme: new Date().toISOString()
      }, (err) => {
        if (err) console.error("Greška pri kreiranju podsjetnika:", err);
      });
    });
  });
}

module.exports = router;
