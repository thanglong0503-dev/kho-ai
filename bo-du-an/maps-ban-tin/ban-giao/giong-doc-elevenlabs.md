# Giọng đọc ElevenLabs cho MAPS – Bản tin thị trường (chuyên gia đề xuất 30.11.2026, chờ anh nghe thử và chốt)

## Tiêu chí (100 điểm)
| Tiêu chí | Điểm |
|---|---|
| Rõ con số và dấu thanh | 25 |
| Độ tin cậy, chất phát thanh viên | 20 |
| Vùng miền: Bắc ưu tiên (chuẩn bản tin), Nam chuẩn là phương án hai | 15 |
| Năng lượng hợp short, giữ 3,5–3,9 tiếng/giây | 15 |
| Giới tính, tuổi cảm nhận 30–45 | 10 |
| Ổn định giữa các lần tạo | 10 |
| Chạy được model có tiếng Việt và mốc thời gian | 5 |

## Danh sách nghe thử (voice_id lấy từ danh bạ bên thứ ba json2video.com, phải xác minh bằng `GET /v1/voices/{id}`)
1. Hien – `jdlxsPOZOHdGEfcItXVu` – nữ, Bắc, trung niên, "Warm and Deep Broadcaster".
2. Thai – `xVv8qLTTnsYnrysc2Lx4` – nam, Bắc, trung niên, trầm trang trọng.
3. Tuan TLU – `9EE00wK5qV6tPtpQIxvy` – nam, trung niên, "news and storytelling", chưa rõ miền.
4. Thanh – `N0Z0aL8qHhzwUHwRBcVo` – nữ, Nam (Sài Gòn), trẻ, hợp đọc tin.
Dự phòng: MC Anh Đức `XBDAUT8ybuJTTCoOLSUj`, Hoàng Đặng `ipTvfDXAg1zowfF1rv9w`.

## Kết quả kiểm 30.11.2026 (Chrome, tài khoản anh)
- Cả 4 giọng có thật trên Voice Library: Hien "Warm and Deep Broadcaster" (Northern, 71,7K lượt dùng), Thai "Deep, Formal and Professional" (Northern, 13,4K), Tuan "Friendly, Calm and Trustworthy" (Standard, 40,5K), Thanh "Clear, Steady and Informative" (Southern, 17,9K).
- Tạo giọng thử bị chặn: tài khoản đang ở gói miễn phí và ElevenLabs tắt gói miễn phí cho mạng văn phòng ("Unusual activity detected"). Cần gói trả phí (anh quyết) mới tạo được giọng và dùng API.
- Trong lúc chờ: nghe bản giới thiệu sẵn của từng giọng ở Voice Library (nút phát cạnh tên giọng), link `https://elevenlabs.io/app/voice-library?search=<voice_id>`.

## Vòng 2 (30.11.2026): anh chưa vừa ý 4 giọng trên (nghe giả, chưa hợp tài chính)
Anh chọn: **MC trẻ, năng động**; Nam Bắc, Nữ Bắc, Nam miền Nam. Lọc Voice Library: tiếng Việt, tuổi trẻ (3.528 giọng), từ khóa news/host/MC/podcast/review/confident. Shortlist (lượt dùng tại 30.11.2026), nghe bằng link `https://elevenlabs.io/app/voice-library?search=<tên>`:
- Nam Bắc: Nhật Phong – Narrative & Compelling (74K) · Minh Son – Commentary & Review (6,5K) · Trung Caha – Articulate and Informative ("storytelling & news reports") · Anh Duy – Playful & Confident (454).
- Nữ Bắc: Vy – Modern News & Tech Host (311) · Oanh – Book Review & Podcast (9,3K) · Mai Anh – Vietnamese News Anchor (3,9K).
- Nam miền Nam: Ngoc Cuong – Vietnamese MC (2,1K) · Phú Hảo – Confident tone (296).

## Model và thông số
- `eleven_multilingual_v2` **không có tiếng Việt**. Dùng `eleven_v4` (chính) và `eleven_flash_v2_5` (mốc so sánh); `eleven_v3` có thể không nhận `speed`.
- Khởi điểm: stability 0.55, similarity_boost 0.75, style 0, use_speaker_boost true, speed 1.0; `language_code: "vi"`, `seed` cố định.
- Khóa nhịp: đo tiếng/giây từ mốc thời gian, chỉnh `speed` = 3,7 / số đo (giữ 0.9–1.1).
- Phụ đề karaoke: `POST /v1/text-to-speech/{voice_id}/with-timestamps` trả `alignment` theo ký tự; gom thành từ. Đặt `apply_text_normalization: "off"` và tự viết số thành chữ để mốc khớp phụ đề.

## Viết số cho máy đọc
11% → mười một phần trăm · 1,5 → một phẩy năm · 0,5 → không phẩy năm · 2,25 → hai phẩy hai mươi lăm · tháng 10 → tháng mười · 1.234 → một nghìn hai trăm ba mươi tư · Q2/2026 → quý hai năm hai nghìn không trăm hai mươi sáu · VCB → vê xê bê.

## Đoạn nghe thử (45 tiếng)
Lãi vay một số ngân hàng đã vượt mười một phần trăm một năm. Vì sao chưa giảm, dù đã có yêu cầu? Ngân hàng Nhà nước yêu cầu giảm lãi vay một phẩy năm đến hai điểm phần trăm vào nửa cuối tháng mười.

## Cách chạy nghe thử
`powershell -NoProfile -ExecutionPolicy Bypass -File engine-v2\tts-thu.ps1` (cần biến môi trường `ELEVENLABS_API_KEY` do anh tự đặt). Kết quả: `ban-giao/giong-thu/<giọng>-<model>.mp3`, `.json` mốc thời gian, `bang-do.csv` (tiếng/giây).

Nguồn: elevenlabs.io/docs (models, convert-with-timestamps), viblo.asia (multilingual v2 không hỗ trợ vi), json2video.com (danh bạ giọng Việt).
