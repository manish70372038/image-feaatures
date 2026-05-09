from PIL import Image
import io

def resize_image(file, max_size=800):
    img = Image.open(file)
    img = img.convert("RGB")
    img.thumbnail((max_size, max_size))
    
    original_size = {
        "width": img.width,
        "height": img.height
    }
    
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    buf.seek(0)
    
    return buf, original_size