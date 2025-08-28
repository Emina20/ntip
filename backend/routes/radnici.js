const express = require('express');
const router = express.Router();
const Radnici = require('../models/Radnici');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Konfiguracija za multer (upload slika)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../public/images');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'radnik-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Samo slike su dozvoljene!'), false);
    }
  }
});

// Middleware za obradu grešaka
const handleError = (err, res) => {
  if (err.message.includes('Samo slike su dozvoljene')) {
    return res.status(400).json({ error: err.message });
  }
  if (err.message.includes('File too large')) {
    return res.status(400).json({ error: 'Slika je prevelika (maksimalno 5MB)' });
  }
  console.error(err);
  return res.status(500).json({ error: 'Došlo je do greške na serveru' });
};

// GET svi radnici
router.get('/', (req, res) => {
  Radnici.getAll((err, radnici) => {
    if (err) return handleError(err, res);
    res.json(radnici);
  });
});

// GET radnik po ID
router.get('/:id', (req, res) => {
  Radnici.getById(req.params.id, (err, radnik) => {
    if (err) return handleError(err, res);
    if (!radnik) return res.status(404).json({ error: 'Radnik nije pronađen' });
    res.json(radnik);
  });
});

// POST novi radnik (sa uploadom slike)
router.post('/', upload.single('slika'), (req, res) => {
  const { korisnik_id, pozicija, radno_vrijeme_od, radno_vrijeme_do } = req.body;
  
  if (!korisnik_id || !pozicija || !radno_vrijeme_od || !radno_vrijeme_do) {
    // Obriši uploadovanu sliku ako je došlo do greške
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    return res.status(400).json({ error: 'Nedostaju obavezna polja' });
  }

  const imageurl = req.file ? `images/${req.file.filename}` : undefined;

  Radnici.create({ 
    korisnik_id, 
    pozicija, 
    radno_vrijeme_od, 
    radno_vrijeme_do, 
    imageurl 
  }, (err, result) => {
    if (err) {
      // Obriši uploadovanu sliku ako je došlo do greške
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      
      if (err.message.includes('UNIQUE constraint failed')) {
        return res.status(400).json({ error: 'Korisnik je već radnik' });
      }
      return handleError(err, res);
    }
    
    res.status(201).json({ 
      message: 'Radnik uspješno dodan', 
      id: result.id,
      imageurl: imageurl ? `/images/${path.basename(imageurl)}` : '/images/default-profile.png'
    });
  });
});

// PUT update radnika (sa uploadom slike)
router.put('/:id', upload.single('slika'), (req, res) => {
  const { pozicija, radno_vrijeme_od, radno_vrijeme_do, existingImage } = req.body;
  
  if (!pozicija || !radno_vrijeme_od || !radno_vrijeme_do) {
    // Obriši uploadovanu sliku ako je došlo do greške
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    return res.status(400).json({ error: 'Nedostaju obavezna polja' });
  }

  // Ako je uploadovana nova slika, koristimo je, inače zadržavamo staru
  const imageurl = req.file ? `images/${req.file.filename}` : existingImage;

  Radnici.update(req.params.id, { 
    pozicija, 
    radno_vrijeme_od, 
    radno_vrijeme_do, 
    imageurl 
  }, (err, result) => {
    if (err) {
      // Obriši uploadovanu sliku ako je došlo do greške
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      return handleError(err, res);
    }
    
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Radnik nije pronađen' });
    }
    
    res.json({ 
      message: 'Radnik uspješno ažuriran', 
      changes: result.changes,
      imageurl: imageurl ? `/images/${path.basename(imageurl)}` : existingImage
    });
  });
});

// DELETE radnik
router.delete('/:id', (req, res) => {
  Radnici.delete(req.params.id, (err, result) => {
    if (err) return handleError(err, res);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Radnik nije pronađen' });
    }
    res.json({ message: 'Radnik uspješno obrisan', changes: result.changes });
  });
});

// Ruta za upload slike
router.post('/upload', upload.single('slika'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Nijedna slika nije uploadovana' });
  }
  
  res.json({ 
    imagePath: `images/${req.file.filename}`,
    imageUrl: `/images/${req.file.filename}`
  });
});

module.exports = router;