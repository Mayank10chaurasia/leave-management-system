import React, { useState, useMemo } from "react";
import axios from "axios";
import { API_URL } from "../context/AuthContext";
import { X, Calendar, Clock, AlertCircle, CheckCircle2 } from "lucide-react";

export default function ApplyLeaveModal({ isOpen, onClose, onSuccess, leaveBalance }) {
  const [leaveType, setLeaveType] = useState("casual");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Business days calculation excluding Sat & Sun
  const businessDays = useMemo(() => {
    if (!startDate || !endDate) return 0;
    const start = new Date(startDate);
    const end = new Date(endDate);
    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);
    if (start > end) return 0;

    let count = 0;
    const cur = new Date(start);
    while (cur <= end) {
      const day = cur.getDay();
      if (day !== 0 && day !== 6) {
        count++;
      }
      cur.setDate(cur.getDate() + 1);
    }
    return count;
  }, [startDate, endDate]);

  const currentBalance = leaveBalance ? leaveBalance[leaveType] ?? 0 : 0;
  const hasInsufficientBalance = leaveType !== "unpaid" && businessDays > currentBalance;

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (businessDays <= 0) {
      setError("Selected dates must include at least one business working day (Mon-Fri).");
      return;
    }

    if (hasInsufficientBalance) {
      setError(
        `Insufficient ${leaveType} leave balance. You have ${currentBalance} day(s), but requested ${businessDays} business day(s).`
      );
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(`${API_URL}/leaves`, {
        leaveType,
        startDate,
        endDate,
        reason,
      });

      if (res.data.success) {
        onSuccess(res.data.message || "Leave application submitted successfully!");
        onClose();
      }
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit leave application.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Apply for Leave</h3>
            <p className="text-xs text-slate-500">Business days exclude weekends automatically</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Leave Type
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { type: "casual", label: "Casual", bal: leaveBalance?.casual },
                { type: "sick", label: "Sick", bal: leaveBalance?.sick },
                { type: "earned", label: "Earned", bal: leaveBalance?.earned },
                { type: "unpaid", label: "Unpaid", bal: "∞" },
              ].map((item) => (
                <button
                  key={item.type}
                  type="button"
                  onClick={() => setLeaveType(item.type)}
                  className={`p-2.5 rounded-xl border text-left transition-all ${
                    leaveType === item.type
                      ? "border-brand-600 bg-brand-50/80 text-brand-900 ring-1 ring-brand-500"
                      : "border-slate-200 bg-slate-50/50 hover:bg-slate-100 text-slate-700"
                  }`}
                >
                  <div className="text-xs font-bold capitalize">{item.label}</div>
                  <div className="text-[11px] text-slate-500">
                    {item.type === "unpaid" ? "Unlimited" : `${item.bal ?? 0} left`}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                Start Date
              </label>
              <div className="relative">
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
                End Date
              </label>
              <div className="relative">
                <input
                  type="date"
                  required
                  min={startDate}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
                />
              </div>
            </div>
          </div>

          {/* Working days counter callout */}
          {startDate && endDate && (
            <div
              className={`p-3 rounded-xl border flex items-center justify-between text-xs ${
                hasInsufficientBalance
                  ? "bg-rose-50 border-rose-200 text-rose-800"
                  : "bg-indigo-50/70 border-indigo-200 text-indigo-900"
              }`}
            >
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>
                  Total Working Days (excluding weekends): <strong>{businessDays}</strong>
                </span>
              </div>
              <div className="text-right font-medium">
                {leaveType !== "unpaid" && (
                  <span>
                    Balance after: {currentBalance - businessDays}
                  </span>
                )}
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Reason for Leave
            </label>
            <textarea
              required
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Attending a family event / Personal medical consultation..."
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            ></textarea>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || hasInsufficientBalance || businessDays <= 0}
              className="px-5 py-2 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-md shadow-brand-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Submitting..." : "Submit Leave Request"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
