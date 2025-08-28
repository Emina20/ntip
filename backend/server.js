// ✅ Importi
const express = require('express');
const cors = require('cors');
const path = require('path');
const bodyParser = require('body-parser');
const korisniciRoutes = require('./routes/korisnici');
const uslugeRoutes = require('./routes/usluge');
const terminiRoutes = require('./routes/termini'); 
const radniciRoutes = require('./routes/radnici');
const recenzijeRoutes = require('./routes/recenzije');
const notifikacijeRoutes = require('./routes/notifikacije');
const statistikaRoutes = require('./routes/statistika');
const slanjePodsjetnika = require('./scheduler/podsjetnik');
const cron = require('node-cron'); 


const app = express();
const PORT = 3000;
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(cors());
app.use(bodyParser.json());


app.use('/korisnici', korisniciRoutes);
app.use('/usluge', uslugeRoutes);
app.use('/termini', terminiRoutes); 
app.use('/radnici', radniciRoutes);
app.use('/recenzije', recenzijeRoutes);
app.use('/notifikacije', notifikacijeRoutes);
app.use('/statistika', statistikaRoutes);

app.listen(PORT, () => {
  console.log(`Server radi na http://localhost:${PORT}`);
});

cron.schedule('0 0 * * *', () => {
  console.log('[CRON] Pokrećem slanje dnevnih podsjetnika...');
  slanjePodsjetnika();
});


