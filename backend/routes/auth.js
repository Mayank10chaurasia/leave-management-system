const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { protect } = require("../middleware/auth");

const router = express.Router();

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || "default_jwt_secret", {
    expiresIn: process.env.JWT_EXPIRE || "30d",
  });
};

// @desc    Get supervisors for dropdown during registration (Public)
// @route   GET /api/auth/supervisors?role=manager (for employee) or ?role=owner (for manager)
router.get("/supervisors", async (req, res) => {
  try {
    const { role } = req.query;
    if (!role || !["manager", "owner"].includes(role)) {
      return res.status(400).json({ message: "Invalid supervisor role query. Must be manager or owner." });
    }

    const supervisors = await User.find({ role }).select("name email role");
    res.json({ success: true, supervisors });
  } catch (error) {
    console.error("Supervisors fetch error:", error);
    res.status(500).json({ message: "Server error fetching supervisors" });
  }
});

// @desc    Register new user
// @route   POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role, reportsTo } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: "Please provide all required fields" });
    }

    if (!["employee", "manager", "owner"].includes(role)) {
      return res.status(400).json({ message: "Invalid role selected" });
    }

    // Check if user already exists
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "Email is already registered" });
    }

    // Validation for reportsTo
    if (role === "employee" || role === "manager") {
      if (!reportsTo) {
        return res.status(400).json({
          message:
            role === "employee"
              ? "Please select your Manager"
              : "Please select an Owner",
        });
      }

      const supervisor = await User.findById(reportsTo);
      if (!supervisor) {
        return res.status(400).json({ message: "Selected supervisor was not found" });
      }

      if (role === "employee" && supervisor.role !== "manager") {
        return res.status(400).json({ message: "Employees must report to a Manager" });
      }
      if (role === "manager" && supervisor.role !== "owner") {
        return res.status(400).json({ message: "Managers must report to an Owner" });
      }
    }

    // Owner should not have reportsTo
    if (role === "owner" && reportsTo) {
      return res.status(400).json({ message: "Owner cannot report to anyone" });
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
      reportsTo: role === "owner" ? null : reportsTo,
    });

    const token = generateToken(user._id);
    const populatedUser = await User.findById(user._id).select("-password").populate("reportsTo", "name email role");

    res.status(201).json({
      success: true,
      token,
      user: populatedUser,
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ message: "Server error during registration", error: error.message });
  }
});

// @desc    Login
// @route   POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Please provide email and password" });
    }

    const user = await User.findOne({ email }).select("+password").populate("reportsTo", "name email role");
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      token,
      user: {
        _id: user._id,
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        leaveBalance: user.leaveBalance,
        reportsTo: user.reportsTo,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error during login" });
  }
});

// @desc    Get current logged in user
// @route   GET /api/auth/me
router.get("/me", protect, async (req, res) => {
  res.json({
    success: true,
    user: req.user,
  });
});

// @desc    Get all users (for management / team directory)
// @route   GET /api/auth/users
router.get("/users", protect, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === "manager") {
      // Manager can see their subordinates
      query = { reportsTo: req.user._id };
    } else if (req.user.role !== "owner") {
      return res.status(403).json({ message: "Not authorized to view users" });
    }
    const users = await User.find(query).select("-password").populate("reportsTo", "name email role");
    res.json({ success: true, users });
  } catch (error) {
    console.error("Fetch users error:", error);
    res.status(500).json({ message: "Server error fetching users" });
  }
});

module.exports = router;
