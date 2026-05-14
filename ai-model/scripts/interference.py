import os
import time
import torch
import numpy as np
from PIL import Image
import segmentation_models_pytorch as smp
import json

# ── Configuration ────────────────────────────────────────────
MODEL_PATH   = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "models", "gridwatch_model_best.pth")
IMAGE_SIZE   = 256
NUM_CLASSES  = 2
CONFIDENCE_THRESHOLD = 0.40
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")

CLASS_NAMES = {
    0: "No Change",
    1: "Construction Change"
}

# ── Load model ───────────────────────────────────────────────
model = smp.Unet(
    encoder_name="resnet34",
    encoder_weights=None,
    in_channels=6,
    classes=NUM_CLASSES
).to(DEVICE)

model.load_state_dict(torch.load(MODEL_PATH, map_location=DEVICE))
model.eval()
print(f"Model loaded from: {MODEL_PATH}")

# ── Inference function ───────────────────────────────────────
def run_inference(t1_path, t2_path, grid_id):
    from PIL import ImageDraw

    # Load images
    imgA_pil = Image.open(t1_path).convert("RGB").resize((IMAGE_SIZE, IMAGE_SIZE))
    imgB_pil = Image.open(t2_path).convert("RGB").resize((IMAGE_SIZE, IMAGE_SIZE))

    imgA = torch.tensor(np.array(imgA_pil)).permute(2, 0, 1).float() / 255.0
    imgB = torch.tensor(np.array(imgB_pil)).permute(2, 0, 1).float() / 255.0

    image = torch.cat([imgA, imgB], dim=0).unsqueeze(0).to(DEVICE)

    # Run model
    with torch.no_grad():
        output = model(image)
        probs = torch.softmax(output, dim=1)

    probs_np = probs.squeeze(0).cpu().numpy()
    pred_class = np.argmax(probs_np, axis=0)
    pred_conf  = np.max(probs_np, axis=0)

    results = []

    # 🔥 DRAW ON IMAGE (we use T2 image)
    draw = ImageDraw.Draw(imgB_pil)

    for class_id in range(1, NUM_CLASSES):
        class_mask = (pred_class == class_id)

        if not class_mask.any():
            continue

        rows = np.any(class_mask, axis=1)
        cols = np.any(class_mask, axis=0)

        rmin, rmax = np.where(rows)[0][[0, -1]]
        cmin, cmax = np.where(cols)[0][[0, -1]]

        region_conf = float(pred_conf[class_mask].mean())

        if region_conf < CONFIDENCE_THRESHOLD:
            continue

        # 🔥 DRAW BOUNDING BOX
        draw.rectangle(
            [(cmin, rmin), (cmax, rmax)],
            outline="red",
            width=3
        )

        results.append({
            "grid_id": grid_id,
            "change_type": CLASS_NAMES[class_id],
            "confidence": round(region_conf * 100),
            "bbox": {
                "x_min": int(cmin),
                "y_min": int(rmin),
                "x_max": int(cmax),
                "y_max": int(rmax)
            }
        })

    # 🔥 SAVE OUTPUT IMAGE (absolute path so it works regardless of cwd)
    output_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "outputs")
    os.makedirs(output_dir, exist_ok=True)

    output_path = os.path.join(output_dir, f"{grid_id}_{int(time.time())}.png")
    imgB_pil.save(output_path)

    return {
        "detections": results,
        "output_image_path": output_path
    }