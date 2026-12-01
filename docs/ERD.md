# LearnHub · Mô hình dữ liệu

Mô hình PostgreSQL đã triển khai trong [migrations Phase 04](../supabase/migrations). Các bảng ứng dụng dùng UUID và thời gian dùng `timestamptz`. Sơ đồ thể hiện quan hệ. Khóa ghép và chính sách chi tiết nằm dưới sơ đồ. [Cú pháp Mermaid ERD](https://mermaid.js.org/syntax/entityRelationshipDiagram.html)

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : provisions
    PROFILES ||--o{ COURSES : owns
    CATEGORIES o|--o{ COURSES : classifies
    COURSES ||--o{ COURSE_REVIEWS : has
    PROFILES ||--o{ COURSE_REVIEWS : decides
    COURSES ||--o{ SECTIONS : contains
    SECTIONS ||--o{ LESSONS : contains
    PROFILES ||--o{ ENROLLMENTS : enrolls
    COURSES ||--o{ ENROLLMENTS : receives
    ENROLLMENTS ||--o{ LESSON_PROGRESS : records
    LESSONS ||--o{ LESSON_PROGRESS : links
    COURSES ||--o| QUIZZES : offers
    QUIZZES ||--o{ QUESTIONS : contains
    QUESTIONS ||--o{ ANSWER_OPTIONS : offers
    QUESTIONS ||--o| QUIZ_ANSWER_KEYS : defines
    ANSWER_OPTIONS ||--o| QUIZ_ANSWER_KEYS : points_to
    ENROLLMENTS ||--o{ QUIZ_ATTEMPTS : owns
    QUIZZES ||--o{ QUIZ_ATTEMPTS : receives
    QUIZ_ATTEMPTS ||--|{ ATTEMPT_ANSWERS : records
    QUESTIONS ||--o{ ATTEMPT_ANSWERS : answers
    ANSWER_OPTIONS ||--o{ ATTEMPT_ANSWERS : selects

    AUTH_USERS {
        uuid id PK
    }
    PROFILES {
        uuid id PK,FK
        text full_name
        text avatar_url
        text role
        timestamptz created_at
    }
    CATEGORIES {
        uuid id PK
        text name
    }
    COURSES {
        uuid id PK
        uuid instructor_id FK
        uuid category_id FK
        text title
        text description
        text thumbnail_url
        text level
        text status
        text rejection_reason
        integer review_round
        timestamptz submitted_at
        timestamptz published_at
        timestamptz updated_at
    }
    COURSE_REVIEWS {
        uuid course_id PK,FK
        integer review_round PK
        uuid admin_id FK
        text decision
        text reason
        timestamptz decided_at
    }
    SECTIONS {
        uuid id PK
        uuid course_id FK
        text title
        integer position
    }
    LESSONS {
        uuid id PK
        uuid section_id FK
        uuid course_id FK
        text title
        text content
        text video_path
        text captions_path
        integer duration_seconds
        integer position
    }
    ENROLLMENTS {
        uuid id PK
        uuid user_id FK
        uuid course_id FK
        timestamptz enrolled_at
    }
    LESSON_PROGRESS {
        uuid enrollment_id PK,FK
        uuid user_id FK
        uuid lesson_id PK,FK
        uuid course_id FK
        timestamptz completed_at
    }
    QUIZZES {
        uuid id PK
        uuid course_id FK,UK
        text title
        integer passing_score
    }
    QUESTIONS {
        uuid id PK
        uuid quiz_id FK
        text content
        integer position
    }
    ANSWER_OPTIONS {
        uuid id PK
        uuid question_id FK
        text content
        integer position
    }
    QUIZ_ANSWER_KEYS {
        uuid question_id PK,FK
        uuid correct_option_id FK
    }
    QUIZ_ATTEMPTS {
        uuid id PK
        uuid enrollment_id FK
        uuid user_id FK
        uuid course_id FK
        uuid quiz_id FK
        uuid submission_id
        numeric score
        integer passing_score
        boolean passed
        timestamptz submitted_at
    }
    ATTEMPT_ANSWERS {
        uuid attempt_id PK,FK
        uuid question_id PK,FK
        uuid quiz_id FK
        uuid option_id FK
    }
```

## Ràng buộc và giao dịch

Tên DB dùng `full_name`, `content` và `duration_seconds`. Video lưu bằng `video_path` và `captions_path` để tránh lưu URL ký hết hạn. Tất cả khóa MVP đều miễn phí. Không có trường giá trong DB.

- `profiles.id` trỏ `auth.users.id`. Trigger lấy tên hợp lệ và gán mặc định Student. Role và trạng thái dùng enum hoặc CHECK theo [API](API_CONTRACT.md). Loại bỏ thao tác xóa tài khoản khỏi phạm vi và giữ khóa ngoại lịch sử. Role hiện tại được kiểm tra khi thao tác; ID tác giả, Admin quyết định và người ghi danh lưu lịch sử dù role đổi.
- `categories` có unique index trên `lower(btrim(name))` và kiểm tra tên không rỗng. FK từ khóa dùng RESTRICT. `courses.review_round` bắt đầu bằng 0; mỗi lần gửi tăng một đơn vị. `course_reviews` duy nhất theo khóa–vòng, chỉ reject có lý do bắt buộc; đọc lý do từ vòng quyết định phù hợp. RPC khóa hàng course khi biên tập, gửi, quyết định, lưu trữ hoặc ghi danh, rồi kiểm tra lại trạng thái và vòng. Chỉ cascade cây nội dung khi xóa bản nháp đủ điều kiện, và ràng buộc lịch sử giữ các bản ghi đã được sử dụng.
- `sections`, `lessons`, `questions`, `answer_options` có unique theo cha–position và position ≥ 1; đổi thứ tự dùng một giao dịch an toàn với unique. `lessons(section_id, course_id)` trỏ `sections(id, course_id)`, thời lượng ≥ 0, có văn bản hoặc video. captions path chỉ dùng kèm video. Quy tắc nội dung và quiz khi gửi duyệt thuộc BR-03.
- `video_path` và `captions_path` trỏ đến phiên bản tệp cụ thể trong Storage. Client không có quyền sửa/xóa object. Luồng cấp tệp dùng đường dẫn mới và giữ các object được khóa pending_review, published hoặc archived tham chiếu. Quy tắc này áp dụng cả cho thao tác vận hành dùng thông tin xác thực có thể bỏ qua RLS. [Supabase Storage uploads](https://supabase.com/docs/guides/storage/uploads/standard-uploads)
- `enrollments` unique `(user_id, course_id)`. `lesson_progress` dùng FK ghép `(enrollment_id, course_id)` và `(lesson_id, course_id)` để buộc hai tài nguyên cùng khóa. PK `(enrollment_id, lesson_id)` ngăn completion lặp.
- `quiz_answer_keys` ở schema riêng. FK ghép `(correct_option_id, question_id)` buộc đáp án đúng thuộc câu. PK theo question bảo đảm tối đa một đáp án; RPC save xác nhận đúng một đáp án cho từng câu, RPC gửi duyệt xác nhận lại.
- `quiz_attempts` dùng FK ghép theo course với enrollment và quiz, unique `(enrollment_id, quiz_id, submission_id)`; một enrollment đại diện duy nhất một student trong khóa. `attempt_answers(attempt_id, quiz_id)` và `(question_id, quiz_id)` buộc câu thuộc quiz của attempt. `(option_id, question_id)` buộc option cùng câu. Tạo các unique ghép trên khóa đích làm cơ sở cho FK. PK `(attempt_id, question_id)` ngăn lặp câu. Chỉ grading RPC chèn khi đã xác thực đủ câu; concurrent replay trả attempt đã lưu sau khi so tập câu trả lời đã chuẩn hóa. `score` là `numeric(5,2)` trong 0–100, `passing_score` nguyên 0–100, `passed` khớp phép so. Điểm, ngưỡng và thời gian lưu bất biến.

## Quyền dữ liệu

- Bật RLS và giới hạn grants với bảng ứng dụng có thể truy cập, cả policy đọc và ghi. Khách chỉ gọi projection catalog của hàng published, có trường tường minh. Các thao tác nhạy cảm kiểm tra actor, scope và trạng thái trên server. Cấp execute theo vai trò DB cần thiết; hàm nâng quyền dùng search path cố định, tên object có schema và kiểm tra role của ứng dụng trong hàm. [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security) · [Database functions](https://supabase.com/docs/guides/database/functions)
- Student chỉ thấy profile mình, ghi danh mình và kết quả của chính mình; truy cập bài và quiz theo enrollment ở khóa published hoặc archived. Instructor xem nội dung, học viên và summary điểm theo khóa sở hữu, đọc answer keys qua editor RPC chỉ khi editable. Admin đọc projection tài khoản, số liệu tổng hợp và preview khóa; quyết định qua RPC. Admin preview cung cấp nội dung và chỉ báo hợp lệ của quiz.
- Client không truy cập bảng answer keys, bài nộp thô, trường role trong mutation profile hoặc dữ liệu bảng Auth. Chỉ thao tác được cấp quyền phát URL media cho owner, Admin preview hoặc Student đủ điều kiện; bucket private dùng policy đáp ứng cùng phạm vi. Public thumbnail dùng tài sản công khai được cho phép. [Supabase Storage access control](https://supabase.com/docs/guides/storage/security/access-control)

## Chỉ mục dự kiến

- Catalog dùng index published theo `(published_at DESC, id)`, thêm `(category_id, level, published_at DESC, id)` theo truy vấn thực tế. Đánh giá tìm chuỗi tiêu đề bằng dữ liệu demo trước khi thêm trigram. Kiểm tra kế hoạch truy vấn cho tên và thứ tự title.
- Danh sách instructor và review dùng `(instructor_id, updated_at DESC, id)`, `(status, updated_at DESC, id)`. Có index bắt đầu bằng `category_id` trên mọi trạng thái để kiểm tra FK khi xóa danh mục.
- Dùng `(course_id, enrolled_at DESC, id)` cho học viên theo khóa và `(user_id, enrolled_at DESC, id)` cho portal. Unique theo cha–position phục vụ outline và quiz. Dùng `(enrollment_id, submitted_at DESC, id)` cho lịch sử, `(course_id, submitted_at DESC, id)` cho kết quả theo khóa, `(role, created_at DESC, id)` hoặc index createdAt cho danh sách tài khoản. Kiểm tra các FK và các đường join RLS để bổ sung index theo workload Phase 04.
