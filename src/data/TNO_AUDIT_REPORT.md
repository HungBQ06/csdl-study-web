# Báo cáo Trích xuất, Kiểm chứng & Tích hợp Bộ đề TNO

## 1. Thống kê tổng hợp

1. **Tổng số ảnh đã xử lý trong `Tài liệu/tno`:** **433** ảnh (100% ảnh, không bỏ sót).
   - Trong đó có **4** ảnh là phần tiếp theo (continuation) của câu hỏi liền trước đã được ghép nối.
2. **Tổng số câu trích xuất ban đầu:** **429** câu.
3. **Số câu trùng lặp trong nội bộ TNO đã loại bỏ:** **28** câu.
4. **Tổng số câu còn lại trong Bộ câu hỏi trắc nghiệm bổ sung (TNO):** **401** câu (lưu độc lập tại `src/data/tno_questions.json`, không trộn vào 570 câu ngân hàng cũ).
5. **Thống kê số câu theo từng chương:**
   - Chương 1: **0** câu
   - Chương 2: **138** câu
   - Chương 3: **157** câu
   - Chương 4: **40** câu
   - Chương 5: **61** câu
   - Chương 6: **4** câu
   - Chương 7: **0** câu
6. **Số câu chưa xác định được chương:** **1** câu.
7. **Số câu chưa xác minh được đáp án (`unverified`):** **10** câu.
8. **Số câu cần kiểm tra thủ công (`needsManualReview`):** **18** câu.
9. **Số câu có hình vẽ/sơ đồ hiển thị trực tiếp từ ảnh gốc:** **84** câu.

## 2. Phân bố trạng thái xác minh & nguồn giải thích

- Trạng thái xác minh: `verified`: 384 | `conflict`: 4 | `needs_review`: 6 | `unverified`: 7
- Nguồn giải thích: `direct`: 357 | `inferred`: 34 | `external`: 2 | `no_basis`: 8

## 3. Danh sách truy vết các câu trùng lặp đã loại bỏ (28 câu)

| Ảnh bị loại | Câu gốc | Câu được giữ lại | Ảnh giữ lại | Lý do |
|---|---:|---|---|---|
| `Screenshot 2026-11-26 205138.png` | 18 | `TNO-005` (Câu 5) | `Screenshot 2026-11-26 205045.png` | Trùng hoàn toàn nội dung câu hỏi và tập phương án trong bộ TNO |
| `Screenshot 2026-11-26 205951.png` | 111 | `TNO-110` (Câu 111) | `Screenshot 2026-11-26 205934.png` | Trùng hoàn toàn nội dung câu hỏi và tập phương án trong bộ TNO |
| `Screenshot 2026-11-26 210230.png` | 152 | `TNO-034` (Câu 35) | `Screenshot 2026-11-26 205320.png` | Trùng hoàn toàn nội dung câu hỏi và tập phương án trong bộ TNO |
| `Screenshot 2026-11-26 210611.png` | 195 | `TNO-103` (Câu 104) | `Screenshot 2026-11-26 205850.png` | Trùng hoàn toàn nội dung câu hỏi và tập phương án trong bộ TNO |
| `Screenshot 2026-11-26 210632.png` | 201 | `TNO-185` (Câu 187) | `Screenshot 2026-11-26 210539.png` | Trùng hoàn toàn nội dung câu hỏi và tập phương án trong bộ TNO |
| `Screenshot 2026-11-26 210652.png` | 207 | `TNO-075` (Câu 76) | `Screenshot 2026-11-26 205648.png` | Trùng hoàn toàn nội dung câu hỏi và tập phương án trong bộ TNO |
| `Screenshot 2026-11-26 210830.png` | 217 | `TNO-186` (Câu 188) | `Screenshot 2026-11-26 210543.png` | Trùng hoàn toàn nội dung câu hỏi và tập phương án trong bộ TNO |
| `Screenshot 2026-11-26 210919.png` | 226 | `TNO-047` (Câu 48) | `Screenshot 2026-11-26 205431.png` | Trùng hoàn toàn nội dung câu hỏi và tập phương án trong bộ TNO |
| `Screenshot 2026-11-26 211335.png` | 266 | `TNO-170` (Câu 172) | `Screenshot 2026-11-26 210410.png` | Trùng hoàn toàn nội dung câu hỏi và tập phương án trong bộ TNO |
| `Screenshot 2026-11-26 211406.png` | 271 | `TNO-213` (Câu 219) | `Screenshot 2026-11-26 210838.png` | Trùng hoàn toàn nội dung câu hỏi và tập phương án trong bộ TNO |
| `Screenshot 2026-11-26 211611.png` | 295 | `TNO-078` (Câu 79) | `Screenshot 2026-11-26 205657.png` | Trùng hoàn toàn nội dung câu hỏi và tập phương án trong bộ TNO |
| `Screenshot 2026-11-26 211852.png` | 324 | `TNO-229` (Câu 236) | `Screenshot 2026-11-26 211029.png` | Trùng hoàn toàn nội dung câu hỏi và tập phương án trong bộ TNO |
| `Screenshot 2026-11-26 211911.png` | 325 | `TNO-312` (Câu 322) | `Screenshot 2026-11-26 211824.png` | Trùng hoàn toàn nội dung câu hỏi và tập phương án trong bộ TNO |
| `Screenshot 2026-11-26 211937.png` | 332 | `TNO-067` (Câu 68) | `Screenshot 2026-11-26 205617.png` | Trùng hoàn toàn nội dung câu hỏi và tập phương án trong bộ TNO |
| `Screenshot 2026-11-26 211945.png` | 334 | `TNO-126` (Câu 127) | `Screenshot 2026-11-26 210058.png` | Trùng hoàn toàn nội dung câu hỏi và tập phương án trong bộ TNO |
| `Screenshot 2026-11-26 212005.png` | 339 | `TNO-126` (Câu 127) | `Screenshot 2026-11-26 210058.png` | Trùng hoàn toàn nội dung câu hỏi và tập phương án trong bộ TNO |
| `Screenshot 2026-11-26 212023.png` | 343 | `TNO-072` (Câu 73) | `Screenshot 2026-11-26 205637.png` | Trùng hoàn toàn nội dung câu hỏi và tập phương án trong bộ TNO |
| `Screenshot 2026-11-26 212054.png` | 349 | `TNO-154` (Câu 156) | `Screenshot 2026-11-26 210243.png` | Trùng hoàn toàn nội dung câu hỏi và tập phương án trong bộ TNO |
| `Screenshot 2026-11-26 212113.png` | 353 | `TNO-180` (Câu 182) | `Screenshot 2026-11-26 210522.png` | Trùng hoàn toàn nội dung câu hỏi và tập phương án trong bộ TNO |
| `Screenshot 2026-11-26 212129.png` | 358 | `TNO-336` (Câu 352) | `Screenshot 2026-11-26 212109.png` | Trùng hoàn toàn nội dung câu hỏi và tập phương án trong bộ TNO |
| `Screenshot 2026-11-26 212150.png` | 360 | `TNO-337` (Câu 354) | `Screenshot 2026-11-26 212116.png` | Trùng hoàn toàn nội dung câu hỏi và tập phương án trong bộ TNO |
| `Screenshot 2026-11-26 212154.png` | 361 | `TNO-320` (Câu 333) | `Screenshot 2026-11-26 211943.png` | Trùng hoàn toàn nội dung câu hỏi và tập phương án trong bộ TNO |
| `Screenshot 2026-11-26 212238.png` | 371 | `TNO-076` (Câu 77) | `Screenshot 2026-11-26 205651.png` | Trùng hoàn toàn nội dung câu hỏi và tập phương án trong bộ TNO |
| `Screenshot 2026-11-26 212344.png` | 378 | `TNO-357` (Câu 378) | `Screenshot 2026-11-26 212309.png` | Trùng hoàn toàn nội dung câu hỏi và tập phương án trong bộ TNO |
| `Screenshot 2026-11-26 212351.png` | 380 | `TNO-200` (Câu 204) | `Screenshot 2026-11-26 210642.png` | Trùng hoàn toàn nội dung câu hỏi và tập phương án trong bộ TNO |
| `Screenshot 2026-11-26 212536.png` | 395 | `TNO-076` (Câu 77) | `Screenshot 2026-11-26 205651.png` | Trùng hoàn toàn nội dung câu hỏi và tập phương án trong bộ TNO |
| `Screenshot 2026-11-26 212711.png` | 413 | `TNO-252` (Câu 259) | `Screenshot 2026-11-26 211307.png` | Trùng hoàn toàn nội dung câu hỏi và tập phương án trong bộ TNO |
| `Screenshot 2026-11-26 212756.png` | 426 | `TNO-073` (Câu 74) | `Screenshot 2026-11-26 205641.png` | Trùng hoàn toàn nội dung câu hỏi và tập phương án trong bộ TNO |
