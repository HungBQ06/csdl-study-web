# Báo cáo Xây dựng Bộ đề: TNO – Phân loại theo đơn vị kiến thức

## 1. Thống kê tổng quan

- **Nguồn sao chép (giữ nguyên 100% không chỉnh sửa):** `tno_questions.json` (**401** câu).
- **Số câu trùng lặp ngữ nghĩa / khác cách diễn đạt đã loại bỏ trong bộ mới:** **38** câu.
- **Tổng số câu hỏi duy nhất trong bộ `TNO – Phân loại theo đơn vị kiến thức`:** **363** câu (`tno_by_unit_questions.json`).
- **Tổng số đơn vị kiến thức độc lập:** **17** đơn vị (`tno_knowledge_units.json`).

## 2. Phân bố số câu theo từng Đơn vị kiến thức

| STT | Nhóm kiến thức | Đơn vị kiến thức | Số câu |
|---:|---|---|---:|
| 1 | Mô hình ER / EER | **Thiết kế & Đọc hiểu sơ đồ ER cơ bản** | **32** |
| 2 | Mô hình ER / EER | **Thực thể yếu (Weak Entity) & Khóa bộ phận** | **12** |
| 3 | Mô hình ER / EER | **Mô hình EER – Phân cấp ISA (Chuyên biệt / Tổng quát hóa)** | **7** |
| 4 | Chuyển đổi sang Mô hình Quan hệ | **Ánh xạ sơ đồ ER cơ bản sang lược đồ quan hệ** | **66** |
| 5 | Chuyển đổi sang Mô hình Quan hệ | **Ánh xạ Thực thể yếu sang lược đồ quan hệ** | **8** |
| 6 | Chuyển đổi sang Mô hình Quan hệ | **Ánh xạ Mô hình EER (ISA) sang lược đồ quan hệ** | **8** |
| 7 | Phụ thuộc hàm & Khóa | **Tính bao đóng của tập thuộc tính (X⁺)** | **47** |
| 8 | Phụ thuộc hàm & Khóa | **Xác định Khóa ứng viên, Khóa chính & Siêu khóa** | **32** |
| 9 | Phụ thuộc hàm & Khóa | **Hệ tiên đề Armstrong & Suy dẫn Phụ thuộc hàm (FD ∈ F⁺)** | **31** |
| 10 | Phụ thuộc hàm & Khóa | **Phủ tối tiểu (Canonical Cover) & FD / Thuộc tính dư thừa** | **16** |
| 11 | Chuẩn hóa & Thiết kế CSDL | **Xác định & Kiểm tra Dạng chuẩn (1NF, 2NF, 3NF, BCNF)** | **29** |
| 12 | Chuẩn hóa & Thiết kế CSDL | **Phép tách không tổn thất (Lossless Join) & Phân rã 3NF/BCNF** | **10** |
| 13 | Đại số quan hệ & Tối ưu hóa | **Viết & Đọc hiểu biểu thức Đại số quan hệ cho truy vấn thực tế** | **57** |
| 14 | Đại số quan hệ & Tối ưu hóa | **Định nghĩa & Tính chất toán học phép toán Đại số quan hệ** | **2** |
| 15 | Đại số quan hệ & Tối ưu hóa | **Biến đổi tương đương & Tối ưu hóa biểu thức Đại số quan hệ** | **4** |
| 16 | Đại số quan hệ & Tối ưu hóa | **Đối chiếu Đại số quan hệ và SQL** | **1** |
| 17 | Khác | **Câu thử nghiệm hệ thống (Chưa phân loại)** | **1** |

## 3. Danh sách truy vết 38 câu trùng lặp ngữ nghĩa đã loại bỏ

| Câu bị loại (TNO cũ) | Câu giữ lại | Lý do | Trích nội dung |
|---|---|---|---|
| `TNO-006` | `TNO-276` | Trùng nội dung ánh xạ Library(1) — has — Book(N) và cùng đáp án (giữ TNO-276 có sơ đồ ERD trực quan) | Library(1) — has — Book(N). Ánh xạ đúng sang mô hình quan hệ là: |
| `TNO-034` | `TNO-023` | Trùng bài toán FD (closure:f, R=ABCDEF, F={a->b, b->c, cd->e, f->a}) và cùng đáp án | Cho R(A,B,C,D,E,F), F = {F→A, A→B, B→C, CD→E}. Bao đóng F+ là: |
| `TNO-062` | `TNO-044` | Trùng bài toán FD (closure:a, R=—, F={a->b, b->c, c->a}) và cùng đáp án | F={A→B, B→C, C→A}. Tính A⁺. |
| `TNO-072` | `TNO-043` | Trùng bài toán FD (derive, R=ABCDE, F={ab->d, c->a, d->e}) và cùng đáp án | Cho R(A,B,C,D,E), F = {AB→D, D→E, C→A}. Phụ thuộc hàm nào suy ra được? |
| `TNO-076` | `TNO-017` | Trùng bài toán FD (derive, R=ABCDE, F={a->b, ad->e, b->c, c->d}) và cùng đáp án | Cho R(A,B,C,D,E), F = {A→B, B→C, C→D, AD→E}. Phụ thuộc hàm nào suy ra được? |
| `TNO-097` | `TNO-003` | Trùng bài toán FD (candidate_keys, R=ABCD, F={a<->b, c->d}) và cùng đáp án | R(A,B,C,D), F={A↔B (A→B,B→A), C→D}. Khóa ứng viên là? |
| `TNO-113` | `TNO-078` | Trùng bài toán FD (derive, R=—, F={ab->c, c->a}) và cùng đáp án | F={AB→C, C→A}. Phụ thuộc nào suy ra được? |
| `TNO-117` | `TNO-067` | Trùng bài toán FD (derive, R=ABCDE, F={a->bc, b->d, cd->e}) và cùng đáp án | R(A,B,C,D,E), F={A→BC, B→D, CD→E}. FD không tầm thường suy ra được? |
| `TNO-148` | `TNO-066` | Trùng bài toán FD (closure:bc, R=—, F={a->b, b->c}) và cùng đáp án | F={A→B, B→C}. Tính (BC)⁺. |
| `TNO-173` | `TNO-002` | Trùng bài toán FD (candidate_keys, R=ABC, F={a->b}) và cùng đáp án | Cho R(A,B,C), F = {A→B}. Khóa ứng viên của R là: |
| `TNO-192` | `TNO-002` | Trùng bài toán FD (candidate_keys, R=ABC, F={a->b}) và cùng đáp án | Let R(A,B,C), F = {A→B}. The candidate key of R is: ( Cho R(A,B,C), F = {A→B}. Khóa ứng viên của R là: ) |
| `TNO-200` | `TNO-024` | Trùng bài toán FD (closure:ab, R=ABCDEF, F={ab->c, c->d, c->f, d->e, e->a}) và cùng đáp án | Cho R(A,B,C,D,E,F), F = {AB→C, C→D, D→E, E→A, C→F}. Bao đóng (AB)+ là: |
| `TNO-201` | `TNO-067` | Trùng bài toán FD (derive, R=ABCDE, F={a->bc, b->d, cd->e}) và cùng đáp án | Given R(A,B,C,D,E), F = {A→BC, B→D, CD→E}. Which non-trivial FD is implied by F? (Cho R(A,B,C,D,E), F = {A→BC, |
| `TNO-202` | `TNO-089` | Trùng bài toán FD (candidate_keys, R=ABC, F={a->b, b->c}) và cùng đáp án | Let R(A,B,C), F = {A→B, B→C}. The candidate key of R is: ( Cho R(A,B,C), F = {A→B, B→C}. Khóa ứng viên của R l |
| `TNO-215` | `TNO-124` | Trùng bài toán FD (closure:a, R=—, F={a->bc, c->d, d->e}) và cùng đáp án | F={A→BC, C→D, D→E}. A⁺ là? |
| `TNO-219` | `TNO-059` | Trùng nội dung ánh xạ chuỗi thực thể yếu Company → Employee → Dependent và cùng đáp án | Given the following ERD, the correct mapping is: ( Cho lược đồ ERD. Ánh xạ đúng là: ) Given the following ERD, |
| `TNO-224` | `TNO-054` | Trùng nội dung ánh xạ EER Person ISA Student/Employee và cùng đáp án | Given the following ERD, the correct mapping is: ( Cho lược đồ ERD, ánh xạ đúng là: ) [Lược đồ EER: Person(PID |
| `TNO-234` | `TNO-118` | Trùng bài toán FD (derive, R=—, F={a->b, ac->d, b->c}) và cùng đáp án | F={A→B, B→C, AC→D}. Mệnh đề đúng? |
| `TNO-249` | `TNO-128` | Trùng bài toán FD (candidate_keys, R=ABCD, F={a->b, c->d}) và cùng đáp án | Cho quan hệ R(A,B,C,D), F={A→B, C→D}. Khóa ứng viên là? |
| `TNO-265` | `TNO-047` | Trùng bài toán FD (closure:ac, R=ABCDEF, F={a->b, b->d, cd->e, e->f}) và cùng đáp án | R(A,B,C,D,E,F), F={A→B, B→D, CD→E, E→F}. Bao đóng (AC)+ là: |
| `TNO-281` | `TNO-089` | Trùng bài toán FD (candidate_keys, R=ABC, F={a->b, b->c}) và cùng đáp án | R(A,B,C), F={A→B, B→C}. Khóa ứng viên của R là? |
| `TNO-285` | `TNO-226` | Trùng bài toán FD (closure:ab, R=—, F={a->b, b->c}) và cùng đáp án | F={A→B, B→C}. AB⁺ là? |
| `TNO-305` | `TNO-030` | Trùng truy vấn Đại số quan hệ STUDENT ⋈ ENROLL (GPA > 3.0) và cùng đáp án | Given STUDENT(SID, Name, GPA), ENROLL(SID, CID, Semester, Grade). Get (SID, CID) pairs of students whose GPA g |
| `TNO-315` | `TNO-126` | Trùng bài toán FD (closure:a, R=ABCDE, F={a->c, be->d, c->e}) và cùng đáp án | R(A,B,C,D,E), F={A→C, C→E, BE→D}. Bao đóng A+ là: |
| `TNO-325` | `TNO-155` | Trùng bài toán FD (derive, R=—, F={a->b, b->c, c->d}) và cùng đáp án | F={A→B, B→C, C→D}. Chọn phát biểu đúng. |
| `TNO-329` | `TNO-330` | Trùng sơ đồ ERD quan hệ 3 ngôi Doctor–Patient–Medication (prescribes) và cùng đáp án | Cho lược đồ ERD: Quan hệ nào dưới đây thể hiện lược đồ trên ? |
| `TNO-331` | `TNO-279` | Trùng sơ đồ ERD Supplier — supplies(Price) — Part (M–N) và cùng đáp án | Cho ERD: [Sơ đồ ER: Thực thể Supplier liên kết qua mối quan hệ 'supplies' (có thuộc tính Price) với thực thể P |
| `TNO-337` | `TNO-139` | Trùng bài toán FD (derive, R=ABCDEF, F={a->bc, c->d, e->f}) và cùng đáp án | Cho R(A,B,C,D,E,F), F = {A→BC, C→D, E→F}. Phụ thuộc hàm nào suy ra được? |
| `TNO-338` | `TNO-324` | Trùng bài toán FD (closure:ad, R=—, F={a->b, b->c, cd->e}) và cùng đáp án | F={A→B, B→C, CD→E}. Tính (AD)⁺. |
| `TNO-340` | `TNO-016` | Trùng bài toán FD (closure:c, R=ABCDE, F={a->d, ab->c, c->a, d->e}) và cùng đáp án | R(A,B,C,D,E), F={AB→C, C→A, A→D, D→E}. Bao đóng C+ là: |
| `TNO-350` | `TNO-089` | Trùng bài toán FD (candidate_keys, R=ABC, F={a->b, b->c}) và cùng đáp án | Cho R(A,B,C), F = {A→B, B→C}. Khóa ứng viên của R là: |
| `TNO-361` | `TNO-115` | Trùng bài toán FD (candidate_keys, R=ABCD, F={ab->c, c->d}) và cùng đáp án | Cho R(A,B,C,D), F = {AB→C, C→D}. Khóa ứng viên (khoá dự bị) của R là: |
| `TNO-371` | `TNO-191` | Trùng bài toán FD (closure:ac, R=ABCDEF, F={ac->d, b->f, d->e, e->b}) và cùng đáp án | R(A,B,C,D,E,F), F={AC→D, D→E, E→B, B→F}. Bao đóng (AC)+ là: |
| `TNO-374` | `TNO-366` | Trùng bài toán FD (closure:ab, R=—, F={ab->c, c->e, e->d}) và cùng đáp án | F={AB→C, C→E, E→D}. (AB)+ là? |
| `TNO-375` | `TNO-357` | Trùng bài toán FD (nf, R=ABC, F={a->b, b->c}) và cùng đáp án | Let R(A,B,C), F = {A→B, B→C} and assume R is in 1NF. What is the highest normal form of R? ( Cho R(A,B,C), F = |
| `TNO-390` | `TNO-319` | Trùng bài toán FD (derive, R=—, F={a->b, b->c}) và cùng đáp án | Với F={A→B, B→C}. Phụ thuộc nào được suy ra từ F? |
| `TNO-393` | `TNO-362` | Trùng bài toán FD (closure:a, R=—, F={a->bc, b->d, c->e}) và cùng đáp án | F={A→BC, B→D, C→E}. A+ là? |
| `TNO-400` | `TNO-147` | Trùng bài toán FD (candidate_keys, R=ABC, F={ab->c, c->b}) và cùng đáp án | R(A,B,C), F={AB→C, C→B}. Tập khóa ứng viên là? |
