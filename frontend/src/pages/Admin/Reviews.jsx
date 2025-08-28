import React, { useState, useEffect } from 'react';
import { FiStar, FiTrash2, FiEye, FiSearch, FiUser, FiCalendar, FiClock } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { format } from 'date-fns';
import { bs } from 'date-fns/locale';

const Reviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedReview, setSelectedReview] = useState(null);
  
  const [filters, setFilters] = useState({
    rating: 'all',
    search: '',
    worker: 'all'
  });

  // Fetch reviews from API
  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const response = await axios.get('http://localhost:3000/recenzije');
        setReviews(response.data);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchReviews();
  }, []);

  // Format date with Bosnian locale
  const formatDate = (dateString) => {
    return format(new Date(dateString), 'dd MMMM yyyy', { locale: bs });
  };

  // Filter reviews based on filters
  const filteredReviews = reviews.filter(review => {
    return (
      (filters.rating === 'all' || review.ocjena.toString() === filters.rating) &&
      (filters.worker === 'all' || review.radnik_id.toString() === filters.worker) &&
      (filters.search === '' || 
       review.klijent.toLowerCase().includes(filters.search.toLowerCase()) ||
       review.komentar.toLowerCase().includes(filters.search.toLowerCase()))
    );
  });

  // Rating options for filter
  const ratingOptions = [
    { value: 'all', label: 'Sve ocjene' },
    { value: '5', label: '⭐️⭐️⭐️⭐️⭐️ (5)' },
    { value: '4', label: '⭐️⭐️⭐️⭐️ (4)' },
    { value: '3', label: '⭐️⭐️⭐️ (3)' },
    { value: '2', label: '⭐️⭐️ (2)' },
    { value: '1', label: '⭐️ (1)' }
  ];

  // Get unique workers for filter
  const workers = [...new Set(reviews.map(review => review.radnik_id))].map(id => {
    const review = reviews.find(r => r.radnik_id === id);
    return { 
      value: id.toString(), 
      label: review.radnik 
    };
  });

  // Delete review
  const deleteReview = async (id) => {
    try {
      await axios.delete(`http://localhost:3000/recenzije/${id}`);
      setReviews(reviews.filter(review => review.id !== id));
      toast.success('Recenzija uspješno obrisana');
    } catch (err) {
      toast.error('Greška pri brisanju recenzije');
    }
  };

  // Render star rating
  const renderStars = (rating) => {
    return Array(5).fill(0).map((_, i) => (
      <FiStar 
        key={i} 
        className={`w-5 h-5 ${i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
      />
    ));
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
      {/* Review Modal */}
      <AnimatePresence>
        {selectedReview && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedReview(null)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{selectedReview.klijent}</h3>
                  <p className="text-sm text-gray-500 flex items-center mt-1">
                    <FiCalendar className="mr-1.5" />
                    {formatDate(selectedReview.datum)}
                  </p>
                </div>
                <button 
                  onClick={() => setSelectedReview(null)}
                  className="text-gray-400 hover:text-gray-500"
                >
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="flex items-center mb-4">
                <div className="flex mr-2">
                  {renderStars(selectedReview.ocjena)}
                </div>
                <span className="text-lg font-medium text-gray-700">
                  {selectedReview.ocjena}.0
                </span>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg mb-4">
                <p className="text-gray-700 whitespace-pre-line">
                  {selectedReview.komentar || 'Nema komentara'}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <span className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm">
                  Radnik: {selectedReview.radnik}
                </span>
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
                <h1 className="text-3xl font-bold text-gray-900">Recenzije klijenata</h1>
                <p className="text-gray-500 mt-1">Pregled svih recenzija vaših klijenata</p>
              </div>
              
              <div className="mt-4 md:mt-0 flex flex-col sm:flex-row gap-3">
                <div className="relative flex-grow">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiSearch className="text-gray-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Pretraži recenzije..."
                    className="pl-10 w-full border border-gray-200 rounded-lg bg-white p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    value={filters.search}
                    onChange={(e) => setFilters({...filters, search: e.target.value})}
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <select
                    className="border border-gray-200 rounded-lg bg-white p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    value={filters.rating}
                    onChange={(e) => setFilters({...filters, rating: e.target.value})}
                  >
                    {ratingOptions.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                  
                  <select
                    className="border border-gray-200 rounded-lg bg-white p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    value={filters.worker}
                    onChange={(e) => setFilters({...filters, worker: e.target.value})}
                  >
                    <option value="all">Svi radnici</option>
                    {workers.map(worker => (
                      <option key={worker.value} value={worker.value}>{worker.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {filteredReviews.length > 0 ? (
              <div className="space-y-4">
                <AnimatePresence>
                  {filteredReviews.map((review) => (
                    <motion.div
                      key={review.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                      className="border border-gray-100 rounded-xl p-5 hover:shadow-md transition-all bg-gradient-to-r from-white to-gray-50"
                    >
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                          <h3 className="font-bold text-gray-900 flex items-center">
                            <FiUser className="mr-2 text-indigo-500" />
                            {review.klijent}
                          </h3>
                          <p className="text-sm text-gray-500 flex items-center mt-1">
                            <FiCalendar className="mr-1.5" />
                            {formatDate(review.datum)}
                          </p>
                        </div>
                        
                        <div className="flex items-center bg-yellow-50 px-4 py-2 rounded-full">
                          <div className="flex mr-2">
                            {renderStars(review.ocjena)}
                          </div>
                          <span className="text-sm font-medium text-yellow-700">
                            {review.ocjena}.0
                          </span>
                        </div>
                      </div>

                      <div className="mt-4">
                        <p className="text-gray-700 line-clamp-2">
                          {review.komentar}
                        </p>
                      </div>

                      <div className="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
                        <div className="flex flex-wrap gap-2">
                          <span className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm">
                            Radnik: {review.radnik}
                          </span>
                        </div>
                        
                        <div className="flex space-x-2">
                          <button 
                            onClick={() => setSelectedReview(review)}
                            className="text-indigo-600 hover:text-indigo-900 p-2 rounded-full hover:bg-indigo-50 transition-colors"
                          >
                            <FiEye className="w-5 h-5" />
                          </button>
                          <button 
                            onClick={() => deleteReview(review.id)}
                            className="text-red-600 hover:text-red-900 p-2 rounded-full hover:bg-red-50 transition-colors"
                          >
                            <FiTrash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-12"
              >
                <div className="mx-auto w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <FiSearch className="w-10 h-10 text-gray-400" />
                </div>
                <h3 className="text-xl font-medium text-gray-900">Nema pronađenih recenzija</h3>
                <p className="mt-1 text-gray-500">Pokušajte promijeniti kriterije pretrage</p>
              </motion.div>
            )}

            {filteredReviews.length > 0 && (
              <div className="flex flex-col sm:flex-row items-center justify-between mt-8 pt-6 border-t border-gray-100">
                <div className="text-sm text-gray-500 mb-4 sm:mb-0">
                  Prikazano <span className="font-medium">{filteredReviews.length}</span> od <span className="font-medium">{reviews.length}</span> recenzija
                </div>
                <div className="flex space-x-2">
                  <button className="px-4 py-2 border border-gray-200 rounded-lg bg-white text-gray-700 hover:bg-gray-50 transition-colors">
                    Prethodna
                  </button>
                  <button className="px-4 py-2 border border-gray-200 rounded-lg bg-white text-gray-700 hover:bg-gray-50 transition-colors">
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

export default Reviews;