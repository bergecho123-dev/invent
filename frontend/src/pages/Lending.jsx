"use client"

import { useEffect, useState, useRef } from "react"
import { Sidebar } from "../components/Sidebar"
import { Navbar } from "../components/Navbar"
import { useAuth } from "../hooks/useAuth"
import { useLanguage } from "../context/LanguageContext"

export function Lending() {
  const { token } = useAuth()
  const { t } = useLanguage()
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [employeeSearch, setEmployeeSearch] = useState("")
  const [itemSearch, setItemSearch] = useState("")
  const [filteredEmployees, setFilteredEmployees] = useState([])
  const [filteredItems, setFilteredItems] = useState([])
  const [form, setForm] = useState({ itemId: "", borrowerId: "", quantity: 1 })
  const [showEmployeeDropdown, setShowEmployeeDropdown] = useState(false)
  const [showItemDropdown, setShowItemDropdown] = useState(false)
  const [selectedRecord, setSelectedRecord] = useState(null)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [searchFilter, setSearchFilter] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 15
  const [employeeSearchLoading, setEmployeeSearchLoading] = useState(false)
  const [itemSearchLoading, setItemSearchLoading] = useState(false)
  const [searchError, setSearchError] = useState("")

  const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:3000/api"
  const employeeSearchTimeout = useRef(null)
  const itemSearchTimeout = useRef(null)

  useEffect(() => {
    Promise.all([fetchRecords()]).finally(() => setLoading(false))
  }, [])

  async function fetchRecords() {
    try {
      const res = await fetch(`${baseUrl}/lendings`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) setRecords(await res.json())
    } catch (error) {
      console.error("[v0] Error fetching records:", error)
    }
  }

  async function searchEmployees(query) {
    setSearchError("")
    if (!query || query.trim().length < 1) {
      setFilteredEmployees([])
      return
    }

    setEmployeeSearchLoading(true)
    try {
      const res = await fetch(`${baseUrl}/lendings/search-employees?query=${encodeURIComponent(query)}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        const data = await res.json()
        setFilteredEmployees(data || [])
      } else {
        setSearchError("Failed to search employees")
        setFilteredEmployees([])
      }
    } catch (error) {
      console.error("[v0] Employee search error:", error)
      setSearchError("Error searching employees")
      setFilteredEmployees([])
    } finally {
      setEmployeeSearchLoading(false)
    }
  }

  async function searchItems(query) {
    setSearchError("")
    if (!query || query.trim().length < 1) {
      setFilteredItems([])
      return
    }

    setItemSearchLoading(true)
    try {
      const res = await fetch(`${baseUrl}/lendings/search-items?query=${encodeURIComponent(query)}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        const data = await res.json()
        setFilteredItems(data || [])
      } else {
        setSearchError("Failed to search items")
        setFilteredItems([])
      }
    } catch (error) {
      console.error("[v0] Item search error:", error)
      setSearchError("Error searching items")
      setFilteredItems([])
    } finally {
      setItemSearchLoading(false)
    }
  }

  const handleEmployeeSearch = (value) => {
    setEmployeeSearch(value)
    setShowEmployeeDropdown(true)

    if (employeeSearchTimeout.current) {
      clearTimeout(employeeSearchTimeout.current)
    }

    employeeSearchTimeout.current = setTimeout(() => {
      searchEmployees(value)
    }, 300)
  }

  const handleItemSearch = (value) => {
    setItemSearch(value)
    setShowItemDropdown(true)

    if (itemSearchTimeout.current) {
      clearTimeout(itemSearchTimeout.current)
    }

    itemSearchTimeout.current = setTimeout(() => {
      searchItems(value)
    }, 300)
  }

  const selectEmployee = (employee) => {
    setForm({ ...form, borrowerId: employee.id })
    setEmployeeSearch(employee.name)
    setShowEmployeeDropdown(false)
    setFilteredEmployees([])
  }

  const selectItem = (item) => {
    setForm({ ...form, itemId: item.id })
    setItemSearch(`${item.name} (SN: ${item.serial_number || "N/A"})`)
    setShowItemDropdown(false)
    setFilteredItems([])
  }

  async function lend() {
    if (!form.itemId || !form.borrowerId) {
      alert("Please select both employee and item")
      return
    }
    const res = await fetch(`${baseUrl}/lendings/lend`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        itemId: form.itemId,
        borrowerId: form.borrowerId,
        quantity: form.quantity,
      }),
    })
    if (res.ok) {
      await fetchRecords()
      setForm({ itemId: "", borrowerId: "", quantity: 1 })
      setEmployeeSearch("")
      setItemSearch("")
      alert("Item lent successfully!")
    }
  }

  async function markReturned(id) {
    if (!confirm("Mark this item as returned?")) return
    const res = await fetch(`${baseUrl}/lendings/return/${id}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    })
    if (res.ok) {
      await fetchRecords()
      alert("Item marked as returned and moved to history!")
    }
  }

  const activeLoans = records.filter((r) => !r.returned_at)
  const filteredRecords = searchFilter
    ? activeLoans.filter(
        (r) =>
          r.borrower_name.toLowerCase().includes(searchFilter.toLowerCase()) ||
          r.item_name.toLowerCase().includes(searchFilter.toLowerCase()) ||
          (r.serial_number && r.serial_number.toLowerCase().includes(searchFilter.toLowerCase())) ||
          (r.borrower_id && r.borrower_id.toString().includes(searchFilter)),
      )
    : activeLoans

  const totalPages = Math.ceil(filteredRecords.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedRecords = filteredRecords.slice(startIndex, startIndex + itemsPerPage)

  // Reset to page 1 when filter changes
  const handleFilterChange = (value) => {
    setSearchFilter(value)
    setCurrentPage(1)
  }

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title={t("lending")} />
        <div className="flex-1 overflow-auto p-6 space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
              <p className="text-gray-600 dark:text-gray-400 text-sm">{t("activeLoans")}</p>
              <p className="text-3xl font-bold text-orange-600 dark:text-orange-400">{activeLoans.length}</p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
              <p className="text-gray-600 dark:text-gray-400 text-sm">{t("returnedItems")}</p>
              <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                {records.filter((r) => r.returned_at).length}
              </p>
            </div>
          </div>

          {/* Lending Form */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">{t("lendItem")}</h2>
            {searchError && (
              <div className="mb-4 p-3 bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 rounded-lg text-sm">
                {searchError}
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Employee Search */}
              <div className="relative">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {t("employee")}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder={t("searchEmployee")}
                    value={employeeSearch}
                    onChange={(e) => handleEmployeeSearch(e.target.value)}
                    onFocus={() => setShowEmployeeDropdown(true)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  {employeeSearchLoading && (
                    <div className="absolute right-3 top-2 text-gray-400">
                      <span className="text-xs">Searching...</span>
                    </div>
                  )}
                </div>
                {showEmployeeDropdown && filteredEmployees.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto">
                    {filteredEmployees.map((emp) => (
                      <button
                        key={emp.id}
                        onClick={() => selectEmployee(emp)}
                        className="w-full text-left px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-900 dark:text-white text-sm transition"
                      >
                        <div className="font-medium">{emp.name}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">{emp.email}</div>
                      </button>
                    ))}
                  </div>
                )}
                {showEmployeeDropdown && employeeSearch && filteredEmployees.length === 0 && !employeeSearchLoading && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg z-10 p-3">
                    <p className="text-gray-500 dark:text-gray-400 text-sm">No employees found</p>
                  </div>
                )}
              </div>

              {/* Item Search */}
              <div className="relative">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t("item")}</label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder={t("searchItem")}
                    value={itemSearch}
                    onChange={(e) => handleItemSearch(e.target.value)}
                    onFocus={() => setShowItemDropdown(true)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  {itemSearchLoading && (
                    <div className="absolute right-3 top-2 text-gray-400">
                      <span className="text-xs">Searching...</span>
                    </div>
                  )}
                </div>
                {showItemDropdown && filteredItems.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg z-10 max-h-48 overflow-y-auto">
                    {filteredItems.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => selectItem(item)}
                        className="w-full text-left px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-900 dark:text-white text-sm transition"
                      >
                        <div className="font-medium">{item.name}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          SN: {item.serial_number || "N/A"} | Storage: {item.quantity_in_storage}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
                {showItemDropdown && itemSearch && filteredItems.length === 0 && !itemSearchLoading && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg z-10 p-3">
                    <p className="text-gray-500 dark:text-gray-400 text-sm">No items found</p>
                  </div>
                )}
              </div>

              {/* Quantity */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {t("quantity")}
                </label>
                <input
                  type="number"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500"
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: Number.parseInt(e.target.value) || 1 })}
                  min={1}
                />
              </div>

              {/* Lend Button */}
              <div className="flex items-end">
                <button
                  onClick={lend}
                  className="w-full bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition font-medium"
                >
                  {t("lend")}
                </button>
              </div>
            </div>
          </div>

          {/* Lending Records */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">{t("lendingRecords")}</h2>
              <div className="w-full sm:w-auto">
                <input
                  type="text"
                  placeholder={t("filterByUserNameId")}
                  value={searchFilter}
                  onChange={(e) => handleFilterChange(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {loading ? (
              <p className="text-gray-600 dark:text-gray-400">{t("loading")}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
                    <tr>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">
                        {t("borrower")}
                      </th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">
                        {t("item")}
                      </th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">
                        {t("serialNumber")}
                      </th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">
                        {t("quantity")}
                      </th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">
                        {t("lentAt")}
                      </th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">
                        {t("status")}
                      </th>
                      <th className="px-4 py-2"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {paginatedRecords.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="px-4 py-4 text-center text-gray-500 dark:text-gray-400">
                          {t("noActiveLendingRecords")}
                        </td>
                      </tr>
                    ) : (
                      paginatedRecords.map((r) => (
                        <tr key={r.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                          <td className="px-4 py-2 text-gray-900 dark:text-gray-100">{r.borrower_name}</td>
                          <td className="px-4 py-2 text-gray-900 dark:text-gray-100 font-medium">{r.item_name}</td>
                          <td className="px-4 py-2 text-gray-900 dark:text-gray-100">{r.serial_number || "N/A"}</td>
                          <td className="px-4 py-2 text-gray-900 dark:text-gray-100">{r.quantity}</td>
                          <td className="px-4 py-2 text-gray-600 dark:text-gray-400">
                            {new Date(r.lent_at).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-2">
                            <span className="px-2 py-1 bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200 rounded text-xs font-medium">
                              {t("active")}
                            </span>
                          </td>
                          <td className="px-4 py-2 text-right">
                            <button
                              onClick={() => markReturned(r.id)}
                              className="text-sm bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded transition"
                            >
                              {t("markReturned")}
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
            {filteredRecords.length > 0 && (
              <div className="mt-4 flex items-center justify-between">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {t("page")} {currentPage} of {totalPages} | {t("total")} {filteredRecords.length} {t("records")}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded disabled:opacity-50"
                  >
                    {t("previous")}
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`px-3 py-1 rounded ${
                        currentPage === page
                          ? "bg-blue-600 text-white"
                          : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
                      }`}
                    >
                      {page}
                    </button>
                  ))}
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
        </div>
      </div>
    </div>
  )
}
