import React, { useState } from 'react';
import { assets, menuLinks } from '../assets/assets';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = ({ setShowLogin }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth(); // get user + logout from context
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className={`flex items-center justify-between px-6 md:px-16 lg:px-24 
        xl:px-32 py-4 text-gray-600 border-b border-borderColor relative 
        transition-all ${location.pathname === "/" ? "bg-[#F1F5F9]" : "bg-white"}`}>

      <Link to='/'>
        <img src={assets.logo} alt="logo" className="h-30 w-30"/>
      </Link>

      <h1 className='text-3xl md:text-4xl lg:text-5xl font-bold text-gray-800 absolute 
        left-1/2 transform -translate-x-1/2 max-sm:hidden'>
        Welcome to Insight Rental
      </h1>

      <div className={`max-sm:fixed max-sm:h-screen max-sm:w-full max-sm:top-16 
         max-sm:border-t border-borderColor right-0 flex flex-col sm:flex-row 
         items-start sm:items-center gap-4 sm:gap-8 max-sm:p-4 transition-all 
         duration-300 z-50 ${location.pathname === '/' ? "bg-[#F1F5F9]" : "bg-white"} 
         ${open ? "max-sm:translate-x-0" : "max-sm:translate-x-full"}`}>

        {menuLinks.map((link, index) => {
          // Only show "My Bookings" when a customer is signed in
          if (link.name === "My Bookings" && (!user || user.role !== 'customer')) {
            return null;
          }

          return (
            <Link key={index} to={link.path}
              className="text-lg px-4 py-2 hover:bg-gray-100 rounded-lg transition-all">
              {link.name}
            </Link>
          );
        })}

        <div className='flex max-sm:flex-col items-start sm:items-center gap-6'>
          {user && (user.role === 'admin' || user.role === 'owner') && (
            <button 
              onClick={() => navigate('/owner')} 
              className="cursor-pointer text-lg px-4 py-2 hover:bg-gray-100 rounded-lg transition-all">
              Dashboard
            </button>
          )}

          {user ? (
            <button onClick={handleLogout}
              className="cursor-pointer px-10 py-3 bg-red-500 hover:bg-red-600 text-white rounded-lg text-lg font-medium transition-all">
              Logout
            </button>
          ) : (
            <button onClick={() => setShowLogin(true)}
              className="cursor-pointer px-10 py-3 bg-primary hover:bg-primary-dull text-white rounded-lg text-lg font-medium transition-all">
              Login
            </button>
          )}
        </div>
      </div>

      <button className='sm:hidden cursor-pointer' onClick={() => setOpen(!open)}>
        <img src={open ? assets.close_icon : assets.menu_icon} alt="menu" />
      </button>
    </div>
  )
};

export default Navbar;