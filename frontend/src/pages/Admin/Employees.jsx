import React, { useState, useEffect } from 'react';
import { FiEdit2, FiTrash2, FiPlus, FiSearch, FiStar, FiClock, FiCalendar, FiUser, FiMail, FiPhone, FiX, FiLock } from 'react-icons/fi';
import { FaCut, FaFan, FaShower, FaRegSmileBeam, FaRegFrown } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import { Tooltip } from 'react-tooltip';

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [newEmployee, setNewEmployee] = useState({
    ime: '',
    prezime: '',
    email: '',
    telefon: '',
    password: '',
    potvrdaPassworda: '',
    uloga: 'radnik',
    pozicija: 'Frizer',
    radno_vrijeme_od: '08:00',
    radno_vrijeme_do: '16:00',
    imageurl: ''
  });
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const [employeesRes, reviewsRes, appointmentsRes, servicesRes] = await Promise.all([
          fetch('http://localhost:3000/radnici'),
          fetch('http://localhost:3000/recenzije'),
          fetch('http://localhost:3000/termini'),
          fetch('http://localhost:3000/usluge')
        ]);

        if (!employeesRes.ok) throw new Error('Greška pri učitavanju radnika');
        if (!reviewsRes.ok) throw new Error('Greška pri učitavanju recenzija');
        if (!appointmentsRes.ok) throw new Error('Greška pri učitavanju termina');
        if (!servicesRes.ok) throw new Error('Greška pri učitavanju usluga');

        const [employeesData, reviewsData, appointmentsData, servicesData] = await Promise.all([
          employeesRes.json(),
          reviewsRes.json(),
          appointmentsRes.json(),
          servicesRes.json()
        ]);

        setEmployees(employeesData);
        setReviews(reviewsData);
        setAppointments(appointmentsData);
        setServices(servicesData);
      } catch (err) {
        setError(err.message);
        console.error('Fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const getEmployeeStats = (employeeId) => {
    const employeeReviews = reviews.filter(r => r.radnik_id === employeeId);
    const employeeAppointments = appointments.filter(a => a.radnik_id === employeeId);
    
    const rating = employeeReviews.length > 0 
      ? (employeeReviews.reduce((sum, review) => sum + review.ocjena, 0) / employeeReviews.length)
      : 0;
    
    const serviceStats = employeeAppointments.reduce((acc, app) => {
      const service = services.find(s => s.id === app.usluga_id);
      const serviceName = service ? service.naziv : 'Nepoznata usluga';
      acc[serviceName] = (acc[serviceName] || 0) + 1;
      return acc;
    }, {});

    const popularService = Object.entries(serviceStats).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Nema podataka';

    return {
      rating,
      totalAppointments: employeeAppointments.length,
      completedAppointments: employeeAppointments.filter(a => a.status === 'završeno').length,
      popularService,
      upcomingAppointments: employeeAppointments.filter(a => new Date(`${a.datum}T${a.vrijeme}`) > new Date()).length,
      reviewsCount: employeeReviews.length
    };
  };

  const getServiceIcon = (serviceName) => {
    const icons = {
      'Šišanje': <FaCut className="text-indigo-500" />,
      'Feniranje': <FaFan className="text-pink-500" />,
      'Brijanje': <FaShower className="text-blue-500" />,
      'Farbanje': <FaRegSmileBeam className="text-purple-500" />,
      'Manikir': <FaRegFrown className="text-yellow-500" />
    };
    return icons[serviceName] || <FiUser className="text-gray-500" />;
  };

  const addEmployee = async () => {
    try {
      if (!newEmployee.ime || !newEmployee.prezime || !newEmployee.email || !newEmployee.telefon || 
          !newEmployee.password || !newEmployee.potvrdaPassworda || !newEmployee.pozicija || 
          !newEmployee.radno_vrijeme_od || !newEmployee.radno_vrijeme_do) {
        throw new Error('Sva obavezna polja moraju biti popunjena');
      }

      if (newEmployee.password !== newEmployee.potvrdaPassworda) {
        throw new Error('Lozinke se ne podudaraju');
      }

      if (newEmployee.password.length < 6) {
        throw new Error('Lozinka mora imati najmanje 6 karaktera');
      }

      const userResponse = await fetch('http://localhost:3000/korisnici', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ime: newEmployee.ime,
          prezime: newEmployee.prezime,
          email: newEmployee.email,
          telefon: newEmployee.telefon,
          password: newEmployee.password,
          uloga: 'radnik'
        })
      });

      if (!userResponse.ok) {
        const errorData = await userResponse.json();
        throw new Error(errorData.error || 'Greška pri kreiranju korisnika');
      }

      const userData = await userResponse.json();

      const employeeResponse = await fetch('http://localhost:3000/radnici', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          korisnik_id: userData.id,
          pozicija: newEmployee.pozicija,
          radno_vrijeme_od: newEmployee.radno_vrijeme_od,
          radno_vrijeme_do: newEmployee.radno_vrijeme_do,
          imageurl: newEmployee.imageurl || 'default-profile.png'
        })
      });

      if (!employeeResponse.ok) {
        await fetch(`http://localhost:3000/korisnici/${userData.id}`, {
          method: 'DELETE'
        });
        
        const errorData = await employeeResponse.json();
        throw new Error(errorData.error || 'Greška pri kreiranju radnika');
      }

      const employeesRes = await fetch('http://localhost:3000/radnici');
      const employeesData = await employeesRes.json();
      setEmployees(employeesData);

      closeAddModal();
    } catch (err) {
      setError(err.message);
      console.error('Add employee error:', err);
    }
  };

  const updateEmployee = async () => {
    try {
      const response = await fetch(`http://localhost:3000/radnici/${selectedEmployee.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          pozicija: newEmployee.pozicija,
          radno_vrijeme_od: newEmployee.radno_vrijeme_od,
          radno_vrijeme_do: newEmployee.radno_vrijeme_do,
          imageurl: newEmployee.imageurl || selectedEmployee.imageurl
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Greška pri ažuriranju radnika');
      }

      const employeesRes = await fetch('http://localhost:3000/radnici');
      const employeesData = await employeesRes.json();
      setEmployees(employeesData);

      closeEditModal();
    } catch (err) {
      setError(err.message);
      console.error('Update employee error:', err);
    }
  };

  const deleteEmployee = async (id) => {
    try {
      const response = await fetch(`http://localhost:3000/radnici/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Greška pri brisanju radnika');
      }

      const employeesRes = await fetch('http://localhost:3000/radnici');
      const employeesData = await employeesRes.json();
      setEmployees(employeesData);
    } catch (err) {
      setError(err.message);
      console.error('Delete employee error:', err);
    }
  };

  const filteredEmployees = employees.filter(employee =>
    `${employee.ime} ${employee.prezime}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    employee.pozicija.toLowerCase().includes(searchTerm.toLowerCase()) ||
    employee.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const openEmployeeModal = (employee) => {
    setSelectedEmployee(employee);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedEmployee(null);
  };

  const openAddModal = () => {
    setIsAddModalOpen(true);
    setError(null);
  };

  const closeAddModal = () => {
    setIsAddModalOpen(false);
    setNewEmployee({
      ime: '',
      prezime: '',
      email: '',
      telefon: '',
      password: '',
      potvrdaPassworda: '',
      uloga: 'radnik',
      pozicija: 'Frizer',
      radno_vrijeme_od: '08:00',
      radno_vrijeme_do: '16:00',
      imageurl: ''
    });
  };

  const openEditModal = (employee) => {
    setSelectedEmployee(employee);
    setNewEmployee({
      ...newEmployee,
      pozicija: employee.pozicija,
      radno_vrijeme_od: employee.radno_vrijeme_od,
      radno_vrijeme_do: employee.radno_vrijeme_do,
      imageurl: employee.imageurl
    });
    setIsEditModalOpen(true);
    setError(null);
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setSelectedEmployee(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewEmployee(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const formData = new FormData();
      formData.append('slika', file);

      const response = await fetch('http://localhost:3000/radnici/upload', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        throw new Error('Greška pri uploadu slike');
      }

      const data = await response.json();
      setNewEmployee(prev => ({
        ...prev,
        imageurl: data.imagePath
      }));
    } catch (err) {
      setError(err.message);
      console.error('Image upload error:', err);
    }
  };

  if (loading) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex items-center justify-center min-h-[70vh]"
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="h-16 w-16 rounded-full border-t-4 border-b-4 border-indigo-600"
        />
      </motion.div>
    );
  }

  if (error) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex items-center justify-center min-h-[70vh]"
      >
        <div className="text-center p-8 bg-white rounded-2xl shadow-lg max-w-md border border-red-100">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 mb-4">
            <FiUser className="h-8 w-8 text-red-600" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Greška pri učitavanju</h3>
          <p className="text-gray-600 mb-6">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors shadow-md"
          >
            Pokušaj ponovo
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen p-4 md:p-8">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-7xl mx-auto"
      >
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900">Naš Tim</h1>
            <p className="text-lg text-gray-600 mt-2">Profesionalci koji će vas učiniti posebnim</p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-grow max-w-md">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiSearch className="text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Pretraži radnike..."
                className="pl-10 w-full border border-gray-200 rounded-xl bg-white p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent shadow-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button 
              className="flex items-center justify-center px-5 py-3 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white rounded-xl hover:opacity-90 transition-opacity shadow-md hover:shadow-lg"
              onClick={openAddModal}
              data-tooltip-id="add-employee-tooltip"
            >
              <FiPlus className="mr-2" />
              <span>Novi Radnik</span>
            </button>
            <Tooltip id="add-employee-tooltip" place="top">
              Dodajte novog člana tima
            </Tooltip>
          </motion.div>
        </div>

        {filteredEmployees.length > 0 ? (
          <motion.div 
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            <AnimatePresence>
              {filteredEmployees.map((employee) => {
                const stats = getEmployeeStats(employee.id);
                const serviceIcon = getServiceIcon(stats.popularService);
                const ratingPercentage = (stats.rating / 5) * 100;
                const completionPercentage = stats.totalAppointments > 0 
                  ? (stats.completedAppointments / stats.totalAppointments) * 100 
                  : 0;

                return (
                  <motion.div
                    key={employee.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.3 }}
                    whileHover={{ y: -5, boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)" }}
                    className="group bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 border border-gray-100"
                  >
                    <div className="relative h-48 bg-gradient-to-r from-indigo-50 to-purple-50 flex items-end p-6">
                      <div className="absolute -top-8 left-6">
                        <div className="relative h-20 w-20 rounded-full overflow-hidden border-4 border-white shadow-lg">
                          {employee.imageurl ? (
                            <img
                              src={`/images/${employee.imageurl}`}
                              alt={`${employee.ime} ${employee.prezime}`}
                              className="h-full w-full object-cover"
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = `https://ui-avatars.com/api/?name=${employee.ime}+${employee.prezime}&background=6366f1&color=fff&size=128`;
                              }}
                            />
                          ) : (
                            <div className="h-full w-full bg-indigo-200 flex items-center justify-center">
                              <FiUser className="h-10 w-10 text-indigo-600" />
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="ml-24">
                        <h3 className="text-xl font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">
                          {employee.ime} {employee.prezime}
                        </h3>
                        <p className="text-indigo-600 font-medium">{employee.pozicija}</p>
                      </div>
                      
                      <div className="absolute top-4 right-4 flex items-center bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full shadow-sm">
                        <span className="text-xs font-semibold text-indigo-600">
                          #{employee.id.toString().padStart(2, '0')}
                        </span>
                      </div>
                    </div>

                    <div className="p-6 pt-8">
                      <div className="grid grid-cols-2 gap-4 mb-6">
                        <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                          <div className="flex items-center space-x-2 text-gray-500 mb-1">
                            <FiClock className="h-4 w-4" />
                            <span className="text-xs font-medium">Radno vrijeme</span>
                          </div>
                          <p className="text-sm font-semibold text-gray-900">
                            {employee.radno_vrijeme_od} - {employee.radno_vrijeme_do}
                          </p>
                        </div>
                        <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                          <div className="flex items-center space-x-2 text-gray-500 mb-1">
                            {serviceIcon}
                            <span className="text-xs font-medium">Popularno</span>
                          </div>
                          <p className="text-sm font-semibold text-gray-900 truncate">
                            {stats.popularService}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <div className="flex items-center">
                              <FiStar className="h-4 w-4 text-yellow-400 mr-1" />
                              <span className="text-xs font-medium text-gray-500">
                                Ocjena ({stats.reviewsCount})
                              </span>
                            </div>
                            <span className="text-xs font-bold text-gray-700">
                              {stats.rating.toFixed(1)}/5
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                            <motion.div
                              className="bg-yellow-400 h-2 rounded-full"
                              initial={{ width: 0 }}
                              animate={{ width: `${ratingPercentage}%` }}
                              transition={{ duration: 1, delay: 0.3 }}
                            />
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-xs font-medium text-gray-500">
                              Završeni termini
                            </span>
                            <span className="text-xs font-bold text-gray-700">
                              {stats.completedAppointments}/{stats.totalAppointments}
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                            <motion.div
                              className="bg-green-500 h-2 rounded-full"
                              initial={{ width: 0 }}
                              animate={{ width: `${completionPercentage}%` }}
                              transition={{ duration: 1, delay: 0.5 }}
                            />
                          </div>
                        </div>

                        <div className="flex justify-between items-center bg-indigo-50 p-3 rounded-lg">
                          <div className="flex items-center space-x-2">
                            <FiCalendar className="h-4 w-4 text-indigo-600" />
                            <span className="text-sm font-medium text-indigo-600">Budući termini</span>
                          </div>
                          <span className="text-sm font-bold text-indigo-700 bg-white px-2 py-1 rounded-full">
                            {stats.upcomingAppointments}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="px-6 py-4 bg-gray-50 flex justify-between items-center border-t border-gray-100">
                      <div className="flex space-x-3">
                        <a 
                          href={`mailto:${employee.email}`}
                          className="text-gray-500 hover:text-indigo-600 transition-colors"
                          data-tooltip-id={`email-${employee.id}`}
                        >
                          <FiMail className="h-5 w-5" />
                        </a>
                        <Tooltip id={`email-${employee.id}`}>
                          Pošaljite email: {employee.email}
                        </Tooltip>
                        
                        <a 
                          href={`tel:${employee.telefon}`}
                          className="text-gray-500 hover:text-indigo-600 transition-colors"
                          data-tooltip-id={`phone-${employee.id}`}
                        >
                          <FiPhone className="h-5 w-5" />
                        </a>
                        <Tooltip id={`phone-${employee.id}`}>
                          Nazovite: {employee.telefon}
                        </Tooltip>
                      </div>
                      
                      <div className="flex space-x-2">
                        <button 
                          className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          onClick={() => openEditModal(employee)}
                          data-tooltip-id={`edit-${employee.id}`}
                        >
                          <FiEdit2 className="h-5 w-5" />
                        </button>
                        <Tooltip id={`edit-${employee.id}`}>
                          Uredi profil
                        </Tooltip>
                        
                        <button 
                          className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          onClick={() => deleteEmployee(employee.id)}
                          data-tooltip-id={`delete-${employee.id}`}
                        >
                          <FiTrash2 className="h-5 w-5" />
                        </button>
                        <Tooltip id={`delete-${employee.id}`}>
                          Ukloni radnika
                        </Tooltip>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16 bg-white rounded-2xl shadow-sm border border-gray-100"
          >
            <div className="mx-auto h-24 w-24 text-gray-300 mb-6">
              <FiUser className="h-full w-full opacity-50" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              {searchTerm ? 'Nema rezultata pretrage' : 'Nema dostupnih radnika'}
            </h3>
            <p className="text-gray-600 max-w-md mx-auto mb-6">
              {searchTerm 
                ? `Nema radnika koji odgovaraju vašoj pretrazi "${searchTerm}"`
                : 'Trenutno nema radnika u bazi podataka'}
            </p>
            {searchTerm && (
              <button 
                onClick={() => setSearchTerm('')}
                className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors"
              >
                Poništi pretragu
              </button>
            )}
          </motion.div>
        )}
      </motion.div>

      <AnimatePresence>
        {isModalOpen && selectedEmployee && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
            onClick={closeModal}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: "spring", damping: 25 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative h-48 bg-gradient-to-r from-indigo-500 to-purple-600 p-6">
                <div className="absolute -top-16 left-6">
                  <div className="relative h-32 w-32 rounded-full overflow-hidden border-4 border-white shadow-xl">
                    {selectedEmployee.imageurl ? (
                      <img
                        src={`/images/${selectedEmployee.imageurl}`}
                        alt={`${selectedEmployee.ime} ${selectedEmployee.prezime}`}
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = `https://ui-avatars.com/api/?name=${selectedEmployee.ime}+${selectedEmployee.prezime}&background=fff&color=6366f1&size=256`;
                        }}
                      />
                    ) : (
                      <div className="h-full w-full bg-indigo-200 flex items-center justify-center">
                        <FiUser className="h-16 w-16 text-indigo-600" />
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="ml-40 pt-8">
                  <h3 className="text-xl font-bold text-white">{selectedEmployee.ime} {selectedEmployee.prezime}</h3>
                  <p className="text-indigo-100">{selectedEmployee.pozicija}</p>
                </div>
                
                <button 
                  onClick={closeModal}
                  className="absolute top-4 right-4 text-white hover:text-indigo-200 transition-colors"
                >
                  <FiX className="h-6 w-6" />
                </button>
              </div>

              <div className="p-6">
                <div className="mb-6">
                  <h4 className="text-lg font-bold text-gray-900 mb-3">Radni detalji</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Radno vrijeme:</span>
                      <span className="font-medium">{selectedEmployee.radno_vrijeme_od} - {selectedEmployee.radno_vrijeme_do}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Pozicija:</span>
                      <span className="font-medium">{selectedEmployee.pozicija}</span>
                    </div>
                  </div>
                </div>

                <div className="mb-6">
                  <h4 className="text-lg font-bold text-gray-900 mb-3">Kontakt informacije</h4>
                  <div className="space-y-3">
                    <div className="flex items-center">
                      <FiMail className="h-5 w-5 text-gray-500 mr-3" />
                      <a 
                        href={`mailto:${selectedEmployee.email}`}
                        className="text-indigo-600 hover:underline"
                      >
                        {selectedEmployee.email}
                      </a>
                    </div>
                    <div className="flex items-center">
                      <FiPhone className="h-5 w-5 text-gray-500 mr-3" />
                      <a 
                        href={`tel:${selectedEmployee.telefon}`}
                        className="text-indigo-600 hover:underline"
                      >
                        {selectedEmployee.telefon}
                      </a>
                    </div>
                  </div>
                </div>

                <button 
                  className="w-full px-4 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                  onClick={closeModal}
                >
                  Zatvori
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isAddModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
            onClick={closeAddModal}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: "spring", damping: 25 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative bg-gradient-to-r from-indigo-500 to-purple-600 p-6">
                <h3 className="text-xl font-bold text-white">Dodaj novog radnika</h3>
                <button 
                  onClick={closeAddModal}
                  className="absolute top-4 right-4 text-white hover:text-indigo-200 transition-colors"
                >
                  <FiX className="h-6 w-6" />
                </button>
              </div>

              <div className="p-6">
                {error && (
                  <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
                    {error}
                  </div>
                )}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Profilna slika</label>
                    <div className="flex items-center space-x-4">
                      <div className="relative h-16 w-16 rounded-full overflow-hidden border-2 border-gray-200">
                        {newEmployee.imageurl ? (
                          <img
                            src={newEmployee.imageurl.startsWith('data:') ? 
                                 newEmployee.imageurl : 
                                 `/images/${newEmployee.imageurl}`}
                            alt="Profilna slika"
                            className="h-full w-full object-cover"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = 'https://ui-avatars.com/api/?name=N+R&background=6366f1&color=fff&size=128';
                            }}
                          />
                        ) : (
                          <div className="h-full w-full bg-indigo-100 flex items-center justify-center">
                            <FiUser className="h-8 w-8 text-indigo-500" />
                          </div>
                        )}
                      </div>
                      <label className="cursor-pointer">
                        <span className="px-4 py-2 bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 transition-colors text-sm font-medium">
                          Odaberi sliku
                          <input 
                            type="file" 
                            className="hidden" 
                            accept="image/*"
                            onChange={handleImageUpload}
                          />
                        </span>
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Ime *</label>
                    <input
                      type="text"
                      name="ime"
                      value={newEmployee.ime}
                      onChange={handleInputChange}
                      className="w-full border border-gray-200 rounded-lg bg-white p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Prezime *</label>
                    <input
                      type="text"
                      name="prezime"
                      value={newEmployee.prezime}
                      onChange={handleInputChange}
                      className="w-full border border-gray-200 rounded-lg bg-white p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                    <input
                      type="email"
                      name="email"
                      value={newEmployee.email}
                      onChange={handleInputChange}
                      className="w-full border border-gray-200 rounded-lg bg-white p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Telefon *</label>
                    <input
                      type="text"
                      name="telefon"
                      value={newEmployee.telefon}
                      onChange={handleInputChange}
                      className="w-full border border-gray-200 rounded-lg bg-white p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Lozinka *</label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={newEmployee.password}
                        onChange={handleInputChange}
                        className="w-full border border-gray-200 rounded-lg bg-white p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        required
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-indigo-600"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        <FiLock className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Potvrda lozinke *</label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        name="potvrdaPassworda"
                        value={newEmployee.potvrdaPassworda}
                        onChange={handleInputChange}
                        className="w-full border border-gray-200 rounded-lg bg-white p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        required
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-indigo-600"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        <FiLock className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Pozicija *</label>
                    <select
                      name="pozicija"
                      value={newEmployee.pozicija}
                      onChange={handleInputChange}
                      className="w-full border border-gray-200 rounded-lg bg-white p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
                    >
                      <option value="Frizer">Frizer</option>
                      <option value="Šišanje">Šišanje</option>
                      <option value="Feniranje">Feniranje</option>
                      <option value="Brijanje">Brijanje</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Radno vrijeme od *</label>
                      <input
                        type="time"
                        name="radno_vrijeme_od"
                        value={newEmployee.radno_vrijeme_od}
                        onChange={handleInputChange}
                        className="w-full border border-gray-200 rounded-lg bg-white p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Radno vrijeme do *</label>
                      <input
                        type="time"
                        name="radno_vrijeme_do"
                        value={newEmployee.radno_vrijeme_do}
                        onChange={handleInputChange}
                        className="w-full border border-gray-200 rounded-lg bg-white p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex space-x-3">
                  <button 
                    className="flex-1 px-4 py-2.5 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                    onClick={closeAddModal}
                  >
                    Otkaži
                  </button>
                  <button 
                    className="flex-1 px-4 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                    onClick={addEmployee}
                  >
                    Spremi
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isEditModalOpen && selectedEmployee && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
            onClick={closeEditModal}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: "spring", damping: 25 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative bg-gradient-to-r from-indigo-500 to-purple-600 p-6">
                <h3 className="text-xl font-bold text-white">Uredi radnika</h3>
                <button 
                  onClick={closeEditModal}
                  className="absolute top-4 right-4 text-white hover:text-indigo-200 transition-colors"
                >
                  <FiX className="h-6 w-6" />
                </button>
              </div>

              <div className="p-6">
                {error && (
                  <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
                    {error}
                  </div>
                )}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Profilna slika</label>
                    <div className="flex items-center space-x-4">
                      <div className="relative h-16 w-16 rounded-full overflow-hidden border-2 border-gray-200">
                        {newEmployee.imageurl ? (
                          <img
                            src={newEmployee.imageurl.startsWith('data:') ? 
                                 newEmployee.imageurl : 
                                 `/images/${newEmployee.imageurl}`}
                            alt="Profilna slika"
                            className="h-full w-full object-cover"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = `https://ui-avatars.com/api/?name=${selectedEmployee.ime}+${selectedEmployee.prezime}&background=6366f1&color=fff&size=128`;
                            }}
                          />
                        ) : (
                          <div className="h-full w-full bg-indigo-100 flex items-center justify-center">
                            <FiUser className="h-8 w-8 text-indigo-500" />
                          </div>
                        )}
                      </div>
                      <label className="cursor-pointer">
                        <span className="px-4 py-2 bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 transition-colors text-sm font-medium">
                          Promijeni sliku
                          <input 
                            type="file" 
                            className="hidden" 
                            accept="image/*"
                            onChange={handleImageUpload}
                          />
                        </span>
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Pozicija *</label>
                    <select
                      name="pozicija"
                      value={newEmployee.pozicija}
                      onChange={handleInputChange}
                      className="w-full border border-gray-200 rounded-lg bg-white p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
                    >
                      <option value="Frizer">Frizer</option>
                      <option value="Šišanje">Šišanje</option>
                      <option value="Feniranje">Feniranje</option>
                      <option value="Brijanje">Brijanje</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Radno vrijeme od *</label>
                      <input
                        type="time"
                        name="radno_vrijeme_od"
                        value={newEmployee.radno_vrijeme_od}
                        onChange={handleInputChange}
                        className="w-full border border-gray-200 rounded-lg bg-white p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Radno vrijeme do *</label>
                      <input
                        type="time"
                        name="radno_vrijeme_do"
                        value={newEmployee.radno_vrijeme_do}
                        onChange={handleInputChange}
                        className="w-full border border-gray-200 rounded-lg bg-white p-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex space-x-3">
                  <button 
                    className="flex-1 px-4 py-2.5 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                    onClick={closeEditModal}
                  >
                    Otkaži
                  </button>
                  <button 
                    className="flex-1 px-4 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                    onClick={updateEmployee}
                  >
                    Spremi promjene
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Employees;