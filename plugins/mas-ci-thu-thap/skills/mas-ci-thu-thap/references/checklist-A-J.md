# Master checklist: mười nhóm, áp cho từng công ty

Mỗi dòng là một trường dữ liệu. Trường nào không có nguồn thì ghi "Chưa xác minh".

## A · Company & Market

| Trường | Nơi tìm |
|---|---|
| Lịch sử, cổ đông, định vị công bố | Website (Giới thiệu), BCTN, Vietstock hồ sơ DN |
| Vốn điều lệ và lịch sử tăng vốn theo năm | BCTC, nghị quyết ĐHĐCĐ, UBCKNN |
| Thị phần bốn thị trường theo quý (HOSE, HNX, UPCoM, phái sinh) | PDF thị phần HOSE và HNX |
| Ban lãnh đạo, thay đổi nhân sự cấp cao | Công bố thông tin, báo chí |
| Ba thay đổi chiến lược lớn nhất trong 3 năm | BCTN, phát biểu ĐHĐCĐ, báo chí |

## B · Product & Service

| Trường | Ghi chú |
|---|---|
| Mười dòng sản phẩm: có hay không | Cơ sở, phái sinh, margin, ứng trước, trái phiếu, CCQ/ETF, CW, quản lý tài sản/robo, sản phẩm tích lũy, khách tổ chức/nước ngoài |
| Biểu phí và điều kiện từng dòng | Có bậc thang, gói, điều kiện khách mới. Ghi ngày hiệu lực |
| Phân khúc mục tiêu | Theo định vị công bố và thiết kế sản phẩm |
| Mô hình doanh thu từng dòng | Phí, lãi, chênh lệch, hoa hồng phân phối |
| Đối chiếu với danh mục MAS | Cột MAS luôn đứng cạnh |

## C · Digital Product & Feature

- **15 nhóm tính năng, 12 trường mỗi tính năng.** Các nhóm gồm:
  - mở tài khoản và eKYC; nạp rút; bảng giá; đặt lệnh và lệnh điều kiện;
  - phái sinh; margin; danh mục và lãi lỗ; cảnh báo;
  - phân tích và báo cáo; AI và trợ lý; sản phẩm đầu tư và tích lũy;
  - cộng đồng/social; học tập; hỗ trợ khách hàng; bảo mật và đăng nhập.
- **12 trường mỗi tính năng:**
  - có hay không; tên gọi; kênh (app, web); ngày ra mắt; mức độ (cơ bản, nâng cao);
  - điều kiện dùng; phí; số bước; ảnh chụp; nguồn; trạng thái; khoảng cách với MAS.
- **Ảnh chụp thật** khi thu được. Ảnh do người dùng chụp phải làm mờ thông tin cá nhân (`skill-mas-tai-lieu/scripts/blur_pii.js`).
- **Đánh giá UX/UI** phải dựa trên điều quan sát được, không dựa cảm tính.
- **Quy trình mở tài khoản**: số bước và thời gian thực tế.
- **Điểm app**: App Store và Google Play (điểm, số lượt đánh giá, ngày đọc). Ghi thêm chủ đề phàn nàn chính và lịch sử cập nhật 12 tháng.

## D · Technology, Data & AI

- Sản phẩm AI có tên riêng và ngày ra mắt.
- Open API: loại API, đối tượng dùng, có tài liệu công khai không.
- CRM, CDP, marketing automation: chỉ ghi khi công ty đã công bố.
- Tách công nghệ khách thấy với công nghệ nội bộ.
- **Không suy đoán nhà cung cấp** khi không có nguồn. Tin tuyển dụng chỉ là tín hiệu, ghi trạng thái "Tham khảo".

## E · Customer & User

- Tổng số tài khoản và số tài khoản hoạt động. Nguồn: VSDC theo năm, công ty tự công bố.
- Tăng trưởng tài khoản theo năm.
- Bốn phân khúc nhà đầu tư.
- MAU, DAU, CAC, LTV: **chỉ ghi khi công ty đã công bố**, không tự ước.
- Hành vi giao dịch, nếu có dữ liệu.

## F · Marketing, Growth & Distribution

- **Quy mô kênh:**
  - YouTube lấy được đủ: người đăng ký, số video, tổng lượt xem, livestream.
  - Facebook, TikTok, Zalo phải thu tay một lần và ghi ngày.
- **Chính sách hoa hồng môi giới và cộng tác viên.**
- **Chương trình giới thiệu và affiliate.**
- **Khuyến mại đang chạy:** giá trị cụ thể, thời hạn.
- **Kênh nội dung tách thương hiệu.**

## G · Financial & Business Model

- Doanh thu theo năm, tách năm nguồn thu: môi giới, cho vay, tự doanh, IB, khác.
- Biên lãi gộp từng mảng. Thường là ước tính từ BCTC, phải ghi phép tính.
- Dư nợ ký quỹ và tỷ lệ trên vốn chủ (trần 200%).
- LNTT, LNST, ROE (và ROA, CIR nếu tính được).
- Mô hình thuê bao, nếu có.

## H · Partnership & Ecosystem

- **Đối tác:** ngân hàng, ví, fintech, dữ liệu.
- **Mức tích hợp:** chỉ giới thiệu, mở tài khoản, hay đặt lệnh ngay trong app đối tác.
- **Kết quả định lượng của từng hợp tác.** Thường do công ty tự công bố; dùng làm mốc tham chiếu.
- **Chia sẻ doanh thu:** ghi nếu có công bố. Thường không có.
- **Embedded finance.**

## I · Competitive Assessment

Phần này giao cho `mas-ci-cham-diem`:
- SWOT có bằng chứng cho từng ô;
- USP công bố so với USP quan sát được;
- Positioning Matrix;
- Scorecard;
- Gap với MAS.

## J · Strategic Opportunities

Phần này cũng giao cho `mas-ci-cham-diem`:
- sản phẩm và tính năng đề xuất;
- nguồn thu mới;
- sáng kiến AI;
- đối tác;
- tách việc làm ngay với đầu tư dài hạn.
