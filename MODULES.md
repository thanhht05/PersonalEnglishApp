# Phân Chia Module Dự Án: TeoEnglish

Tài liệu này chia nhỏ dự án từ [PROJECT_IDEA.md](./PROJECT_IDEA.md) thành **8 module độc lập**, sắp xếp theo thứ tự thực hiện từ nền tảng đến hoàn thiện để dễ code, dễ kiểm thử và dễ mở rộng.

---

## Tổng quan Luồng Phụ Thuộc

```mermaid
flowchart LR
  M1["Module 1: Core & PWA"] --> M2["Module 2: Data & Storage"]
  M2 --> M3["Module 3: Folders"]
  M3 --> M4["Module 4: Words & Auto-Fill"]
  M2 --> M5["Module 5: SRS Engine (SM-2)"]
  M4 --> M6["Module 6: Ôn tập 3 giai đoạn"]
  M5 --> M6
  M3 --> M7["Module 7: Dashboard & Streak"]
  M6 --> M7
  M5 --> M8["Module 8: Thông báo & Deploy"]
  M7 --> M8
```

---

## Chi Tiết Các Module

### Module 1: Khởi tạo Dự án, UI Nền tảng & PWA
**Mục tiêu:** Dựng khung ứng dụng chạy mượt trên cả điện thoại (mobile-first) và máy tính, cài được ra màn hình chính.

- **Công việc chính:**
  - Khởi tạo dự án **React + Vite + Tailwind CSS**.
  - Cấu hình điều hướng (`react-router-dom`) với thanh điều hướng dưới cùng (Bottom Nav cho điện thoại) / Sidebar (cho máy tính): *Tổng quan*, *Thư mục*, *Ôn tập*.
  - Xây dựng các component dùng chung: Button, Modal, Input, Toast thông báo, Loading skeleton, Empty state.
  - Cấu hình `vite-plugin-pwa` (file `manifest.json`, icon app, theme color, Service Worker cache cơ bản).
- **Đầu ra (Done khi):** Chạy được khung app có chuyển trang mượt, cài thử được dạng PWA trên trình duyệt.

---

### Module 2: Cơ sở dữ liệu, Lưu trữ & Đồng bộ (Data Layer)
**Mục tiêu:** Thiết kế cấu trúc dữ liệu chuẩn và tầng truy xuất dữ liệu (Service/Repository) cho cả Cloud (Supabase) hoặc Local (IndexedDB).

- **Cấu trúc bảng dữ liệu cốt lõi:**
  1. `folders`: `id`, `name`, `icon`, `color`, `created_at`
  2. `words`: `id`, `folder_id`, `term`, `meaning`, `ipa`, `example`, `image_url`, `audio_url`, `note`, `created_at`
  3. `word_srs` (hoặc gộp vào `words`): `ease_factor`, `interval_days`, `repetitions`, `next_review_at`, `last_reviewed_at`, `status` (`new` | `learning` | `mastered`)
  4. `review_logs`: `id`, `word_id`, `rating` (`again` | `hard` | `good` | `easy`), `reviewed_at` *(dùng để tính Streak và biểu đồ tuần/tháng)*
- **Công việc chính:**
  - Khởi tạo dự án **Supabase** (PostgreSQL + Storage bucket lưu ảnh) và cấu hình biến môi trường `.env`.
  - Viết tầng `storageService` / `api` tách biệt để UI không phụ thuộc trực tiếp vào DB (dễ chuyển đổi giữa Supabase và IndexedDB nếu cần).
  - Viết tiện ích nén ảnh nhẹ trên client (resize/WebP) trước khi upload để tiết kiệm dung lượng.
- **Đầu ra (Done khi):** Đọc/ghi/xóa dữ liệu mẫu thành công và upload được ảnh nén lên Storage.

---

### Module 3: Quản lý Thư mục (Folders / Decks)
**Mục tiêu:** Cho phép tổ chức từ vựng theo từng chủ đề rõ ràng và nhìn thấy ngay lượng bài cần ôn.

- **Công việc chính:**
  - Màn hình danh sách thư mục dạng lưới/thẻ (Card).
  - Mỗi thẻ thư mục hiển thị: Tên, Icon, Màu sắc, **Tổng số từ**, **Số từ đã thuộc**, và **Badge số từ đến hạn ôn hôm nay**.
  - Form Tạo / Sửa / Xóa thư mục (có xác nhận trước khi xóa để tránh mất từ).
  - Màn hình chi tiết thư mục: hiển thị danh sách từ bên trong, thanh tìm kiếm, lọc theo trạng thái (*Mới*, *Đang học*, *Đã thuộc*), và nút **Ôn riêng thư mục này**.
- **Đầu ra (Done khi):** Tạo, sửa, xóa thư mục được và thấy đúng số lượng từ/số từ đến hạn của từng thư mục.

---

### Module 4: Quản lý Từ vựng & Tự động điền (Words & Auto-Enrich)
**Mục tiêu:** Thêm/sửa từ mới vào thư mục nhanh nhất có thể mà vẫn đảm bảo bắt buộc đủ **Hình ảnh + Câu ví dụ + Phiên âm IPA**.

- **Công việc chính:**
  - Form thêm/sửa từ vựng với **ràng buộc bắt buộc** 5 trường:
    - Từ tiếng Anh (`term`)
    - Nghĩa tiếng Việt (`meaning`)
    - Phiên âm IPA (`ipa`)
    - Câu ví dụ (`example`) — hỗ trợ tự động in đậm từ đang học trong câu
    - Hình ảnh minh họa (`image_url`)
  - **Tích hợp tra từ điển tự động:**
    - Gọi **Free Dictionary API** khi nhập từ → tự điền **Phiên âm IPA**, gợi ý **Câu ví dụ** và lấy **link audio phát âm** (có fallback sang **Web Speech API** đọc giọng US/UK nếu API không có audio).
  - **Tích hợp chọn hình ảnh nhanh:**
    - Hộp tìm kiếm ảnh trực tiếp trong form qua **Pixabay API / Unsplash API** (gõ từ tiếng Anh → bấm chọn 1 ảnh).
    - Hỗ trợ tải ảnh từ máy / dán ảnh trực tiếp (`Ctrl + V`) hoặc dán URL ảnh.
  - Component `AudioButton` dùng chung để nghe phát âm bất cứ lúc nào.
- **Đầu ra (Done khi):** Gõ 1 từ tiếng Anh, tự lấy được IPA + gợi ý ví dụ + chọn ảnh trong vài giây và lưu vào thư mục thành công.

---

### Module 5: Lõi Thuật toán Lặp lại Ngắt quãng (SRS Engine - SM-2)
**Mục tiêu:** Xử lý toàn bộ logic tính toán lịch ôn tập độc lập với giao diện (thuần logic, dễ test).

- **Công việc chính:**
  - Cài đặt thuật toán **SM-2** cho 4 mức đánh giá:
    - **Quên (Again):** Reset tiến độ, đưa lại vào hàng đợi ôn ngay trong phiên hiện tại.
    - **Khó (Hard):** Giữ khoảng cách ngắn (VD: 1 ngày), giảm nhẹ `ease_factor`.
    - **Tốt (Good):** Tăng khoảng cách chuẩn (1 ngày → 3–4 ngày → 7 ngày → 15 ngày → ...).
    - **Dễ (Easy):** Tăng khoảng cách nhanh hơn và tăng `ease_factor`.
  - Hàm truy vấn danh sách từ đến hạn (`next_review_at <= hiện tại`) theo **1 thư mục** hoặc **toàn bộ thư mục**.
  - Quy ước chuyển trạng thái từ (`new` → `learning` → `mastered`).
- **Đầu ra (Done khi):** Đưa vào 1 từ + đánh giá → trả ra chính xác ngày ôn tiếp theo và trạng thái mới.

---

### Module 6: Luồng Ôn tập 3 Giai đoạn (Study Session)
**Mục tiêu:** Trải nghiệm học tập cốt lõi bắt buộc mỗi từ đi tuần tự qua đủ **3 giai đoạn liên tiếp: Flashcard → Nghe → Viết lại từ**, xong trọn vẹn 1 từ mới chuyển sang từ tiếp theo (**không cho chọn lẻ hay bỏ qua giai đoạn**).

- **Công việc chính:**
  - **Bộ điều phối phiên học (`StudySession`):**
    - Quy trình cố định cho **từng từ một**: `Từ A (Giai đoạn 1 → Giai đoạn 2 → Giai đoạn 3 → Đánh giá SRS)` → `Từ B (Giai đoạn 1 → Giai đoạn 2 → Giai đoạn 3 → Đánh giá SRS)` → ... Không hiển thị menu chọn chế độ/giai đoạn riêng lẻ.
    - Thanh tiến độ hiển thị số từ (`3 / 10 từ`) và chỉ báo bước hiện tại của từ đang học (`Bước 1/3: Flashcard` → `Bước 2/3: Nghe` → `Bước 3/3: Viết lại từ`).
    - Quản lý hàng đợi từ (từ nào bấm *Quên* sẽ tự quay lại cuối phiên để ôn lại đủ 3 giai đoạn).
  - **Giai đoạn 1 — Flashcard:**
    - Hiệu ứng lật thẻ mượt.
    - Mặt trước: Từ tiếng Anh + IPA + nút nghe (có nút bật/tắt chế độ nâng cao: chỉ hiện **Hình ảnh + Câu ví dụ đục lỗ**).
    - Mặt sau: Hình ảnh, Nghĩa tiếng Việt, Câu ví dụ hoàn chỉnh, Ghi chú → bấm **Tiếp tục sang Nghe**.
  - **Giai đoạn 2 — Nghe (Listening):**
    - Tự động phát âm thanh của từ (US/UK), có nút nghe lại / nghe chậm.
    - Hiển thị các lựa chọn (4 đáp án nghĩa/từ lấy ngẫu nhiên từ kho từ) để luyện phản xạ nhận diện âm thanh → chọn đúng xong chuyển thẳng sang **Viết lại từ**.
  - **Giai đoạn 3 — Viết lại từ đó (Dictation / Typing):**
    - Phát âm thanh + hiển thị gợi ý hình ảnh/nghĩa (tùy chọn ẩn/hiện).
    - Ô nhập chính tả: kiểm tra khớp từ, tô màu xanh/đỏ ký tự sai nếu gõ nhầm và cho gõ lại cho đến khi đúng.
  - **Đánh giá SRS & Chuyển từ tiếp theo:**
    - Sau khi hoàn thành đủ 3 giai đoạn của từ đó, hiện 4 nút *Quên / Khó / Tốt / Dễ* (kèm nhãn thời gian ôn lại dự kiến như `1 ngày`, `4 ngày`, `7 ngày`) rồi tự động chuyển sang **từ tiếp theo**.
    - Màn hình hoàn thành buổi học (số từ đã ôn, độ chính xác, cập nhật Streak).
- **Đầu ra (Done khi):** Bấm vào ôn tập, từng từ đi tuần tự qua đủ 3 giai đoạn không thể bỏ bước, xong từ này tự động qua từ kế tiếp và cập nhật lịch ôn vào DB.

---

### Module 7: Màn hình Tổng quan & Thống kê (Dashboard & Streak)
**Mục tiêu:** Cung cấp cái nhìn nhanh mỗi ngày khi mở app và tạo động lực duy trì thói quen học.

- **Công việc chính:**
  - **MVP (Giai đoạn 1):**
    - 3 thẻ chỉ số: **Cần ôn hôm nay**, **Từ mới**, **Tổng số từ đã thuộc**.
    - Tính toán **Chuỗi ngày học liên tiếp (Streak)** dựa trên `review_logs` và thanh tiến độ mục tiêu ngày (VD: `7/10 từ hôm nay`).
    - 2 nút thao tác lớn: **Bắt đầu ôn tập ngay** và **+ Thêm từ mới**.
  - **Mở rộng (Giai đoạn 2):**
    - Biểu đồ thống kê số từ đã học/ôn theo **tuần / tháng** (dùng Recharts hoặc Chart.js).
- **Đầu ra (Done khi):** Mở app lên thấy ngay hôm nay cần làm gì và số liệu tự cập nhật sau mỗi buổi học.

---

### Module 8: Thông báo Nhắc học & Triển khai (Notifications & Deploy)
**Mục tiêu:** Đưa app lên internet miễn phí để cài lên iPhone/Android và nhắc học khi có từ đến hạn.

- **Công việc chính:**
  - Deploy bản production lên **Vercel** hoặc **Cloudflare Pages** (tự động build khi push Git).
  - Kiểm thử cài PWA trên **iPhone (Safari → Thêm vào Màn hình chính)** và **máy tính Windows**.
  - *(Tùy chọn bật khi cần)* Tích hợp **Thông báo nhắc học**:
    - Cách A: Web Push API (VAPID) + Cron Job kiểm tra từ đến hạn.
    - Cách B: Gửi tin nhắc qua **Telegram Bot** kèm link vào thẳng trang ôn tập.
- **Đầu ra (Done khi):** Mở được link app trên điện thoại, cài ra màn hình chính chạy như app thật và đồng bộ mượt giữa PC với điện thoại.

---

## Cấu Trúc Thư Mục Code Đề Xuất (`src/`)

```text
src/
├── components/        # UI dùng chung (Button, Modal, AudioButton, Layout...)
├── modules/
│   ├── dashboard/     # Module 7: Trang chủ, Streak, Biểu đồ
│   ├── folders/       # Module 3: Danh sách & chi tiết thư mục
│   ├── words/         # Module 4: Form thêm từ, API từ điển, tìm ảnh
│   └── study/         # Module 6: Phiên ôn tập (Flashcard, Listening, Typing)
├── core/
│   ├── srs/           # Module 5: Thuật toán SM-2 & tính lịch ôn
│   └── storage/       # Module 2: Supabase client, nén ảnh, repositories
├── pages/             # Gắn route cho từng màn hình
└── main.tsx           # Module 1: Khởi tạo App & đăng ký PWA
```

---

## Checklist Triển Khai Theo Thứ Tự Ưu Tiên

- [x] **Bước 1a:** Module 1 (Khởi tạo Vite + React + TypeScript + Tailwind + PWA).
- [x] **Bước 1b:** Module 2 (Kết nối Supabase & tạo bảng, tầng StorageAdapter + IndexedDB + nén ảnh).
- [x] **Bước 2a:** Module 3 (Quản lý Thư mục).
- [x] **Bước 2b:** Module 4 (Thêm từ mới có IPA, Ví dụ, Hình ảnh).
- [x] **Bước 3a:** Module 5 (Thuật toán SM-2 & SRS Service).
- [x] **Bước 3b:** Module 6 (Ôn tập 3 giai đoạn: Flashcard → Nghe → Viết lại từ).
- [x] **Bước 4a:** Module 7 (Dashboard, Streak, mục tiêu ngày & biểu đồ 7 ngày).
- [x] **Bước 4b:** Module 8 (Cấu hình SPA deploy Vercel/Cloudflare Pages & PWA sẵn sàng cài lên điện thoại).
- [ ] **Bước 5 (Giai đoạn 2):** Biểu đồ thống kê tuần/tháng & Thông báo nhắc học nâng cao.
