const express = require("express");
const router = express.Router();

const { getImageByGrid, saveImageData } = require("../controllers/imageController");
const Image = require("../models/Image");


// ✅ SAVE ROUTE
router.post("/save", saveImageData);


// ✅ GET ALL GRIDS (LATEST)
router.get("/", async (req, res) => {
  try {
    const images = await Image.find().sort({ uploadedAt: -1 });

    const latestGridData = {};

    images.forEach(item => {
      if (!latestGridData[item.gridId]) {
        latestGridData[item.gridId] = item;
      }
    });

    res.json(Object.values(latestGridData));

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// ✅ STATS ROUTE (MUST BE BEFORE :gridId)
router.get("/stats", async (req, res) => {
  try {
    const images = await Image.find().sort({ uploadedAt: -1 });

    const latest = {};

    images.forEach(item => {
      if (!latest[item.gridId]) {
        latest[item.gridId] = item;
      }
    });

    const data = Object.values(latest);

    const total = 25; // ✅ FIXED
    const suspicious = data.filter(d => d.status === "Suspicious 🚨").length;
    const safe = total - suspicious;

    res.json({
      total,
      suspicious,
      safe
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ✅ HISTORY ROUTE (ALSO BEFORE :gridId)
router.get("/history/:gridId", async (req, res) => {
  try {
    const { gridId } = req.params;

    const images = await Image.find({ gridId }).sort({ uploadedAt: 1 });

    res.json(images);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


// ❗ ALWAYS KEEP THIS LAST
router.get("/:gridId", getImageByGrid);


module.exports = router;