# Ý Tưởng Dự Án: App Học Từ Vựng Tiếng Anh Ngắt Quãng (TeoEnglish)

## 1. Tổng quan & Mục tiêu

Xây dựng một ứng dụng cá nhân hỗ trợ **thêm từ vựng tiếng Anh theo thư mục** và **ôn tập theo phương pháp lặp lại ngắt quãng (Spaced Repetition - SRS)**.

### Điều kiện & Ràng buộc thực tế

- **Không cần đưa lên App Store / Google Play.**
- **Không có MacBook** (phát triển trên Windows).
- Dùng tiện lợi trên cả **điện thoại (iPhone / Android)** và **máy tính**.

---

## 2. Giải pháp triển khai: PWA (Progressive Web App)

Thay vì build app native iOS (yêu cầu MacBook & tài khoản Apple Developer), dự án sử dụng mô hình **PWA**:

- Triển khai miễn phí lên nền tảng web (Vercel / Cloudflare Pages / GitHub Pages).
- Cài trực tiếp ra màn hình chính điện thoại:
  - **iPhone (iOS 16.4+):** Mở bằng Safari → _Chia sẻ_ → _Thêm vào Màn hình chính_.

---

## 3. Tính năng cốt lõi (Phiên bản MVP)

### 3.1. Quản lý theo Thư mục (Folders / Decks)

- Tạo, sửa tên, đổi màu/icon và xóa thư mục theo chủ đề (VD: _Giao tiếp_, _Công việc_, _Du lịch_, _IELTS_...).
- Mỗi thư mục hiển thị:
  - Tổng số từ đã thêm.
  - Tiến độ đã thuộc.
  - **Số từ đang đến hạn ôn hôm nay** (badge nổi bật).
- Hỗ trợ 2 chế độ học: **Ôn riêng từng thư mục** hoặc **Ôn gộp toàn bộ từ đến hạn**.

### 3.2. Thêm từ mới vào Thư mục

Mỗi từ vựng **bắt buộc** có đầy đủ các thành phần giúp nhớ sâu theo ngữ cảnh và hình ảnh:

| Thành phần            | Bắt buộc | Hỗ trợ nhập nhanh                                                                              |
| :-------------------- | :------: | :--------------------------------------------------------------------------------------------- |
| **Từ tiếng Anh**      |    Có    | Nhập tay                                                                                       |
| **Nghĩa tiếng Việt**  |    Có    | Nhập tay / ghi chú mẹo nhớ                                                                     |
| **Phiên âm IPA**      |  **Có**  | Tự động tra IPA & audio phát âm (US/UK) qua API từ điển miễn phí;                              |
| **Câu ví dụ**         |  **Có**  | Tự động gợi ý câu ví dụ mẫu; cho phép tự viết câu theo ngữ cảnh cá nhân (tự in đậm từ cần học) |
| **Hình ảnh minh họa** |  **Có**  | 3 cách thêm: tìm ảnh nhanh trong app (Pixabay/Unsplash)                                        |

### 3.3. Học theo kiểu ngắt quãng (Spaced Repetition - SRS) — Ôn tập 3 giai đoạn

Áp dụng thuật toán **SM-2 (kiểu Anki)** tự động tính ngày ôn tiếp theo cho từng từ. Khi ôn tập, mỗi từ đi qua **3 giai đoạn**:

1. **Giai đoạn 1 — Flashcard:**
   - **Mặt trước thẻ:** Hiển thị từ tiếng Anh + Phiên âm IPA + nút nghe phát âm (có tùy chọn chế độ nâng cao: chỉ hiện **Hình ảnh + Câu ví dụ đục lỗ** để tự nhớ ra từ).
   - **Mặt sau thẻ:** Hiển thị đầy đủ Hình ảnh, Nghĩa tiếng Việt, Câu ví dụ hoàn chỉnh và Ghi chú.
2. **Giai đoạn 2 — Nghe:**
   - Phát âm thanh của từ (US/UK) để người học luyện phản xạ nghe, nhận diện đúng từ và nghĩa tương ứng.
3. **Giai đoạn 3 — Viết lại từ đó:**
   - Nghe phát âm (kèm gợi ý hình ảnh/nghĩa nếu cần) và **tự gõ lại chính xác từ tiếng Anh** để kiểm tra chính tả và nhớ sâu.

- **Giãn lịch tự động theo thang mốc cố định (không cần bấm Quên / Khó / Tốt / Dễ):**
  - Mọi từ đi chung thang: **`1 → 2 → 4 → 7 → 15 → 30 ngày`** (đạt mốc 30 ngày chuyển thành **Đã thuộc**).
  - Nếu hoàn thành Bước 2 (Nghe) và Bước 3 (Viết lại) đúng ngay từ đầu → tự động lên mốc tiếp theo và tự chuyển từ sau ~1 giây.
  - Nếu có lỗi hoặc bấm *Xem đáp án* → từ đó tự quay lại cuối buổi để ôn lại đủ 3 bước rồi mới lên mốc.
- **Chế độ Ôn tự do (Practice Mode — không tính tiến độ):**
  - Cho phép bấm **Ôn lại** trên từng từ cụ thể hoặc **Ôn tự do cả thư mục** bất kỳ lúc nào (kể cả khi chưa đến hạn) mà không làm thay đổi lịch ôn chính thức.

### 3.4. Màn hình Tổng quan (Dashboard)

- Thống kê nhanh trong ngày: **Từ cần ôn hôm nay**, **Từ mới**, **Tổng từ đã thuộc**.
- Theo dõi **Chuỗi ngày học liên tiếp (Streak)** và mục tiêu số từ mỗi ngày.
- Nút thao tác nhanh: **Bắt đầu ôn tập** và **+ Thêm từ mới**.

---

## 5. Lưu trữ & Đồng bộ dữ liệu

- **Hướng đồng bộ Cloud (Khuyên dùng khi có thông báo & dùng cả PC + điện thoại):**
  - Sử dụng **Supabase** (gói miễn phí): lưu danh sách thư mục, từ vựng, lịch sử ôn tập SRS, và lưu ảnh nén (1GB miễn phí lưu được hàng nghìn ảnh).
  - Thêm từ + ảnh trên máy tính Windows, tối cầm điện thoại mở ra học ngay lập tức và nhận thông báo tự động.
- **Hướng Offline-first (Tối giản):**
  - Lưu cục bộ trên thiết bị (IndexedDB)

---

## 6. Công nghệ đề xuất (Tech Stack)

- **Frontend & PWA:** React (Vite) + Tailwind CSS + `vite-plugin-pwa` (hỗ trợ cài app & Service Worker).
- **Database, Auth & Lưu ảnh:** Supabase (PostgreSQL + Storage).
- **Thông báo nhắc học:** Web Push API (VAPID) + Cron Job miễn phí (hoặc Telegram Bot API).
- **Tiện ích điền từ tự động:**
  - Tra phiên âm IPA, ví dụ & audio: Free Dictionary API + Web Speech API.
  - Tìm ảnh minh họa nhanh: Pixabay API / Unsplash API (miễn phí).
- **Hosting:** Vercel hoặc Cloudflare Pages (miễn phí).

---

## 7. Lộ trình phát triển dự kiến

### Giai đoạn 1 — Bản MVP dùng được ngay

1. Tạo & quản lý **Thư mục từ vựng**.
2. Form **Thêm từ mới** bắt buộc đủ: Hình ảnh, Câu ví dụ, Phiên âm IPA (có tự động tra từ điển & tìm ảnh).
3. Màn hình **Ôn tập 3 giai đoạn (Flashcard → Nghe → Viết lại từ)** + **Thuật toán SRS (SM-2)**.
4. Đồng bộ dữ liệu Cloud (Supabase) & đóng gói **PWA** cài lên điện thoại.

### Giai đoạn 2 — Mở rộng & Nâng cao

- Biểu đồ thống kê tiến độ học theo tuần/tháng.
