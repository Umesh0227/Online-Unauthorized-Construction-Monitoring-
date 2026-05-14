const User = require("../models/User");

const seedAdmin = async () => {
  try {
    const adminExists = await User.findOne({ role: "admin" });

    if (!adminExists) {
      await User.create({
        name: "System Administrator",
        email: "admin@gridwatch.gov.in",
        password: "Admin@2026",
        role: "admin",
        department: "Ministry of Infrastructure",
        employeeId: "GW-ADMIN-001",
      });
      console.log("✅ Default admin account seeded: admin@gridwatch.gov.in");
    } else {
      console.log("ℹ️  Admin account already exists. Skipping seed.");
    }
  } catch (err) {
    console.error("❌ Error seeding admin:", err.message);
  }
};

module.exports = seedAdmin;
