"use client"

import { useEffect, useState } from "react"
import { Sidebar } from "../components/Sidebar"
import { Navbar } from "../components/Navbar"
import { useAuth } from "../hooks/useAuth"
import { useLanguage } from "../context/LanguageContext"

export function History() {
  const { token, user } = useAuth()
  const { t } = useLanguage()
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("lending") // lending or returned
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 15

  const baseUrl = import.meta.env.VITE_API_URL || "/api"

  useEffect(() => {
    fetchHistory()
  }, [])

  async function fetchHistory() {
    try {
      setLoading(true)
      const res = await fetch(`${baseUrl}/lendings`, { headers: { Authorization: `Bearer ${token}` } })
      if (res.ok) {
        const data = await res.json()
        setRecords(data)
      }
    } catch (error) {
      console.error("Failed to fetch history:", error)
    } finally {
      setLoading(false)
    }
  }

  const lendingRecords = records.filter((r) => !r.returned_at)
  const returnedRecords = records.filter((r) => r.returned_at)
  const displayRecords = activeTab === "lending" ? lendingRecords : returnedRecords

  const totalPages = Math.ceil(displayRecords.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedRecords = displayRecords.slice(startIndex, startIndex + itemsPerPage)

  // Reset to page 1 when switching tabs
  const handleTabChange = (tab) => {
    setActiveTab(tab)
    setCurrentPage(1)
  }

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title={t("history")} />
        <div className="flex-1 overflow-auto p-6">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">{t("history")}</h2>
              <div className="flex gap-2 w-full sm:w-auto">
                <button
                  onClick={() => handleTabChange("lending")}
                  className={`px-4 py-2 rounded-lg font-medium transition ${
                    activeTab === "lending"
                      ? "bg-orange-600 text-white"
                      : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                  }`}
                >
                  {t("activeLendingHistory")} ({lendingRecords.length})
                </button>
                <button
                  onClick={() => handleTabChange("returned")}
                  className={`px-4 py-2 rounded-lg font-medium transition ${
                    activeTab === "returned"
                      ? "bg-green-600 text-white"
                      : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                  }`}
                >
                  {t("returnedHistory")} ({returnedRecords.length})
                </button>
              </div>
            </div>

            {loading ? (
              <p className="text-gray-600 dark:text-gray-400">{t("loading")}</p>
            ) : (
              <>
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
                          {t("lentDate")}
                        </th>
                        {activeTab === "returned" && (
                          <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">
                            {t("returnedDate")}
                          </th>
                        )}
                        <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">
                          {t("status")}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                      {paginatedRecords.length === 0 ? (
                        <tr>
                          <td
                            colSpan={activeTab === "returned" ? "7" : "6"}
                            className="px-4 py-4 text-center text-gray-500 dark:text-gray-400"
                          >
                            {activeTab === "lending" ? "No active lending records" : "No returned items"}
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
                            {activeTab === "returned" && (
                              <td className="px-4 py-2 text-gray-600 dark:text-gray-400">
                                {r.returned_at ? new Date(r.returned_at).toLocaleDateString() : "-"}
                              </td>
                            )}
                            <td className="px-4 py-2">
                              <span
                                className={`px-2 py-1 rounded text-xs font-medium ${
                                  activeTab === "lending"
                                    ? "bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200"
                                    : "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                                }`}
                              >
                                {activeTab === "lending" ? "Active" : "Returned"}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
                {displayRecords.length > 0 && (
                  <div className="mt-4 flex items-center justify-between">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {t("page")} {currentPage} of {totalPages} | {t("total")} {displayRecords.length} {t("records")}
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
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
