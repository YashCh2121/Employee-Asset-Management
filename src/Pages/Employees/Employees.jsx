import React, { useState } from 'react'
import { FiSearch } from 'react-icons/fi'
import { getEmployees, saveEmployees } from '../../Utils/storage'
import PageHeader from '../../Components/PageHeader/PageHeader'

const emptyForm = { name: "", email: "", department: "", role: "" }

function Employees() {
  const [employees, setEmployees] = useState(() => getEmployees() || [])
  const [searchTerm, setSearchTerm] = useState("")
  const [formData, setFormData] = useState(emptyForm)

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData({ ...formData, [name]: value })
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const newEmployee = { id: `EMP${Date.now()}`, ...formData }
    const updatedEmployees = [...employees, newEmployee]

    setEmployees(updatedEmployees)
    saveEmployees(updatedEmployees)
    setFormData(emptyForm)
  }

  const handleDelete = (id) => {
    if (!window.confirm("Are you sure you want to delete this employee?")) return
    const updatedEmployees = employees.filter((employee) => employee.id !== id)
    setEmployees(updatedEmployees)
    saveEmployees(updatedEmployees)
  }

  const filteredEmployees = employees.filter((employee) => {
    const search = searchTerm.toLowerCase()
    return (
      (employee.name || "").toLowerCase().includes(search) ||
      (employee.email || "").toLowerCase().includes(search) ||
      (employee.id || "").toLowerCase().includes(search)
    )
  })

  return (
    <div className='w-full'>
      <PageHeader title="Employees" subtitle="Manage company employees" />

      <div className='card mb-6'>
        <h2 className='mb-5 text-lg font-semibold text-ink'>Add employee</h2>
        <form onSubmit={handleSubmit}>
          <div className='mb-6 grid grid-cols-1 gap-4 md:grid-cols-2'>
            <div>
              <label className='label'>Employee name</label>
              <input type="text" name="name" value={formData.name} onChange={handleChange}
                placeholder='Enter employee name' required className='input' />
            </div>
            <div>
              <label className='label'>Email</label>
              <input type="email" name='email' value={formData.email} onChange={handleChange}
                placeholder='Enter email' required className='input' />
            </div>
            <div>
              <label className='label'>Department</label>
              <select name="department" value={formData.department} onChange={handleChange} required className='input'>
                <option value="">Select department</option>
                <option value="IT">IT</option>
                <option value="HR">HR</option>
                <option value="Finance">Finance</option>
                <option value="Marketing">Marketing</option>
                <option value="Sales">Sales</option>
              </select>
            </div>
            <div>
              <label className='label'>Role</label>
              <input type="text" name='role' value={formData.role} onChange={handleChange}
                placeholder='Enter role' required className='input' />
            </div>
          </div>
          <button type='submit' className='btn btn-primary'>Add employee</button>
        </form>
      </div>

      <div className='card'>
        <div className='mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
          <h2 className='text-lg font-semibold text-ink'>Employee list</h2>
          <div className='relative w-full sm:w-72'>
            <FiSearch className='absolute left-3 top-3.5 text-slate-400' />
            <input type="text" placeholder='Search employee...' value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)} className='input pl-9' />
          </div>
        </div>

        <div className='table-wrap'>
          <table className='data-table'>
            <thead>
              <tr>
                <th>Employee ID</th><th>Name</th><th>Email</th><th>Department</th><th>Role</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan="6" className='!py-10 text-center text-slate-500'>
                    {employees.length === 0 ? "No employees yet. Add your first employee above." : "No matching employees found."}
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((employee) => (
                  <tr key={employee.id}>
                    <td className='font-medium text-ink'>{employee.id}</td>
                    <td>{employee.name}</td>
                    <td>{employee.email}</td>
                    <td><span className='badge badge-slate'>{employee.department}</span></td>
                    <td>{employee.role}</td>
                    <td>
                      <button onClick={() => handleDelete(employee.id)} className='btn btn-danger btn-sm'>Delete</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Employees