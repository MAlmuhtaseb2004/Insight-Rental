import React, { useEffect , useState } from 'react'
import Title from './Title'
import { assets  } from '../assets/assets'
import {useNavigate} from 'react-router-dom' 
import CarCard from './CarCard'
import api from '../utils/api'


const FeaturedSection = () => {
    const navigate = useNavigate()
    const [cars, setCars] = React.useState([])
    const [loading, setLoading] = React.useState(true)

    useEffect(() => {
        const fetchCars = async () => {
            try {
                const response = await api.get('/cars/available');
                setCars(response.data.cars);
            } catch (error) {
                console.error('Error fetching featured cars:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchCars();
    }
    , []);

  return (
    <div className='flex flex-col items-center py-24 px-6 md:px-16
    lg:px-24 xl:px-32 bg-[#e9ebf0]'>

            <Title title= 'Featured Vehicles' subTitle='Explore our selection of premium vehicles available for your next adventure.'/>

            {/* Loading State */}
            {loading &&  <p className='text-center text-gray-500 mt-12'>Loading featured cars...</p> }
        
            {/*cars grid*/}
            {!loading && (
            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 mt-18'>
            {cars.slice(0,6).map((car) => ( 
                <CarCard key={car.id} car={car} />
            ))}
        </div>
    )}


        <button onClick={()=>{
            navigate('/cars'); scrollTo(0,0)
        }}
        className='flex items-center justify-center gap-2 px-6 py-2 border
        border-bordercolor hover:bg-gray-50 rounded-md mt-18 cursor-pointer'>
            Explore all cars <img src={assets.arrow_icon} alt="arrow" />
        </button>
    </div>
  )
}

export default FeaturedSection