"use client"

import { useEffect, useState } from "react"
import { useAuth } from "../hooks/useAuth"
import { useLanguage } from "../context/LanguageContext"
import { Sidebar } from "../components/Sidebar"
import { Navbar } from "../components/Navbar"
import { InventoryChart } from "../components/Charts/InventoryChart"
import { StockLevelChart } from "../components/Charts/StockLevelChart"
import { ActivityChart } from "../components/Charts/ActivityChart"

export function Analytics() {
  const { token } = useAuth()
  const { t } = useLanguage()
  const [items, setItems] = useState([])
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [categories, setCategories] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 15

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const baseUrl = import.meta.env.VITE_API_URL || "/api"
      const [itemsRes, activitiesRes] = await Promise.all([
        fetch(`${baseUrl}/inventory`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${baseUrl}/activity-logs`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ])

      if (itemsRes.ok) {
        const itemsData = await itemsRes.json()
        setItems(itemsData)
        // Extract unique categories
        const uniqueCategories = [...new Set(itemsData.map((item) => item.category))].filter(Boolean)
        setCategories(uniqueCategories)
        if (uniqueCategories.length > 0) {
          setSelectedCategory(uniqueCategories[0])
        }
      }

      if (activitiesRes.ok) {
        const activitiesData = await activitiesRes.json()
        setActivities(activitiesData)
      }
    } catch (error) {
      console.error("Failed to fetch data:", error)
    } finally {
      setLoading(false)
    }
  }

  const getCategoryAnalytics = (category) => {
    const categoryItems = items.filter((item) => item.category === category)
    const totalItems = categoryItems.length
    const totalInStorage = categoryItems.reduce((sum, item) => sum + (item.quantityInStorage || 0), 0)
    const totalInUse = categoryItems.reduce((sum, item) => sum + (item.quantityInUse || 0), 0)
    const totalQuantity = totalInStorage + totalInUse
    const lowStockCount = categoryItems.filter((item) => (item.quantityInStorage || 0) <= 10).length

    return {
      totalItems,
      totalInStorage,
      totalInUse,
      totalQuantity,
      lowStockCount,
      items: categoryItems,
    }
  }

  const totalValue = items.reduce((sum, item) => sum + ((item.quantityInStorage || 0) + (item.quantityInUse || 0)), 0)
  const totalInStorage = items.reduce((sum, item) => sum + (item.quantityInStorage || 0), 0)
  const totalInUse = items.reduce((sum, item) => sum + (item.quantityInUse || 0), 0)
  const lowStockCount = items.filter((item) => (item.quantityInStorage || 0) <= 10).length

  const selectedCategoryAnalytics = selectedCategory ? getCategoryAnalytics(selectedCategory) : null

  const categoryItems = selectedCategoryAnalytics?.items || []
  const totalPages = Math.ceil(categoryItems.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedCategoryItems = categoryItems.slice(startIndex, startIndex + itemsPerPage)

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title="Analytics & Insights" />
        <div className="flex-1 overflow-auto p-6">
          {/* Overall Metrics */}
          <div className="mb-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">{t("overallInventorySummary")}</h2>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
                <p className="text-gray-600 dark:text-gray-400 text-sm">{t("totalItems")}</p>
                <p className="text-3xl font-bold text-blue-600">{items.length}</p>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
                <p className="text-gray-600 dark:text-gray-400 text-sm">{t("totalQuantity")}</p>
                <p className="text-3xl font-bold text-green-600">{totalValue}</p>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
                <p className="text-gray-600 dark:text-gray-400 text-sm">{t("inStorage")}</p>
                <p className="text-3xl font-bold text-blue-500">{totalInStorage}</p>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
                <p className="text-gray-600 dark:text-gray-400 text-sm">{t("inUse")}</p>
                <p className="text-3xl font-bold text-purple-600">{totalInUse}</p>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
                <p className="text-gray-600 dark:text-gray-400 text-sm">{t("lowStockItems")}</p>
                <p className="text-3xl font-bold text-red-600">{lowStockCount}</p>
              </div>
            </div>
          </div>

          {/* Category Analysis */}
          <div className="mb-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">{t("analysisByItemType")}</h2>
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6">
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  {t("selectCategory")}
                </label>
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-4 py-2 rounded-lg font-medium transition ${
                        selectedCategory === cat
                          ? "bg-blue-600 text-white"
                          : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {selectedCategoryAnalytics && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                    <p className="text-gray-600 dark:text-gray-400 text-sm">{t("totalItems")}</p>
                    <p className="text-2xl font-bold text-blue-600">{selectedCategoryAnalytics.totalItems}</p>
                  </div>
                  <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
                    <p className="text-gray-600 dark:text-gray-400 text-sm">{t("inStorage")}</p>
                    <p className="text-2xl font-bold text-green-600">{selectedCategoryAnalytics.totalInStorage}</p>
                  </div>
                  <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4">
                    <p className="text-gray-600 dark:text-gray-400 text-sm">{t("inUse")}</p>
                    <p className="text-2xl font-bold text-purple-600">{selectedCategoryAnalytics.totalInUse}</p>
                  </div>
                  <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4">
                    <p className="text-gray-600 dark:text-gray-400 text-sm">{t("lowStock")}</p>
                    <p className="text-2xl font-bold text-red-600">{selectedCategoryAnalytics.lowStockCount}</p>
                  </div>
                </div>
              )}

              {selectedCategoryAnalytics && selectedCategoryAnalytics.items.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-md font-semibold text-gray-900 dark:text-white mb-4">
                    {t("itemsIn")} {selectedCategory}
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
                        <tr>
                          <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">
                            {t("itemName")}
                          </th>
                          <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">
                            {t("serialNumber")}
                          </th>
                          <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">
                            {t("inStorage")}
                          </th>
                          <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">
                            {t("inUse")}
                          </th>
                          <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">
                            {t("total")}
                          </th>
                          <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">
                            {t("status")}
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {paginatedCategoryItems.map((item) => (
                          <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                            <td className="px-4 py-2 text-gray-900 dark:text-gray-100">{item.name}</td>
                            <td className="px-4 py-2 text-gray-600 dark:text-gray-400">{item.serial_number || "-"}</td>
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
                            <td className="px-4 py-2 font-medium text-gray-900 dark:text-gray-100">
                              {(item.quantityInStorage || 0) + (item.quantityInUse || 0)}
                            </td>
                            <td className="px-4 py-2">
                              {(item.quantityInStorage || 0) <= 10 ? (
                                <span className="px-2 py-1 bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 rounded text-xs font-medium">
                                  {t("lowStock")}
                                </span>
                              ) : (
                                <span className="px-2 py-1 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded text-xs font-medium">
                                  {t("ok")}
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {categoryItems.length > 0 && (
                    <div className="mt-4 flex items-center justify-between">
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {t("page")} {currentPage} of {totalPages} | {t("total")} {categoryItems.length} {t("items")}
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
              )}
            </div>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <InventoryChart items={items} />
            <StockLevelChart items={items} />
          </div>

          <div className="grid grid-cols-1 gap-6">
            <ActivityChart activities={activities} />
          </div>
        </div>
      </div>
    </div>
  )
}
