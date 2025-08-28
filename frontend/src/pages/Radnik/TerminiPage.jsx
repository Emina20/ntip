import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Calendar as CalendarIcon, Clock, Scissors, User, X, AlertCircle, CheckCircle,
  CalendarCheck, CalendarX, Loader2, ChevronDown, ChevronUp, Phone, Mail,
  LogOut, Circle, ArrowLeft, ArrowRight, Info, MapPin, CreditCard, Plus, Search, Filter
} from 'lucide-react';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { format, addDays, isToday, isSameDay, parseISO, startOfWeek, endOfWeek } from 'date-fns';

export default function TerminiPage() {
  const [termini, setTermini] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedTermin, setExpandedTermin] = useState(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [terminToComplete, setTerminToComplete] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentWeek, setCurrentWeek] = useState(startOfWeek(new Date()));
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    const token = localStorage.getItem('token');

    if (!user || !token) {
      navigate('/prijava');
      return;
    }

    setCurrentUser(user);
    fetchTermini(user.id, token);
  }, [navigate]);

  const fetchTermini = async (userId, token) => {
    try {
      setLoading(true);
      
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };

      let response;
      if (currentUser?.uloga === 'admin') {
        response = await axios.get('http://localhost:3000/termini', config);
      } else {
        response = await axios.get(`http://localhost:3000/termini?radnik_id=${userId}`, config);
      }

      const processedTermini = response.data.map(t => ({
        ...t,
        datum_vrijeme: new Date(`${t.datum}T${t.vrijeme}`),
        status: getTerminStatus(`${t.datum}T${t.vrijeme}`, t.status),
        korisnik_ime: t.klijent,
        usluga_naziv: t.usluga,
        cijena: t.cijena || 'Nije navedeno'
      })).sort((a, b) => a.datum_vrijeme - b.datum_vrijeme);

      setTermini(processedTermini);
    } catch (err) {
      if (err.response?.status === 401) {
        handleLogout();
      } else {
        setError(err.response?.data?.message || 'Došlo je do greške pri učitavanju termina');
      }
    } finally {
      setLoading(false);
    }
  };

  const getTerminStatus = (datumVrijeme, status) => {
    if (status === 'otkazano') return 'cancelled';
    
    const terminDate = new Date(datumVrijeme);
    const now = new Date();
    
    if (terminDate < now) return 'completed';
    if (Math.abs(terminDate - now) < 3600000) return 'in-progress';
    return 'upcoming';
  };

  const filteredTermini = termini.filter(termin => {
    const matchesDate = isSameDay(parseISO(termin.datum), selectedDate);
    const matchesSearch = searchQuery === '' || 
      termin.usluga_naziv.toLowerCase().includes(searchQuery.toLowerCase()) || 
      termin.korisnik_ime.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || termin.status === statusFilter;
    return matchesDate && matchesSearch && matchesStatus;
  });

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    axios.defaults.headers.common['Authorization'] = null;
    navigate('/prijava');
  };

  const markAsCompleted = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(
        `http://localhost:3000/termini/${terminToComplete.id}`,
        { status: 'completed' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setTermini(termini.map(t => 
        t.id === terminToComplete.id ? {...t, status: 'completed'} : t
      ));
      
      toast.success('Termin uspješno završen!', {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: "dark",
      });
      setShowConfirmDialog(false);
    } catch (err) {
      if (err.response?.status === 401) {
        handleLogout();
      } else {
        toast.error(err.response?.data?.message || 'Greška pri označavanju termina', {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
          theme: "dark",
        });
      }
    }
  };

  const cancelAppointment = async (terminId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(
        `http://localhost:3000/termini/${terminId}`,
        { status: 'otkazano' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setTermini(termini.map(t => 
        t.id === terminId ? {...t, status: 'cancelled'} : t
      ));
      
      toast.success('Termin uspješno otkazan!', {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: "dark",
      });
    } catch (err) {
      if (err.response?.status === 401) {
        handleLogout();
      } else {
        toast.error(err.response?.data?.message || 'Greška pri otkazivanju termina', {
          position: "top-right",
          autoClose: 3000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
          progress: undefined,
          theme: "dark",
        });
      }
    }
  };

  const formatTime = (date) => {
    return format(date, 'HH:mm');
  };

  const formatDate = (date) => {
    return format(date, 'dd.MM.yyyy');
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      upcoming: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
      'in-progress': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
      completed: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
      cancelled: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
    };
    
    const statusText = {
      upcoming: 'Nadolazeći',
      'in-progress': 'U toku',
      completed: 'Završen',
      cancelled: 'Otkazan'
    };
    
    return (
      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${statusClasses[status]}`}>
        {statusText[status]}
      </span>
    );
  };

  const generateWeekDays = () => {
    const days = [];
    const startDate = startOfWeek(currentWeek);
    const endDate = endOfWeek(currentWeek);
    
    let currentDay = startDate;
    while (currentDay <= endDate) {
      days.push(currentDay);
      currentDay = addDays(currentDay, 1);
    }
    
    return days;
  };

  const prevWeek = () => {
    setCurrentWeek(addDays(currentWeek, -7));
  };

  const nextWeek = () => {
    setCurrentWeek(addDays(currentWeek, 7));
  };

  const goToToday = () => {
    setSelectedDate(new Date());
    setCurrentWeek(startOfWeek(new Date()));
  };

  if (!currentUser) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-gray-900 to-gray-800">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[50vh] bg-gradient-to-br from-gray-900 to-gray-800">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500 mb-4"></div>
          <p className="text-gray-400">Učitavanje termina...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-900 to-gray-800">
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-red-500/30 shadow-lg">
          <div className="flex items-center text-red-400">
            <AlertCircle className="mr-2" />
            <h2 className="text-xl font-medium">{error}</h2>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 bg-gradient-to-r from-purple-600 to-blue-500 hover:from-purple-700 hover:to-blue-600 text-white px-4 py-2 rounded-lg transition-all duration-300 shadow-lg hover:shadow-purple-500/20"
          >
            Pokušaj ponovo
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-900 to-gray-800 min-h-screen">
      {showConfirmDialog && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gray-800/90 border border-gray-700 rounded-xl p-6 max-w-md w-full animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-medium text-gray-100">Potvrdite završetak termina</h3>
              <button 
                onClick={() => setShowConfirmDialog(false)}
                className="text-gray-400 hover:text-gray-200 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            <p className="text-gray-400 mb-6">Da li ste sigurni da želite označiti ovaj termin kao završen?</p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowConfirmDialog(false)}
                className="px-4 py-2 text-gray-300 hover:text-white transition-colors rounded-lg hover:bg-gray-700"
              >
                Odustani
              </button>
              <button
                onClick={markAsCompleted}
                className="bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-700 hover:to-emerald-600 text-white px-4 py-2 rounded-lg transition-all duration-300 shadow-lg hover:shadow-green-500/20"
              >
                Potvrdi
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-100 mb-2 bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
              {currentUser ? `Termini - ${currentUser.ime} ${currentUser.prezime}` : 'Termini'}
            </h1>
            <div className="flex items-center text-gray-400">
              <span>{format(new Date(), 'EEEE, dd. MMMM yyyy')}</span>
              <span className="mx-2">•</span>
              <span>{format(new Date(), 'HH:mm')}</span>
            </div>
          </div>
          
        </div>

        {currentUser?.uloga === 'radnik' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-purple-600/30 shadow-lg hover:shadow-purple-500/10 transition-all duration-300 hover:-translate-y-1">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400">Danas</p>
                  <h3 className="text-2xl font-bold text-gray-100 mt-1">
                    {termini.filter(t => isSameDay(parseISO(t.datum), new Date())).length}
                  </h3>
                </div>
                <div className="bg-purple-600/10 p-3 rounded-lg">
                  <CalendarCheck className="text-purple-400" size={20} />
                </div>
              </div>
            </div>
            
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-blue-600/30 shadow-lg hover:shadow-blue-500/10 transition-all duration-300 hover:-translate-y-1">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400">Nadolazeći</p>
                  <h3 className="text-2xl font-bold text-gray-100 mt-1">
                    {termini.filter(t => t.status === 'upcoming').length}
                  </h3>
                </div>
                <div className="bg-blue-600/10 p-3 rounded-lg">
                  <Clock className="text-blue-400" size={20} />
                </div>
              </div>
            </div>
            
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-yellow-600/30 shadow-lg hover:shadow-yellow-500/10 transition-all duration-300 hover:-translate-y-1">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400">U toku</p>
                  <h3 className="text-2xl font-bold text-gray-100 mt-1">
                    {termini.filter(t => t.status === 'in-progress').length}
                  </h3>
                </div>
                <div className="bg-yellow-600/10 p-3 rounded-lg">
                  <Loader2 className="text-yellow-400 animate-spin" size={20} />
                </div>
              </div>
            </div>
            
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-green-600/30 shadow-lg hover:shadow-green-500/10 transition-all duration-300 hover:-translate-y-1">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-400">Završeni</p>
                  <h3 className="text-2xl font-bold text-gray-100 mt-1">
                    {termini.filter(t => t.status === 'completed').length}
                  </h3>
                </div>
                <div className="bg-green-600/10 p-3 rounded-lg">
                  <CheckCircle className="text-green-400" size={20} />
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl shadow-lg border border-purple-600/30 mb-8 p-4">
          <div className="flex items-center justify-between mb-4">
            <button 
              onClick={prevWeek}
              className="p-2 rounded-lg hover:bg-purple-600/20 transition-all duration-300 text-gray-300 hover:text-white hover:-translate-x-1"
            >
              <ArrowLeft size={20} />
            </button>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-medium text-gray-100">
                {format(currentWeek, 'MMMM yyyy')}
              </h2>
              <button
                onClick={goToToday}
                className="text-xs bg-gradient-to-r from-purple-600 to-blue-500 hover:from-purple-700 hover:to-blue-600 text-white px-2 py-1 rounded transition-all duration-300 shadow-lg hover:shadow-purple-500/20"
              >
                Danas
              </button>
            </div>
            <button 
              onClick={nextWeek}
              className="p-2 rounded-lg hover:bg-purple-600/20 transition-all duration-300 text-gray-300 hover:text-white hover:translate-x-1"
            >
              <ArrowRight size={20} />
            </button>
          </div>
          
          <div className="grid grid-cols-7 gap-1">
            {generateWeekDays().map((day, index) => (
              <button
                key={index}
                onClick={() => setSelectedDate(day)}
                className={`py-3 rounded-lg flex flex-col items-center transition-all duration-300 ${
                  isSameDay(day, selectedDate) ? 'bg-gradient-to-br from-purple-600 to-blue-500 text-white shadow-lg' : 
                  isToday(day) ? 'bg-purple-600/30 hover:bg-purple-600/40' : 
                  'hover:bg-purple-600/10 text-gray-300'
                }`}
              >
                <span className="text-xs md:text-sm">{format(day, 'EEE')}</span>
                <span className="text-base md:text-lg font-medium mt-1">{format(day, 'd')}</span>
                {termini.some(t => isSameDay(parseISO(t.datum), day)) && (
                  <span className={`w-1.5 h-1.5 rounded-full mt-1 ${
                    isSameDay(day, selectedDate) ? 'bg-white' : 'bg-purple-400'
                  }`}></span>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <h2 className="text-xl font-medium text-gray-100">
            Termini za {format(selectedDate, 'dd.MM.yyyy')}
            <span className="ml-2 text-sm text-gray-400">
              ({filteredTermini.length} {filteredTermini.length === 1 ? 'termin' : filteredTermini.length < 5 ? 'termina' : 'termina'})
            </span>
          </h2>
          <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto">
            <div className="relative w-full md:w-64">
              <input
                type="text"
                placeholder="Pretraži termine..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-gray-800/50 border border-gray-700 rounded-lg pl-10 pr-4 py-2 text-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent backdrop-blur-sm"
              />
              <Search className="absolute left-3 top-2.5 text-gray-500" size={18} />
            </div>
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 text-gray-300 hover:text-white bg-gray-800/50 hover:bg-gray-700/80 rounded-lg transition-all duration-300 border border-gray-700 backdrop-blur-sm"
            >
              <Filter size={18} />
              <span>Filteri</span>
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="bg-gray-800/50 backdrop-blur-sm rounded-xl p-4 mb-6 border border-gray-700 animate-fade-in">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Status</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                >
                  <option value="all">Svi statusi</option>
                  <option value="upcoming">Nadolazeći</option>
                  <option value="in-progress">U toku</option>
                  <option value="completed">Završeni</option>
                  <option value="cancelled">Otkazani</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </div>

      {filteredTermini.length === 0 ? (
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl shadow-lg border border-purple-600/30 p-10 text-center animate-fade-in">
          <div className="flex flex-col items-center justify-center">
            <CalendarX className="text-purple-500 mb-4" size={48} />
            <h3 className="text-2xl font-medium text-gray-100 mb-2">Nema termina za odabrani dan</h3>
            <p className="text-gray-400">Nemate zakazanih termina za {format(selectedDate, 'dd.MM.yyyy')}</p>
            {currentUser?.uloga !== 'klijent' && (
              <button 
                onClick={() => navigate('/termini/novi')}
                className="mt-6 flex items-center gap-2 px-4 py-2 text-white bg-gradient-to-r from-purple-600 to-blue-500 hover:from-purple-700 hover:to-blue-600 rounded-lg transition-all duration-300 shadow-lg hover:shadow-purple-500/20"
              >
                <Plus size={18} />
                <span>Zakaži novi termin</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTermini.map((termin) => (
            <div 
              key={termin.id} 
              className={`bg-gray-800/50 backdrop-blur-sm rounded-2xl shadow-lg overflow-hidden border transition-all duration-300 hover:shadow-lg ${
                termin.status === 'in-progress' ? 'border-yellow-500/50 shadow-yellow-500/10 hover:shadow-yellow-500/20' :
                termin.status === 'completed' ? 'border-green-500/50 shadow-green-500/10 hover:shadow-green-500/20' :
                termin.status === 'cancelled' ? 'border-red-500/50 shadow-red-500/10 hover:shadow-red-500/20' :
                'border-purple-600/30 hover:border-purple-500 shadow-purple-500/10 hover:shadow-purple-500/20'
              }`}
            >
              <div
                className={`p-6 cursor-pointer transition-all duration-300 ${expandedTermin === termin.id ? 'bg-gray-700/50' : 'hover:bg-gray-700/30'}`}
                onClick={() => setExpandedTermin(expandedTermin === termin.id ? null : termin.id)}
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-start space-x-4">
                    <div className={`p-3 rounded-lg flex-shrink-0 transition-all duration-300 ${
                      termin.status === 'in-progress' ? 'bg-yellow-600/10 hover:bg-yellow-600/20' :
                      termin.status === 'completed' ? 'bg-green-600/10 hover:bg-green-600/20' :
                      termin.status === 'cancelled' ? 'bg-red-600/10 hover:bg-red-600/20' :
                      'bg-purple-600/10 hover:bg-purple-600/20'
                    }`}>
                      <Scissors className={
                        termin.status === 'in-progress' ? 'text-yellow-400' :
                        termin.status === 'completed' ? 'text-green-400' :
                        termin.status === 'cancelled' ? 'text-red-400' :
                        'text-purple-400'
                      } size={20} />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-medium text-gray-100">{termin.usluga_naziv}</h3>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-1.5">
                        {currentUser?.uloga !== 'radnik' && (
                          <div className="flex items-center text-sm text-gray-400">
                            <User className="mr-1.5 w-4 h-4" />
                            <span>{termin.radnik_ime}</span>
                          </div>
                        )}
                        {currentUser?.uloga !== 'klijent' && (
                          <div className="flex items-center text-sm text-gray-400">
                            <User className="mr-1.5 w-4 h-4" />
                            <span>{termin.korisnik_ime}</span>
                          </div>
                        )}
                        <div className="flex items-center text-sm text-gray-400">
                          <Clock className="mr-1.5 w-4 h-4" />
                          <span>{formatTime(termin.datum_vrijeme)}</span>
                        </div>
                        <div className="flex items-center text-sm text-gray-400">
                          <CreditCard className="mr-1.5 w-4 h-4" />
                          <span>{termin.cijena}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-3">
                    {getStatusBadge(termin.status)}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpandedTermin(expandedTermin === termin.id ? null : termin.id);
                      }}
                      className="text-gray-400 hover:text-gray-200 p-1 transition-colors"
                    >
                      {expandedTermin === termin.id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                    </button>
                  </div>
                </div>
              </div>

              {expandedTermin === termin.id && (
                <div className="px-6 pb-6 pt-2 bg-gray-700/50 border-t border-gray-600 animate-fade-in">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div>
                      <h4 className="text-sm font-medium text-gray-400 mb-4 uppercase tracking-wider flex items-center">
                        <Info className="mr-2" size={16} />
                        Detalji klijenta
                      </h4>
                      <div className="space-y-4">
                        <div className="flex items-start">
                          <div className="bg-purple-600/10 p-2 rounded-lg mr-3 flex-shrink-0">
                            <User className="text-purple-400" size={18} />
                          </div>
                          <div>
                            <p className="text-sm text-gray-400 mb-1">Klijent:</p>
                            <p className="text-gray-100 font-medium">{termin.korisnik_ime}</p>
                          </div>
                        </div>
                        {termin.korisnik?.telefon && (
                          <div className="flex items-start">
                            <div className="bg-purple-600/10 p-2 rounded-lg mr-3 flex-shrink-0">
                              <Phone className="text-purple-400" size={18} />
                            </div>
                            <div>
                              <p className="text-sm text-gray-400 mb-1">Telefon:</p>
                              <p className="text-gray-100 font-medium">{termin.korisnik?.telefon}</p>
                            </div>
                          </div>
                        )}
                        {termin.korisnik?.email && (
                          <div className="flex items-start">
                            <div className="bg-purple-600/10 p-2 rounded-lg mr-3 flex-shrink-0">
                              <Mail className="text-purple-400" size={18} />
                            </div>
                            <div>
                              <p className="text-sm text-gray-400 mb-1">Email:</p>
                              <p className="text-gray-100 font-medium">{termin.korisnik?.email}</p>
                            </div>
                          </div>
                        )}
                        {termin.korisnik?.adresa && (
                          <div className="flex items-start">
                            <div className="bg-purple-600/10 p-2 rounded-lg mr-3 flex-shrink-0">
                              <MapPin className="text-purple-400" size={18} />
                            </div>
                            <div>
                              <p className="text-sm text-gray-400 mb-1">Adresa:</p>
                              <p className="text-gray-100 font-medium">{termin.korisnik?.adresa}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-gray-400 mb-4 uppercase tracking-wider flex items-center">
                        <Info className="mr-2" size={16} />
                        Detalji termina
                      </h4>
                      <div className="space-y-4">
                        <div className="flex items-start">
                          <div className="bg-purple-600/10 p-2 rounded-lg mr-3 flex-shrink-0">
                            <Scissors className="text-purple-400" size={18} />
                          </div>
                          <div>
                            <p className="text-sm text-gray-400 mb-1">Usluga:</p>
                            <p className="text-gray-100 font-medium">{termin.usluga_naziv}</p>
                          </div>
                        </div>
                        <div className="flex items-start">
                          <div className="bg-purple-600/10 p-2 rounded-lg mr-3 flex-shrink-0">
                            <Clock className="text-purple-400" size={18} />
                          </div>
                          <div>
                            <p className="text-sm text-gray-400 mb-1">Vrijeme:</p>
                            <p className="text-gray-100 font-medium">
                              {formatTime(termin.datum_vrijeme)} • {formatDate(termin.datum_vrijeme)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start">
                          <div className="bg-purple-600/10 p-2 rounded-lg mr-3 flex-shrink-0">
                            <CreditCard className="text-purple-400" size={18} />
                          </div>
                          <div>
                            <p className="text-sm text-gray-400 mb-1">Cijena:</p>
                            <p className="text-gray-100 font-medium">{termin.cijena}</p>
                          </div>
                        </div>
                        <div className="flex items-start">
                          <div className="bg-purple-600/10 p-2 rounded-lg mr-3 flex-shrink-0">
                            <Circle className="text-purple-400" size={18} />
                          </div>
                          <div className="w-full">
                            <p className="text-sm text-gray-400 mb-1">Status:</p>
                            <div className="flex flex-wrap items-center gap-3">
                              {getStatusBadge(termin.status)}
                              {currentUser?.uloga === 'radnik' && termin.status === 'in-progress' && (
                                <button
                                  onClick={() => {
                                    setTerminToComplete(termin);
                                    setShowConfirmDialog(true);
                                  }}
                                  className="bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-700 hover:to-emerald-600 text-white px-3 py-1 rounded-lg text-sm transition-all duration-300 shadow-lg hover:shadow-green-500/20"
                                >
                                  Završi termin
                                </button>
                              )}
                              {termin.status === 'upcoming' && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    cancelAppointment(termin.id);
                                  }}
                                  className="bg-gradient-to-r from-red-600 to-rose-500 hover:from-red-700 hover:to-rose-600 text-white px-3 py-1 rounded-lg text-sm transition-all duration-300 shadow-lg hover:shadow-red-500/20"
                                >
                                  Otkaži termin
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}