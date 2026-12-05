# -*- coding: utf-8 -*-
"""Gộp hàng mới vào trang bảng (JSON của table.py), giữ thứ tự công ty cố định.

    python merge_rows.py <trang.json> <hang_moi.json> <ra.json>

hang_moi.json: {"TenFile.dc.html": [["SSI", "...", ...], ...], ...}
Hàng trùng tên công ty bị thay. Báo lỗi nếu trang còn thiếu công ty nào.
Đổi tập đối thủ: sửa ORDER (Mirae Asset luôn ở cuối, hàng nhấn cam).
"""
import json, sys
if hasattr(sys.stdout, 'reconfigure'): sys.stdout.reconfigure(encoding='utf-8')
ORDER = ['SSI', 'TCBS', 'VPS', 'DNSE', 'Vietcap', 'HSC', 'MBS', 'VNDirect', 'KIS', 'VPBankS', 'Shinhan', 'Pinetree', 'KBSV', 'Mirae Asset']

def merge(d, new):
    top = d['rows'][d['top']][0] if d.get('top', -1) >= 0 and d['rows'] else None
    rows = {r[0]: r for r in d['rows']}
    for r in new: rows[r[0]] = r
    miss = [c for c in ORDER if c not in rows]
    if miss: print('  THIẾU trong %s: %s (điền "Chưa xác minh", không bỏ hàng)' % (d['file'], ', '.join(miss)))
    d['rows'] = [rows[c] for c in ORDER if c in rows] + [r for k, r in rows.items() if k not in ORDER]
    if top: d['top'] = [r[0] for r in d['rows']].index(top)
    return d

def main():
    if len(sys.argv) < 4: sys.exit(__doc__)
    pages = json.load(open(sys.argv[1], encoding='utf-8'))
    new = json.load(open(sys.argv[2], encoding='utf-8'))
    out = [merge(d, new[d['file']]) if d['file'] in new else d for d in pages]
    json.dump(out, open(sys.argv[3], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('ok', len(out), 'trang')

if __name__ == '__main__': main()
