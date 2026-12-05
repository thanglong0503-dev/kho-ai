# Số liệu chuẩn (đã dùng trong tài liệu MAS, 11/2026)

Dùng để giữ các tài liệu khớp nhau. Số có kỳ — luôn ghi kỳ khi trích, và kiểm tra lại nếu tài liệu mới dùng kỳ khác. Nguồn chính: báo cáo cạnh tranh CI của MAS (số công khai từ HOSE, báo cáo tài chính, trang các công ty). Số kế hoạch nội bộ không ghi ở đây; lấy từ tài liệu gốc của phòng khi cần.

## Thị phần và vị thế

| Dữ liệu | Giá trị | Kỳ / nguồn |
|---|---|---|
| Thị phần môi giới HOSE của MAS | 2,94% | Q2/2026 (dùng trong ma trận Open API, CI 09.2) |
| Thị phần môi giới HOSE của MAS | 3,03%, hạng 9 | Q3/2026 (bìa CI); đỉnh 6,31% hạng 4 ở Q4/2022 |
| Biên lãi gộp môi giới toàn ngành | 4,5% | Q3/2026; doanh thu giảm 58%, lãi gộp giảm 93% (CI) |
| CTCK lỗ gộp mảng môi giới | 54/81 | Q3/2026; MAS nằm trong 24 công ty vừa chuyển lãi sang lỗ (CI) |
| Thị phần trên ma trận (ước theo hình CI 09.2) | VPS ~12,6% · SSI ~11,1% · TCBS ~10,0% | Q2/2026 |

## Mức độ có mặt trong app đối tác (định nghĩa theo CI 09.2)

- Mức 0 Chưa có · Mức 1 Giới thiệu · Mức 2 Mở tài khoản, nạp tiền · Mức 3 Mở tài khoản, đặt lệnh, nạp rút tiền trong app đối tác.
- MAS: mức 0.
- Mức 2: VPS × Viettel Money, SSI × VietinBank iPay, TCBS × App Techcombank (CI 09.1 còn liệt kê MBS × MBBank, ACBS, VCBS).
- Mức 3 (đều ngoài top 10): DNSE × ZaloPay (17.07.2023), CVS × MoMo (27.05.2024), Shinhan × FireAnt (05.2025), Kafi × VIB.
- Thông điệp chuẩn: "Chưa công ty top 10 nào đặt lệnh được trong app đối tác. Mirae Asset còn ở mức 0." Vùng mức 3: "Vùng dẫn đầu — đang trống".

## Thị trường và đối tác

| Dữ liệu | Giá trị | Nguồn |
|---|---|---|
| Tài khoản mở mới toàn thị trường | ~250.000/tháng; cuối T10/2026 gần 14,4 triệu TK | CI 09.1 (deck cũ ghi 230.000 T8/2026 — đã thay) |
| DNSE mở qua ZaloPay | ~350.000 TK trong 3 tháng đầu sau ra mắt | CI 09.1 (deck cũ ghi "sau ~5 tháng" — đã thay) |
| DNSE mở qua kênh đối tác | 400.000 TK năm 2025, 77% TK mở mới của DNSE | CI 09.1 |
| Công ty mẹ Shinhan sở hữu FireAnt | 17,66% | CI, hồ sơ Shinhan |
| Shinhan: trợ lý trên ChatGPT | 07.2026 | CI |
| MAS có trợ lý AI MASA | từ 01.12.2025 | Thông tin công khai của MAS (CI bản đầu ghi nhầm "chưa có") |

## Luồng Shinhan × FireAnt (ảnh chụp T11/2026)

16 bước, 5 chặng: Vào FireAnt (1–2) · eKYC do FireAnt làm (3–8, khoảng 3 phút) · Hồ sơ Shinhan trong popup FireAnt (9–14, dữ liệu tự điền, trường "Tổ chức: FireAnt" khoá sẵn ở bước 13) · Ký HĐ điện tử FPT IS, chữ ký số FPT-CA + OTP SMS (15) · Shinhan duyệt tối đa 1 ngày làm việc (16). Ưu đãi: margin 0% 2 tháng, 6,8% 4 tháng tiếp, hạn mức đến 10 tỷ; combo 300.000 đồng khi mở thêm TK ngân hàng Shinhan.

## Phí và sản phẩm đối thủ (trích CI, dùng khi so sánh)

- TCBS iTracker: 2 tuần cân bằng một lần, tỷ trọng bằng nhau, 0,8%/năm + 0,5% phí GD ủy thác. TCBS trả hoa hồng iWealth Partner chậm nhất ngày 15 tháng sau, khấu trừ thuế thay đối tác.
- VPBankS ePortfolio: phân phối qua app NEO Invest, chưa công bố biểu phí, danh mục từ Research VPBankS. NEO API công bố 12.10.2026, chưa có sandbox.
- Open API công khai: TCBS (iFlash), DNSE (Trading, Broker, Market Data API), SSI (FastConnect; SSI MCP từ 02.10.2026), VPBankS (NEO API).
