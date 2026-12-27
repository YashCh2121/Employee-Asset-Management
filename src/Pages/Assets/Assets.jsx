import { useState } from 'react'
import { FiSearch } from 'react-icons/fi'
import { getAssets, saveAssets } from '../../Utils/storage'
import PageHeader from '../../Components/PageHeader/PageHeader'

const emptyForm = { name: "", type: "", brand: "", model: "", purchaseDate: "" }

const statusBadge = (status) =>
  status === "Available" ? "badge-green"
    : status === "Assigned" ? "badge-indigo"
      : "badge-amber"

function Assets() {
  const [assets, setAssets] = useState(() => getAssets() || [])
  const [editingAsset, setEditingAsset] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [formData, setFormData] = useState(emptyForm)

  const changeAssets = (event) => {
    const { name, value } = event.target
    setFormData({ ...formData, [name]: value })
  }

  const resetForm = () => {
    setFormData(emptyForm)
    setEditingAsset(null)
  }

  const addAssets = (event) => {
    event.preventDefault()

    let updatedAssets
    if (editingAsset) {
      updatedAssets = assets.map((asset) =>
        asset.id === editingAsset ? { ...asset, ...formData } : asset
      )
    } else {
      const newAsset = { id: `AST${Date.now()}`, ...formData, status: "Available" }
      updatedAssets = [...assets, newAsset]
    }
    setAssets(updatedAssets)
    saveAssets(updatedAssets)
    resetForm()
  }

  const editAsset = (asset) => {
    setEditingAsset(asset.id)
    setFormData({
      name: asset.name,
      type: asset.type,
      brand: asset.brand,
      model: asset.model,
      purchaseDate: asset.purchaseDate
    })
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const deleteAsset = (id) => {
    if (!window.confirm("Are you sure you want to delete this asset?")) return
    const updatedAssets = assets.filter((asset) => asset.id !== id)
    setAssets(updatedAssets)
    saveAssets(updatedAssets)
  }

  const filteredAssets = assets.filter((asset) => {
    const search = searchTerm.toLowerCase()
    return (
      (asset.id || "").toLowerCase().includes(search) ||
      (asset.name || "").toLowerCase().includes(search) ||
      (asset.type || "").toLowerCase().includes(search) ||
      (asset.brand || "").toLowerCase().includes(search) ||
      (asset.model || "").toLowerCase().includes(search)
    )
  })

  return (
    <div className='w-full'>
      <PageHeader title="Assets" subtitle="Manage company assets" />

      <div className='card mb-6'>
        <h2 className='mb-5 text-lg font-semibold text-ink'>{editingAsset ? "Update asset" : "Add asset"}</h2>
        <form onSubmit={addAssets}>
          <div className='mb-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3'>
            <div>
              <label className='label'>Asset name</label>
              <input type="text" name="name" value={formData.name} onChange={changeAssets}
                placeholder='Enter asset name' required className='input' />
            </div>
            <div>
              <label className='label'>Asset type</label>
              <select name="type" value={formData.type} onChange={changeAssets} required className='input'>
                <option value="">Select asset type</option>
                <option value="Laptop">Laptop</option>
                <option value="Desktop">Desktop</option>
                <option value="Monitor">Monitor</option>
                <option value="Keyboard">Keyboard</option>
                <option value="Mouse">Mouse</option>
                <option value="Mobile">Mobile</option>
                <option value="Tablet">Tablet</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className='label'>Brand</label>
              <input type="text" name='brand' value={formData.brand} onChange={changeAssets}
                placeholder='Enter brand' required className='input' />
            </div>
            <div>
              <label className='label'>Model</label>
              <input type="text" name='model' value={formData.model} onChange={changeAssets}
                placeholder='Enter model' required className='input' />
            </div>
            <div>
              <label className='label'>Purchase date</label>
              <input type="text" name='purchaseDate' value={formData.purchaseDate} onChange={changeAssets}
                placeholder='DD/MM/YYYY' required className='input' />
            </div>
          </div>
          <div className='flex flex-col gap-3 sm:flex-row'>
            <button type='submit' className='btn btn-primary'>
              {editingAsset ? "Update asset" : "Add asset"}
            </button>
            {editingAsset && (
              <button type='button' onClick={resetForm} className='btn btn-secondary'>Cancel</button>
            )}
          </div>
        </form>
      </div>

      <div className='card'>
        <div className='mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
          <h2 className='text-lg font-semibold text-ink'>Asset list</h2>
          <div className='relative w-full sm:w-72'>
            <FiSearch className='absolute left-3 top-3.5 text-slate-400' />
            <input type="text" placeholder='Search assets...' value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)} className='input pl-9' />
          </div>
        </div>

        <div className='table-wrap'>
          <table className='data-table min-w-[900px]'>
            <thead>
              <tr>
                <th>Asset ID</th><th>Asset name</th><th>Type</th><th>Brand</th>
                <th>Model</th><th>Purchase date</th><th>Status</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredAssets.length === 0 ? (
                <tr>
                  <td colSpan="8" className='!py-10 text-center text-slate-500'>
                    {assets.length === 0 ? "No assets yet. Add your first asset above." : "No matching assets found."}
                  </td>
                </tr>
              ) : (
                filteredAssets.map((asset) => (
                  <tr key={asset.id}>
                    <td className='font-medium text-ink'>{asset.id}</td>
                    <td>{asset.name}</td>
                    <td>{asset.type}</td>
                    <td>{asset.brand}</td>
                    <td>{asset.model}</td>
                    <td>{asset.purchaseDate}</td>
                    <td><span className={`badge ${statusBadge(asset.status)}`}>{asset.status}</span></td>
                    <td>
                      <div className='flex items-center gap-2'>
                        <button type='button' onClick={() => editAsset(asset)} className='btn btn-edit btn-sm'>Edit</button>
                        <button type='button' onClick={() => deleteAsset(asset.id)} className='btn btn-danger btn-sm'>Delete</button>
                      </div>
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

export default Assets