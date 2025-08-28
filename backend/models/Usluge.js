const db = require('../db/frizerski');

class Usluge {
  static getAll(callback) {
    db.all('SELECT * FROM usluge', [], callback);
  }

  static getById(id, callback) {
    db.get('SELECT * FROM usluge WHERE id = ?', [id], callback);
  }

  static create(usluga, callback) {
    const { naziv, opis, cijena, trajanje_minuta } = usluga;
    db.run(
      `INSERT INTO usluge (naziv, opis, cijena, trajanje_minuta)
       VALUES (?, ?, ?, ?)`,
      [naziv, opis, cijena, trajanje_minuta],
      function (err) {
        callback(err, { id: this.lastID });
      }
    );
  }

  static update(id, usluga, callback) {
    const { naziv, opis, cijena, trajanje_minuta } = usluga;
    db.run(
      `UPDATE usluge SET naziv = ?, opis = ?, cijena = ?, trajanje_minuta = ? WHERE id = ?`,
      [naziv, opis, cijena, trajanje_minuta, id],
      function (err) {
        callback(err, { changes: this.changes });
      }
    );
  }

  static delete(id, callback) {
    db.run('DELETE FROM usluge WHERE id = ?', [id], function (err) {
      callback(err, { changes: this.changes });
    });
  }
}

module.exports = Usluge;
