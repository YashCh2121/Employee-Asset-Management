import React, { useState } from 'react'
import { getAssets, getEmployees, getAssignments, getMaintenance } from '../../Utils/storage'
import {
  FiUsers, FiPackage, FiCheckCircle, FiUserCheck, FiTool, FiDownload, FiSearch, FiFileText
} from 'react-icons/fi'
import PageHeader from '../../Components/PageHeader/PageHeader'
import StatCard from '../../Components/StatCard/StatCard'

function Reports() {
  const [employees] = useState(() => getEmployees() || [])
  const [assets] = useState(() => getAssets() || [])
  const [assignments] = useState(() => getAssignments() || [])
  const [maintenance] = useState(() => getMaintenance() || [])

  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('All')

  const totalEmployees = employees.length
  const totalAssets = assets.length
  const countStatus = (list) =>
    assets.filter((asset) => list.includes(asset.status?.toLowerCase())).length

  const availableAssets = countStatus(['available'])
  const assignedAssets = countStatus(['assigned'])
  const maintenanceAssets = countStatus(['maintenance', 'under maintenance'])
  const returnedAssets = assignments.filter((i) => i.status?.toLowerCase() === 'returned').length

  const filteredAssignments = assignments.filter((item) => {
    const search = searchTerm.toLowerCase()
    const matchesSearch =
      (item.employeeName || '').toLowerCase().includes(search) ||
      (item.assetName || '').toLowerCase().includes(search) ||
      (item.status || '').toLowerCase().includes(search)
    const matchesStatus = selectedStatus === 'All' || item.status === selectedStatus
    return matchesSearch && matchesStatus
  })

  const exportCSV = (data, filename) => {
    if (!data.length) {
      alert('No data available to export!')
      return
    }
    const headers = Object.keys(data[0])
    const csvRows = [
      headers.join(','),
      ...data.map((row) =>
        headers.map((header) => `"${String(row[header] ?? '').replace(/"/g, '""')}"`).join(',')
      )
    ]
    const csvContent = '\uFEFF' + csvRows.join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const exportAssets = () =>
    exportCSV(assets.map((a) => ({
      Asset_Name: a.name, Type: a.type, Brand: a.brand, Model: a.model,
      Purchase_Date: a.purchaseDate, Status: a.status
    })), 'Assets_Report.csv')

  const exportEmployees = () =>
    exportCSV(employees.map((e) => ({
      Employee_Name: e.name, Email: e.email, Department: e.department, Role: e.role
    })), 'Employees_Report.csv')

  const exportAssignments = () =>
    exportCSV(assignments.map((i) => ({
      Employee_Name: i.employeeName, Asset_Name: i.assetName, Assigned_Date: i.assignedDate,
      Returned_Date: i.returnedDate || '', Status: i.status
    })), 'Assignments_Report.csv')

  const exportMaintenance = () =>
    exportCSV(maintenance.map((i) => ({
      Asset_Name: i.assetName || '',
      Issue: i.issueDescription || i.issue || i.description || '',
      Date: i.reportedDate || i.date || i.maintenanceDate || '',
      Priority: i.priority || '',
      Status: i.status || ''
    })), 'Maintenance_Report.csv')

  const formatDate = (date) => {
    if (!date) return '-'
    const parsed = new Date(date)
    if (Number.isNaN(parsed.getTime())) return '-'
    return parsed.toLocaleDateString('en-IN')
  }

  const downloads = [
    { title: 'Employee report', text: 'Download employee details', icon: FiUsers, onClick: exportEmployees },
    { title: 'Asset report', text: 'Download asset details', icon: FiPackage, onClick: exportAssets },
    { title: 'Assignment report', text: 'Download assignment history', icon: FiUserCheck, onClick: exportAssignments },
    { title: 'Maintenance report', text: 'Download maintenance history', icon: FiTool, onClick: exportMaintenance },
  ]

  return (
    <div className="w-full">
      <PageHeader title="Reports" subtitle="View, analyze and download system reports">
        <button onClick={exportAssets} className="btn btn-primary"><FiDownload /> Export assets</button>
      </PageHeader>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard title="Total employees" value={totalEmployees} icon={<FiUsers />} tone="indigo" />
        <StatCard title="Total assets" value={totalAssets} icon={<FiPackage />} tone="slate" />
        <StatCard title="Available assets" value={availableAssets} icon={<FiCheckCircle />} tone="emerald" />
        <StatCard title="Assigned assets" value={assignedAssets} icon={<FiUserCheck />} tone="indigo" />
        <StatCard title="Maintenance assets" value={maintenanceAssets} icon={<FiTool />} tone="amber" />
        <StatCard title="Returned assets" value={returnedAssets} icon={<FiCheckCircle />} tone="emerald" />
      </div>

      <div className="card mb-6">
        <div className="mb-5 flex items-center gap-3">
          <FiFileText className="text-xl text-brand" />
          <h2 className="text-lg font-semibold text-ink">Download reports</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {downloads.map(({ title, text, icon: Icon, onClick }) => (
            <button key={title} onClick={onClick}
              className="cursor-pointer rounded-xl border border-slate-200 p-4 text-left transition hover:border-brand/40 hover:bg-indigo-50/50">
              <Icon className="mb-3 text-2xl text-brand" />
              <h3 className="font-semibold text-ink">{title}</h3>
              <p className="mt-1 text-xs text-slate-500">{text}</p>
              <span className="mt-3 inline-block text-sm font-semibold text-brand">Download CSV</span>
            </button>
          ))}
        </div>
      </div>

      <div className="card">
        <h2 className="mb-5 text-lg font-semibold text-ink">Assignment history report</h2>

        <div className="mb-5 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <FiSearch className="absolute left-3 top-3.5 text-slate-400" />
            <input type="text" placeholder="Search employee, asset or status..." value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)} className="input pl-9" />
          </div>
          <select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)} className="input sm:w-48">
            <option value="All">All status</option>
            <option value="Assigned">Assigned</option>
            <option value="Returned">Returned</option>
          </select>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr><th>Employee</th><th>Asset</th><th>Assigned date</th><th>Status</th></tr>
            </thead>
            <tbody>
              {filteredAssignments.length === 0 ? (
                <tr><td colSpan="4" className="!py-10 text-center text-slate-500">No assignment records found.</td></tr>
              ) : (
                filteredAssignments.map((item, index) => (
                  <tr key={item.id || index}>
                    <td>{item.employeeName || '-'}</td>
                    <td>{item.assetName || '-'}</td>
                    <td>{formatDate(item.assignedDate)}</td>
                    <td>
                      <span className={`badge ${item.status === 'Returned' ? 'badge-green' : 'badge-indigo'}`}>
                        {item.status}
                      </span>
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

export default Reports