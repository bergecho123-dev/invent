"use client"

import { useState, useEffect } from "react"
import { useAuth } from "../hooks/useAuth"
import { useLanguage } from "../context/LanguageContext"
import { Sidebar } from "../components/Sidebar"
import { Navbar } from "../components/Navbar"

export function Reports() {
  const { token } = useAuth()
  const { t } = useLanguage()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [reportType, setReportType] = useState("inventory")
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 20
  const [lendings, setLendings] = useState([])

  const [filterCategory, setFilterCategory] = useState("all")
  const [filterLocation, setFilterLocation] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    fetchData()
  }, [reportType])

  const fetchData = async () => {
    try {
      setLoading(true)
      const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:3000/api"
      const [invRes, lendRes] = await Promise.all([
        fetch(`${baseUrl}/inventory`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${baseUrl}/lendings`, { headers: { Authorization: `Bearer ${token}` } }),
      ])
      if (invRes.ok) {
        const data = await invRes.json()
        setItems(data)
      }
      if (lendRes.ok) setLendings(await lendRes.json())
    } catch (error) {
      console.error("Failed to fetch data:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleExportCSV = () => {
    const headers = ["Item Name", "Category", "In Storage", "In Use", "Location"]
    const rows = items.map((item) => [
      item.name,
      item.category,
      item.quantityInStorage || 0,
      item.quantityInUse || 0,
      item.location,
    ])

    let csv = headers.join(",") + "\n"
    rows.forEach((row) => {
      csv += row.map((cell) => `"${cell}"`).join(",") + "\n"
    })

    const blob = new Blob([csv], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `inventory-report-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
  }

  const handleExportJSON = () => {
    const data = {
      exportDate: new Date().toISOString(),
      totalItems: items.length,
      items: items,
    }

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `inventory-report-${new Date().toISOString().split("T")[0]}.json`
    a.click()
  }

  const totalValue = items.reduce((sum, item) => {
    const qty = item.quantityInStorage || 0
    return sum + qty
  }, 0)
  const inStorageValue = items.reduce((sum, item) => sum + (item.quantityInStorage || 0), 0)
  const inUseValue = items.reduce((sum, item) => sum + (item.quantityInUse || 0), 0)
  const lowStockCount = items.filter((item) => (item.quantityInStorage || 0) <= 10).length
  const categoryBreakdown = items.reduce((acc, item) => {
    const qty = item.quantityInStorage || 0
    acc[item.category] = (acc[item.category] || 0) + qty
    return acc
  }, {})

  const getUniqueCategories = () => {
    const categories = [...new Set(items.map((item) => item.category))].sort()
    return categories
  }

  const getUniqueLocations = () => {
    const locations = [...new Set(items.map((item) => item.location))].sort()
    return locations
  }

  const getFilteredItems = () => {
    let filtered = reportType === "lowstock" ? items.filter((item) => item.quantityInStorage <= 10) : items

    if (filterCategory !== "all") {
      filtered = filtered.filter((item) => item.category === filterCategory)
    }

    if (filterLocation !== "all") {
      filtered = filtered.filter((item) => item.location === filterLocation)
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (item) =>
          item.name.toLowerCase().includes(query) ||
          item.serialNumber?.toLowerCase().includes(query) ||
          item.category.toLowerCase().includes(query),
      )
    }

    return filtered
  }

  const filteredItems = getFilteredItems()

  const totalPages = Math.ceil(filteredItems.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedItems = filteredItems.slice(startIndex, startIndex + itemsPerPage)

  const handleReportTypeChange = (type) => {
    setReportType(type)
    setCurrentPage(1)
    setFilterCategory("all")
    setFilterLocation("all")
    setSearchQuery("")
  }

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title={t("reports")} />
        <div className="flex-1 overflow-auto p-6">
          {/* Report Type Selection */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 mb-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">{t("reportType")}</h2>
            <div className="flex space-x-4">
              <button
                onClick={() => handleReportTypeChange("inventory")}
                className={`px-4 py-2 rounded-lg transition ${
                  reportType === "inventory"
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
                }`}
              >
                {t("fullInventory")}
              </button>
              <button
                onClick={() => handleReportTypeChange("lowstock")}
                className={`px-4 py-2 rounded-lg transition ${
                  reportType === "lowstock"
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
                }`}
              >
                {t("lowStockItems")}
              </button>
            </div>
          </div>

          {/* Summary Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
              <p className="text-gray-600 dark:text-gray-400 text-sm">{t("totalItems")}</p>
              <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">{items.length}</p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
              <p className="text-gray-600 dark:text-gray-400 text-sm">{t("inStorage")}</p>
              <p className="text-3xl font-bold text-green-600 dark:text-green-400">{inStorageValue}</p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
              <p className="text-gray-600 dark:text-gray-400 text-sm">{t("inUse")}</p>
              <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">{inUseValue}</p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
              <p className="text-gray-600 dark:text-gray-400 text-sm">{t("lowStockItems")}</p>
              <p className="text-3xl font-bold text-red-600 dark:text-red-400">{lowStockCount}</p>
            </div>
          </div>

          {/* Category Breakdown */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 mb-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">{t("categoryBreakdown")}</h2>
            <div className="space-y-3">
              {Object.entries(categoryBreakdown).map(([category, quantity]) => (
                <div key={category} className="flex items-center justify-between">
                  <span className="text-gray-700 dark:text-gray-300">{category}</span>
                  <div className="flex items-center space-x-4">
                    <div className="w-48 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-blue-600 dark:bg-blue-500 h-2 rounded-full"
                        style={{ width: `${totalValue > 0 ? (quantity / totalValue) * 100 : 0}%` }}
                      ></div>
                    </div>
                    <span className="text-gray-900 dark:text-white font-medium w-12 text-right">{quantity}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Items Table */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 mb-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
              {reportType === "lowstock" ? t("lowStockItems") : t("allItems")}
            </h2>

            <div className="mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Search Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {t("search") || "Search"}
                </label>
                <input
                  type="text"
                  placeholder={t("searchByName") || "Search by name, S/N..."}
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value)
                    setCurrentPage(1)
                  }}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>

              {/* Category Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {t("category")}
                </label>
                <select
                  value={filterCategory}
                  onChange={(e) => {
                    setFilterCategory(e.target.value)
                    setCurrentPage(1)
                  }}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="all">{t("allCategories") || "All Categories"}</option>
                  {getUniqueCategories().map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              {/* Location Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {t("location")}
                </label>
                <select
                  value={filterLocation}
                  onChange={(e) => {
                    setFilterLocation(e.target.value)
                    setCurrentPage(1)
                  }}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="all">{t("allLocations") || "All Locations"}</option>
                  {getUniqueLocations().map((location) => (
                    <option key={location} value={location}>
                      {location}
                    </option>
                  ))}
                </select>
              </div>

              {/* Clear Filters Button */}
              <div className="flex items-end">
                <button
                  onClick={() => {
                    setSearchQuery("")
                    setFilterCategory("all")
                    setFilterLocation("all")
                    setCurrentPage(1)
                  }}
                  className="w-full px-3 py-2 bg-gray-300 dark:bg-gray-600 text-gray-900 dark:text-white rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 transition"
                >
                  {t("clearFilters") || "Clear Filters"}
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-700">
                  <tr>
                    <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-300">
                      {t("itemName")}
                    </th>
                    <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-300">
                      {t("category")}
                    </th>
                    <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-300">
                      {t("inStorage")}
                    </th>
                    <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-300">{t("inUse")}</th>
                    <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-300">
                      {t("location")}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {paginatedItems.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="px-4 py-4 text-center text-gray-500 dark:text-gray-400">
                        {t("noItems")}
                      </td>
                    </tr>
                  ) : (
                    paginatedItems.map((item) => (
                      <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                        <td className="px-4 py-2 text-gray-900 dark:text-white">{item.name}</td>
                        <td className="px-4 py-2 text-gray-600 dark:text-gray-400">{item.category}</td>
                        <td className="px-4 py-2">
                          <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded text-xs font-medium">
                            {item.quantityInStorage || 0}
                          </span>
                        </td>
                        <td className="px-4 py-2">
                          <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 rounded text-xs font-medium">
                            {item.quantityInUse || 0}
                          </span>
                        </td>
                        <td className="px-4 py-2 text-gray-600 dark:text-gray-400">{item.location}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            {filteredItems.length > 0 && (
              <div className="mt-4 flex items-center justify-between">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {t("page")} {currentPage} of {totalPages} | {t("total")} {filteredItems.length} {t("items")}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded disabled:opacity-50"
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
                    className="px-3 py-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded disabled:opacity-50"
                  >
                    {t("next")}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Export Options */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">{t("exportReport")}</h2>
            <div className="flex space-x-4">
              <button
                onClick={handleExportCSV}
                className="bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 text-white px-6 py-2 rounded-lg transition"
              >
                {t("exportAsCSV")}
              </button>
              <button
                onClick={handleExportJSON}
                className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white px-6 py-2 rounded-lg transition"
              >
                {t("exportAsJSON")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
