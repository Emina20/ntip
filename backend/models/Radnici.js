const db = require('../db/frizerski');
const fs = require('fs');
const path = require('path');

class Radnici {
  static getAll(callback) {
    db.all(`
      SELECT r.id, r.korisnik_id, r.pozicija, r.radno_vrijeme_od, r.radno_vrijeme_do, r.imageurl,
             k.ime, k.prezime, k.email, k.telefon
      FROM radnici r
      JOIN korisnici k ON r.korisnik_id = k.id
    `, [], (err, rows) => {
      if (err) return callback(err);
      
      // Formatiranje imageurl-a
      const radnici = rows.map(radnik => ({
        ...radnik,
        imageurl: radnik.imageurl ? `/images/${path.basename(radnik.imageurl)}` : '/images/default-profile.png'
      }));
      
      callback(null, radnici);
    });
  }

  static getById(id, callback) {
    db.get(`
      SELECT r.id, r.korisnik_id, r.pozicija, r.radno_vrijeme_od, r.radno_vrijeme_do, r.imageurl,
             k.ime, k.prezime, k.email, k.telefon
      FROM radnici r
      JOIN korisnici k ON r.korisnik_id = k.id
      WHERE r.id = ?
    `, [id], (err, row) => {
      if (err) return callback(err);
      if (!row) return callback(null, null);
      
      // Formatiranje imageurl-a
      const radnik = {
        ...row,
        imageurl: row.imageurl ? `/images/${path.basename(row.imageurl)}` : '/images/default-profile.png'
      };
      
      callback(null, radnik);
    });
  }

  static create(radnik, callback) {
    const { korisnik_id, pozicija, radno_vrijeme_od, radno_vrijeme_do, imageurl } = radnik;
    
    db.run(
      `INSERT INTO radnici (korisnik_id, pozicija, radno_vrijeme_od, radno_vrijeme_do, imageurl)
       VALUES (?, ?, ?, ?, ?)`,
      [
        korisnik_id, 
        pozicija, 
        radno_vrijeme_od, 
        radno_vrijeme_do, 
        imageurl || 'images/default-profile.png'
      ],
      function (err) {
        if (err) return callback(err);
        callback(null, { id: this.lastID });
      }
    );
  }

  static update(id, radnik, callback) {
    const { pozicija, radno_vrijeme_od, radno_vrijeme_do, imageurl } = radnik;
    
    // Prvo dobijemo staru sliku za brisanje ako postoji nova
    db.get(`SELECT imageurl FROM radnici WHERE id = ?`, [id], (err, oldRadnik) => {
      if (err) return callback(err);
      
      db.run(
        `UPDATE radnici 
         SET pozicija = ?, radno_vrijeme_od = ?, radno_vrijeme_do = ?, imageurl = ?
         WHERE id = ?`,
        [
          pozicija, 
          radno_vrijeme_od, 
          radno_vrijeme_do, 
          imageurl || oldRadnik.imageurl, 
          id
        ],
        function (err) {
          if (err) return callback(err);
          
          // Obriši staru sliku ako je uploadovana nova i stara nije default
          if (imageurl && oldRadnik.imageurl && !oldRadnik.imageurl.includes('default-profile.png')) {
            const oldImagePath = path.join(__dirname, '../public', oldRadnik.imageurl);
            if (fs.existsSync(oldImagePath)) {
              fs.unlinkSync(oldImagePath);
            }
          }
          
          callback(null, { changes: this.changes });
        }
      );
    });
  }

  static delete(id, callback) {
    // Prvo dobijemo radnika da bismo obrisali sliku
    db.get(`SELECT imageurl FROM radnici WHERE id = ?`, [id], (err, radnik) => {
      if (err) return callback(err);
      
      db.run('DELETE FROM radnici WHERE id = ?', [id], function (err) {
        if (err) return callback(err);
        
        // Obriši sliku ako postoji i nije default
        if (radnik.imageurl && !radnik.imageurl.includes('default-profile.png')) {
          const imagePath = path.join(__dirname, '../public', radnik.imageurl);
          if (fs.existsSync(imagePath)) {
            fs.unlinkSync(imagePath);
          }
        }
        
        callback(null, { changes: this.changes });
      });
    });
  }
}

module.exports = Radnici;