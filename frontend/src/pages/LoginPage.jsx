import { Lock, Mail, Eye, EyeOff } from 'lucide-react';
import { FaGoogle, FaFacebookF } from 'react-icons/fa';
import { useState } from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await axios.post('http://localhost:3000/korisnici/login', {
        email: formData.email,
        lozinka: formData.password
      });

      // Sačuvaj podatke u localStorage
      localStorage.setItem('user', JSON.stringify(response.data.korisnik));
      localStorage.setItem('token', response.data.token);
      console.log('Šaljem login zahtjev sa podacima:', formData);
      // Ako je označeno "Zapamti me", sačuvaj u sessionStorage
      if (formData.rememberMe) {
        sessionStorage.setItem('remembered', 'true');
      }

      // Postavi default axios headers za autorizaciju
      axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;

      // Obavijesti korisnika
      toast.success('Prijava uspješna!');
      
      // Osvježi stranicu kako bi Header prepoznao login
      window.location.href = '/';
      
    } catch (error) {
      // Poboljšana obrada grešaka
      if (error.response) {
        if (error.response.status === 401) {
          toast.error('Neispravni podaci za prijavu');
        } else if (error.response.status === 403) {
          toast.error('Niste ovlašteni za pristup');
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
        {/* Login Card */}
        <div className="bg-[#2D283E] rounded-2xl shadow-2xl overflow-hidden border border-[#802BB1]/30">
          <div className="h-2 bg-gradient-to-r from-[#802BB1] to-[#a78bfa]"></div>

          <div className="p-8">
            <h2 className="text-3xl font-bold text-center text-[#D1D7E0] mb-2">
              Dobrodošli nazad
            </h2>
            <p className="text-center text-[#D1D7E0]/80 mb-8">
              Prijavite se da pristupite svom nalogu
            </p>

            <form onSubmit={handleSubmit} className="space-y-6">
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
                <label htmlFor="password" className="block text-sm font-medium text-[#D1D7E0]/80 mb-2">
                  Lozinka
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-[#802BB1]" />
                  </div>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={formData.password}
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
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    name="rememberMe"
                    type="checkbox"
                    checked={formData.rememberMe}
                    onChange={handleChange}
                    className="h-4 w-4 bg-[#3a3452] border-[#802BB1] rounded focus:ring-[#802BB1]"
                  />
                  <label htmlFor="remember-me" className="ml-2 block text-sm text-[#D1D7E0]/80">
                    Zapamti me
                  </label>
                </div>

                <div className="text-sm">
                  <NavLink 
                    to="/reset-lozinke" 
                    className="font-medium text-[#a78bfa] hover:text-[#802BB1] transition-colors"
                  >
                    Zaboravili ste lozinku?
                  </NavLink>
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
                      Prijava u toku...
                    </>
                  ) : (
                    <>
                      <Lock className="w-5 h-5 mr-2" />
                      Prijavite se
                    </>
                  )}
                </button>
              </div>
            </form>

            <div className="mt-8">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#802BB1]/30"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-[#2D283E] text-[#D1D7E0]/80">
                    Ili prijavite se pomoću
                  </span>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  className="w-full inline-flex justify-center items-center py-3 px-4 border border-[#802BB1]/30 rounded-lg shadow-sm bg-[#3a3452] text-sm font-medium text-[#D1D7E0] hover:bg-[#802BB1]/10 transition-all"
                >
                  <FaGoogle className="w-5 h-5 text-[#DB4437]" />
                  <span className="ml-2">Google</span>
                </button>

                <button
                  type="button"
                  className="w-full inline-flex justify-center items-center py-3 px-4 border border-[#802BB1]/30 rounded-lg shadow-sm bg-[#3a3452] text-sm font-medium text-[#D1D7E0] hover:bg-[#802BB1]/10 transition-all"
                >
                  <FaFacebookF className="w-5 h-5 text-[#4267B2]" />
                  <span className="ml-2">Facebook</span>
                </button>
              </div>
            </div>

            <div className="mt-8 text-center text-sm text-[#D1D7E0]/80">
              Nemate nalog?{' '}
              <NavLink 
                to="/registracija" 
                className="font-medium text-[#a78bfa] hover:text-[#802BB1] transition-colors"
              >
                Registrujte se
              </NavLink>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}