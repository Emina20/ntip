const db = require('../db/frizerski');

class Korisnici {
  static getAll(callback) {
    db.all('SELECT * FROM korisnici', [], callback);
  }

  static getById(id, callback) {
    db.get('SELECT * FROM korisnici WHERE id = ?', [id], callback);
  }

  static getByEmail(email, callback) {
    db.get('SELECT * FROM korisnici WHERE email = ?', [email], callback);
  }

  static create(korisnik, callback) {
    const { ime, prezime, email, lozinka, telefon, uloga } = korisnik;
    db.run(
      `INSERT INTO korisnici (ime, prezime, email, lozinka, telefon, uloga)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [ime, prezime, email, lozinka, telefon, uloga],
      function (err) {
        callback(err, { id: this.lastID });
      }
    );
  }

  static update(id, korisnik, callback) {
    const { ime, prezime, email, lozinka, telefon, uloga } = korisnik;
    db.run(
      `UPDATE korisnici SET ime = ?, prezime = ?, email = ?, lozinka = ?, telefon = ?, uloga = ? WHERE id = ?`,
      [ime, prezime, email, lozinka, telefon, uloga, id],
      function (err) {
        callback(err, { changes: this.changes });
      }
    );
  }

  static delete(id, callback) {
    db.run('DELETE FROM korisnici WHERE id = ?', [id], function (err) {
      callback(err, { changes: this.changes });
    });
  }

  static login(email, sifra, callback) {
    db.get('SELECT * FROM korisnici WHERE email = ?', [email], (err, user) => {
      if (err) return callback(err, null);
      if (!user || user.lozinka !== sifra) return callback(null, null);
      callback(null, user);
    });
  }
}

module.exports = Korisnici;
