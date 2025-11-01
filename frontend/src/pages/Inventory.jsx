"use client"

import { useEffect, useState } from "react"
import { Sidebar } from "../components/Sidebar"
import { Navbar } from "../components/Navbar"
import { useAuth } from "../hooks/useAuth"
import { useLanguage } from "../context/LanguageContext"
import { Modal } from "../components/Modal"

export function Inventory() {
  const { token, user } = useAuth()
  const { t } = useLanguage()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [selectedItem, setSelectedItem] = useState(null)
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewImage, setPreviewImage] = useState(null)
  const [filterCategory, setFilterCategory] = useState("")
  const [searchQuery, setSearchQuery] = useState("")
  const [categories, setCategories] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 15
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    description: "",
    amount: 0,
    location: "",
    source: "",
    serialNumber: "",
  })

  useEffect(() => {
    fetchItems()
  }, [filterCategory, searchQuery])

  async function fetchItems() {
    try {
      setLoading(true)
      const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:3000/api"
      const params = new URLSearchParams()
      if (filterCategory) params.append("category", filterCategory)
      if (searchQuery) params.append("search", searchQuery)

      console.log("[v0] Fetching from:", `${baseUrl}/inventory?${params}`)
      const res = await fetch(`${baseUrl}/inventory?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        const data = await res.json()
        console.log("[v0] API Response - Total items:", data.length)
        console.log("[v0] First item:", data[0])
        if (data.length > 0) {
          console.log("[v0] Sample quantities - Storage:", data[0].quantityInStorage, "Use:", data[0].quantityInUse)
        }
        const mappedData = data.map((item) => ({
          ...item,
          image_path: item.image_path ? `${baseUrl}/uploads/${item.image_path}` : null,
        }))
        setItems(mappedData)
        setCurrentPage(1)
        // Extract unique categories
        const uniqueCategories = [...new Set(mappedData.map((item) => item.category))].filter(Boolean)
        setCategories(uniqueCategories)
      } else {
        console.error("[v0] API Error - Status:", res.status)
      }
    } catch (e) {
      console.error("[v0] Fetch error:", e)
    } finally {
      setLoading(false)
    }
  }

  const openAdd = () => {
    setEditingItem(null)
    setSelectedFile(null)
    setPreviewImage(null)
    setFormData({
      name: "",
      category: "",
      description: "",
      amount: 0,
      location: "",
      source: "",
      serialNumber: "",
    })
    setShowModal(true)
  }

  const openEdit = (item) => {
    setEditingItem(item)
    setSelectedFile(null)
    setPreviewImage(item.image_path)
    setFormData({
      name: item.name,
      category: item.category,
      description: item.description || "",
      amount: item.quantityInStorage || 0,
      location: item.location,
      source: item.source || "",
      serialNumber: item.serial_number || "",
    })
    setShowModal(true)
  }

  const openDetail = (item) => {
    setSelectedItem(item)
    setShowDetailModal(true)
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      const reader = new FileReader()
      reader.onload = (event) => {
        setPreviewImage(event.target?.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const submitItem = async () => {
    try {
      const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:3000/api"
      const fd = new FormData()
      fd.append("name", formData.name)
      fd.append("category", formData.category)
      fd.append("description", formData.description)
      fd.append("quantityInStorage", String(formData.amount))
      fd.append("quantityInUse", "0")
      fd.append("unit", formData.amount.toString())
      fd.append("location", formData.location)
      fd.append("source", formData.source)
      fd.append("serialNumber", formData.serialNumber)
      if (selectedFile) fd.append("file", selectedFile)

      const method = editingItem ? "PUT" : "POST"
      const url = editingItem ? `${baseUrl}/inventory/${editingItem.id}` : `${baseUrl}/inventory`
      const res = await fetch(url, {
        method,
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      })
      if (res.ok) {
        await fetchItems()
        setShowModal(false)
      }
    } catch (e) {
      console.error("save item failed", e)
    }
  }

  const deleteItem = async (id) => {
    if (!confirm("Are you sure you want to delete this item?")) return
    try {
      const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:3000/api"
      const res = await fetch(`${baseUrl}/inventory/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        await fetchItems()
      }
    } catch (e) {
      console.error("delete failed", e)
    }
  }

  const filteredItems = items
  const totalPages = Math.ceil(filteredItems.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedItems = filteredItems.slice(startIndex, startIndex + itemsPerPage)

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title={user?.role === "store_manager" ? t("storeManagerDashboard") : t("inventory")} />
        <div className="flex-1 overflow-auto p-4 sm:p-6">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-4 sm:p-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">{t("allInventoryItems")}</h2>
              {user?.role === "store_manager" && (
                <button
                  onClick={openAdd}
                  className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition"
                >
                  + {t("addItem")}
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {t("category")}
                </label>
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{t("search")}</label>
                <input
                  type="text"
                  placeholder={t("searchByNameOrSerialNumber")}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">
                      {t("itemName")}
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">
                      {t("category")}
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">
                      {t("amount")}
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">
                      {t("location")}
                    </th>
                    {user?.role === "store_manager" && (
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">
                        {t("actions")}
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={user?.role === "store_manager" ? "5" : "4"}
                        className="px-6 py-4 text-center text-gray-500 dark:text-gray-400"
                      >
                        {t("loading")}
                      </td>
                    </tr>
                  ) : paginatedItems.length === 0 ? (
                    <tr>
                      <td
                        colSpan={user?.role === "store_manager" ? "5" : "4"}
                        className="px-6 py-4 text-center text-gray-500 dark:text-gray-400"
                      >
                        {t("noItemsFound")}
                      </td>
                    </tr>
                  ) : (
                    paginatedItems.map((item) => (
                      <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                        <td className="px-6 py-4 text-sm text-gray-900 dark:text-white font-medium">{item.name}</td>
                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">{item.category}</td>
                        <td className="px-6 py-4 text-sm">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium ${
                              (item.quantityInStorage || 0) <= 10
                                ? "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200"
                                : "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                            }`}
                          >
                            {item.quantityInStorage || 0}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">{item.location}</td>
                        {user?.role === "store_manager" && (
                          <td className="px-6 py-4 text-sm space-x-2">
                            <button
                              onClick={() => openDetail(item)}
                              className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white font-medium"
                            >
                              View
                            </button>
                            <button
                              onClick={() => openEdit(item)}
                              className="text-blue-600 dark:text-blue-400 hover:text-blue-900 dark:hover:text-blue-300 font-medium"
                            >
                              {t("edit")}
                            </button>
                            <button
                              onClick={() => deleteItem(item.id)}
                              className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300 font-medium"
                            >
                              {t("delete")}
                            </button>
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>

              {totalPages > 1 && (
                <div className="bg-gray-50 dark:bg-gray-800 px-6 py-4 flex items-center justify-between border-t border-gray-200 dark:border-gray-700">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {t("page")} {currentPage} {t("of")} {totalPages} | {t("total")} {filteredItems.length} {t("items")}
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                      className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-300 dark:hover:bg-gray-600 disabled:opacity-50"
                    >
                      {t("previous")}
                    </button>
                    {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                      const pageNum = Math.max(1, currentPage - 2) + i
                      return pageNum <= totalPages ? (
                        <button
                          key={pageNum}
                          onClick={() => setCurrentPage(pageNum)}
                          className={`px-3 py-1 rounded ${
                            currentPage === pageNum
                              ? "bg-blue-600 text-white"
                              : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
                          }`}
                        >
                          {pageNum}
                        </button>
                      ) : null
                    })}
                    <button
                      onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                      disabled={currentPage === totalPages}
                      className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-300 dark:hover:bg-gray-600 disabled:opacity-50"
                    >
                      {t("next")}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={showModal}
        title={editingItem ? t("editItem") : t("addItem")}
        onClose={() => setShowModal(false)}
        onSubmit={submitItem}
        submitLabel={editingItem ? t("update") : t("create")}
      >
        <div className="space-y-4 bg-white text-black rounded-xl p-4">
          <div>
            <label className="block text-sm font-medium text-black mb-1">{t("itemName")}</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 bg-white text-black rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder={t("itemName")}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-black mb-1">{t("category")}</label>
            <input
              type="text"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 bg-white text-black rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder={t("category")}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-black mb-1">{t("description")}</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 bg-white text-black rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder={t("description")}
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-black mb-1">{t("amount")}</label>
            <input
              type="number"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: Number.parseInt(e.target.value) || 0 })}
              className="w-full px-3 py-2 border border-gray-300 bg-white text-black rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder={t("amount")}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-black mb-1">{t("location")}</label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 bg-white text-black rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder={t("location")}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-black mb-1">{t("source")}</label>
            <input
              type="text"
              value={formData.source}
              onChange={(e) => setFormData({ ...formData, source: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 bg-white text-black rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder={t("source")}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-black mb-1">
              {t("serialNumber")} ({t("optional")})
            </label>
            <input
              type="text"
              value={formData.serialNumber}
              onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 bg-white text-black rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder={t("serialNumber")}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-black mb-2">{t("image")}</label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
              {previewImage ? (
                <div className="space-y-2">
                  <img src={previewImage || "/placeholder.svg"} alt="Preview" className="max-h-40 mx-auto rounded" />
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFile(null)
                      setPreviewImage(null)
                    }}
                    className="text-sm text-red-600 hover:text-red-700"
                  >
                    {t("delete")}
                  </button>
                </div>
              ) : (
                <div>
                  <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" id="file-input" />
                  <label htmlFor="file-input" className="cursor-pointer">
                    <p className="text-gray-600">{t("clickToUpload")}</p>
                  </label>
                </div>
              )}
            </div>
          </div>
        </div>
      </Modal>

      {/* Detail Modal */}
      {selectedItem && (
        <Modal
          isOpen={showDetailModal}
          title="Item Details"
          onClose={() => setShowDetailModal(false)}
          submitLabel="Close"
          onSubmit={() => setShowDetailModal(false)}
        >
          <div className="space-y-4 bg-white dark:bg-gray-800 text-black dark:text-white rounded-xl p-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Name</p>
                <p className="text-gray-900 dark:text-white">{selectedItem.name}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Category</p>
                <p className="text-gray-900 dark:text-white">{selectedItem.category}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Amount</p>
                <p className="text-gray-900 dark:text-white">{selectedItem.quantityInStorage}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Serial Number</p>
                <p className="text-gray-900 dark:text-white">{selectedItem.serial_number || "N/A"}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Source</p>
                <p className="text-gray-900 dark:text-white">{selectedItem.source || "N/A"}</p>
              </div>
            </div>
            {selectedItem.image_path && (
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Receipt Image</p>
                <img src={selectedItem.image_path || "/placeholder.svg"} alt="Receipt" className="max-h-64 rounded" />
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  )
}
