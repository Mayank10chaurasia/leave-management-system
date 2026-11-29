import React, { useState, useEffect } from "react";
import { useAuth, API_URL } from "../context/AuthContext";
import axios from "axios";
import {
  Building2,
  Lock,
  Mail,
  User,
  Shield,
  Briefcase,
  UserCheck,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

export default function AuthPage() {
  const { login, register } = useAuth();
  const [isLoginTab, setIsLoginTab] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "employee",
    reportsTo: "",
  });

  // Dynamic supervisor list for registration dropdown
  const [supervisors, setSupervisors] = useState([]);
  const [loadingSupervisors, setLoadingSupervisors] = useState(false);

  // Fetch supervisors whenever role changes in register mode
  useEffect(() => {
    if (isLoginTab) return;

    const fetchSupervisors = async () => {
      if (formData.role === "owner") {
        setSupervisors([]);
        setFormData((prev) => ({ ...prev, reportsTo: "" }));
        return;
      }

      setLoadingSupervisors(true);
      setError("");
      try {
        const targetRole = formData.role === "employee" ? "manager" : "owner";
        const res = await axios.get(`${API_URL}/auth/supervisors?role=${targetRole}`);
        if (res.data.success) {
          setSupervisors(res.data.supervisors);
          // Auto select first supervisor if available
          if (res.data.supervisors.length > 0) {
            setFormData((prev) => ({ ...prev, reportsTo: res.data.supervisors[0]._id }));
          } else {
            setFormData((prev) => ({ ...prev, reportsTo: "" }));
          }
        }
      } catch (err) {
        console.error("Error loading supervisors:", err);
      } finally {
        setLoadingSupervisors(false);
      }
    };

    fetchSupervisors();
  }, [formData.role, isLoginTab]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isLoginTab) {
        await login(formData.email, formData.password);
      } else {
        if ((formData.role === "employee" || formData.role === "manager") && !formData.reportsTo) {
          const supTitle = formData.role === "employee" ? "Manager" : "Owner";
          setError(`Please select a ${supTitle}. If none exists yet, an ${supTitle} must register first.`);
          setLoading(false);
          return;
        }
        await register(formData);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Authentication failed. Please verify your credentials and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-slate-100 via-indigo-50/40 to-slate-200">
      <div className="w-full max-w-md">
        {/* App Logo & Branding */}
        <div className="text-center mb-6">
          <div className="inline-flex h-14 w-14 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-500 items-center justify-center text-white shadow-xl shadow-brand-500/25 mb-3">
            <Building2 className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">CorpLeave</h1>
          <p className="text-sm text-slate-600 mt-1">
            Corporate Leave Approval & Balance Tracking System
          </p>
        </div>

        {/* Auth Card */}
        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/80 border border-slate-200/80 overflow-hidden">
          {/* Tab Switcher (Login / Register) */}
          <div className="flex border-b border-slate-200 bg-slate-50/70 p-1.5">
            <button
              type="button"
              onClick={() => {
                setIsLoginTab(true);
                setError("");
              }}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-xl transition-all duration-200 ${
                isLoginTab
                  ? "bg-white text-brand-700 shadow-sm border border-slate-200/60"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setIsLoginTab(false);
                setError("");
              }}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-xl transition-all duration-200 ${
                !isLoginTab
                  ? "bg-white text-brand-700 shadow-sm border border-slate-200/60"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              Create Account
            </button>
          </div>

          <div className="p-6 sm:p-8">
            {error && (
              <div className="mb-5 p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-sm flex items-start gap-2.5 animate-fadeIn">
                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLoginTab && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <User className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Jane Doe"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="e.g. yourname@gmail.com"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    name="password"
                    required
                    minLength={6}
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
                  />
                </div>
              </div>

              {!isLoginTab && (
                <>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                      Select Role
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, role: "employee" })}
                        className={`flex flex-col items-center justify-center p-3 rounded-xl border text-xs font-medium transition-all ${
                          formData.role === "employee"
                            ? "border-brand-600 bg-brand-50/70 text-brand-700 shadow-sm ring-1 ring-brand-500"
                            : "border-slate-200 bg-slate-50/50 text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        <Briefcase className="w-4 h-4 mb-1" />
                        Employee
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, role: "manager" })}
                        className={`flex flex-col items-center justify-center p-3 rounded-xl border text-xs font-medium transition-all ${
                          formData.role === "manager"
                            ? "border-brand-600 bg-brand-50/70 text-brand-700 shadow-sm ring-1 ring-brand-500"
                            : "border-slate-200 bg-slate-50/50 text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        <UserCheck className="w-4 h-4 mb-1" />
                        Manager
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, role: "owner" })}
                        className={`flex flex-col items-center justify-center p-3 rounded-xl border text-xs font-medium transition-all ${
                          formData.role === "owner"
                            ? "border-brand-600 bg-brand-50/70 text-brand-700 shadow-sm ring-1 ring-brand-500"
                            : "border-slate-200 bg-slate-50/50 text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        <Shield className="w-4 h-4 mb-1" />
                        Owner
                      </button>
                    </div>
                  </div>

                  {/* Supervisor Selection */}
                  {formData.role !== "owner" && (
                    <div className="pt-1">
                      <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                        <span>
                          {formData.role === "employee" ? "Assign Manager" : "Assign Owner"}
                        </span>
                        <span className="text-[10px] lowercase font-normal text-slate-400">
                          {formData.role === "employee" ? "Approves your leave" : "Approves manager leave"}
                        </span>
                      </label>
                      {loadingSupervisors ? (
                        <div className="text-xs text-slate-500 py-2">Loading available supervisors...</div>
                      ) : supervisors.length === 0 ? (
                        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
                          No {formData.role === "employee" ? "Managers" : "Owners"} registered yet. Please register an{" "}
                          {formData.role === "employee" ? "Owner and Manager" : "Owner"} first.
                        </div>
                      ) : (
                        <select
                          name="reportsTo"
                          value={formData.reportsTo}
                          onChange={handleChange}
                          required
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
                        >
                          {supervisors.map((s) => (
                            <option key={s._id} value={s._id}>
                              {s.name} ({s.email})
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  )}

                  {formData.role === "owner" && (
                    <div className="p-3 bg-indigo-50/60 border border-indigo-100 rounded-xl text-xs text-indigo-800 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                      <span>Owner has top organization authority and approves manager leaves.</span>
                    </div>
                  )}
                </>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3 px-4 rounded-xl text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 active:scale-[0.99] transition-all shadow-md shadow-brand-500/25 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span>Processing...</span>
                ) : (
                  <>
                    <span>{isLoginTab ? "Sign In to Dashboard" : "Complete Registration"}</span>
                    <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Corporate hierarchy quick guide */}
        <div className="mt-6 text-center text-xs text-slate-500">
          <p className="font-semibold text-slate-600">Company Approval Hierarchy</p>
          <p className="mt-0.5">
            Employees <span className="text-brand-600 font-bold">→</span> Managers{" "}
            <span className="text-brand-600 font-bold">→</span> Organization Owner
          </p>
        </div>
      </div>
    </div>
  );
}
