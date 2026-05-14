from flask import Flask, request, jsonify
from flask_cors import CORS
import cv2
import numpy as np
import requests
import ee
import os
from io import BytesIO
from flask import send_file

# 🔥 AI MODEL
from scripts.interference import run_inference

ee.Initialize(project="gridwatch-491506")

app = Flask(__name__)
CORS(app)

# ─────────────────────────────────────────────
# 🔹 BASIC IMAGE DIFFERENCE (OLD LOGIC)
# ─────────────────────────────────────────────
def compare_images(url1, url2):
    img1 = np.array(bytearray(requests.get(url1).content), dtype=np.uint8)
    img2 = np.array(bytearray(requests.get(url2).content), dtype=np.uint8)

    img1 = cv2.imdecode(img1, cv2.IMREAD_COLOR)
    img2 = cv2.imdecode(img2, cv2.IMREAD_COLOR)

    img1 = cv2.resize(img1, (300, 300))
    img2 = cv2.resize(img2, (300, 300))

    diff = cv2.absdiff(img1, img2)
    gray = cv2.cvtColor(diff, cv2.COLOR_BGR2GRAY)

    score = np.sum(gray) / (300 * 300)

    return score


# ─────────────────────────────────────────────
# 🔹 GEE SATELLITE IMAGE FETCH
# ─────────────────────────────────────────────
def get_satellite_image(lat, lon, start_date="2023-01-01", end_date="2023-12-31"):
    region = ee.Geometry.Rectangle([
        lon - 0.01,
        lat - 0.01,
        lon + 0.01,
        lat + 0.01
    ])

    image = (
        ee.ImageCollection("COPERNICUS/S2_HARMONIZED")
        .filterBounds(region)
        .filterDate(start_date, end_date)
        .sort("CLOUDY_PIXEL_PERCENTAGE")
        .first()
    )

    image = image.visualize(
        bands=["B4", "B3", "B2"],
        min=0,
        max=3000
    )

    url = image.getThumbURL({
        "region": region,
        "dimensions": 512,
        "format": "png"
    })

    return url


# ─────────────────────────────────────────────
# 🔹 OLD COMPARE ROUTE
# ─────────────────────────────────────────────
@app.route("/compare", methods=["POST"])
def compare():
    data = request.json

    score = compare_images(data["image1"], data["image2"])

    return jsonify({
        "difference_score": float(score),
        "is_suspicious": bool(score > 20)
    })


# ─────────────────────────────────────────────
# 🔹 SATELLITE TILE ROUTE
# ─────────────────────────────────────────────
@app.route("/satellite", methods=["POST"])
def satellite():
    data = request.json
    lat = data["lat"]
    lon = data["lon"]
    start_date = data.get("start_date", "2023-01-01")
    end_date   = data.get("end_date",   "2023-12-31")

    tile_url = get_satellite_image(lat, lon, start_date, end_date)

    response = requests.get(tile_url)

    return send_file(
        BytesIO(response.content),
        mimetype="image/png"
    )


# ─────────────────────────────────────────────
# 🔥 MAIN AI ANALYZE ROUTE
# ─────────────────────────────────────────────
@app.route("/analyze", methods=["POST"])
def analyze():
    """
    Accepts two LOCAL file paths (already downloaded by the Node backend).

    Expected JSON body:
    {
        "grid_id": "G-0-0",
        "t1_path": "/absolute/path/to/t1.png",
        "t2_path": "/absolute/path/to/t2.png"
    }
    """
    data = request.json
    grid_id = data.get("grid_id")
    t1_path = data.get("t1_path")
    t2_path = data.get("t2_path")

    if not grid_id or not t1_path or not t2_path:
        return jsonify({
            "error": "grid_id, t1_path, and t2_path are required"
        }), 400

    if not os.path.exists(t1_path):
        return jsonify({"error": f"T1 file not found: {t1_path}"}), 400

    if not os.path.exists(t2_path):
        return jsonify({"error": f"T2 file not found: {t2_path}"}), 400

    try:
        # 🔥 RUN AI MODEL directly on the local paths
        result = run_inference(t1_path, t2_path, grid_id)

        output_path = result.get("output_image_path")
        detections = result.get("detections", [])

        return jsonify({
            "image_url": f"http://localhost:8000/image?path={output_path}",
            "detections": detections
        })

    except Exception as e:
        print("AI ERROR:", str(e))
        return jsonify({"error": str(e)}), 500


# 🔥 SERVE ANNOTATED OUTPUT IMAGE
@app.route("/image")
def serve_image():
    img_path = request.args.get("path")

    if not img_path or not os.path.exists(img_path):
        return jsonify({"error": "Image not found"}), 404

    response = send_file(img_path, mimetype="image/png")
    response.headers["Access-Control-Allow-Origin"] = "*"
    return response


# ─────────────────────────────────────────────
# 🔹 RUN SERVER
# ─────────────────────────────────────────────
if __name__ == "__main__":
    app.run(port=8000)