# Khung nghiên cứu CI (rút gọn từ Research Framework 25.11.2026)

Bản gốc: `docs/mirae-asset/research-framework.html`. Đây là deliverable Phase 0 đã trình Ban điều hành.

## 1. Phạm vi: chốt trước khi thu thập

| Chiều | Quyết định | Lý do / hệ quả |
|---|---|---|
| Thị trường | Chỉ Việt Nam | Ngân hàng, fintech, nhà cung cấp công nghệ chỉ là đối tác, không phải đối tượng benchmark |
| Thời gian | 2024–2026, lấy 2023 làm nền | Chuỗi thị phần có từ 2021 cho xu hướng dài; sản phẩm/tính năng chỉ soi 3 năm |
| Kỳ số liệu | Tách quý, năm, lũy kế | HOSE công bố bảng quý và lũy kế trong cùng văn bản, là lỗi phổ biến nhất của báo chí |
| Xếp hạng | Thị phần môi giới cổ phiếu, CCQ, CW trên HOSE | HOSE công bố mỗi quý, liên tục, đối chiếu được |
| Thị trường phụ | HNX, UPCoM, phái sinh theo dõi riêng | Phương pháp thống kê khác nhau, không gộp |
| MAS | Có mặt ở mọi bảng | MAS từng rơi khỏi Top 10 HOSE một quý trong giai đoạn nghiên cứu |
| Dữ liệu | Chỉ nguồn công khai | Số nội bộ MAS (nếu Ban điều hành cấp) đánh dấu riêng "nguồn nội bộ" |

### Bốn trạng thái dữ liệu (dùng xuyên suốt)

- **Xác minh**: có nguồn chính thức, ghi rõ kỳ.
- **Tham khảo**: báo chí uy tín dẫn lại nguồn chính thức.
- **Ước tính**: tự tính từ số đã xác minh, ghi rõ phép tính.
- **Chưa xác minh**: không tìm thấy nguồn công khai. **Không bao giờ hiểu là "không có".**

## 2. Tập đối thủ (bản Q3/2026, cập nhật lại mỗi đợt)

**Top 10 HOSE Q3/2026:**

| Hạng | Công ty | Thị phần | Ghi chú |
|---|---|---|---|
| 1 | VPS | 11,54% | Thấp nhất 23 quý; dẫn đầu HNX, UPCoM, phái sinh |
| 2 | SSI | 11,09% | |
| 3 | TCBS | 10,03% | |
| 4 | Vietcap | 7,80% | |
| 5 | HSC | 6,10% | |
| 6 | MBS | 4,84% | |
| 7 | VNDirect | 3,90% | |
| 8 | KIS | 3,72% | |
| 9 | Mirae Asset | 3,03% | Đỉnh 6,31%, hạng 4 ở Q4/2022 |
| 10 | VPBankS | 2,81% | |

- **DNSE** được thêm vào theo tiêu chí phái sinh: 26,62%, hạng 2 suốt tám quý. Nhóm phân tích sâu vì vậy có 11 công ty.
- **Deck Q3/2026** dùng 14 công ty theo thứ tự cố định: SSI, TCBS, VPS, DNSE, Vietcap, HSC, MBS, VNDirect, KIS, VPBankS, Shinhan, Pinetree, KBSV, Mirae Asset. Mirae Asset luôn đứng cuối và là hàng nhấn.
- **Top 20** (Phase 2) bổ sung:
  - từng trong Top 10 HOSE: FPTS, VCBS, VDSC, ACBS, BSC;
  - có vị thế ở một mảng: SHS, BVSC, VIX, Pinetree, Shinhan;
  - dự phòng: TPS, HDS.
- Thứ hạng 11–20 phải xác minh lại, vì HOSE chỉ công bố Top 10.

## 3. Thứ hạng nguồn

| Hạng | Nguồn | Dùng cho | Lưu ý |
|---|---|---|---|
| A | PDF công bố thị phần HOSE, HNX | Thị phần mọi thị trường | Có mẫu đường dẫn PDF theo quý |
| A | BCTC kiểm toán, báo cáo thường niên | Tài chính, cơ cấu doanh thu, dư nợ | Website từng công ty |
| A | VSDC, UBCKNN | Số tài khoản, quy định | Cổng hay lỗi, dùng bản báo chí dẫn lại (hạ xuống Tham khảo) |
| B | Website, app của công ty | Sản phẩm, biểu phí, tính năng | Nhiều trang chặn bot |
| B | App Store, Google Play | Điểm, lịch sử cập nhật, phản hồi | Endpoint review của Play bị chặn |
| B | Thông cáo ra mắt, tin tuyển dụng, tin đối tác | Timeline sản phẩm, tín hiệu công nghệ | |
| C | Báo chí tài chính Việt Nam | Dẫn lại số chính thức, bối cảnh | Phải đối chiếu chéo |
| D | Trang tổng hợp, bảng xếp hạng app, blog so sánh | **Không dùng cho số liệu** | Nhiều trang tự xếp hạng để tiếp thị |

Hai nguồn mâu thuẫn thì lấy nguồn hạng cao hơn và ghi lại mâu thuẫn.

## 4. Cấu trúc báo cáo: 10 phần, 68–84 slide

Mỗi slide trả lời một câu hỏi quản trị.

| Phần | Nội dung | Số slide | Câu hỏi quản trị |
|---|---|---|---|
| A | Executive & Market Intelligence | 10–12 | Thị trường ở đâu, MAS đứng chỗ nào |
| B | Competitor Deep Dive | 22–26 | Từng đối thủ mạnh yếu ra sao |
| C | Product & Service | 8–10 | MAS còn thiếu sản phẩm nào |
| D | Digital Product & Feature | 8–10 | Khoảng cách tính năng số ở đâu |
| E | Technology, Data & AI | 5–7 | Đối thủ dùng AI, API thế nào |
| F | Customer, Marketing & Growth | 5–7 | Họ thu hút và giữ khách bằng cách nào |
| G | Financial & Business Model | 5–7 | Họ kiếm tiền từ đâu |
| H | Partnership & Ecosystem | 3–4 | Hệ sinh thái đối tác ra sao |
| I | Strategic Assessment & Recommendations | 8–10 | MAS nên làm gì, làm ngay cái nào |
| J | Appendix & Evidence | không giới hạn | Nguồn, phương pháp, trạng thái xác minh |

Deck Q3/2026 thực tế sắp theo 12 chương. Bảng ánh xạ ở `mas-ci-dung-deck/references/cau-truc-deck.md`.

## 5. Lộ trình: 8–10 tuần

| Giai đoạn | Thời gian | Việc chính | Deliverable |
|---|---|---|---|
| Phase 0 | Tuần 1 | Chốt Top 20, xác minh hạng 11–20, lấp quý thiếu trong chuỗi HOSE, dựng template | Research Framework |
| Phase 1 | Tuần 2–5 | 11 công ty Top 10 theo mẫu 8 mục | Top 10 Intelligence Profiles |
| Phase 2 | Tuần 6–7 | Mở rộng 10 công ty, benchmark thị phần và sản phẩm | Top 20 Competitive Landscape |
| Phase 3 | Tuần 8 | SWOT, Gap, Opportunity Mapping, khuyến nghị | Strategic Recommendations |
| Phase 4 | Tuần 9–10 | Hoàn thiện slide, kiểm chứng số, chuẩn hóa biểu đồ và nguồn | Final Executive Intelligence Deck |

**Điểm dừng cần Ban điều hành hoặc người dùng chốt:**
1. Danh sách Top 10 (kể cả DNSE).
2. Danh sách Top 20 và dự phòng.
3. Có cấp số nội bộ MAS không.
4. Trọng số scorecard.

## 6. Sổ rủi ro dữ liệu (đã gặp thật)

| Mức | Rủi ro | Cách xử lý |
|---|---|---|
| CAO | Trang biểu phí chặn bot (TCBS, VNDirect từ chối; SSI, Pinetree 404; trang MAS rỗng) | Người dùng mở tay hoặc lấy biểu phí qua nghiệp vụ; mở bằng trình duyệt thật |
| CAO | Bốn pháp nhân cùng tên Mirae Asset | Truy về tài liệu ghi tên pháp nhân |
| CAO | Không có thống kê dư nợ ký quỹ toàn ngành chính thức (bốn nguồn chênh 5.500–8.000 tỷ) | Không ghép chuỗi nhiều nguồn mà không ghi chú |
| TB | 60–70% ô ma trận tính năng chưa xác minh | Phải mở và thử từng app (khoảng 2 tuần cho 11 công ty); xin người dùng ảnh chụp màn hình |
| TB | Facebook, TikTok, Zalo OA chặn thu thập | Thu thủ công một lần, ghi ngày; YouTube lấy được đủ |
| TB | Số kênh đối tác đều tự công bố | Dùng làm mốc tham chiếu, không phải chuẩn |
| TB | Chuỗi HOSE thiếu quý (Q1/2025, Q3/2025 từng thiếu) | Lấp từ PDF gốc theo mẫu đường dẫn |
| TB | MAS không công bố báo cáo thường niên từ 2019 | Phần nội bộ MAS phụ thuộc số Ban điều hành cấp |
