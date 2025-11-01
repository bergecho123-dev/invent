"use client"

import { useState, useEffect } from "react"
import { useAuth } from "../hooks/useAuth"
import { useLanguage } from "../context/LanguageContext"
import { Sidebar } from "../components/Sidebar"
import { Navbar } from "../components/Navbar"
import { Modal } from "../components/Modal"
import { Inventory } from "./Inventory"
import { Toast } from "../components/Toast"

export function AdminDashboard() {
  const { user, token } = useAuth()
  const { t } = useLanguage()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [toast, setToast] = useState(null)
  const [editingUserId, setEditingUserId] = useState(null)
  const [showConfirmDialog, setShowConfirmDialog] = useState(false)
  const [confirmAction, setConfirmAction] = useState(null)
  const [confirmingUserId, setConfirmingUserId] = useState(null)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "store_manager",
  })
  const [avatarFile, setAvatarFile] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [roleFilter, setRoleFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 20

  const isStoreManager = user?.role === "store_manager"

  useEffect(() => {
    if (!isStoreManager) {
      fetchUsers()
    }
  }, [isStoreManager])

  const fetchUsers = async () => {
    try {
      setLoading(true)
      const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:3000/api"
      const response = await fetch(`${baseUrl}/users`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (response.ok) {
        const data = await response.json()
        setUsers(data)
      }
    } catch (error) {
      console.error("[v0] Failed to fetch users:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddUser = () => {
    setEditingUserId(null)
    setFormData({ name: "", email: "", password: "", role: "store_manager" })
    setAvatarFile(null)
    setShowModal(true)
  }

  const handleEditUser = (selectedUser) => {
    setEditingUserId(selectedUser.id)
    setFormData({
      name: selectedUser.name,
      email: selectedUser.email,
      password: "",
      role: selectedUser.role,
    })
    setAvatarFile(null)
    setShowModal(true)
  }

  const handleConfirmAction = (action, userId) => {
    setConfirmAction(action)
    setConfirmingUserId(userId)
    setShowConfirmDialog(true)
  }

  const handleDeactivateUser = async () => {
    try {
      const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:3000/api"
      const response = await fetch(`${baseUrl}/users/${confirmingUserId}/deactivate`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        await fetchUsers()
        setShowConfirmDialog(false)
        setToast({ type: "success", message: t("userDeactivatedSuccessfully") })
      } else {
        setToast({ type: "error", message: t("failedToDeactivateUser") })
      }
    } catch (error) {
      console.error("Failed to deactivate user:", error)
      setToast({ type: "error", message: t("failedToDeactivateUser") })
    }
  }

  const handleDeleteUser = async () => {
    try {
      const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:3000/api"
      const response = await fetch(`${baseUrl}/users/${confirmingUserId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })

      if (response.ok) {
        await fetchUsers()
        setShowConfirmDialog(false)
        setToast({ type: "success", message: t("userDeletedSuccessfully") })
      } else {
        setToast({ type: "error", message: t("failedToDeleteUser") })
      }
    } catch (error) {
      console.error("Failed to delete user:", error)
      setToast({ type: "error", message: t("failedToDeleteUser") })
    }
  }

  const handleSubmit = async () => {
    if (!formData.name.trim() || !formData.email.trim()) {
      setToast({ type: "error", message: t("fillAllFields") })
      return
    }

    if (!editingUserId && !formData.password.trim()) {
      setToast({ type: "error", message: t("fillAllFields") })
      return
    }

    try {
      const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:3000/api"
      const fd = new FormData()
      fd.append("name", formData.name)
      fd.append("email", formData.email)
      if (formData.password) fd.append("password", formData.password)
      fd.append("role", formData.role)
      if (avatarFile) fd.append("avatar", avatarFile)

      const method = editingUserId ? "PUT" : "POST"
      const endpoint = editingUserId ? `${baseUrl}/users/${editingUserId}` : `${baseUrl}/users`

      const response = await fetch(endpoint, {
        method,
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      })

      if (response.ok) {
        await fetchUsers()
        setShowModal(false)
        setEditingUserId(null)
        setToast({
          type: "success",
          message: editingUserId ? t("userUpdatedSuccessfully") : t("userCreatedSuccessfully"),
        })
        setFormData({ name: "", email: "", password: "", role: "store_manager" })
      } else {
        const errorData = await response.json()
        setToast({ type: "error", message: errorData.message || t("failedToCreateUser") })
      }
    } catch (error) {
      console.error("Failed to save user:", error)
      setToast({ type: "error", message: t("failedToCreateUser") })
    }
  }

  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesRole = roleFilter === "all" || u.role === roleFilter
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && u.is_active) ||
      (statusFilter === "inactive" && !u.is_active)
    return matchesSearch && matchesRole && matchesStatus
  })

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedUsers = filteredUsers.slice(startIndex, startIndex + itemsPerPage)

  const handleFilterChange = (filterSetter, value) => {
    filterSetter(value)
    setCurrentPage(1)
  }

  if (isStoreManager) {
    return <Inventory />
  }

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden ml-0 lg:ml-0">
        <Navbar title={isStoreManager ? t("storeManagerDashboard") : t("adminDashboard")} />
        <div className="flex-1 overflow-auto p-4 sm:p-6">
          {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">{t("users")}</h2>
              <button
                onClick={handleAddUser}
                className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition"
              >
                + {t("addUser")}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {t("searchByName")}
                </label>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={t("searchByName")}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {t("filterByRole")}
                </label>
                <select
                  value={roleFilter}
                  onChange={(e) => handleFilterChange(setRoleFilter, e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">{t("allRoles")}</option>
                  <option value="admin">{t("admin")}</option>
                  <option value="store_manager">{t("store_manager")}</option>
                  <option value="employee">{t("employee")}</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  {t("filterByStatus")}
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => handleFilterChange(setStatusFilter, e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">{t("allStatuses")}</option>
                  <option value="active">{t("active")}</option>
                  <option value="inactive">{t("inactive")}</option>
                </select>
              </div>
            </div>

            {loading ? (
              <p className="text-gray-600 dark:text-gray-400">{t("loading")}</p>
            ) : (
              <div className="overflow-x-auto -mx-4 sm:mx-0">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
                    <tr>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">
                        {t("name")}
                      </th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">
                        {t("email")}
                      </th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">
                        {t("role")}
                      </th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">
                        {t("status")}
                      </th>
                      <th className="px-4 py-2 text-left font-semibold text-gray-700 dark:text-gray-200">
                        {t("actions")}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {paginatedUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                        <td className="px-4 py-2 text-gray-900 dark:text-gray-100">{u.name}</td>
                        <td className="px-4 py-2 text-gray-600 dark:text-gray-400">{u.email}</td>
                        <td className="px-4 py-2 text-gray-700 dark:text-gray-300 capitalize">{t(u.role || "")}</td>
                        <td className="px-4 py-2">
                          <span
                            className={`px-2 py-1 rounded text-xs font-medium ${
                              u.is_active
                                ? "bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300"
                                : "bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300"
                            }`}
                          >
                            {u.is_active ? t("active") : t("inactive")}
                          </span>
                        </td>
                        <td className="px-4 py-2">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEditUser(u)}
                              className="px-2 py-1 bg-blue-500 hover:bg-blue-600 text-white text-xs rounded transition"
                            >
                              {t("edit")}
                            </button>
                            {u.is_active && (
                              <button
                                onClick={() => handleConfirmAction("deactivate", u.id)}
                                className="px-2 py-1 bg-yellow-500 hover:bg-yellow-600 text-white text-xs rounded transition"
                              >
                                {t("deactivate")}
                              </button>
                            )}
                            <button
                              onClick={() => handleConfirmAction("delete", u.id)}
                              className="px-2 py-1 bg-red-500 hover:bg-red-600 text-white text-xs rounded transition"
                            >
                              {t("delete")}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {filteredUsers.length > 0 && (
              <div className="mt-4 flex items-center justify-between">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {t("page")} {currentPage} of {totalPages} | {t("total")} {filteredUsers.length} {t("users")}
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
        </div>
      </div>

      <Modal
        isOpen={showModal}
        title={editingUserId ? t("editUser") : t("addUser")}
        onClose={() => {
          setShowModal(false)
          setEditingUserId(null)
        }}
        onSubmit={handleSubmit}
        submitLabel={editingUserId ? t("update") : t("create")}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t("name")}</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder={t("name")}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t("email")}</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder={t("email")}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t("password")}</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder={editingUserId ? t("leaveBlankToKeepCurrent") : t("password")}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t("role")}</label>
            <select
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="store_manager">{t("store_manager")}</option>
              <option value="employee">{t("employee")}</option>
            </select>
          </div>
        </div>
      </Modal>

      {showConfirmDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-sm mx-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              {confirmAction === "deactivate" ? t("deactivateUser") : t("deleteUser")}
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              {confirmAction === "deactivate" ? t("deactivateUserConfirm") : t("deleteUserConfirm")}
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setShowConfirmDialog(false)}
                className="px-4 py-2 bg-gray-300 dark:bg-gray-600 text-gray-900 dark:text-white rounded-lg hover:bg-gray-400 dark:hover:bg-gray-500 transition"
              >
                {t("cancel")}
              </button>
              <button
                onClick={() => {
                  if (confirmAction === "deactivate") {
                    handleDeactivateUser()
                  } else {
                    handleDeleteUser()
                  }
                }}
                className={`px-4 py-2 text-white rounded-lg transition ${
                  confirmAction === "deactivate" ? "bg-yellow-500 hover:bg-yellow-600" : "bg-red-500 hover:bg-red-600"
                }`}
              >
                {confirmAction === "deactivate" ? t("deactivate") : t("delete")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
