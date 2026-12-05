# Thư viện thành phần (HTML cho Design canvas 1920×1080)

`LOGO_URL` = url `/_blob/<id>` trả về khi tải `assets/mas-logo.svg` lên artifact đang làm. Toàn bộ style viết inline (để chỉnh được trong panel của canvas). Trang mẫu đầy đủ ở `assets/boards/`.

## Mục lục
1. Khung trang nội dung (header + footer)
2. Bảng kiểu CI
3. Thẻ số liệu
4. Thẻ cam có vòng tròn
5. Hộp tối "GHI NHẬN"
6. Thanh chặng (phase bar)
7. Thẻ bước có ảnh chụp
8. Chuỗi bước (journey)
9. Timeline quyết định
10. Ma trận vị thế (SVG)
11. Biểu đồ cột chồng, biểu đồ đường
12. Check-list điều kiện

## 1. Khung trang nội dung

```html
<div style="width: 1920px; height: 1080px; box-sizing: border-box; background: #FFFFFF; font-family: 'Noto Sans', system-ui, sans-serif; position: relative; overflow: hidden">
  <div style="position: absolute; left: 0; top: 0; width: 1920px; height: 11px; background: #F58220"></div>
  <img src="LOGO_URL" alt="Mirae Asset Securities" style="position: absolute; right: 95px; top: 48px; width: 250px; height: 54px; object-fit: contain; object-position: right center">
  <div style="position: absolute; left: 95px; top: 56px; display: flex; align-items: center; gap: 18px">
    <span style="font-size: 24px; font-weight: 800; color: #FFFFFF; background: #F58220; border-radius: 6px; padding: 6px 16px">01</span>
    <h1 style="margin: 0; font-size: 40px; font-weight: 800; letter-spacing: 0.04em; color: #043B72">TÊN MỤC VIẾT HOA</h1>
  </div>
  <h2 style="position: absolute; left: 95px; top: 124px; margin: 0; width: 1600px; font-size: 30px; line-height: 1.2; font-weight: 700; color: #48535B">Câu khẳng định của trang</h2>
  <p style="position: absolute; left: 95px; top: 170px; margin: 0; width: 1700px; font-size: 21px; line-height: 1.35; color: #48535B"><b style="color:#000000; font-weight:800">Ý chính in đậm.</b> Câu giải thích.</p>

  <!-- NỘI DUNG: top 232–960, left 95, width 1730 -->

  <div style="position: absolute; left: 95px; top: 986px; width: 1730px; border-top: 1px solid #E5E4E1; padding-top: 14px; display: flex; justify-content: space-between; align-items: center"><span style="font-size: 16px; font-weight: 600; letter-spacing: 0.1em; color: #80878D">NGUỒN: … · KỲ SỐ LIỆU</span>
    <span style="font-size: 18px; font-weight: 800; color: #043B72; padding-left: 24px">MỤC 01</span>
  </div>
</div>
```
Nhãn khối: `<p style="position: absolute; left: 95px; top: 232px; margin: 0; font-size: 18px; font-weight: 700; letter-spacing: 0.1em; color: #043B72">NHÃN KHỐI</p>`

## 2. Bảng kiểu CI

```html
<div style="position: absolute; left: 95px; top: 266px; width: 1730px; border-radius: 14px; overflow: hidden">
  <div style="display: grid; grid-template-columns: 260px 1fr 1fr; background: #ECEFF4; border-bottom: 3px solid #043B72">
    <div style="padding: 13px 24px; font-size: 18px; font-weight: 700; letter-spacing: 0.1em; color: #043B72">CỘT 1</div>
    <div style="padding: 13px 24px; font-size: 18px; font-weight: 700; letter-spacing: 0.1em; color: #043B72">ĐỐI THỦ</div>
    <div style="padding: 13px 24px; font-size: 18px; font-weight: 700; letter-spacing: 0.1em; color: #CB6015; background: #FFF4EA">MAS</div>
  </div>
  <div style="display: grid; grid-template-columns: 260px 1fr 1fr; border-bottom: 1px solid #E5E4E1">
    <div style="padding: 14px 24px; font-size: 20px; font-weight: 800; color: #000000">Tiêu chí</div>
    <div style="padding: 14px 24px; font-size: 18px; line-height: 1.45; color: #48535B">Mô tả</div>
    <div style="padding: 14px 24px; font-size: 18px; line-height: 1.45; font-weight: 700; color: #000000; background: #FFF4EA">Điểm của MAS</div>
  </div>
  <!-- hàng chẵn thêm background: #F4F5F7 -->
</div>
```
Một hàng MAS riêng trong bảng đối thủ: cả hàng nền `#FFF4EA`, tên `#CB6015`.

## 3. Thẻ số liệu

```html
<div style="background: #ECEFF4; border-radius: 14px; padding: 16px 24px; height: 128px; box-sizing: border-box">
  <p style="margin: 0; font-size: 44px; line-height: 1; font-weight: 800; color: #CB6015; font-variant-numeric: tabular-nums">250.000</p>
  <p style="margin: 10px 0 0; font-size: 17px; line-height: 1.4; color: #48535B">mô tả ngắn, kèm kỳ/nguồn</p>
</div>
```

## 4. Thẻ cam có vòng tròn

```html
<div style="background: #F58220; border-radius: 14px; padding: 20px 26px; height: 152px; box-sizing: border-box; position: relative; overflow: hidden">
  <svg width="200" height="200" viewBox="0 0 200 200" aria-hidden="true" style="position: absolute; right: -66px; bottom: -74px; opacity: 0.3">
    <circle cx="100" cy="100" r="94" fill="none" stroke="#FFFFFF" stroke-width="3"></circle>
    <circle cx="100" cy="100" r="66" fill="none" stroke="#FFFFFF" stroke-width="3"></circle>
  </svg>
  <p style="margin: 0; font-size: 18px; font-weight: 700; letter-spacing: 0.12em; color: #FFFFFF; position: relative">ĐỀ XUẤT / HÀM Ý CHO MAS</p>
  <p style="margin: 10px 0 0; font-size: 19px; line-height: 1.45; color: #FFFFFF; position: relative">Nội dung.</p>
</div>
```
Đi kèm thường là 1 thẻ `#ECEFF4` và 1 thẻ trắng viền `2px solid #E5E4E1` trong lưới 3 cột.

## 5. Hộp tối "GHI NHẬN"

```html
<div style="position: absolute; left: 95px; top: 874px; width: 1730px; background: #000000; border-radius: 14px; padding: 18px 30px; height: 88px; box-sizing: border-box; display: flex; align-items: center; gap: 24px; overflow: hidden">
  <span style="font-size: 17px; font-weight: 800; letter-spacing: 0.1em; color: #000000; background: #F0B26B; border-radius: 5px; padding: 8px 16px; flex: 0 0 auto">GHI NHẬN</span>
  <p style="margin: 0; font-size: 21px; line-height: 1.35; color: #B9C3D1">Câu kết luận, <b style="color:#F0B26B">chỗ nhấn</b>.</p>
</div>
```
Biến thể nhãn: PHÁP LÝ, RỦI RO CẦN XỬ LÝ TRƯỚC dd/mm/yyyy, TIÊU CHÍ CHỌN, GIẢ ĐỊNH, NGUYÊN TẮC AN TOÀN.

## 6. Thanh chặng (đặt ở top 240, trên lưới thẻ bước)

```html
<div style="position: absolute; left: 95px; top: 240px; width: 1730px; display: flex; gap: 10px">
  <div style="flex: 1 1 0; background: #F58220; border-radius: 8px; padding: 11px 16px; font-size: 17px; font-weight: 800; color: #FFFFFF; text-align: center">1 · Chặng đang xem <span style="font-weight: 600">· bước 1 – 2</span></div>
  <div style="flex: 1 1 0; background: #ECEFF4; border-radius: 8px; padding: 11px 16px; font-size: 17px; font-weight: 700; color: #80878D; text-align: center">2 · Chặng khác <span style="font-weight: 600">· bước 3 – 8</span></div>
</div>
```
Màu chặng theo bên thực hiện: đối tác `#F58220`, CTCK `#043B72`, bên thứ ba `#48535B`.

## 7. Thẻ bước có ảnh chụp (2 thẻ/trang, lưới top 310, cao 652)

```html
<div style="position: absolute; left: 95px; top: 310px; width: 1730px; height: 652px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px">
  <div style="background: #ECEFF4; border-radius: 14px; padding: 24px 28px; box-sizing: border-box; display: flex; flex-direction: column; gap: 12px; min-height: 0">
    <div style="display: flex; align-items: center; gap: 16px">
      <span style="flex: 0 0 auto; width: 52px; height: 52px; border-radius: 8px; background: #F58220; color: #FFFFFF; font-size: 26px; font-weight: 800; display: flex; align-items: center; justify-content: center">1</span>
      <p style="margin: 0; flex: 1 1 auto; font-size: 28px; font-weight: 800; color: #043B72">Tên bước</p>
      <span style="flex: 0 0 auto; background: #FFFFFF; border-radius: 999px; padding: 6px 16px; font-size: 15px; font-weight: 700; color: #CB6015">Bên thực hiện</span>
    </div>
    <p style="margin: 0; font-size: 19px; line-height: 1.45; color: #48535B">Mô tả 1–2 câu.</p>
    <div style="flex: 1 1 auto; min-height: 0; background: #FFFFFF; border: 1px solid #E5E4E1; border-radius: 10px; padding: 12px; box-sizing: border-box; display: flex; align-items: center; justify-content: center">
      <img src="/_blob/<id>" alt="Ảnh chụp bước 1: …" style="width: 100%; height: 100%; object-fit: scale-down">
    </div>
  </div>
  <!-- thẻ thứ 2 -->
</div>
```
`object-fit: scale-down` để ảnh nhỏ không bị phóng mờ. Chân trang: "NGUỒN: ẢNH CHỤP THỰC TẾ TẠI … · Tháng · THÔNG TIN CÁ NHÂN ĐÃ ĐƯỢC CHE".

## 8. Chuỗi bước (journey 5 thẻ, không ảnh)

```html
<div style="position: absolute; left: 95px; top: 266px; width: 1730px; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 16px">
  <div style="background: #ECEFF4; border-radius: 14px; padding: 18px 22px; height: 160px; box-sizing: border-box; display: flex; flex-direction: column">
    <div style="display: flex; align-items: center; gap: 12px"><span style="width: 38px; height: 38px; border-radius: 8px; background: #F58220; color: #FFFFFF; font-size: 20px; font-weight: 800; display: flex; align-items: center; justify-content: center">1</span><span style="font-size: 21px; font-weight: 800; color: #043B72">Tên bước</span></div>
    <p style="margin: 10px 0 0; font-size: 17px; line-height: 1.4; color: #48535B">Mô tả</p>
    <p style="margin: auto 0 0; font-size: 15px; font-style: italic; color: #CB6015">Trong app đối tác</p>
  </div>
  <!-- bước diễn ra tại MAS: nền #043B72, chữ trắng/#B9C3D1, nhãn #F0B26B -->
</div>
```

## 9. Timeline quyết định

```html
<div style="display: grid; grid-template-columns: 200px 1fr; gap: 24px; align-items: stretch; height: 104px">
  <div style="background: #F58220; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 24px; font-weight: 800; color: #FFFFFF">01/12/2026</div>
  <div style="background: #FFF4EA; border-radius: 12px; padding: 18px 28px; box-sizing: border-box"><p style="margin: 0; font-size: 24px; font-weight: 800; color: #043B72">Quyết định</p><p style="margin: 6px 0 0; font-size: 18px; color: #48535B">Nội dung</p></div>
</div>
```
Quyết định gần nhất/điều kiện bắt đầu: cam + nền `#FFF4EA`; các mốc sau: navy + nền `#ECEFF4`. Xếp theo thời gian.

## 10. Ma trận vị thế (SVG)

Trục ngang = mức độ (0–3), trục dọc = thị phần. Đối thủ: ô vuông navy 40–52px, nhãn tên 19–26px/800 + đối tác 14–20px xám. MAS: ô vuông cam, nhãn "MAS x,xx%" `#CB6015`. Mục tiêu: ô vuông viền cam nét đứt + mũi tên nét đứt `stroke-dasharray="10 8"` + nhãn mốc thời gian. Vùng đích: nền `#FFF4EA` + tiêu đề `#CB6015`. Nhóm không đặt theo trục: hộp trắng viền `#F0B26B`. Lưới `#E5E4E1`, trục `#CDCECB`. Mẫu chuẩn: `docs/mirae-asset/ci-deck/project/DoiTacDoSau.dc.html`.

## 11. Biểu đồ

- **Đường** (thị phần theo quý): mỗi CTCK một polyline stroke 4, MAS cam `#F58220` có chấm tròn r=6 ở mọi điểm, đối thủ không chấm (chỉ chấm cuối); chú giải là gạch 30×5 + tên. Mẫu: `ThiPhan.dc.html` trong CI.
- **Cột chồng** (dựng bằng div): cột rộng 130px, đoạn dưới cam (sản phẩm chính), đoạn trên navy; nhãn giá trị trong cột, tổng ở đỉnh 26px/800; trục đáy `2px solid #CDCECB`; tính chiều cao theo tỷ lệ thật.
- Có số trên biểu đồ thì có kỳ số liệu ở nhãn khối hoặc chân trang.

## 12. Check-list điều kiện

```html
<div style="background: #FFF4EA; border-radius: 14px; padding: 20px 22px; height: 150px; box-sizing: border-box">
  <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><polyline points="5,16 12,23 25,8" fill="none" stroke="#CB6015" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"></polyline></svg>
  <p style="margin: 8px 0 0; font-size: 18px; line-height: 1.4; font-weight: 700; color: #000000">Điều kiện</p>
</div>
```
Xen kẽ nền `#FFF4EA` (dấu cam) và `#ECEFF4` (dấu navy) trong lưới 5 cột.

## Quy tắc chung của file `.dc.html`

- Dòng `<script src="./support.js"></script>` trong `<head>` giữ nguyên; `<helmet>` chỉ chứa link font và `body{margin:0}`.
- Mỗi file có khối `<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1920,"height":1080}}'>class Component extends DCLogic { renderVals() { return {}; } }</script>`.
- Đóng mọi thẻ, mỗi thuộc tính style không lặp; icon bằng SVG nét, không emoji.
- `lang="vi"`, `<title>` riêng cho từng trang.
