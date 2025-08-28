import React from 'react';
import { FiStar, FiUser, FiCalendar } from 'react-icons/fi';

const RecentReviews = ({ reviews }) => {
  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Zadnje Recenzije</h2>
        <div className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm font-medium">
          {reviews.length} recenzija
        </div>
      </div>

      <div className="space-y-4">
        {reviews.map((review) => (
          <div key={review.id} className="p-4 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors">
            <div className="flex justify-between items-start mb-2">
              <div>
                <h3 className="font-medium text-gray-900 flex items-center">
                  <FiUser className="mr-2 text-indigo-500" />
                  {review.klijent}
                </h3>
                <p className="text-sm text-gray-500 flex items-center mt-1">
                  <FiCalendar className="mr-1.5" />
                  {new Date(review.datum).toLocaleDateString('bs-BA')}
                </p>
              </div>
              
              <div className="flex items-center bg-yellow-50 px-3 py-1 rounded-full">
                {[...Array(5)].map((_, i) => (
                  <FiStar
                    key={i}
                    className={`w-4 h-4 ${i < review.ocjena ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                  />
                ))}
                <span className="ml-1.5 text-sm font-medium text-yellow-700">
                  {review.ocjena}.0
                </span>
              </div>
            </div>

            <div className="mt-2">
              <p className="text-gray-700">{review.komentar}</p>
            </div>

            <div className="mt-3 pt-3 border-t border-gray-100 flex items-center text-sm text-gray-500">
              <span className="bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded mr-2">
                Radnik
              </span>
              {review.radnik}
            </div>
          </div>
        ))}
      </div>

      {reviews.length === 0 && (
        <div className="text-center py-8">
          <div className="mx-auto w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-3">
            <FiStar className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900">Nema recenzija</h3>
          <p className="mt-1 text-gray-500">Još nema dostupnih recenzija.</p>
        </div>
      )}
    </div>
  );
};

export default RecentReviews;