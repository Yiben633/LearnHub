# LearnHub V2 · Audit nguồn thiết kế Fe_skill

## Phiên bản và phạm vi

Nguồn `https://github.com/Yiben633/Fe_skill.git`, nhánh `main`, commit `3540e15924d7c653101ae8d4e47df546a7615491`. Git clone vào thư mục tạm ngoài LearnHub. `git ls-files` liệt kê 239 file. README gốc chỉ ghi tên dự án. Index và front matter dùng để xác định bộ tham chiếu liên quan. [Cây tại commit đã đọc](https://github.com/Yiben633/Fe_skill/tree/3540e15924d7c653101ae8d4e47df546a7615491)

- Inventory Git có 49 Markdown (README, index và 47 `SKILL.md`), 47 YAML agent, 48 HTML, 48 CSS và 47 JS. Đã mở dưới dạng văn bản cả 239 file tracked và kiểm tra 0 file bị thiếu trong bản clone. Với mỗi tên được dẫn dưới đây, `ai/skills/design-systems/<tên>/` là tài liệu và YAML agent, `ai/demos/<tên>/` là HTML/CSS/JS minh họa. OpenAI Business có thêm `platform-layout.html` và `platform-layout.css`.
- Những demo ngoài bảng chủ yếu dành cho portfolio, commerce và marketing chuyên biệt. Chúng thuộc inventory đã rà và không có rule được chọn cho LearnHub ở U01. YAML chỉ được xem như mô tả; không kích hoạt agent, cài dependency hay chạy script của nguồn.
- Git không liệt kê file LICENSE, COPYING hoặc ảnh raster, SVG rời hay font nhúng dạng file. Có media minh họa nội tuyến và tài nguyên qua URL bên ngoài; ví dụ font qua URL trong PlainAdmin. Đã xem mã của demo, chưa render demo hay tải ảnh/font ngoài. Tái triển khai nguyên tắc chung trên primitive LearnHub. Không chuyển mã, tài sản, logo hoặc giao diện nhận diện của nguồn vào LearnHub.

## Quy tắc nguồn → thiết kế LearnHub → cách kiểm chứng

| Phạm vi U02 | File và vị trí nguồn | Điểm áp dụng LearnHub | Điều kiện kiểm chứng |
| --- | --- | --- | --- |
| Public catalog | `study4-test-library/SKILL.md` · Filter And Pagination, L52 | `CourseCard`, bộ lọc URL và `Pagination` | Tab đến bộ lọc, tải lại giữ bộ lọc, thẻ tiêu đề dài vừa 375 px |
| Student learning | `superhi-learning-platform-ui/SKILL.md` · Panel Base, L71 và Accordion, L275 | Token bề mặt và Radix Accordion cho mục lục | Bàn phím mở/đóng mục, focus rõ, giảm chuyển động vẫn dùng được |
| Instructor workspace | `canva-editor-ui-system/SKILL.md` · Editor Layout, L81 | Course editor và thao tác sắp xếp lesson | Tab theo thứ tự, nút icon có nhãn, inspector không gây tràn ngang |
| Admin backoffice | `plainadmin-analytics-dashboard-ui/SKILL.md` · DataTable Pattern, L56 | `AdminLayout`, bảng users và hàng chờ duyệt | Cột có heading, paging bằng bàn phím, scroll ngang chỉ trong vùng bảng |
| Forms | `ninja-forms-field-layout-system/SKILL.md` · Base Structure, L24 | `Field` và RHF cho login và hai signup | Label, help, error liên kết đúng; focus tới lỗi đầu tiên |
| Motion | `linear-change-interface-system-ui/SKILL.md` · Design DNA, L10 | `src/index.css`, backdrop và skeleton | Reduced motion tắt hiệu ứng trang trí và giữ đầy đủ thao tác |
| Lesson video | `asana-human-agent-workflow-ui/SKILL.md` · Video Player Notes, L238 | Lesson video, captions và poster | Điều khiển qua bàn phím, caption chọn được, có trạng thái lỗi media |

Đường dẫn `<tên>/SKILL.md` trong bảng nằm dưới `ai/skills/design-systems/` tại commit nêu trên. Chi tiết về bằng chứng CSS/HTML và giới hạn tiếp thu nằm ở các mục sau.

### Bằng chứng chi tiết cho Public và Student

- **STUDY4 · Layout Recipe, Exam Card Pattern, Filter And Pagination, Accessibility And QA (dòng 20–71).** Thanh lọc, grid thẻ, metadata ngắn, phân trang và focus rõ. Áp vào catalog và card tiến độ Student với `CourseCard`, bộ lọc V1 và `Pagination`; không cần rail quảng cáo. Kiểm tra keyboard, URL filters và card dài ở 375/390 px. [Tài liệu](https://github.com/Yiben633/Fe_skill/blob/3540e15924d7c653101ae8d4e47df546a7615491/ai/skills/design-systems/study4-test-library/SKILL.md#L20) · [CSS demo](https://github.com/Yiben633/Fe_skill/blob/3540e15924d7c653101ae8d4e47df546a7615491/ai/demos/study4-test-library/styles.css#L213)
- **SuperHi · Tokens, Panel Base, Hero Pattern, Modal, Accordion (dòng 22, 71, 101, 166, 275).** Nhóm token theo màu, typography, spacing, radius và motion, panel tái sử dụng, chuyển từ hero xếp dọc sang phân cột và kiểm soát modal. Áp bằng token hiện có và Radix Accordion/Dialog cho mục lục và điều hướng; giữ indigo, CSS của LearnHub và reset focus khi đóng. Kiểm tra reduced motion, panel và focus. [Tài liệu](https://github.com/Yiben633/Fe_skill/blob/3540e15924d7c653101ae8d4e47df546a7615491/ai/skills/design-systems/superhi-learning-platform-ui/SKILL.md#L22) · [CSS demo](https://github.com/Yiben633/Fe_skill/blob/3540e15924d7c653101ae8d4e47df546a7615491/ai/demos/superhi-learning-platform-ui/styles.css#L681)

### Instructor và Admin

- **PlainAdmin · Design DNA, DataTable Pattern, Pagination (dòng 10, 56, 122).** Sidebar và header, KPI cạnh bảng có thao tác thật và phân trang. Áp vào `AdminLayout`, `DataTable`, bộ lọc role/trạng thái và số liệu RPC có sẵn. Sau đổi layout, kiểm tra heading bảng, focus, phân trang có điều khiển và scroll cục bộ khi bảng rộng. [Tài liệu](https://github.com/Yiben633/Fe_skill/blob/3540e15924d7c653101ae8d4e47df546a7615491/ai/skills/design-systems/plainadmin-analytics-dashboard-ui/SKILL.md#L56) · [HTML demo](https://github.com/Yiben633/Fe_skill/blob/3540e15924d7c653101ae8d4e47df546a7615491/ai/demos/plainadmin-analytics-dashboard-ui/index.html#L140)
- **Canva editor · Base App Shell, Editor Layout, Icon Buttons, Build Checklist (dòng 49, 81, 133, 383).** Tách điều hướng workspace khỏi bề mặt chỉnh sửa, focus rõ cho icon actions và giảm motion. Áp nguyên tắc vào Instructor course editor, tabs và các nút sắp xếp bài. Kiểm tra focus, nhãn nút, vùng nội dung không tràn và actions hiện có. [Tài liệu](https://github.com/Yiben633/Fe_skill/blob/3540e15924d7c653101ae8d4e47df546a7615491/ai/skills/design-systems/canva-editor-ui-system/SKILL.md#L81)
- **Asana · Video Player Notes, Responsive Rules, QA Checklist (dòng 238–257).** Captions, nút nhìn rõ, focus, poster, và giao diện phù hợp chiều rộng. Áp vào player Student và kiểm tra Instructor preview do RLS cho phép; xử lý lỗi khi signed URL hết hạn. Kiểm tra với video synth và bàn phím. [Tài liệu](https://github.com/Yiben633/Fe_skill/blob/3540e15924d7c653101ae8d4e47df546a7615491/ai/skills/design-systems/asana-human-agent-workflow-ui/SKILL.md#L238)

### Auth, motion và accessibility

- **Ninja Forms · Base Structure, Label Positions, Spinner And Accessibility (dòng 24, 117, 368).** Field wrapper dùng lại, gắn label/help/error, loading giảm chuyển động. Áp vào `Field`/RHF và auth state; kiểm tra `aria-describedby`, thông báo lỗi, focus trường sai và không tràn trên điện thoại. [Tài liệu](https://github.com/Yiben633/Fe_skill/blob/3540e15924d7c653101ae8d4e47df546a7615491/ai/skills/design-systems/ninja-forms-field-layout-system/SKILL.md#L368) · [HTML demo](https://github.com/Yiben633/Fe_skill/blob/3540e15924d7c653101ae8d4e47df546a7615491/ai/demos/ninja-forms-field-layout-system/index.html#L42)
- **Linear · Design DNA và Core Tokens (dòng 10, 23); OpenAI Business · Code Recipe (dòng 137); Preny · Accessibility And Motion (dòng 262).** Cấu hình motion theo token và giữ thao tác khi giảm hiệu ứng; dừng shimmer, floating hoặc hiệu ứng gây nhiễu khi giảm chuyển động. Dùng utility hiện có cho backdrop và skeleton. Kiểm tra CSS computed và phím Tab với prefers-reduced-motion. [Linear](https://github.com/Yiben633/Fe_skill/blob/3540e15924d7c653101ae8d4e47df546a7615491/ai/skills/design-systems/linear-change-interface-system-ui/SKILL.md#L10) · [OpenAI Business](https://github.com/Yiben633/Fe_skill/blob/3540e15924d7c653101ae8d4e47df546a7615491/ai/skills/design-systems/openai-business-ui-patterns/SKILL.md#L137) · [Preny](https://github.com/Yiben633/Fe_skill/blob/3540e15924d7c653101ae8d4e47df546a7615491/ai/skills/design-systems/preny-ai-glassmorphism/SKILL.md#L262)
- **Google credential picker · Design DNA và Usage Notes (dòng 10, 101).** Tín hiệu thông báo trợ năng, vùng thực sự có focus và fallback hẹp có thể áp vào form LearnHub. Mô phỏng credential picker, iframe và thương hiệu Google nằm ngoài thiết kế auth LearnHub. Kiểm tra trạng thái bằng live region và phím Tab. [Tài liệu](https://github.com/Yiben633/Fe_skill/blob/3540e15924d7c653101ae8d4e47df546a7615491/ai/skills/design-systems/google-credential-picker-overlay-ui/SKILL.md#L101)
- **Qualified · Skip Link và QA Checklist (dòng 63, 214).** Giữ đường tắt vào nội dung và tránh layer vô hình chặn tương tác. Áp vào Auth và drawer portal. Kiểm tra tab đầu tiên, focus sau đóng và khả năng nhấn trên modal. [Tài liệu](https://github.com/Yiben633/Fe_skill/blob/3540e15924d7c653101ae8d4e47df546a7615491/ai/skills/design-systems/qualified-messenger-iframe-visibility-ui/SKILL.md#L63)

## Quyết định riêng của LearnHub

Giữ indigo, giao diện tiếng Việt và token hiện tại ở `src/index.css`; chọn font đã có đủ dấu tiếng Việt. Tách năm shells với nav phân quyền dựa vào DB. Student ưu tiên bài tiếp theo, Instructor ưu tiên soạn khóa, Admin ưu tiên queue và số liệu. Dùng ảnh LearnHub có nguồn rõ ràng và fallback, giữ ảnh hero responsive để bảo vệ LCP. Bằng chứng triển khai và các giới hạn kiểm thử được ghi theo từng mốc U02 và U08 bên dưới.

## Áp dụng ở U02

- **Study4 và SuperHi.** Điều hướng Student ưu tiên thư viện và tiếp tục học. Giữ nhóm lọc và phân trang catalog, tích hợp Accordion cho đề cương. [Điều hướng portal](../src/layouts/portal-layouts.tsx) · [Đề cương](../src/features/lessons/pages/lesson-page.tsx)
- **Canva.** Sidebar Instructor nhóm việc thường dùng. Bài giảng và bài kiểm tra đi đến đúng tab trong editor của khóa được chọn. [Course editor](../src/features/instructor/course-editor-page.tsx)
- **PlainAdmin.** Backoffice dùng sidebar hẹp hơn, KPI và vùng số liệu phẳng. Tái sử dụng bảng và filter role, hàng duyệt của V1. [Admin dashboard](../src/features/admin/admin-dashboard.tsx)
- **Ninja Forms, Linear và Qualified.** Dùng lại Field và form có label trong AuthLayout. Drawer dựa trên Dialog và trả focus. Giới hạn nền trang trí ở Home và tắt theo thiết lập reduced motion. [AuthLayout](../src/layouts/auth-layout.tsx) · [Token](../src/index.css) · [Ảnh U02](ui-v2/README.md)

## Đối chiếu U08

Đối chiếu ảnh Chrome mới ở 375, 768 và 1440 CSS px với ảnh U02 và commit Fe_skill `3540e15924d7c653101ae8d4e47df546a7615491`. Ảnh U02 của các portal là preview. U08 hiển thị dữ liệu tổng hợp từ Supabase local. Không có ảnh trước U02 cho ba portal. [Danh sách ảnh](ui-v2/README.md#ảnh-kiểm-thử-u08)

- **Study4 · Catalog.** Bộ lọc giữ giá trị trong URL sau F5, trạng thái rỗng hiện lời nhắc đổi bộ lọc. Home chuyển hero từ hai cột sang một cột và vẫn giữ CTA. LearnHub không áp dụng rail quảng cáo hay dữ liệu đề thi riêng của demo. [Catalog 375 px](ui-v2/u08-catalog-empty-375.png) · [Home 1440 px](ui-v2/u08-home-1440.png)
- **SuperHi · Panel, modal, accordion.** Student giữ panel tiếp tục học và kết quả, màn hình nhỏ dùng drawer. E2E mở đề cương, ghi tiến độ và chuyển sang quiz. Token và primitive vẫn thuộc LearnHub. [Student 375 px](ui-v2/u08-student-dashboard-375.png) · [Lesson page](../src/features/lessons/pages/lesson-page.tsx)
- **Canva · Workspace và thao tác editor.** Sidebar tách khỏi form. Tabs nhóm thông tin, chương và quiz. Chrome kiểm tra thứ tự bài được lưu, validation và form vừa ở 375/768/1440 px. Canvas và inspector kéo thả của nguồn nằm ngoài công việc soạn khóa học. [Editor 1440 px](ui-v2/u08-instructor-editor-1440.png)
- **PlainAdmin · KPI, bảng và phân trang.** Dashboard đọc KPI từ RPC. Bảng có caption, header và vùng cuộn riêng. Ảnh 375 px cho thấy thanh cuộn nằm trong bảng, trang vẫn vừa viewport. Thao tác khóa tài khoản giữ hộp xác nhận. [Dashboard 1440 px](ui-v2/u08-admin-dashboard-1440.png) · [Bảng 375 px](ui-v2/u08-admin-users-375.png)
- **Ninja Forms · Label, hướng dẫn và lỗi.** So với U02, login giữ panel giữa trang và có nút hiện mật khẩu. Hai signup dùng label, hint và liên kết hoán đổi rõ ràng. Chrome xác minh trường tên nhận focus và có `aria-describedby` khi submit form rỗng. [Login U02](ui-v2/after-login.png) · [Login U08](ui-v2/u08-login-1440.png) · [Signup 375 px](ui-v2/u08-signup-student-375.png)
- **Linear, OpenAI Business và Preny · Motion.** Chrome mô phỏng reduced motion và xác minh phần tử backdrop không còn animation chạy. Kiểu kính, hiệu ứng trang trí từ demo và hoạt ảnh chuyển portal chưa được đưa vào để ưu tiên đọc biểu mẫu và nội dung học. [CSS](../src/index.css)
- **Google credential picker và Qualified · Tín hiệu trạng thái và focus.** Dòng trạng thái check-email có focus và địa chỉ đã che. Phím Enter kích hoạt skip link, drawer mobile hoạt động trong luồng ba portal. LearnHub giữ form email/password của Supabase, không áp dụng overlay nhãn hiệu hay iframe đăng nhập của demo. [Check-email 375 px](ui-v2/u08-check-email-375.png)
- **Asana · Video.** Player dùng controls native, nguồn private, hỗ trợ caption khi có tệp và báo lỗi khi phát thất bại. Suite kiểm tra quyền cấp signed URL. Phát media thật, hiển thị caption và poster tùy chỉnh chưa có bằng chứng U08. Hợp đồng media hiện trả URL video và caption. [Player](../src/features/lessons/lesson-video.tsx)

Các rule axe chạy chọn lọc tại 375 và 1440 px không ghi violation. Axe cần kiểm tra thủ công thêm về tương phản ở Home, catalog, Admin dashboard, lesson và quiz. Các cặp token chính đã được đo riêng trong [báo cáo U08](UPGRADE_V2_TEST_REPORT.md#u08--qa-giao-diện-bảo-mật-và-hiệu-năng).
