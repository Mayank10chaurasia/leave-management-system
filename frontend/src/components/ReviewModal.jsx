import React, { useState } from "react";
import axios from "axios";
import { API_URL } from "../context/AuthContext";
import { X, CheckCircle2, XCircle, AlertCircle } from "lucide-react";

export default function ReviewModal({ isOpen, onClose, onSuccess, leaveRequest, actionType }) {
  const [comments, setComments] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen || !leaveRequest) return null;

  const isApprove = actionType === "approve";

  const handleReview = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint = `${API_URL}/leaves/${leaveRequest._id}/${actionType}`;
      const res = await axios.put(endpoint, { comments });

      if (res.data.success) {
        onSuccess(res.data.message || `Leave application ${isApprove ? "approved" : "rejected"}!`);
        onClose();
      }
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${actionType} leave.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        <div
          className={`px-6 py-4 border-b flex items-center justify-between ${
            isApprove ? "bg-emerald-50/70 border-emerald-100" : "bg-rose-50/70 border-rose-100"
          }`}
        >
          <div className="flex items-center gap-2">
            {isApprove ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            ) : (
              <XCircle className="w-5 h-5 text-rose-600" />
            )}
            <h3 className="text-base font-bold text-slate-900">
              {isApprove ? "Approve Leave Application" : "Reject Leave Application"}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleReview} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 text-xs space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-500">Applicant:</span>
              <span className="font-semibold text-slate-800">{leaveRequest.employee?.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Leave Type:</span>
              <span className="font-semibold text-slate-800 capitalize">{leaveRequest.leaveType}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Total Business Days:</span>
              <span className="font-semibold text-brand-700">{leaveRequest.totalDays} day(s)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Reason:</span>
              <span className="font-medium text-slate-700 italic">"{leaveRequest.reason}"</span>
            </div>
            {isApprove && leaveRequest.leaveType !== "unpaid" && (
              <div className="pt-1.5 border-t border-slate-200 text-slate-600">
                <span>
                  Remaining balance ({leaveRequest.leaveType}):{" "}
                  <strong>
                    {leaveRequest.employee?.leaveBalance?.[leaveRequest.leaveType] ?? 0} days
                  </strong>
                  {" → will deduct "}{leaveRequest.totalDays} days upon approval.
                </span>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
              Reviewer Comments / Remarks
            </label>
            <textarea
              rows={3}
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              placeholder={isApprove ? "Optional approval note..." : "Reason for rejection..."}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            ></textarea>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-semibold text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`px-5 py-2 text-sm font-semibold text-white rounded-xl shadow-md transition-all ${
                isApprove
                  ? "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20"
                  : "bg-rose-600 hover:bg-rose-700 shadow-rose-500/20"
              }`}
            >
              {loading ? "Processing..." : isApprove ? "Confirm Approval" : "Confirm Rejection"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
