# CSDL Study Web – Website Ôn Tập Môn Cơ Sở Dữ Liệu (PTIT)

Website ôn tập cá nhân chạy local cho môn **Cơ sở dữ liệu (CSDL)** – Học viện Công nghệ Bưu chính Viễn thông (PTIT), xây dựng độc lập tại `csdl-study-web/`, kế thừa giao diện và trải nghiệm ôn tập từ `csattt-study-web/`.

## 1. Tính năng chính

- **Tổng quan (Dashboard):** Thống kê tổng số câu hỏi, số câu đã làm, tỷ lệ đúng, tiến độ theo từng bộ đề gốc, tiến độ theo 7 chương học và lịch sử thi thử.
- **Học theo 7 chương Giáo trình PTIT (TS. Phạm Thế Quế):** Hệ thống hóa định nghĩa, điểm trọng tâm, nội dung cần ghi nhớ, bảng so sánh khái niệm, nút mở trực tiếp đúng trang **Giáo trình PDF** và câu hỏi tự kiểm tra cuối chương.
- **Ngân hàng câu hỏi (570 câu – bảo toàn 100% đề gốc):**
  - Tìm kiếm toàn văn theo cả **tiếng Việt** và **tiếng Anh**.
  - Lọc theo bộ đề gốc, chương (1–7), chủ đề, ngôn ngữ gốc, trạng thái xác minh và trạng thái học.
  - Hiển thị code SQL, lược đồ quan hệ, phụ thuộc hàm (FD) và bảng dữ liệu rõ ràng bằng font monospace.
  - **Hỗ trợ song ngữ Anh – Việt:** 239 câu tiếng Anh mặc định hiển thị tiếng Việt chuẩn thuật ngữ CSDL, có nút **"Xem bản tiếng Anh"** trên từng câu và chế độ **"Song ngữ Anh–Việt"** toàn cục (bảo toàn 100% đề tiếng Anh gốc).
  - Hiển thị giải thích chi tiết, cơ sở lý thuyết, dẫn chứng trích nguyên văn từ `Giáo trình.pdf` (nhấn mở đúng trang PDF), và ghi chú rà soát đối với câu có lỗi đề gốc.
- **Chế độ Luyện tập:** Luyện theo chương, luyện nguyên bộ đề gốc (giữ nguyên thứ tự câu), luyện trộn toàn môn, làm lại câu sai, tự động lưu bài làm dở vào `LocalStorage`.
- **Chế độ Thi thử:** Tạo đề ngẫu nhiên có đồng hồ đếm ngược, bảng điều hướng câu hỏi, đánh dấu câu chưa chắc, chấm điểm hệ 10, thống kê theo chương và xem lại chi tiết bài làm.
- **Trình đọc PDF tích hợp (`pdfjs-dist`):** Xem trực tiếp 3 tài liệu gốc (`Giáo trình.pdf`, `0trac nghiem csdl.pdf`, `240_cau_li_thuyet.pdf`) ngay trên website và nhảy đúng số trang.

## 2. Thống kê Ngân hàng Câu hỏi & Kiểm chứng

Toàn bộ dữ liệu học thuật được trích xuất và bảo toàn **100%** từ 3 tài liệu chính thức trong thư mục `Tài liệu/`:

| Nguồn tài liệu | Số câu gốc | Số câu trên web | Ngôn ngữ |
|---|---:|---:|---|
| `0trac nghiem csdl.pdf` | 250 | 250 | Tiếng Việt |
| `240_cau_li_thuyet.pdf` | 239 | 239 | Tiếng Anh → Song ngữ Anh–Việt |
| `Giáo trình.pdf` (Trắc nghiệm cuối 7 chương) | 81 | 81 | Tiếng Việt |
| **Tổng cộng** | **570** | **570 (100%)** | **239 câu song ngữ + 331 câu tiếng Việt** |

### Kết quả kiểm chứng học thuật

- **Đã xác minh (`verified`):** 507 câu
- **Có mâu thuẫn / Lỗi đề gốc (`conflict`):** 39 câu *(giữ nguyên đề gốc, có ghi chú rà soát & đề xuất chỉnh sửa)*
- **Cần xem xét thêm (`needs_review`):** 7 câu *(lỗi diễn đạt/OCR nhỏ trong đề gốc)*
- **Chưa đủ căn cứ xác minh (`unverified`):** 17 câu *(chủ yếu do file PDF gốc thiếu hình vẽ sơ đồ ER/ảnh đính kèm — giữ nguyên câu hỏi, không tự đoán đáp án)*

Chi tiết danh sách từng câu có lỗi đề, mâu thuẫn đáp án mẫu hoặc thiếu hình vẽ được lưu tại [`src/data/AUDIT_REPORT.md`](src/data/AUDIT_REPORT.md).

## 3. Công nghệ sử dụng

- **React 19** + **TypeScript** + **Vite 8**
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **Lucide React** (biểu tượng)
- **PDF.js (`pdfjs-dist`)** (đọc PDF trực tiếp trên trình duyệt)
- **JSON** (lưu trữ ngân hàng câu hỏi & kiến thức 7 chương) + **LocalStorage** (lưu tiến độ cá nhân)

## 4. Hướng dẫn cài đặt và chạy Local

Yêu cầu: **Node.js >= 18** và **npm**.

```bash
# 1. Di chuyển vào thư mục dự án
cd csdl-study-web

# 2. Cài đặt thư viện
npm install

# 3. Chạy môi trường phát triển (mặc định mở tại http://localhost:5175)
npm run dev

# 4. Build bản production
npm run build

# 5. Xem trước bản build
npm run preview
```

> Lưu ý: Dự án sử dụng cổng `5175` và khóa `LocalStorage` riêng (`csdl_ptit_study_progress_v1`), hoạt động hoàn toàn độc lập với `csattt-study-web/`.
