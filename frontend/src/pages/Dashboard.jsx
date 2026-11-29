import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth, API_URL } from "../context/AuthContext";
import ApplyLeaveModal from "../components/ApplyLeaveModal";
import ReviewModal from "../components/ReviewModal";
import {
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Plus,
  RefreshCw,
  Users,
  Shield,
  Briefcase,
  FileText,
  UserCheck,
  ChevronRight,
  Info,
} from "lucide-react";

export default function Dashboard() {
  const { user, refreshUser } = useAuth();

  // Data states
  const [stats, setStats] = useState(null);
  const [myLeaves, setMyLeaves] = useState([]);
  const [pendingApprovals, setPendingApprovals] = useState([]);
  const [subordinateLeaves, setSubordinateLeaves] = useState([]);
  const [allOrgLeaves, setAllOrgLeaves] = useState([]);
  const [companyUsers, setCompanyUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);

  // Active Tab state
  const [activeTab, setActiveTab] = useState(
    user?.role === "owner" ? "pending_approvals" : user?.role === "manager" ? "pending_approvals" : "my_leaves"
  );

  // Modals state
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [reviewModalState, setReviewModalState] = useState({
    isOpen: false,
    leaveRequest: null,
    actionType: "approve", // 'approve' | 'reject'
  });

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 5000);
  };

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Fetch stats
      const statsRes = await axios.get(`${API_URL}/leaves/stats`);
      if (statsRes.data.success) {
        setStats(statsRes.data);
      }

      // 2. Fetch my leaves (for employees & managers)
      if (user?.role !== "owner") {
        const myRes = await axios.get(`${API_URL}/leaves/my`);
        if (myRes.data.success) {
          setMyLeaves(myRes.data.leaves);
        }
      }

      // 3. For Manager & Owner: Fetch pending approvals & subordinates
      if (user?.role === "manager" || user?.role === "owner") {
        const pendingRes = await axios.get(`${API_URL}/leaves/pending`);
        if (pendingRes.data.success) {
          setPendingApprovals(pendingRes.data.leaves);
        }

        const subRes = await axios.get(`${API_URL}/leaves/subordinates`);
        if (subRes.data.success) {
          setSubordinateLeaves(subRes.data.leaves);
        }
      }

      // 4. For Owner: Fetch all org leaves & company users
      if (user?.role === "owner") {
        const allRes = await axios.get(`${API_URL}/leaves/all`);
        if (allRes.data.success) {
          setAllOrgLeaves(allRes.data.leaves);
        }

        const usersRes = await axios.get(`${API_URL}/auth/users`);
        if (usersRes.data.success) {
          setCompanyUsers(usersRes.data.users);
        }
      }

      await refreshUser();
    } catch (err) {
      console.error("Dashboard data load error:", err);
      showNotification("Failed to refresh dashboard data", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [user?.role]);

  const handleCancelLeave = async (leaveId) => {
    if (!window.confirm("Are you sure you want to cancel this leave application?")) return;
    try {
      const res = await axios.put(`${API_URL}/leaves/${leaveId}/cancel`);
      if (res.data.success) {
        showNotification(res.data.message || "Leave cancelled successfully");
        fetchDashboardData();
      }
    } catch (err) {
      showNotification(err.response?.data?.message || "Failed to cancel leave", "error");
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "approved":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle className="w-3 h-3" /> Approved
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            <XCircle className="w-3 h-3" /> Rejected
          </span>
        );
      case "cancelled":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200">
            Cancelled
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <Clock className="w-3 h-3" /> Pending Review
          </span>
        );
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Toast Notification */}
      {notification && (
        <div
          className={`fixed bottom-6 right-6 z-50 p-4 rounded-2xl shadow-xl border flex items-center gap-3 animate-in fade-in slide-in-from-bottom-5 duration-200 ${
            notification.type === "error"
              ? "bg-rose-50 border-rose-200 text-rose-800"
              : "bg-emerald-50 border-emerald-200 text-emerald-800"
          }`}
        >
          {notification.type === "error" ? (
            <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0" />
          ) : (
            <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          )}
          <span className="text-sm font-semibold">{notification.message}</span>
        </div>
      )}

      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Welcome back, {user?.name}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {user?.role === "owner" && "Organization Overview • You approve manager leave applications"}
            {user?.role === "manager" && `Team Manager • Reports to Owner: ${user?.reportsTo?.name || "N/A"}`}
            {user?.role === "employee" && `Employee • Reports to Manager: ${user?.reportsTo?.name || "N/A"}`}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchDashboardData}
            title="Refresh Data"
            disabled={loading}
            className="p-2.5 text-slate-600 hover:text-slate-900 bg-white border border-slate-200/80 rounded-xl hover:bg-slate-50 shadow-sm transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>

          {user?.role !== "owner" && (
            <button
              onClick={() => setIsApplyModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm rounded-xl shadow-md shadow-brand-500/25 transition-all active:scale-[0.98]"
            >
              <Plus className="w-4 h-4" />
              <span>Apply for Leave</span>
            </button>
          )}
        </div>
      </div>

      {/* Leave Balance & Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {user?.role !== "owner" ? (
          <>
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Casual Leave</div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-slate-900">
                  {user?.leaveBalance?.casual ?? 12}
                </span>
                <span className="text-xs text-slate-400 font-medium">days remaining</span>
              </div>
              <div className="mt-3 w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-brand-500 h-full rounded-full transition-all"
                  style={{ width: `${Math.min(100, ((user?.leaveBalance?.casual ?? 12) / 12) * 100)}%` }}
                ></div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Sick Leave</div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-slate-900">
                  {user?.leaveBalance?.sick ?? 8}
                </span>
                <span className="text-xs text-slate-400 font-medium">days remaining</span>
              </div>
              <div className="mt-3 w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-emerald-500 h-full rounded-full transition-all"
                  style={{ width: `${Math.min(100, ((user?.leaveBalance?.sick ?? 8) / 8) * 100)}%` }}
                ></div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Earned Leave</div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-slate-900">
                  {user?.leaveBalance?.earned ?? 15}
                </span>
                <span className="text-xs text-slate-400 font-medium">days remaining</span>
              </div>
              <div className="mt-3 w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-amber-500 h-full rounded-full transition-all"
                  style={{ width: `${Math.min(100, ((user?.leaveBalance?.earned ?? 15) / 15) * 100)}%` }}
                ></div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Unpaid Leave</div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-slate-900">Unlimited</span>
              </div>
              <div className="mt-3 text-[11px] text-slate-400">Available upon manager approval</div>
            </div>
          </>
        ) : (
          <>
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Pending Manager Leaves</div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-amber-600">{pendingApprovals.length}</span>
                <span className="text-xs text-slate-400 font-medium">awaiting decision</span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Organization Leaves</div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-slate-900">{allOrgLeaves.length}</span>
                <span className="text-xs text-slate-400 font-medium">logged</span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Managers</div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-blue-600">
                  {companyUsers.filter((u) => u.role === "manager").length}
                </span>
                <span className="text-xs text-slate-400 font-medium">registered</span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Employees</div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-emerald-600">
                  {companyUsers.filter((u) => u.role === "employee").length}
                </span>
                <span className="text-xs text-slate-400 font-medium">active staff</span>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Tabs Navigation */}
      <div className="border-b border-slate-200 flex gap-4 overflow-x-auto">
        {(user?.role === "manager" || user?.role === "owner") && (
          <button
            onClick={() => setActiveTab("pending_approvals")}
            className={`pb-3 text-sm font-semibold border-b-2 flex items-center gap-2 whitespace-nowrap transition-all ${
              activeTab === "pending_approvals"
                ? "border-brand-600 text-brand-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <span>
              {user?.role === "owner" ? "Manager Leave Approvals" : "Team Pending Approvals"}
            </span>
            {pendingApprovals.length > 0 && (
              <span className="px-2 py-0.5 text-xs rounded-full bg-amber-100 text-amber-800 font-bold">
                {pendingApprovals.length}
              </span>
            )}
          </button>
        )}

        {(user?.role === "manager" || user?.role === "owner") && (
          <button
            onClick={() => setActiveTab("subordinate_history")}
            className={`pb-3 text-sm font-semibold border-b-2 flex items-center gap-2 whitespace-nowrap transition-all ${
              activeTab === "subordinate_history"
                ? "border-brand-600 text-brand-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <span>{user?.role === "owner" ? "Direct Subordinates History" : "Team Leaves History"}</span>
          </button>
        )}

        {user?.role !== "owner" && (
          <button
            onClick={() => setActiveTab("my_leaves")}
            className={`pb-3 text-sm font-semibold border-b-2 flex items-center gap-2 whitespace-nowrap transition-all ${
              activeTab === "my_leaves"
                ? "border-brand-600 text-brand-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            <span>My Leave Applications</span>
            <span className="text-xs text-slate-400 font-normal">({myLeaves.length})</span>
          </button>
        )}

        {user?.role === "owner" && (
          <>
            <button
              onClick={() => setActiveTab("all_org_leaves")}
              className={`pb-3 text-sm font-semibold border-b-2 flex items-center gap-2 whitespace-nowrap transition-all ${
                activeTab === "all_org_leaves"
                  ? "border-brand-600 text-brand-600"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              <span>Organization Wide Leaves</span>
              <span className="text-xs text-slate-400 font-normal">({allOrgLeaves.length})</span>
            </button>
            <button
              onClick={() => setActiveTab("company_directory")}
              className={`pb-3 text-sm font-semibold border-b-2 flex items-center gap-2 whitespace-nowrap transition-all ${
                activeTab === "company_directory"
                  ? "border-brand-600 text-brand-600"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              <span>Company Staff Directory</span>
              <span className="text-xs text-slate-400 font-normal">({companyUsers.length})</span>
            </button>
          </>
        )}
      </div>

      {/* Tab 1: Pending Approvals Inbox (Manager & Owner) */}
      {activeTab === "pending_approvals" && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-200/80 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {user?.role === "owner" ? "Manager Leave Requests" : "Pending Team Approval Requests"}
              </h2>
              <p className="text-xs text-slate-500">
                Review and approve or reject leave applications submitted to you
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-full">
              {pendingApprovals.length} pending
            </span>
          </div>

          {pendingApprovals.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-sm">
              <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto mb-2 opacity-80" />
              <p className="font-semibold text-slate-700">Inbox is all caught up!</p>
              <p className="text-xs text-slate-400 mt-1">No pending leave applications awaiting your review.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50/70 text-slate-500 text-xs uppercase font-semibold border-b border-slate-200/80">
                  <tr>
                    <th className="py-3.5 px-5">Applicant</th>
                    <th className="py-3.5 px-5">Type</th>
                    <th className="py-3.5 px-5">Duration (Business Days)</th>
                    <th className="py-3.5 px-5">Dates</th>
                    <th className="py-3.5 px-5">Reason</th>
                    <th className="py-3.5 px-5">Available Balance</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pendingApprovals.map((leave) => (
                    <tr key={leave._id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-4 px-5">
                        <div className="font-semibold text-slate-800">{leave.employee?.name}</div>
                        <div className="text-xs text-slate-400">{leave.employee?.email}</div>
                      </td>
                      <td className="py-4 px-5">
                        <span className="capitalize font-semibold text-xs px-2.5 py-1 rounded-md bg-slate-100 text-slate-700">
                          {leave.leaveType}
                        </span>
                      </td>
                      <td className="py-4 px-5 font-semibold text-brand-700">
                        {leave.totalDays} day(s)
                      </td>
                      <td className="py-4 px-5 text-xs text-slate-600">
                        <div>{new Date(leave.startDate).toLocaleDateString()}</div>
                        <div className="text-slate-400">to {new Date(leave.endDate).toLocaleDateString()}</div>
                      </td>
                      <td className="py-4 px-5 text-slate-700 max-w-xs truncate" title={leave.reason}>
                        {leave.reason}
                      </td>
                      <td className="py-4 px-5 text-xs text-slate-600">
                        {leave.leaveType === "unpaid" ? (
                          <span className="text-slate-500">Unlimited</span>
                        ) : (
                          <span className="font-bold text-slate-800">
                            {leave.employee?.leaveBalance?.[leave.leaveType] ?? 0} days
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() =>
                              setReviewModalState({
                                isOpen: true,
                                leaveRequest: leave,
                                actionType: "approve",
                              })
                            }
                            className="px-3 py-1.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-sm transition-all"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() =>
                              setReviewModalState({
                                isOpen: true,
                                leaveRequest: leave,
                                actionType: "reject",
                              })
                            }
                            className="px-3 py-1.5 text-xs font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 rounded-lg transition-all"
                          >
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 2: My Personal Leaves (Employee & Manager) */}
      {activeTab === "my_leaves" && user?.role !== "owner" && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-200/80 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">My Leave History</h2>
              <p className="text-xs text-slate-500">
                Track status of your applications and manage pending requests
              </p>
            </div>
            <button
              onClick={() => setIsApplyModalOpen(true)}
              className="text-xs font-semibold text-brand-600 hover:text-brand-700 hover:underline flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Apply New
            </button>
          </div>

          {myLeaves.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-sm">
              <FileText className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="font-semibold text-slate-700">No leave applications yet</p>
              <p className="text-xs text-slate-400 mt-1">Click "Apply for Leave" above to submit your first request.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50/70 text-slate-500 text-xs uppercase font-semibold border-b border-slate-200/80">
                  <tr>
                    <th className="py-3.5 px-5">Type</th>
                    <th className="py-3.5 px-5">Working Days</th>
                    <th className="py-3.5 px-5">Dates Range</th>
                    <th className="py-3.5 px-5">Reason</th>
                    <th className="py-3.5 px-5">Supervisor</th>
                    <th className="py-3.5 px-5">Status</th>
                    <th className="py-3.5 px-5">Comments</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {myLeaves.map((leave) => (
                    <tr key={leave._id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-4 px-5">
                        <span className="capitalize font-semibold text-xs px-2.5 py-1 rounded-md bg-slate-100 text-slate-700">
                          {leave.leaveType}
                        </span>
                      </td>
                      <td className="py-4 px-5 font-semibold text-slate-800">
                        {leave.totalDays} day(s)
                      </td>
                      <td className="py-4 px-5 text-xs text-slate-600">
                        <div>{new Date(leave.startDate).toLocaleDateString()}</div>
                        <div className="text-slate-400">to {new Date(leave.endDate).toLocaleDateString()}</div>
                      </td>
                      <td className="py-4 px-5 text-slate-700 max-w-xs truncate" title={leave.reason}>
                        {leave.reason}
                      </td>
                      <td className="py-4 px-5 text-xs">
                        <div className="font-medium text-slate-800">{leave.approver?.name || "N/A"}</div>
                        <div className="text-slate-400 capitalize">{leave.approver?.role}</div>
                      </td>
                      <td className="py-4 px-5">{getStatusBadge(leave.status)}</td>
                      <td className="py-4 px-5 text-xs text-slate-500 max-w-xs truncate">
                        {leave.comments || "—"}
                      </td>
                      <td className="py-4 px-5 text-right">
                        {leave.status === "pending" && (
                          <button
                            onClick={() => handleCancelLeave(leave._id)}
                            className="text-xs font-semibold text-rose-600 hover:text-rose-800 bg-rose-50 hover:bg-rose-100 px-2.5 py-1 rounded-lg transition-colors border border-rose-200"
                          >
                            Cancel
                          </button>
                        )}
                        {leave.status === "approved" && (
                          <button
                            onClick={() => handleCancelLeave(leave._id)}
                            title="Cancelling an approved leave refunds your balance"
                            className="text-xs font-medium text-slate-500 hover:text-rose-600 underline"
                          >
                            Cancel & Refund
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Subordinates Leaves History (Manager & Owner) */}
      {activeTab === "subordinate_history" && (user?.role === "manager" || user?.role === "owner") && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-200/80 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {user?.role === "owner" ? "Direct Subordinates Leaves History" : "Team Members Leave History"}
              </h2>
              <p className="text-xs text-slate-500">Record of all processed and pending team applications</p>
            </div>
          </div>

          {subordinateLeaves.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-sm">
              <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="font-semibold text-slate-700">No team leave history recorded</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50/70 text-slate-500 text-xs uppercase font-semibold border-b border-slate-200/80">
                  <tr>
                    <th className="py-3.5 px-5">Team Member</th>
                    <th className="py-3.5 px-5">Type</th>
                    <th className="py-3.5 px-5">Business Days</th>
                    <th className="py-3.5 px-5">Dates Range</th>
                    <th className="py-3.5 px-5">Reason</th>
                    <th className="py-3.5 px-5">Status</th>
                    <th className="py-3.5 px-5">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {subordinateLeaves.map((leave) => (
                    <tr key={leave._id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-4 px-5">
                        <div className="font-semibold text-slate-800">{leave.employee?.name}</div>
                        <div className="text-xs text-slate-400">{leave.employee?.email}</div>
                      </td>
                      <td className="py-4 px-5">
                        <span className="capitalize font-semibold text-xs px-2.5 py-1 rounded-md bg-slate-100 text-slate-700">
                          {leave.leaveType}
                        </span>
                      </td>
                      <td className="py-4 px-5 font-semibold text-slate-800">
                        {leave.totalDays} day(s)
                      </td>
                      <td className="py-4 px-5 text-xs text-slate-600">
                        <div>{new Date(leave.startDate).toLocaleDateString()}</div>
                        <div className="text-slate-400">to {new Date(leave.endDate).toLocaleDateString()}</div>
                      </td>
                      <td className="py-4 px-5 text-slate-700 max-w-xs truncate" title={leave.reason}>
                        {leave.reason}
                      </td>
                      <td className="py-4 px-5">{getStatusBadge(leave.status)}</td>
                      <td className="py-4 px-5 text-xs text-slate-500 max-w-xs truncate">
                        {leave.comments || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Organization Wide Leaves (Owner Only) */}
      {activeTab === "all_org_leaves" && user?.role === "owner" && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-200/80 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Organization-Wide Leave Ledger</h2>
              <p className="text-xs text-slate-500">Complete audit log of all leaves across all company staff</p>
            </div>
          </div>

          {allOrgLeaves.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-sm">
              <FileText className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="font-semibold text-slate-700">No organization leaves found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50/70 text-slate-500 text-xs uppercase font-semibold border-b border-slate-200/80">
                  <tr>
                    <th className="py-3.5 px-5">Employee / Manager</th>
                    <th className="py-3.5 px-5">Role</th>
                    <th className="py-3.5 px-5">Leave Type</th>
                    <th className="py-3.5 px-5">Working Days</th>
                    <th className="py-3.5 px-5">Dates</th>
                    <th className="py-3.5 px-5">Assigned Approver</th>
                    <th className="py-3.5 px-5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {allOrgLeaves.map((leave) => (
                    <tr key={leave._id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-4 px-5">
                        <div className="font-semibold text-slate-800">{leave.employee?.name}</div>
                        <div className="text-xs text-slate-400">{leave.employee?.email}</div>
                      </td>
                      <td className="py-4 px-5">
                        <span className="capitalize text-xs font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
                          {leave.employee?.role}
                        </span>
                      </td>
                      <td className="py-4 px-5">
                        <span className="capitalize font-semibold text-xs px-2.5 py-1 rounded-md bg-slate-100 text-slate-700">
                          {leave.leaveType}
                        </span>
                      </td>
                      <td className="py-4 px-5 font-semibold text-slate-800">
                        {leave.totalDays} day(s)
                      </td>
                      <td className="py-4 px-5 text-xs text-slate-600">
                        <div>{new Date(leave.startDate).toLocaleDateString()}</div>
                        <div className="text-slate-400">to {new Date(leave.endDate).toLocaleDateString()}</div>
                      </td>
                      <td className="py-4 px-5 text-xs text-slate-700">
                        {leave.approver?.name || "N/A"}
                      </td>
                      <td className="py-4 px-5">{getStatusBadge(leave.status)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 5: Company Staff Directory (Owner Only) */}
      {activeTab === "company_directory" && user?.role === "owner" && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-200/80">
            <h2 className="text-base font-bold text-slate-900">Company Staff Directory & Balances</h2>
            <p className="text-xs text-slate-500">
              View all staff members, their hierarchy chains, and real-time leave balances
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/70 text-slate-500 text-xs uppercase font-semibold border-b border-slate-200/80">
                <tr>
                  <th className="py-3.5 px-5">Staff Member</th>
                  <th className="py-3.5 px-5">Role</th>
                  <th className="py-3.5 px-5">Reports To</th>
                  <th className="py-3.5 px-5">Casual</th>
                  <th className="py-3.5 px-5">Sick</th>
                  <th className="py-3.5 px-5">Earned</th>
                  <th className="py-3.5 px-5">Joined Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {companyUsers.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-4 px-5">
                      <div className="font-semibold text-slate-800">{u.name}</div>
                      <div className="text-xs text-slate-400">{u.email}</div>
                    </td>
                    <td className="py-4 px-5">
                      <span
                        className={`text-xs px-2.5 py-0.5 rounded-full font-semibold border capitalize ${
                          u.role === "owner"
                            ? "bg-purple-50 text-purple-700 border-purple-200"
                            : u.role === "manager"
                            ? "bg-blue-50 text-blue-700 border-blue-200"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200"
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-xs text-slate-600">
                      {u.reportsTo ? (
                        <span>
                          {u.reportsTo.name} ({u.reportsTo.role})
                        </span>
                      ) : (
                        <span className="text-slate-400 italic">None (Top Level)</span>
                      )}
                    </td>
                    <td className="py-4 px-5 font-semibold text-slate-800">{u.leaveBalance?.casual ?? 12} d</td>
                    <td className="py-4 px-5 font-semibold text-slate-800">{u.leaveBalance?.sick ?? 8} d</td>
                    <td className="py-4 px-5 font-semibold text-slate-800">{u.leaveBalance?.earned ?? 15} d</td>
                    <td className="py-4 px-5 text-xs text-slate-500">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Apply Leave Modal */}
      <ApplyLeaveModal
        isOpen={isApplyModalOpen}
        onClose={() => setIsApplyModalOpen(false)}
        onSuccess={(msg) => {
          showNotification(msg);
          fetchDashboardData();
        }}
        leaveBalance={user?.leaveBalance}
      />

      {/* Review Modal (Approve / Reject) */}
      <ReviewModal
        isOpen={reviewModalState.isOpen}
        onClose={() =>
          setReviewModalState({ isOpen: false, leaveRequest: null, actionType: "approve" })
        }
        onSuccess={(msg) => {
          showNotification(msg);
          fetchDashboardData();
        }}
        leaveRequest={reviewModalState.leaveRequest}
        actionType={reviewModalState.actionType}
      />
    </div>
  );
}
