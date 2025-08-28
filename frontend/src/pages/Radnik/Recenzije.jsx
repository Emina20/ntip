import { useEffect, useState } from 'react';
import axios from 'axios';
import { 
  Star, User, Calendar, MessageSquare, ChevronDown, ChevronUp, 
  Search, Filter, BarChart2, Smile, Frown, Meh, Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';

const RatingIcon = ({ rating }) => {
  if (rating >= 4) return <Smile className="text-green-400" size={16} />;
  if (rating === 3) return <Meh className="text-yellow-400" size={16} />;
  return <Frown className="text-red-400" size={16} />;
};

const ReviewCard = ({ 
  recenzija, 
  expandedReview, 
  setExpandedReview 
}) => {
  const isExpanded = expandedReview === recenzija.id;
  
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className={`bg-[#2a2438] rounded-xl shadow-lg overflow-hidden border ${
        isExpanded ? 'border-[#7950f2]' : 'border-[#3a3452]'
      }`}
    >
      <div
        className={`p-6 cursor-pointer transition-all ${
          isExpanded ? 'bg-[#3a3452]' : ''
        }`}
        onClick={() => setExpandedReview(isExpanded ? null : recenzija.id)}
      >
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <motion.div 
              whileHover={{ scale: 1.1 }}
              className={`p-3 rounded-lg ${
                recenzija.ocjena === 5 ? 'bg-green-500/10' :
                recenzija.ocjena >= 4 ? 'bg-blue-500/10' :
                recenzija.ocjena >= 3 ? 'bg-yellow-500/10' :
                'bg-red-500/10'
              }`}
            >
              <RatingIcon rating={recenzija.ocjena} />
            </motion.div>
            <div>
              <h3 className="text-lg font-bold text-[#f8f9fa]">{recenzija.klijent}</h3>
              <div className="flex items-center mt-1">
                <div className="flex mr-3">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i}
                      className={`w-5 h-5 ${i < recenzija.ocjena ? 'text-yellow-400 fill-yellow-400' : 'text-[#495057]'}`}
                    />
                  ))}
                </div>
                <span className="text-sm text-[#adb5bd]">
                  {format(new Date(recenzija.datum), 'dd.MM.yyyy')}
                </span>
              </div>
            </div>
          </div>
          <motion.div
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            animate={{ rotate: isExpanded ? 180 : 0 }}
          >
            <ChevronDown className="text-[#6c757d]" size={20} />
          </motion.div>
        </div>
      </div>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="px-6 pb-6 pt-2 bg-[#3a3452] border-t border-[#495057]">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2">
                  <h4 className="text-sm font-semibold text-[#adb5bd] mb-3">KOMENTAR</h4>
                  <div className="bg-[#2a2438] rounded-lg p-4 border border-[#495057] min-h-[100px]">
                    <p className="text-[#f8f9fa] whitespace-pre-line">
                      {recenzija.komentar || 'Klijent nije ostavio komentar'}
                    </p>
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-[#adb5bd] mb-3">DETALJI</h4>
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs text-[#6c757d] mb-1">KLIJENT</p>
                      <p className="text-[#f8f9fa]">{recenzija.klijent}</p>
                    </div>
                    {recenzija.radnik && (
                      <div>
                        <p className="text-xs text-[#6c757d] mb-1">RADNIK</p>
                        <p className="text-[#f8f9fa]">{recenzija.radnik}</p>
                      </div>
                    )}
                    <div>
                      <p className="text-xs text-[#6c757d] mb-1">DATUM</p>
                      <p className="text-[#f8f9fa]">
                        {format(new Date(recenzija.datum), 'dd.MM.yyyy')}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#6c757d] mb-1">OCJENA</p>
                      <div className="flex items-center">
                        <div className="flex mr-2">
                          {[...Array(5)].map((_, i) => (
                            <Star 
                              key={i}
                              className={`w-4 h-4 ${i < recenzija.ocjena ? 'text-yellow-400 fill-yellow-400' : 'text-[#495057]'}`}
                            />
                          ))}
                        </div>
                        <span className="text-[#f8f9fa]">
                          {recenzija.ocjena}/5
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const RatingDistribution = ({ distribution, total }) => {
  return (
    <div className="space-y-3">
      {[5, 4, 3, 2, 1].map((rating) => (
        <div key={rating} className="flex items-center">
          <div className="w-8 text-[#f8f9fa] flex items-center">
            {rating} <Star className="ml-1 text-yellow-400" size={14} />
          </div>
          <div className="flex-1 mx-2">
            <div className="w-full bg-[#3a3452] rounded-full h-2 overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${(distribution[rating] / total) * 100 || 0}%` }}
                transition={{ duration: 0.8, delay: rating * 0.05 }}
                className={`h-2 rounded-full ${
                  rating >= 4 ? 'bg-green-500' : 
                  rating === 3 ? 'bg-yellow-500' : 'bg-red-500'
                }`}
              />
            </div>
          </div>
          <div className="w-8 text-right text-[#adb5bd] text-sm">
            {distribution[rating] || 0}
          </div>
        </div>
      ))}
    </div>
  );
};

const SearchFilters = ({ 
  searchTerm, 
  setSearchTerm, 
  filterOption, 
  setFilterOption, 
  sortOption, 
  setSortOption 
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="md:col-span-2">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="text-[#6c757d]" size={18} />
          </div>
          <motion.input
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            type="text"
            placeholder="Pretraži recenzije..."
            className="w-full bg-[#3a3452] border border-[#495057] rounded-lg pl-10 pr-4 py-3 text-[#f8f9fa] focus:outline-none focus:ring-1 focus:ring-[#7950f2]"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Filter className="text-[#6c757d]" size={18} />
          </div>
          <motion.select
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="w-full bg-[#3a3452] border border-[#495057] rounded-lg pl-10 pr-4 py-3 text-[#f8f9fa] focus:outline-none focus:ring-1 focus:ring-[#7950f2]"
            value={filterOption}
            onChange={(e) => setFilterOption(e.target.value)}
          >
            <option value="all">Sve ocjene</option>
            <option value="5stars">⭐ 5 zvjezdica</option>
            <option value="4stars">⭐ 4 zvjezdice</option>
            <option value="3stars">⭐ 3 zvjezdice</option>
            <option value="2stars">⭐ 2 zvjezdice</option>
            <option value="1star">⭐ 1 zvjezdica</option>
          </motion.select>
        </div>
        <motion.select
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="w-full bg-[#3a3452] border border-[#495057] rounded-lg px-4 py-3 text-[#f8f9fa] focus:outline-none focus:ring-1 focus:ring-[#7950f2]"
          value={sortOption}
          onChange={(e) => setSortOption(e.target.value)}
        >
          <option value="newest">Najnovije</option>
          <option value="oldest">Najstarije</option>
          <option value="highest">Najviše ocjene</option>
          <option value="lowest">Najniže ocjene</option>
        </motion.select>
      </div>
    </div>
  );
};

const StatsCard = ({ averageRating, totalReviews, distribution }) => {
  return (
    <div className="bg-[#2a2438] rounded-xl shadow-lg p-6 border border-[#3a3452]">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-[#f8f9fa]">
          <BarChart2 className="inline mr-2 text-[#7950f2]" size={18} />
          STATISTIKA
        </h3>
        <div className="text-[#f8f9fa]">
          <span className="text-xl font-bold">{averageRating}</span>
          <span className="text-[#adb5bd]">/5</span>
        </div>
      </div>
      <RatingDistribution distribution={distribution} total={totalReviews} />
    </div>
  );
};

const EmptyState = ({ searchTerm, filterOption }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-[#2a2438] rounded-xl shadow-lg p-10 text-center border border-[#3a3452]"
    >
      <div className="flex flex-col items-center justify-center">
        <MessageSquare className="text-[#7950f2] mb-4" size={48} />
        <h3 className="text-2xl font-medium text-[#f8f9fa] mb-2">
          {searchTerm || filterOption !== 'all' ? 'Nema rezultata' : 'Nema recenzija'}
        </h3>
        <p className="text-[#adb5bd] mb-6">
          {searchTerm 
            ? 'Nijedna recenzija ne odgovara vašoj pretrazi' 
            : filterOption !== 'all'
            ? 'Nema recenzija sa odabranim filterom'
            : 'Još nema recenzija'}
        </p>
      </div>
    </motion.div>
  );
};

export default function MojeRecenzijePage() {
  const [recenzije, setRecenzije] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedReview, setExpandedReview] = useState(null);
  const [sortOption, setSortOption] = useState('newest');
  const [filterOption, setFilterOption] = useState('all');

  useEffect(() => {
    const fetchRecenzije = async () => {
      try {
        setLoading(true);
        const user = JSON.parse(localStorage.getItem('user'));
        const response = await axios.get('http://localhost:3000/recenzije');
        
        let userReviews = response.data;
        if (user?.uloga === 'radnik') {
          userReviews = response.data.filter(r => r.radnik_id === user.id);
        }

        setRecenzije(userReviews);
      } finally {
        setLoading(false);
      }
    };

    fetchRecenzije();
  }, []);

  const filteredRecenzije = recenzije
    .filter(recenzija => {
      const matchesSearch = 
        recenzija.klijent.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (recenzija.komentar && recenzija.komentar.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesFilter = 
        filterOption === 'all' || 
        (filterOption === '5stars' && recenzija.ocjena === 5) ||
        (filterOption === '4stars' && recenzija.ocjena === 4) ||
        (filterOption === '3stars' && recenzija.ocjena === 3) ||
        (filterOption === '2stars' && recenzija.ocjena === 2) ||
        (filterOption === '1star' && recenzija.ocjena === 1);
      
      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => {
      const dateA = new Date(a.datum);
      const dateB = new Date(b.datum);
      
      if (sortOption === 'newest') return dateB - dateA;
      if (sortOption === 'oldest') return dateA - dateB;
      if (sortOption === 'highest') return b.ocjena - a.ocjena;
      if (sortOption === 'lowest') return a.ocjena - b.ocjena;
      return 0;
    });

  const calculateAverageRating = () => {
    if (recenzije.length === 0) return '0.0';
    const sum = recenzije.reduce((acc, curr) => acc + curr.ocjena, 0);
    return (sum / recenzije.length).toFixed(1);
  };

  const getRatingDistribution = () => {
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    recenzije.forEach(r => distribution[r.ocjena]++);
    return distribution;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-[#1a1625]">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="rounded-full h-12 w-12 border-t-2 border-b-2 border-[#7950f2]"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1a1625] py-8 px-4 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="max-w-7xl mx-auto"
      >
        <motion.div
          initial={{ y: -20 }}
          animate={{ y: 0 }}
          className="mb-10"
        >
          <h1 className="text-3xl font-bold text-[#f8f9fa] mb-2">
            {JSON.parse(localStorage.getItem('user'))?.uloga === 'radnik' ? 'Moje Recenzije' : 'Sve Recenzije'}
          </h1>
          <p className="text-[#adb5bd]">{format(new Date(), 'EEEE, dd. MMMM yyyy')}</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
          <div className="lg:col-span-3">
            <motion.div
              initial={{ y: 20 }}
              animate={{ y: 0 }}
              className="bg-[#2a2438] rounded-xl shadow-lg p-6 border border-[#3a3452]"
            >
              <SearchFilters 
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                filterOption={filterOption}
                setFilterOption={setFilterOption}
                sortOption={sortOption}
                setSortOption={setSortOption}
              />
            </motion.div>
          </div>

          <StatsCard 
            averageRating={calculateAverageRating()} 
            totalReviews={recenzije.length} 
            distribution={getRatingDistribution()} 
          />
        </div>

        {filteredRecenzije.length === 0 ? (
          <EmptyState searchTerm={searchTerm} filterOption={filterOption} />
        ) : (
          <motion.div 
            layout
            className="grid grid-cols-1 gap-4"
          >
            <AnimatePresence>
              {filteredRecenzije.map((recenzija) => (
                <ReviewCard
                  key={recenzija.id}
                  recenzija={recenzija}
                  expandedReview={expandedReview}
                  setExpandedReview={setExpandedReview}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}