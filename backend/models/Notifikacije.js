const db = require('../db/frizerski');

class Notifikacije {
  static getAll(callback) {
    const sql = `
      SELECT n.id, n.korisnik_id, n.naslov, n.poruka, n.status, n.datum_vrijeme,
             k.ime || ' ' || k.prezime AS korisnik
      FROM notifikacije n
      JOIN korisnici k ON n.korisnik_id = k.id
      ORDER BY n.datum_vrijeme DESC
    `;
    db.all(sql, [], callback);
  }

  static getById(id, callback) {
    db.get('SELECT * FROM notifikacije WHERE id = ?', [id], callback);
  }

  static create(notifikacija, callback) {
    const { korisnik_id, naslov, poruka, status, datum_vrijeme } = notifikacija;
    db.run(
      `INSERT INTO notifikacije (korisnik_id, naslov, poruka, status, datum_vrijeme)
       VALUES (?, ?, ?, ?, ?)`,
      [korisnik_id, naslov, poruka, status || 'nepročitano', datum_vrijeme || new Date().toISOString()],
      function (err) {
        callback(err, { id: this.lastID });
      }
    );
  }

  static markAsRead(id, callback) {
    db.run(
      `UPDATE notifikacije SET status = 'pročitano' WHERE id = ?`,
      [id],
      function (err) {
        callback(err, { changes: this.changes });
      }
    );
  }

  static delete(id, callback) {
    db.run('DELETE FROM notifikacije WHERE id = ?', [id], function (err) {
      callback(err, { changes: this.changes });
    });
  }
}

module.exports = Notifikacije;
