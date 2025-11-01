"use client"

import { useState, useEffect } from "react"
import { useAuth } from "../hooks/useAuth"
import { useLanguage } from "../context/LanguageContext"
import { Modal } from "./Modal"

export function ProfileModal({ isOpen, onClose }) {
  const { user, token } = useAuth()
  const { t } = useLanguage()
  const [activeTab, setActiveTab] = useState("profile")
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)

  const [profileData, setProfileData] = useState({
    name: user?.name || "",
    email: user?.email || "",
  })

  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(user?.profileImage || null)

  const getImageUrl = (filename) => {
    if (!filename) return null
    if (filename.startsWith("blob:")) return filename
    const normalizedFilename = filename.replace(/^\/uploads\//, "")
    const baseUrl = import.meta.env.VITE_API_URL || "/api"
    return `${baseUrl}/uploads/${normalizedFilename}`
  }

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  })

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || "",
        email: user.email || "",
      })
      setPreviewUrl(user.profileImage || null)
    }
  }, [user])

  const handleFileSelect = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (file.size > 5242880) {
        setMessage({ type: "error", text: "File size must be less than 5MB" })
        return
      }
      if (!["image/jpeg", "image/png"].includes(file.type)) {
        setMessage({ type: "error", text: "Only JPEG and PNG images are allowed" })
        return
      }
      setSelectedFile(file)
      setPreviewUrl(URL.createObjectURL(file))
    }
  }

  const handleProfilePictureUpload = async () => {
    if (!selectedFile) return
    try {
      setLoading(true)
      setMessage(null)
      const formData = new FormData()
      formData.append("profilePicture", selectedFile)

      const baseUrl = import.meta.env.VITE_API_URL || "/api"
      const response = await fetch(`${baseUrl}/profile/picture`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      })

      if (response.ok) {
        const updatedUser = await response.json()
        localStorage.setItem("user", JSON.stringify(updatedUser))
        setMessage({ type: "success", text: t("updateSuccess") })
        setSelectedFile(null)
        setTimeout(() => window.location.reload(), 1500)
      } else setMessage({ type: "error", text: t("error") })
    } catch {
      setMessage({ type: "error", text: t("error") })
    } finally {
      setLoading(false)
    }
  }

  const handleProfileUpdate = async () => {
    try {
      setLoading(true)
      setMessage(null)
      const baseUrl = import.meta.env.VITE_API_URL || "/api"
      const response = await fetch(`${baseUrl}/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(profileData),
      })

      if (response.ok) {
        const updatedUser = await response.json()
        localStorage.setItem("user", JSON.stringify(updatedUser))
        setMessage({ type: "success", text: t("updateSuccess") })
        setTimeout(() => window.location.reload(), 1500)
      } else setMessage({ type: "error", text: t("error") })
    } catch {
      setMessage({ type: "error", text: t("error") })
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordChange = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ type: "error", text: t("passwordsDoNotMatch") })
      return
    }

    try {
      setLoading(true)
      setMessage(null)
      const baseUrl = import.meta.env.VITE_API_URL || "/api"
      const response = await fetch(`${baseUrl}/profile/password`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
        }),
      })

      if (response.ok) {
        setMessage({ type: "success", text: t("updateSuccess") })
        setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" })
      } else {
        const error = await response.json()
        setMessage({ type: "error", text: error.error || t("error") })
      }
    } catch {
      setMessage({ type: "error", text: t("error") })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t("myProfile")}
      onSubmit={activeTab === "profile" ? handleProfileUpdate : handlePasswordChange}
      submitLabel={t("save")}
    >
      <div className="space-y-4 bg-white text-black rounded-xl p-4">
        {/* Tabs */}
        <div className="flex space-x-2 border-b border-gray-300">
          <button
            onClick={() => setActiveTab("profile")}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === "profile" ? "text-blue-600 border-b-2 border-blue-600" : "text-gray-700 hover:text-blue-700"
            }`}
          >
            {t("updateProfile")}
          </button>
          <button
            onClick={() => setActiveTab("password")}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === "password"
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-700 hover:text-blue-700"
            }`}
          >
            {t("changePassword")}
          </button>
        </div>

        {/* Message */}
        {message && (
          <div
            className={`p-3 rounded-lg ${
              message.type === "success" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Profile Tab */}
        {activeTab === "profile" && (
          <>
            <div>
              <label className="block text-sm font-medium text-black mb-1">{t("profilePicture")}</label>
              <div className="flex items-center space-x-4">
                {previewUrl ? (
                  <img
                    src={getImageUrl(previewUrl) || "/placeholder.svg"}
                    alt="Profile"
                    className="w-20 h-20 rounded-full object-cover border-2 border-gray-300"
                  />
                ) : (
                  <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center text-white text-2xl font-semibold">
                    {user?.name?.charAt(0)?.toUpperCase()}
                  </div>
                )}
                <div className="flex-1">
                  <input
                    type="file"
                    accept="image/jpeg,image/png"
                    onChange={handleFileSelect}
                    className="w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 
                               file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 
                               hover:file:bg-blue-100"
                  />
                  {selectedFile && (
                    <button
                      type="button"
                      onClick={handleProfilePictureUpload}
                      disabled={loading}
                      className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm"
                    >
                      {loading ? t("uploading") : t("uploadPicture")}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-black mb-1">{t("name")}</label>
              <input
                type="text"
                value={profileData.name}
                onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 bg-white text-black rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-black mb-1">{t("email")}</label>
              <input
                type="email"
                value={profileData.email}
                onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 bg-white text-black rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Role */}
            <div>
              <label className="block text-sm font-medium text-black mb-1">{t("role")}</label>
              <input
                type="text"
                value={t(user?.role) || ""}
                disabled
                className="w-full px-3 py-2 border border-gray-300 bg-gray-100 text-gray-800 cursor-not-allowed rounded-lg"
              />
            </div>
          </>
        )}

        {/* Password Tab */}
        {activeTab === "password" && (
          <>
            {["currentPassword", "newPassword", "confirmPassword"].map((key) => (
              <div key={key}>
                <label className="block text-sm font-medium text-black mb-1">{t(key)}</label>
                <input
                  type="password"
                  value={passwordData[key]}
                  onChange={(e) => setPasswordData({ ...passwordData, [key]: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 bg-white text-black rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            ))}
          </>
        )}
      </div>
    </Modal>
  )
}
