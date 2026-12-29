# Hướng dẫn Tự Động Duyệt 24/7 (SePay + Google Sheets) — Học Cùng Hoàng

Khi cài xong bước này, học sinh quét **VietQR** chuyển đúng **2.000đ** (`HCH2K-...`) hoặc **15.000đ** (`HCH15K-...`) thì sau **3–10 giây** tài khoản sẽ **tự động mở khóa và bắn pháo giấy vào học ngay**, không cần bạn duyệt tay! *(Duyệt tay + gửi biên lai vẫn giữ nguyên làm dự phòng nếu học sinh chuyển nhầm nội dung.)*

---

## Bước 1: Cập nhật mã Apps Script mới lên Google Sheets
1. Mở lại bảng tính Google Sheets của bạn → **Tiện ích mở rộng → Apps Script**.
2. Xóa mã cũ, dán **toàn bộ nội dung mới** trong file [google-apps-script.gs](google-apps-script.gs) → bấm **Lưu (`Ctrl + S`)**.
3. Chọn hàm **`setupSheets`** ở thanh trên cùng → bấm **Chạy (Run)** (để tự tạo thêm tab **`GiaoDich`** và dòng **`webhookToken`** trong tab `CaiDat`).
4. Bấm **Triển khai (Deploy) → Quản lý triển khai (Manage deployments) → biểu tượng cây bút (Chỉnh sửa)**:
   - Phiên bản: chọn **Phiên bản mới (New version)**.
   - Quyền truy cập: giữ nguyên **Bất kỳ ai (Anyone)**.
   - Bấm **Triển khai (Deploy)** *(URL `/exec` cũ của bạn vẫn giữ nguyên, không bị đổi!)*.

---

## Bước 2: Tạo mã bí mật & lấy Link Webhook trong trang Admin
1. Mở web **Học Cùng Hoàng**, đăng nhập tài khoản **`admin`**.
2. Vào **Admin → Cấu hình VietQR & Bảo mật**, cuộn xuống khung xanh lá **⚡ Tự động duyệt chuyển khoản 24/7 (SePay Webhook)**.
3. Bấm nút **`🎲 Tạo mã`** để sinh mã bí mật (ví dụ `hch_a8f2k9x4...`).
4. Bấm **`💾 Lưu cấu hình`** *(bắt buộc để đẩy mã bí mật vào Google Sheets!)*.
5. Bấm **`Chép`** ở ô **Link Webhook dán vào SePay** — link có dạng:
   ```text
   https://script.google.com/macros/s/.../exec?webhook=1&token=hch_a8f2k9x4...
   ```

---

## Bước 3: Nối tài khoản ngân hàng vào SePay
1. Truy cập https://sepay.vn → đăng ký tài khoản miễn phí.
2. Vào mục **Ngân hàng** → thêm & liên kết tài khoản nhận tiền **`0398328943` (PHAM MINH HOANG)** *(kiểm tra đúng tên ngân hàng của bạn và nhớ chỉnh giống hệt trong **Admin → Cấu hình → Ngân hàng**)*.
3. Vào mục **Webhooks → Thêm Webhook**:
   - **Sự kiện:** Chỉ nhận giao dịch **Tiền vào (In)**.
   - **Tài khoản áp dụng:** chọn STK `0398328943`.
   - **URL nhận Webhook:** dán **Link Webhook** đã chép ở Bước 2.
   - **Định dạng gửi:** `JSON` (mặc định của SePay).
   - Bấm **Lưu** (hoặc gửi **Webhook test**).

---

## Bước 4: Kiểm tra chạy thật (20 giây)
1. Mở web bằng **cửa sổ ẩn danh** (hoặc điện thoại khác) → đăng ký 1 tài khoản thử (vd `testauto`).
2. Cửa sổ thanh toán sẽ tự hiện **QR VietQR điền sẵn 2.000đ + nội dung `HCH2K-TESTAUTO`** và dòng:  
   *“🔄 Tự động kiểm tra giao dịch…”*
3. Thử chuyển **2.000đ** vào STK `0398328943` giữ nguyên nội dung → đợi **3–10 giây**:
   - Nếu OK: cửa sổ tự đóng, **pháo giấy nổ và đăng nhập thẳng vào học!**
   - Mở **Google Sheets → tab `GiaoDich`** sẽ thấy dòng `DA_DUYET_2K`.
   - Trong **Admin → Cấu hình → Lịch sử giao dịch ngân hàng gần nhất** cũng hiện đầy đủ.

---

## Xử lý nhanh nếu chưa tự duyệt
- **Giao dịch báo `KHONG_KHOP_MA`:** học sinh gõ thiếu/sai nội dung `HCH2K-...` hoặc `HCH15K-...` → bạn xem tab `GiaoDich`, đối chiếu rồi bấm duyệt tay 1 chạm trong mục **Admin → Duyệt học viên**.
- **Giao dịch báo `CHUA_DU_TIEN`:** học sinh chuyển ít hơn giá gói (2.000đ / 15.000đ) → nhắn học sinh chuyển bù qua mục **`💬 Hỏi Admin`**.
- **Bị lỗi `Sai mã bảo mật webhookToken`:** chắc chắn rằng mã ở Bước 2 đã bấm **Lưu cấu hình** và khớp với `?token=...` trên SePay.
- **Khuyến nghị bảo mật:** nhớ đổi mật khẩu Admin mặc định (`hoang2026`) trong **Admin → Cấu hình** và không chia sẻ **Link Webhook** cho ai khác!
