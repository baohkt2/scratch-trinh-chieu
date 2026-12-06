# Scratch Trình Chiếu — Dạy học Tin học (Phiên bản tùy biến từ TurboWarp / Scratch 3.0)

**Scratch Trình Chiếu** là phiên bản tùy biến từ mã nguồn mở [TurboWarp / scratch-gui](https://github.com/TurboWarp/scratch-gui), thiết kế riêng cho giáo viên **trình chiếu trực tiếp trên tivi lớp học, máy chiếu hoặc màn hình tương tác** khi giảng dạy lập trình và thực hành **gỡ lỗi Scratch 3.0** (đặc biệt phù hợp với các tiết thực hành, đàm thoại gợi mở như **Bài 15: Gỡ lỗi — Tin học 8 KNTT**).

![Giao diện tổng quan Scratch Trình Chiếu](docs/images/01_tong_quan_trinh_chieu.png)

---

## 1. So sánh với Scratch 3.0 / TurboWarp bản gốc (khi trình chiếu giảng dạy)

| Tiêu chí khi dạy trên lớp | Scratch 3.0 / TurboWarp bản gốc | Scratch Trình Chiếu (bản tùy biến) |
|---|---|---|
| **Tỉ lệ khung Code và màn Output (Sân khấu)** | Cố định: Sân khấu bên phải khá nhỏ (hoặc thu nhỏ), không kéo giãn tự do được khi giữ khung Code lớn. | **Kéo thả thanh chia dọc** giữa vùng Code và Sân khấu tùy ý; **nhấn đúp** vào thanh chia để trả về tỉ lệ mặc định. |
| **Phóng to Output trên TV / máy chiếu** | Chỉ có 3 mức cố định (nhỏ / chuẩn / toàn màn hình che mất Code). | Có bộ nút **`−`**, **`+`** và **`Vừa cao`** để phóng to Sân khấu vừa khít chiều cao TV mà **vẫn nhìn thấy trọn vẹn khối lệnh** bên trái. |
| **Không gian vùng Code & bảng khối lệnh** | Bảng khối lệnh (Chuyển động, Hiển thị...) luôn chiếm ~250–310px bên trái, che bớt mã lệnh dài. | Có **thanh kéo & thu gọn bảng khối lệnh (`‹` / `›`)** và nút **`Ẩn lệnh` / `Hiện lệnh`**: ẩn toàn bộ ngăn lệnh chỉ bằng 1 lần bấm. |
| **Thanh Menu đỏ phía trên** | Luôn cố định `48px` trên cùng, chiếm chiều cao hiển thị của bài dài. | Có nút **`Ẩn menu` / `Hiện menu`**: ẩn hẳn thanh Menu trên cùng khi giảng bài để tăng thêm chiều cao cho cả Code lẫn Output. |
| **Khung chọn Nhân vật / Phông nền bên dưới Sân khấu** | Luôn hiện thường trực, chiếm gần 1/3 chiều cao cột phải dù lúc trình chiếu chỉ cần xem Output. | Mặc định bật chế độ **`Trình chiếu`** (ẩn khung Nhân vật để nhường chỗ cho Sân khấu và danh sách bài); bấm chuyển qua **`Đầy đủ`** bất cứ lúc nào. |
| **Kích thước chữ khối lệnh, biến số & hộp thoại Hỏi** | Cỡ chữ mặc định khá nhỏ khi nhìn từ cuối lớp. | Mặc định phóng to khối lệnh (`0.95x`), có cụm nút **`A−` / `140%` / `A+`** chỉnh trực tiếp cỡ chữ khối lệnh; đồng thời phóng to biến số theo dõi (`số ly`, `thành tiền`...) và hộp thoại `Hỏi ... và đợi`. |
| **Chuyển qua lại nhiều bài mẫu `.sb3` trên lớp** | Phải bấm *Tập tin → Mở từ máy tính* từng bài một, dễ ngắt nhịp giảng dạy. | Có **Thanh danh sách bài (Playlist)** ngay dưới Sân khấu: bấm **`+ Nạp nhiều .sb3`** hoặc **kéo thả hàng loạt** `.sb3`, sau đó chuyển bài bằng **1 cú nhấp** (`◀` / `▶`), tự lưu tạm phần vừa sửa trên lớp và bấm **`↺ Gốc`** để khôi phục bản gốc. |
| **Ngôn ngữ & chạy ngoại tuyến ở phòng máy trường** | Mở từ web cần mạng hoặc cài thủ công. | Mặc định **Tiếng Việt**, đóng gói sẵn bản **`Scratch_TrinhChieu_Portable.exe`** chạy độc lập trên Windows (không cần Internet, không cần cài Node.js). |

---

## 2. Hướng dẫn sử dụng các tính năng mới

### 2.1. Điều chỉnh không gian hiển thị khi trình chiếu (`Ẩn lệnh`, `Ẩn menu`, thanh kéo chia cột)
1. **Ẩn / Hiện thanh bảng lệnh bên trái:**
   - Bấm nút **`Ẩn lệnh`** ở thanh điều khiển phía trên Sân khấu (hoặc **kéo nút tròn `‹`** ở mép phải danh mục lệnh sang sát mép trái) để ẩn hoàn toàn ngăn khối lệnh, giúp khối lệnh của chương trình hiện rộng hết chiều ngang.
   - Bấm **`Hiện lệnh`** hoặc nhấn vào tay cầm **`›`** ở mép trái để mở lại khi cần kéo thêm khối lệnh mới.
2. **Ẩn / Hiện thanh Menu phía trên:**
   - Bấm nút **`Ẩn menu`** để ẩn thanh menu màu đỏ trên cùng, giúp cả vùng Code và Sân khấu giãn sát lên mép trên màn hình. Bấm **`Hiện menu`** khi cần mở *Tập tin / Chỉnh sửa / Lưu về máy tính*.
3. **Kéo thả tỉ lệ Code ↔ Output & chỉnh cỡ chữ khối lệnh:**
   - Kéo **thanh chia dọc ở giữa màn hình** sang trái/phải để cân đối kích thước giữa vùng Code và vùng Output; **nhấn đúp** vào thanh chia để đặt lại mặc định.
   - Dùng cụm nút **`A−` / `%` / `A+`** ở góc trên bên phải vùng Code để tăng hoặc giảm cỡ chữ trong khối lệnh theo khoảng cách ngồi của học sinh.

![Ẩn bảng lệnh và thanh Menu để tối đa diện tích giảng dạy](docs/images/02_an_lenh_va_menu.png)

---

### 2.2. Chuyển đổi chế độ `Trình chiếu` ↔ `Đầy đủ` và phóng to Sân khấu (`−` / `+` / `Vừa cao`)
- **`Trình chiếu` (mặc định):** Ẩn khung chọn Nhân vật/Phông nền bên dưới Sân khấu để ưu tiên kích thước vùng Output và hiển thị thanh danh sách `.sb3`.
- **`Đầy đủ`:** Bấm vào nút **`Trình chiếu`** (nút sẽ đổi sang chữ **`Đầy đủ`**) khi giáo viên cần minh họa hoặc chỉnh sửa Nhân vật, Phông nền, Trang phục, Âm thanh.
- **Phóng to Sân khấu khi chiếu TV:** Dùng nút **`+`** / **`−`** ở thanh đầu Sân khấu để phóng to/thu nhỏ từng nấc `80px`, hoặc bấm **`Vừa cao`** để Sân khấu tự khớp tối đa chiều cao màn hình/tivi mà vẫn chừa đủ chỗ cho danh sách bài bên dưới.

![Chuyển sang chế độ Đầy đủ để thao tác Nhân vật và Phông nền](docs/images/03_che_do_day_du.png)

---

### 2.3. Nạp nhiều tệp `.sb3` cùng lúc & chuyển bài 1 chạm (`ClassroomPlaylist`)
Ngay bên dưới Sân khấu (khi ở chế độ **`Trình chiếu`**) là thanh quản lí bài giảng:
1. Bấm **`+ Nạp nhiều .sb3`** (giữ phím `Ctrl` hoặc quét chọn tất cả các bài trong tiết học) hoặc **kéo thả trực tiếp** các tệp `.sb3` vào khung này.
2. Danh sách tự sắp xếp theo thứ tự tự nhiên (`1. ...`, `2. ...`, `3. ...`).
3. **Chuyển bài tức thì:** Bấm trực tiếp vào thẻ tên bài hoặc dùng hai nút **`◀`** / **`▶`**. Mọi thay đổi bạn vừa sửa thử cho học sinh xem ở bài trước **tự động được lưu tạm** khi chuyển sang bài khác.
4. **Nút `↺ Gốc`:** Khôi phục ngay bài đang mở về trạng thái ban đầu lúc mới nạp (rất tiện khi chuyển lớp mới hoặc làm lại từ đầu thao tác gỡ lỗi).
5. **Nút `Thu gọn` / `Danh sách`:** Thu gọn phần danh sách thẻ thành một thanh mảnh để tăng tối đa chiều cao cho Sân khấu, và bấm **`Danh sách`** để mở lại.

![Nạp nhiều dự án và chuyển bài 1 chạm kèm phóng to Sân khấu Vừa cao](docs/images/04_playlist_chuyen_bai.png)

---

## 3. Cách cài đặt và khởi chạy

### Cách 1: Dùng ngay file `.exe` Portable (Khuyên dùng khi đi dạy)
1. Tải tệp **`Scratch_TrinhChieu_Portable.exe`** trong mục **[Releases](../../releases)** trên GitHub.
2. Chép vào USB hoặc máy tính phòng máy và **nhấn đúp để chạy ngay** — không cần cài Node.js, không cần kết nối Internet.

### Cách 2: Chạy từ mã nguồn bằng trình duyệt (`Mo_Scratch_TrinhChieu.bat`)
Yêu cầu máy có [Node.js](https://nodejs.org/) (phiên bản LTS từ 18 trở lên):
```bash
git clone https://github.com/baohkt2/scratch-trinh-chieu.git
cd scratch-trinh-chieu
npm install
npm run build
```
Sau khi build xong, nhấn đúp **`Mo_Scratch_TrinhChieu.bat`** (hoặc chạy `node server.js` rồi mở `http://127.0.0.1:8601/editor.html`).

### Cách 3: Tự đóng gói lại file `.exe` Portable
Sau khi đã chạy `npm run build` ở thư mục gốc:
```bash
cd desktop
npm install
npm run dist
```
Tệp thực thi hoàn chỉnh sẽ được xuất ra tại `release/Scratch_TrinhChieu_Portable.exe`.

---

## 4. Giấy phép nguồn mở
Dự án được tùy biến dựa trên [TurboWarp / scratch-gui](https://github.com/TurboWarp/scratch-gui) và [LLK / scratch-gui](https://github.com/LLK/scratch-gui), phát hành theo giấy phép **GPL-3.0**.
