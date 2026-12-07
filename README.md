# Website BHAD Garment: hướng dẫn đưa lên GitHub Pages

Website gồm 2 trang:
- `index.html`: trang giới thiệu công ty, song ngữ EN/VI.
- `admin.html`: trang quản trị. Mọi thay đổi được lưu thẳng vào kho GitHub, website tự cập nhật sau khoảng 1–2 phút. Không cần máy chủ, không cần PHP hay cơ sở dữ liệu.

Toàn bộ nội dung nằm trong `data/content.json`. Ảnh nằm trong `assets/img/`, ảnh tải lên sau này nằm trong `uploads/`.

---

## Bước 1. Tạo kho (repository) trên GitHub
1. Đăng nhập github.com bằng tài khoản công ty (đăng ký bằng maybhad@gmail.com).
2. Bấm **New repository**.
   - **Repository name**: nên đặt đúng `TÊN-TÀI-KHOẢN.github.io`. Ví dụ tài khoản là `maybhad` thì đặt `maybhad.github.io`. Khi đó website có địa chỉ gọn là `https://maybhad.github.io`.
   - Chọn **Public**. GitHub Pages miễn phí yêu cầu kho công khai. Nội dung website vốn công khai nên không sao.
   - Bấm **Create repository**.

## Bước 2. Tải mã nguồn lên
Giải nén `bhad-website.zip` trên máy tính.

**Cách A, dùng trình duyệt:** trong kho vừa tạo, bấm **uploading an existing file** (hoặc **Add file → Upload files**). Kéo **nội dung bên trong** thư mục đã giải nén vào, không kéo cả thư mục cha. Mỗi lần GitHub chỉ nhận tối đa 100 file, nên chia làm 2 lần:
- Lần 1: `index.html`, `admin.html`, `README.md`, thư mục `data`, và trong `assets` kéo các thư mục `css`, `js`, `img/brand`, `img/people`, `img/gallery`. Bấm **Commit changes**.
- Lần 2: thư mục `assets/img/products`. Bấm **Commit changes**.

Kéo thư mục vào trình duyệt Chrome/Edge sẽ giữ nguyên cấu trúc thư mục. Sau khi tải lên, kiểm tra trong kho có đường dẫn `assets/img/products/outer-01.jpg`.

**Cách B, dùng GitHub Desktop (dễ hơn khi có nhiều file):** cài GitHub Desktop, chọn **Clone** kho về máy, chép toàn bộ file vào thư mục đó, rồi bấm **Commit** và **Push**.

## Bước 3. Bật GitHub Pages
Vào kho → **Settings → Pages**. Ở mục **Source** chọn **Deploy from a branch**, Branch chọn **main** và thư mục **/(root)**, rồi bấm **Save**.
Sau 1–2 phút, website chạy tại `https://maybhad.github.io`. Nếu kho đặt tên khác thì địa chỉ là `https://maybhad.github.io/TÊN-KHO/`.

## Bước 4. Tạo "chìa khóa" (token) cho trang quản trị
1. Bấm ảnh đại diện ở góc phải → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. Token name: `BHAD website admin`. Expiration: chọn tối đa (1 năm). Hết hạn thì tạo token mới.
3. **Repository access**: chọn **Only select repositories**, rồi chọn đúng kho website.
4. **Permissions → Repository permissions → Contents**: chọn **Read and write**.
5. Bấm **Generate token** và sao chép token (dạng `github_pat_...`). GitHub chỉ hiện token **một lần**.

## Bước 5. Dùng trang quản trị
Mở `https://maybhad.github.io/admin.html`, điền tài khoản, tên kho, nhánh `main` và token, rồi bấm **Kết nối**.
Token chỉ lưu trong trình duyệt của máy đó, nên mỗi máy chỉ cần nhập một lần. Không gửi token cho người khác. Nếu lộ token, vào GitHub xoá token đó và tạo token mới.

- Chọn mục ở menu trái, sửa nội dung, rồi bấm **Lưu thay đổi** (hoặc Ctrl+S). Website cập nhật sau 1–2 phút. Tải lại trang bằng Ctrl+F5 nếu chưa thấy thay đổi.
- Mỗi chữ có 2 ô: EN (tiếng Anh, buyer xem mặc định) và VI (tiếng Việt).
- **Tải ảnh lên**: ảnh được tự thu nhỏ còn khoảng 1800px trước khi lưu vào thư mục `uploads/` trên GitHub. Ảnh sản phẩm đẹp nhất là ảnh vuông, nền trắng.
- **Sản phẩm**: bấm "+ Thêm" để thêm, ⧉ để nhân bản, ✕ để xoá, ↑↓ để đổi thứ tự. Tick "Nổi bật" để đưa sản phẩm lên đầu, bỏ tick "Hiển thị" để ẩn tạm.
- **Lịch sử thay đổi** (mục Cài đặt): mỗi lần lưu là một phiên bản trên GitHub, có thể mở lại bản cũ bất kỳ lúc nào.

## Biểu mẫu "Gửi yêu cầu" của khách
GitHub Pages không tự gửi email được. Mặc định, khi khách bấm gửi, máy khách sẽ mở email soạn sẵn gửi tới email công ty.
Muốn nhận yêu cầu tự động, bạn tạo tài khoản miễn phí tại **formspree.io**, tạo form, rồi dán link dạng `https://formspree.io/f/xxxxxxx` vào trang quản trị ở mục **Biểu mẫu liên hệ**.

## Tên miền riêng (tuỳ chọn)
Nếu mua tên miền (ví dụ bhadgarment.com), vào **Settings → Pages → Custom domain** để nhập tên miền, rồi tạo bản ghi DNS theo hướng dẫn của GitHub. Sau đó tick **Enforce HTTPS**.

## Xem thử trên máy tính
Mở terminal trong thư mục này, chạy `python -m http.server 8000`, rồi vào http://localhost:8000. Trên máy tính, trang quản trị có nút "Dùng thử không cần GitHub (demo)".

---

## Các điểm cần BHAD xác nhận (đang hiển thị theo profile)
- **Công suất**: các dòng sản phẩm đang ghi là **sp/năm**, vì tổng 1,5 triệu khớp với 1,2–2 triệu/năm. Profile gốc ghi "Pcs/Month".
- **Số chuyền may**: đang để **11** (theo sơ đồ tổ chức và mặt bằng). Trang Capacity của profile ghi 10.
- **Chứng nhận**: website đang hiện WRAP, SMETA 4-Pillar, GRS 4.0, Intertek GSV, Higg FSLM và bảng điểm Costco GMP. Intertek WCA đã hết hạn nên đang ẩn, khi có giấy mới thì bật lại trong mục "Chứng nhận".
- **Chú thích ảnh máy móc**: kiểm tra lại tên từng máy trong mục "Máy móc thiết bị → Ảnh máy móc".

## Cập nhật file hồ sơ năng lực (PDF)

1. Mở `admin.html` → **Thông tin công ty** → thẻ **Hồ sơ năng lực (PDF)**.
2. Bấm **Tải PDF lên**, chọn file PDF mới (nên dưới 40 MB).
3. Bấm **Lưu thay đổi**. Sau 1–2 phút nút "Hồ sơ năng lực" trên đầu trang sẽ tải file mới.
