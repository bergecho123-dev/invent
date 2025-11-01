"use client"

import { useEffect, useState } from "react"
import { Sidebar } from "../components/Sidebar"
import { Navbar } from "../components/Navbar"
import { useAuth } from "../hooks/useAuth"
import { useLanguage } from "../context/LanguageContext"

export function UserDashboard() {
  const { token, user } = useAuth()
  const { t } = useLanguage()
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)

  const baseUrl = import.meta.env.VITE_API_URL || "/api"

  useEffect(() => {
    fetch(`${baseUrl}/lendings/my`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        setRecords(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  const returnedItems = records.filter((r) => r.returned_at)
  const currentItems = records.filter((r) => !r.returned_at)

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title={t("userDashboard")} />
        <div className="flex-1 overflow-auto p-6 space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
              {t("activeLendingHistory")} ({currentItems.length})
            </h2>
            {loading ? (
              <p className="text-gray-600 dark:text-gray-400">{t("loading")}</p>
            ) : currentItems.length === 0 ? (
              <p className="text-gray-600 dark:text-gray-400">{t("noActiveItems")}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
                    <tr>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">
                        {t("item")}
                      </th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">
                        {t("quantity")}
                      </th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">
                        {t("lentAt")}
                      </th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">
                        {t("daysOut")}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {currentItems.map((r) => {
                      const lentDate = new Date(r.lent_at)
                      const today = new Date()
                      const daysOut = Math.floor((today - lentDate) / (1000 * 60 * 60 * 24))
                      return (
                        <tr key={r.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                          <td className="px-4 py-2 text-gray-900 dark:text-gray-100">{r.item_name}</td>
                          <td className="px-4 py-2 text-gray-900 dark:text-gray-100">{r.quantity}</td>
                          <td className="px-4 py-2 text-gray-600 dark:text-gray-400">
                            {lentDate.toLocaleDateString()}
                          </td>
                          <td className="px-4 py-2">
                            <span
                              className={`px-2 py-1 rounded text-xs font-medium ${
                                daysOut > 30
                                  ? "bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300"
                                  : "bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300"
                              }`}
                            >
                              {daysOut} {t("days") || "days"}
                            </span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
              {t("returnedHistory")} ({returnedItems.length})
            </h2>
            {loading ? (
              <p className="text-gray-600 dark:text-gray-400">{t("loading")}</p>
            ) : returnedItems.length === 0 ? (
              <p className="text-gray-600 dark:text-gray-400">{t("noReturnedItems")}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
                    <tr>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">
                        {t("item")}
                      </th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">
                        {t("quantity")}
                      </th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">
                        {t("lentAt")}
                      </th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">
                        {t("returnedAt")}
                      </th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">
                        {t("duration")}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {returnedItems.map((r) => {
                      const lentDate = new Date(r.lent_at)
                      const returnedDate = new Date(r.returned_at)
                      const durationDays = Math.floor((returnedDate - lentDate) / (1000 * 60 * 60 * 24))
                      return (
                        <tr key={r.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                          <td className="px-4 py-2 text-gray-900 dark:text-gray-100">{r.item_name}</td>
                          <td className="px-4 py-2 text-gray-900 dark:text-gray-100">{r.quantity}</td>
                          <td className="px-4 py-2 text-gray-600 dark:text-gray-400">
                            {lentDate.toLocaleDateString()}
                          </td>
                          <td className="px-4 py-2 text-gray-600 dark:text-gray-400">
                            {returnedDate.toLocaleDateString()}
                          </td>
                          <td className="px-4 py-2 text-gray-600 dark:text-gray-400">
                            {durationDays} {t("days") || "days"}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
