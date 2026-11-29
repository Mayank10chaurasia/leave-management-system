const Leave = require("../models/Leave");
const User = require("../models/User");

// Helper: Calculate business days excluding Saturdays & Sundays
exports.calculateBusinessDays = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);

  if (start > end) return 0;

  let count = 0;
  const current = new Date(start);
  while (current <= end) {
    const day = current.getDay();
    if (day !== 0 && day !== 6) {
      count++;
    }
    current.setDate(current.getDate() + 1);
  }
  return count;
};

// @desc    Apply for Leave
// @route   POST /api/leaves
// @access  Private (Employee & Manager)
exports.applyLeave = async (req, res) => {
  try {
    const { leaveType, startDate, endDate, reason } = req.body;

    if (!leaveType || !startDate || !endDate || !reason) {
      return res.status(400).json({ message: "Please provide all required fields" });
    }

    const validTypes = ["sick", "casual", "earned", "unpaid"];
    if (!validTypes.includes(leaveType)) {
      return res.status(400).json({ message: "Invalid leave type" });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({ message: "Invalid date format" });
    }

    if (start > end) {
      return res.status(400).json({ message: "Start date must be before or equal to end date" });
    }

    const totalDays = exports.calculateBusinessDays(start, end);
    if (totalDays === 0) {
      return res.status(400).json({ message: "Leave duration contains no working business days (weekends only)" });
    }

    const user = await User.findById(req.user._id);

    // Check approver
    if (!user.reportsTo) {
      if (user.role === "owner") {
        return res.status(400).json({ message: "Organization owner does not need to submit leave requests" });
      }
      return res.status(400).json({ message: "No supervisor assigned. Please contact your administrator." });
    }

    // Check leave balance sufficiency
    if (leaveType !== "unpaid") {
      const currentBalance = user.leaveBalance[leaveType] || 0;
      if (currentBalance < totalDays) {
        return res.status(400).json({
          message: `Insufficient ${leaveType} leave balance. Available: ${currentBalance} day(s), Requested: ${totalDays} business day(s).`,
        });
      }
    }

    // Check for overlapping pending or approved leaves
    const overlapping = await Leave.findOne({
      employee: user._id,
      status: { $in: ["pending", "approved"] },
      $or: [
        { startDate: { $lte: end }, endDate: { $gte: start } },
      ],
    });

    if (overlapping) {
      return res.status(400).json({
        message: "You already have a pending or approved leave request overlapping this date range",
      });
    }

    const leave = await Leave.create({
      employee: user._id,
      approver: user.reportsTo,
      leaveType,
      startDate: start,
      endDate: end,
      totalDays,
      reason,
      status: "pending",
    });

    const populatedLeave = await Leave.findById(leave._id)
      .populate("employee", "name email role leaveBalance")
      .populate("approver", "name email role");

    res.status(201).json({
      success: true,
      message: "Leave application submitted successfully",
      leave: populatedLeave,
    });
  } catch (error) {
    console.error("Apply leave error:", error);
    res.status(500).json({ message: "Server error while applying for leave", error: error.message });
  }
};

// @desc    Get current user's leaves
// @route   GET /api/leaves/my
// @access  Private
exports.getMyLeaves = async (req, res) => {
  try {
    const leaves = await Leave.find({ employee: req.user._id })
      .populate("approver", "name email role")
      .populate("reviewedBy", "name email role")
      .sort({ createdAt: -1 });

    res.json({ success: true, leaves });
  } catch (error) {
    console.error("Get my leaves error:", error);
    res.status(500).json({ message: "Server error fetching leave requests" });
  }
};

// @desc    Get pending leave requests awaiting current user's approval
// @route   GET /api/leaves/pending
// @access  Private (Manager & Owner)
exports.getPendingApprovals = async (req, res) => {
  try {
    const leaves = await Leave.find({
      approver: req.user._id,
      status: "pending",
    })
      .populate("employee", "name email role leaveBalance")
      .sort({ createdAt: -1 });

    res.json({ success: true, leaves });
  } catch (error) {
    console.error("Get pending leaves error:", error);
    res.status(500).json({ message: "Server error fetching pending approvals" });
  }
};

// @desc    Get all subordinates' leaves history (pending, approved, rejected, cancelled)
// @route   GET /api/leaves/subordinates
// @access  Private (Manager & Owner)
exports.getSubordinatesLeaves = async (req, res) => {
  try {
    const leaves = await Leave.find({ approver: req.user._id })
      .populate("employee", "name email role leaveBalance")
      .populate("reviewedBy", "name email role")
      .sort({ createdAt: -1 });

    res.json({ success: true, leaves });
  } catch (error) {
    console.error("Get subordinate leaves error:", error);
    res.status(500).json({ message: "Server error fetching subordinate leaves" });
  }
};

// @desc    Get all organization leaves (Owner only)
// @route   GET /api/leaves/all
// @access  Private (Owner)
exports.getAllOrganizationLeaves = async (req, res) => {
  try {
    const leaves = await Leave.find()
      .populate("employee", "name email role leaveBalance reportsTo")
      .populate("approver", "name email role")
      .populate("reviewedBy", "name email role")
      .sort({ createdAt: -1 });

    res.json({ success: true, leaves });
  } catch (error) {
    console.error("Get all organization leaves error:", error);
    res.status(500).json({ message: "Server error fetching organization leaves" });
  }
};

// @desc    Approve a leave request
// @route   PUT /api/leaves/:id/approve
// @access  Private (Manager & Owner)
exports.approveLeave = async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) {
      return res.status(404).json({ message: "Leave application not found" });
    }

    // Only designated approver or owner can approve
    const isApprover = leave.approver.toString() === req.user._id.toString();
    const isOwner = req.user.role === "owner";

    if (!isApprover && !isOwner) {
      return res.status(403).json({ message: "Not authorized to approve this leave request" });
    }

    if (leave.status !== "pending") {
      return res.status(400).json({ message: `Leave is already ${leave.status}` });
    }

    const employee = await User.findById(leave.employee);
    if (!employee) {
      return res.status(404).json({ message: "Applicant employee record not found" });
    }

    // Deduct leave balance upon approval
    if (leave.leaveType !== "unpaid") {
      const balance = employee.leaveBalance[leave.leaveType] || 0;
      if (balance < leave.totalDays) {
        return res.status(400).json({
          message: `Cannot approve: Employee now has insufficient balance (${balance} days available, ${leave.totalDays} required).`,
        });
      }
      employee.leaveBalance[leave.leaveType] -= leave.totalDays;
      await employee.save();
    }

    leave.status = "approved";
    leave.reviewedBy = req.user._id;
    leave.reviewedAt = new Date();
    leave.comments = req.body.comments || "Approved";
    await leave.save();

    const updatedLeave = await Leave.findById(leave._id)
      .populate("employee", "name email role leaveBalance")
      .populate("approver", "name email role")
      .populate("reviewedBy", "name email role");

    res.json({
      success: true,
      message: "Leave application approved successfully",
      leave: updatedLeave,
    });
  } catch (error) {
    console.error("Approve leave error:", error);
    res.status(500).json({ message: "Server error approving leave", error: error.message });
  }
};

// @desc    Reject a leave request
// @route   PUT /api/leaves/:id/reject
// @access  Private (Manager & Owner)
exports.rejectLeave = async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) {
      return res.status(404).json({ message: "Leave application not found" });
    }

    const isApprover = leave.approver.toString() === req.user._id.toString();
    const isOwner = req.user.role === "owner";

    if (!isApprover && !isOwner) {
      return res.status(403).json({ message: "Not authorized to review this leave request" });
    }

    if (leave.status !== "pending") {
      return res.status(400).json({ message: `Leave is already ${leave.status}` });
    }

    leave.status = "rejected";
    leave.reviewedBy = req.user._id;
    leave.reviewedAt = new Date();
    leave.comments = req.body.comments || "Rejected";
    await leave.save();

    const updatedLeave = await Leave.findById(leave._id)
      .populate("employee", "name email role leaveBalance")
      .populate("approver", "name email role")
      .populate("reviewedBy", "name email role");

    res.json({
      success: true,
      message: "Leave application rejected",
      leave: updatedLeave,
    });
  } catch (error) {
    console.error("Reject leave error:", error);
    res.status(500).json({ message: "Server error rejecting leave", error: error.message });
  }
};

// @desc    Cancel a leave request (by applicant)
// @route   PUT /api/leaves/:id/cancel
// @access  Private
exports.cancelLeave = async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id);
    if (!leave) {
      return res.status(404).json({ message: "Leave application not found" });
    }

    if (leave.employee.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You can only cancel your own leave requests" });
    }

    if (["cancelled", "rejected"].includes(leave.status)) {
      return res.status(400).json({ message: `Leave request is already ${leave.status}` });
    }

    // If leave was already approved, refund the deducted balance
    if (leave.status === "approved" && leave.leaveType !== "unpaid") {
      const employee = await User.findById(leave.employee);
      if (employee) {
        employee.leaveBalance[leave.leaveType] += leave.totalDays;
        await employee.save();
      }
    }

    leave.status = "cancelled";
    await leave.save();

    res.json({
      success: true,
      message: "Leave application cancelled successfully",
      leave,
    });
  } catch (error) {
    console.error("Cancel leave error:", error);
    res.status(500).json({ message: "Server error cancelling leave", error: error.message });
  }
};

// @desc    Dashboard Summary & Leave Statistics
// @route   GET /api/leaves/stats
// @access  Private
exports.getStats = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    // Personal leave statistics
    const myTotal = await Leave.countDocuments({ employee: user._id });
    const myPending = await Leave.countDocuments({ employee: user._id, status: "pending" });
    const myApproved = await Leave.countDocuments({ employee: user._id, status: "approved" });
    const myRejected = await Leave.countDocuments({ employee: user._id, status: "rejected" });

    let managerStats = null;
    if (user.role === "manager" || user.role === "owner") {
      const teamPending = await Leave.countDocuments({ approver: user._id, status: "pending" });
      const teamApproved = await Leave.countDocuments({ approver: user._id, status: "approved" });
      const teamRejected = await Leave.countDocuments({ approver: user._id, status: "rejected" });
      const teamTotal = await Leave.countDocuments({ approver: user._id });
      managerStats = { teamPending, teamApproved, teamRejected, teamTotal };
    }

    let ownerStats = null;
    if (user.role === "owner") {
      const totalEmployees = await User.countDocuments({ role: "employee" });
      const totalManagers = await User.countDocuments({ role: "manager" });
      const orgPending = await Leave.countDocuments({ status: "pending" });
      const orgApproved = await Leave.countDocuments({ status: "approved" });
      ownerStats = { totalEmployees, totalManagers, orgPending, orgApproved };
    }

    res.json({
      success: true,
      leaveBalance: user.leaveBalance,
      myStats: {
        total: myTotal,
        pending: myPending,
        approved: myApproved,
        rejected: myRejected,
      },
      managerStats,
      ownerStats,
    });
  } catch (error) {
    console.error("Stats error:", error);
    res.status(500).json({ message: "Server error generating statistics" });
  }
};
