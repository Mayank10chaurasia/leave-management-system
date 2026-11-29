const express = require("express");
const { protect, restrictTo } = require("../middleware/auth");
const {
  applyLeave,
  getMyLeaves,
  getPendingApprovals,
  getSubordinatesLeaves,
  getAllOrganizationLeaves,
  approveLeave,
  rejectLeave,
  cancelLeave,
  getStats,
} = require("../controllers/leaveController");

const router = express.Router();

// All routes require authentication
router.use(protect);

// General Stats
router.get("/stats", getStats);

// Employee & Manager: Apply and see personal leaves
router.post("/", restrictTo("employee", "manager"), applyLeave);
router.get("/my", getMyLeaves);
router.put("/:id/cancel", cancelLeave);

// Manager & Owner: Review and manage subordinate leaves
router.get("/pending", restrictTo("manager", "owner"), getPendingApprovals);
router.get("/subordinates", restrictTo("manager", "owner"), getSubordinatesLeaves);
router.put("/:id/approve", restrictTo("manager", "owner"), approveLeave);
router.put("/:id/reject", restrictTo("manager", "owner"), rejectLeave);

// Owner: Full organization view
router.get("/all", restrictTo("owner"), getAllOrganizationLeaves);

module.exports = router;
