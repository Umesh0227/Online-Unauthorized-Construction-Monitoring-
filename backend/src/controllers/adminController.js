const User = require("../models/User");

// @route  POST /api/admin/users
// @access Admin only
const createOfficer = async (req, res) => {
  try {
    const { name, email, password, department, employeeId } = req.body;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Name, email, and password are required." });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res
        .status(409)
        .json({ message: "An account with this email already exists." });
    }

    const officer = await User.create({
      name,
      email,
      password,
      role: "officer",
      department: department || "",
      employeeId: employeeId || "",
    });

    res.status(201).json({
      message: "Officer account created successfully.",
      user: {
        id: officer._id,
        name: officer.name,
        email: officer.email,
        role: officer.role,
        department: officer.department,
        employeeId: officer.employeeId,
        isActive: officer.isActive,
        createdAt: officer.createdAt,
      },
    });
  } catch (err) {
    console.error("Create officer error:", err);
    res.status(500).json({ message: "Server error while creating officer." });
  }
};

// @route  GET /api/admin/users
// @access Admin only
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: "officer" })
      .select("-password")
      .sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    console.error("Get all users error:", err);
    res.status(500).json({ message: "Server error fetching users." });
  }
};

// @route  DELETE /api/admin/users/:id
// @access Admin only
const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    if (user.role === "admin") {
      return res
        .status(403)
        .json({ message: "Cannot delete an admin account." });
    }

    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "Officer account deleted successfully." });
  } catch (err) {
    console.error("Delete user error:", err);
    res.status(500).json({ message: "Server error while deleting user." });
  }
};

// @route  PATCH /api/admin/users/:id/toggle
// @access Admin only
const toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found." });
    if (user.role === "admin")
      return res.status(403).json({ message: "Cannot modify admin account." });

    user.isActive = !user.isActive;
    await user.save();
    res.json({
      message: `Account ${user.isActive ? "activated" : "deactivated"} successfully.`,
      isActive: user.isActive,
    });
  } catch (err) {
    console.error("Toggle status error:", err);
    res.status(500).json({ message: "Server error." });
  }
};

module.exports = { createOfficer, getAllUsers, deleteUser, toggleUserStatus };
