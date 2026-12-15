# Learn365 V5 — Complete UI/UX Redesign

**Đặc tả Vibe Coding nâng cấp toàn bộ giao diện | Tiếng Việt**
**Nguồn thiết kế:** `stitch_thi_t_k_l_i_giao_di_n.zip` (15/12/2026).
**Kế thừa:** LearnHub/Learn365 V3 hiện hành và `Learn365_V4_Auth_Admin_Upgrade_VI.md`.
**Phạm vi:** triển khai trực tiếp vào dự án React + TypeScript hiện có; không tạo dự án mới.
**Trạng thái tài liệu:** yêu cầu triển khai, không phải báo cáo đã sửa code hay đã kiểm thử.

---

## 0. MASTER PROMPT — Chỉ thị cho coding agent

Bạn là Senior Front-end Engineer kiêm UI/UX Engineer. Hãy đọc toàn bộ tài liệu này, đặc tả V4, hai Markdown và 38 file `code.html` trong thư mục Stitch được giải nén, sau đó nâng cấp trực tiếp dự án LearnHub hiện có thành giao diện V5. Đọc `AGENTS.md` và quy định repo trước khi sửa. Không chỉ trả về code mẫu hoặc một bản kế hoạch. Thực hiện theo U25–U40 bên dưới, ưu tiên hoàn tất chức năng có thể kiểm thử được.

### 0.1. Mục tiêu

- Tái hiện ngôn ngữ Modern EdTech / Clean SaaS của bộ Stitch: màu Indigo, nền xám tím nhạt, panel trắng, chữ dễ đọc, hệ thống spacing và typography thống nhất. Giao diện tiếng Việt, desktop/tablet/mobile.
- Nâng cấp 5 layout thực tế: Public, Auth, Student, Instructor, Admin. Giữ nguyên route hợp lệ, hợp đồng dữ liệu và chức năng đang có.
- Chuyển HTML tĩnh sang React components có props/types, sử dụng state và handler thật; không nhúng nguyên HTML bằng iframe, `dangerouslySetInnerHTML` hoặc sao chép toàn bộ JavaScript demo.
- Tái sử dụng API/service, hooks, query keys, mutation, auth guard, Supabase SDK, RLS, database, Storage và các quy tắc nghiệp vụ hiện có. Không dựng một backend hoặc schema thứ hai chỉ để khớp mockup.
- Giữ các sửa lỗi V4 về xác nhận email, khôi phục mật khẩu, đồng bộ tab, hiện/ẩn mật khẩu, bỏ mục Yêu cầu quản trị.
- Không thêm thanh toán, livestream, chat, AI tutor, chứng chỉ PDF, gamification hoặc tính năng ngoài phạm vi. Không thêm nút/tính năng giả.

### 0.2. Thứ tự ưu tiên khi xung đột

1. Bảo mật, quyền thực tế, hợp đồng API và quy định repo.
2. Yêu cầu người dùng mới nhất, đặc biệt V4 (xác nhận email thật, reset hợp lệ, bỏ Yêu cầu quản trị).
3. Brief `vibecode_144924.md` về luồng, route và trạng thái nghiệp vụ.
4. `learnhub_h_th_ng_thi_t_k.md` về design system; HTML desktop/mobile về cấu trúc và hình thức.
5. Đề xuất kỹ thuật bổ sung trong V5 (kích thước, cách gom component, kiểm thử). Nếu đề xuất không phù hợp source thật, chọn phương án tương đương và ghi rõ lý do.

Không tự ý nâng major dependency, thay framework, đổi schema, xóa dữ liệu, bật quyền admin, đổi cấu hình production, gửi email hàng loạt, commit/push/deploy. Nếu cần migration hay cấu hình ngoài repo, ghi riêng hướng dẫn và blocker. Các thao tác local không phá hủy được phép trong phạm vi dự án.

### 0.3. Tên sản phẩm

Learn365 là tên đề tài báo cáo; mẫu Stitch và repo sử dụng LearnHub. Trong V5, dùng **LearnHub** làm nhãn runtime theo nguồn mới nhất nếu repo đang dùng tên đó, không đổi URL/repository/bucket/schema chỉ để đổi tên. Tập trung tên hiển thị vào một cấu hình thương hiệu dùng chung (nếu chưa có). Nếu chủ dự án quyết định đổi tên hiển thị thành Learn365, thay qua cấu hình và đồng bộ title, logo alt, footer, nội dung email đã được duyệt. Không trộn lẫn hai tên trên cùng màn hình.

## 1. Kiểm kê thiết kế và cách sử dụng

ZIP chứa 38 HTML (19 cặp màn hình) và 2 Markdown, không có file ảnh chụp màn hình độc lập. Hình minh họa nằm trong HTML qua URL từ xa hoặc data URI. Các cặp desktop/mobile có cùng cấu trúc và nội dung, khác chủ yếu `min-h-[1024px]` so với `min-h-[884px]`; đây không phải hai bản UI độc lập. Thay chiều cao giả lập bằng `min-height: 100dvh` có fallback, dùng breakpoint responsive. Không coi HTML là minh chứng app đã hoạt động.

Đặt ZIP đã giải nén tại `design-reference/stitch_thi_t_k_l_i_giao_di_n/` (hoặc đường dẫn sẵn có, xác định lúc chạy). Chỉ lưu reference ở thư mục thiết kế, không phát hành các HTML demo trong `public`. Bảng dưới đây ghi đúng tên thư mục; mỗi thư mục chứa `code.html`.

| ID | Màn hình | Thư mục desktop | Thư mục mobile |
|---|---|---|---|
| D01 | Trang chủ | `trang_ch_learnhub_public` | `trang_ch_learnhub_mobile` |
| D02 | Catalog | `danh_m_c_kh_a_h_c_catalog` | `danh_m_c_kh_a_h_c_catalog_mobile` |
| D03 | Chi tiết khóa | `chi_ti_t_kh_a_h_c_learnhub` | `chi_ti_t_kh_a_h_c_learnhub_mobile` |
| D04 | Đăng nhập | `ng_nh_p_t_i_kho_n_learnhub` | `ng_nh_p_learnhub_mobile` |
| D05 | Đăng ký | `ng_k_t_i_kho_n_learnhub` | `ng_k_t_i_kho_n_learnhub_mobile` |
| D06 | Xác nhận email | `x_c_nh_n_email_t_i_kho_n_learnhub` | `x_c_nh_n_email_learnhub_mobile` |
| D07 | Mật khẩu | `thay_i_m_t_kh_u_learnhub` | `thay_i_m_t_kh_u_learnhub_mobile` |
| D08 | Tổng quan học viên | `t_ng_quan_h_c_vi_n_learnhub` | `t_ng_quan_h_c_vi_n_learnhub_mobile` |
| D09 | Bài học | `b_i_h_c_kh_ng_gian_h_c_vi_n` | `b_i_h_c_h_c_vi_n_mobile` |
| D10 | Làm quiz | `l_m_quiz_kh_ng_gian_h_c_vi_n` | `l_m_quiz_h_c_vi_n_mobile` |
| D11 | Kết quả quiz | `k_t_qu_quiz_h_c_vi_n` | `k_t_qu_quiz_h_c_vi_n_mobile` |
| D12 | Tổng quan giảng viên | `t_ng_quan_gi_ng_vi_n_learnhub` | `t_ng_quan_gi_ng_vi_n_learnhub_mobile` |
| D13 | Editor khóa học | `editor_kh_a_h_c_gi_ng_vi_n` | `editor_kh_a_h_c_gi_ng_vi_n_mobile` |
| D14 | Tổng quan admin | `t_ng_quan_admin_learnhub` | `t_ng_quan_admin_learnhub_mobile` |
| D15 | Quản lý người dùng | `qu_n_l_ng_i_d_ng_admin` | `qu_n_l_ng_i_d_ng_admin_mobile` |
| D16 | Duyệt khóa | `duy_t_kh_a_h_c_c_ng_admin` | `duy_t_kh_a_h_c_admin_mobile` |
| D17 | Danh mục & yêu cầu admin | `danh_m_c_y_u_c_u_admin_learnhub` | `danh_m_c_y_u_c_u_admin_learnhub_mobile` |
| D18 | Hồ sơ | `h_s_c_nh_n_learnhub` | `h_s_c_nh_n_learnhub_mobile` |
| D19 | Trạng thái hệ thống | `trang_tr_ng_th_i_h_th_ng_403_404_offline_learnhub` | `trang_tr_ng_th_i_h_th_ng_learnhub_mobile` |

**Màn hình cần hoàn thiện thêm từ brief/ứng dụng hiện hành, không phải mẫu HTML độc lập trong ZIP:** Khóa học của tôi; danh sách khóa giảng viên; tạo khóa; học viên của khóa; hàng đợi duyệt admin; chi tiết kết quả quiz nếu route hiện có; trạng thái khóa tài khoản. Dùng các component và bố cục tương ứng để mở rộng, không tự thêm endpoint.

**Cảnh báo khi chuyển mã Stitch:**
- Mẫu tải Tailwind qua CDN và Lucide qua unpkg `@latest`. Trong app dùng Tailwind đã cài (v3 hoặc v4 tùy repo), icon `lucide-react` nếu đã có, không chèn script CDN. Không nâng phiên bản chỉ để khớp tên class.
- Những nút `Có dữ liệu / Đang tải / Rỗng / Lỗi`, `Kiểm tra email / Xác nhận thành công / Liên kết hết hạn / Chờ duyệt Giảng viên`, `Đổi mật khẩu / Đặt lại từ email / Quên mật khẩu`, `403 / 404 / Offline / Lỗi cấu hình` là nút mô phỏng state để thiết kế. Loại chúng khỏi UI production; mỗi state do route, query, session và backend quyết định.
- Thay link `href="#"`, tên mẫu Minh Anh, số liệu 1.284/41/4, ảnh khóa giả, tỷ lệ 40%/75%, đáp án và giá trị form demo bằng dữ liệu thực. Không dùng mock làm fallback production.
- Design-system Markdown nhắc `components/badge.html`, `button.html`, `card.html`, `input-field.html`, `table.html` nhưng ZIP không chứa thư mục đó. Dựa vào các HTML màn hình và component shadcn/ui hiện hữu, không giả định file bị thiếu tồn tại.
- Nhiều ảnh là URL `lh3.googleusercontent.com` hoặc data URI PNG lớn. Không tự hotlink lâu dài; dùng tài nguyên repo/có quyền sử dụng, chỉ trích xuất ảnh nhúng nếu cần, tối ưu và loại trùng. Ảnh bìa khóa phải lấy từ dữ liệu thật hoặc placeholder cục bộ. Không gán chung một ảnh cho mọi khóa học.

## 2. U25 — Rà soát mã nguồn và baseline

1. Đọc `package.json`, lockfile, `AGENTS.md`, các docs `UI_SPEC.md`, `ROUTES.md`, `SRS.md`, `PROJECT_PLAN.md` nếu tồn tại, V4 và hai tài liệu Stitch. Theo brief, kiểm tra `src/app/router/app-routes.tsx`, `src/index.css`, `src/layouts/`, `src/features/{courses,auth,lessons,instructor,admin,profile}/`; đây là đường dẫn tham khảo chứ chưa được xác minh trong repo ở phiên lập đặc tả.
2. Lập bảng route thật gồm path, role, page component, layout, query/service, mutation, quyền, state hiện có, ID mẫu tương ứng. Không đổi path nếu không cần. Kiểm tra query param `?view=stats`, `?role=instructor`, tab editor, redirect callback, deep link, trang lỗi.
3. Kiểm tra version Tailwind, cấu hình dark mode, shadcn/ui, router, forms, icon, query cache, store, Supabase, Vercel rewrite. Kiểm tra feature flag recovery, quyền provision Admin và chờ duyệt Instructor.
4. Kiểm tra status Git, giữ mọi thay đổi chưa commit của người dùng; không reset/clean. Chạy lint/typecheck/test/build đang có, lưu kết quả baseline. Nếu thiếu package/script/env, ghi NOT RUN kèm lý do; không thêm secret hoặc fake config.
5. Chụp ảnh baseline ứng dụng thật nếu có thể chạy, dùng dữ liệu thử nghiệm hợp lệ; không chụp thông tin riêng tư. Lập `docs/UI_V5_ROUTE_MATRIX.md` và `docs/UI_V5_TEST_REPORT.md`.

**Nghiệm thu U25:** mọi route đã được phân loại; danh sách xung đột UI/V4 rõ; các lỗi baseline tách khỏi lỗi V5. Chưa thay đổi nghiệp vụ ở bước này.

## 3. U26 — Design system thống nhất

### 3.1. Màu sắc (trích từ tài liệu Stitch)

Dùng semantic token trong CSS/Tailwind; tránh rải mã màu theo từng trang. Bảng token chính xác từ nguồn (dark semantic status chưa được cung cấp riêng, bổ sung và kiểm tra tương phản thay vì khẳng định đạt chuẩn sẵn).

| Token | Light | Dark |
|---|---|---|
| primary | #4F46E5 | #A4A1FF |
| on-primary | #FFFFFF | #1D00A5 |
| primary-container | #EEEDFF | #3323CC |
| on-primary-container | #1D00A5 | #E2DFFF |
| secondary | #413F82 | #C3C0FF |
| on-secondary | #FFFFFF | #140F54 |
| secondary-container | #E2DFFF | #2A276A |
| on-secondary-container | #140F54 | #E2DFFF |
| surface | #F7F7FC | #1A192D |
| surface-container-lowest | #FFFFFF | #141324 |
| surface-container-low | #F2EFFF | #222038 |
| surface-container | #EEEDFF | #2A2842 |
| surface-container-high | #E3E0F4 | #34324E |
| on-surface | #191731 | #F2EEFF |
| on-surface-variant | #464555 | #C7C4D8 |
| outline | #777587 | #918FA1 |
| outline-variant | #DEDDEC | #464555 |

Semantic light: success `#006D30` / on `#FFFFFF` / container `#C5FFCA` / on-container `#00210A`; warning `#9B4500` / `#FFFFFF` / `#FFEDE5` / `#331200`; error `#BA1A1A` / `#FFFFFF` / `#FFEDEA` / `#410002`. Thiết kế dark status tương ứng với text dễ đọc trên nền tối, đo contrast trước khi chốt. Nền sáng mặc định cho Public/Auth; portal theo theme hệ thống hoặc theme setting hiện hành. Không làm mất lựa chọn người dùng nếu đang có.

Ánh xạ shadcn: background=surface, foreground=on-surface, card=surface-container-lowest, card-foreground=on-surface, muted=surface-container-low, muted-foreground=on-surface-variant, border=outline-variant, ring=primary, destructive=error. Kiểm tra cách định nghĩa token của Tailwind hiện hành (hex hay HSL/OKLCH), tránh gán sai định dạng. Sidebar Instructor dùng sắc tím nhạt (`surface-container-low`), Admin dùng secondary đậm với on-secondary tương phản; dark mode dùng cặp token phù hợp, không chỉ đảo màu.

### 3.2. Typography

| Vai trò | Font | Size / line-height | Weight |
|---|---|---|---|
| Display desktop | Mulish | 40/48 px | 800 |
| Display mobile | Mulish | 30/38 px | 800 |
| Headline lớn | Mulish | 32/40 px | 700 |
| Headline lớn mobile | Mulish | 24/32 px | 700 |
| Headline vừa | Mulish | 24/32 px | 700 |
| Headline nhỏ | Mulish | 20/28 px | 700 |
| Title | Instrument Sans | 16/24 px | 600 |
| Body lớn | Instrument Sans | 16/24 px | 400 |
| Body | Instrument Sans | 14/21 px | 400 |
| Label lớn | Instrument Sans | 14/20 px | 600 |
| Label nhỏ | Instrument Sans | 12/16 px | 600 |
| Mono/số liệu | Source Code Pro | 13/18 px | 500 |

Dùng font có dấu tiếng Việt, fallback system-ui/Segoe UI; ưu tiên font asset hợp pháp đã có hoặc tự host font được cấp phép, `font-display: swap`, chỉ tải weight/subset cần thiết. Không để lỗi tải font phá bố cục. Điểm, thời lượng, KPI và tỷ lệ dùng `tabular-nums`. Format `vi-VN`, ngày `dd/MM/yyyy` theo timezone nghiệp vụ hiện có; không đổi cách lưu timestamp.

### 3.3. Kích thước, khoảng cách, motion

- Spacing nguồn: 4, 8, 16, 24, 32, 48 px; page margin 24 px desktop, đề xuất 16 px mobile; sử dụng grid/gap nhất quán. Radius: 4/8/12/16/20 px, avatar/badge pill. Button/input 8 px, card 16 px, hero 20 px. Shadow panel `0 1px 3px rgba(25,23,49,.05)`; không làm glassmorphism nặng.
- Max content Public 1152 px, Auth 576 px, Portal 1280 px; Admin có thể rộng hơn theo bảng. Sidebar mẫu 256 px. Topbar đề xuất 64 px, input/button thường 44 px, mục tiêu chạm tối thiểu 44×44 px ở mobile khi có thể. Không ép chiều cao card nội dung động.
- Transition 120ms cho hover/focus, 240ms enter, 150ms exit, không delay; animate transform/opacity/màu. Không animate layout liên tục, không dùng thư viện animation mới nếu không cần. Tôn trọng `prefers-reduced-motion`; bỏ chuyển động trang trí. Giữ mascot/hiệu ứng nền động sẵn có nếu có và không gây lệch form; có thể giảm cường độ cho đúng Clean SaaS, không che nội dung, không tải animation lớn trên mobile. Mẫu không có mascot riêng, không tạo mascot mới thay thế asset cũ.
- Logo và icon nhất quán, chỉ dùng icon Lucide có tên thật; icon không chữ phải có accessible name. Badge gồm chữ trạng thái, không chỉ màu. Đo WCAG AA (4.5:1 chữ thường, 3:1 chữ lớn và thành phần liên quan); không tuyên bố đạt nếu chưa đo.

**Nghiệm thu U26:** token dùng chung; light/dark của portal không flash bất thường, không chữ nhạt khó đọc; font tiếng Việt đầy đủ, không làm tràn. Giữ hành vi theme hiện hành.

## 4. U27 — Thành phần giao diện dùng chung

Trước khi tạo file mới, tìm component hiện có, ưu tiên mở rộng props thay vì duplicate. Tên dưới đây là đề xuất; theo convention repo. Phân biệt component trình bày và feature container.

| Component | Props/hành vi tối thiểu | Phạm vi |
|---|---|---|
| Button / IconButton | variant primary/secondary/outline/ghost/destructive, size, loading, disabled, aria-label; type button mặc định ngoài submit | Toàn app |
| TextField / SelectField / TextArea | label, description, error, required, id, autoComplete; liên kết aria-describedby, ref | Form |
| PasswordField | show/hide độc lập, `type=button`, eye/eye-off; giữ value/caret, không submit | Auth, hồ sơ |
| PageHeader / Breadcrumbs | title, description, actions; action wrap mobile, breadcrumb route thật | Portal/public |
| StatusBadge | mapping từ status thật, fallback trạng thái chưa xác định; text + icon | Course, quiz, account |
| CourseCard | cover, title, instructor, category, level, duration, count, CTA theo ngữ cảnh; link thật | Public/student |
| CategoryCard | icon, title, count nếu API có; đi catalog với filter | Public |
| StatCard | label, value, icon, helper; skeleton/unknown, không số giả | Dashboard |
| ProgressBar | value 0–100, label, aria-valuenow/min/max; không tính khi mẫu số 0 | Student, quiz |
| DataTable / Pagination | typed rows, caption, header scope, actions có quyền, count/page thật; cuộn trong wrapper | Instructor/admin/results |
| FilterBar / SearchField | đồng bộ URL, debounce theo logic hiện có; clear filter/reset page | Catalog/table |
| Tabs / Accordion | keyboard, focus, controlled, aria; tab URL nếu route có | Editor/syllabus |
| ConfirmDialog / Drawer | trap focus, Esc, restore focus, overlay; xử lý pending/error | Delete, review, navigation |
| AsyncState / Skeleton | loading/data/empty/error; retry đúng query, không che state lỗi bằng số 0 | Mọi query |
| Toast / InlineAlert | message thực, status/alert live region vừa đủ; không lộ token | Toàn app |
| AvatarUploader | chọn ảnh, preview/crop nếu có, validation file, progress, cancel, xóa xác nhận | Profile |
| VideoPlayer | nguồn signed URL theo quyền, captions, loading/error/retry, không log URL | Bài học |

DataTable không dựng bảng div mất semantics, không ẩn cột thiết yếu trên mobile nếu không có cách xem thay thế. Search input có nút xóa và nhãn. Empty state có hướng dẫn ngắn và CTA thực; lỗi form hiển thị sát trường. Skeleton giữ bố cục, không đọc giả số liệu qua screen reader. Sử dụng toast cho kết quả hành động và inline cho lỗi cần khắc phục. Hạn chế global Zustand cho local form state; TanStack Query giữ server state. Tái sử dụng Radix/shadcn có sẵn để xử lý accessibility.

**Nghiệm thu U27:** component không hardcode người dùng/dữ liệu, không có click giả; tests cho button loading, password, dialog, pagination, empty/error.

## 5. U28 — Layout và hệ thống điều hướng

### PublicLayout
Header logo, Khóa học, Đăng nhập, Đăng ký học viên, Trở thành giảng viên. Khi có phiên hợp lệ đổi sang Khóa học, Tổng quan, Hồ sơ; đăng xuất theo chức năng có sẵn. Trang chủ có nav nhấn Indigo theo brief; trang còn lại nền trung tính. Footer tên sản phẩm + catalog. Max 1152, mobile drawer/menu có nhãn, đóng sau khi chuyển route.

### AuthLayout
Header tối giản (logo, Khóa học, Đăng nhập), panel trắng ở giữa max 576, viền nhấn top Indigo, padding 24–32 desktop / 16–24 mobile. Form không bị mascot, header, footer đè; trang cao hơn viewport được cuộn tự nhiên. Không tự chuyển dashboard nếu đang xử lý callback/recovery. Trạng thái chờ xác minh và liên kết lỗi dùng cùng layout.

### StudentLayout
Topbar ngang từ 1024 px: Tổng quan, Khóa học của tôi, Kết quả quiz, Danh mục khóa học, Hồ sơ; avatar/menu theo tài khoản. Dưới 1024 dùng drawer; route active hiển thị rõ. Không tự thêm sidebar cố định cho học viên trái thiết kế. Lesson/quiz có layout tập trung riêng nhưng giữ lối quay lại an toàn.

### InstructorLayout
Sidebar 256 px từ 1024, vùng sáng tím, CTA Khóa học mới; Tổng quan, Khóa học, Bài giảng, Bài kiểm tra, Học viên, Thống kê, Hồ sơ. Bài giảng/Quiz/Học viên là ngữ cảnh của khóa, không tự tạo 3 route hoặc dữ liệu khác nếu chưa có. Stats dùng route dashboard với `?view=stats` nếu thật. Breadcrumb và topbar. Mobile drawer.

### AdminLayout
Sidebar 256 px màu secondary, logo/nhãn Quản trị viên, Tổng quan, Người dùng, Giảng viên (filter của Users), Khóa học chờ duyệt, Danh mục, Thống kê, Hồ sơ. Chỉ hiển thị badge chờ duyệt từ dữ liệu thật, ẩn khi 0 hoặc chưa tải; không có Yêu cầu quyền Admin. Main có `min-width:0`, bảng cuộn trong panel. Mobile drawer, không thêm nút trùng.

### Quy tắc responsive
| Viewport | Quy tắc |
|---|---|
| 320–374 | một cột, title wrap, kiểm tra không tràn; fallback text nhỏ vẫn đọc được |
| 375–767 | một cột, drawer, CTA rộng khi cần; không horizontal scroll toàn trang |
| 768–1023 | hai cột card nếu đủ chỗ, filter wrap; drawer portal |
| 1024–1279 | sidebar Instructor/Admin, menu ngang Student, catalog 3 cột nếu đủ; lesson outline drawer |
| >=1280 | lesson outline cố định/sticky trong layout, nội dung học riêng, max content phù hợp |
| 1440+ | giới hạn chiều rộng văn bản, không kéo form hết màn; bảng Admin rộng hợp lý |

Dùng một React tree responsive thay vì duplicate desktop/mobile. Kiểm tra 320, 375, 390, 768, 1024, 1280, 1440 và zoom 200%. Đóng drawer bằng Escape, focus quay về nút mở; body scroll lock đúng; topbar/sticky không che focus và nội dung cuối. Khi đổi role phải xóa cache private theo cơ chế repo, tránh lộ UI của tài khoản trước.

**Nghiệm thu U28:** layout riêng đúng role, active menu đúng route/query, deep link và back hoạt động, không vòng lặp redirect, không tràn ngang ngoài table có chủ đích.

## 6. U29 — Nâng cấp giao diện công khai (D01–D03)

### 6.1. Trang chủ `/` — D01

- Hero trong max-width 1152: desktop hai cột, trái heading 40px/48, mô tả ngắn, CTA chính “Khám phá khóa học”, CTA phụ “Đăng ký học viên”; phải ảnh học tập. Mobile text trước ảnh, không dùng fixed height 1024/884; giữ ảnh tỷ lệ phù hợp, có fallback và alt. Nếu có phiên, CTA về portal / khóa của tôi, không mời tạo tài khoản.
- Danh mục dưới hero: lưới 4 ô desktop tùy dữ liệu (mẫu Lập trình Web, UI/UX, Phân tích dữ liệu, Cơ sở dữ liệu), icon và mũi tên; chỉ hiện tên/số khóa thật. Link tới filter catalog, không hardcode ID. Skeleton, rỗng, lỗi riêng cho danh mục.
- Ba khóa mới xuất bản: CourseCard ảnh bìa, danh mục, trình độ, title, giảng viên, số bài/thời lượng khi có, “Miễn phí”. Chỉ lấy published theo service thật; thứ tự mới nhất theo dữ liệu. Lưới 1/2/3, không fake khóa demo. CTA đến catalog. Cuối trang có banner CTA và footer.

### 6.2. Catalog `/courses` — D02

- PageHeader heading 32, mô tả. Filter panel: search tên khóa, danh mục, trình độ, sắp xếp (mới nhất, nhiều học viên, A–Z nếu backend hỗ trợ). URL là nguồn cho bộ lọc; khôi phục khi reload/back; reset page khi đổi filter. Không query theo key giả hoặc filter cả danh sách phân trang sai logic backend.
- Dòng tổng kết số kết quả thật; “Xóa bộ lọc”; grid 3/2/1. Pagination theo metadata server/client thực tế; vô hiệu hóa trước/sau ở biên. Card title dài wrap/clamp có cách xem đầy đủ, không che CTA.
- Đang tải skeleton, lỗi có retry, rỗng do filter có clear, rỗng toàn hệ thống có thông báo. Loại các tab mô phỏng state khỏi production. Không lộ khóa nháp/chờ duyệt qua search, count, direct URL.

### 6.3. Chi tiết `/courses/:courseId` — D03

- Breadcrumb về catalog, dải tím nhạt với badge danh mục/trình độ, heading, mô tả, giảng viên và cập nhật. Desktop lưới khoảng 2/3 nội dung + 1/3 card đăng ký; mobile 1 cột, CTA đăng ký đặt gần tiêu đề/ảnh và trước đề cương dài theo thứ tự đọc. Card bên phải sticky nếu không che footer.
- Đề cương accordion chương/bài, số bài và thời lượng theo data; khách chỉ thấy metadata công khai, không lấy nội dung riêng tư/video URL/đáp án quiz. Card ảnh bìa, “Miễn phí”, thông tin thời lượng/số bài/quiz. Không quảng cáo “truy cập trọn đời” nếu nghiệp vụ không cam kết.
- CTA: khách → đăng nhập/đăng ký học viên theo return path an toàn; Student chưa ghi danh → ghi danh; đã ghi danh → tiếp tục học; không có quyền → trạng thái hướng dẫn; khóa lưu trữ theo quyền hiện tại. Mutation disable/loading và success thật; chống đăng ký lặp. 404/403 phân biệt theo chính sách không lộ dữ liệu.

**Nghiệm thu U29:** tất cả CTA dẫn tới route/action thật; query states và pagination hoạt động; guest không thấy nội dung khóa riêng; không còn sample số lượng hoặc ảnh giả.

## 7. U30 — Xác thực: đăng nhập, đăng ký, email (D04–D06)

### 7.1. Đăng nhập `/login` — D04

Form giữa, email + mật khẩu, nút mắt, “Quên mật khẩu?” nếu recovery bật, CTA chính Đăng nhập, link Đăng ký Học viên/Giảng viên. Không có dropdown chọn role đăng nhập. Validation theo schema thật; giữ email khi lỗi, không lộ mật khẩu. Disable khi pending, chống double submit. Sau session hợp lệ, lấy role/status từ nguồn backend bảo vệ, điều hướng đúng portal hoặc trang chờ/khóa. Return path chỉ nội bộ và được phép theo role. Không render dashboard trước khi auth bootstrap/role resolve.

### 7.2. Đăng ký `/register`, `/register/student`, `/register/instructor` — D05

- Trang chọn loại tài khoản: hai card Học viên và Giảng viên, icon, mô tả ngắn; mobile xếp dọc. Theo brief Stitch mới nhất **không có lựa chọn tự đăng ký Admin**. Nếu repo còn route admin registration cũ, audit và ngăn self-grant; chỉ retire UI công khai theo chính sách hiện hành, không xóa record/migration, không bỏ quy trình cấp quyền hợp lệ. Đây là quyết định V5 theo nguồn thiết kế mới, ghi lại nếu V3 khác.
- Student: họ tên, Gmail/email theo validation repo, mật khẩu và xác nhận, nút mắt độc lập; Instructor: cùng nhóm cơ bản + chuyên môn, kinh nghiệm tùy chọn theo schema. Không tự thêm bắt buộc/field ngoài backend; không mất dữ liệu khi validation lỗi. “Đổi loại tài khoản” xác nhận nếu form dirty.
- Form gửi qua Supabase auth/service hiện có; trạng thái chờ email nếu chưa xác minh. Không tự tạo session, role, hoặc báo đăng ký thành công đầy đủ khi service chưa xác nhận. Instructor chờ phê duyệt theo policy backend (mẫu có state này), không tự duyệt khi email confirmed.

### 7.3. Email confirmation `/auth/check-email`, `/auth/confirm` — D06

Thiết kế bốn trạng thái độc lập: chờ email (email che bớt, gửi lại, quay lại đăng nhập), đang xác minh (spinner + thông báo), xác minh hợp lệ (thông báo ngắn, tự điều hướng nếu có session đủ quyền), liên kết lỗi/hết hạn (gửi lại link, quay lại), và trạng thái chờ duyệt Instructor/khóa tài khoản nếu backend trả về. Các nút mô phỏng state của mẫu không xuất hiện ở app.

Kế thừa V4 U19: kiểm tra cấu hình và SDK thực tế. Chọn một flow callback thống nhất (PKCE exchange code hoặc token_hash verifyOtp tùy cấu hình; không chạy cả hai). Không verify hai lần do StrictMode/rerender. Loại token khỏi URL sau xử lý; không log, lưu tùy tiện, đưa analytics hoặc tài nguyên ngoài vào callback. Chỉ show success khi xác minh thật. Nếu session hợp lệ và role cho phép, `navigate(...,{replace:true})` đến dashboard; nếu xác nhận nhưng không có session hợp lệ, hướng dẫn đăng nhập, không giả auto-login.

Tab đăng ký ban đầu cùng origin/browser profile: dựa vào Supabase session/auth event, kiểm tra lại identity và role đúng tài khoản chờ; `BroadcastChannel`/storage event chỉ là tín hiệu, không truyền token/mật khẩu. Subscribe một lần và cleanup, không await query dài trong auth callback; xử lý ngoài callback. Khi tab focus trở lại kiểm tra session phù hợp. Nếu khác device/browser hoặc account mismatch, không chuyển session từ xa, hướng dẫn tiếp tục ở nơi mở link. Gửi lại có cooldown/rate limit thật, không fake timer thành công; xử lý spam, link expired, used, invalid, offline, SMTP lỗi.

**Nghiệm thu U30:** xác nhận Gmail thật nếu môi trường được phép; đúng dashboard hoặc pending/blocked; tab gốc đồng bộ an toàn; login/registration không layout shift khi báo lỗi; không role picker admin/public, không bypass RLS.

## 8. U31 — Quên/đổi/đặt lại mật khẩu (D07, D18)

Mẫu D07 trình bày 3 form ở một trang demo. Production tách theo route/state: `/forgot-password`, `/auth/recovery`, `/reset-password`, nút Đổi mật khẩu từ profile. Không cho người dùng bật state reset bằng tab demo.

- Quên mật khẩu: email + nút “Gửi liên kết khôi phục”, phản hồi chung không tiết lộ tài khoản có tồn tại, màn chờ email và gửi lại. Recovery feature flag phải được tôn trọng. Đổi mật khẩu khi đã đăng nhập: theo V4 gửi link đến email tài khoản đã xác thực, không cho nhập email khác; không gọi update password trước khi email xác minh. Nếu provider bắt buộc current password/nonce/MFA, thực hiện đúng chính sách, không tắt bảo mật. Không khôi phục luồng đổi trực tiếp chỉ vì mẫu D07 có form mật khẩu hiện tại.
- Callback recovery phân biệt với signup và login; dùng flow SDK hiện hành, không gọi hai lần; chỉ tới reset sau recovery hợp lệ. Guard recovery ưu tiên hơn auto redirect dashboard. Tab ban đầu tự điều hướng khi chứng minh đúng identity và mục đích recovery; nếu không xác minh được thì hướng dẫn tiếp tục ở tab xác nhận. Không dùng `?type=recovery`, localStorage boolean hoặc session thường làm bằng chứng xác minh email.
- Reset form có heading, hướng dẫn, 2 trường mật khẩu mới/xác nhận, `PasswordField` độc lập, `autocomplete=new-password`, mặc định ẩn. Nút mắt `type=button`, accessible label “Hiện/Ẩn mật khẩu”, không submit. Mật khẩu phù hợp chính sách thật, hai giá trị khớp; không áp đặt rule demo nếu provider khác. Không xóa dữ liệu khi server lỗi, disable submit khi pending, không lưu password vào global store hoặc URL.
- Link lỗi/hết hạn/đã dùng, refresh/back, direct reset khi chưa có recovery, account khác: hiển thị lỗi/hướng dẫn gửi lại theo policy. Sau API success, thông báo đúng, dọn recovery state ở các tab, đăng xuất phiên recovery và về login theo V4. Kiểm tra mật khẩu cũ bị từ chối và mới hoạt động bằng tài khoản test được phép. Không tuyên bố đã thu hồi mọi session nếu chưa xác minh policy.
- Kiểm tra Supabase Site URL, Redirect URLs, Email Templates riêng, SMTP, rate limit, Vercel SPA rewrite theo V4. Không đưa secret SMTP/service role vào VITE_*, không tự thay cấu hình production. Ghi thao tác ngoài repo vào checklist.

**Nghiệm thu U31:** cả hai eye toggle hoạt động độc lập, route reset không mở trái phép, password recovery không bị redirect về dashboard, link thật xử lý đúng, lỗi email và pending rõ. Nếu chưa test Gmail thật, ghi NOT RUN.

## 9. U32 — Không gian học viên (D08, D11 và màn mở rộng)

### 9.1. Tổng quan `/student/dashboard` — D08

- Banner tím nhạt “Chào [tên hiển thị], tiếp tục lộ trình học hôm nay”, mô tả, CTA Tìm khóa học/Khóa học của tôi. Fallback tên trung tính, không lấy tên demo Minh Anh.
- Ba KPI như mẫu: khóa đang học, bài học hoàn thành, quiz đã đạt (tử/mẫu nếu có). Tính/đọc theo contract backend; không suy ra tiến độ học từ số click. Mỗi KPI loading/error/empty rõ. Không thay unknown bằng 0.
- Khóa học gần đây gồm CourseCard/ProgressCard với title, số bài hoàn thành/tổng hợp lệ, thời gian gần đây nếu data có, thanh tiến độ và Tiếp tục học. Chọn bài tiếp tục theo nghiệp vụ thật; nếu chưa có bài thì thông báo. Mục quiz gần đây điểm, ngày, badge Đạt/Chưa đạt, link lịch sử. Không có ghi danh → CTA catalog.

### 9.2. Khóa học của tôi `/student/my-courses` — mở rộng từ D08

Danh sách khóa đã ghi danh, heading, thông tin trạng thái/archived nếu backend cung cấp, progress, CTA tiếp tục. Pagination và filter chỉ khi hỗ trợ. Không hiển thị khóa của account khác. Không cho enrollment giả khi offline. Reuse card, progress, skeleton. Mobile 1 cột; tablet 2 cột; desktop 2–3 tùy width.

### 9.3. Kết quả `/student/results` — D11

Bảng tên quiz, khóa học nếu có, điểm, trạng thái, ngày, Xem chi tiết; pager trước/sau. Mobile dùng bảng cuộn cục bộ hoặc card row có đủ trường và nhãn. Điểm từ server đã chấm, không recompute đáp án ở browser. Chi tiết kết quả dùng route/feature hiện hành, bổ sung trình bày theo D11 nếu chưa có HTML riêng; không tạo endpoint mới. Chỉ hiện đáp án sau nộp nếu quyền và API cho phép. Empty state dẫn tới khóa đã ghi danh/catalog.

**Nghiệm thu U32:** dashboard/stat/history thực, mỗi role thấy đúng dữ liệu, zero state và unknown khác nhau, progress đồng bộ sau lesson completion và reload.

## 10. U33 — Không gian bài học (D09)

Route brief `/learn/:courseId/:lessonId`; giữ path thật.

- Màn tập trung học: topbar/lối quay lại Khóa học của tôi, avatar, nút Đề cương khi ở breakpoint nhỏ. Từ 1280 có sidebar outline bên trái (đề xuất 280–320 px theo không gian), bên phải nội dung co giãn. Dưới 1280 dùng drawer outline, không dùng two-column chật. Accordion chương hiển thị số bài đã hoàn thành/tổng, bài hiện tại có highlight/aria-current, bài hoàn thành icon + text. Chỉ link bài/quiz được phép truy cập. Giữ thứ tự từ backend.
- Header nội dung có breadcrumb chương/bài, tiêu đề, thời lượng, progress phần trăm và số bài. Video aspect 16:9, controls thực, không có player giả; phụ đề WebVTT nếu có, keyboard. Signed URL theo quyền và thời hạn; khi lỗi/hết hạn, gọi service cấp lại theo logic hợp lệ. Không log URL/token hoặc lưu lâu dài vào store, localStorage. Không tải video riêng tư nếu chưa có quyền.
- Nội dung văn bản dùng typography đọc tốt; render qua sanitizer/render pipeline hiện có, không chèn HTML chưa tin cậy. Khu tài nguyên chỉ hiện khi API có. Nút Bài trước/Bài tiếp theo theo danh sách hợp lệ, disabled ở biên; Đánh dấu hoàn thành theo mutation thật. Hiển thị pending, error retry, cập nhật progress sau khi backend xác nhận; không đánh dấu lặp hoặc optimistic sai. Sau reload phải đúng theo server. Không tính quiz như bài học trừ khi nghiệp vụ quy định.
- Mobile sticky action chỉ khi không che video/nội dung hoặc safe area; label đủ rõ, các nút có thể wrap. Khi outline chọn bài, đóng drawer và focus heading. Nếu bài bị xóa/khóa lưu trữ, xử lý theo backend; không tự mở quyền.

**Nghiệm thu U33:** người học xem bài được phép, video state đúng, keyboard/captions nếu dữ liệu có, điều hướng bài và completion thật, thử tài khoản chưa ghi danh phải bị chặn từ service/backend.

## 11. U34 — Làm bài kiểm tra (D10)

Route brief `/quiz/:quizId`.

- Layout tập trung, nút Quay lại bài học, header tên quiz/khóa/chương/ngưỡng đạt thực; tiến độ số câu đã trả lời/tổng, thanh progress; lưới nút số câu có state hiện tại, đã trả lời, chưa trả lời, không chỉ phân biệt màu. Mobile wrap hoặc cuộn trong thanh số câu, không cuộn ngang body.
- Mỗi lần một câu, dùng fieldset/legend + radio thật với label lớn, focus rõ; giữ lựa chọn khi chuyển câu trước/sau hoặc nhảy câu. Sử dụng id câu hỏi/option thật, không dùng index làm định danh nếu có reorder. Chỉ bật Nộp bài khi đủ câu theo quy định brief và nghiệp vụ hiện hành. Không thêm countdown hoặc shuffle nếu backend không hỗ trợ.
- Xác nhận nộp bằng dialog, khóa thao tác khi pending, bảo toàn lựa chọn khi request lỗi. Dùng cơ chế idempotency/retry của service nếu có; nếu request timeout, kiểm tra attempt đã tồn tại trước khi gửi lại để không tạo trùng. Không xóa bài làm khi lỗi. Khi rời màn hình có dữ liệu chưa nộp, dùng cảnh báo phù hợp khả năng router; không hứa khôi phục draft lâu dài nếu chưa có chức năng.
- Server chấm và trả điểm/trạng thái; client không tải answer key trước khi nộp. Success điều hướng tới kết quả thật; không tự tính điểm dựa trên option demo. Trường hợp quiz rỗng, unavailable, không quyền, offline, attempt limit theo backend đều có thông báo.

**Nghiệm thu U34:** nhảy câu không mất lựa chọn, submit hợp lệ duy nhất, không tiết lộ answer key qua DOM/network payload trước nộp, điểm/history đồng bộ theo server; lỗi nộp không tạo thành công giả.

## 12. U35 — Không gian giảng viên (D12, D13 và màn mở rộng)

### 12.1. Tổng quan `/instructor/dashboard` — D12

PageHeader “Bảng điều khiển Giảng viên”, CTA Khóa học mới/Tất cả khóa học. StatCard theo số khóa, học viên, lượt làm quiz có dữ liệu thật; bảng khóa gần đây gồm title, trạng thái, số học viên, action hợp lệ theo trạng thái. Nếu bị từ chối hiển thị “Sửa theo góp ý” khi có quyền; trạng thái đang chờ không cho chỉnh sửa. Stats dùng `?view=stats` nếu có, không tạo biểu đồ số giả. Empty dẫn tạo khóa.

### 12.2. Danh sách `/instructor/courses`, tạo `/instructor/courses/create`

Danh sách sở hữu: filter tìm tên/trạng thái, sort/pager theo service, badge bản nháp/chờ duyệt/đã xuất bản/bị từ chối/đã lưu trữ (map enum thật). CTA tạo khóa. Các mục sidebar Bài giảng/Bài kiểm tra/Học viên dẫn đến ngữ cảnh chọn khóa/tab tương ứng; nếu route riêng đã có, giữ route thật. Form create: title, mô tả, danh mục, trình độ, URL ảnh bìa hoặc upload nếu đã hỗ trợ; preview ảnh an toàn, validation thật. Sau tạo thành công mới tới editor theo ID backend. Không tạo khóa trống giả.

### 12.3. Editor `/instructor/courses/:id/edit` — D13

- Header title, badge status, breadcrumb Khóa học, nút Xem học viên, Gửi duyệt khi đúng quyền và đủ điều kiện. Lý do từ chối lấy từ server, không hiển thị alert mẫu. Ba tab: Thông tin chung, Nội dung, Quiz. Tab theo query param thực, back/refresh giữ trạng thái; dùng controlled tab, không render mọi panel demo cùng lúc. Mobile tabs scroll trong wrapper, CTA wrap.
- Thông tin chung: form title, description, category, level, cover, validation. Chỉ update field được API cho phép; khóa pending/published theo brief là read-only, audit policy thật; disabled action có giải thích. Không bypass qua URL trực tiếp. Form dirty cảnh báo khi rời. Lưu thành công mới invalidate phù hợp.
- Nội dung: accordion chương, thứ tự và số bài, thêm/sửa/xóa chương; trong chương danh sách bài, loại/nội dung, duration, thứ tự, video, phụ đề theo schema. Nút Thêm bài học, sửa/xóa; dùng dialog/panel tùy form. Confirm xóa kèm ảnh hưởng đã biết; nếu backend không cho xóa do tham chiếu, giữ dữ liệu và thông báo. Reorder dùng control có bàn phím nếu nghiệp vụ hiện có hỗ trợ, không tự thêm drag-and-drop/endpoint.
- Quiz: title, ngưỡng đạt, danh sách câu hỏi, options và đáp án trong phạm vi giảng viên sở hữu. Validate ít nhất/giới hạn theo quy tắc hiện hành, đúng số đáp án. Không lộ answer key qua feature học viên. Thêm/sửa/xóa có confirmation cần thiết. Lỗi lưu giữ form.
- Gửi duyệt: checklist dựa trên dữ liệu thật/validation backend; dialog xác nhận, chặn request lặp. Sau server success, cập nhật status và read-only. Nếu server state đã đổi, thông báo xung đột và tải lại, không ghi đè cưỡng bức.

### 12.4. Học viên của khóa `/instructor/courses/:id/students`

Header tên khóa và back editor/danh sách, bảng ghi danh tên, ngày, tiến độ và bảng kết quả quiz. Hai query state độc lập, search/pager nếu có. Chỉ dữ liệu thuộc khóa sở hữu; không gửi PII ngoài phạm vi. Không cho thao tác thay đổi điểm nếu chưa được hỗ trợ.

**Nghiệm thu U35:** create/edit/submit đúng trạng thái, tab URL và form dirty ổn định, quyền sở hữu enforce phía backend; không biến form demo thành hành động thật thiếu service. Kiểm tra lỗi lưu, refetch, conflict, xóa có tham chiếu.

## 13. U36 — Không gian quản trị viên (D14–D17)

### 13.1. Tổng quan `/admin/dashboard` — D14

- Tiêu đề “Bảng điều khiển hệ thống”, mô tả ngắn, CTA Quản lý người dùng và Mở hàng đợi duyệt. Không hiển thị số 4 từ HTML; badge/count lấy từ query thật. Năm KPI theo mẫu: người dùng, khóa đã xuất bản, khóa chờ duyệt, lượt ghi danh, lượt nộp quiz. Nếu API chưa có một chỉ số, hiển thị không có dữ liệu/loại khỏi layout sau khi ghi rõ, không tạo fake aggregate.
- Biểu đồ phân bổ khóa theo trạng thái với màu phân biệt và chú giải chữ; dùng chart lib sẵn có hoặc CSS/SVG nhẹ, kèm bảng/summary có giá trị và tỷ lệ đọc được. Không dùng chart 3D. Nếu tổng = 0 hiển thị empty, không chia cho 0; các nhóm trạng thái lấy từ enum thật. Stats `?view=stats` dùng cùng nguồn query nếu có.
- Giao diện admin ưu tiên quản lý dữ liệu: desktop grid 5 KPI khi đủ rộng, 2–3 khi trung bình, 1–2 mobile; bảng/biểu đồ không tràn. Chỉ admin có quyền xem aggregate; không lấy dữ liệu user không cần thiết.

### 13.2. Người dùng `/admin/users` — D15

- PageHeader “Danh sách người dùng”; search tên/email nếu endpoint hỗ trợ, filter vai trò, trạng thái nếu có, pager; sidebar Giảng viên mở `?role=instructor`, giữ trạng thái filter URL khi đổi menu. Bảng gồm avatar/chữ viết tắt, tên, email, vai trò, trạng thái, action. Email không công khai ngoài portal admin.
- Khóa/mở khóa theo quyền và trạng thái thật, xác nhận bằng dialog mô tả tài khoản và hậu quả, loading từng action. Không cho tự khóa, thay role hay xóa tài khoản đặc quyền nếu policy không cho phép; không cho admin cấp quyền dựa trên email hoặc client metadata. Nếu duyệt giảng viên là nghiệp vụ hiện có, giữ action đúng quyền tại khu Users/Instructor, không nhầm với yêu cầu quyền Admin.
- Lỗi server/permission/concurrency không biến thành toast success; giữ bảng và cho tải lại. Mobile bảng cuộn cục bộ hoặc card có đủ thông tin/action; không làm mất cột trạng thái.

### 13.3. Hàng đợi khóa `/admin/courses` — mở rộng từ D16

- Mặc định ưu tiên chờ duyệt, tab hoặc select theo trạng thái thật, search/pagination theo service, badge và số lượng thật. Hiển thị tiêu đề khóa, giảng viên, danh mục, ngày gửi/cập nhật nếu có, trạng thái và Xem xét. Click vào chi tiết bằng ID thật. Empty “Không có khóa học chờ duyệt” khác với lỗi tải.
- Không tạo route/API mới nếu màn hiện tại có cấu trúc khác; ánh xạ theo router. Refresh hàng đợi sau quyết định thành công bằng query invalidation hiện có.

### 13.4. Xem xét `/admin/courses/:id` — D16

- Header breadcrumb về hàng đợi, tên khóa, trạng thái, thông tin giảng viên, vòng duyệt nếu có. Preview mô tả/ảnh bìa/chương/bài/quiz; accordion và dữ liệu preview có quyền; không expose sang Public.
- Dùng bố cục preview và panel “Kiểm tra nhanh trước xuất bản” như mẫu. Các tiêu chí chỉ đánh dấu khi dữ liệu thật xác nhận (không tô xanh hết theo HTML); lỗi thiếu nội dung rõ ràng. Khóa đang chờ duyệt có Duyệt và xuất bản / Từ chối khóa học theo quyền và backend. Duyệt dùng confirm; từ chối dialog có lý do bắt buộc, validate theo schema. Khóa đã xuất bản có Lưu trữ khóa học nếu nghiệp vụ hỗ trợ. Không cho admin sửa nội dung giảng viên khi chưa có quyền riêng.
- Pending disable các action xung đột; khi trạng thái thay đổi từ tab khác hoặc server, hiển thị conflict và refetch. Chỉ báo thành công sau API success; query keys dashboard, catalog, instructor và queue cập nhật theo cơ chế hiện có. Kiểm tra trạng thái published được công khai đúng, rejected không công khai.

### 13.5. Danh mục `/admin/categories` — D17 điều chỉnh theo V4

- Giữ phần “Quản lý Danh mục”: form tên danh mục mới và CTA Thêm danh mục, danh sách/bảng tên, thông tin khác nếu backend có, nút Sửa/Xóa. Form validation tên trống/trùng theo backend; dialog edit, confirm delete; nếu còn khóa tham chiếu, báo lỗi và không xóa cưỡng bức. Pending trạng thái riêng; bảng load/empty/error.
- **Loại bỏ hoàn toàn tab “Yêu cầu quyền Admin”, badge đếm, nút Phê duyệt/Từ chối yêu cầu Admin** từ mẫu D17. Đổi label sidebar “Danh mục & Yêu cầu” thành “Danh mục”. Xóa shortcut/breadcrumb/menu mobile/query riêng phục vụ UI bị bỏ. Không ảnh hưởng các nút duyệt khóa học và duyệt giảng viên hợp lệ.
- Với `/admin/registration-requests`: xác định route thực trước khi xử lý. Nếu ngừng hiển thị trang, chuyển an toàn về Danh mục hoặc 404 theo convention. Không xóa dữ liệu bảng request, migration, RPC hay RLS, không cho tự cấp role; nếu quy trình provision admin đang phụ thuộc màn bị bỏ, ghi blocker và dùng kênh được bảo vệ do người có thẩm quyền quản lý. Không tự thiết kế đường dẫn duyệt bí mật hoặc backdoor.

**Nghiệm thu U36:** đủ sidebar desktop/mobile, không còn Yêu cầu quản trị trong UI, khóa/mở khóa và kiểm duyệt đúng policy; thao tác xung đột được xử lý, dữ liệu demo không tồn tại; không thay đổi quyền admin qua front-end.

## 14. U37 — Hồ sơ cá nhân và trang trạng thái (D18–D19)

### 14.1. Hồ sơ `/:role/profile` — D18

- Dùng layout đúng role thay vì dùng topbar học viên cho mọi tài khoản. PageHeader “Hồ sơ cá nhân”; card avatar và thông tin chính, panel “Thông tin hiển thị”, panel “Bảo mật tài khoản”. Desktop bố cục avatar/info hợp lý; mobile xếp dọc, nút lưu không đè nội dung.
- Học viên: ảnh đại diện, tên hiển thị và các trường cá nhân/học tập có trong schema. Giảng viên: ảnh, tên, chuyên môn, giới thiệu/kinh nghiệm và các trường cho phép. Admin: ảnh đại diện và email, tối giản theo yêu cầu V3/V4; không lấy form học viên áp thẳng lên admin. Email đăng nhập chỉ đọc; role không được chỉnh từ profile. Nếu schema không có field trong mockup, không thêm cột database chỉ để hiển thị.
- Avatar: chọn file, preview, cắt ảnh nếu feature thật có, xác nhận xóa. Validate MIME/size theo config, dùng Storage/service hiện có, progress/loading; nếu upload thành công nhưng update profile thất bại, báo đúng và xử lý cleanup theo service/policy, không báo thành công giả. Revoke object URL khi không cần, không upload ảnh khi chưa có hành động người dùng. Avatar fallback chữ viết tắt hoặc icon.
- Form dùng RHF/Zod theo repo; trạng thái dirty, validation, submit, server error, success; refresh dữ liệu sau khi lưu. Đổi mật khẩu mở luồng email V4 ở U31; khi chưa bật recovery, thông báo/hướng dẫn theo tính năng thật. Không hiển thị mật khẩu, token hay thông tin ngoài phạm vi.

### 14.2. Trạng thái hệ thống — D19

- 404: “Không tìm thấy trang hoặc khóa học”, link về trang chủ/catalog hoặc portal phù hợp. 403: “Bạn không có quyền truy cập mục này”, link về dashboard hợp lệ hoặc đăng nhập; không lộ lý do nhạy cảm hay metadata tài nguyên private. 403 không thay thế kiểm tra quyền server.
- Offline: banner/empty page phù hợp; nói rõ đăng nhập, học nội dung riêng, ghi tiến độ và nộp quiz cần kết nối; có Thử kết nối lại/Thử lại query. Không giả lập lưu offline hay hàng đợi sync nếu chưa có nghiệp vụ. Khi online lại refetch có kiểm soát.
- Lỗi cấu hình: thông báo backend chưa được cấu hình, không hiển thị secret, URL nhạy cảm hoặc stack trace cho người dùng. Có hướng dẫn chung liên hệ quản trị; không fallback sang demo data trong production. ErrorBoundary theo repo xử lý lỗi render, nút retry/home, log lỗi đã sanitize nếu có.
- Tài khoản bị khóa/chờ duyệt: cùng hệ thống status card, thông điệp và hành động tiếp theo thật. Không render nhiều trạng thái D19 cạnh nhau như sticker sheet; không thêm nút giả đổi trạng thái.

**Nghiệm thu U37:** profile đúng role và dữ liệu, avatar upload/error đúng, không đổi role; reset dùng link; từng route/status có thông báo và CTA phù hợp, không lộ cấu hình hay dữ liệu nhạy cảm.

## 15. U38 — Hoàn thiện trải nghiệm và hiệu năng

### 15.1. Trạng thái dữ liệu & văn bản

- Mỗi query phải có loading, success/data, empty, error/retry. Nếu background refetch, giữ dữ liệu cũ hợp lệ và hiển thị trạng thái làm mới nhẹ; không xóa toàn trang nhấp nháy. Không giữ dữ liệu private của user cũ sau logout/role change.
- Mỗi mutation: idle/dirty, validation, pending, success, failure, retry nếu an toàn. Disable submit/action phù hợp; tránh double click, không báo thành công khi request chưa xác nhận. Hiển thị lỗi từng trường cho lỗi schema và thông báo thân thiện cho lỗi chung. Không đưa raw SQL/token/stack trace vào toast.
- Dùng nhãn tiếng Việt thống nhất: “Ghi danh miễn phí”, “Tiếp tục học”, “Đánh dấu hoàn thành”, “Nộp bài”, “Gửi duyệt”, “Duyệt và xuất bản”, “Từ chối”, “Thử lại”. Không có placeholder tiếng Anh nếu không cần; giữ thuật ngữ quiz thống nhất theo app. Thời lượng và ngày theo dữ liệu; null hiển thị “Chưa có thông tin”, không hardcode 0.

### 15.2. Hiệu năng và tài nguyên

- Không import toàn bộ icon/font/image hoặc duplicate code mỗi viewport. Route-level lazy loading theo cấu trúc hiện có; fallback skeleton tránh layout shift. Chỉ memo/useMemo/useCallback khi có lý do; không lạm dụng. Giữ query cache và staleTime theo nghiệp vụ, tránh duplicate request khi mount StrictMode hoặc đổi tab.
- Ảnh cover có width/height hoặc aspect-ratio để tránh CLS; lazy load ảnh dưới fold, hero ưu tiên tải hợp lý; định dạng WebP/AVIF hoặc ảnh đã tối ưu, không convert làm mất chất lượng quá mức. Không nhúng ảnh base64 cỡ MB vào bundle, không tạo hai bản cùng ảnh theo desktop/mobile. Kiểm tra license trước khi dùng asset Stitch từ xa. Font tải chọn lọc.
- Bỏ mọi `cdn.tailwindcss.com`, `unpkg.com/lucide@latest`, state switcher và script của prototype ở production. Không tạo global CSS override làm hỏng shadcn/route cũ. Xóa import/asset chết do chính V5 tạo, không xóa asset đang dùng từ trước.
- Đo trước/sau bằng Lighthouse local hoặc preview thật, ghi URL, thiết bị, điều kiện và ngày đo. Mục tiêu tham khảo Core Web Vitals: LCP <=2,5s, CLS <=0,1, INP <=200ms (INP cần tương tác/dữ liệu phù hợp, không suy ra từ một lần Lighthouse navigation). Đây là mục tiêu, không phải kết quả đã đạt. Nếu không đạt, ghi nguyên nhân và cải thiện có đo lường, không fake score.

### 15.3. Accessibility và responsive thực tế

- Một H1 chính mỗi màn, heading cấp phù hợp, landmark header/nav/main/footer, skip link nếu phù hợp. Label cho tất cả input, keyboard enter/space, focus visible, `aria-current`, focus trap/restore dialog. Radio group, progress, table semantics, status live region đúng.
- Dark mode: kiểm tra tất cả token trạng thái, table borders, dropdown/dialog/tooltip, input autofill, focus. Không thêm toggle nếu app không cần; tôn trọng theme hệ thống như brief. Test reduced motion và zoom 200%.
- Test trang bằng viewport 320/375/390/768/1024/1280/1440; nội dung dài tiếng Việt, tên/email dài, nhiều card, rỗng, lỗi, loading, ảnh không tải. Không bắt buộc truncate nếu làm mất nội dung quan trọng. Chỉ cho cuộn ngang nội bộ bảng/nhóm tab/nút câu hỏi khi cần. Kiểm tra mobile keyboard không che form.

**Nghiệm thu U38:** không có lỗi JS/ảnh/script do V5 gây ra; tương tác thật và phản hồi rõ; có báo cáo đo và kiểm tra accessibility/responsive, ghi rõ ca chưa chạy.

## 16. U39 — Kiểm thử hồi quy và nghiệm thu

Chạy theo scripts thật trong `package.json` bằng package manager của lockfile. Ví dụ `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` chỉ khi có; nếu repo dùng pnpm/yarn, dùng đúng lệnh. Không tự tuyên bố PASS khi script không tồn tại. Không truy cập API production với mutation thật hoặc tạo nhiều tài khoản ngoài phạm vi cho phép. Dùng test account/staging/dev được cấp quyền, không đưa password/token vào báo cáo.

### 16.1. Ma trận kiểm thử tối thiểu

| ID | Ca kiểm thử | Kết quả mong đợi |
|---|---|---|
| T01 | Public header desktop/mobile, guest/auth | Menu đúng phiên, link đúng, drawer đóng |
| T02 | Home với data/empty/error/loading | Không số giả, CTA thật, retry từng section |
| T03 | Catalog tìm kiếm/filter/sort/page/back | URL đồng bộ, đúng published và page |
| T04 | Chi tiết khóa private/unpublished/not-found | Không lộ bài riêng, trạng thái đúng |
| T05 | Student ghi danh/tiếp tục học | Backend đúng quyền, không ghi danh trùng |
| T06 | Login sai/đúng và role | Không tự chọn role, redirect đúng |
| T07 | Register student/instructor + email thực | Email đến, xác nhận đúng phiên; instructor pending nếu policy |
| T08 | Confirm link hết hạn/đã dùng/sai type | Không success giả, có resend/hướng dẫn |
| T09 | Confirm mở tab khác cùng origin | Tab chờ nhận phiên đúng tài khoản, không loop |
| T10 | Confirm khác browser/device/account | Không truyền session trái phép; hướng dẫn rõ |
| T11 | Forgot password unknown email | Phản hồi chung, không enumeration |
| T12 | Đổi mật khẩu từ profile | Email đúng tài khoản, chờ xác nhận, không đổi sớm |
| T13 | Recovery callback hợp lệ và tab gốc | Tới reset đúng mục đích, không đá về dashboard |
| T14 | Direct reset / fake broadcast / normal session | Không bypass xác nhận |
| T15 | Hai nút mắt reset + mật khẩu lệch | Độc lập, validation và không submit nhầm |
| T16 | Reset thành công và link dùng lại | Mật khẩu mới hoạt động, cũ bị từ chối; state dọn đúng |
| T17 | Dashboard học viên + chưa ghi danh | KPI đúng, empty CTA thật |
| T18 | Bài học private/video lỗi/hết hạn | Đúng quyền, retry hợp lệ, không lộ signed URL |
| T19 | Completion/reload/nhấn hai lần | Tiến độ server chính xác, không trùng |
| T20 | Quiz điều hướng câu và validation | Không mất lựa chọn, không submit thiếu |
| T21 | Quiz submit timeout/retry | Không attempt trùng, kết quả server |
| T22 | Quiz before submit payload/DOM | Không answer key |
| T23 | Lịch sử và chi tiết kết quả | Chỉ dữ liệu account đúng |
| T24 | Instructor create/edit/tab URL | Form hợp lệ, editor đúng ID và state |
| T25 | Thêm/sửa/xóa chương/bài/quiz | Đúng API, confirm, lỗi giữ dữ liệu |
| T26 | Gửi duyệt và course read-only | Status đúng, không sửa trái quyền |
| T27 | Instructor truy cập khóa người khác | 403 hoặc response đúng policy, không lộ dữ liệu |
| T28 | Bảng học viên của khóa | Dữ liệu đúng ownership, hai state độc lập |
| T29 | Admin KPI/chart/queue | Số liệu thật, empty và total=0 an toàn |
| T30 | Admin khóa/mở khóa và role filter | Xác nhận, quyền đúng, refresh dữ liệu |
| T31 | Admin duyệt/từ chối/lưu trữ khóa | Lý do bắt buộc, status và catalog đúng |
| T32 | Admin conflict khi trạng thái thay đổi | Hiện conflict, tải lại, không override |
| T33 | CRUD danh mục/trùng/tham chiếu | Validation và lỗi rõ, không xóa cưỡng bức |
| T34 | Admin menu desktop/mobile và route request cũ | Không Yêu cầu quản trị, không tự cấp quyền |
| T35 | Guest truy cập portal/Admin API trái quyền | Auth guard và RLS/backend đều chặn |
| T36 | Hồ sơ ba role/ảnh tải lỗi/xóa ảnh | Field đúng schema, thông báo đúng |
| T37 | 403/404/offline/missing config | Mỗi trạng thái thật, không mock fallback |
| T38 | Logout/login tài khoản khác | Không cache/role cũ hiển thị |
| T39 | Tất cả 19 nhóm UI tại 375/768/1440 | Không tràn, CTA dùng được, đúng mẫu |
| T40 | Viewport biên 320/390/1024/1280 + zoom 200% | Không che nội dung/focus |
| T41 | Dark, reduced motion, keyboard | Contrast, focus, motion đúng |
| T42 | Lint/typecheck/test/build | Không lỗi V5 mới, ghi baseline |
| T43 | Lighthouse và ảnh lớn | Ghi đo thật, không fake score |
| T44 | Direct URL trên Vercel preview | Callback/portal không 404 do rewrite nếu được phép test |

Thêm unit/component tests cho token/component dùng chung, PasswordField, filter URL, RoleLayout, state mapping; integration tests cho mutation/error/query invalidation; E2E với Playwright/Cypress nếu repo đã dùng hoặc có môi trường được phép. Không thêm test tool nặng chỉ để chạy một lần mà không giải thích. Khi không có môi trường thật, phân biệt mocked test, local test và hosted E2E. Kiểm tra đặc biệt U30/U31 theo V4; không coi screenshot login là chứng minh xác thực thành công.

### 16.2. Nghiệm thu hình thức so với Stitch

Đối với từng D01–D19, mở HTML reference ở môi trường cô lập (không chạy script tải về trong app đang có secret), mở app thật cùng viewport, đối chiếu hierarchy, bố cục, spacing, màu, typography, badge, trạng thái, CTA, menu và mobile. Nếu không render được asset/font ngoài mạng, ghi chú, không khẳng định pixel-perfect. Với các trang mở rộng, so với design system và màn gần nhất. Chụp ảnh trước/sau nếu môi trường cho phép, che PII và token; lưu `docs/ui-v5/` hoặc thư mục convention repo, không đưa ảnh dữ liệu thật lên public.

## 17. U40 — Tài liệu bàn giao và tiêu chí hoàn thành

Tạo hoặc cập nhật tài liệu theo convention repo:

- `docs/UI_V5_ROUTE_MATRIX.md`: route thật → role/layout → page/feature → query/mutation → quyền → Dxx → trạng thái triển khai.
- `docs/UI_V5_DESIGN_SYSTEM.md`: token thật, component, breakpoint, cách thêm trang; ghi nguồn Stitch và những thay đổi có lý do.
- `docs/UI_V5_TEST_REPORT.md`: bảng T01–T44 (PASS/FAIL/NOT RUN), điều kiện local/mock/hosted, ngày, script/ảnh minh chứng, lỗi còn lại. Không đánh PASS dựa vào mô tả.
- `docs/UI_V5_CHANGELOG.md`: file chỉnh sửa, thành phần tái sử dụng, route không đổi/đổi có lý do, xung đột V4 đã giải quyết, danh sách config cần người dùng thao tác (nếu có), hướng rollback an toàn.

**Định nghĩa Done:**
1. Tất cả 19 nhóm màn hình có UI tương ứng và responsive; màn mở rộng theo chức năng hiện có hoàn tất, hoặc ghi cụ thể blocker với phạm vi chưa làm.
2. Design tokens/component/layout dùng chung, không import nguyên HTML demo hay dùng dữ liệu giả, không còn state switcher, link rỗng hoặc CTA không hoạt động.
3. Luồng Auth V4 giữ nguyên bảo mật; không tự cấp admin, không còn mục Yêu cầu quản trị; password eye toggle và recovery route đúng.
4. Dữ liệu và quyền từ backend thật, RLS/API không bị nới, không lộ answer key/token. Không sửa dữ liệu thật ngoài phạm vi được phép.
5. Test/build được chạy trong khả năng môi trường, lỗi mới được sửa hoặc báo rõ; không claim deploy/commit/email production khi chưa thực hiện.
6. Bàn giao diff/tóm tắt file thay đổi, màn đã làm, kết quả test và những việc cần người dùng thực hiện. Không ghi rằng dự án hoàn tất 100% nếu còn NOT RUN/FAIL.

## 18. Trình tự triển khai khuyến nghị cho Codex CLI / Claude Code

- Batch A: U25–U28 (audit, tokens, shared UI, layout) → chạy lint/typecheck/build và smoke test.
- Batch B: U29–U31 (public + auth) → test callback/recovery và responsive; không thay chính sách Supabase.
- Batch C: U32–U34 (student) → test progress/quiz/ownership, error/retry.
- Batch D: U35–U37 (instructor, admin, profile/system) → test CRUD, review, permission, admin request removal.
- Batch E: U38–U40 (polish, regression, tài liệu) → test toàn bộ, báo cáo trung thực.

Sau từng batch, lưu tiến độ trong tài liệu repo, xem diff, sửa lỗi trong phạm vi trước khi tiếp tục. Không dừng lại ở việc đề xuất. Nếu blocker ngoài khả năng (Supabase SMTP, credentials, repo thiếu file), tiếp tục phần độc lập, ghi rõ phần chưa thể xác minh. Không commit/push/deploy nếu chưa được yêu cầu.

## 19. Prompt ngắn để bắt đầu

```text
Đọc AGENTS.md, package.json, tài liệu V3/V4 hiện hành và file Learn365_V5_Complete_UI_UX_Upgrade_VI.md. Đọc toàn bộ thư mục Stitch đã giải nén gồm 2 Markdown, 38 code.html. Triển khai trực tiếp U25–U40 trong repo hiện tại, lần lượt theo Batch A–E. Tái hiện thiết kế Modern EdTech / Clean SaaS Indigo, chuẩn hóa 5 layout và tất cả các trang, responsive thật, tiếng Việt. Giữ API/Supabase/RLS/schema/route và chức năng đang hoạt động. Không tự đăng ký/cấp quyền Admin, loại bỏ Yêu cầu quản trị khỏi UI, giữ xác nhận email và recovery V4, nút hiện/ẩn mật khẩu. Không dùng mock production, không copy CDN HTML/JS nguyên khối. Kiểm thử thực tế, sửa lỗi, báo cáo file thay đổi và PASS/FAIL/NOT RUN. Không tự ý commit, push hay deploy. Hãy sửa mã nguồn, không chỉ viết kế hoạch.
```

---

**Ghi chú nguồn:** Màu sắc, kiểu chữ, spacing, tên màn, route tham khảo và các layout lấy từ `learnhub_h_th_ng_thi_t_k.md`, `vibecode_144924.md` và 38 HTML trong ZIP. Những quy tắc về test, cấu trúc component, breakpoint biên, cách map theme, xử lý xung đột V4 và phương án batch là đặc tả triển khai bổ sung của V5, cần đối chiếu repo thật. ZIP không chứa mã nguồn React/Supabase của ứng dụng; chưa sửa, build, kiểm thử hay xác nhận triển khai LearnHub/Learn365.
