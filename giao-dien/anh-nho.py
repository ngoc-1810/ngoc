# Thu nhỏ ảnh bìa cho thẻ ở trang chủ: tro-choi/<trò>/bia/x.jpg thành bia/nho/x.webp. Thêm hay đổi ảnh bìa thì chạy lại: python3 giao-dien/anh-nho.py
import re
from pathlib import Path
from PIL import Image

for tro in Path(__file__).parent.parent.glob("tro-choi/*/gioi-thieu.js"):
    for ten in re.findall(r'^\s*anh: "(.+)\.jpg"', tro.read_text("utf8"), re.M):
        nho = tro.parent / "bia/nho"
        nho.mkdir(exist_ok=True)
        anh = Image.open(tro.parent / f"bia/{ten}.jpg").convert("RGB")
        anh.thumbnail((640, 640), Image.LANCZOS)
        anh.save(nho / f"{ten}.webp", quality=78, method=6)
