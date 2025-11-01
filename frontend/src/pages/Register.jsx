import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useLanguage } from "../context/LanguageContext";
import { FaEye, FaEyeSlash } from "react-icons/fa";

export function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const { register, loading } = useAuth();
  const { t, language, toggleLanguage } = useLanguage();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password !== confirmPassword) {
      setError(t("passwordsDoNotMatch"));
      return;
    }

    try {
      await register(name, email, password);
      setSuccess("Registration successful! Redirecting to login...");
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      setError(err.message || "Registration failed");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-blue-800 to-green-700 dark:from-gray-900 dark:via-blue-900 dark:to-gray-800 flex items-center justify-center p-4 sm:p-6">
      <div className="flex flex-col md:flex-row rounded-2xl overflow-hidden shadow-2xl w-full max-w-5xl">
        <div className="bg-[#1E40AF] dark:bg-blue-800 flex flex-col justify-center items-center text-white p-6 sm:p-10 md:w-1/2">
          <img src="/amesob-logo.png" alt="A MESOB" className="h-24 w-24 sm:h-32 sm:w-32 mb-4 sm:mb-6" />
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">A-MESOB</h1>
          <p className="text-center text-sm md:text-base px-4">
            {t("modernEthiopiaService")}
          </p>
        </div>

        <div className="bg-[#0F172A] dark:bg-gray-900 text-white flex flex-col justify-center p-6 sm:p-10 md:w-1/2 max-h-screen overflow-y-auto">
          <div className="flex justify-end mb-4">
            <button
              onClick={toggleLanguage}
              className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 transition text-sm"
            >
              <span>{language === "en" ? "🇪🇹 አማርኛ" : "🇺🇸 English"}</span>
            </button>
          </div>
          <h2 className="text-center text-lg sm:text-xl font-semibold mb-1">{t("register")}</h2>
          <h3 className="text-center text-base sm:text-lg text-gray-300 mb-6">{t("inventoryManagementSystem")}</h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <div className="p-3 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg text-sm">{error}</div>}
            {success && <div className="p-3 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-lg text-sm">{success}</div>}

            <div>
              <label className="block text-sm mb-2 text-gray-300">{t("name")} *</label>
              <div className="flex items-center border border-gray-600 rounded-lg px-3 py-2 focus-within:border-blue-500">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t("name")}
                  required
                  className="w-full bg-transparent outline-none text-white placeholder-gray-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm mb-2 text-gray-300">{t("email")} *</label>
              <div className="flex items-center border border-gray-600 rounded-lg px-3 py-2 focus-within:border-blue-500">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t("enterYourEmail")}
                  required
                  className="w-full bg-transparent outline-none text-white placeholder-gray-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm mb-2 text-gray-300">{t("password")} *</label>
              <div className="flex items-center border border-gray-600 rounded-lg px-3 py-2 focus-within:border-blue-500">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t("enterYourPassword")}
                  required
                  className="w-full bg-transparent outline-none text-white placeholder-gray-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="ml-2 text-gray-400 hover:text-white focus:outline-none"
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm mb-2 text-gray-300">{t("confirmPassword")} *</label>
              <div className="flex items-center border border-gray-600 rounded-lg px-3 py-2 focus-within:border-blue-500">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder={t("confirmPassword")}
                  required
                  className="w-full bg-transparent outline-none text-white placeholder-gray-400"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="ml-2 text-gray-400 hover:text-white focus:outline-none"
                >
                  {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white font-semibold py-2 sm:py-3 rounded-lg transition-all disabled:opacity-50"
            >
              {loading ? t("registering") : t("register")}
            </button>

            <p className="text-center text-gray-400 text-sm mt-4">
              {t("alreadyHaveAccount")}{" "}
              <a href="/login" className="text-blue-400 hover:underline">
                {t("loginHere")}
              </a>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
