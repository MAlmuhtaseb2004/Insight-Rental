import React from 'react'
import { useEffect,useState } from 'react'
import Title from '../../components/Owner/Title'
import { assets } from '../../assets/assets'
import axios from 'axios'





const ManageCars = () => {


    const [cars, setCars] = useState([])
    const [branches, setBranches] = useState([])
    const [editingPriceId, setEditingPriceId] = useState(null)
    const [priceDrafts, setPriceDrafts] = useState({})
    const currency = import.meta.env.VITE_CURRENCY
    

    const token = localStorage.getItem('token')

    const authConfig = {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }

    // Fetch all Cars (admin endpoint)
    const fetchOwnerCars = async ()=>{
      try{
        const response = await axios.get('http://localhost:5000/api/admin/cars/all', authConfig)
          if(response.data.success){
          const mapped = response.data.cars.map(c => ({
            _id: c.id,
            brand: c.brand,
            model: c.model,
            seating_capacity: c.seating_capacity,
            transmission: c.transmission,
            category: c.category,
            image: c.image ? `http://localhost:5000${c.image}` : null,
            pricePerDay: c.price_per_day,
            isAvaliable: c.status === 'available',
            status: c.status || 'available',
            branchId: c.branch_id || null,
            branchName: c.branch_name || 'Unassigned'
          }))
          console.log('Owner Cars:', mapped)
          setCars(mapped)
        }
      }catch(err){
        console.error('Error fetching owner cars:', err)
      }
    }

    // Fetch branches for branch reassignment
    const fetchBranches = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/admin/branches/all', authConfig)
        if (response.data.success) {
          setBranches(response.data.branches || [])
        }
      } catch (err) {
        console.error('Error fetching branches:', err)
      }
    }

  //

    const deleteCar = async (carId)=>{
      try{
        const response = await axios.delete(`http://localhost:5000/api/admin/cars/delete/${carId}`, authConfig)
        if(response.data.success){
          fetchOwnerCars()
        }
      }catch(err){
        console.error('Error deleting car:', err)
      }
    }

    // Update status to any of the allowed values
    const updateStatus = async (carId, newStatus) => {
      try{
        const formData = new FormData()
        formData.append('carData', JSON.stringify({ status: newStatus }))

        const response = await axios.put(
          `http://localhost:5000/api/admin/cars/update/${carId}`,
          formData,
          authConfig
        )

        console.log('updateStatus response:', response.data)
        if(response.data.success){
          fetchOwnerCars()
        }
      }catch(err){
        if(err.response){
          console.error('Update status error:', err.response.data)
        }
        console.error('Error updating status:', err)
      }
    }

    // Price edit helpers
    const startEditPrice = (carId, currentPrice) => {
      setEditingPriceId(carId)
      setPriceDrafts(prev => ({ ...prev, [carId]: currentPrice }))
    }

    const cancelEditPrice = (carId) => {
      setEditingPriceId(null)
      setPriceDrafts(prev => {
        const copy = { ...prev }
        delete copy[carId]
        return copy
      })
    }

    const savePrice = async (carId) => {
      const draft = priceDrafts[carId]
      if (draft === undefined || draft === null) return

      try{
        const formData = new FormData()
        formData.append('carData', JSON.stringify({ price_per_day: Number(draft) }))

        const response = await axios.put(
          `http://localhost:5000/api/admin/cars/update/${carId}`,
          formData,
          authConfig
        )

        console.log('savePrice response:', response.data)
        if(response.data.success){
          cancelEditPrice(carId)
          fetchOwnerCars()
        }
      }catch(err){
        if(err.response){
          console.error('Save price error:', err.response.data)
        }
        console.error('Error saving price:', err)
      }
    }

    useEffect(()=>{
        fetchOwnerCars()
        fetchBranches()
    },[])

    // Change car branch
    const changeBranch = async (carId, branchId) => {
      try {
        const formData = new FormData()
        formData.append('carData', JSON.stringify({ branch_id: Number(branchId) }))

        const response = await axios.put(
          `http://localhost:5000/api/admin/cars/update/${carId}`,
          formData,
          authConfig
        )

        console.log('changeBranch response:', response.data)
        if (response.data.success) {
          fetchOwnerCars()
        }
      } catch (err) {
        if (err.response) {
          console.error('Change branch error:', err.response.data)
        }
        console.error('Error changing branch:', err)
      }
    }


  return (
    <div className='px-4 pt-10 md:px-10 w-full'>
      <Title title="Manage Cars" subtitle='View all listed cars, update their details, 
      or remove them from the booking platform.'/>
        <div className='max-w-5xl w-full rounded-md overflow-hidden border border-borderColor mt-6'>
          <div className='overflow-x-auto'>
          <table className='w-full min-w-[760px] border-collapse text-left text-sm text-gray-600'>
            <thead className='text-gray-500'>
            <tr>
              <th className='p-3 font-medium'>Car</th>
              <th className='p-3 font-medium max-md:hidden'>Category</th>
              <th className='p-3 font-medium'>Price</th>
              <th className='p-3 font-medium max-md:hidden'>Branch</th>
              <th className='p-3 font-medium max-md:hidden'>Status</th>
              <th className='p-3 font-medium'>Actions</th>
            </tr>
          </thead>
          <tbody>
            {cars.map((car, index) => (
              <tr key={index} className='border-t border-borderColor'>
                <td className='p-3 flex items-center gap-3'>
                  <img src={car.image} alt="car-image" className='h-12 w-12 aspect-square rounded-md object-cover' />
                  <div className='max-md:hidden'>
                    <p className='font-medium'>{car.brand} {car.model}</p>
                    <p className='text-xs text-gray-500'>{car.seating_capacity} • {car.transmission}</p>
                  </div>
                </td>
                <td className='p-3 max-md:hidden'>{car.category}</td>
                <td className='p-3'>
                  {editingPriceId === car._id ? (
                    <div className='flex items-center gap-2'>
                      <input
                        type='number'
                        className='px-2 py-1 border border-borderColor rounded w-28'
                        value={priceDrafts[car._id] ?? car.pricePerDay}
                        onChange={(e) => setPriceDrafts(prev => ({ ...prev, [car._id]: e.target.value }))}
                      />
                      <button 
                        className='px-2 py-1 bg-green-500 text-white text-xs rounded hover:bg-green-600'
                        onClick={() => savePrice(car._id)}
                      >
                        Save
                      </button>
                      <button 
                        className='px-2 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600'
                        onClick={() => cancelEditPrice(car._id)}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className='flex items-center gap-2'>
                      <span style={{fontFamily: 'Arshid'}}>{currency}{car.pricePerDay}/day</span>
                      <button 
                        className='px-2 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600'
                        onClick={() => startEditPrice(car._id, car.pricePerDay)}
                      >
                        Edit
                      </button>
                    </div>
                  )}
                </td>

                <td className='p-3 max-md:hidden'>
                  <select
                    className='px-2 py-1 border border-borderColor rounded text-sm w-44'
                    value={car.branchId ?? ''}
                    onChange={(e) => changeBranch(car._id, e.target.value)}
                  >
                    <option value='' disabled>Select branch</option>
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </td>
                <td className='p-3 max-md:hidden'>
                  <span className={`px-3 rounded-full text-xs ${car.isAvaliable ? 'bg-green-100 text-green-500' : 'bg-red-100 text-red-500'}`}>
                    {car.isAvaliable ? "Available" : "Unavailable"}
                  </span>
                </td>
                <td className='flex items-center gap-3 p-3'>
                  <select
                    className='px-2 py-1 border border-borderColor rounded text-sm'
                    value={car.status}
                    onChange={(e) => updateStatus(car._id, e.target.value)}
                  >
                    <option value='available'>Available</option>
                    <option value='maintenance'>Maintenance</option>
                    <option value='retired'>Retired</option>
                  </select>

                  <img onClick={() => {
                                      if (window.confirm("Are you sure you want to delete this car?")) {
                                      deleteCar(car._id)
                                      }
                                      }}
                                      src={assets.delete_icon}
                                      alt="delete_icon"
                                      className="cursor-pointer"
                                    />
                </td>
              </tr>
            ))}
          </tbody>
          </table>
          </div>

        </div>
    </div>
  )
}

export default ManageCars