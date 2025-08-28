const db = require('../db/frizerski');
const Notifikacije = require('../models/Notifikacije');

function slanjePodsjetnika() {
  const sutra = new Date();
  sutra.setDate(sutra.getDate() + 1);
  
  const datumSutra = sutra.toISOString().slice(0, 10); // 'YYYY-MM-DD'

  const sql = `
    SELECT termini.korisnik_id, termini.datum, termini.vrijeme, usluge.naziv AS usluga
    FROM termini
    JOIN usluge ON termini.usluga_id = usluge.id
    WHERE termini.datum = ? AND termini.status = 'zakazano'
  `;

  db.all(sql, [datumSutra], (err, termini) => {
    if (err) {
      console.error('[Greška] Podsjetnik nije mogao dohvatiti termine:', err);
      return;
    }

    termini.forEach(termin => {
      const poruka = `Podsjetnik: Imate zakazan termin za uslugu "${termin.usluga}" sutra u ${termin.vrijeme}.`;
      
      Notifikacije.create({
        korisnik_id: termin.korisnik_id,
        naslov: 'Podsjetnik termina',
        poruka,
        status: 'nepročitano',
        datum_vrijeme: new Date().toISOString()
      }, (err) => {
        if (err) console.error('[Greška] Neuspješno slanje notifikacije:', err);
        else console.log(`[OK] Podsjetnik poslan korisniku ${termin.korisnik_id}`);
      });
    });
  });
}

module.exports = slanjePodsjetnika;
