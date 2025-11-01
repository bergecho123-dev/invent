"use client"

import { useState, useEffect } from "react"
import { useAuth } from "../hooks/useAuth"
import { useLanguage } from "../context/LanguageContext"
import { useTheme } from "../context/ThemeContext"
import { ProfileModal } from "./ProfileModal"

export function Navbar({ title }) {
  const { token } = useAuth()
  const { t, toggleLanguage, language } = useLanguage()
  const { theme, toggleTheme } = useTheme()
  const [showNotifications, setShowNotifications] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [showProfileModal, setShowProfileModal] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    if (token) {
      fetchNotifications()
      fetchUnreadCount()

      // Poll for new notifications every 30 seconds
      const interval = setInterval(() => {
        fetchNotifications()
        fetchUnreadCount()
      }, 30000)

      return () => clearInterval(interval)
    }
  }, [token])

  const fetchNotifications = async () => {
    try {
      const baseUrl = import.meta.env.VITE_API_URL || "/api"
      const response = await fetch(`${baseUrl}/notifications?limit=5`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (response.ok) {
        const data = await response.json()
        setNotifications(data)
      }
    } catch (error) {
      console.error("Failed to fetch notifications:", error)
    }
  }

  const fetchUnreadCount = async () => {
    try {
      const baseUrl = import.meta.env.VITE_API_URL || "/api"
      const response = await fetch(`${baseUrl}/notifications/unread-count`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (response.ok) {
        const data = await response.json()
        setUnreadCount(data.count)
      }
    } catch (error) {
      console.error("Failed to fetch unread count:", error)
    }
  }

  const markAsRead = async (notificationId) => {
    try {
      const baseUrl = import.meta.env.VITE_API_URL || "/api"
      await fetch(`${baseUrl}/notifications/${notificationId}/read`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      })
      fetchNotifications()
      fetchUnreadCount()
    } catch (error) {
      console.error("Failed to mark as read:", error)
    }
  }

  const markAllAsRead = async () => {
    try {
      const baseUrl = import.meta.env.VITE_API_URL || "/api"
      await fetch(`${baseUrl}/notifications/mark-all-read`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      })
      fetchNotifications()
      fetchUnreadCount()
    } catch (error) {
      console.error("Failed to mark all as read:", error)
    }
  }

  return (
    <>
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 lg:px-6 py-4 flex items-center justify-between relative pt-16 lg:pt-4">
        <div className="flex items-center space-x-3 min-w-0 flex-1">
          {/* <img src="/amesob-logo.png" alt="A-MESOB" className="h-8 w-8" /> */}
          <h1 className="text-xl lg:text-2xl font-bold text-gray-800 dark:text-white truncate">{title}</h1>
        </div>
        <div className="flex items-center space-x-2 lg:space-x-4 flex-shrink-0">
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifications((v) => !v)
                setShowSettings(false)
              }}
              className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white relative"
            >
              🔔
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>
            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 shadow-lg rounded-lg border border-gray-200 dark:border-gray-700 z-10 max-h-96 overflow-y-auto">
                <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                  <p className="text-sm text-gray-700 dark:text-gray-300 font-semibold">{t("notifications")}</p>
                  {notifications.length > 0 && (
                    <button
                      onClick={markAllAsRead}
                      className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      {t("markAllRead")}
                    </button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="text-sm text-gray-500 dark:text-gray-400 p-4">{t("noNotifications")}</p>
                  ) : (
                    notifications.map((notification) => (
                      <div
                        key={notification.id}
                        onClick={() => !notification.is_read && markAsRead(notification.id)}
                        className={`p-4 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer ${
                          !notification.is_read ? "bg-blue-50 dark:bg-blue-900/20" : ""
                        }`}
                      >
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{notification.title}</p>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">{notification.message}</p>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                          {new Date(notification.created_at).toLocaleString()}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
          <div className="relative">
            <button
              onClick={() => {
                setShowSettings((v) => !v)
                setShowNotifications(false)
              }}
              className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
            >
              ⚙️
            </button>
            {showSettings && (
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 shadow-lg rounded-lg border border-gray-200 dark:border-gray-700 p-2 z-10">
                <button
                  onClick={() => {
                    setShowProfileModal(true)
                    setShowSettings(false)
                  }}
                  className="w-full text-left px-3 py-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-sm text-gray-700 dark:text-gray-300"
                >
                  {t("profile")}
                </button>
                <button
                  onClick={() => {
                    toggleTheme()
                    setShowSettings(false)
                  }}
                  className="w-full text-left px-3 py-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-sm text-gray-700 dark:text-gray-300"
                >
                  {theme === "light" ? "🌙 " + t("darkMode") : "☀️ " + t("lightMode")}
                </button>
                <button
                  onClick={() => {
                    toggleLanguage()
                    setShowSettings(false)
                  }}
                  className="w-full text-left px-3 py-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-sm text-gray-700 dark:text-gray-300"
                >
                  🌐 {language === "en" ? "አማርኛ" : "English"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      <ProfileModal isOpen={showProfileModal} onClose={() => setShowProfileModal(false)} />
    </>
  )
}
