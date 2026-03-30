import React, { useEffect, useState } from 'react'
import axios from 'axios'
import Title from '../../components/Owner/Title'
import Loader from '../../components/Loader'
import { assets } from '../../assets/assets'

const ManageBranches = () => {
  const [branches, setBranches] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingBranch, setEditingBranch] = useState(null)
  const [searchCity, setSearchCity] = useState('')
  const [selectedBranch, setSelectedBranch] = useState(null)
  const [branchStats, setBranchStats] = useState(null)
  const [showStats, setShowStats] = useState(false)
  const [statsLoading, setStatsLoading] = useState(false)
  const [formErrors, setFormErrors] = useState({})
  const [formData, setFormData] = useState({
    name: '',
    city: '',
    address: '',
    phone: '',
    email: ''
  })

  const fetchBranches = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await axios.get('http://localhost:5000/api/admin/branches/all', {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (response.data.success) {
        setBranches(response.data.branches)
      }
    } catch (err) {
      console.error('Error fetching branches:', err)
      alert(err.response?.data?.message || 'Failed to fetch branches')
    } finally {
      setLoading(false)
    }
  }

  const fetchBranchStats = async (branchId) => {
    try {
      setStatsLoading(true)
      const token = localStorage.getItem('token')
      const response = await axios.get(`http://localhost:5000/api/admin/branches/${branchId}/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (response.data.success) {
        setBranchStats(response.data.stats)
        setShowStats(true)
      }
    } catch (err) {
      console.error('Error fetching branch stats:', err)
      alert('Failed to load branch statistics')
    } finally {
      setStatsLoading(false)
    }
  }

  useEffect(() => {
    fetchBranches()
  }, [])

  const validateForm = () => {
    const errors = {}
    if (!formData.name.trim()) errors.name = 'Branch name is required'
    if (!formData.city.trim()) errors.city = 'City is required'
    if (!formData.address.trim()) errors.address = 'Address is required'
    if (formData.phone && !/^[0-9\-\+\s\(\)]+$/.test(formData.phone)) {
      errors.phone = 'Invalid phone number'
    }
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Invalid email address'
    }
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
    if (formErrors[e.target.name]) {
      setFormErrors({ ...formErrors, [e.target.name]: '' })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) return

    try {
      const token = localStorage.getItem('token')
      const url = editingBranch
        ? `http://localhost:5000/api/admin/branches/update/${editingBranch.id}`
        : 'http://localhost:5000/api/admin/branches/add'
      
      const method = editingBranch ? 'put' : 'post'
      
      const response = await axios[method](url, formData, {
        headers: { Authorization: `Bearer ${token}` }
      })

      if (response.data.success) {
        alert(response.data.message)
        fetchBranches()
        resetForm()
      }
    } catch (err) {
      console.error('Error saving branch:', err)
      alert(err.response?.data?.message || 'Failed to save branch')
    }
  }

  const handleEdit = (branch) => {
    setEditingBranch(branch)
    setFormData({
      name: branch.name || '',
      city: branch.city || '',
      address: branch.address || '',
      phone: branch.phone || '',
      email: branch.email || ''
    })
    setShowForm(true)
    setShowStats(false)
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this branch?')) return

    try {
      const token = localStorage.getItem('token')
      const response = await axios.delete(`http://localhost:5000/api/admin/branches/delete/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })

      if (response.data.success) {
        alert(response.data.message)
        fetchBranches()
      }
    } catch (err) {
      console.error('Error deleting branch:', err)
      alert(err.response?.data?.message || 'Failed to delete branch')
    }
  }

  const resetForm = () => {
    setFormData({ 
      name: '', 
      city: '', 
      address: '', 
      phone: '', 
      email: ''
    })
    setEditingBranch(null)
    setShowForm(false)
    setFormErrors({})
  }

  const filteredBranches = branches.filter(branch =>
    branch.city.toLowerCase().includes(searchCity.toLowerCase()) ||
    branch.name.toLowerCase().includes(searchCity.toLowerCase())
  )

  if (loading) return <Loader />

  return (
    <div className='px-4 pt-10 md:px-10 flex-1 bg-gray-50 min-h-screen'>
      <Title
        title="Manage Branches"
        subtitle="Add, edit, delete branches and view branch statistics"
      />

      {/* Search and Add Button Section */}
      <div className='my-8 flex flex-col md:flex-row gap-4 items-stretch md:items-center'>
        <div className='relative flex-1'>
          <svg className='absolute left-3 top-3.5 w-5 h-5 text-gray-400' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
            <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z' />
          </svg>
          <input
            type='text'
            placeholder='Search by city or branch name...'
            value={searchCity}
            onChange={(e) => setSearchCity(e.target.value)}
            className='w-full pl-10 pr-4 py-3 border border-borderColor rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 bg-white shadow-sm'
          />
        </div>
        
        <button
          onClick={() => {
            setShowForm(!showForm)
            setShowStats(false)
          }}
          className='px-8 py-3 bg-gradient-to-r from-primary to-primary-dull text-white rounded-xl hover:shadow-lg transition-all font-medium flex items-center justify-center gap-2'
        >
          <svg className='w-5 h-5' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
            <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M12 4v16m8-8H4' />
          </svg>
          {showForm ? 'Cancel' : 'Add New Branch'}
        </button>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div className='mb-8 p-8 border border-borderColor rounded-2xl bg-white shadow-lg animate-in fade-in slide-in-from-top-2 duration-300'>
          <div className='flex items-center gap-3 mb-6'>
            <div className='w-12 h-12 bg-gradient-to-br from-primary/20 to-primary-dull/20 rounded-xl flex items-center justify-center'>
              <svg className='w-6 h-6 text-primary' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z' />
              </svg>
            </div>
            <h2 className='text-2xl font-bold text-gray-800'>
              {editingBranch ? '✏️ Edit Branch' : '➕ Add New Branch'}
            </h2>
          </div>
          
          <form onSubmit={handleSubmit} className='grid grid-cols-1 md:grid-cols-2 gap-6'>
            <div>
              <label className='block text-sm font-semibold text-gray-700 mb-2'>Branch Name *</label>
              <input
                type='text'
                name='name'
                value={formData.name}
                onChange={handleInputChange}
                required
                placeholder='e.g., Downtown Branch'
                className={`w-full px-4 py-3 border rounded-xl outline-none transition-colors ${
                  formErrors.name ? 'border-red-500 bg-red-50' : 'border-borderColor bg-gray-50 focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary/20'
                }`}
              />
              {formErrors.name && <p className='text-xs text-red-500 mt-2 flex items-center gap-1'><span>⚠️</span> {formErrors.name}</p>}
            </div>
            
            <div>
              <label className='block text-sm font-semibold text-gray-700 mb-2'>City *</label>
              <input
                type='text'
                name='city'
                value={formData.city}
                onChange={handleInputChange}
                required
                placeholder='e.g., New York'
                className={`w-full px-4 py-3 border rounded-xl outline-none transition-colors ${
                  formErrors.city ? 'border-red-500 bg-red-50' : 'border-borderColor bg-gray-50 focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary/20'
                }`}
              />
              {formErrors.city && <p className='text-xs text-red-500 mt-2 flex items-center gap-1'><span>⚠️</span> {formErrors.city}</p>}
            </div>
            
            <div className='md:col-span-2'>
              <label className='block text-sm font-semibold text-gray-700 mb-2'>Address *</label>
              <input
                type='text'
                name='address'
                value={formData.address}
                onChange={handleInputChange}
                required
                placeholder='e.g., 123 Main Street, Suite 100'
                className={`w-full px-4 py-3 border rounded-xl outline-none transition-colors ${
                  formErrors.address ? 'border-red-500 bg-red-50' : 'border-borderColor bg-gray-50 focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary/20'
                }`}
              />
              {formErrors.address && <p className='text-xs text-red-500 mt-2 flex items-center gap-1'><span>⚠️</span> {formErrors.address}</p>}
            </div>
            
            <div>
              <label className='block text-sm font-semibold text-gray-700 mb-2'>Phone</label>
              <input
                type='tel'
                name='phone'
                value={formData.phone}
                onChange={handleInputChange}
                placeholder='+1 (555) 000-0000'
                className={`w-full px-4 py-3 border rounded-xl outline-none transition-colors ${
                  formErrors.phone ? 'border-red-500 bg-red-50' : 'border-borderColor bg-gray-50 focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary/20'
                }`}
              />
              {formErrors.phone && <p className='text-xs text-red-500 mt-2 flex items-center gap-1'><span>⚠️</span> {formErrors.phone}</p>}
            </div>
            
            <div>
              <label className='block text-sm font-semibold text-gray-700 mb-2'>Email</label>
              <input
                type='email'
                name='email'
                value={formData.email}
                onChange={handleInputChange}
                placeholder='branch@example.com'
                className={`w-full px-4 py-3 border rounded-xl outline-none transition-colors ${
                  formErrors.email ? 'border-red-500 bg-red-50' : 'border-borderColor bg-gray-50 focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary/20'
                }`}
              />
              {formErrors.email && <p className='text-xs text-red-500 mt-2 flex items-center gap-1'><span>⚠️</span> {formErrors.email}</p>}
            </div>

            <div className='md:col-span-2 flex gap-4 pt-4'>
              <button
                type='submit'
                className='flex-1 px-6 py-3 bg-gradient-to-r from-primary to-primary-dull text-white rounded-xl hover:shadow-lg transition-all font-semibold'
              >
                {editingBranch ? '💾 Update Branch' : '✅ Add Branch'}
              </button>
              <button
                type='button'
                onClick={resetForm}
                className='flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-all font-semibold'
              >
                ❌ Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Branch Statistics Modal */}
      {showStats && branchStats && (
        <div className='fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300'>
          <div className='bg-white rounded-2xl max-w-2xl w-full p-8 space-y-6 max-h-[90vh] overflow-y-auto shadow-2xl animate-in scale-in duration-300'>
            <div className='flex items-center justify-between'>
              <h2 className='text-3xl font-bold text-gray-800'>📊 Branch Statistics</h2>
              <button 
                onClick={() => setShowStats(false)}
                className='w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors'
              >
                <svg className='w-6 h-6 text-gray-500' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                  <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M6 18L18 6M6 6l12 12' />
                </svg>
              </button>
            </div>

            <div className='bg-gradient-to-r from-primary/10 to-primary-dull/10 border-l-4 border-primary p-5 rounded-xl'>
              <h3 className='font-bold text-lg text-primary mb-1'>{selectedBranch?.name}</h3>
              <p className='text-sm text-gray-600'>📍 {selectedBranch?.address}, {selectedBranch?.city}</p>
              {selectedBranch?.phone && <p className='text-sm text-gray-600'>📞 {selectedBranch?.phone}</p>}
            </div>

            <div className='grid grid-cols-2 gap-4'>
              <div className='p-5 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl border-2 border-blue-200'>
                <div className='flex items-center justify-between'>
                  <div>
                    <p className='text-gray-600 text-sm font-medium'>Total Cars</p>
                    <p className='text-4xl font-bold text-blue-600 mt-1'>{branchStats.totalCars || 0}</p>
                  </div>
                  <div className='text-4xl opacity-30'>🚗</div>
                </div>
              </div>

              <div className='p-5 bg-gradient-to-br from-green-50 to-green-100 rounded-xl border-2 border-green-200'>
                <div className='flex items-center justify-between'>
                  <div>
                    <p className='text-gray-600 text-sm font-medium'>Active Bookings</p>
                    <p className='text-4xl font-bold text-green-600 mt-1'>{branchStats.activeBookings || 0}</p>
                  </div>
                  <div className='text-4xl opacity-30'>📅</div>
                </div>
              </div>

              <div className='p-5 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl border-2 border-purple-200'>
                <div className='flex items-center justify-between'>
                  <div>
                    <p className='text-gray-600 text-sm font-medium'>Completed Bookings</p>
                    <p className='text-4xl font-bold text-purple-600 mt-1'>{branchStats.completedBookings || 0}</p>
                  </div>
                  <div className='text-4xl opacity-30'>✅</div>
                </div>
              </div>

              <div className='p-5 bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl border-2 border-orange-200'>
                <div className='flex items-center justify-between'>
                  <div>
                    <p className='text-gray-600 text-sm font-medium'>Total Revenue</p>
                    <p className='text-3xl font-bold text-orange-600 mt-1' style={{fontFamily: 'Arshid'}}>{import.meta.env.VITE_CURRENCY}{branchStats.totalRevenue?.toFixed(2) || 0}</p>
                  </div>
                  <div className='text-4xl opacity-30'>💰</div>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowStats(false)}
              className='w-full px-4 py-3 bg-gradient-to-r from-primary to-primary-dull text-white rounded-xl hover:shadow-lg transition-all font-semibold'
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Branches Grid */}
      {filteredBranches.length > 0 ? (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8'>
          {filteredBranches.map((branch) => (
            <div key={branch.id} className='group relative bg-white rounded-2xl border-2 border-transparent hover:border-primary shadow-md hover:shadow-2xl transition-all duration-300 overflow-hidden'>
              {/* Header Background */}
              <div className='h-2 bg-gradient-to-r from-primary to-primary-dull'></div>
              
              <div className='p-6'>
                {/* Branch Name */}
                <div className='mb-4'>
                  <div className='flex items-start justify-between'>
                    <div>
                      <h3 className='text-xl font-bold text-gray-800 group-hover:text-primary transition-colors'>{branch.name}</h3>
                      <p className='text-xs text-gray-400 mt-1'>ID: {branch.id}</p>
                    </div>
                    <div className='w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center text-lg'>🏢</div>
                  </div>
                </div>

                {/* Branch Details */}
                <div className='space-y-3 mb-5 pb-5 border-b-2 border-gray-100'>
                  {/* Location */}
                  <div className='flex items-start gap-3'>
                    <svg className='w-5 h-5 text-primary flex-shrink-0 mt-0.5' fill='currentColor' viewBox='0 0 20 20'>
                      <path fillRule='evenodd' d='M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z' clipRule='evenodd' />
                    </svg>
                    <div>
                      <p className='font-semibold text-gray-800'>{branch.city}</p>
                      <p className='text-xs text-gray-500'>{branch.address}</p>
                    </div>
                  </div>
                  
                  {/* Phone */}
                  {branch.phone && (
                    <div className='flex items-center gap-3'>
                      <svg className='w-5 h-5 text-green-500 flex-shrink-0' fill='currentColor' viewBox='0 0 20 20'>
                        <path d='M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773c.26.559.785 1.35 1.948 2.512 1.163 1.163 1.953 1.688 2.512 1.948l.773-1.548a1 1 0 011.06-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 4 14.18 4 9.5V3z' />
                      </svg>
                      <p className='text-sm text-gray-700'>{branch.phone}</p>
                    </div>
                  )}
                  
                  {/* Email */}
                  {branch.email && (
                    <div className='flex items-center gap-3'>
                      <svg className='w-5 h-5 text-blue-500 flex-shrink-0' fill='currentColor' viewBox='0 0 20 20'>
                        <path d='M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z' />
                        <path d='M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z' />
                      </svg>
                      <p className='text-xs text-gray-700 truncate'>{branch.email}</p>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className='flex gap-2'>
                  <button
                    onClick={() => {
                      setSelectedBranch(branch)
                      fetchBranchStats(branch.id)
                    }}
                    disabled={statsLoading}
                    className='flex-1 px-3 py-2.5 bg-gradient-to-r from-green-500 to-green-600 text-white text-sm font-semibold rounded-lg hover:shadow-lg transition-all disabled:opacity-50'
                  >
                    {statsLoading ? '⏳' : '📊'} Stats
                  </button>
                  <button
                    onClick={() => handleEdit(branch)}
                    className='flex-1 px-3 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-sm font-semibold rounded-lg hover:shadow-lg transition-all'
                  >
                    ✏️ Edit
                  </button>
                  <button
                    onClick={() => handleDelete(branch.id)}
                    className='flex-1 px-3 py-2.5 bg-gradient-to-r from-red-500 to-red-600 text-white text-sm font-semibold rounded-lg hover:shadow-lg transition-all'
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className='flex flex-col items-center justify-center py-16 bg-white rounded-2xl border-2 border-dashed border-gray-300'>
          <div className='text-6xl mb-4'>🏢</div>
          <p className='text-xl font-semibold text-gray-600 mb-2'>
            {branches.length === 0 ? 'No branches yet' : 'No branches match your search'}
          </p>
          <p className='text-gray-500 text-center'>
            {branches.length === 0 ? 'Add your first branch to get started!' : 'Try a different search term'}
          </p>
        </div>
      )}
    </div>
  )
}

export default ManageBranches
