import { User, Mail, Lock, Phone, Eye } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    ime: '',
    prezime: '',
    email: '',
    lozinka: '',
    telefon: ''
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // Dodajemo ulogu "klijent" automatski
      const userData = {
        ...formData,
        uloga: 'klijent'
      };

      const response = await axios.post('http://localhost:3000/korisnici', userData);

      // Obavijesti korisnika o uspješnoj registraciji
      toast.success('Registracija uspješna! Možete se prijaviti.');

      // Preusmjeri na login stranicu
      navigate('/prijava');
      
    } catch (error) {
      // Poboljšana obrada grešaka
      if (error.response) {
        if (error.response.status === 409) {
          toast.error('Email već postoji u bazi podataka');
        } else if (error.response.status === 400) {
          toast.error('Neispravni podaci za registraciju');
        } else {
          toast.error('Došlo je do greške. Pokušajte ponovo.');
        }
      } else if (error.request) {
        toast.error('Server nije dostupan. Pokušajte ponovo kasnije.');
      } else {
        toast.error('Došlo je do greške. Pokušajte ponovo.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1a1625] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Dekorativni elementi */}
      <div className="absolute -top-32 -right-32 w-64 h-64 bg-[#802BB1] rounded-full filter blur-3xl opacity-20"></div>
      <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-[#a78bfa] rounded-full filter blur-3xl opacity-20"></div>
      
      <div className="w-full max-w-md z-10">
        {/* Register Card */}
        <div className="bg-[#2D283E] rounded-2xl shadow-2xl overflow-hidden border border-[#802BB1]/30">
          <div className="h-2 bg-gradient-to-r from-[#802BB1] to-[#a78bfa]"></div>

          <div className="p-8">
            <h2 className="text-3xl font-bold text-center text-[#D1D7E0] mb-2">
              Napravite nalog
            </h2>
            <p className="text-center text-[#D1D7E0]/80 mb-8">
              Registrujte se da biste pristupili uslugama
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Ime i Prezime */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ime" className="block text-sm font-medium text-[#D1D7E0]/80 mb-2">
                    Ime
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-[#802BB1]" />
                    </div>
                    <input
                      id="ime"
                      name="ime"
                      type="text"
                      required
                      value={formData.ime}
                      onChange={handleChange}
                      className="w-full bg-[#3a3452] border border-[#802BB1]/30 rounded-lg py-3 pl-10 pr-3 text-[#D1D7E0] placeholder-[#D1D7E0]/50 focus:outline-none focus:ring-2 focus:ring-[#802BB1] transition-all"
                      placeholder="Vaše ime"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="prezime" className="block text-sm font-medium text-[#D1D7E0]/80 mb-2">
                    Prezime
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-[#802BB1]" />
                    </div>
                    <input
                      id="prezime"
                      name="prezime"
                      type="text"
                      required
                      value={formData.prezime}
                      onChange={handleChange}
                      className="w-full bg-[#3a3452] border border-[#802BB1]/30 rounded-lg py-3 pl-10 pr-3 text-[#D1D7E0] placeholder-[#D1D7E0]/50 focus:outline-none focus:ring-2 focus:ring-[#802BB1] transition-all"
                      placeholder="Vaše prezime"
                    />
                  </div>
                </div>
              </div>

              {/* Email Input */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-[#D1D7E0]/80 mb-2">
                  Email adresa
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-[#802BB1]" />
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full bg-[#3a3452] border border-[#802BB1]/30 rounded-lg py-3 pl-10 pr-3 text-[#D1D7E0] placeholder-[#D1D7E0]/50 focus:outline-none focus:ring-2 focus:ring-[#802BB1] transition-all"
                    placeholder="vas@email.com"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div>
                <label htmlFor="lozinka" className="block text-sm font-medium text-[#D1D7E0]/80 mb-2">
                  Lozinka
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-[#802BB1]" />
                  </div>
                  <input
                    id="lozinka"
                    name="lozinka"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength="6"
                    value={formData.lozinka}
                    onChange={handleChange}
                    className="w-full bg-[#3a3452] border border-[#802BB1]/30 rounded-lg py-3 pl-10 pr-10 text-[#D1D7E0] placeholder-[#D1D7E0]/50 focus:outline-none focus:ring-2 focus:ring-[#802BB1] transition-all"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5 text-[#802BB1]" />
                    ) : (
                      <Eye className="h-5 w-5 text-[#802BB1]" />
                    )}
                  </button>
                </div>
                <p className="mt-1 text-xs text-[#D1D7E0]/50">Lozinka mora imati najmanje 6 karaktera</p>
              </div>

              {/* Telefon Input */}
              <div>
                <label htmlFor="telefon" className="block text-sm font-medium text-[#D1D7E0]/80 mb-2">
                  Broj telefona
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Phone className="h-5 w-5 text-[#802BB1]" />
                  </div>
                  <input
                    id="telefon"
                    name="telefon"
                    type="tel"
                    required
                    value={formData.telefon}
                    onChange={handleChange}
                    className="w-full bg-[#3a3452] border border-[#802BB1]/30 rounded-lg py-3 pl-10 pr-3 text-[#D1D7E0] placeholder-[#D1D7E0]/50 focus:outline-none focus:ring-2 focus:ring-[#802BB1] transition-all"
                    placeholder="06X XXX XXX"
                  />
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full bg-gradient-to-r from-[#802BB1] to-[#6a2399] text-white font-medium py-3 px-4 rounded-lg shadow-lg transition-all duration-300 flex items-center justify-center ${
                    loading ? 'opacity-70 cursor-not-allowed' : 'hover:from-[#6a2399] hover:to-[#802BB1] hover:shadow-xl'
                  }`}
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Registracija u toku...
                    </>
                  ) : (
                    <>
                      <User className="w-5 h-5 mr-2" />
                      Registrujte se
                    </>
                  )}
                </button>
              </div>
            </form>

            <div className="mt-8 text-center text-sm text-[#D1D7E0]/80">
              Već imate nalog?{' '}
              <NavLink 
                to="/prijava" 
                className="font-medium text-[#a78bfa] hover:text-[#802BB1] transition-colors"
              >
                Prijavite se
              </NavLink>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}