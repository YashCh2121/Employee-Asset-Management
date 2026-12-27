import React, { useState } from 'react'
import { getAssets, getEmployees, getAssignments, getMaintenance } from '../../Utils/storage'
import {
  FiUsers, FiPackage, FiCheckCircle, FiUserCheck, FiTool, FiActivity, FiClock
} from 'react-icons/fi'
import PageHeader from '../../Components/PageHeader/PageHeader'
import StatCard from '../../Components/StatCard/StatCard'

function Dashboard() {
  const [employees] = useState(() => getEmployees() || [])
  const [assets] = useState(() => getAssets() || [])
  const [assignments] = useState(() => getAssignments() || [])
  const [maintenance] = useState(() => getMaintenance() || [])

  const totalEmployees = employees.length
  const totalAssets = assets.length
  const countStatus = (status) =>
    assets.filter((asset) => asset.status?.toLowerCase() === status).length

  const availableAssets = countStatus('available')
  const assignedAssets = countStatus('assigned')
  const maintenanceAssets = countStatus('under maintenance')

  const assetOverview = [
    { title: 'Available', count: availableAssets, color: 'bg-accent' },
    { title: 'Assigned', count: assignedAssets, color: 'bg-brand' },
    { title: 'Under maintenance', count: maintenanceAssets, color: 'bg-amber-500' }
  ]

  const recentActivities = [
    ...assignments.map((item) => ({
      id: `assignment-${item.id}`,
      title: item.status === 'Returned' ? 'Asset returned' : 'Asset assigned',
      description: `${item.employeeName || 'Employee'} - ${item.assetName || 'Asset'}`,
      date: item.returnedDate || item.assignedDate,
      status: item.status,
      type: 'assignment'
    })),
    ...maintenance.map((item) => ({
      id: `maintenance-${item.id}`,
      title: 'Maintenance activity',
      description: item.assetName || item.issue || item.description || 'Maintenance record',
      date: item.date || item.maintenanceDate || item.requestDate || item.reportedDate,
      status: item.status || 'Pending',
      type: 'maintenance'
    }))
  ]
    .filter((item) => item.date)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 6)

  const formatDate = (date) => {
    if (!date) return '-'
    return new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
  }

  const badgeFor = (item) =>
    item.status === 'Returned' || item.status === 'Completed' ? 'badge-green'
      : item.status === 'Assigned' || item.status === 'In Progress' ? 'badge-indigo'
        : item.type === 'maintenance' ? 'badge-amber'
          : 'badge-slate'

  return (
    <div className="w-full">
      <PageHeader title="Dashboard" subtitle="Welcome to the Employee Asset Management System" />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard title="Total employees" value={totalEmployees} icon={<FiUsers />} tone="indigo" />
        <StatCard title="Total assets" value={totalAssets} icon={<FiPackage />} tone="slate" />
        <StatCard title="Available assets" value={availableAssets} icon={<FiCheckCircle />} tone="emerald" />
        <StatCard title="Assigned assets" value={assignedAssets} icon={<FiUserCheck />} tone="indigo" />
        <StatCard title="Under maintenance" value={maintenanceAssets} icon={<FiTool />} tone="amber" />
      </div>

      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card">
          <div className="mb-5 flex items-center gap-3">
            <FiPackage className="text-xl text-brand" />
            <h2 className="text-lg font-semibold text-ink">Asset overview</h2>
          </div>

          {assetOverview.map((item) => (
            <div key={item.title} className="mb-5">
              <div className="mb-2 flex justify-between text-sm">
                <span className="font-medium text-slate-600">{item.title}</span>
                <span className="font-semibold text-ink">{item.count}</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full ${item.color}`}
                  style={{ width: totalAssets ? `${(item.count / totalAssets) * 100}%` : '0%' }}
                />
              </div>
            </div>
          ))}

          <div className="mt-6 flex justify-between border-t border-slate-100 pt-4 text-sm">
            <span className="text-slate-500">Total assets</span>
            <span className="font-semibold text-ink">{totalAssets}</span>
          </div>
        </div>

        <div className="card">
          <div className="mb-5 flex items-center gap-3">
            <FiActivity className="text-xl text-brand" />
            <h2 className="text-lg font-semibold text-ink">Quick summary</h2>
          </div>
          <div className="space-y-3">
            {[
              { label: 'Employees', value: totalEmployees, icon: FiUsers, style: 'bg-indigo-50 text-brand' },
              { label: 'Available assets', value: availableAssets, icon: FiCheckCircle, style: 'bg-emerald-50 text-accent-dark' },
              { label: 'Assigned assets', value: assignedAssets, icon: FiUserCheck, style: 'bg-slate-100 text-slate-700' },
              { label: 'Maintenance', value: maintenanceAssets, icon: FiTool, style: 'bg-amber-50 text-amber-600' },
            ].map(({ label, value, icon: Icon, style }) => (
              <div key={label} className="flex items-center justify-between rounded-lg border border-slate-100 p-3">
                <div className="flex items-center gap-3">
                  <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${style}`}><Icon /></span>
                  <span className="text-sm font-medium text-slate-700">{label}</span>
                </div>
                <span className="font-semibold text-ink">{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="mb-5 flex items-center gap-3">
          <FiClock className="text-xl text-brand" />
          <h2 className="text-lg font-semibold text-ink">Recent activities</h2>
        </div>

        {recentActivities.length === 0 ? (
          <div className="py-10 text-center">
            <FiActivity className="mx-auto mb-3 text-4xl text-slate-300" />
            <p className="text-slate-500">No recent activity yet. Assign an asset to get started.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table min-w-[550px]">
              <thead>
                <tr><th>Activity</th><th>Description</th><th>Status</th><th>Date</th></tr>
              </thead>
              <tbody>
                {recentActivities.map((item) => (
                  <tr key={item.id}>
                    <td className="font-medium text-ink">{item.title}</td>
                    <td>{item.description}</td>
                    <td><span className={`badge ${badgeFor(item)}`}>{item.status}</span></td>
                    <td>{formatDate(item.date)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard