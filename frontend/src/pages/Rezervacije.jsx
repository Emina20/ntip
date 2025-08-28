import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import {
  Calendar as CalendarIcon,
  Clock,
  Scissors,
  User,
  ChevronDown,
  ChevronUp,
  CheckCircle,
  AlertCircle,
  Loader2,
  Info,
  X,
  Plus,
  Phone,
  Mail
} from 'lucide-react';
import { format, isBefore, isSameDay, addMinutes, parse, startOfMonth, endOfMonth, addMonths } from 'date-fns';
import { hr } from 'date-fns/locale';

export default function RezervacijePage() {
  const [radnici, setRadnici] = useState([]);
  const [usluge, setUsluge] = useState([]);
  const [selectedRadnik, setSelectedRadnik] = useState(null);
  const [selectedUsluge, setSelectedUsluge] = useState([]);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [availableTimes, setAvailableTimes] = useState([]);
  const [showRadnikDetails, setShowRadnikDetails] = useState(null);
  const [step, setStep] = useState(1);
  const [existingAppointments, setExistingAppointments] = useState([]);
  const [calendarDays, setCalendarDays] = useState([]);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [refreshKey, setRefreshKey] = useState(0); // Added refresh key

  const totalDuration = selectedUsluge.reduce((sum, usluga) => sum + usluga.trajanje_minuta, 0);

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}min` : `${mins}min`;
  };

  const fetchAppointments = async () => {
    try {
      const response = await fetch('http://localhost:3000/termini');
      if (!response.ok) throw new Error('Greška pri učitavanju termina');
      return await response.json();
    } catch (err) {
      throw err;
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const [radniciRes, uslugeRes, appointmentsRes] = await Promise.all([
          fetch('http://localhost:3000/radnici').then(res => {
            if (!res.ok) throw new Error('Greška pri učitavanju radnika');
            return res.json();
          }),
          fetch('http://localhost:3000/usluge').then(res => {
            if (!res.ok) throw new Error('Greška pri učitavanju usluga');
            return res.json();
          }),
          fetchAppointments()
        ]);
        
        setRadnici(radniciRes);
        setUsluge(uslugeRes);
        setExistingAppointments(appointmentsRes);
        generateCalendarDays(currentMonth);
      } catch (err) {
        setError(err.message || 'Došlo je do greške pri učitavanju podataka');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [refreshKey]); // Added refreshKey as dependency

  const generateCalendarDays = (month) => {
    const startDate = startOfMonth(month);
    const endDate = endOfMonth(month);
    const days = [];
    let currentDate = new Date(startDate);
    
    const startDay = startDate.getDay();
    if (startDay > 0) {
      for (let i = startDay - 1; i >= 0; i--) {
        const date = new Date(startDate);
        date.setDate(-i);
        days.push({ date, isCurrentMonth: false, isDisabled: true });
      }
    }
    
    while (currentDate <= endDate) {
      const isDisabled = isBefore(currentDate, new Date()) || !selectedRadnik || isWorkerDayOff(currentDate, selectedRadnik);
      days.push({
        date: new Date(currentDate),
        isCurrentMonth: true,
        isDisabled,
        isSelected: date && isSameDay(currentDate, new Date(date))
      });
      currentDate.setDate(currentDate.getDate() + 1);
    }
    
    const endDay = endDate.getDay();
    if (endDay < 6) {
      for (let i = 1; i <= 6 - endDay; i++) {
        const date = new Date(endDate);
        date.setDate(endDate.getDate() + i);
        days.push({ date, isCurrentMonth: false, isDisabled: true });
      }
    }
    
    setCalendarDays(days);
  };

  const isWorkerDayOff = (date, worker) => {
    const day = date.getDay();
    return day === 0 || day === 6;
  };

  const handleMonthChange = (increment) => {
    const newMonth = addMonths(currentMonth, increment);
    setCurrentMonth(newMonth);
    generateCalendarDays(newMonth);
  };

  const handleDateSelect = (selectedDate) => {
    const formattedDate = format(selectedDate, 'yyyy-MM-dd');
    setDate(formattedDate);
  };

  const toggleServiceSelection = (usluga) => {
    setSelectedUsluge(prev => prev.some(u => u.id === usluga.id) 
      ? prev.filter(u => u.id !== usluga.id) 
      : [...prev, usluga]
    );
  };

  const generateAvailableSlots = (appointments, workStart, workEnd, duration) => {
    const slots = [];
    const slotDuration = 15;
    
    let currentTime = new Date(workStart);
    
    while (addMinutes(currentTime, duration) <= workEnd) {
      const slotEnd = addMinutes(currentTime, duration);
      let slotAvailable = true;
      
      for (const app of appointments) {
        const [hours, minutes] = app.vrijeme.split(':').map(Number);
        const appStart = new Date(app.datum);
        appStart.setHours(hours, minutes, 0, 0);
        const appEnd = addMinutes(appStart, app.trajanje_minuta);
        
        if (
          (currentTime >= appStart && currentTime < appEnd) ||
          (slotEnd > appStart && slotEnd <= appEnd) ||
          (currentTime <= appStart && slotEnd >= appEnd)
        ) {
          slotAvailable = false;
          break;
        }
      }
      
      if (slotAvailable) {
        slots.push(format(currentTime, 'HH:mm'));
      }
      
      currentTime = addMinutes(currentTime, slotDuration);
    }
    
    return slots;
  };

  useEffect(() => {
    if (selectedRadnik && date) {
      const workerAppointments = existingAppointments.filter(app => 
        app.radnik_id === selectedRadnik.id && 
        app.datum === date && 
        app.status !== 'otkazano'
      );
      
      const workStart = new Date(date);
      const [startHours, startMins] = selectedRadnik.radno_vrijeme_od.split(':').map(Number);
      workStart.setHours(startHours, startMins, 0, 0);
      
      const workEnd = new Date(date);
      const [endHours, endMins] = selectedRadnik.radno_vrijeme_do.split(':').map(Number);
      workEnd.setHours(endHours, endMins, 0, 0);
      
      const slots = generateAvailableSlots(workerAppointments, workStart, workEnd, totalDuration);
      setAvailableTimes(slots);
      setTime('');
    }
  }, [selectedRadnik, date, existingAppointments, totalDuration]);

  useEffect(() => {
    if (selectedRadnik) {
      generateCalendarDays(currentMonth);
    }
  }, [selectedRadnik, currentMonth]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      if (!user) {
        toast.info('Morate biti prijavljeni da biste rezervisali termin');
        window.location.href = `/prijava?returnUrl=${encodeURIComponent(window.location.pathname)}`;
        return;
      }
      
      if (!selectedRadnik || selectedUsluge.length === 0 || !date || !time) {
        throw new Error('Molimo popunite sva obavezna polja');
      }

      setSubmitting(true);
      
      const formattedTime = time.includes(':') ? time : `${time.substring(0, 2)}:${time.substring(2)}`;
      const formattedDate = format(new Date(date), 'yyyy-MM-dd');
      
      const response = await fetch('http://localhost:3000/termini', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          korisnik_id: user.id,
          radnik_id: selectedRadnik.id,
          usluga_ids: selectedUsluge.map(u => u.id),
          datum: formattedDate,
          vrijeme: formattedTime,
          status: 'zakazano'
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Došlo je do greške pri rezervaciji termina');
      }

      const data = await response.json();
      const newAppointments = Array.isArray(data) ? data : [data];
      setExistingAppointments(prev => [...prev, ...newAppointments]);
      toast.success('Uspešno rezervisano!');
      setStep(4);
    } catch (err) {
      setError(err.message);
      toast.error(err.message || 'Došlo je do greške pri rezervaciji termina');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = async () => {
    try {
      setLoading(true);
      const appointments = await fetchAppointments();
      setExistingAppointments(appointments);
      
      setSelectedRadnik(null);
      setSelectedUsluge([]);
      setDate('');
      setTime('');
      setStep(1);
      setError(null);
      generateCalendarDays(new Date());
      setRefreshKey(prev => prev + 1); // Force refresh
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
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
            onClick={resetForm}
            className="mt-4 bg-[#802BB1] text-white px-4 py-2 rounded-lg"
          >
            Pokušaj ponovo
          </button>
        </div>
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
            onClick={resetForm}
            className="mt-4 bg-[#802BB1] text-white px-4 py-2 rounded-lg"
          >
            Pokušaj ponovo
          </button>
        </div>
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
            onClick={resetForm}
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
      <div className="bg-[#2D283E] rounded-2xl shadow-xl border border-[#802BB1]/30 p-8 mb-10">
        <h1 className="text-3xl font-bold text-[#D1D7E0] mb-2 flex items-center">
          <CalendarIcon className="mr-3 text-[#802BB1]" size={28} />
          Rezervacije
        </h1>
        <p className="text-[#D1D7E0]/70">Odaberite usluge, frizera i termin koji vam odgovara</p>
      </div>

      <div className="bg-[#2D283E] rounded-2xl shadow-lg border border-[#802BB1]/30 mb-8 p-6">
        <div className="flex justify-between relative">
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-[#3a3452] -translate-y-1/2 z-0"></div>
          {[1, 2, 3, 4].map((stepNumber) => (
            <div key={`step-${stepNumber}`} className="flex flex-col items-center z-10">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${step >= stepNumber ? 'bg-[#802BB1] text-white' : 'bg-[#3a3452] text-[#D1D7E0]/50'} transition-colors duration-300`}>
                {stepNumber}
              </div>
              <span className={`mt-2 text-sm ${step >= stepNumber ? 'text-[#D1D7E0]' : 'text-[#D1D7E0]/50'}`}>
                {stepNumber === 1 && 'Usluge'}
                {stepNumber === 2 && 'Frizer'}
                {stepNumber === 3 && 'Termin'}
                {stepNumber === 4 && 'Potvrda'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {step === 1 && (
        <div className="bg-[#2D283E] rounded-2xl shadow-lg border border-[#802BB1]/30 p-8">
          <h2 className="text-2xl font-bold text-[#D1D7E0] mb-6 flex items-center">
            <Scissors className="mr-3 text-[#802BB1]" size={24} />
            Odaberite usluge
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {usluge.map((usluga) => {
              const isSelected = selectedUsluge.some(u => u.id === usluga.id);
              return (
                <div 
                  key={`usluga-${usluga.id}`}
                  onClick={() => toggleServiceSelection(usluga)}
                  className={`bg-[#3a3452] rounded-xl p-6 border-2 cursor-pointer transition-all duration-300 hover:border-[#802BB1] hover:shadow-lg ${
                    isSelected ? 'border-[#802BB1]' : 'border-transparent'
                  }`}
                >
                  <div className="flex items-start space-x-4">
                    <div className="bg-[#802BB1]/10 p-3 rounded-lg">
                      <Scissors className="text-[#A569BD]" size={20} />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <h3 className="text-xl font-medium text-[#D1D7E0]">{usluga.naziv}</h3>
                        {isSelected ? (
                          <button className="text-red-400 hover:text-red-300 p-1" onClick={(e) => { e.stopPropagation(); toggleServiceSelection(usluga); }}>
                            <X size={18} />
                          </button>
                        ) : (
                          <button className="text-green-400 hover:text-green-300 p-1" onClick={(e) => { e.stopPropagation(); toggleServiceSelection(usluga); }}>
                            <Plus size={18} />
                          </button>
                        )}
                      </div>
                      <p className="mt-2 text-[#D1D7E0]/70">{usluga.opis}</p>
                      <div className="mt-4 flex justify-between items-center">
                        <span className="text-[#A569BD] font-medium">{usluga.cijena} KM</span>
                        <span className="text-sm text-[#D1D7E0]/50">{formatDuration(usluga.trajanje_minuta)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {selectedUsluge.length > 0 && (
            <div className="mt-8 bg-[#3a3452] rounded-xl p-6 border border-[#802BB1]/30">
              <h3 className="text-lg font-medium text-[#D1D7E0] mb-4">Odabrane usluge</h3>
              <div className="space-y-4">
                {selectedUsluge.map(usluga => (
                  <div key={`selected-${usluga.id}`} className="flex justify-between items-center">
                    <div>
                      <h4 className="text-[#D1D7E0]">{usluga.naziv}</h4>
                      <p className="text-sm text-[#D1D7E0]/70">{formatDuration(usluga.trajanje_minuta)} • {usluga.cijena} KM</p>
                    </div>
                    <button onClick={() => toggleServiceSelection(usluga)} className="text-red-400 hover:text-red-300 p-1">
                      <X size={18} />
                    </button>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-[#802BB1]/30 flex justify-between items-center">
                <div>
                  <p className="text-sm text-[#D1D7E0]/70">Ukupno:</p>
                  <p className="text-[#D1D7E0]">{selectedUsluge.length} usluga • {formatDuration(totalDuration)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-[#D1D7E0]/70">Ukupna cijena:</p>
                  <p className="text-[#A569BD] font-medium text-lg">
                    {selectedUsluge.reduce((sum, usluga) => sum + usluga.cijena, 0)} KM
                  </p>
                </div>
              </div>
              <button
                onClick={() => setStep(2)}
                disabled={selectedUsluge.length === 0}
                className="mt-6 w-full bg-[#802BB1] hover:bg-[#8E44AD] text-white py-3 px-6 rounded-lg font-medium transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Nastavi na odabir frizera
              </button>
            </div>
          )}
        </div>
      )}

      {step === 2 && (
        <div className="bg-[#2D283E] rounded-2xl shadow-lg border border-[#802BB1]/30 p-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-[#D1D7E0] flex items-center">
              <User className="mr-3 text-[#802BB1]" size={24} />
              Odaberite frizera
            </h2>
            <button onClick={() => setStep(1)} className="text-[#D1D7E0]/70 hover:text-[#D1D7E0] flex items-center">
              <ChevronDown className="mr-1 rotate-90" size={18} />
              Nazad
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {radnici.map((radnik) => (
              <div 
                key={`radnik-${radnik.id}`}
                className={`bg-[#3a3452] rounded-xl p-6 border-2 transition-all duration-300 ${selectedRadnik?.id === radnik.id ? 'border-[#802BB1]' : 'border-transparent'}`}
              >
                <div className="flex items-start space-x-4">
                  <div className="relative">
                    <img src={radnik.imageurl} alt={radnik.ime} className="w-16 h-16 rounded-full object-cover border-2 border-[#802BB1]/50" />
                    <div className="absolute -bottom-1 -right-1 bg-green-500 rounded-full w-4 h-4 border-2 border-[#3a3452]"></div>
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-xl font-medium text-[#D1D7E0]">{radnik.ime} {radnik.prezime}</h3>
                        <p className="text-[#A569BD]">{radnik.pozicija}</p>
                      </div>
                      <button onClick={() => setShowRadnikDetails(showRadnikDetails === radnik.id ? null : radnik.id)} className="text-[#D1D7E0]/70 hover:text-[#D1D7E0] p-1">
                        {showRadnikDetails === radnik.id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                      </button>
                    </div>
                    
                    <div className="mt-4 flex items-center justify-between">
                      <div>
                        <p className="text-sm text-[#D1D7E0]/70">Radno vrijeme:</p>
                        <p className="text-[#D1D7E0]">{radnik.radno_vrijeme_od} - {radnik.radno_vrijeme_do}</p>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedRadnik(radnik);
                          setStep(3);
                          generateCalendarDays(currentMonth);
                        }}
                        className="bg-[#802BB1] hover:bg-[#8E44AD] text-white px-4 py-2 rounded-lg transition-colors duration-300"
                      >
                        Odaberi
                      </button>
                    </div>
                    
                    {showRadnikDetails === radnik.id && (
                      <div className="mt-4 pt-4 border-t border-[#802BB1]/30">
                        <div className="space-y-3">
                          <div className="flex items-center text-[#D1D7E0]/80">
                            <Phone className="mr-3 w-4 h-4" />
                            <span>{radnik.telefon}</span>
                          </div>
                          <div className="flex items-center text-[#D1D7E0]/80">
                            <Mail className="mr-3 w-4 h-4" />
                            <span>{radnik.email}</span>
                          </div>
                          <div className="flex items-start text-[#D1D7E0]/80">
                            <Info className="mr-3 mt-0.5 w-4 h-4" />
                            <span>Specijalizacija: {radnik.pozicija}</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="bg-[#2D283E] rounded-2xl shadow-lg border border-[#802BB1]/30 p-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-[#D1D7E0] flex items-center">
              <Clock className="mr-3 text-[#802BB1]" size={24} />
              Odaberite termin
            </h2>
            <button onClick={() => setStep(2)} className="text-[#D1D7E0]/70 hover:text-[#D1D7E0] flex items-center">
              <ChevronDown className="mr-1 rotate-90" size={18} />
              Nazad
            </button>
          </div>
          
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <div className="mb-6">
                  <h3 className="text-lg font-medium text-[#D1D7E0] mb-4">Odabrane usluge</h3>
                  <div className="bg-[#3a3452] rounded-xl p-4 border border-[#802BB1]/30">
                    {selectedUsluge.map(usluga => (
                      <div key={`selected-list-${usluga.id}`} className="flex justify-between items-center py-2 border-b border-[#802BB1]/30 last:border-0">
                        <div>
                          <h4 className="text-[#D1D7E0] font-medium">{usluga.naziv}</h4>
                          <p className="text-sm text-[#D1D7E0]/70">{formatDuration(usluga.trajanje_minuta)}</p>
                        </div>
                        <span className="text-[#A569BD] font-medium">{usluga.cijena} KM</span>
                      </div>
                    ))}
                    <div className="flex justify-between items-center pt-3 mt-3 border-t border-[#802BB1]/30">
                      <div>
                        <p className="text-sm text-[#D1D7E0]/70">Ukupno:</p>
                        <p className="text-[#D1D7E0]">{formatDuration(totalDuration)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-[#D1D7E0]/70">Ukupna cijena:</p>
                        <p className="text-[#A569BD] font-medium">
                          {selectedUsluge.reduce((sum, usluga) => sum + usluga.cijena, 0)} KM
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="mb-6">
                  <h3 className="text-lg font-medium text-[#D1D7E0] mb-4">Odabrani frizer</h3>
                  <div className="bg-[#3a3452] rounded-xl p-4 border border-[#802BB1]/30">
                    <div className="flex items-center space-x-3">
                      <img src={selectedRadnik.imageurl} alt={selectedRadnik.ime} className="w-12 h-12 rounded-full object-cover border-2 border-[#802BB1]/50" />
                      <div>
                        <h4 className="text-[#D1D7E0] font-medium">{selectedRadnik.ime} {selectedRadnik.prezime}</h4>
                        <p className="text-sm text-[#D1D7E0]/70">{selectedRadnik.pozicija}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div>
                <div className="mb-6">
                  <h3 className="text-lg font-medium text-[#D1D7E0] mb-4">Odaberite datum</h3>
                  <div className="bg-[#3a3452] rounded-xl p-4 border border-[#802BB1]/30">
                    <div className="flex items-center justify-between mb-4">
                      <button onClick={() => handleMonthChange(-1)} className="text-[#D1D7E0]/70 hover:text-[#D1D7E0] p-1">
                        <ChevronDown className="rotate-90" size={20} />
                      </button>
                      <h4 className="text-lg font-medium text-[#D1D7E0]">
                        {format(currentMonth, 'MMMM yyyy', { locale: hr })}
                      </h4>
                      <button onClick={() => handleMonthChange(1)} className="text-[#D1D7E0]/70 hover:text-[#D1D7E0] p-1">
                        <ChevronDown className="-rotate-90" size={20} />
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-7 gap-1 text-center">
                      {['P', 'U', 'S', 'Č', 'P', 'S', 'N'].map((day, index) => (
                        <div key={`day-${index}`} className="text-[#D1D7E0]/50 text-sm p-1">
                          {day}
                        </div>
                      ))}
                      
                      {calendarDays.map((day, index) => (
                        <button
                          key={`date-${index}`}
                          type="button"
                          onClick={() => !day.isDisabled && handleDateSelect(day.date)}
                          disabled={day.isDisabled}
                          className={`p-2 rounded-lg text-sm transition-colors duration-300 ${
                            day.isSelected 
                              ? 'bg-[#802BB1] text-white' 
                              : day.isDisabled 
                                ? 'text-[#D1D7E0]/30 cursor-not-allowed' 
                                : 'text-[#D1D7E0] hover:bg-[#802BB1]/20'
                          } ${!day.isCurrentMonth ? 'text-[#D1D7E0]/30' : ''}`}
                        >
                          {day.date.getDate()}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                
                {date && (
                  <div className="mb-6">
                    <h3 className="text-lg font-medium text-[#D1D7E0] mb-4">Odaberite vrijeme</h3>
                    {availableTimes.length > 0 ? (
                      <div className="grid grid-cols-3 gap-3">
                        {availableTimes.map((t, index) => (
                          <button
                            key={`time-${index}`}
                            type="button"
                            onClick={() => setTime(t)}
                            className={`py-2 px-3 rounded-lg border transition-colors duration-300 ${
                              time === t 
                                ? 'bg-[#802BB1] border-[#802BB1] text-white' 
                                : 'bg-[#3a3452] border-[#802BB1]/30 text-[#D1D7E0] hover:border-[#802BB1]'
                            }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="bg-[#3a3452] rounded-lg p-4 text-center text-[#D1D7E0]/70">
                        Nema dostupnih termina za odabrani datum
                      </div>
                    )}
                  </div>
                )}
                
                <div className="mt-8">
                  <button
                    type="submit"
                    disabled={!date || !time || submitting}
                    className="w-full bg-gradient-to-r from-[#802BB1] to-[#A569BD] text-white py-3 px-6 rounded-lg font-medium hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="animate-spin mr-2" size={20} />
                        Rezervisanje...
                      </>
                    ) : (
                      'Rezerviši termin'
                    )}
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      )}

      {step === 4 && (
        <div className="bg-[#2D283E] rounded-2xl shadow-lg border border-[#802BB1]/30 p-10 text-center">
          <div className="flex flex-col items-center justify-center">
            <CheckCircle className="text-green-400 mb-6" size={64} />
            <h2 className="text-3xl font-bold text-[#D1D7E0] mb-4">Rezervacija uspješna!</h2>
            <p className="text-xl text-[#D1D7E0]/80 mb-8 max-w-lg">
              Vaš termin sa {selectedRadnik.ime} {selectedRadnik.prezime} je rezervisan za {date} u {time}.
            </p>
            
            <div className="bg-[#3a3452] rounded-xl p-6 border border-[#802BB1]/30 w-full max-w-lg mb-8">
              <h3 className="text-xl font-medium text-[#D1D7E0] mb-4">Detalji rezervacije</h3>
              
              <div className="space-y-4 text-left mb-4">
                <div>
                  <h4 className="text-[#D1D7E0]/70 mb-2">Usluge:</h4>
                    {selectedUsluge.map(usluga => (
                      <div key={`confirmation-${usluga.id}`} className="flex justify-between">
                        <span className="text-[#D1D7E0]">{usluga.naziv}</span>
                        <span className="text-[#A569BD]">{usluga.cijena} KM</span>
                      </div>
                    ))}
                </div>
                
                <div className="pt-4 border-t border-[#802BB1]/30">
                  <div className="flex justify-between">
                    <span className="text-[#D1D7E0]/70">Frizer:</span>
                    <span className="text-[#D1D7E0]">{selectedRadnik.ime} {selectedRadnik.prezime}</span>
                  </div>
                  <div className="flex justify-between mt-2">
                    <span className="text-[#D1D7E0]/70">Datum i vrijeme:</span>
                    <span className="text-[#D1D7E0]">{date} u {time}</span>
                  </div>
                  <div className="flex justify-between mt-2">
                    <span className="text-[#D1D7E0]/70">Ukupno trajanje:</span>
                    <span className="text-[#D1D7E0]">{formatDuration(totalDuration)}</span>
                  </div>
                </div>
              </div>
              
              <div className="pt-4 border-t border-[#802BB1]/30 flex justify-between items-center">
                <span className="text-[#D1D7E0]/70">Ukupna cijena:</span>
                <span className="text-[#A569BD] font-medium text-xl">
                  {selectedUsluge.reduce((sum, usluga) => sum + usluga.cijena, 0)} KM
                </span>
              </div>
            </div>
            
            <div className="flex space-x-4">
              <button
                onClick={resetForm}
                className="bg-[#802BB1] text-white px-6 py-3 rounded-lg font-medium hover:opacity-90 transition-opacity"
              >
                Nova rezervacija
              </button>
              <button
                onClick={() => window.location.href = '/'}
                className="bg-[#3a3452] text-[#D1D7E0] px-6 py-3 rounded-lg font-medium hover:bg-[#4a4462] transition-colors"
              >
                Početna stranica
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}