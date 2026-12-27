import React, { useState } from 'react'
import { FiPlus, FiSearch, FiClipboard, FiClock, FiTool, FiCheckCircle } from 'react-icons/fi'
import { getAssets, getEmployees, getMaintenance, saveMaintenance } from '../../Utils/storage'
import PageHeader from '../../Components/PageHeader/PageHeader'
import StatCard from '../../Components/StatCard/StatCard'

const today = () => new Date().toISOString().split("T")[0]

const emptyForm = () => ({
  assetId: "",
  employeeId: "",
  issueDescription: "",
  priority: "Medium",
  reportedDate: today()
})

function Maintenance() {
  const [maintenanceRecords, setMaintenanceRecords] = useState(() => getMaintenance() || [])
  const [assets] = useState(() => getAssets() || [])
  const [employees] = useState(() => getEmployees() || [])

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [expandedHistoryId, setExpandedHistoryId] = useState(null)
  const [formData, setFormData] = useState(emptyForm())

  const totalRequests = maintenanceRecords.length
  const pendingRequests = maintenanceRecords.filter((i) => (i.status || "Pending") === "Pending").length
  const inProgressRequests = maintenanceRecords.filter((i) => i.status === "In Progress").length
  const completedRequests = maintenanceRecords.filter((i) => i.status === "Completed").length

  const filteredRecords = maintenanceRecords.filter((record) => {
    const search = searchTerm.toLowerCase()
    return (
      record.id?.toLowerCase().includes(search) ||
      record.assetName?.toLowerCase().includes(search) ||
      record.employeeName?.toLowerCase().includes(search) ||
      record.issueDescription?.toLowerCase().includes(search) ||
      record.priority?.toLowerCase().includes(search) ||
      (record.status || "Pending").toLowerCase().includes(search)
    )
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const resetForm = () => {
    setFormData(emptyForm())
    setEditingId(null)
    setShowForm(false)
  }

  const openAddForm = () => {
    if (showForm && !editingId) {
      resetForm()
    } else {
      setFormData(emptyForm())
      setEditingId(null)
      setShowForm(true)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    const asset = assets.find((item) => item.id === formData.assetId)
    const employee = employees.find((item) => item.id === formData.employeeId)

    if (!asset || !employee) {
      alert("Please select a valid asset and employee.")
      return
    }

    let updatedRecords
    if (editingId) {
      updatedRecords = maintenanceRecords.map((record) =>
        record.id === editingId
          ? { ...record, ...formData, assetName: asset.name, employeeName: employee.name }
          : record
      )
    } else {
      const newRecord = {
        id: `MNT${Date.now()}`,
        ...formData,
        assetName: asset.name,
        employeeName: employee.name,
        status: "Pending",
        statusHistory: [{ status: "Pending", changedAt: new Date().toISOString() }]
      }
      updatedRecords = [...maintenanceRecords, newRecord]
    }

    setMaintenanceRecords(updatedRecords)
    saveMaintenance(updatedRecords)
    resetForm()
  }

  const handleEdit = (record) => {
    setFormData({
      assetId: record.assetId,
      employeeId: record.employeeId,
      issueDescription: record.issueDescription,
      priority: record.priority,
      reportedDate: record.reportedDate
    })
    setEditingId(record.id)
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handleStatusChange = (id, newStatus) => {
    const updatedRecords = maintenanceRecords.map((record) => {
      if (record.id !== id) return record

      const currentStatus = record.status || "Pending"
      if (currentStatus === newStatus) return record

      const existingHistory = record.statusHistory || [
        { status: currentStatus, changedAt: record.createdAt || record.reportedDate }
      ]

      return {
        ...record,
        status: newStatus,
        statusHistory: [...existingHistory, { status: newStatus, changedAt: new Date().toISOString() }]
      }
    })

    setMaintenanceRecords(updatedRecords)
    saveMaintenance(updatedRecords)
  }

  const toggleHistory = (id) => setExpandedHistoryId((prev) => (prev === id ? null : id))

  const formatHistoryDate = (date) => {
    if (!date) return "Date unavailable"
    const formatted = new Date(date)
    if (isNaN(formatted.getTime())) return date
    return formatted.toLocaleString("en-IN", {
      day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
    })
  }

  const handleDelete = (id) => {
    if (!window.confirm("Are you sure you want to delete this maintenance record?")) return

    const updatedRecords = maintenanceRecords.filter((record) => record.id !== id)
    setMaintenanceRecords(updatedRecords)
    saveMaintenance(updatedRecords)

    if (editingId === id) resetForm()
    if (expandedHistoryId === id) setExpandedHistoryId(null)
  }

  const getStatusClass = (status) =>
    status === "Pending" ? "border-amber-200 bg-amber-50 text-amber-700"
      : status === "In Progress" ? "border-indigo-200 bg-indigo-50 text-indigo-700"
        : status === "Completed" ? "border-emerald-200 bg-emerald-50 text-emerald-700"
          : "border-slate-200 bg-slate-50 text-slate-700"

  const getPriorityClass = (priority) =>
    priority === "Critical" ? "badge-red"
      : priority === "High" ? "badge-amber"
        : priority === "Medium" ? "badge-indigo"
          : "badge-green"

  const getRecordHistory = (record) =>
    record.statusHistory || [
      { status: record.status || "Pending", changedAt: record.createdAt || record.reportedDate }
    ]

  const renderHistory = (record) => (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {getRecordHistory(record).map((history, index) => (
        <div key={index} className="rounded-lg border border-indigo-100 bg-white p-3">
          <p className="text-sm font-semibold text-ink">{history.status}</p>
          <p className="mt-1 text-xs text-slate-500">{formatHistoryDate(history.changedAt)}</p>
        </div>
      ))}
    </div>
  )

  const StatusSelect = ({ record }) => (
    <select
      value={record.status || "Pending"}
      onChange={(e) => handleStatusChange(record.id, e.target.value)}
      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold outline-none ${getStatusClass(record.status || "Pending")}`}
    >
      <option value="Pending">Pending</option>
      <option value="In Progress">In Progress</option>
      <option value="Completed">Completed</option>
    </select>
  )

  const RowActions = ({ record }) => (
    <div className="flex flex-wrap gap-2">
      <button onClick={() => handleEdit(record)} className="btn btn-edit btn-sm">Edit</button>
      <button onClick={() => handleDelete(record.id)} className="btn btn-danger btn-sm">Delete</button>
      <button onClick={() => toggleHistory(record.id)} className="btn btn-secondary btn-sm">
        {expandedHistoryId === record.id ? "Hide history" : "History"}
      </button>
    </div>
  )

  return (
    <div className="w-full">
      <PageHeader title="Maintenance" subtitle="Track and manage company asset maintenance requests">
        <button onClick={openAddForm} className="btn btn-primary"><FiPlus /> Add maintenance request</button>
      </PageHeader>

      {showForm && (
        <div className="card mb-6">
          <h2 className="mb-5 text-lg font-semibold text-ink">
            {editingId ? "Edit maintenance request" : "Add maintenance request"}
          </h2>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="label">Asset *</label>
                <select name="assetId" value={formData.assetId} onChange={handleChange} required className="input">
                  <option value="">Select asset</option>
                  {assets.map((asset) => (
                    <option key={asset.id} value={asset.id}>{asset.name} - {asset.id}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Employee *</label>
                <select name="employeeId" value={formData.employeeId} onChange={handleChange} required className="input">
                  <option value="">Select employee</option>
                  {employees.map((employee) => (
                    <option key={employee.id} value={employee.id}>{employee.name} - {employee.id}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Priority *</label>
                <select name="priority" value={formData.priority} onChange={handleChange} className="input">
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </div>
              <div>
                <label className="label">Reported date *</label>
                <input type="date" name="reportedDate" value={formData.reportedDate}
                  onChange={handleChange} required className="input" />
              </div>
              <div className="md:col-span-2">
                <label className="label">Issue description *</label>
                <textarea name="issueDescription" value={formData.issueDescription} onChange={handleChange}
                  placeholder="Describe the asset problem..." rows="4" required className="input resize-none" />
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
              <button type="button" onClick={resetForm} className="btn btn-secondary">Cancel</button>
              <button type="submit" className="btn btn-primary">
                {editingId ? "Update request" : "Save request"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total requests" value={totalRequests} description="All maintenance requests" icon={<FiClipboard />} tone="indigo" />
        <StatCard title="Pending" value={pendingRequests} description="Waiting for maintenance" icon={<FiClock />} tone="amber" />
        <StatCard title="In progress" value={inProgressRequests} description="Currently being repaired" icon={<FiTool />} tone="slate" />
        <StatCard title="Completed" value={completedRequests} description="Successfully repaired" icon={<FiCheckCircle />} tone="emerald" />
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold text-ink">Maintenance records</h2>
        <p className="mb-4 mt-1 text-sm text-slate-500">View and manage all maintenance requests.</p>

        <div className="relative">
          <FiSearch className="absolute left-3 top-3.5 text-slate-400" />
          <input type="text" placeholder="Search by ID, asset, employee, issue, priority or status..."
            value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="input pl-9" />
        </div>
        <p className="mb-5 mt-2 text-xs text-slate-500">
          Showing {filteredRecords.length} of {maintenanceRecords.length} records
        </p>

        {/* Mobile cards */}
        <div className="grid grid-cols-1 gap-3 md:hidden">
          {filteredRecords.length > 0 ? filteredRecords.map((record) => (
            <div key={record.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="break-all text-xs font-semibold text-slate-500">{record.id}</span>
                {StatusSelect({ record })}
              </div>

              <div className="space-y-3 text-sm">
                <div><p className="text-xs text-slate-500">Asset</p><p className="font-semibold text-ink">{record.assetName}</p></div>
                <div><p className="text-xs text-slate-500">Employee</p><p className="font-semibold text-ink">{record.employeeName}</p></div>
                <div><p className="text-xs text-slate-500">Issue</p><p className="break-words text-slate-700">{record.issueDescription}</p></div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="mb-1 text-xs text-slate-500">Priority</p>
                    <span className={`badge ${getPriorityClass(record.priority)}`}>{record.priority}</span>
                  </div>
                  <div><p className="text-xs text-slate-500">Reported</p><p className="text-slate-700">{record.reportedDate}</p></div>
                </div>
              </div>

              <div className="mt-4 border-t border-slate-200 pt-3">{RowActions({ record })}</div>

              {expandedHistoryId === record.id && (
                <div className="mt-4 rounded-lg bg-indigo-50 p-3">
                  <h4 className="mb-3 text-sm font-semibold text-brand">Maintenance history</h4>
                  {renderHistory(record)}
                </div>
              )}
            </div>
          )) : (
            <div className="py-8 text-center text-sm text-slate-500">No maintenance records found.</div>
          )}
        </div>

        {/* Desktop table */}
        <div className="table-wrap hidden md:block">
          <table className="data-table min-w-[1100px]">
            <thead>
              <tr>
                <th>Maintenance ID</th><th>Asset</th><th>Employee</th><th>Issue</th>
                <th>Priority</th><th>Reported</th><th>Status</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.length > 0 ? filteredRecords.map((record) => (
                <React.Fragment key={record.id}>
                  <tr>
                    <td className="font-medium text-ink">{record.id}</td>
                    <td>{record.assetName}</td>
                    <td>{record.employeeName}</td>
                    <td className="max-w-xs !whitespace-normal">{record.issueDescription}</td>
                    <td><span className={`badge ${getPriorityClass(record.priority)}`}>{record.priority}</span></td>
                    <td>{record.reportedDate}</td>
                    <td>{StatusSelect({ record })}</td>
                    <td>{RowActions({ record })}</td>
                  </tr>
                  {expandedHistoryId === record.id && (
                    <tr>
                      <td colSpan="8" className="!bg-indigo-50/60 !px-6 !py-5">
                        <h4 className="mb-3 text-sm font-semibold text-brand">Maintenance history - {record.id}</h4>
                        {renderHistory(record)}
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              )) : (
                <tr><td colSpan="8" className="!py-10 text-center text-slate-500">No maintenance records found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Maintenance