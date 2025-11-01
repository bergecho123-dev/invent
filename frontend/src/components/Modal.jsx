"use client"

import { useLanguage } from "../context/LanguageContext"

export function Modal({ isOpen, title, children, onClose, onSubmit, submitLabel = "Save", cancelLabel }) {
  const { t } = useLanguage()
  const finalCancelLabel = cancelLabel || t("cancel")

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-3 sm:p-4">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-sm sm:max-w-md transition-colors duration-300 max-h-[85vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-3 sm:p-4 border-b border-gray-200">
          <h2 className="text-base sm:text-lg font-semibold text-gray-900 break-words">{title}</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 text-xl ml-2">
            ×
          </button>
        </div>

        {/* Content */}
        <div className="p-3 sm:p-4 text-gray-800 text-sm sm:text-base">{children}</div>

        {/* Footer */}
        <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-2 sm:gap-3 p-3 sm:p-4 border-t border-gray-200">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-3 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-100 transition text-sm sm:text-base"
          >
            {finalCancelLabel}
          </button>
          <button
            onClick={onSubmit}
            className="w-full sm:w-auto px-3 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition text-sm sm:text-base"
          >
            {submitLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
