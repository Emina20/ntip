import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Calendar, Clock, Scissors, User, X, AlertCircle, CheckCircle, History,
  CalendarCheck, CalendarX, Loader2, CreditCard, ChevronDown, ChevronUp,
  Star, MessageSquare
} from 'lucide-react';
import { toast } from 'react-toastify';

export default function MojiTerminiPage() {
  const [termini, setTermini] = useState([]);
  const [radnici, setRadnici] = useState([]);
  const [usluge, setUsluge] = useState([]);
  const [groupedTermini, setGroupedTermini] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [expandedGroup, setExpandedGroup] = useState(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [groupToCancel, setGroupToCancel] = useState(null);
  const [recenzije, setRecenzije] = useState([]);
  const [showReviewForm, setShowReviewForm] = useState(null);
  const [reviewData, setReviewData] = useState({
    ocjena: 5,
    komentar: ''
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const user = JSON.parse(localStorage.getItem('user'));
        if (!user?.id) throw new Error('Korisnik nije prijavljen');

        const [terminiRes, radniciRes, uslugeRes, recenzijeRes] = await Promise.all([
          axios.get('http://localhost:3000/termini'),
          axios.get('http://localhost:3000/radnici'),
          axios.get('http://localhost:3000/usluge'),
          axios.get('http://localhost:3000/recenzije')
        ]);

        const userTermini = terminiRes.data
          .filter(t => t.korisnik_id === user.id)
          .map(t => {
            const radnik = radniciRes.data.find(r => r.id === t.radnik_id);
            const usluga = uslugeRes.data.find(u => u.id === t.usluga_id);
            console.log('Radnik podaci:', radnik);
            console.log('Image URL:', radnik?.imageurl);
            console.log('Full URL:', `http://localhost:5173/${radnik?.imageurl}`);
            return {
              ...t,
              radnik,
              usluga,
              datum_vrijeme: `${t.datum}T${t.vrijeme}`,
              usluga_naziv: usluga?.naziv || 'Nepoznata usluga',
              usluga_opis: usluga?.opis || '',
              frizer_ime: `${radnik?.ime} ${radnik?.prezime}` || 'Nepoznat frizer',
              cijena: usluga?.cijena || 0,
              trajanje: usluga?.trajanje_minuta || 30

            };
          })
          .sort((a, b) => new Date(a.datum_vrijeme) - new Date(b.datum_vrijeme));

        setTermini(userTermini);
        setRadnici(radniciRes.data);
        setUsluge(uslugeRes.data);
        setRecenzije(recenzijeRes.data);
      } catch (err) {
        setError(err.response ? err.response.data.error : err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (termini.length > 0) {
      const groups = [];
      const groupedByDateAndWorker = {};

      termini.forEach(termin => {
        const key = `${termin.datum}_${termin.radnik_id}`;
        if (!groupedByDateAndWorker[key]) {
          groupedByDateAndWorker[key] = [];
        }
        groupedByDateAndWorker[key].push(termin);
      });

      Object.values(groupedByDateAndWorker).forEach(group => {
        group.sort((a, b) => new Date(a.datum_vrijeme) - new Date(b.datum_vrijeme));

        let currentGroup = [group[0]];

        for (let i = 1; i < group.length; i++) {
          const prevTermin = group[i - 1];
          const currentTermin = group[i];

          const isSameService = currentTermin.usluga_id === prevTermin.usluga_id;
          const timeDiff = (new Date(currentTermin.datum_vrijeme) - new Date(prevTermin.datum_vrijeme)) / (1000 * 60);

          if (isSameService && timeDiff <= 30) {
            currentGroup.push(currentTermin);
          } else {
            groups.push(currentGroup);
            currentGroup = [currentTermin];
          }
        }

        if (currentGroup.length > 0) {
          groups.push(currentGroup);
        }
      });

      setGroupedTermini(groups);
    }
  }, [termini]);

  const confirmCancelGroup = (group) => {
    setGroupToCancel(group);
    setShowConfirmDialog(true);
  };

  const cancelGroup = async () => {
    try {
      await Promise.all(groupToCancel.map(t =>
        axios.delete(`http://localhost:3000/termini/${t.id}`)
      ));
      setTermini(termini.filter(t => !groupToCancel.some(gt => gt.id === t.id)));
      toast.success('Termin otkazan!');
      setShowConfirmDialog(false);
    } catch (err) {
      toast.error(err.response ? err.response.data.error : 'Greška pri otkazivanju');
    }
  };

  const toggleExpandGroup = (group) => {
    setExpandedGroup(expandedGroup === group ? null : group);
  };

  const formatDatumVrijeme = (datumVrijeme) => {
    const date = new Date(datumVrijeme);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');

    return `${day}.${month}.${year}. ${hours}:${minutes}`;
  };

  const getStatusTermina = (group) => {
    return new Date(group[0].datum_vrijeme) > new Date() ? 'upcoming' : 'past';
  };

  const handleReviewSubmit = async (terminId, radnikId) => {
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      if (!user?.id) throw new Error('Korisnik nije prijavljen');

      const existingReview = recenzije.find(r =>
        r.korisnik_id === user.id &&
        r.radnik_id === radnikId &&
        new Date(r.datum) <= new Date()
      );

      if (existingReview) {
        await axios.put(`http://localhost:3000/recenzije/${existingReview.id}`, {
          ocjena: reviewData.ocjena,
          komentar: reviewData.komentar
        });
        toast.success('Recenzija ažurirana!');
      } else {
        await axios.post('http://localhost:3000/recenzije', {
          korisnik_id: user.id,
          radnik_id: radnikId,
          ocjena: reviewData.ocjena,
          komentar: reviewData.komentar,
          datum: new Date().toISOString().split('T')[0]
        });
        toast.success('Recenzija dodana!');
      }

      const recenzijeRes = await axios.get('http://localhost:3000/recenzije');
      setRecenzije(recenzijeRes.data);
      setShowReviewForm(null);
      setReviewData({ ocjena: 5, komentar: '' });
    } catch (err) {
      toast.error(err.response ? err.response.data.error : 'Greška pri dodavanju recenzije');
    }
  };

  const filteredGroups = groupedTermini.filter(group => {
    const status = getStatusTermina(group);
    return activeTab === 'upcoming' ? status === 'upcoming' : status === 'past';
  });

  const hasUserReviewed = (radnikId) => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user?.id) return false;

    return recenzije.some(r =>
      r.korisnik_id === user.id &&
      r.radnik_id === radnikId &&
      new Date(r.datum) <= new Date()
    );
  };

  const getUserReview = (radnikId) => {
    const user = JSON.parse(localStorage.getItem('user'));
    if (!user?.id) return null;

    return recenzije.find(r =>
      r.korisnik_id === user.id &&
      r.radnik_id === radnikId &&
      new Date(r.datum) <= new Date()
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#802BB1]"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="bg-[#3a3452] rounded-xl p-6 border border-red-500/30">
          <div className="flex items-center text-red-400">
            <AlertCircle className="mr-2" />
            <h2 className="text-xl font-medium">{error}</h2>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 bg-[#802BB1] text-white px-4 py-2 rounded-lg"
          >
            Pokušaj ponovo
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      {showConfirmDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-[#2D283E] rounded-xl p-6 max-w-md w-full border border-[#802BB1]/30">
            <h3 className="text-xl font-medium text-[#D1D7E0] mb-4">Potvrdite otkazivanje</h3>
            <p className="text-[#D1D7E0]/80 mb-6">Da li ste sigurni da želite otkazati ovaj termin?</p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowConfirmDialog(false)}
                className="px-4 py-2 text-[#D1D7E0] hover:text-white"
              >
                Odustani
              </button>
              <button
                onClick={cancelGroup}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg"
              >
                Potvrdi
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-[#2D283E] rounded-2xl shadow-xl border border-[#802BB1]/30 p-8 mb-10">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-[#D1D7E0] mb-2 flex items-center">
              <Clock className="mr-3 text-[#802BB1]" size={28} />
              Moji termini
            </h1>
            <p className="text-[#D1D7E0]/70">Pregledajte svoje zakazane i prošle termine</p>
          </div>
          <button
            onClick={() => window.location.href = '/rezervacije'}
            className="mt-4 md:mt-0 bg-gradient-to-r from-[#802BB1] to-[#A569BD] text-white px-6 py-3 rounded-lg font-medium hover:opacity-90 transition-opacity"
          >
            Zakazi novi termin
          </button>
        </div>
      </div>

      <div className="bg-[#2D283E] rounded-2xl shadow-lg border border-[#802BB1]/30 mb-8 overflow-hidden">
        <div className="flex border-b border-[#802BB1]/30">
          <button
            onClick={() => setActiveTab('upcoming')}
            className={`flex-1 py-4 px-6 font-medium flex items-center justify-center space-x-2 ${activeTab === 'upcoming' ? 'text-[#A569BD] border-b-2 border-[#A569BD]' : 'text-[#D1D7E0]/70 hover:text-[#D1D7E0]'}`}
          >
            <CalendarCheck className="w-5 h-5" />
            <span>Nadolazeći</span>
          </button>
          <button
            onClick={() => setActiveTab('past')}
            className={`flex-1 py-4 px-6 font-medium flex items-center justify-center space-x-2 ${activeTab === 'past' ? 'text-[#A569BD] border-b-2 border-[#A569BD]' : 'text-[#D1D7E0]/70 hover:text-[#D1D7E0]'}`}
          >
            <History className="w-5 h-5" />
            <span>Prošli</span>
          </button>
        </div>
      </div>

      {filteredGroups.length === 0 ? (
        <div className="bg-[#2D283E] rounded-2xl shadow-lg border border-[#802BB1]/30 p-10 text-center">
          <div className="flex flex-col items-center justify-center">
            {activeTab === 'upcoming' ? (
              <>
                <CalendarX className="text-[#802BB1] mb-4" size={48} />
                <h3 className="text-2xl font-medium text-[#D1D7E0] mb-2">Nema nadolazećih termina</h3>
                <p className="text-[#D1D7E0]/70 mb-6">Trenutno nemate zakazanih termina</p>
              </>
            ) : (
              <>
                <CheckCircle className="text-[#802BB1] mb-4" size={48} />
                <h3 className="text-2xl font-medium text-[#D1D7E0] mb-2">Nema prošlih termina</h3>
                <p className="text-[#D1D7E0]/70 mb-6">Još niste imali zakazanih termina</p>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredGroups.map((group) => {
            const isPastGroup = getStatusTermina(group) === 'past';
            const firstTermin = group[0];
            const lastTermin = group[group.length - 1];
            const totalPrice = group.reduce((sum, t) => sum + t.cijena, 0);
            const totalDuration = group.reduce((sum, t) => sum + t.trajanje, 0);
            const userHasReviewed = hasUserReviewed(firstTermin.radnik_id);
            const userReview = getUserReview(firstTermin.radnik_id);

            return (
              <div key={firstTermin.id} className="bg-[#2D283E] rounded-2xl shadow-lg overflow-hidden border border-[#802BB1]/30 transition-all duration-300 hover:border-[#A569BD]">
                <div
                  className={`p-6 cursor-pointer ${expandedGroup === group ? 'bg-[#3a3452]' : ''}`}
                  onClick={() => toggleExpandGroup(group)}
                >
                  <div className="flex flex-col md:flex-row md:items-start space-y-4 md:space-y-0 md:space-x-6">
                    <div className="flex items-start space-x-4 flex-1">
                      <div className="relative flex-shrink-0">
                        <img
                          src={firstTermin.radnik.imageurl || '/images/default-profile.png'}
                          alt={firstTermin.frizer_ime}
                          className="w-16 h-16 rounded-full object-cover border-2 border-[#802BB1]/50"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = '/images/default-profile.png';
                          }}
                        />
                        <div className={`absolute -bottom-1 -right-1 rounded-full w-4 h-4 border-2 border-[#2D283E] ${isPastGroup ? 'bg-gray-500' : 'bg-green-500'
                          }`}></div>
                      </div>
                      <div className="flex-1">
                        <div className="flex flex-col md:flex-row md:items-start md:justify-between">
                          <div>
                            <h3 className="text-xl font-medium text-[#D1D7E0]">{firstTermin.usluga_naziv}</h3>
                            <p className="text-[#D1D7E0]/70">{firstTermin.frizer_ime}</p>
                          </div>
                          <div className="mt-2 md:mt-0 text-right">
                            <p className="text-lg font-bold text-[#A569BD]">{totalPrice} KM</p>
                            <p className="text-sm text-[#D1D7E0]/70">{totalDuration} min</p>
                          </div>
                        </div>
                        <div className="mt-3 flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-6">
                          <div className="flex items-center text-[#D1D7E0]/80">
                            <Calendar className="mr-2 w-4 h-4 flex-shrink-0" />
                            <span>{formatDatumVrijeme(firstTermin.datum_vrijeme).split(' ')[0]}</span>
                          </div>
                          <div className="flex items-center text-[#D1D7E0]/80">
                            <Clock className="mr-2 w-4 h-4 flex-shrink-0" />
                            <span>{firstTermin.vrijeme}{group.length > 1 ? ` - ${lastTermin.vrijeme}` : ''}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-end space-x-4">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${isPastGroup ? 'bg-purple-500/10 text-purple-400' : 'bg-green-500/10 text-green-400'
                        }`}>
                        {isPastGroup ? 'Završen' : 'Nadolazeći'}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          expandedGroup === group ? toggleExpandGroup(null) : toggleExpandGroup(group);
                        }}
                        className="text-[#D1D7E0]/70 hover:text-[#D1D7E0] p-1"
                      >
                        {expandedGroup === group ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                      </button>
                      {!isPastGroup && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            confirmCancelGroup(group);
                          }}
                          className="text-red-400 hover:text-red-300 p-2 rounded-full hover:bg-red-500/10"
                        >
                          <X size={20} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {expandedGroup === group && (
                  <div className="px-6 pb-6 pt-2 bg-[#3a3452] border-t border-[#802BB1]/30">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="text-sm font-medium text-[#D1D7E0]/70 mb-3 uppercase tracking-wider">Detalji termina</h4>
                        <div className="space-y-4">
                          <div className="flex items-start">
                            <div className="bg-[#802BB1]/10 p-2 rounded-lg mr-3">
                              <User className="text-[#A569BD]" size={18} />
                            </div>
                            <div>
                              <p className="text-sm text-[#D1D7E0]/70 mb-1">Frizer:</p>
                              <div className="flex items-center space-x-3">
                                <img
                                  src={firstTermin.radnik.imageurl}
                                  alt={firstTermin.frizer_ime}
                                  className="w-16 h-16 rounded-full object-cover border-2 border-[#802BB1]/50"
                                />
                                <div>
                                  <p className="text-[#D1D7E0] font-medium">{firstTermin.frizer_ime}</p>
                                  <p className="text-sm text-[#D1D7E0]/60">Radno vrijeme: {firstTermin.radnik.radno_vrijeme_od} - {firstTermin.radnik.radno_vrijeme_do}</p>
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-start">
                            <div className="bg-[#802BB1]/10 p-2 rounded-lg mr-3">
                              <Calendar className="text-[#A569BD]" size={18} />
                            </div>
                            <div>
                              <p className="text-sm text-[#D1D7E0]/70 mb-1">Datum i vrijeme:</p>
                              <p className="text-[#D1D7E0] font-medium">
                                {formatDatumVrijeme(firstTermin.datum_vrijeme)}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-[#D1D7E0]/70 mb-3 uppercase tracking-wider">Detalji usluge</h4>
                        <div className="space-y-4">
                          <div className="flex items-start">
                            <div className="bg-[#802BB1]/10 p-2 rounded-lg mr-3">
                              <Scissors className="text-[#A569BD]" size={18} />
                            </div>
                            <div>
                              <p className="text-sm text-[#D1D7E0]/70 mb-1">Usluga:</p>
                              <p className="text-[#D1D7E0] font-medium">{firstTermin.usluga_naziv}</p>
                              {firstTermin.usluga_opis && (
                                <p className="text-sm text-[#D1D7E0]/60 mt-1">{firstTermin.usluga_opis}</p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-start">
                            <div className="bg-[#802BB1]/10 p-2 rounded-lg mr-3">
                              <CreditCard className="text-[#A569BD]" size={18} />
                            </div>
                            <div>
                              <p className="text-sm text-[#D1D7E0]/70 mb-1">Cijena:</p>
                              <p className="text-[#D1D7E0] font-medium">
                                {group.length > 1 ? (
                                  <>
                                    {group.map((t, i) => (
                                      <span key={i}>
                                        {t.cijena} KM{i < group.length - 1 ? ' + ' : ''}
                                      </span>
                                    ))} = {totalPrice} KM
                                  </>
                                ) : (
                                  `${firstTermin.cijena} KM`
                                )}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-start">
                            <div className="bg-[#802BB1]/10 p-2 rounded-lg mr-3">
                              <Clock className="text-[#A569BD]" size={18} />
                            </div>
                            <div>
                              <p className="text-sm text-[#D1D7E0]/70 mb-1">Trajanje:</p>
                              <p className="text-[#D1D7E0] font-medium">{totalDuration} minuta</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {isPastGroup && (
                      <div className="mt-8">
                        <div className="border-t border-[#802BB1]/30 pt-6">
                          <h4 className="text-sm font-medium text-[#D1D7E0]/70 mb-4 uppercase tracking-wider flex items-center">
                            <MessageSquare className="mr-2" size={18} />
                            Recenzija
                          </h4>

                          {userHasReviewed ? (
                            <div className="bg-[#802BB1]/10 rounded-lg p-4">
                              <div className="flex items-center mb-2">
                                <div className="flex">
                                  {[...Array(5)].map((_, i) => (
                                    <Star
                                      key={i}
                                      className={`w-5 h-5 ${i < userReview.ocjena ? 'text-yellow-400 fill-yellow-400' : 'text-[#D1D7E0]/30'}`}
                                    />
                                  ))}
                                </div>
                                <span className="ml-2 text-sm text-[#D1D7E0]/70">
                                  {new Date(userReview.datum).toLocaleDateString()}
                                </span>
                              </div>
                              <p className="text-[#D1D7E0]">{userReview.komentar}</p>
                              <button
                                onClick={() => {
                                  setShowReviewForm(group);
                                  setReviewData({
                                    ocjena: userReview.ocjena,
                                    komentar: userReview.komentar
                                  });
                                }}
                                className="mt-3 text-sm text-[#A569BD] hover:text-[#D1D7E0]"
                              >
                                Uredi recenziju
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                setShowReviewForm(group);
                                setReviewData({ ocjena: 5, komentar: '' });
                              }}
                              className="text-[#A569BD] hover:text-[#D1D7E0] flex items-center"
                            >
                              <Star className="mr-1" size={16} />
                              Ostavi recenziju
                            </button>
                          )}

                          {showReviewForm === group && (
                            <div className="mt-4 bg-[#802BB1]/10 rounded-lg p-4">
                              <div className="mb-4">
                                <label className="block text-sm font-medium text-[#D1D7E0]/70 mb-1">Ocjena</label>
                                <div className="flex">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                      key={star}
                                      type="button"
                                      onClick={() => setReviewData({ ...reviewData, ocjena: star })}
                                      className="focus:outline-none"
                                    >
                                      <Star
                                        className={`w-6 h-6 ${star <= reviewData.ocjena ? 'text-yellow-400 fill-yellow-400' : 'text-[#D1D7E0]/30'}`}
                                      />
                                    </button>
                                  ))}
                                </div>
                              </div>
                              <div className="mb-4">
                                <label className="block text-sm font-medium text-[#D1D7E0]/70 mb-1">Komentar</label>
                                <textarea
                                  value={reviewData.komentar}
                                  onChange={(e) => setReviewData({ ...reviewData, komentar: e.target.value })}
                                  className="w-full bg-[#2D283E] border border-[#802BB1]/30 rounded-lg px-3 py-2 text-[#D1D7E0] focus:outline-none focus:ring-1 focus:ring-[#A569BD]"
                                  rows="3"
                                />
                              </div>
                              <div className="flex justify-end space-x-3">
                                <button
                                  onClick={() => setShowReviewForm(null)}
                                  className="px-4 py-2 text-[#D1D7E0] hover:text-white"
                                >
                                  Odustani
                                </button>
                                <button
                                  onClick={() => handleReviewSubmit(firstTermin.id, firstTermin.radnik_id)}
                                  className="bg-[#802BB1] hover:bg-[#A569BD] text-white px-4 py-2 rounded-lg"
                                >
                                  {userHasReviewed ? 'Ažuriraj' : 'Pošalji'}
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}