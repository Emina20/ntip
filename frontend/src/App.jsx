import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage'; 
import RegistrationPage from './pages/RegistrationPage';
import MojiTerminiPage from './pages/MojiTerminiPage';
import { NotifikacijeProvider } from './pages/NotifikacijeContext';
import Rezervacije from './pages/Rezervacije';
import TerminiPage from './pages/Radnik/TerminiPage';
import Recenzije from './pages/Radnik/Recenzije';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Admin/Dashboard';
import Appointments from './pages/Admin/Appointments';
import Reviews from './pages/Admin/Reviews';
import Employees from './pages/Admin/Employees';
import Services from './pages/Admin/Services';
import { useState } from 'react';

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  return (
    <NotifikacijeProvider>
      <Router>
        <Routes>
          {/* Public routes with header and footer */}
          <Route path="/*" element={
            <div className="min-h-screen flex flex-col">
              <Header toggleSidebar={toggleSidebar} />
              <main className="flex-grow bg-[#F5F5F5]">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/moji-termini" element={<MojiTerminiPage />} />
                  <Route path="/rezervacije" element={<Rezervacije />} />
                  <Route path="/termini" element={<TerminiPage />} />
                  <Route path="/moje-recenzije" element={<Recenzije />} />
                  <Route path="/prijava" element={
                    <div className="min-h-full bg-[#1a1625]">
                      <LoginPage />
                    </div>
                  } />
                  <Route path="/registracija" element={
                    <div className="min-h-full bg-[#1a1625]">
                      <RegistrationPage />
                    </div>
                  } />
                </Routes>
              </main>
              <Footer />
            </div>
          } />
          
          {/* Admin routes with sidebar layout */}
          <Route path="/admin/*" element={
            <div className="flex h-screen bg-gray-100">
              {/* Mobile sidebar overlay */}
              {sidebarOpen && (
                <div 
                  className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
                  onClick={toggleSidebar}
                />
              )}
              
              {/* Sidebar */}
              <Sidebar open={sidebarOpen} toggleSidebar={toggleSidebar} />
              
              {/* Main content area */}
              <div className="flex-1 flex flex-col lg:ml-64 overflow-hidden">
                {/* Mobile header with toggle button */}
                <div className="lg:hidden flex items-center justify-between p-4 bg-white shadow-sm">
                  <button 
                    onClick={toggleSidebar}
                    className="p-2 rounded-lg text-gray-500 hover:bg-gray-100"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                  </button>
                  <h1 className="text-xl font-semibold text-gray-800">Admin Panel</h1>
                  <div className="w-6"></div> {/* Spacer for alignment */}
                </div>
                
                {/* Dashboard content */}
                <main className="flex-1 overflow-auto bg-gray-50 p-4 md:p-6">
                  <Routes>
                    <Route index element={<Dashboard />} />
                    <Route path="dashboard" element={<Dashboard />} />
                    <Route path="terminii" element={<Appointments />} />
                    <Route path="recenzije" element={<Reviews />} />
                    <Route path="radnici" element={<Employees />} />
                    <Route path="usluge" element={<Services />} />
                  </Routes>
                </main>
              </div>
            </div>
          } />
        </Routes>
      </Router>
    </NotifikacijeProvider>
  );
}

export default App;