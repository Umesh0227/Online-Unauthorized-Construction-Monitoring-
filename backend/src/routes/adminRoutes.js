const express = require("express");
const router = express.Router();
const {
  createOfficer,
  getAllUsers,
  deleteUser,
  toggleUserStatus,
} = require("../controllers/adminController");
const { protect, adminOnly } = require("../middleware/auth");

// All routes below require valid JWT + admin role
router.use(protect, adminOnly);

// GET  /api/admin/users       — list all officers
router.get("/users", getAllUsers);

// POST /api/admin/users       — create officer
router.post("/users", createOfficer);

// DELETE /api/admin/users/:id — delete officer
router.delete("/users/:id", deleteUser);

// PATCH /api/admin/users/:id/toggle — toggle active status
router.patch("/users/:id/toggle", toggleUserStatus);

module.exports = router;
