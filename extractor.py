import os
import requests
import json
from dotenv import load_dotenv
from utils import resize_image

load_dotenv()

API_KEY = os.getenv("HF_API_KEY")
API_URL = "https://router.huggingface.co/hf-inference/models/google/vit-base-patch16-224"
def extract_features(file):
    headers = {
    "Authorization": f"Bearer {API_KEY}",
    "Content-Type": "image/jpeg"
}

    image_buf, original_size = resize_image(file)
    image_bytes = image_buf.read()

    response = requests.post(API_URL, headers=headers, data=image_bytes)

    print("Status:", response.status_code)
    print("Response preview:", response.text[:200])

    if response.status_code != 200:
        return {"error": "Model se response nahi aaya"}, None

    data = response.json()

    # ViT classification response se top results nikalo
    if isinstance(data, list):
        # Classification output hai
        top5 = sorted(data, key=lambda x: x["score"], reverse=True)[:5]
        
        features = []
        for i, item in enumerate(top5):
            features.append({
                "dimension": f"Class: {item['label']}",
                "value": round(item["score"], 4),
                "percentage": round(item["score"] * 100, 2)
            })

        top_value = round(top5[0]["score"], 4) if top5 else 0

        return {
            "features": features,
            "total_dimensions": len(data),
            "top_value": top_value,
            "model": "ViT-Base-patch16-224",
            "image_size": original_size,
            "raw_top5": top5
        }, None

    return {"error": "Unexpected response format"}, None