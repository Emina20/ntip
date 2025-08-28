import { NavLink } from 'react-router-dom';
import { FiHome, FiCalendar, FiStar, FiUsers, FiScissors, FiMenu } from 'react-icons/fi';

const Sidebar = ({ open, toggleSidebar }) => {
  const navItems = [
    { to: '/admin/dashboard', icon: <FiHome />, text: 'Dashboard' },
    { to: '/admin/termini', icon: <FiCalendar />, text: 'Termini' },
    { to: '/admin/recenzije', icon: <FiStar />, text: 'Recenzije' },
    { to: '/admin/radnici', icon: <FiUsers />, text: 'Radnici' },
    { to: '/admin/usluge', icon: <FiScissors />, text: 'Usluge' },
  ];

  return (
    <>
      <div 
        className={`fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden ${open ? 'block' : 'hidden'}`}
        onClick={toggleSidebar}
      ></div>
      
      <aside className={`fixed inset-y-0 left-0 z-30 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out ${
        open ? 'translate-x-0' : '-translate-x-full'
      } lg:translate-x-0`}>
        <div className="flex items-center justify-between h-16 px-4 bg-indigo-600">
          <h1 className="text-white font-bold text-xl">Admin Panel</h1>
          <button 
            onClick={toggleSidebar}
            className="lg:hidden text-white"
          >
            <FiMenu />
          </button>
        </div>
        
        <nav className="mt-6">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center px-6 py-3 text-gray-600 hover:bg-gray-100 ${
                  isActive ? 'bg-indigo-50 text-indigo-600 border-r-4 border-indigo-600' : ''
                }`
              }
            >
              <span className="mr-3">{item.icon}</span>
              <span>{item.text}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;