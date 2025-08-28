import { useState, useEffect } from 'react';
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Menu, X, Home, Scissors, Calendar, User, Info,
  GalleryThumbnails, LogOut, ChevronDown, ChevronUp, Clock, Bell, BellDot,
  Star, ClipboardList, Users
} from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-toastify';

function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem('user');
    return storedUser ? JSON.parse(storedUser) : null;
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  }, [user]);

  const fetchNotifications = async (userId) => {
    try {
      const response = await axios.get(`http://localhost:3000/notifikacije?korisnik_id=${userId}`);
      setNotifications(response.data);
      setUnreadCount(response.data.filter(n => n.status === 'nepročitano').length);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const handleAnchorClick = (e, hash) => {
    e.preventDefault();
    if (location.pathname === '/') {
      const element = document.querySelector(hash);
      if (element) element.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/');
      setTimeout(() => {
        const element = document.querySelector(hash);
        if (element) element.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
    setMobileMenuOpen(false);
  };

  const handleLogin = (userData) => {
    setUser(userData);
    fetchNotifications(userData.id);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
    navigate('/');
    toast.success('Uspešno ste se odjavili');
  };

  const toggleUserDropdown = () => {
    setUserDropdownOpen(!userDropdownOpen);
    setNotificationsOpen(false);
  };

  const toggleNotifications = async () => {
    if (!notificationsOpen && user) {
      try {
        await axios.put(`http://localhost:3000/notifikacije/${user.id}/procitano`);
        setUnreadCount(0);
      } catch (error) {
        console.error('Error marking notifications as read:', error);
      }
    }
    setNotificationsOpen(!notificationsOpen);
    setUserDropdownOpen(false);
  };

  const deleteNotification = async (id) => {
    try {
      await axios.delete(`http://localhost:3000/notifikacije/${id}`);
      setNotifications(notifications.filter(n => n.id !== id));
      toast.success('Notifikacija obrisana');
    } catch (error) {
      toast.error('Greška pri brisanju notifikacije');
    }
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userDropdownOpen && !e.target.closest('.user-dropdown')) {
        setUserDropdownOpen(false);
      }
      if (notificationsOpen && !e.target.closest('.notifications-dropdown')) {
        setNotificationsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [userDropdownOpen, notificationsOpen]);

  return (
    <header className="bg-[#2D283E] sticky top-0 z-50 shadow-2xl border-b border-[#2A2438]">
      <div className="hidden lg:block">
        <div className="max-w-8xl mx-auto px-10">
          <div className="flex items-center justify-between py-5">
            <nav className="flex space-x-12">
              <NavLink
                to="/"
                end
                className={({ isActive }) => `flex items-center ${isActive ? 'text-white' : 'text-[#E2DAEB]'} hover:text-white transition-colors duration-300 text-lg font-medium group`}
              >
                <Home className="w-5 h-5 mr-2 text-[#A569BD]" />
                Početna
              </NavLink>

              <NavLink
                to="/#onama"
                onClick={(e) => handleAnchorClick(e, '#onama')}
                className="flex items-center text-[#E2DAEB] hover:text-white transition-colors duration-300 text-lg font-medium group"
              >
                <Info className="w-5 h-5 mr-2 text-[#A569BD]" />
                O nama
              </NavLink>

              <NavLink
                to="/#usluge"
                onClick={(e) => handleAnchorClick(e, '#usluge')}
                className="flex items-center text-[#E2DAEB] hover:text-white transition-colors duration-300 text-lg font-medium group"
              >
                <Scissors className="w-5 h-5 mr-2 text-[#A569BD]" />
                Usluge
              </NavLink>
            </nav>

            <div className="flex flex-col items-center mx-12 transform hover:scale-105 transition-all duration-500">
              <Link to="/">
                <img src="/images/aaa.png" alt="LaDive Logo" className="h-28 w-28 object-contain filter drop-shadow-lg" />
              </Link>
            </div>

            <nav className="flex items-center space-x-8">
              <NavLink
                to="/#galerija"
                onClick={(e) => handleAnchorClick(e, '#galerija')}
                className="flex items-center text-[#E2DAEB] hover:text-white transition-colors duration-300 text-lg font-medium group"
              >
                <GalleryThumbnails className="w-5 h-5 mr-2 text-[#A569BD]" />
                Galerija
              </NavLink>
              {user?.uloga !== 'radnik' && (
                <>
                  <NavLink
                    to="/rezervacije"
                    className={({ isActive }) =>
                      `flex items-center ${isActive ? 'text-white' : 'text-[#E2DAEB]'} hover:text-white transition-colors duration-300 text-lg font-medium group`
                    }
                  >
                    <Calendar className="w-5 h-5 mr-2 text-[#A569BD]" />
                    Rezervacije
                  </NavLink>

                  <NavLink
                    to="/moji-termini"
                    className={({ isActive }) =>
                      `flex items-center ${isActive ? 'text-white' : 'text-[#E2DAEB]'} hover:text-white transition-colors duration-300 text-lg font-medium group`
                    }
                  >
                    <Calendar className="w-5 h-5 mr-2 text-[#A569BD]" />
                    Moji termini
                  </NavLink>
                </>
              )}

              {user?.uloga === 'radnik' && (
                <>
                  <NavLink
                    to="/termini"
                    className={({ isActive }) => `flex items-center ${isActive ? 'text-white' : 'text-[#E2DAEB]'} hover:text-white transition-colors duration-300 text-lg font-medium group`}
                  >
                    <ClipboardList className="w-5 h-5 mr-2 text-[#A569BD]" />
                    Termini
                  </NavLink>
                  <NavLink
                    to="/moje-recenzije"
                    className={({ isActive }) => `flex items-center ${isActive ? 'text-white' : 'text-[#E2DAEB]'} hover:text-white transition-colors duration-300 text-lg font-medium group`}
                  >
                    <Star className="w-5 h-5 mr-2 text-[#A569BD]" />
                    Moje recenzije
                  </NavLink>
                </>
              )}

              {user?.uloga === 'korisnik' && (
                <>
                  <NavLink
                    to="/moji-termini"
                    className={({ isActive }) => `flex items-center ${isActive ? 'text-white' : 'text-[#E2DAEB]'} hover:text-white transition-colors duration-300 text-lg font-medium group`}
                  >
                    <Clock className="w-5 h-5 mr-2 text-[#A569BD]" />
                    Moji termini
                  </NavLink>
                  <NavLink
                    to="/moje-rezervacije"
                    className={({ isActive }) => `flex items-center ${isActive ? 'text-white' : 'text-[#E2DAEB]'} hover:text-white transition-colors duration-300 text-lg font-medium group`}
                  >
                    <Calendar className="w-5 h-5 mr-2 text-[#A569BD]" />
                    Moje rezervacije
                  </NavLink>
                </>
              )}
              {user?.uloga === 'admin' && (
                <NavLink
                  to="/admin/dashboard"
                  className={({ isActive }) => `flex items-center ${isActive ? 'text-white' : 'text-[#E2DAEB]'} hover:text-white transition-colors duration-300 text-lg font-medium group`}
                >
                  <Calendar className="w-5 h-5 mr-2 text-[#A569BD]" />
                  Admin Panel
                </NavLink>
              )}


              {user && (
                <div className="relative notifications-dropdown">
                  <button
                    onClick={toggleNotifications}
                    className="p-2 text-[#E2DAEB] hover:text-white relative transition-colors duration-300"
                  >
                    {unreadCount > 0 ? (
                      <>
                        <BellDot className="w-6 h-6" />
                        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                          {unreadCount}
                        </span>
                      </>
                    ) : (
                      <Bell className="w-6 h-6" />
                    )}
                  </button>

                  {notificationsOpen && (
                    <div className="absolute right-0 mt-2 w-80 bg-[#3a3452] rounded-lg shadow-xl border border-[#802BB1]/30 z-50 max-h-96 overflow-y-auto">
                      <div className="p-1 bg-gradient-to-r from-[#802BB1] to-[#a78bfa] rounded-t-lg"></div>
                      <div className="p-2 text-center text-[#D1D7E0] font-medium border-b border-[#802BB1]/30">
                        Notifikacije
                      </div>
                      {notifications.length === 0 ? (
                        <div className="p-4 text-center text-[#D1D7E0]/70">
                          Nema novih notifikacija
                        </div>
                      ) : (
                        notifications.map(notification => (
                          <div
                            key={notification.id}
                            className={`p-3 border-b border-[#802BB1]/30 ${notification.status === 'nepročitano' ? 'bg-[#802BB1]/10' : ''}`}
                          >
                            <div className="flex justify-between items-start">
                              <div>
                                <h4 className="font-medium text-[#D1D7E0]">{notification.naslov}</h4>
                                <p className="text-sm text-[#D1D7E0]/80">{notification.poruka}</p>
                                <p className="text-xs text-[#D1D7E0]/50 mt-1">
                                  {new Date(notification.datum_vrijeme).toLocaleString()}
                                </p>
                              </div>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteNotification(notification.id);
                                }}
                                className="text-[#D1D7E0]/50 hover:text-red-400 transition-colors"
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              )}

              {user ? (
                <div className="relative user-dropdown">
                  <button
                    onClick={toggleUserDropdown}
                    className="flex items-center space-x-2 text-[#E2DAEB] hover:text-white transition-colors duration-300 group"
                  >
                    <div className="flex items-center">
                      <div className="w-9 h-9 rounded-full bg-[#802BB1] flex items-center justify-center text-white font-medium">
                        {user.ime?.charAt(0)}{user.prezime?.charAt(0)}
                      </div>
                      <span className="ml-2 text-lg font-medium">
                        {user.ime} {user.prezime}
                      </span>
                      {userDropdownOpen ? <ChevronUp className="ml-1 w-5 h-5" /> : <ChevronDown className="ml-1 w-5 h-5" />}
                    </div>
                  </button>

                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-[#3a3452] rounded-lg shadow-xl border border-[#802BB1]/30 z-50">
                      <div className="p-1 bg-gradient-to-r from-[#802BB1] to-[#a78bfa] rounded-t-lg"></div>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center px-4 py-3 text-[#D1D7E0] hover:bg-[#802BB1]/10 transition-colors duration-300"
                      >
                        <LogOut className="w-5 h-5 mr-2 text-[#A569BD]" />
                        Odjava
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <NavLink
                  to="/prijava"
                  className={({ isActive }) => `flex items-center ${isActive ? 'text-white' : 'text-[#E2DAEB]'} hover:text-white transition-colors duration-300 text-lg font-medium group`}
                >
                  <User className="w-5 h-5 mr-2 text-[#A569BD]" />
                  Prijava
                </NavLink>
              )}
            </nav>
          </div>
        </div>
      </div>

      <div className="lg:hidden">
        <div className="flex items-center justify-between px-6 py-5">
          <div className="flex items-center space-x-4">
            <img src="/images/aaa.png" alt="LaDive Logo" className="h-16 w-16 object-contain filter drop-shadow-md" />
            <span className="text-2xl font-bold bg-gradient-to-r from-[#C39BD3] to-[#8E44AD] bg-clip-text text-transparent tracking-wider">
              LaDive
            </span>
          </div>

          <div className="flex items-center space-x-4">
            {user && unreadCount > 0 && (
              <span className="bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                {unreadCount}
              </span>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-[#D1D7E0] hover:text-[#A569BD] focus:outline-none transition-colors duration-300 p-2 rounded-full hover:bg-[#2A2438]"
            >
              {mobileMenuOpen ? <X className="h-8 w-8" strokeWidth={2.5} /> : <Menu className="h-8 w-8" strokeWidth={2.5} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="px-6 pb-8">
            <div className="bg-[#1E1829] rounded-2xl shadow-2xl border border-[#3D3849] overflow-hidden">
              <div className="p-1 bg-gradient-to-r from-[#A569BD] to-[#8E44AD]"></div>
              <nav className="flex flex-col p-5 space-y-4">
                <NavLink
                  to="/"
                  end
                  className="flex items-center text-[#E2DAEB] hover:text-white hover:bg-[#2A2438] px-5 py-3 rounded-xl transition-all text-lg font-medium"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Home size={20} className="mr-4 text-[#A569BD]" />
                  Početna
                </NavLink>

                <NavLink
                  to="/#onama"
                  onClick={(e) => { handleAnchorClick(e, '#onama'); }}
                  className="flex items-center text-[#E2DAEB] hover:text-white hover:bg-[#2A2438] px-5 py-3 rounded-xl transition-all text-lg font-medium"
                >
                  <Info size={20} className="mr-4 text-[#A569BD]" />
                  O nama
                </NavLink>

                <NavLink
                  to="/#usluge"
                  onClick={(e) => { handleAnchorClick(e, '#usluge'); }}
                  className="flex items-center text-[#E2DAEB] hover:text-white hover:bg-[#2A2438] px-5 py-3 rounded-xl transition-all text-lg font-medium"
                >
                  <Scissors size={20} className="mr-4 text-[#A569BD]" />
                  Usluge
                </NavLink>

                <NavLink
                  to="/#galerija"
                  onClick={(e) => { handleAnchorClick(e, '#galerija'); }}
                  className="flex items-center text-[#E2DAEB] hover:text-white hover:bg-[#2A2438] px-5 py-3 rounded-xl transition-all text-lg font-medium"
                >
                  <GalleryThumbnails size={20} className="mr-4 text-[#A569BD]" />
                  Galerija
                </NavLink>

                <NavLink
                  to="/rezervacije"
                  className="flex items-center text-[#E2DAEB] hover:text-white hover:bg-[#2A2438] px-5 py-3 rounded-xl transition-all text-lg font-medium"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Calendar size={20} className="mr-4 text-[#A569BD]" />
                  Rezervacije
                </NavLink>

                {user?.uloga === 'radnik' && (
                  <>
                    <NavLink
                      to="/termini"
                      className="flex items-center text-[#E2DAEB] hover:text-white hover:bg-[#2A2438] px-5 py-3 rounded-xl transition-all text-lg font-medium"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <ClipboardList size={20} className="mr-4 text-[#A569BD]" />
                      Termini
                    </NavLink>
                    <NavLink
                      to="/moje-recenzije"
                      className="flex items-center text-[#E2DAEB] hover:text-white hover:bg-[#2A2438] px-5 py-3 rounded-xl transition-all text-lg font-medium"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Star size={20} className="mr-4 text-[#A569BD]" />
                      Moje recenzije
                    </NavLink>
                  </>
                )}

                {user?.uloga === 'korisnik' && (
                  <NavLink
                    to="/moji-termini"
                    className="flex items-center text-[#E2DAEB] hover:text-white hover:bg-[#2A2438] px-5 py-3 rounded-xl transition-all text-lg font-medium"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Clock size={20} className="mr-4 text-[#A569BD]" />
                    Moji termini
                  </NavLink>
                )}

                {user && notifications.length > 0 && (
                  <div className="pt-2 border-t border-[#802BB1]/30">
                    <div className="text-[#D1D7E0]/80 px-5 py-2">Notifikacije:</div>
                    {notifications.slice(0, 3).map(notification => (
                      <div
                        key={notification.id}
                        className={`px-5 py-2 ${notification.status === 'nepročitano' ? 'bg-[#802BB1]/10' : ''}`}
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-medium text-[#D1D7E0] text-sm">{notification.naslov}</h4>
                            <p className="text-xs text-[#D1D7E0]/80">{notification.poruka}</p>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteNotification(notification.id);
                            }}
                            className="text-[#D1D7E0]/50 hover:text-red-400 transition-colors"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {user ? (
                  <>
                    <div className="flex items-center px-5 py-3">
                      <div className="w-9 h-9 rounded-full bg-[#802BB1] flex items-center justify-center text-white font-medium mr-4">
                        {user.ime?.charAt(0)}{user.prezime?.charAt(0)}
                      </div>
                      <span className="text-[#D1D7E0]">
                        {user.ime} {user.prezime}
                        {user.uloga === 'radnik' && (
                          <span className="block text-xs text-[#A569BD]">Radnik</span>
                        )}
                      </span>
                    </div>
                    <button
                      onClick={handleLogout}
                      className="flex items-center text-[#E2DAEB] hover:text-white hover:bg-[#2A2438] px-5 py-3 rounded-xl transition-all text-lg font-medium"
                    >
                      <LogOut size={20} className="mr-4 text-[#A569BD]" />
                      Odjava
                    </button>
                  </>
                ) : (
                  <NavLink
                    to="/prijava"
                    className="flex items-center text-[#E2DAEB] hover:text-white hover:bg-[#2A2438] px-5 py-3 rounded-xl transition-all text-lg font-medium"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <User size={20} className="mr-4 text-[#A569BD]" />
                    Prijava
                  </NavLink>
                )}
              </nav>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

export default Header;