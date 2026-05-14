const Image = require("../models/Image");
const axios = require("axios");
const fs = require("fs");
const path = require("path");

// URL of the Python AI microservice
const AI_SERVICE_URL = "http://localhost:8000";

exports.getImageByGrid = async (req, res) => {
  try {
    const { gridId } = req.params;

    const image = await Image.findOne({ gridId }).sort({ uploadedAt: -1 });

    if (!image) {
      return res.json({
        gridId,
        status: "No Data",
        imageUrl: null
      });
    }

    res.json({
      gridId,
      status: image.status,
      imageUrl: image.imageUrl,
      t1ImageUrl: image.t1ImageUrl || null,
      confidence: image.confidence,
      changeType: image.changeType,
      bbox: image.bbox
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// helper to download image locally
const downloadImage = async (url, filepath) => {
  const res = await axios.get(url, { responseType: "arraybuffer" });
  fs.writeFileSync(filepath, res.data);
};

exports.saveImageData = async (req, res) => {
  try {
    const { gridId, lat, lng } = req.body;
    console.log(`\n🔷 SAVE called for grid: ${gridId} | lat: ${lat}, lng: ${lng}`);

    if (!lat || !lng) {
      return res.status(400).json({ error: "lat and lng are required to fetch satellite image" });
    }

    const uploadDir = path.join(__dirname, "../uploads");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // Check if a previous record exists to determine T1 vs T2
    const existing = await Image.findOne({ gridId }).sort({ uploadedAt: -1 });
    const isFirstSave = !existing || !existing.localPath;
    console.log(`🗄️  Existing record: ${!!existing} | isFirstSave: ${isFirstSave}`);

    // Use different time periods: T1 = 2020 (older), T2 = 2023 (recent)
    // This ensures the model sees real temporal change between two saves
    const dateRange = isFirstSave
      ? { start_date: "2020-01-01", end_date: "2020-12-31" }   // T1: older baseline
      : { start_date: "2023-01-01", end_date: "2023-12-31" };  // T2: recent snapshot

    console.log(`📡 Fetching real satellite image (${dateRange.start_date} → ${dateRange.end_date})...`);

    // Fetch real satellite image from GEE via Python microservice
    let imgBuffer;
    try {
      const satRes = await axios.post(
        `${AI_SERVICE_URL}/satellite`,
        { lat, lon: lng, ...dateRange },
        { responseType: "arraybuffer", timeout: 60000 }
      );
      imgBuffer = satRes.data;
      console.log(`✅ Satellite image fetched (${imgBuffer.byteLength} bytes)`);
    } catch (satErr) {
      console.error("❌ GEE satellite fetch failed:", satErr.message);
      return res.status(500).json({ error: `Satellite image fetch failed: ${satErr.message}` });
    }

    // Save the satellite PNG to disk
    const filename = `${gridId.replace(/-/g, "_")}_${Date.now()}.png`;
    const localPath = path.join(uploadDir, filename);
    fs.writeFileSync(localPath, imgBuffer);
    console.log(`📥 Satellite image saved: ${localPath}`);

    // The URL the frontend uses to display this image
    let imageUrl = `http://localhost:5001/uploads/${filename}`;

    let status = "No Issue";
    let confidence = null;
    let changeType = null;
    let bbox = null;

    // On second+ save: run AI model to compare T1 (previous) vs T2 (current)
    let t1ImageUrl = null;
    if (!isFirstSave) {
      // Capture the T1 imageUrl from the previous record for before/after display
      t1ImageUrl = existing.imageUrl || null;
      const t1Path = existing.localPath;
      const t1Exists = fs.existsSync(t1Path);
      console.log(`📂 T1 path: ${t1Path} | exists: ${t1Exists}`);

      if (!t1Exists) {
        console.warn("⚠️  T1 file missing on disk — skipping AI call");
      } else {
        try {
          console.log(`🤖 Calling AI service...`);
          const aiRes = await axios.post(
            `${AI_SERVICE_URL}/analyze`,
            { grid_id: gridId, t1_path: t1Path, t2_path: localPath },
            { timeout: 60000 }
          );

          const detections = aiRes.data.detections;
          const annotatedImageUrl = aiRes.data.image_url;

          console.log(`🖼️  annotatedImageUrl: ${annotatedImageUrl}`);
          console.log(`🔍 detections: ${detections?.length || 0}`);

          // Always show the AI-annotated output image
          if (annotatedImageUrl) {
            imageUrl = annotatedImageUrl;
            console.log(`✅ imageUrl → annotated AI output`);
          }

          if (detections && detections.length > 0) {
            const det = detections[0];
            status = "Suspicious 🚨";
            confidence = det.confidence;
            changeType = det.change_type;
            bbox = det.bbox;
            console.log(`🚨 Detection: ${changeType} @ ${confidence}%`);
          } else {
            status = "No Issue";
            console.log(`✅ No construction change detected`);
          }
        } catch (aiErr) {
          console.error("❌ AI ERROR:", aiErr.message);
          status = "AI Unavailable";
        }
      }
    } else {
      console.log("ℹ️  First save — T1 stored. Run Save again to trigger AI comparison.");
    }

    const newImage = new Image({
      gridId,
      imageUrl,
      t1ImageUrl,
      localPath,
      status,
      confidence,
      changeType,
      bbox,
    });

    await newImage.save();
    console.log(`💾 Saved to DB. status: ${status} | imageUrl: ${imageUrl}\n`);

    res.json({
      message: "Saved",
      status,
      imageUrl,
      t1ImageUrl,
      confidence,
      changeType,
      bbox,
    });

  } catch (error) {
    console.error("SAVE ERROR:", error);
    res.status(500).json({ error: error.message });
  }
};