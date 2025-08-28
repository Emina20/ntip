const db = require('../db/frizerski');

class Statistika {
  static ukupnoTermina(callback) {
    db.get(`SELECT COUNT(*) AS ukupno FROM termini`, [], callback);
  }

  static zavrseniTermini(callback) {
    db.get(`SELECT COUNT(*) AS zavrseno FROM termini WHERE LOWER(status) = 'zavrseno'`, [], callback);
  }

  static prosjecnaOcjena(radnik_id, callback) {
    db.get(
      `SELECT AVG(ocjena) AS prosjek FROM recenzije WHERE radnik_id = ?`,
      [radnik_id],
      callback
    );
  }

  static ukupniPrihod(callback) {
    db.get(`
      SELECT SUM(u.cijena) AS prihod
      FROM termini t
      JOIN usluge u ON t.usluga_id = u.id
      WHERE LOWER(REPLACE(t.status, 'š', 's')) = 'zavrseno'
    `, [], callback);
  }
}

module.exports = Statistika;
