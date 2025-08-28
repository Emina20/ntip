const express = require('express');
const router = express.Router();
const Korisnici = require('../models/Korisnici');
const jwt = require('jsonwebtoken');

// GET svi korisnici
router.get('/', (req, res) => {
  Korisnici.getAll((err, rows) => {
    if (err) return res.status(500).json({ error: 'Greška pri dohvaćanju korisnika.' });
    res.json(rows);
  });
});

// GET korisnik po ID
router.get('/:id', (req, res) => {
  const id = req.params.id;
  Korisnici.getById(id, (err, row) => {
    if (err) return res.status(500).json({ error: 'Greška pri dohvaćanju korisnika.' });
    if (!row) return res.status(404).json({ error: 'Korisnik nije pronađen.' });
    res.json(row);
  });
});

// POST novi korisnik
router.post('/', (req, res) => {
  const { ime, prezime, email, lozinka, telefon, uloga } = req.body;

  if (!ime || !prezime || !email || !lozinka || !uloga) {
    return res.status(400).json({ error: 'Nedostaju obavezna polja.' });
  }

  Korisnici.create({ ime, prezime, email, lozinka, telefon, uloga }, (err, result) => {
    if (err) {
      if (err.message.includes('UNIQUE constraint failed')) {
        return res.status(400).json({ error: 'Email već postoji.' });
      }
      return res.status(500).json({ error: 'Greška pri dodavanju korisnika.' });
    }

    res.status(201).json({
      message: 'Korisnik uspješno dodan.',
      id: result.id,
    });
  });
});
router.post('/login', (req, res) => {
  const { email, lozinka } = req.body;

  if (!email || !lozinka) {
    return res.status(400).json({ error: 'Email i lozinka su obavezni.' });
  }

  Korisnici.login(email, lozinka, (err, user) => {
    if (err) return res.status(500).json({ error: 'Greška pri prijavi.' });
    if (!user) return res.status(401).json({ error: 'Neispravni podaci.' });

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        uloga: user.uloga
      },
      process.env.JWT_SECRET || 'tajna', 
      { expiresIn: '1h' }
    );

    res.json({
      message: 'Prijava uspješna.',
      token,
      korisnik: {
        id: user.id,
        ime: user.ime,
        prezime: user.prezime,
        email: user.email,
        uloga: user.uloga
      }
    });
  });
});

module.exports = router;
