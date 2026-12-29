# Hướng dẫn kết nối Google Sheets (0đ, 5 phút) — Học Cùng Hoàng

Cách này cực kỳ đơn giản, **không tốn tiền thuê server**, dữ liệu học viên, duyệt 2k/15k, nhật ký đăng nhập, mã kích hoạt, chat hỗ trợ và ảnh biên lai đều nằm gọn trong **Google Drive cá nhân của bạn**.

---

## Bước 1: Tạo file Google Sheets mới
1. Vào https://sheets.google.com → bấm **Trống (+)** để tạo 1 bảng tính mới.
2. Đặt tên ví dụ: **`Hoc Cung Hoang - Database`** (để chế độ **Riêng tư**, không cần chia sẻ công khai).

## Bước 2: Dán mã Google Apps Script
1. Trong bảng tính, chọn menu **Tiện ích mở rộng (Extensions)** → **Apps Script**.
2. Xóa toàn bộ dòng `function myFunction() {}` mặc định.
3. Mở file [google-apps-script.gs](google-apps-script.gs), **copy toàn bộ** và dán vào Apps Script → bấm **Lưu (`Ctrl + S`)**.

## Bước 3: Chạy khởi tạo bảng & thư mục Drive (1 lần duy nhất)
1. Ở thanh trên cùng Apps Script, chọn hàm **`setupSheets`** rồi bấm **Chạy (Run)**.
2. Nếu Google hỏi cấp quyền: bấm **Xem lại quyền** → chọn Gmail của bạn → **Nâng cao** → **Đi tới dự án (không an toàn)** → **Cho phép**.
3. Quay lại Google Sheets sẽ thấy **8 tab tự động xuất hiện**:
   - `HocVien` (tài khoản, mật khẩu đã mã hóa SHA-256, gói 2k/15k, trạng thái duyệt, link biên lai)
   - `HoiThoai` & `TinNhan` (chat hỗ trợ với Admin)
   - `MaKichHoat` (mã `HOANG-2K`, `HOANG-15K`…)
   - `BoDe` & `TaiLieu` (đề và tài liệu dùng chung cho mọi máy)
   - `CaiDat` (STK, giá 2k/15k, mật khẩu Admin đã mã hóa)
   - `NhatKyDangNhap` (lịch sử đăng nhập)

## Bước 4: Xuất bản lấy đường dẫn kết nối (URL Web App)
1. Trong Apps Script, bấm **Triển khai (Deploy)** → **Tùy chọn triển khai mới (New deployment)**.
2. Chọn loại: **Ứng dụng web (Web app)**:
   - **Thực thi với tư cách (Execute as):** `Tôi (email của bạn)`
   - **Ai có quyền truy cập (Who has access):** `Bất kỳ ai (Anyone)`
3. Bấm **Triển khai (Deploy)** → Copy đường link kết thúc bằng **`/exec`**.

## Bước 5: Nối vào web Học Cùng Hoàng
- **Cách 1 (Test ngay trên máy bạn):** Đăng nhập **Admin** → **Cấu hình VietQR & Bảo mật** → dán link `/exec` vào ô **URL Google Apps Script** → bấm **Lưu cấu hình** → **Kiểm tra kết nối** → **⬆ Đẩy dữ liệu hiện tại lên Sheet**.
- **Cách 2 (Để học sinh ở MỌI điện thoại tự nối thẳng vào Sheet):** Mở [app.js](app.js), dán link `/exec` vào dòng:
  ```js
  const DEFAULT_CLOUD_API_URL = 'https://script.google.com/macros/s/.../exec';
  ```
  Sau đó đưa thư mục web lên **Cloudflare Pages / Vercel / Netlify** (miễn phí, có `https://`) là xong!

---

## Mẹo quản lý & bảo mật
- **Ảnh biên lai & ảnh chat** tự động lưu vào thư mục Google Drive **`HocCungHoang_BienLai_Va_AnhHoTro`** (trong Sheet chỉ lưu link → **không bao giờ tràn bộ nhớ 5 MB**).
- Bạn **nhớ đổi mật khẩu Admin** (`hoang2026`) ngay trong tab **Cấu hình** sau khi nối xong.
- Mỗi khi bạn sửa mã trong Apps Script sau này, nhớ bấm **Triển khai → Quản lý triển khai → Chỉnh sửa → Phiên bản mới** để URL cập nhật code mới nhé.
