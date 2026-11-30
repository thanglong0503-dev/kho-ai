"""Xuất deck HTML khổ ngang 16:9 ra PDF + ảnh xem trước từng trang.

Cách dùng:
    python render.py <deck.html> [--out <file.pdf>] [--no-png]

- Tự chép deck.css và logo từ thư mục assets/ của skill vào cạnh file HTML nếu còn thiếu.
- PDF: mỗi <section class="slide"> là 1 trang 1280×720 px (13.333×7.5 in), giữ màu nền.
- PNG: <tên>_preview/slide-01.png ... để tự kiểm tra lỗi tràn chữ, chồng lấn.
Cần: Python + playwright (đã có Chromium). Font Noto Sans tải từ Google Fonts; nếu offline sẽ dùng font dự phòng.
"""
import argparse
import shutil
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

SKILL = Path(__file__).resolve().parent.parent
ASSETS = ["deck.css", "logo-mirae-asset.svg", "logo-mirae-asset-white.svg"]


def main() -> int:
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    ap = argparse.ArgumentParser()
    ap.add_argument("html")
    ap.add_argument("--out")
    ap.add_argument("--no-png", action="store_true")
    a = ap.parse_args()

    html = Path(a.html).resolve()
    if not html.exists():
        print(f"Không thấy file: {html}")
        return 1
    for name in ASSETS:
        dst = html.parent / name
        if not dst.exists():
            shutil.copy(SKILL / "assets" / name, dst)

    pdf = Path(a.out).resolve() if a.out else html.with_suffix(".pdf")
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1280, "height": 720})
        page.goto(html.as_uri(), wait_until="networkidle")
        page.evaluate("document.fonts.ready")
        fonts_ok = page.evaluate("document.fonts.check('800 20px \"Noto Sans\"')")

        # Kiểm tra tràn chữ: phần tử con vượt khỏi khung slide
        tran = page.evaluate(
            """() => [...document.querySelectorAll('.slide')].map((s, i) => {
                 const r = s.getBoundingClientRect();
                 const bad = [...s.querySelectorAll('*')].filter(e => {
                   if (e.closest('.vong-tron') || e.classList.contains('vong-tron')) return false;
                   const b = e.getBoundingClientRect();
                   return b.width && (b.right > r.right + 1 || b.bottom > r.bottom + 1);
                 }).length;
                 const scroll = [...s.querySelectorAll('*')].filter(e =>
                   !e.classList.contains('vong-tron') && !e.querySelector(':scope > .vong-tron') && e.scrollHeight > e.clientHeight + 2 &&
                   getComputedStyle(e).overflow !== 'visible').length;
                 return {slide: i + 1, ra_ngoai: bad, bi_cat: scroll};
               })"""
        )
        n = len(tran)

        if not a.no_png:
            prev = html.parent / f"{html.stem}_preview"
            prev.mkdir(exist_ok=True)
            for i, el in enumerate(page.query_selector_all(".slide"), 1):
                el.screenshot(path=str(prev / f"slide-{i:02d}.png"))
            print(f"Ảnh xem trước: {prev}")

        page.pdf(path=str(pdf), width="1280px", height="720px", print_background=True,
                 margin={"top": "0", "right": "0", "bottom": "0", "left": "0"})
        browser.close()

    print(f"PDF: {pdf} ({n} trang)")
    print("Font Noto Sans:", "OK" if fonts_ok else "CHƯA TẢI ĐƯỢC (đang dùng font dự phòng)")
    loi = [t for t in tran if t["ra_ngoai"] or t["bi_cat"]]
    for t in loi:
        print(f"  ! Trang {t['slide']:02d}: {t['ra_ngoai']} phần tử ra ngoài khung, {t['bi_cat']} khối bị cắt chữ")
    if not loi:
        print("Không phát hiện tràn khung.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
