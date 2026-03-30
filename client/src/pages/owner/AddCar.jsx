import React, { useState , useEffect} from 'react'
import Title from '../../components/Owner/Title'
import { assets } from '../../assets/assets'
import axios from 'axios'

const AddCar = () => {

    const currency = import.meta.env.VITE_CURRENCY
    const [cityList, setCityList] = useState([])

  const [image, setImage] = useState(null)
  const [car, setCar] = useState({
    brand: '',
    model: '',
    year: 0,
    pricePerDay: 0,
    category: '',
    transmission: '',
    fuel_type: '',
    seating_capacity: 0,
    location: '',
    description: '',

  })



  // Fetch Locations from server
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




// submit handler
  const onSubmitHandler = async (e) => {
    e.preventDefault();


    try{
      const carData = {
      brand: car.brand,
      model: car.model,
      year: Number(car.year),
      category: car.category,
      transmission: car.transmission,
      fuel_type: car.fuel_type,
      seating_capacity: Number(car.seating_capacity),
      description: car.description,
      price_per_day: Number(car.pricePerDay),

      // required from backend 
      location: car.location,
      insurance_id:1,
      plate_number: `TEMP-${Date.now()}`,   // temporary
      status: "available"
      }
      const formData = new FormData()
      formData.append("carData", JSON.stringify(carData))

      if(image){
        formData.append("image", image)
      }

      const res = await axios.post('http://localhost:5000/api/admin/cars/add', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        },
      })

      if(res.data.success){
        alert('Car added successfully!')
        // reset form
        setCar({
          brand: '',
          model: '',
          year: 0,
          pricePerDay: 0,
          category: '',
          transmission: '',
          fuel_type: '',
          seating_capacity: 0,
          location: '',
          description: '',
        })
        setImage(null)
      }
    }catch(err){
      console.error('Error adding car:', err)
    }
  }



  return (
    <div className='px-4 py-10 md:px-10 flex-1'>
      <Title title="Add Your Car" 
      subtitle="Fill in details to list a new car for booking, including pricing, availability, and car specifications."/>
      <form onSubmit={onSubmitHandler} className='flex flex-col gap-5 text-gray-500 text-sm mt-6 max-w-xl'>

       {/* Car Image */}
        <div className='flex items-center gap-2 w-full'>
          <label htmlFor="car-image">
            <img src={image ? URL.createObjectURL(image) : assets.upload_icon} alt="upload icon" className='h-14 rounded cursor-pointer' />
            <input type="file" id='car-image' accept='image/*' hidden onChange={e => setImage(e.target.files[0])} />
          </label>
          <p className='text-sm text-gray-500'>Upload a picture of your car</p>
        </div>
        {/* Car Brand & Model */}
        <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
          <div className='flex flex-col w-full'>
            <label>Brand</label>
            <input type="text" placeholder='e.g. BMW, Mercedes, Audi...' required  
            className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none'
            value={car.brand} onChange={e => setCar({ ...car, brand: e.target.value })}/>
          </div>

          <div className='flex flex-col w-full'>
            <label>Model</label>
            <input type="text" placeholder='e.g. X5, E-Class, M4...' required  
            className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none'
            value={car.model} onChange={e => setCar({ ...car, model: e.target.value })}/>
          </div>

        </div>

         {/* Car Year , Price, Category */}
         <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6'>
          <div className='flex flex-col w-full'>
            <label>Year</label>
            <input type="number" placeholder='2025' required  
            className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none'
            value={car.year} onChange={e => setCar({ ...car, year: e.target.value })}/>
          </div>
          <div className='flex flex-col w-full'>
            <label className='mb-1'>Daily Price (<span className='font-semibold' style={{fontFamily: 'Arshid'}}>{currency}</span>)</label>
            <input type="number" placeholder='100' required  
            className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none'
            value={car.pricePerDay} onChange={e => setCar({ ...car, pricePerDay: e.target.value })}/>
          </div>
          <div className='flex flex-col w-full'>
            <label>Category</label>
            <select onChange={e => setCar({ ...car, category: e.target.value })} value={car.category} className='px-3 py-2 mt-1 border border-borderColor 
            rounded-md outline-none'>
              <option value="">Select a category</option>
              <option value="Sedan">Sedan</option>
              <option value="SUV">SUV</option>
              <option value="Van">Van</option>
            </select>
          </div>
         </div>

         {/* Car Transmission, Fuel Type , Seating Capacity */}
        <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 '>
          <div className='flex flex-col w-full'>
            <label>Transmission</label>
            <select onChange={e => setCar({ ...car, transmission: e.target.value })} value={car.transmission} 
            className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none'>
              <option value="">Select a transmission</option>
              <option value="Automatic">Automatic</option>
              <option value="Manual">Manual</option>
              <option value="Semi-Automatic">Semi-Automatic</option>
            </select>
          </div>

          <div className='flex flex-col w-full'>
            <label>Fuel Type</label>
            <select onChange={e => setCar({ ...car, fuel_type: e.target.value })} value={car.fuel_type} 
            className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none'>
              <option value="">Select a fuel type</option>
              <option value="Petrol">Petrol</option>
              <option value="Diesel">Diesel</option>
              <option value="Electric">Electric</option>
              <option value="Hybrid">Hybrid</option>
            </select>
          </div>
          <div className='flex flex-col w-full'>
            <label>Seating Capacity</label>
            <input type="number" placeholder='5' required  
            className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none'
            value={car.seating_capacity} onChange={e => setCar({ ...car, seating_capacity: e.target.value })}/>
          </div>
          </div>

           {/* Car Location */}
        <div className='flex flex-col w-full'>
          <label>Location</label>
          <select onChange={e => setCar({ ...car, location: e.target.value })} value={car.location} className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none'>
            <option value="">Select a location</option>
            {cityList.map((city)=> <option key={city} value={city}>{city}</option>)}
          </select>
        </div>
        {/* Car Description */}
        <div className='flex flex-col w-full'>
          <label className=''>Description</label>
          <textarea rows={5} placeholder='e.g. A luxurious SUV with a spacious interior and a powerful engine.' required className='px-3 py-2 mt-1 border border-borderColor rounded-md outline-none' value={car.description} onChange={e => setCar({ ...car, description: e.target.value })}></textarea>
        </div>

         <button type="submit" className='flex items-center gap-2 px-4 py-2.5 mt-4 bg-primary text-white
          rounded-md font-medium w-max cursor-pointer'>
          <img src={assets.tick_icon} alt="tick_icon" />Add Car</button>

      </form>

    </div>
  )
}

export default AddCar