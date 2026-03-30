import React from 'react'
import { useEffect,useState } from 'react'
import Title from '../../components/Owner/Title'
import { assets } from '../../assets/assets'
import axios from 'axios'

const ManageBookings = () => {


    const [bookings, setBookings] = useState([])
    const currency = import.meta.env.VITE_CURRENCY

    const token = localStorage.getItem('token')

    const authConfig = {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }

    const fetchOwnerBookings = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/admin/bookings/all', authConfig)
        if(response.data.success){
          // Map backend booking shape to UI shape
          const mapped = response.data.bookings.map(b => ({
            id: b.id,
            car: {
              image: b.car.image,
              brand: b.car.brand,
              model: b.car.model
            },
            pickupDate: b.pickupDate,
            returnDate: b.returnDate,
            price: b.totalPrice,
            status: b.status,
            user: {
              firstName: b.user.firstName,
              lastName: b.user.lastName,
              email: b.user.email,
              phone: b.user.phone
            }
          }))
          console.log('Owner Bookings:', mapped)
          setBookings(mapped)
        }
      }catch(err){
        console.error('Error fetching bookings:', err)
      }
    }

    const updateBookingStatus = async (bookingId, newStatus) => {
      try{
        const response = await axios.put(
          `http://localhost:5000/api/admin/bookings/update/${bookingId}`,
          { status: newStatus },
          authConfig
        )

        console.log('updateBooking response:', response.data)
        if(response.data.success){
          fetchOwnerBookings()
        }
      }catch(err){
        if(err.response){
          console.error('Update booking error:', err.response.data)
        }
        console.error('Error updating booking:', err)
      }
    }

    useEffect(()=>{
      fetchOwnerBookings()
    },[])

  return (
    <div className='px-4 pt-10 md:px-10 w-full'>
      <Title title="Manage Bookings" subtitle='View all listed cars, update their details, 
      or remove them from the booking platform.'/>
        <div className='max-w-3xl w-full rounded-md overflow-hidden border border-borderColor mt-6'>

          <table className='w-full border-collapse text-left text-sm text-gray-600'>
            <thead className='text-gray-500'>
            <tr>
              <th className='p-3 font-medium'>Car</th>
              <th className='p-3 font-medium max-md:hidden'>Date Range</th>
              <th className='p-3 font-medium'>Total</th>
              <th className='p-3 font-medium max-md:hidden'>Payment</th>
              <th className='p-3 font-medium'>Actions</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking, index) => (
              <tr key={index} className='border-t border-borderColor'>
                <td className='p-3 flex items-center gap-3'>
                  <img src={booking.car.image} alt="" className='h-12 w-12
                  aspect-square rounded-medium object-cover'/>
                  <p className='font-medium max-md:hidden'>{booking.car.brand} {booking.car.model}</p>
                </td>

                <td className='p-3 max-md:hidden'>
                {booking.pickupDate} to {booking.returnDate}</td>

                <td className='p-3' style={{fontFamily: 'Arshid'}}> {currency} {booking.price}</td>

                <td className="p-3 max-md:hidden">
                    <span className="bg-gray-100 px-3 py-1 rounded-full text-xs">Offline</span>
                  </td>

                  <td className="p-3">
                    <select 
                      value={booking.status}  
                      className="px-2 py-1.5 text-gray-700 border border-borderColor rounded-md outline-none cursor-pointer"
                      onChange={(e) => updateBookingStatus(booking.id, e.target.value)}
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="cancelled">Cancelled</option>
                      <option value="completed">Completed</option>
                    </select>
                  </td>

              </tr>
            ))}
          </tbody>
          </table>

        </div>
    </div>
  )
}

export default ManageBookings