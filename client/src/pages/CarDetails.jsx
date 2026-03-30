import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { assets} from '../assets/assets'
import Loader from '../components/Loader'
import Login from '../components/Login'
import axios from 'axios'



const CarDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [car, setcar] = useState(null)
  const [loading, setLoading] = useState(true)
  const currency = import.meta.env.VITE_CURRENCY
  const [pickupDate, setPickupDate] = useState('')
  const [returnDate, setReturnDate] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [showLogin , setShowLogin] =  useState(false)
  const [bookedDates, setBookedDates] = useState([])
  const [showBookingModal, setShowBookingModal] = useState(false)
  const [selectedPayment, setSelectedPayment] = useState('offline')


  useEffect(() => {
    const fetchCarAndBookings = async () => {
      try{
        // Fetch car details
        const carResponse = await axios.get(`http://localhost:5000/api/cars/${id}`)
        const data = carResponse.data.car 
        if(!data) return 

        const carData ={
          ...data,
          id: data._id,
          image: data.image ? String(data.image).startsWith("http") ? data.image : `http://localhost:5000/uploads/${data.image}` : '',
          price_per_day: typeof data.price_per_day === 'number' ? Math.round(data.price_per_day) : Number(data.price_per_day) ??0,
        }
        setcar(carData)

        // Fetch booked dates for this car
        const bookingsResponse = await axios.get(`http://localhost:5000/api/cars/${id}/booked-dates`)
        if(bookingsResponse.data.success){
          setBookedDates(bookingsResponse.data.bookedDates)
        }
      }catch(err){
        console.error('Error fetching car details:', err)
     }finally {setLoading(false)}
    }
    fetchCarAndBookings()
  }, [id])

  // Function to check if a date string falls within any booked range
  const isDateBooked = (dateString) => {
    return bookedDates.some(booking => {
      return dateString >= booking.pickupDate && dateString <= booking.returnDate
    })
  }

  // Generate all dates between two dates
  const getDatesBetween = (startDate, endDate) => {
    const dates = []
    const current = new Date(startDate)
    const end = new Date(endDate)
    
    while (current <= end) {
      dates.push(current.toISOString().split('T')[0])
      current.setDate(current.getDate() + 1)
    }
    return dates
  }

  // Check if any date in the range is booked
  const hasBookedDateInRange = (start, end) => {
    if (!start || !end) return false
    const datesInRange = getDatesBetween(start, end)
    return datesInRange.some(date => isDateBooked(date))
  }

  // Calculate rental days
  const calculateRentalDays = () => {
    if (!pickupDate || !returnDate) return 0
    const pickup = new Date(pickupDate)
    const returnD = new Date(returnDate)
    const timeDiff = returnD - pickup
    const days = Math.ceil(timeDiff / (1000 * 60 * 60 * 24))
    return Math.max(days, 1)
  }

  // Calculate pricing breakdown
  const getPriceBreakdown = () => {
    const rentalDays = calculateRentalDays()
    const basePrice = car.price_per_day * rentalDays
    
    // Apply 10% discount if rental days > 29
    const discountRate = rentalDays > 29 ? 0.10 : 0
    const discountAmount = basePrice * discountRate
    const priceAfterDiscount = basePrice - discountAmount
    
    // Apply VAT on discounted price
    const vatRate = 0.15
    const vatAmount = priceAfterDiscount * vatRate
    const totalPrice = priceAfterDiscount + vatAmount
    
    return {
      basePrice: Math.round(basePrice * 100) / 100,
      discountAmount: Math.round(discountAmount * 100) / 100,
      priceAfterDiscount: Math.round(priceAfterDiscount * 100) / 100,
      discountApplied: discountRate > 0,
      vatAmount: Math.round(vatAmount * 100) / 100,
      totalPrice: Math.round(totalPrice * 100) / 100,
      rentalDays
    }
  }

  const handleSubmit = async (e)=>{
    e.preventDefault()
    if(!pickupDate || !returnDate) return 

    // Check if any date in the selected range is booked
    if (hasBookedDateInRange(pickupDate, returnDate)) {
      setError('Your selected dates overlap with existing bookings. Please choose different dates.')
      return
    }

    // Check if user is logged in
    const token = localStorage.getItem('token')
    if(!token){
      setShowLogin(true)
      return 
    }

    // Show booking confirmation modal
    setError('')
    setShowBookingModal(true)
  }

  const confirmBooking = async () => {
    try{
      setSubmitting(true)
      setError('')

      const token = localStorage.getItem('token')
setShowBookingModal(false)
      
      const response = await axios.post(`http://localhost:5000/api/cars/rent`,{
        carId: id,
        pickupDate: pickupDate,
        returnDate: returnDate
      } , {

        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )

    if(response.data.success){
      alert('Car booked successfully!')
      navigate('/my-bookings')
    }else{
      setError(response.data.message || 'Failed to book the car. Please try again.')
    }
    }catch(err){
      console.error('Error booking the car:', err)
      setError(err.response?.data?.message || 'Failed to book the car. Please try again.')
    }finally{
      setSubmitting(false)
    }
  }


  if(loading){
    return <Loader />
  }
  if(!car){
    return <p className='text-center text-gray-500 mt-20'>Car not found.</p>
  }



  return car ? (

    


    <div className='px-6 md:px-16 lg:px-24 xl:px-32 mt-16'>

      <button
        onClick={() => navigate(-1)}
        className='flex items-center gap-2 mb-6 text-gray-500 cursor-pointer'
      >
        <img src={assets.arrow_icon} alt="" className='rotate-180 opacity-65' />
        Back to all cars
      </button>

    <div className='grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12'>
      {/* Left: Car Image & Details */}
      <div className='lg:col-span-2'>
        <img src={car.image} alt="" className='w-full h-auto md:max-h-100
        object-cover rounded-xl mb-6 shadow-md'/>
        <div className='space-y-6'>
          <div>
            <h1 className='text-3xl font-bold'>{car.brand} {car.model}</h1>
            <p className='text-gray-500 text-lg'>{car.category} • {car.year} </p>
          </div>
          <hr className='border-borderColor my-6' />

          <div className='grid grid-cols-2 sm:grid-cols-4 gap-4'>
            {[
              {icon: assets.users_icon, text: `${car.seating_capacity} Seats`},
              {icon: assets.car_icon, text: car.fuel_type},
              {icon: assets.car_icon, text: car.transmission},
              {icon: assets.location_icon, text: car.location},
            ].map(({icon, text})=>(
              <div key={text} className='flex flex-col items-center bg-light p-4 rounded-lg'>
                <img src={icon} alt="" className='h-5 mb-2' />
                {text}
              </div>
            ))}
          </div>

          {/* Description */}
            <div>
              <h1 className='text-xl font-medium mb-3'>Description</h1>
              <p className='text-gray-500'>{car.description}</p>
            </div>

            
        </div>
      </div>

      {/* Right: Booking Form */}
      <form onSubmit={handleSubmit} className='shadow-lg h-max sticky top-18 rounded-xl p-6 space-y-6
      text-gray-500'>

        <p className='flex items-center justify-between text-2xl text-gray-800 
        font-semibold' style={{fontFamily: 'Arshid'}}>{currency}{car.price_per_day} <span className='text-base text-gray-400 font-normal'>per day</span> </p>

        <hr className='border-borderColor my-6'/>

        {/* Show error message */}
        {error && (
          <div className='bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700'>
            {error}
          </div>
        )}

        <div className='flex flex-col gap-2'>
          <label htmlFor="pickup-date">Pickup Date</label>
          <input 
            type="date" 
            id='pickup-date' 
            className='border border-borderColor px-3 py-2 rounded-lg'
            required
            min={new Date().toISOString().split('T')[0]}
            value={pickupDate} 
            onChange={(e)=>{
              setPickupDate(e.target.value)
              // Reset return date if pickup date changes
              if (returnDate && e.target.value && returnDate <= e.target.value) {
                setReturnDate('')
              }
            }}
          />
          {pickupDate && isDateBooked(pickupDate) && (
            <p className='text-xs text-red-600'>This date is already booked</p>
          )}
        </div>

        <div className='flex flex-col gap-2'>
          <label htmlFor="return-date">Return Date</label>
          <input 
            type="date" 
            className='border border-borderColor px-3 py-2 rounded-lg' 
            required 
            id='return-date' 
            min={pickupDate ? new Date().toISOString().split('T')[0] : new Date(Date.now() + 86400000).toISOString().split('T')[0]}
            value={returnDate} 
            onChange={(e)=>setReturnDate(e.target.value)}
            disabled={!pickupDate}
          />
          {returnDate && isDateBooked(returnDate) && (
            <p className='text-xs text-red-600'>This date is already booked</p>
          )}
        </div>

        <button 
        type="submit"
        disabled={submitting || !pickupDate || !returnDate}
        className='w-full bg-primary hover:bg-primary-dull
        transition-all py-3 font-medium text-white rounded-xl
        cursor-pointer disabled:opacity-50'>Book Now</button>

      </form>
    </div>

    {showLogin && <Login setShowLogin={setShowLogin}/>}
    
    {/* Booking Confirmation Modal */}
    {showBookingModal && (
      <div className='fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4'>
        <div className='bg-white rounded-xl max-w-md w-full p-6 space-y-6 max-h-[90vh] overflow-y-auto'>
          {/* Header */}
          <div className='flex items-center justify-between'>
            <h2 className='text-2xl font-semibold'>Confirm Booking</h2>
            <button 
              onClick={() => setShowBookingModal(false)}
              className='text-gray-500 hover:text-gray-700'
            >
              <svg className='w-6 h-6' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M6 18L18 6M6 6l12 12' />
              </svg>
            </button>
          </div>

          {/* Car Info */}
          <div className='flex gap-3 p-4 bg-light/30 rounded-lg'>
            <img src={car.image} alt="" className='w-20 h-20 object-cover rounded-lg' />
            <div>
              <h3 className='font-semibold'>{car.brand} {car.model}</h3>
              <p className='text-sm text-gray-500'>{car.year} • {car.category}</p>
            </div>
          </div>

          {/* Booking Details */}
          <div className='space-y-3'>
            <div className='flex justify-between text-sm'>
              <span className='text-gray-500'>Pickup Date</span>
              <span className='font-medium'>{pickupDate}</span>
            </div>
            <div className='flex justify-between text-sm'>
              <span className='text-gray-500'>Return Date</span>
              <span className='font-medium'>{returnDate}</span>
            </div>
            <div className='flex justify-between text-sm'>
              <span className='text-gray-500'>Pickup Location</span>
              <span className='font-medium'>{car.branch_name || car.location}</span>
            </div>
          </div>

          <hr className='border-borderColor' />

          {/* Price Breakdown */}
          <div className='space-y-3'>
            <h3 className='font-semibold'>Price Breakdown</h3>
            <div className='flex justify-between text-sm'>
              <span className='text-gray-500'>Price per day</span>
              <span style={{fontFamily: 'Arshid'}}>{currency}{car.price_per_day}</span>
            </div>
            <div className='flex justify-between text-sm'>
              <span className='text-gray-500'>Number of days</span>
              <span>{getPriceBreakdown().rentalDays} {getPriceBreakdown().rentalDays === 1 ? 'day' : 'days'}</span>
            </div>
            <div className='flex justify-between text-sm border-t border-borderColor pt-2'>
              <span className='text-gray-500'>Subtotal</span>
              <span style={{fontFamily: 'Arshid'}}>{currency}{getPriceBreakdown().basePrice}</span>
            </div>
            
            {/* Discount Section - Only shown if discount applies */}
            {getPriceBreakdown().discountApplied && (
              <>
                <div className='flex justify-between text-sm bg-green-50 p-2 rounded border border-green-200'>
                  <span className='text-green-700 font-medium'>Discount (10% for 30+ days)</span>
                  <span className='text-green-700 font-medium' style={{fontFamily: 'Arshid'}}>-{currency}{getPriceBreakdown().discountAmount}</span>
                </div>
                
                <div className='flex justify-between text-sm'>
                  <span className='text-gray-500'>Price after discount</span>
                  <span style={{fontFamily: 'Arshid'}}>{currency}{getPriceBreakdown().priceAfterDiscount}</span>
                </div>
              </>
            )}
            
            <div className='flex justify-between text-sm'>
              <span className='text-gray-500'>VAT (15%)</span>
              <span style={{fontFamily: 'Arshid'}}>{currency}{getPriceBreakdown().vatAmount}</span>
            </div>
            <hr className='border-borderColor' />
            <div className='flex justify-between font-semibold text-lg'>
              <span>Total Price</span>
              <span className='text-primary' style={{fontFamily: 'Arshid'}}>
                {currency}{getPriceBreakdown().totalPrice}
              </span>
            </div>
          </div>

          <hr className='border-borderColor' />

          {/* Payment Options */}
          <div className='space-y-3'>
            <h3 className='font-semibold'>Payment Method</h3>
            <div className='space-y-2'>
              <label className='flex items-center gap-3 p-3 border border-borderColor rounded-lg cursor-pointer hover:bg-gray-50'>
                <input 
                  type='radio' 
                  name='payment' 
                  value='offline'
                  checked={selectedPayment === 'offline'}
                  onChange={(e) => setSelectedPayment(e.target.value)}
                  className='w-4 h-4'
                />
                <div>
                  <p className='font-medium'>Pay at Pickup</p>
                  <p className='text-xs text-gray-500'>Pay when you collect the car</p>
                </div>
              </label>
              
              <label className='flex items-center gap-3 p-3 border border-borderColor rounded-lg cursor-pointer hover:bg-gray-50 opacity-50'>
                <input 
                  type='radio' 
                  name='payment' 
                  value='online'
                  disabled
                  className='w-4 h-4'
                />
                <div>
                  <p className='font-medium'>Online Payment</p>
                  <p className='text-xs text-gray-500'>Coming soon</p>
                </div>
              </label>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className='bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700'>
              {error}
            </div>
          )}

          {/* Action Buttons */}
          <div className='flex gap-3'>
            <button 
              onClick={() => setShowBookingModal(false)}
              disabled={submitting}
              className='flex-1 px-4 py-3 border border-borderColor rounded-xl hover:bg-gray-50 disabled:opacity-50'
            >
              Cancel
            </button>
            <button 
              onClick={confirmBooking}
              disabled={submitting}
              className='flex-1 px-4 py-3 bg-primary text-white rounded-xl hover:bg-primary-dull disabled:opacity-50'
            >
              {submitting ? 'Processing...' : 'Confirm Booking'}
            </button>
          </div>
        </div>
      </div>
    )}

    </div>
  ) : <Loader />
  
}

export default CarDetails


