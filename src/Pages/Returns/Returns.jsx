import React, { useState } from 'react'
import { FiDownload, FiCheckCircle, FiSearch } from 'react-icons/fi'
import { getAssignments } from '../../Utils/storage'
import PageHeader from '../../Components/PageHeader/PageHeader'
import StatCard from '../../Components/StatCard/StatCard'

function Returns() {
  const [assignments] = useState(() => getAssignments() || [])
  const [searchTerm, setSearchTerm] = useState("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [dateType, setDateType] = useState("returnedDate")
  const [sortBy, setSortBy] = useState("newest")

  const returnedAssignments = assignments.filter((a) => a.status === "Returned")

  const filteredReturns = returnedAssignments.filter((assignment) => {
    const term = searchTerm.toLowerCase()
    const searchMatch =
      assignment.id?.toLowerCase().includes(term) ||
      assignment.employeeName?.toLowerCase().includes(term) ||
      assignment.assetName?.toLowerCase().includes(term)

    const assignmentDate = assignment[dateType]
    const startMatch = !startDate || assignmentDate >= startDate
    const endMatch = !endDate || assignmentDate <= endDate

    return searchMatch && startMatch && endMatch
  })

  const sortedReturns = [...filteredReturns].sort((a, b) => {
    switch (sortBy) {
      case "newest": return (b.returnedDate || "").localeCompare(a.returnedDate || "")
      case "oldest": return (a.returnedDate || "").localeCompare(b.returnedDate || "")
      case "name-asc": return (a.employeeName || "").localeCompare(b.employeeName || "")
      case "name-desc": return (b.employeeName || "").localeCompare(a.employeeName || "")
      default: return 0
    }
  })

  const exportToCSV = () => {
    if (filteredReturns.length === 0) {
      alert("No data available to export!")
      return
    }
    const headers = ["Assignment ID", "Employee Name", "Asset Name", "Assigned Date", "Returned Date", "Status"]
    const rows = filteredReturns.map((a) => [
      a.id, a.employeeName, a.assetName, a.assignedDate, a.returnedDate || "-", a.status
    ])
    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.map((v) => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","))
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "Returns_History.csv"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const clearAllFilters = () => {
    setSearchTerm("")
    setStartDate("")
    setEndDate("")
    setDateType("returnedDate")
    setSortBy("newest")
  }

  return (
    <div className="w-full">
      <PageHeader title="Returns" subtitle="View all returned assets">
        <button onClick={exportToCSV} className="btn btn-success"><FiDownload /> Export CSV</button>
      </PageHeader>

      <div className="mb-6 max-w-sm">
        <StatCard title="Total returned assets" value={returnedAssignments.length} icon={<FiCheckCircle />} tone="emerald" />
      </div>

      <div className="card">
        <h2 className="mb-5 text-lg font-semibold text-ink">Returns history</h2>

        <div className="mb-3 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div className="relative xl:col-span-2">
            <FiSearch className="absolute left-3 top-3.5 text-slate-400" />
            <input type="text" placeholder="Search by ID, employee or asset..." value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)} className="input pl-9" />
          </div>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="input">
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="name-asc">Employee name (A-Z)</option>
            <option value="name-desc">Employee name (Z-A)</option>
          </select>
          <button onClick={clearAllFilters} className="btn btn-danger">Clear all filters</button>
        </div>

        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <select value={dateType} onChange={(e) => setDateType(e.target.value)} className="input">
            <option value="returnedDate">Returned date</option>
            <option value="assignedDate">Assigned date</option>
          </select>
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="input" />
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="input" />
          <button onClick={() => { setStartDate(""); setEndDate(""); setDateType("returnedDate") }}
            className="btn btn-secondary">
            Reset date filter
          </button>
        </div>

        {/* Mobile cards */}
        <div className="grid grid-cols-1 gap-3 md:hidden">
          {sortedReturns.length > 0 ? sortedReturns.map((a) => (
            <div key={a.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="break-all text-xs font-semibold text-slate-500">{a.id}</span>
                <span className="badge badge-green">{a.status}</span>
              </div>
              <div className="space-y-3 text-sm">
                <div><p className="text-xs text-slate-500">Employee</p><p className="font-semibold text-ink">{a.employeeName}</p></div>
                <div><p className="text-xs text-slate-500">Asset</p><p className="font-semibold text-ink">{a.assetName}</p></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><p className="text-xs text-slate-500">Assigned</p><p className="text-slate-700">{a.assignedDate}</p></div>
                  <div><p className="text-xs text-slate-500">Returned</p><p className="text-slate-700">{a.returnedDate || "-"}</p></div>
                </div>
              </div>
            </div>
          )) : (
            <div className="py-8 text-center text-sm text-slate-500">No returned assets found.</div>
          )}
        </div>

        {/* Desktop table */}
        <div className="table-wrap hidden md:block">
          <table className="data-table">
            <thead>
              <tr>
                <th>Assignment ID</th><th>Employee</th><th>Asset</th>
                <th>Assigned date</th><th>Returned date</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {sortedReturns.length > 0 ? sortedReturns.map((a) => (
                <tr key={a.id}>
                  <td className="font-medium text-ink">{a.id}</td>
                  <td>{a.employeeName}</td>
                  <td>{a.assetName}</td>
                  <td>{a.assignedDate}</td>
                  <td>{a.returnedDate || "-"}</td>
                  <td><span className="badge badge-green">{a.status}</span></td>
                </tr>
              )) : (
                <tr><td colSpan="6" className="!py-10 text-center text-slate-500">No returned assets found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Returns