# -*- coding: utf-8 -*-
"""Tính Capability Score có trọng số, tỷ lệ phủ dữ liệu và khoảng cách với MAS.

    python cham_diem.py <diem.csv> [--ra ket_qua.json] [--trong-so trong_so.json]

diem.csv (UTF-8, dấu phẩy), mỗi hàng một ô chấm:
    cong_ty,nhom,diem,bang_chung,nguon,trang_thai
    SSI,digital,4,"Có bộ lọc AI, ...",ssi.com.vn 11.2026,Xác minh
    SSI,cx,—,,,Chưa xác minh

nhom: digital, product, tech, cx, model, marketing, partner (mã ở TRONG_SO).
diem: 1–5, hoặc "—" (chưa xác minh). Ô "—" KHÔNG tính là 0: bỏ khỏi trung bình,
trọng số các nhóm còn lại được chia lại, và tỷ lệ phủ (theo trọng số) báo riêng.
Ô có điểm mà thiếu bang_chung bị cảnh báo — mọi điểm phải có bằng chứng quan sát được.
"""
import csv, json, sys, argparse
if hasattr(sys.stdout, 'reconfigure'): sys.stdout.reconfigure(encoding='utf-8')

TRONG_SO = {'digital': ('Digital Features & UX', 20), 'product': ('Product Portfolio', 15),
            'tech': ('Technology & AI', 15), 'cx': ('Customer Experience', 15),
            'model': ('Business Model & Monetization', 15), 'marketing': ('Marketing & Growth', 10),
            'partner': ('Partnership & Ecosystem', 10)}
MAS = 'Mirae Asset'

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('csv'); ap.add_argument('--ra'); ap.add_argument('--trong-so')
    a = ap.parse_args()
    ts = TRONG_SO
    if a.trong_so:
        ts = {k: tuple(v) for k, v in json.load(open(a.trong_so, encoding='utf-8')).items()}
    if sum(w for _, w in ts.values()) != 100: sys.exit('Tổng trọng số phải là 100')
    D, canh_bao = {}, []
    for r in csv.DictReader(open(a.csv, encoding='utf-8-sig')):
        ct, nh, d = r['cong_ty'].strip(), r['nhom'].strip(), r['diem'].strip()
        if nh not in ts: canh_bao.append(f'{ct}: nhóm lạ "{nh}"'); continue
        if d in ('—', '-', '', 'NA'): v = None
        else:
            v = float(d.replace(',', '.'))
            if not 1 <= v <= 5: canh_bao.append(f'{ct}/{nh}: điểm {d} ngoài thang 1–5'); continue
            if not r.get('bang_chung', '').strip(): canh_bao.append(f'{ct}/{nh}: có điểm nhưng thiếu bằng chứng')
        D.setdefault(ct, {})[nh] = v
    kq = []
    for ct, g in D.items():
        co = {k: v for k, v in g.items() if v is not None}
        w = sum(ts[k][1] for k in co)
        diem = round(sum(v * ts[k][1] for k, v in co.items()) / w, 2) if w else None
        thieu = [k for k in ts if k not in g]
        if thieu: canh_bao.append(f'{ct}: chưa có ô cho {", ".join(thieu)} (ghi "—" nếu chưa xác minh)')
        kq.append({'cong_ty': ct, 'diem': diem, 'phu': w, 'nhom': {k: g.get(k) for k in ts}})
    kq.sort(key=lambda x: (x['diem'] is None, -(x['diem'] or 0)))
    mas = next((x for x in kq if x['cong_ty'] == MAS), None)
    print('%-14s %6s %6s  ' % ('Công ty', 'Điểm', 'Phủ') + ' '.join('%8s' % k for k in ts))
    for x in kq:
        cells = ' '.join('%8s' % ('—' if x['nhom'][k] is None else ('%g' % x['nhom'][k])) for k in ts)
        print('%-14s %6s %5d%%  %s' % (x['cong_ty'], x['diem'] if x['diem'] is not None else '—', x['phu'], cells))
    if mas:
        print('\nKhoảng cách MAS với công ty dẫn đầu từng nhóm (chỉ tính ô đã xác minh):')
        for k, (ten, w) in ts.items():
            ds = [(x['nhom'][k], x['cong_ty']) for x in kq if x['nhom'][k] is not None]
            if not ds: continue
            top = max(ds); m = mas['nhom'][k]
            print('  %-32s MAS %s | dẫn đầu %g (%s)%s' % (ten, '—' if m is None else '%g' % m, top[0], top[1],
                  '' if m is None else ' | cách %+.1f' % (m - top[0])))
    if canh_bao:
        print('\nCẢNH BÁO:'); [print('  -', c) for c in canh_bao]
    if a.ra:
        json.dump({'trong_so': ts, 'ket_qua': kq, 'canh_bao': canh_bao}, open(a.ra, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print('\nĐã ghi', a.ra)

if __name__ == '__main__': main()
