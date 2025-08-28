const db = require('../db/frizerski');

class Recenzije {
  static getAll(callback) {
    db.all(`
      SELECT r.id, r.korisnik_id, r.radnik_id, r.ocjena, r.komentar, r.datum,
             k.ime || ' ' || k.prezime AS klijent,
             rad.ime || ' ' || rad.prezime AS radnik
      FROM recenzije r
      JOIN korisnici k ON r.korisnik_id = k.id
      JOIN korisnici rad ON r.radnik_id = rad.id
      ORDER BY r.datum DESC
    `, [], callback);
  }

  static getById(id, callback) {
    db.get('SELECT * FROM recenzije WHERE id = ?', [id], callback);
  }

  static create(recenzija, callback) {
    const { korisnik_id, radnik_id, ocjena, komentar, datum } = recenzija;
    db.run(
      `INSERT INTO recenzije (korisnik_id, radnik_id, ocjena, komentar, datum)
       VALUES (?, ?, ?, ?, ?)`,
      [korisnik_id, radnik_id, ocjena, komentar, datum],
      function (err) {
        callback(err, { id: this.lastID });
      }
    );
  }

  static update(id, recenzija, callback) {
    const { ocjena, komentar } = recenzija;
    db.run(
      `UPDATE recenzije SET ocjena = ?, komentar = ? WHERE id = ?`,
      [ocjena, komentar, id],
      function (err) {
        callback(err, { changes: this.changes });
      }
    );
  }

  static delete(id, callback) {
    db.run('DELETE FROM recenzije WHERE id = ?', [id], function (err) {
      callback(err, { changes: this.changes });
    });
  }
}

module.exports = Recenzije;
