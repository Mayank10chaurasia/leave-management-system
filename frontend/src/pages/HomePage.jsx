import React, { useState } from "react";
import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Shield,
  UserCheck,
  Briefcase,
  ArrowRight,
  Sparkles,
  Users,
  Layers,
  ChevronRight,
  Mail,
  Lock,
  User,
  AlertCircle,
  X,
} from "lucide-react";
import { useAuth, API_URL } from "../context/AuthContext";
import axios from "axios";

export default function HomePage() {
  const { login, register } = useAuth();

  // Modal / Auth state
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login"); // 'login' | 'signup'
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

  // Supervisor dropdown list
  const [supervisors, setSupervisors] = useState([]);
  const [loadingSupervisors, setLoadingSupervisors] = useState(false);

  const openAuth = (mode) => {
    setAuthMode(mode);
    setError("");
    setAuthModalOpen(true);
  };

  const handleRoleChange = async (newRole) => {
    setFormData((prev) => ({ ...prev, role: newRole, reportsTo: "" }));
    if (newRole === "owner") {
      setSupervisors([]);
      return;
    }

    setLoadingSupervisors(true);
    try {
      const targetRole = newRole === "employee" ? "manager" : "owner";
      const res = await axios.get(`${API_URL}/auth/supervisors?role=${targetRole}`);
      if (res.data.success) {
        setSupervisors(res.data.supervisors);
        if (res.data.supervisors.length > 0) {
          setFormData((prev) => ({ ...prev, reportsTo: res.data.supervisors[0]._id }));
        }
      }
    } catch (err) {
      console.error("Supervisors load error:", err);
    } finally {
      setLoadingSupervisors(false);
    }
  };

  // Load supervisors when opening signup
  const openSignup = () => {
    openAuth("signup");
    handleRoleChange("employee");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (authMode === "login") {
        await login(formData.email, formData.password);
      } else {
        if ((formData.role === "employee" || formData.role === "manager") && !formData.reportsTo) {
          const sup = formData.role === "employee" ? "Manager" : "Owner";
          setError(`Please select a ${sup}. If none is registered yet, please create an ${sup} account first.`);
          setLoading(false);
          return;
        }
        await register(formData);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Authentication failed. Please verify your details."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col selection:bg-brand-500 selection:text-white">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-brand-500/20">
              <Building2 className="w-5 h-5" />
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-900 flex items-center gap-1.5">
              CorpLeave <span className="text-xs px-2 py-0.5 rounded-full font-semibold bg-brand-100 text-brand-700">Hub</span>
            </span>
          </div>

          {/* Dual Action Options: Login & Signup */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => openAuth("login")}
              className="px-4 py-2 text-sm font-semibold text-slate-700 hover:text-brand-600 hover:bg-slate-100 rounded-xl transition-all"
            >
              Log In
            </button>
            <button
              onClick={openSignup}
              className="px-4 py-2 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-md shadow-brand-500/25 active:scale-[0.98] transition-all"
            >
              Sign Up
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28">
          <div className="absolute inset-0 bg-gradient-to-b from-brand-50/50 via-slate-50/20 to-transparent pointer-events-none"></div>

          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative text-center">
            {/* Pill badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-50 border border-brand-200/80 text-brand-700 text-xs font-semibold mb-6 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-brand-500" />
              <span>Multi-Tier Leave Approval System</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
              Streamline Company Leaves with{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-indigo-600">
                Automated Approvals
              </span>
            </h1>

            <p className="mt-5 max-w-2xl mx-auto text-base sm:text-lg text-slate-600 leading-relaxed">
              Employees apply to Managers, Managers report to the Owner, and remaining balances are tracked accurately with weekend exclusions.
            </p>

            {/* Two Primary Options on the Homepage */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={openSignup}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-white bg-brand-600 hover:bg-brand-700 shadow-xl shadow-brand-500/25 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
              >
                <span>Create an Account</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => openAuth("login")}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-slate-700 bg-white hover:bg-slate-100 border border-slate-300 shadow-sm transition-all flex items-center justify-center gap-2"
              >
                <span>Log In to Dashboard</span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>
            </div>

            {/* Hierarchy Graphic Flow */}
            <div className="mt-14 max-w-3xl mx-auto p-6 bg-white rounded-2xl border border-slate-200/80 shadow-lg shadow-slate-200/50">
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest text-center mb-5">
                Corporate Approval Workflow
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 text-center">
                  <div className="w-10 h-10 mx-auto rounded-lg bg-emerald-600 text-white flex items-center justify-center mb-2 shadow-sm">
                    <Briefcase className="w-5 h-5" />
                  </div>
                  <div className="font-bold text-sm text-emerald-950">1. Employee</div>
                  <p className="text-xs text-emerald-700 mt-1">Applies for leave with business days calculation</p>
                </div>

                <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 text-center relative">
                  <div className="w-10 h-10 mx-auto rounded-lg bg-blue-600 text-white flex items-center justify-center mb-2 shadow-sm">
                    <UserCheck className="w-5 h-5" />
                  </div>
                  <div className="font-bold text-sm text-blue-950">2. Manager</div>
                  <p className="text-xs text-blue-700 mt-1">Reviews & approves employee leaves; applies to Owner</p>
                </div>

                <div className="p-4 rounded-xl bg-purple-50/70 border border-purple-200 text-center">
                  <div className="w-10 h-10 mx-auto rounded-lg bg-purple-600 text-white flex items-center justify-center mb-2 shadow-sm">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div className="font-bold text-sm text-purple-950">3. Organization Owner</div>
                  <p className="text-xs text-purple-700 mt-1">Approves manager leaves & audits company ledger</p>
                </div>
              </div>
            </div>

            {/* Feature Highlights Grid */}
            <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
              <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-sm">
                <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center mb-4">
                  <Clock className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-slate-900">Working Days Only</h3>
                <p className="mt-2 text-sm text-slate-500 leading-relaxed">
                  Automatic exclusion of Saturdays and Sundays. Only real business days deduct from the applicant's quota.
                </p>
              </div>

              <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-sm">
                <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center mb-4">
                  <Layers className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-slate-900">Live Quotas & Balances</h3>
                <p className="mt-2 text-sm text-slate-500 leading-relaxed">
                  Track Casual (12d), Sick (8d), Earned (15d), and Unpaid leaves. Balances deduct only upon approval with instant refunds on cancellation.
                </p>
              </div>

              <div className="p-6 bg-white rounded-2xl border border-slate-200/80 shadow-sm">
                <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center mb-4">
                  <Users className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base text-slate-900">Self-Registration & Linking</h3>
                <p className="mt-2 text-sm text-slate-500 leading-relaxed">
                  Anyone can sign up and choose their role. Employees dynamically select their manager and managers link to the owner.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Modern Footer */}
      <footer className="border-t border-slate-200 bg-white py-6">
        <div className="max-w-7xl mx-auto px-4 text-center text-xs text-slate-500">
          CorpLeave System • Built with MongoDB, Express.js, React & Node.js
        </div>
      </footer>

      {/* Auth Modal (Login / Signup) */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header & Tabs */}
            <div className="relative border-b border-slate-200 bg-slate-50/80 p-2 flex items-center justify-between">
              <div className="flex p-1 bg-slate-200/70 rounded-xl w-full mr-8">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("login");
                    setError("");
                  }}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                    authMode === "login"
                      ? "bg-white text-brand-700 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("signup");
                    setError("");
                    handleRoleChange(formData.role || "employee");
                  }}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                    authMode === "signup"
                      ? "bg-white text-brand-700 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Sign Up
                </button>
              </div>

              <button
                onClick={() => setAuthModalOpen(false)}
                className="absolute right-3 p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/80 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              <div className="text-center mb-5">
                <h2 className="text-xl font-bold text-slate-900">
                  {authMode === "login" ? "Welcome Back" : "Create Your Account"}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {authMode === "login"
                    ? "Enter your credentials to access your leave dashboard"
                    : "Register to request or manage company leaves"}
                </p>
              </div>

              {error && (
                <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-600" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {authMode === "signup" && (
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
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g. John Doe"
                        className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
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
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="e.g. name@gmail.com"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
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
                      required
                      minLength={6}
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                    />
                  </div>
                </div>

                {authMode === "signup" && (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                        Choose Role
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() => handleRoleChange("employee")}
                          className={`p-2.5 rounded-xl border text-center transition-all ${
                            formData.role === "employee"
                              ? "border-brand-600 bg-brand-50/80 text-brand-700 font-bold ring-1 ring-brand-500"
                              : "border-slate-200 bg-slate-50/50 hover:bg-slate-100 text-slate-600"
                          }`}
                        >
                          <Briefcase className="w-4 h-4 mx-auto mb-1" />
                          <span className="text-xs">Employee</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleRoleChange("manager")}
                          className={`p-2.5 rounded-xl border text-center transition-all ${
                            formData.role === "manager"
                              ? "border-brand-600 bg-brand-50/80 text-brand-700 font-bold ring-1 ring-brand-500"
                              : "border-slate-200 bg-slate-50/50 hover:bg-slate-100 text-slate-600"
                          }`}
                        >
                          <UserCheck className="w-4 h-4 mx-auto mb-1" />
                          <span className="text-xs">Manager</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleRoleChange("owner")}
                          className={`p-2.5 rounded-xl border text-center transition-all ${
                            formData.role === "owner"
                              ? "border-brand-600 bg-brand-50/80 text-brand-700 font-bold ring-1 ring-brand-500"
                              : "border-slate-200 bg-slate-50/50 hover:bg-slate-100 text-slate-600"
                          }`}
                        >
                          <Shield className="w-4 h-4 mx-auto mb-1" />
                          <span className="text-xs">Owner</span>
                        </button>
                      </div>
                    </div>

                    {formData.role !== "owner" && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                          {formData.role === "employee" ? "Select Your Manager" : "Select Organization Owner"}
                        </label>
                        {loadingSupervisors ? (
                          <div className="text-xs text-slate-500 py-2">Loading supervisors...</div>
                        ) : supervisors.length === 0 ? (
                          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
                            No {formData.role === "employee" ? "Managers" : "Owners"} found yet. An{" "}
                            {formData.role === "employee" ? "Owner and Manager" : "Owner"} must register first.
                          </div>
                        ) : (
                          <select
                            required
                            value={formData.reportsTo}
                            onChange={(e) => setFormData({ ...formData, reportsTo: e.target.value })}
                            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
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
                  </>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 rounded-xl text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 shadow-md shadow-brand-500/25 transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    "Processing..."
                  ) : authMode === "login" ? (
                    <>
                      <span>Sign In</span>
                      <ChevronRight className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      <span>Complete Registration</span>
                      <ChevronRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
