const mongoose = require("mongoose");

const imageSchema = new mongoose.Schema({
  gridId: String,
  imageUrl: String,        // T2 — the annotated "after" image shown to the user
  t1ImageUrl: String,      // T1 — the "before" image (stored on second save for comparison)
  localPath: String,
  status: {
    type: String,
    default: "No Issue"
  },
  // AI model result fields (populated when a detection is made)
  confidence: {
    type: Number,
    default: null
  },
  changeType: {
    type: String,
    default: null
  },
  bbox: {
    x_min: Number,
    y_min: Number,
    x_max: Number,
    y_max: Number
  },
  uploadedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Image", imageSchema);