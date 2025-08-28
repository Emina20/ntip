import React, { useState, useEffect } from 'react';
import { FiCalendar, FiEdit2, FiTrash2, FiSearch, FiClock, FiUser, FiScissors, FiX } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import { format, parseISO } from 'date-fns';
import { bs } from 'date-fns/locale';
import { toast } from 'react-toastify';

const Appointments = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [deleteMode, setDeleteMode] = useState(false);

  const [filters, setFilters] = useState({
    status: 'all',
    employee: 'all',
    date: '',
    search: ''
  });

  const [formData, setFormData] = useState({
    korisnik_id: '',
    radnik_id: '',
    usluga_id: '',
    datum: '',
    vrijeme: '',
    status: 'zakazano'
  });

  const [workers, setWorkers] = useState([]);
  const [services, setServices] = useState([]);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const response = await fetch('http://localhost:3000/termini');
        if (!response.ok) throw new Error('Failed to fetch appointments');
        const data = await response.json();
        setAppointments(data);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
        toast.error('Greška pri učitavanju termina');
      }
    };
    fetchAppointments();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [workersRes, servicesRes] = await Promise.all([
          fetch('http://localhost:3000/radnici'),
          fetch('http://localhost:3000/usluge')
        ]);
        if (!workersRes.ok || !servicesRes.ok) throw new Error('Failed to fetch data');
        const workersData = await workersRes.json();
        const servicesData = await servicesRes.json();
        setWorkers(workersData);
        setServices(servicesData);
      } catch (err) {
        toast.error('Greška pri učitavanju podataka');
      }
    };
    fetchData();
  }, []);

  const formatDateTime = (dateStr, timeStr) => {
    try {
      const date = parseISO(`${dateStr}T${timeStr}`);
      return {
        date: format(date, 'dd MMMM yyyy', { locale: bs }),
        time: format(date, 'HH:mm'),
        fullDate: date
      };
    } catch (error) {
      return {
        date: dateStr,
        time: timeStr,
        fullDate: null
      };
    }
  };

  const filteredAppointments = appointments.filter(appt => {
    return (
      (filters.status === 'all' || appt.status === filters.status) &&
      (filters.employee === 'all' || appt.radnik_id.toString() === filters.employee) &&
      (filters.date === '' || appt.datum.includes(filters.date)) &&
      (filters.search === '' ||
        appt.klijent.toLowerCase().includes(filters.search.toLowerCase()) ||
        appt.id.toString().includes(filters.search))
    );
  });

  const statusOptions = [
    { value: 'all', label: 'Svi statusi' },
    { value: 'zakazano', label: 'Zakazano' },
    { value: 'završeno', label: 'Završeno' },
    { value: 'otkazano', label: 'Otkazano' }
  ];

  const handleEditClick = (appointment) => {
    setSelectedAppointment(appointment);
    setFormData({
      korisnik_id: appointment.korisnik_id,
      radnik_id: appointment.radnik_id,
      usluga_id: appointment.usluga_id,
      datum: appointment.datum,
      vrijeme: appointment.vrijeme,
      status: appointment.status
    });
    setEditMode(true);
  };

  const handleDeleteClick = (appointment) => {
    setSelectedAppointment(appointment);
    setDeleteMode(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const updateAppointment = async (e) => {
    e.preventDefault();
    
    try {
      const payload = {
        korisnik_id: Number(formData.korisnik_id),
        radnik_id: Number(formData.radnik_id),
        usluga_id: Number(formData.usluga_id),
        datum: formData.datum,
        vrijeme: formData.vrijeme,
        status: formData.status
      };

      const response = await fetch(`http://localhost:3000/termini/${selectedAppointment.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Greška pri ažuriranju');
      }

      const updatedAppointment = await response.json();
      setAppointments(appointments.map(appt => 
        appt.id === selectedAppointment.id ? updatedAppointment : appt
      ));
      
      toast.success('Termin uspješno ažuriran');
      setEditMode(false);
      setSelectedAppointment(null);
    } catch (err) {
      console.error('Greška:', err);
      toast.error(err.message || 'Greška pri ažuriranju termina');
    }
  };

  const confirmDelete = async () => {
    try {
      const response = await fetch(`http://localhost:3000/termini/${selectedAppointment.id}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) throw new Error('Greška pri brisanju');
      
      setAppointments(appointments.filter(appt => appt.id !== selectedAppointment.id));
      toast.success('Termin uspješno obrisan');
      setDeleteMode(false);
      setSelectedAppointment(null);
    } catch (err) {
      console.error('Greška:', err);
      toast.error(err.message || 'Greška pri brisanju termina');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border-l-4 border-red-500 p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen p-6">
      {/* Edit Modal */}
      <AnimatePresence>
        {editMode && selectedAppointment && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 relative"
            >
              <button
                onClick={() => setEditMode(false)}
                className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
              >
                <FiX className="w-6 h-6" />
              </button>

              <div className="mb-6">
                <h2 className="text-xl font-bold text-gray-900">Uredi termin</h2>
                <p className="text-sm text-gray-500">ID: {selectedAppointment.id}</p>
              </div>

              <form onSubmit={updateAppointment}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Klijent</label>
                    <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                      <p className="text-gray-900">{selectedAppointment.klijent}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Datum</label>
                      <input
                        type="date"
                        name="datum"
                        value={formData.datum}
                        onChange={handleInputChange}
                        className="w-full border border-gray-300 rounded-lg bg-white p-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Vrijeme</label>
                      <input
                        type="time"
                        name="vrijeme"
                        value={formData.vrijeme}
                        onChange={handleInputChange}
                        className="w-full border border-gray-300 rounded-lg bg-white p-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Radnik</label>
                    <select
                      name="radnik_id"
                      value={formData.radnik_id}
                      onChange={handleInputChange}
                      className="w-full border border-gray-300 rounded-lg bg-white p-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
                    >
                      <option value="">Odaberite radnika</option>
                      {workers.map(worker => (
                        <option key={worker.id} value={worker.id}>
                          {worker.ime} {worker.prezime}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Usluga</label>
                    <select
                      name="usluga_id"
                      value={formData.usluga_id}
                      onChange={handleInputChange}
                      className="w-full border border-gray-300 rounded-lg bg-white p-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
                    >
                      <option value="">Odaberite uslugu</option>
                      {services.map(service => (
                        <option key={service.id} value={service.id}>
                          {service.naziv} ({service.trajanje_minuta} min)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                      className="w-full border border-gray-300 rounded-lg bg-white p-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
                    >
                      <option value="zakazano">Zakazano</option>
                      <option value="završeno">Završeno</option>
                      <option value="otkazano">Otkazano</option>
                    </select>
                  </div>
                </div>

                <div className="mt-6 flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setEditMode(false)}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Odustani
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                  >
                    Sačuvaj promjene
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteMode && selectedAppointment && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 relative"
            >
              <button
                onClick={() => setDeleteMode(false)}
                className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
              >
                <FiX className="w-6 h-6" />
              </button>

              <div className="text-center">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                  <FiTrash2 className="h-6 w-6 text-red-600" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">Obriši termin</h3>
                <p className="text-sm text-gray-500 mb-6">
                  Da li ste sigurni da želite obrisati termin ID {selectedAppointment.id}?
                  <br />
                  Ova radnja se ne može poništiti.
                </p>
                <div className="flex justify-center space-x-3">
                  <button
                    onClick={() => setDeleteMode(false)}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Odustani
                  </button>
                  <button
                    onClick={confirmDelete}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                  >
                    Obriši
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl shadow-xl overflow-hidden"
        >
          <div className="p-6 md:p-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Upravljanje terminima</h1>
                <p className="text-gray-500 mt-1">Pregled svih zakazanih termina</p>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-xl mb-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select
                    className="w-full border border-gray-200 rounded-lg bg-white p-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    value={filters.status}
                    onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                  >
                    {statusOptions.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Radnik</label>
                  <select
                    className="w-full border border-gray-200 rounded-lg bg-white p-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    value={filters.employee}
                    onChange={(e) => setFilters({ ...filters, employee: e.target.value })}
                  >
                    <option value="all">Svi radnici</option>
                    {workers.map(worker => (
                      <option key={worker.id} value={worker.id}>
                        {worker.ime} {worker.prezime}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Datum</label>
                  <input
                    type="date"
                    className="w-full border border-gray-200 rounded-lg bg-white p-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    value={filters.date}
                    onChange={(e) => setFilters({ ...filters, date: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Pretraga</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FiSearch className="text-gray-400" />
                    </div>
                    <input
                      type="text"
                      placeholder="Pretraži termine..."
                      className="pl-10 w-full border border-gray-200 rounded-lg bg-white p-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      value={filters.search}
                      onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            </div>

            {filteredAppointments.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Klijent</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Usluga</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Datum</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vrijeme</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Akcije</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredAppointments.map(appt => {
                      const dateTime = formatDateTime(appt.datum, appt.vrijeme);
                      return (
                        <tr key={appt.id} className="hover:bg-gray-50">
                          <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{appt.id}</td>
                          <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">{appt.klijent}</td>
                          <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                            <div className="flex items-center">
                              <FiScissors className="mr-2 text-indigo-500" />
                              {appt.usluga} ({appt.trajanje_minuta} min)
                            </div>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                            <div className="flex items-center">
                              <FiCalendar className="mr-2 text-indigo-500" />
                              {dateTime.date}
                            </div>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-900">
                            <div className="flex items-center">
                              <FiClock className="mr-2 text-indigo-500" />
                              {appt.vrijeme}
                            </div>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <span className={`px-2.5 py-0.5 text-xs rounded-full ${appt.status === 'zakazano' ? 'bg-blue-100 text-blue-800' :
                                appt.status === 'završeno' ? 'bg-green-100 text-green-800' :
                                  'bg-red-100 text-red-800'
                              }`}>
                              {appt.status === 'zakazano' ? 'Zakazano' :
                                appt.status === 'završeno' ? 'Završeno' : 'Otkazano'}
                            </span>
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex space-x-2">
                              <button
                                onClick={() => handleEditClick(appt)}
                                className="text-indigo-600 hover:text-indigo-900 p-1.5 rounded-full hover:bg-indigo-50 transition-colors"
                                title="Uredi"
                              >
                                <FiEdit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteClick(appt)}
                                className="text-red-600 hover:text-red-900 p-1.5 rounded-full hover:bg-red-50 transition-colors"
                                title="Obriši"
                              >
                                <FiTrash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="mx-auto w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <FiSearch className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900">Nema pronađenih termina</h3>
                <p className="mt-1 text-sm text-gray-500">Pokušajte promijeniti kriterije pretrage</p>
              </div>
            )}

            {filteredAppointments.length > 0 && (
              <div className="flex flex-col sm:flex-row items-center justify-between mt-6 pt-5 border-t border-gray-200">
                <div className="text-xs text-gray-500 mb-3 sm:mb-0">
                  Prikazano <span className="font-medium">{filteredAppointments.length}</span> od <span className="font-medium">{appointments.length}</span> termina
                </div>
                <div className="flex space-x-2">
                  <button className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg bg-white text-gray-700 hover:bg-gray-50 transition-colors">
                    Prethodna
                  </button>
                  <button className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg bg-white text-gray-700 hover:bg-gray-50 transition-colors">
                    Sljedeća
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Appointments;