import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  FiHome, 
  FiCalendar, 
  FiStar, 
  FiUsers, 
  FiScissors, 
  FiChevronRight, 
  FiX,
  FiSettings,
  FiUser,
  FiLogOut
} from 'react-icons/fi';

const Sidebar = ({ open, toggleSidebar }) => {
  const navItems = [
    { to: '/', icon: <FiHome size={20} />, text: 'Home' },
    { to: '/admin/dashboard', icon: <FiHome size={20} />, text: 'Dashboard' }, 
    { to: '/admin/terminii', icon: <FiCalendar size={20} />, text: 'Termini' }, 
    { to: '/admin/recenzije', icon: <FiStar size={20} />, text: 'Recenzije' },
    { to: '/admin/radnici', icon: <FiUsers size={20} />, text: 'Radnici' },
    { to: '/admin/usluge', icon: <FiScissors size={20} />, text: 'Usluge' },
    { to: '/admin/settings', icon: <FiSettings size={20} />, text: 'Postavke' },
  ];

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-[#2D283E]/80 z-20 transition-all duration-300 lg:hidden ${
          open ? 'opacity-100 visible' : 'opacity-0 invisible'
        }`}
        onClick={toggleSidebar}
      />
      
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-72 bg-[#2D283E] shadow-2xl border-r border-[#3A3452] transition-all duration-300 ease-in-out ${
          open ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between p-6 border-b border-[#3A3452]">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-r from-[#802BB1] to-[#A569BD] flex items-center justify-center text-[#D1D7E0] font-bold shadow-md">
              <span className="text-xl">B</span>
            </div>
            <h1 className="text-xl font-bold text-[#D1D7E0]">
              Admin Panel
            </h1>
          </div>
          <button
            onClick={toggleSidebar}
            className="lg:hidden p-1.5 rounded-lg hover:bg-[#3A3452] text-[#D1D7E0] transition-colors"
          >
            <FiX size={20} />
          </button>
        </div>
        
        {/* Navigation */}
        <nav className="mt-6 px-3 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end
              className={({ isActive }) =>
                `group flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 ${
                  isActive 
                    ? 'bg-gradient-to-r from-[#802BB1] to-[#A569BD] text-white shadow-lg' 
                    : 'text-[#D1D7E0] hover:bg-[#3A3452]'
                }`
              }
              onClick={toggleSidebar}
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center">
                    <span className={`mr-3 transition-colors ${
                      isActive 
                        ? 'text-white' 
                        : 'text-[#A569BD] group-hover:text-[#802BB1]'
                    }`}>
                      {item.icon}
                    </span>
                    <span className="font-medium">{item.text}</span>
                  </div>
                  <FiChevronRight 
                    size={16} 
                    className={`transition-all ${
                      isActive 
                        ? 'text-white' 
                        : 'text-[#A569BD] opacity-0 group-hover:opacity-100'
                    }`}
                  />
                </>
              )}
            </NavLink>
          ))}
        </nav>
        
        {/* Sidebar Footer */}
        <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-[#3A3452]">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[#802BB1] to-[#A569BD] flex items-center justify-center text-[#D1D7E0]">
                  <FiUser size={18} />
                </div>
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-[#2D283E]"></div>
              </div>
              <div>
                <p className="text-sm font-semibold text-[#D1D7E0]">Emina Ferizović</p>
                <p className="text-xs text-[#A569BD]">Administrator</p>
              </div>
            </div>
            <button className="p-2 rounded-lg hover:bg-[#3A3452] text-[#D1D7E0] transition-colors">
              <FiLogOut size={18} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;