import React, { useEffect } from 'react'
import Title from '../components/Title'
import { assets } from '../assets/assets'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import CarCard from '../components/CarCard'
import api from '../utils/api'

const Cars = () => {
const [input, setInput] = useState('')
const [cars, setCars] = useState([])
const [loading, setLoading] = useState(true)
const [searchParams] = useSearchParams()

const pickupDate = searchParams.get('pickupDate')
const returnDate = searchParams.get('returnDate')
const location = searchParams.get('location')

useEffect(() => {
    const fetchCars = async () => {
        try {
            const params = {};
            
            // Add query parameters if they exist
            if (pickupDate) params.pickupDate = pickupDate;
            if (returnDate) params.returnDate = returnDate;
            if (location) params.location = location;
            
            const response = await api.get('/cars/available', { params });
            setCars(response.data.cars);
        } catch (error) {
            console.error('Error fetching cars:', error);
        } finally {
            setLoading(false);
        }
    };

    fetchCars();
}, [pickupDate, returnDate, location]);

  // Filter cars based on search input
  const filteredCars = cars.filter(car => {
    const searchTerm = input.toLowerCase();
    return (
      car.brand.toLowerCase().includes(searchTerm) ||
      car.model.toLowerCase().includes(searchTerm) ||
      (car.category && car.category.toLowerCase().includes(searchTerm))
    );
  });



  return (
    <div>

    <div className='flex flex-col items-center py-20 bg-light max-md:px-4'>
      <Title title='Available Cars' subTitle='Browse our selection of premuim
      vehicles available for your next adventure'/>

      <div className='flex items-center bg-white px-4 mt-6 max-w-140 w-full h-12
      rounded-full shadow'>
        <img className='w-4.5 h-4.5 mr-2' src={assets.search_icon} alt="" />
        
        <input onChange={(e)=> setInput(e.target.value)} value={input} type="text" placeholder='Search by make, model, or features' 
        className='w-full h-full outline-none text-gray-500'/>
        
        <img className='w-4.5 h-4.5 mr-2' src={assets.filter_icon} alt="" />
      </div>
    </div>


    <div className='px-6 md:px-16 lg:px-24 xl:px-32 mt-10'>
      {loading ? (
        <p className='text-center text-gray-500'>Loading cars...</p>
      ) : (
        <>
          <p className='text-gray-500 xl:px-20 max-w-7xl mx-auto'>Showing {filteredCars.length} of {cars.length} Cars</p>

          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mt-4
          xl:px-20 max-w-7xl mx-auto'>
            {filteredCars.length > 0 ? (
              filteredCars.map((car, index)=>(
              <div key={index}>
                  <CarCard car={car}/>
                </div>
              ))
            ) : (
              <p className='text-gray-500 col-span-full text-center py-8'>No cars found matching your search</p>
            )}
          </div>
        </>
      )}
    </div>
    </div>
  )
}

export default Cars