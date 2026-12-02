# Báo cáo Rà soát & Khắc phục Lỗi Gộp Phương án / Cấu trúc Câu hỏi

## 1. Thống kê tổng quan

- **Tổng số câu hỏi đã kiểm tra:** **570** câu (100% ngân hàng đề từ cả 3 tài liệu PDF gốc).
- **Số câu bị gộp phương án:** **4** câu (`EN240-039`, `EN240-176`, `EN240-202`, `EN240-210`).
- **Số câu bị tràn/dính văn bản ngoài vào phương án:** **2** câu (`GT-C4-03`, `GT-C7-09`).
- **Số câu bị mất phương án:** **0** câu *(tất cả các câu có 2, 3 hoặc 5 phương án còn lại đều đã được đối chiếu trực tiếp với trang PDF gốc và xác nhận đề gốc thực sự có 2, 3 hoặc 5 phương án)*.
- **Số câu bị sai thứ tự phương án:** **0** câu.
- **Số câu đã khôi phục thành công theo đúng PDF gốc:** **6 / 6** câu.
- **Số câu cần kiểm tra thủ công:** **0** câu.

## 2. Chi tiết 6 câu đã phát hiện và khôi phục

| ID | Nguồn PDF gốc | Lỗi phát hiện | Cách khắc phục & Kiểm tra đáp án |
|---|---|---|---|
| `EN240-039` | `240_cau_li_thuyet.pdf` (Tr. 9–10, Câu 39) | 4 phát biểu `a)`–`d)` trong đề bài bị tách thành 4 phương án; 4 phương án thật `a.`–`d.` bị gộp vào phương án D. | Đưa 4 phát biểu về đúng thân câu hỏi; tách đủ 4 phương án A–D (cả EN & VI); cập nhật `correctIndex` từ `3` → `0` (khớp dấu đỏ trong PDF gốc). |
| `EN240-176` | `240_cau_li_thuyet.pdf` (Tr. 42, Câu 176) | Lỗi OCR nhãn `[C]` → `IC]` làm gộp phương án B, C, D thành phương án B (chỉ còn 2 phương án). | Tách đủ 4 phương án A–D (EN & VI) đúng thứ tự PDF gốc; xác nhận `correctIndex = 0`. |
| `EN240-202` | `240_cau_li_thuyet.pdf` (Tr. 51, Câu 202) | Lỗi OCR nhãn `[C]` → `IC]` làm gộp phương án B, C, D thành phương án B (chỉ còn 2 phương án). | Tách đủ 4 phương án A–D (EN & VI) đúng thứ tự PDF gốc; xác nhận `correctIndex = 0`. |
| `EN240-210` | `240_cau_li_thuyet.pdf` (Tr. 53–54, Câu 210) | Lỗi OCR nhãn `[C]` → `IC]` làm gộp phương án B, C, D thành phương án B (chỉ còn 2 phương án). | Tách đủ 4 phương án A–D (EN & VI) đúng thứ tự PDF gốc; xác nhận `correctIndex = 0` (`None of the others`). |
| `GT-C4-03` | `Giáo trình.pdf` (Tr. 94, Ch.4 Câu 3) | Chú thích *Hình 4.9* ở cuối trang PDF bị dính liền vào cuối phương án D. | Tách sạch chú thích Hình 4.9 khỏi phương án D; xác nhận `correctIndex = 3`. |
| `GT-C7-09` | `Giáo trình.pdf` (Tr. 215–216, Ch.7 Câu 9) | Các dòng của bảng so khớp Phần 1/Phần 2 tràn lẫn vào phương án A. | Khôi phục đủ bảng Phần 1 (1–4) & Phần 2 (A–D) vào thân câu hỏi và tách sạch 4 phương án A–D; xác nhận `correctIndex = 3` (`1-D; 2-A; 3-B; 4-C`). |
