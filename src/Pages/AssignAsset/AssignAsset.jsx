import React, { useState } from 'react'
import { FiSearch, FiList, FiUserCheck, FiCheckCircle } from 'react-icons/fi'
import { getEmployees, getAssets, saveAssets, getAssignments, saveAssignments } from '../../Utils/storage'
import PageHeader from '../../Components/PageHeader/PageHeader'
import StatCard from '../../Components/StatCard/StatCard'

const today = () => new Date().toISOString().split("T")[0]

function AssignAsset() {
  const [employees] = useState(() => getEmployees() || [])
  const [assets, setAssets] = useState(() => getAssets() || [])
  const [assignments, setAssignments] = useState(() => getAssignments() || [])
  const [selectedEmployee, setSelectedEmployee] = useState("")
  const [selectedAsset, setSelectedAsset] = useState("")
  const [assignedDate, setAssignedDate] = useState(today())
  const [message, setMessage] = useState("")
  const [searchTerm, setSearchTerm] = useState("")

  const totalAssignments = assignments.length
  const currentlyAssigned = assignments.filter((a) => a.status === "Assigned").length
  const returnedCount = assignments.filter((a) => a.status === "Returned").length

  const handleAssignAsset = () => {
    if (!selectedEmployee || !selectedAsset || !assignedDate) {
      setMessage("Please select an employee, an asset and a date.")
      return
    }

    const currentEmployees = getEmployees() || []
    const currentAssets = getAssets() || []
    const currentAssignments = getAssignments() || []

    const employee = currentEmployees.find((item) => item.id === selectedEmployee)
    const asset = currentAssets.find((item) => item.id === selectedAsset)

    if (!employee) { setMessage("Employee not found. Please refresh the page."); return }
    if (!asset) { setMessage("Asset not found. Please refresh the page."); return }
    if (asset.status?.trim().toLowerCase() !== "available") {
      setMessage(`Asset status is "${asset.status}". Expected "Available".`)
      return
    }

    const newAssignment = {
      id: `ASN${Date.now()}`,
      employeeId: employee.id,
      employeeName: employee.name,
      assetId: asset.id,
      assetName: asset.name,
      assignedDate,
      status: "Assigned",
      returnedDate: ""
    }
    const updatedAssets = currentAssets.map((item) =>
      item.id === asset.id ? { ...item, status: "Assigned" } : item
    )
    const updatedAssignments = [...currentAssignments, newAssignment]

    saveAssets(updatedAssets)
    saveAssignments(updatedAssignments)
    setAssets(updatedAssets)
    setAssignments(updatedAssignments)
    setSelectedEmployee("")
    setSelectedAsset("")
    setAssignedDate(today())
    setMessage("Asset assigned successfully!")
  }

  const handleReturnAsset = (assignmentId) => {
    const currentAssignments = getAssignments() || []
    const currentAssets = getAssets() || []

    const assignment = currentAssignments.find((item) => item.id === assignmentId)
    if (!assignment) { setMessage("Assignment not found."); return }
    if (assignment.status === "Returned") { setMessage("This asset has already been returned."); return }

    const updatedAssignments = currentAssignments.map((item) =>
      item.id === assignmentId ? { ...item, status: "Returned", returnedDate: today() } : item
    )
    const updatedAssets = currentAssets.map((asset) =>
      String(asset.id) === String(assignment.assetId) ? { ...asset, status: "Available" } : asset
    )

    saveAssignments(updatedAssignments)
    saveAssets(updatedAssets)
    setAssignments(updatedAssignments)
    setAssets(updatedAssets)
    setMessage("Asset returned successfully!")
  }

  const handleDeleteAssignment = (assignmentId) => {
    if (!window.confirm("Are you sure you want to delete this assignment history?")) return
    const updatedAssignments = (getAssignments() || []).filter((a) => a.id !== assignmentId)
    saveAssignments(updatedAssignments)
    setAssignments(updatedAssignments)
    setMessage("Assignment history deleted successfully!")
  }

  const filteredAssignments = assignments.filter((assignment) => {
    const search = searchTerm.toLowerCase()
    return (
      assignment.id?.toLowerCase().includes(search) ||
      assignment.employeeName?.toLowerCase().includes(search) ||
      assignment.assetName?.toLowerCase().includes(search) ||
      assignment.status?.toLowerCase().includes(search)
    )
  })

  return (
    <div className='w-full'>
      <PageHeader title="Assign Assets" subtitle="Assign company assets to employees and manage returns" />

      <div className='mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3'>
        <StatCard title="Total assignments" value={totalAssignments} icon={<FiList />} tone="slate" />
        <StatCard title="Currently assigned" value={currentlyAssigned} icon={<FiUserCheck />} tone="indigo" />
        <StatCard title="Returned assets" value={returnedCount} icon={<FiCheckCircle />} tone="emerald" />
      </div>

      <div className='card mb-6'>
        <h2 className='text-lg font-semibold text-ink'>Assign new asset</h2>
        <p className='mb-5 mt-1 text-sm text-slate-500'>Select an employee and an available company asset.</p>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className='label'>Employee</label>
            <select value={selectedEmployee} onChange={(e) => setSelectedEmployee(e.target.value)} className='input'>
              <option value="" disabled>Choose an employee</option>
              {employees.map((employee) => (
                <option key={employee.id} value={employee.id}>{employee.id} - {employee.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className='label'>Asset</label>
            <select value={selectedAsset} onChange={(e) => setSelectedAsset(e.target.value)} className='input'>
              <option value="" disabled>Choose an available asset</option>
              {assets.filter((asset) => asset.status === "Available").map((asset) => (
                <option key={asset.id} value={asset.id}>{asset.id} - {asset.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className='label'>Assignment date</label>
            <input type='date' value={assignedDate} onChange={(e) => setAssignedDate(e.target.value)} className='input' />
          </div>
        </div>

        <div className='mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end'>
          <button type='button' className='btn btn-secondary'
            onClick={() => { setSelectedEmployee(""); setSelectedAsset(""); setAssignedDate(today()); setMessage("") }}>
            Reset
          </button>
          <button type='button' onClick={handleAssignAsset} className='btn btn-primary'>Assign asset</button>
        </div>

        {message && (
          <p role='status' className={`mt-4 ${message.includes("successfully") ? "alert-success" : "alert-error"}`}>
            {message}
          </p>
        )}
      </div>

      <div className='card'>
        <div className='mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between'>
          <div>
            <h2 className='text-lg font-semibold text-ink'>Assignment history</h2>
            <p className='mt-1 text-sm text-slate-500'>View assigned and returned assets.</p>
          </div>
          <div className='relative w-full md:w-72'>
            <FiSearch className='absolute left-3 top-3.5 text-slate-400' />
            <input type="text" placeholder='Search assignments...' value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)} className='input pl-9' />
          </div>
        </div>

        <div className='table-wrap'>
          <table className='data-table min-w-[800px]'>
            <thead>
              <tr>
                <th>Assignment ID</th><th>Employee</th><th>Asset</th><th>Assigned date</th>
                <th>Status</th><th>Return</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredAssignments.length > 0 ? (
                filteredAssignments.map((assignment) => (
                  <tr key={assignment.id}>
                    <td className='font-medium text-ink'>{assignment.id}</td>
                    <td>{assignment.employeeName}</td>
                    <td>{assignment.assetName}</td>
                    <td>{assignment.assignedDate}</td>
                    <td>
                      <span className={`badge ${assignment.status === "Assigned" ? "badge-indigo" : "badge-green"}`}>
                        {assignment.status}
                      </span>
                    </td>
                    <td>
                      {assignment.status === "Assigned" ? (
                        <button onClick={() => handleReturnAsset(assignment.id)} className='btn btn-success btn-sm'>Return</button>
                      ) : (
                        <span className='text-slate-400'>-</span>
                      )}
                    </td>
                    <td>
                      <button onClick={() => handleDeleteAssignment(assignment.id)} className='btn btn-danger btn-sm'>Delete</button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className='!py-10 text-center text-slate-500'>No matching assignments found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default AssignAsset