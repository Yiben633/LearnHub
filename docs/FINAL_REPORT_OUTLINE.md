# LearnHub · Đề cương báo cáo thực tập

## 1. Mục tiêu và phạm vi

- Bài toán quản lý vòng đời khóa học từ soạn, duyệt đến học và đánh giá. Nêu ba vai trò và quyền của khách.
- Định nghĩa thành công theo 11 user story Must trong SRS. Tách chức năng Should đã triển khai, kiểm tra local và công việc phụ thuộc triển khai thật.
- Giới hạn MVP ở khóa miễn phí, bài văn bản/video riêng, quiz single-choice và dashboard cơ bản. [SRS và backlog](SRS.md)

## 2. Cơ sở lý thuyết

- React component, props, hooks, reducer và quản lý focus. TypeScript strict cho dữ liệu nghiệp vụ.
- SPA, định tuyến lồng nhau, code splitting và Suspense. So sánh SSR/SSG theo HTML ban đầu, SEO, chi phí runtime và làm mới dữ liệu.
- TanStack Query cho server state, Zustand cho trạng thái trình bày, React Hook Form và Zod cho input.
- Supabase Auth PKCE, PostgreSQL RLS, RPC giao dịch, Storage và phân biệt route guard với server authorization. Nêu idempotency qua ghi danh và quiz.

## 3. Phân tích nghiệp vụ

Trình bày ma trận vai trò, vòng đời draft → pending → published/rejected, điều kiện vào khóa và ngoại lệ archive. Giải thích tử số/mẫu số tiến độ, đáp án hợp lệ, quy tắc khóa bí mật và cùng một lượt nộp được replay an toàn. Lấy Given/When/Then từ SRS và gắn test ID T01–T11 cho từng chức năng.

## 4. Kiến trúc và dữ liệu

```mermaid
flowchart LR
    Browser["Browser · React SPA"] --> Router["React Router · guard và layout"]
    Router --> Feature["Feature · màn hình và biểu mẫu"]
    Feature --> Query["TanStack Query · cache theo tài khoản"]
    Feature --> UIState["Zustand · trạng thái giao diện"]
    Query --> Services["Typed services · Supabase SDK"]
    Services --> Auth["Supabase Auth · session và PKCE"]
    Services --> API["PostgREST · RPC / grants / RLS"]
    Services --> Media["Storage · bucket riêng và signed URL"]
    API --> DB[("PostgreSQL · public và private schemas")]
    Browser --> Worker["Service Worker · shell công khai"]
    Worker --> Static["Tài nguyên tĩnh đã version"]
```

```mermaid
erDiagram
    PROFILES ||--o{ COURSES : owns
    CATEGORIES o|--o{ COURSES : classifies
    COURSES ||--o{ SECTIONS : contains
    SECTIONS ||--o{ LESSONS : orders
    PROFILES ||--o{ ENROLLMENTS : enrolls
    COURSES ||--o{ ENROLLMENTS : accepts
    ENROLLMENTS ||--o{ LESSON_PROGRESS : records
    LESSONS ||--o{ LESSON_PROGRESS : completes
    COURSES ||--o| QUIZZES : includes
    QUIZZES ||--o{ QUESTIONS : presents
    QUESTIONS ||--o{ ANSWER_OPTIONS : lists
    QUESTIONS ||--o| QUIZ_ANSWER_KEYS : protects
    ANSWER_OPTIONS ||--o| QUIZ_ANSWER_KEYS : identifies
    ENROLLMENTS ||--o{ QUIZ_ATTEMPTS : owns
    QUIZZES ||--o{ QUIZ_ATTEMPTS : grades
    QUIZ_ATTEMPTS ||--|{ ATTEMPT_ANSWERS : persists
    COURSES ||--o{ COURSE_REVIEWS : tracks
```

ERD trên lược bớt quan hệ phụ để trình bày. Bản chi tiết giải thích khóa ngoại, ràng buộc giữa quiz/câu/lựa chọn, index, schema riêng và quy tắc lưu lịch sử. [ERD chi tiết](ERD.md) · [Hợp đồng API](API_CONTRACT.md)

```mermaid
sequenceDiagram
    participant I as Instructor
    participant A as Admin
    participant S as Student
    participant B as Supabase
    I->>B: Tạo draft, lưu bài và quiz
    I->>B: Gửi duyệt sau khi validation
    B-->>I: Pending và mã vòng duyệt
    A->>B: Kiểm tra preview và quyết định đúng vòng
    alt Từ chối
        B-->>I: Rejected và lý do để chỉnh sửa
    else Duyệt
        S->>B: Tìm khóa trong catalog
        B-->>S: Khóa published xuất hiện ở catalog
        S->>B: Ghi danh miễn phí
        S->>B: Mở bài và ghi hoàn thành
        B-->>S: Tiến độ đã lưu
        S->>B: Nộp đáp án và submission ID
        B->>B: Xác thực quan hệ, chấm và lưu giao dịch
        B-->>S: Điểm và đạt/chưa đạt
    end
```

## 5. Triển khai

Giải thích cấu trúc feature, component dùng chung, schema validation, AppError, lỗi/phản hồi API, cache logout, migrations, PWA và các bản build. Kèm demo Instructor → Admin → Student và ảnh chụp browser có ghi môi trường. [Hướng dẫn ba vai trò](USER_GUIDE.md) · [Demo 7 phút](DEMO_SCRIPT.md) · [Runbook](DEPLOYMENT.md)

### Phạm vi hiện vật

| Loại | Nội dung |
| --- | --- |
| Mã sản phẩm | Production build có Auth, hồ sơ, catalog, ba portal, state và forms, quiz, dashboard, Service Worker và shell offline công khai. RPC/RLS chạy trên Supabase và cần môi trường được cấu hình. |
| Hạ tầng phát hành | Docker/Nginx, cấu hình Vercel và workflow GitHub Actions. Trạng thái deploy thật xem báo cáo kiểm thử. |
| Lab, test và công cụ phát triển | Axios REST interceptor độc lập, UI kit với fixtures ở dev, seed và kịch bản E2E/kiểm tra RLS chỉ trên local. |
| Nghiên cứu | So sánh CSR/SSR/SSG, state manager, form/validation libraries, renderer/UI library, chiến lược caching và công cụ kiểm thử. Đối chiếu theo tiêu chí đã dùng trong sản phẩm. |

## 6. Kiểm thử và quyền

Mô tả ranh giới mock của RTL, cách kiểm tra local từng vai trò, cache logout, phân quyền API, bảo vệ quiz keys, idempotency, reflow và bàn phím. Dùng bảng PASS/FAIL/NOT RUN và phân biệt lần chạy mới, bằng chứng lịch sử, hồi quy và mục chưa đo. [Báo cáo kiểm thử](TEST_REPORT.md) · [Truy vết yêu cầu](REQUIREMENTS_TRACEABILITY.md)

## 7. Hiệu năng

Nêu cấu hình hai bản build đo Lighthouse, LCP/CLS/TBT và kích thước bundle. Giải thích vì sao LCP home cải thiện và trade-off TBT. Trình bày giới hạn INP field, metadata động và bản build có PWA. [Báo cáo hiệu năng](PERFORMANCE_REPORT.md)

## 8. Kết quả và hạn chế

Chép trạng thái P0 thực tế theo bảng cuối kỳ, mô tả môi trường kiểm chứng, giới hạn test thiết bị/trình đọc màn hình, phạm vi offline, CSP và trạng thái phát hành. Minh họa bằng ảnh thật và nói rõ dữ liệu hư cấu hoặc trạng thái cấu hình. [Ảnh kiểm chứng](TEST_REPORT.md#production-smoke-và-ảnh-chụp) · [Nhật ký tiến độ](PROGRESS.md)

## 9. Hướng phát triển

Ưu tiên gỡ blocker phát hành, kiểm tra CSP trên artifact có bootstrap inline, kiểm thử screen reader, quan sát Web Vitals field và theo dõi TBT. Các hạng mục ngoài MVP cần đặc tả, bằng chứng sản phẩm và đánh giá quyền riêng.
