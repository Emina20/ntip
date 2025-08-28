const db = require('../db/frizerski');
const { addMinutes, parse, format } = require('date-fns');

class Termini {
  static getAll(callback) {
    db.all(
      `SELECT t.*, 
              kk.ime || ' ' || kk.prezime AS klijent,
              kr.ime || ' ' || kr.prezime AS radnik,
              u.naziv AS usluga,
              u.trajanje_minuta
       FROM termini t
       JOIN korisnici kk ON t.korisnik_id = kk.id
       JOIN radnici r ON t.radnik_id = r.id
       JOIN korisnici kr ON r.korisnik_id = kr.id
       JOIN usluge u ON t.usluga_id = u.id
       ORDER BY t.datum ASC, t.vrijeme ASC`,
      [],
      callback
    );
  }

  static getById(id, callback) {
    db.get(
      `SELECT t.*, 
              kk.ime || ' ' || kk.prezime AS klijent,
              kr.ime || ' ' || kr.prezime AS radnik,
              u.naziv AS usluga,
              u.trajanje_minuta
       FROM termini t
       JOIN korisnici kk ON t.korisnik_id = kk.id
       JOIN radnici r ON t.radnik_id = r.id
       JOIN korisnici kr ON r.korisnik_id = kr.id
       JOIN usluge u ON t.usluga_id = u.id
       WHERE t.id = ?`,
      [id],
      callback
    );
  }

  static getByDateAndWorker(radnik_id, datum, callback) {
    db.all(
      `SELECT t.*, u.trajanje_minuta 
       FROM termini t
       JOIN usluge u ON t.usluga_id = u.id
       WHERE t.radnik_id = ? 
       AND t.datum = ? 
       AND t.status != 'otkazano'
       ORDER BY t.vrijeme ASC`,
      [radnik_id, datum],
      callback
    );
  }

  static provjeriZauzetost(radnik_id, datum, vrijeme, trajanje, callback) {
    const startTime = parse(vrijeme, 'HH:mm', new Date());
    const endTime = addMinutes(startTime, trajanje);

    const sql = `
      SELECT COUNT(*) AS broj 
      FROM termini t
      JOIN usluge u ON t.usluga_id = u.id
      WHERE t.radnik_id = ?
      AND t.datum = ?
      AND t.status != 'otkazano'
      AND (
        (time(t.vrijeme) >= time(?) AND time(t.vrijeme) < time(?)) OR
        (time(?, '+', u.trajanje_minuta, 'minutes') > time(?) AND 
         time(?, '+', u.trajanje_minuta, 'minutes') <= time(?)) OR
        (time(t.vrijeme) <= time(?) AND 
         time(?, '+', u.trajanje_minuta, 'minutes') >= time(?))
      )
    `;

    const params = [
      radnik_id,
      datum,
      format(startTime, 'HH:mm'),
      format(endTime, 'HH:mm'),
      format(startTime, 'HH:mm'),
      format(startTime, 'HH:mm'),
      format(startTime, 'HH:mm'),
      format(endTime, 'HH:mm'),
      format(startTime, 'HH:mm'),
      format(startTime, 'HH:mm'),
      format(endTime, 'HH:mm')
    ];

    db.get(sql, params, (err, row) => {
      if (err) return callback(err);
      callback(null, row.broj > 0);
    });
  }

  static async getServiceDurations(usluga_ids, callback) {
    const placeholders = usluga_ids.map(() => '?').join(',');
    const sql = `SELECT id, trajanje_minuta FROM usluge WHERE id IN (${placeholders})`;
    
    db.all(sql, usluga_ids, (err, rows) => {
      if (err) return callback(err);
      
      const durations = {};
      rows.forEach(row => {
        durations[row.id] = row.trajanje_minuta;
      });
      
      callback(null, durations);
    });
  }

  static create(termin, callback) {
    const { korisnik_id, radnik_id, usluga_ids, datum, vrijeme, status = 'zakazano' } = termin;

    if (!Array.isArray(usluga_ids) || usluga_ids.length === 0) {
      return callback(new Error('Morate odabrati barem jednu uslugu'));
    }

    this.getServiceDurations(usluga_ids, (err, durations) => {
      if (err) return callback(err);

      const checkAvailability = (index, currentTime, cb) => {
        if (index >= usluga_ids.length) return cb(null);
        
        const usluga_id = usluga_ids[index];
        const trajanje = durations[usluga_id] || 30;
        
        this.provjeriZauzetost(
          radnik_id,
          datum,
          currentTime,
          trajanje,
          (err, zauzet) => {
            if (err) return cb(err);
            if (zauzet) {
              return cb(new Error(`Radnik je zauzet za termin ${format(parse(currentTime, 'HH:mm', new Date()), 'HH:mm')}`));
            }
            
            const nextTime = format(
              addMinutes(parse(currentTime, 'HH:mm', new Date()), trajanje),
              'HH:mm'
            );
            
            checkAvailability(index + 1, nextTime, cb);
          }
        );
      };

      checkAvailability(0, vrijeme, (err) => {
        if (err) return callback(err);

        const createAppointments = (index, currentTime, results, cb) => {
          if (index >= usluga_ids.length) return cb(null, results);
          
          const usluga_id = usluga_ids[index];
          const trajanje = durations[usluga_id] || 30;
          
          const sql = `
            INSERT INTO termini 
            (korisnik_id, radnik_id, usluga_id, datum, vrijeme, status)
            VALUES (?, ?, ?, ?, ?, ?)
          `;
          
          db.run(
            sql,
            [korisnik_id, radnik_id, usluga_id, datum, currentTime, status],
            function(err) {
              if (err) return cb(err);
              
              const nextTime = format(
                addMinutes(parse(currentTime, 'HH:mm', new Date()), trajanje),
                'HH:mm'
              );
              
              createAppointments(
                index + 1,
                nextTime,
                [...results, { id: this.lastID, usluga_id, vrijeme: currentTime }],
                cb
              );
            }
          );
        };

        createAppointments(0, vrijeme, [], (err, results) => {
          if (err) return callback(err);
          callback(null, { ids: results.map(r => r.id) });
        });
      });
    });
  }

  static update(id, termin, callback) {
    const { korisnik_id, radnik_id, usluga_id, datum, vrijeme, status } = termin;

    // Validacija obaveznih polja
    if (!korisnik_id || !radnik_id || !usluga_id || !datum || !vrijeme || !status) {
      return callback(new Error('Sva obavezna polja moraju biti popunjena'));
    }

    const sqlProvjera = `
      SELECT COUNT(*) AS broj 
      FROM termini t
      JOIN usluge u ON t.usluga_id = u.id
      WHERE t.radnik_id = ?
        AND t.datum = ?
        AND t.status != 'otkazano'
        AND t.id != ?
        AND (
          (time(t.vrijeme) >= time(?) AND time(t.vrijeme) < time(?, '+', (SELECT trajanje_minuta FROM usluge WHERE id = ?), 'minutes')) OR
          (time(?) < time(t.vrijeme, '+', u.trajanje_minuta, 'minutes') AND 
           time(?, '+', (SELECT trajanje_minuta FROM usluge WHERE id = ?), 'minutes') > time(t.vrijeme))
        )
    `;
    
    db.get(sqlProvjera, [
      radnik_id,
      datum,
      id,
      vrijeme,
      vrijeme,
      usluga_id,
      vrijeme,
      vrijeme,
      usluga_id
    ], (err, row) => {
      if (err) return callback(err);
      if (row.broj > 0) return callback(new Error('Radnik je zauzet u tom terminu.'));

      const sqlUpdate = `
        UPDATE termini SET 
          korisnik_id = ?, 
          radnik_id = ?, 
          usluga_id = ?, 
          datum = ?, 
          vrijeme = ?, 
          status = ?
        WHERE id = ?
      `;
      
      db.run(sqlUpdate, [
        korisnik_id, 
        radnik_id, 
        usluga_id, 
        datum, 
        vrijeme, 
        status,
        id
      ], function(err) {
        callback(err, { changes: this.changes });
      });
    });
  }

  static delete(id, callback) {
    db.run('DELETE FROM termini WHERE id = ?', [id], function(err) {
      callback(err, { changes: this.changes });
    });
  }
}

module.exports = Termini;