import React, { useState ,useEffect } from 'react'
import { assets} from '../assets/assets'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const Hero = () => {
    const [cityList, setCityList] = useState([])
    const navigate = useNavigate()



    const fetchLocations = async ()=>{
        try{
            const response = await axios.get('http://localhost:5000/api/cars/locations/all')
            if(response.data.success){
                console.log('Locations:', response.data.locations)
                setCityList(response.data.locations)
            }
        }catch(err){
            console.error('Error fetching locations:', err)
        }
    }

    useEffect(()=>{
        fetchLocations()
    },[])




    const [pickupLocation, setPickupLocation] = useState('')
    const [pickupDate, setPickupDate] = useState('')
    const [returnDate, setReturnDate] = useState('')

    const handleSearch = (e) => {
        e.preventDefault()
        
        if (!pickupLocation || !pickupDate || !returnDate) {
            alert('Please fill in all fields')
            return
        }

        // Navigate to cars page with search parameters
        navigate(`/cars?location=${pickupLocation}&pickupDate=${pickupDate}&returnDate=${returnDate}`)
    }

    return (
    <div className='h-screen flex flex-col items-center justify-center gap-6 bg-light text-center'>
        <h1 className='text-4xl md:text-5xl font-semibold'>Get Started</h1>

        <form onSubmit={handleSearch} className='flex flex-col md:flex-row items-start md:items-center justify-between p-6 rounded-lg md:rounded-full 
        w-full max-w-80 md:max-w-200 bg-white shadow-[0px_8px_20px_rgba(0,0,0,0.1)]'>

            <div className='flex flex-col md:flex-row items-start md:items-center gap-10 min-md:ml-8'>
        <div className='flex flex-col items-start gap-2'>
            <select required value={pickupLocation} onChange={(e)=>setPickupLocation(e.target.value)}>
                <option value="">Pickup Location</option>
                {cityList.map((city)=> <option key={city} value={city}>{city}</option>)}
            </select>
            <p className='px-1 text-sm text-gray-500'>
            {pickupLocation ? pickupLocation : 'Please Select Location'}</p>
            </div>

                <div className='flex flex-col items-start gap-2'>
                <label htmlFor="pickup-date">Pick-up Date</label>
                <input type="date" id="pickup-date" value={pickupDate} onChange={(e)=>setPickupDate(e.target.value)} min={new Date().toISOString().split('T')[0]}
                 className='text-sm text-gray-500' required />
                </div>

                <div className='flex flex-col items-start gap-2'>
                <label htmlFor="return-date">Return Date</label>
                <input type="date" id="return-date" value={returnDate} onChange={(e)=>setReturnDate(e.target.value)} min={new Date(Date.now() + 86400000).toISOString().split('T')[0]} className='text-sm text-gray-500' required />
                </div>
                
            </div>
            <button type="submit" className='flex items-center justify-center gap-1 px-9 py-3 
                max-sm:mt-4 bg-primary hover:bg-primary-dull 
                text-white rounded-full cursor-pointer'>
                    <img src={assets.search_icon} alt="Search" className='brightness-300' />
                    Search
                    </button>
        </form>

        <img src={assets.main_car} alt="car" className='mt-5'/>
    </div>
  )
}

export default Hero