"""Tắt cảnh báo "số lưu dạng chữ" (tam giác xanh) trên MỌI sheet của file xlsx.

Dùng: python -I -X utf8 ignore_errors.py <vao.xlsx> <ra.xlsx>
openpyxl làm mất thẻ <ignoredErrors> khi lưu, nên luôn chạy script này sau bước đổi giao diện.
"""
import re, sys, zipfile

src, dst = sys.argv[1], sys.argv[2]
TAG = '<ignoredErrors><ignoredError sqref="A1:AZ500" numberStoredAsText="1"/></ignoredErrors>'
NEXT = r"<(smartTags|drawing|legacyDrawing|legacyDrawingHF|picture|oleObjects|controls|webPublishItems|tableParts|extLst)\b"
zin = zipfile.ZipFile(src); zout = zipfile.ZipFile(dst, "w", zipfile.ZIP_DEFLATED)
for it in zin.infolist():
    d = zin.read(it.filename)
    if re.fullmatch(r"xl/worksheets/sheet\d+\.xml", it.filename):
        t = d.decode("utf-8")
        if "<ignoredErrors>" not in t:
            m = re.search(NEXT, t)
            t = t[:m.start()] + TAG + t[m.start():] if m else t.replace("</worksheet>", TAG + "</worksheet>")
            print(it.filename, "chèn trước", m.group(1) if m else "cuối file")
        d = t.encode("utf-8")
    zout.writestr(it, d)
zout.close()
