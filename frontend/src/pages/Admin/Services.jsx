import React, { useState, useEffect } from 'react';
import { FiScissors, FiEdit2, FiTrash2, FiPlus, FiSearch, FiClock, FiDollarSign, FiX } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-toastify';

const Services = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentService, setCurrentService] = useState(null);
  const [formData, setFormData] = useState({
    naziv: '',
    opis: '',
    cijena: '',
    trajanje_minuta: 30
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch services from API
  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await fetch('http://localhost:3000/usluge');
        
        if (!response.ok) {
          throw new Error('Failed to fetch services');
        }

        const data = await response.json();
        
        if (!Array.isArray(data)) {
          throw new Error('Invalid data format received');
        }

        setServices(data || []);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
        toast.error('Greška pri učitavanju usluga');
        console.error('Fetch error:', err);
      }
    };
    fetchServices();
  }, []);

  const filteredServices = services.filter(service => {
    const naziv = service?.naziv || '';
    const opis = service?.opis || '';
    return (
      naziv.toLowerCase().includes(searchTerm.toLowerCase()) ||
      opis.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleEdit = (service) => {
    setCurrentService(service);
    setFormData({
      naziv: service.naziv || '',
      opis: service.opis || '',
      cijena: service.cijena || '',
      trajanje_minuta: service.trajanje_minuta || 30
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      let response;
      if (currentService) {
        // Update existing service
        response = await fetch(`http://localhost:3000/usluge/${currentService.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formData)
        });
      } else {
        // Create new service
        response = await fetch('http://localhost:3000/usluge', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formData)
        });
      }

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Greška pri spremanju usluge');
      }

      const updatedService = await response.json();
      
      if (currentService) {
        setServices(services.map(svc => 
          svc.id === currentService.id ? updatedService : svc
        ));
        toast.success('Usluga uspješno ažurirana');
      } else {
        setServices([...services, updatedService]);
        toast.success('Usluga uspješno dodana');
      }

      setIsModalOpen(false);
      setCurrentService(null);
      setFormData({
        naziv: '',
        opis: '',
        cijena: '',
        trajanje_minuta: 30
      });
      
      // Reload the data
      const refreshResponse = await fetch('http://localhost:3000/usluge');
      const refreshData = await refreshResponse.json();
      setServices(refreshData || []);
    } catch (err) {
      console.error('Greška:', err);
      toast.error(err.message || 'Greška pri spremanju usluge');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Da li ste sigurni da želite obrisati ovu uslugu?')) return;
    
    try {
      const response = await fetch(`http://localhost:3000/usluge/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error('Greška pri brisanju usluge');
      }

      setServices(services.filter(service => service.id !== id));
      toast.success('Usluga uspješno obrisana');
      
      // Reload the data
      const refreshResponse = await fetch('http://localhost:3000/usluge');
      const refreshData = await refreshResponse.json();
      setServices(refreshData || []);
    } catch (err) {
      console.error('Greška:', err);
      toast.error(err.message || 'Greška pri brisanju usluge');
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
      {/* Edit/Create Modal */}
      <AnimatePresence>
        {isModalOpen && (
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
                onClick={() => {
                  setIsModalOpen(false);
                  setCurrentService(null);
                  setFormData({
                    naziv: '',
                    opis: '',
                    cijena: '',
                    trajanje_minuta: 30
                  });
                }}
                className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
              >
                <FiX className="w-6 h-6" />
              </button>

              <div className="mb-6">
                <h2 className="text-xl font-bold text-gray-900">
                  {currentService ? 'Uredi uslugu' : 'Dodaj novu uslugu'}
                </h2>
                <p className="text-sm text-gray-500">
                  {currentService ? `ID: ${currentService.id}` : 'Nova usluga'}
                </p>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Naziv usluge</label>
                    <input
                      type="text"
                      name="naziv"
                      value={formData.naziv}
                      onChange={handleInputChange}
                      className="w-full border border-gray-300 rounded-lg bg-white p-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Opis</label>
                    <textarea
                      name="opis"
                      value={formData.opis}
                      onChange={handleInputChange}
                      className="w-full border border-gray-300 rounded-lg bg-white p-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      rows="3"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Cijena (KM)</label>
                      <input
                        type="number"
                        name="cijena"
                        value={formData.cijena}
                        onChange={handleInputChange}
                        className="w-full border border-gray-300 rounded-lg bg-white p-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        min="0"
                        step="0.01"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Trajanje (min)</label>
                      <input
                        type="number"
                        name="trajanje_minuta"
                        value={formData.trajanje_minuta}
                        onChange={handleInputChange}
                        className="w-full border border-gray-300 rounded-lg bg-white p-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                        min="1"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => {
                      setIsModalOpen(false);
                      setCurrentService(null);
                      setFormData({
                        naziv: '',
                        opis: '',
                        cijena: '',
                        trajanje_minuta: 30
                      });
                    }}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Odustani
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <span className="flex items-center justify-center">
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        {currentService ? 'Spremanje...' : 'Dodavanje...'}
                      </span>
                    ) : (
                      currentService ? 'Spremi promjene' : 'Dodaj uslugu'
                    )}
                  </button>
                </div>
              </form>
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
                <h1 className="text-2xl font-bold text-gray-900">Upravljanje uslugama</h1>
                <p className="text-gray-500 mt-1">Pregled i upravljanje svim uslugama</p>
              </div>
              <div className="mt-4 md:mt-0 flex items-center space-x-3">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiSearch className="text-gray-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Pretraži usluge..."
                    className="pl-10 w-full border border-gray-300 rounded-lg bg-white p-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <button
                  className="flex items-center px-4 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                  onClick={() => {
                    setCurrentService(null);
                    setFormData({
                      naziv: '',
                      opis: '',
                      cijena: '',
                      trajanje_minuta: 30
                    });
                    setIsModalOpen(true);
                  }}
                >
                  <FiPlus className="mr-2" />
                  <span>Nova usluga</span>
                </button>
              </div>
            </div>

            {filteredServices.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Naziv</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Opis</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        <div className="flex items-center">
                          <FiClock className="mr-1.5" /> Trajanje
                        </div>
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        <div className="flex items-center">
                          <FiDollarSign className="mr-1.5" /> Cijena
                        </div>
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Akcije</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredServices.map(service => (
                      <tr key={service.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <FiScissors className="mr-3 text-indigo-500" />
                            <span className="text-sm font-medium text-gray-900">{service.naziv || 'Nepoznato'}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900 max-w-xs">
                          <p className="truncate">{service.opis || 'Nema opisa'}</p>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {service.trajanje_minuta || 0} min
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {service.cijena || '0.00'} KM
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handleEdit(service)}
                              className="text-indigo-600 hover:text-indigo-900 p-1.5 rounded-full hover:bg-indigo-50 transition-colors"
                              title="Uredi"
                            >
                              <FiEdit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(service.id)}
                              className="text-red-600 hover:text-red-900 p-1.5 rounded-full hover:bg-red-50 transition-colors"
                              title="Obriši"
                            >
                              <FiTrash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="mx-auto w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <FiSearch className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900">Nema pronađenih usluga</h3>
                <p className="mt-1 text-sm text-gray-500">Pokušajte promijeniti kriterije pretrage</p>
              </div>
            )}

            {filteredServices.length > 0 && (
              <div className="flex flex-col sm:flex-row items-center justify-between mt-6 pt-5 border-t border-gray-200">
                <div className="text-xs text-gray-500 mb-3 sm:mb-0">
                  Prikazano <span className="font-medium">1-{filteredServices.length}</span> od <span className="font-medium">{services.length}</span> usluga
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

export default Services;