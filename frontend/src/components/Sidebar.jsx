"use client"

import { useMemo, useState } from "react"
import { useAuth } from "../hooks/useAuth"
import { useLanguage } from "../context/LanguageContext"
import { NavLink, useNavigate } from "react-router-dom"

export function Sidebar() {
  const { user, logout } = useAuth()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [isOpen, setIsOpen] = useState(true)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  // Get API base URL for constructing image URLs
  const getImageUrl = (filename) => {
    if (!filename) return null
    const normalizedFilename = filename.replace(/^\/uploads\//, "")
    const baseUrl = import.meta.env.VITE_API_URL || "/api"
    return `${baseUrl}/uploads/${normalizedFilename}`
  }

  const handleLogout = () => {
    logout()
    navigate("/login")
  }

  const menuItems = useMemo(() => {
    const items = []
    const role = user?.role
    const dashboardHref = role === "admin" || role === "store_manager" ? "/admin-dashboard" : "/user-dashboard"

    items.push({ label: t("dashboard"), href: dashboardHref, icon: "📊" })

    if (role !== "store_manager" && role !== "employee") {
      items.push({ label: t("inventory"), href: "/inventory", icon: "📦" })
    }

    if (role === "admin") {
      items.push({ label: t("reports"), href: "/reports", icon: "📄" })
      items.push({ label: t("activityLog"), href: "/activity-log", icon: "📋" })
    }

    if (role === "store_manager") {
      items.push({ label: t("reports"), href: "/reports", icon: "📄" })
      items.push({ label: t("activityLog"), href: "/activity-log", icon: "📋" })
      items.push({ label: t("lending"), href: "/lendings", icon: "🔁" })
    }

    return items
  }, [user, t])

  return (
    <>
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 bg-gray-800 dark:bg-gray-700 text-white p-2 rounded-lg shadow-lg"
      >
        {isMobileMenuOpen ? "✕" : "☰"}
      </button>

      <div
        className={`${
          isOpen ? "w-64" : "w-20"
        } bg-[#0F172A] dark:bg-gray-900 text-white transition-all duration-300 min-h-screen flex flex-col fixed lg:relative z-40 ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="p-4 flex items-center justify-between border-b border-slate-700 dark:border-gray-700">
          <div className="flex items-center space-x-2">
            <img src="/amesob-logo.png" alt="A-MESOB" className="h-8 w-8 min-w-[2rem] flex-shrink-0" />
            {isOpen && <h2 className="text-lg font-bold tracking-wide">A-MESOB</h2>}
          </div>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="text-white/80 hover:bg-slate-800 dark:hover:bg-gray-700 p-2 rounded hidden lg:block"
          >
            {isOpen ? "←" : "→"}
          </button>
        </div>

        <nav className="flex-1 px-2 py-4 space-y-2">
          {menuItems.map((item) => (
            <NavLink
              key={item.href}
              to={item.href}
              onClick={() => setIsMobileMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-4 py-2 rounded-lg transition ${
                  isActive ? "bg-slate-800 dark:bg-gray-700" : "hover:bg-slate-800/70 dark:hover:bg-gray-700/70"
                }`
              }
            >
              <span className="text-xl">{item.icon}</span>
              {isOpen && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-700 dark:border-gray-700">
          <div className="flex items-center space-x-3 mb-4">
            {user?.profileImage ? (
              <img
                src={getImageUrl(user.profileImage) || "/placeholder.svg"}
                alt={user?.name}
                className="w-10 h-10 rounded-full object-cover border-2 border-blue-500"
              />
            ) : (
              <div className="w-10 h-10 bg-blue-600 dark:bg-blue-500 rounded-full flex items-center justify-center font-semibold">
                {user?.name?.charAt(0)?.toUpperCase()}
              </div>
            )}
            {isOpen && (
              <div className="text-sm">
                <p className="font-medium">{user?.name}</p>
                <p className="text-slate-300 dark:text-gray-400 text-xs capitalize">{t(user?.role || "")}</p>
              </div>
            )}
          </div>
          <button
            onClick={handleLogout}
            className="w-full bg-red-600 hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-600 text-white py-2 rounded-lg text-sm transition"
          >
            {isOpen ? t("logout") : "🚪"}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div
          onClick={() => setIsMobileMenuOpen(false)}
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
        />
      )}
    </>
  )
}
