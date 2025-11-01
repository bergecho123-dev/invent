"use client"

import { useEffect, useState } from "react"
import { Sidebar } from "../components/Sidebar"
import { Navbar } from "../components/Navbar"
import { useAuth } from "../hooks/useAuth"
import { useLanguage } from "../context/LanguageContext"

export function Returns() {
  const { token } = useAuth()
  const { t } = useLanguage()
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterEmployee, setFilterEmployee] = useState("")
  const [employees, setEmployees] = useState([])
  const [selectedRecord, setSelectedRecord] = useState(null)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [returnNotes, setReturnNotes] = useState("")

  const baseUrl = import.meta.env.VITE_API_URL || "/api"

  useEffect(() => {
    fetchRecords()
  }, [])

  async function fetchRecords() {
    try {
      setLoading(true)
      const res = await fetch(`${baseUrl}/lendings`, { headers: { Authorization: `Bearer ${token}` } })
      if (res.ok) {
        const data = await res.json()
        setRecords(data)
        // Extract unique employees
        const uniqueEmployees = [...new Set(data.map((r) => r.borrower_name))].filter(Boolean)
        setEmployees(uniqueEmployees)
      }
    } catch (error) {
      console.error("Failed to fetch records:", error)
    } finally {
      setLoading(false)
    }
  }

  const getFilteredRecords = () => {
    let filtered = records

    // Filter by search query (item name or serial number)
    if (searchQuery) {
      filtered = filtered.filter(
        (r) =>
          r.item_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (r.serial_number && r.serial_number.toLowerCase().includes(searchQuery.toLowerCase())),
      )
    }

    // Filter by employee
    if (filterEmployee) {
      filtered = filtered.filter((r) => r.borrower_name === filterEmployee)
    }

    return filtered
  }

  const activeLoans = records.filter((r) => !r.returned_at)
  const returnedLoans = records.filter((r) => r.returned_at)
  const filteredRecords = getFilteredRecords()
  const filteredActive = filteredRecords.filter((r) => !r.returned_at)
  const filteredReturned = filteredRecords.filter((r) => r.returned_at)

  const handleReturnItem = async (recordId) => {
    if (!confirm("Mark this item as returned?")) return

    try {
      const res = await fetch(`${baseUrl}/lendings/return/${recordId}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        await fetchRecords()
        alert("Item marked as returned successfully!")
      }
    } catch (error) {
      console.error("Failed to mark as returned:", error)
      alert("Failed to mark item as returned")
    }
  }

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title="Returns Management" />
        <div className="flex-1 overflow-auto p-6 space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
              <p className="text-gray-600 dark:text-gray-400 text-sm">Total Transactions</p>
              <p className="text-3xl font-bold text-blue-600">{records.length}</p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
              <p className="text-gray-600 dark:text-gray-400 text-sm">Active Loans</p>
              <p className="text-3xl font-bold text-orange-600">{activeLoans.length}</p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
              <p className="text-gray-600 dark:text-gray-400 text-sm">Returned Items</p>
              <p className="text-3xl font-bold text-green-600">{returnedLoans.length}</p>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
              <p className="text-gray-600 dark:text-gray-400 text-sm">Return Rate</p>
              <p className="text-3xl font-bold text-purple-600">
                {records.length > 0 ? Math.round((returnedLoans.length / records.length) * 100) : 0}%
              </p>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Filters</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Search Item</label>
                <input
                  type="text"
                  placeholder="Search by item name or serial number..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Filter by Employee
                </label>
                <select
                  value={filterEmployee}
                  onChange={(e) => setFilterEmployee(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">All Employees</option>
                  {employees.map((emp) => (
                    <option key={emp} value={emp}>
                      {emp}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Active Loans Section */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
              Active Loans ({filteredActive.length})
            </h2>
            {loading ? (
              <p className="text-gray-600 dark:text-gray-400">{t("loading")}</p>
            ) : filteredActive.length === 0 ? (
              <p className="text-gray-600 dark:text-gray-400">No active loans found</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
                    <tr>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">Item</th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">
                        Serial Number
                      </th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">Borrower</th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">Qty</th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">Lent Date</th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">Days Out</th>
                      <th className="px-4 py-2"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {filteredActive.map((r) => {
                      const daysOut = Math.floor((new Date() - new Date(r.lent_at)) / (1000 * 60 * 60 * 24))
                      const isOverdue = daysOut > 30
                      return (
                        <tr
                          key={r.id}
                          className={`hover:bg-gray-50 dark:hover:bg-gray-700 ${isOverdue ? "bg-red-50 dark:bg-red-900/10" : ""}`}
                        >
                          <td className="px-4 py-2 text-gray-900 dark:text-gray-100 font-medium">{r.item_name}</td>
                          <td className="px-4 py-2 text-gray-600 dark:text-gray-400">{r.serial_number || "-"}</td>
                          <td className="px-4 py-2 text-gray-900 dark:text-gray-100">{r.borrower_name}</td>
                          <td className="px-4 py-2 text-gray-900 dark:text-gray-100">{r.quantity}</td>
                          <td className="px-4 py-2 text-gray-600 dark:text-gray-400">
                            {new Date(r.lent_at).toLocaleDateString()}
                          </td>
                          <td className="px-4 py-2">
                            <span
                              className={`px-2 py-1 rounded text-xs font-medium ${
                                isOverdue
                                  ? "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200"
                                  : "bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200"
                              }`}
                            >
                              {daysOut} days
                            </span>
                          </td>
                          <td className="px-4 py-2 text-right space-x-2">
                            <button
                              onClick={() => {
                                setSelectedRecord(r)
                                setShowDetailModal(true)
                              }}
                              className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                            >
                              View
                            </button>
                            <button
                              onClick={() => handleReturnItem(r.id)}
                              className="text-sm bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded transition"
                            >
                              Return
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Returned Items Section */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
              Returned Items ({filteredReturned.length})
            </h2>
            {loading ? (
              <p className="text-gray-600 dark:text-gray-400">{t("loading")}</p>
            ) : filteredReturned.length === 0 ? (
              <p className="text-gray-600 dark:text-gray-400">No returned items found</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
                    <tr>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">Item</th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">
                        Serial Number
                      </th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">Borrower</th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">Qty</th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">Lent Date</th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">
                        Returned Date
                      </th>
                      <th className="px-4 py-2"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {filteredReturned.map((r) => (
                      <tr key={r.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                        <td className="px-4 py-2 text-gray-900 dark:text-gray-100 font-medium">{r.item_name}</td>
                        <td className="px-4 py-2 text-gray-600 dark:text-gray-400">{r.serial_number || "-"}</td>
                        <td className="px-4 py-2 text-gray-900 dark:text-gray-100">{r.borrower_name}</td>
                        <td className="px-4 py-2 text-gray-900 dark:text-gray-100">{r.quantity}</td>
                        <td className="px-4 py-2 text-gray-600 dark:text-gray-400">
                          {new Date(r.lent_at).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-2 text-gray-600 dark:text-gray-400">
                          {new Date(r.returned_at).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-2 text-right">
                          <button
                            onClick={() => {
                              setSelectedRecord(r)
                              setShowDetailModal(true)
                            }}
                            className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedRecord && showDetailModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg w-full max-w-md max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Transaction Details</h2>
              <button onClick={() => setShowDetailModal(false)} className="text-gray-500 hover:text-gray-700 text-xl">
                ×
              </button>
            </div>
            <div className="p-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Item</p>
                  <p className="text-gray-900 dark:text-white font-medium">{selectedRecord.item_name}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Serial Number</p>
                  <p className="text-gray-900 dark:text-white">{selectedRecord.serial_number || "N/A"}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Borrower</p>
                  <p className="text-gray-900 dark:text-white font-medium">{selectedRecord.borrower_name}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Quantity</p>
                  <p className="text-gray-900 dark:text-white">{selectedRecord.quantity}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Lent Date</p>
                  <p className="text-gray-900 dark:text-white">{new Date(selectedRecord.lent_at).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Returned Date</p>
                  <p className="text-gray-900 dark:text-white">
                    {selectedRecord.returned_at
                      ? new Date(selectedRecord.returned_at).toLocaleString()
                      : "Not yet returned"}
                  </p>
                </div>
              </div>
              {selectedRecord.notes && (
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Notes</p>
                  <p className="text-gray-900 dark:text-white">{selectedRecord.notes}</p>
                </div>
              )}
              {!selectedRecord.returned_at && (
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Return Notes</p>
                  <textarea
                    value={returnNotes}
                    onChange={(e) => setReturnNotes(e.target.value)}
                    placeholder="Add notes about the return..."
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500"
                    rows={2}
                  />
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2 p-4 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={() => setShowDetailModal(false)}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                Close
              </button>
              {!selectedRecord.returned_at && (
                <button
                  onClick={() => {
                    handleReturnItem(selectedRecord.id)
                    setShowDetailModal(false)
                  }}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg"
                >
                  Mark as Returned
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
