import React from 'react'
import { assets } from '../../assets/assets'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const NavbarOwner = () => {

    const { user } = useAuth()

  return (
    <div className='flex items-center justify-between px-6 md:px-10 py-4
    text-gray-500 border-b border-borderColor relative transition-all'>
         <Link to='/'>
         <img src={assets.logo} alt="" className='h-20' />
         </Link>
         <p>Welcome, {user?.name || "Team Insight"}</p>     
    </div>
  )
}

export default NavbarOwner