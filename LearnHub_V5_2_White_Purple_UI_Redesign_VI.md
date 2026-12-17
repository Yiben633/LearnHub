# LearnHub / Learn365 V5.2 — White & Purple UI Redesign

**Phạm vi: CHỈ GIAO DIỆN.** Tiếp nối V5.1.4 (nội dung bài học) và V5.1.5 (giao diện sự kiện). Không thay đổi nghiệp vụ, xác thực, phân quyền, schema, RLS, API, Supabase Realtime hoặc hành vi các nút đang hoạt động.

## 1. Nguồn tham chiếu đã đọc

File người dùng cung cấp: `giao diện sự kiện.zip`, chỉ chứa `code.html` (42.973 byte), một prototype màn hình **Làm quiz — LearnHub** có Tailwind, Lucide, Mulish, Instrument Sans, Source Code Pro, bộ màu sáng và bốn preset trang trí. Đây không phải repository React và không phải bộ thiết kế cho tất cả màn hình.

Thay đổi này lấy chính bộ token màu sáng, typography, spacing, hình học component và phụ kiện sự kiện từ prototype; các trang còn lại áp dụng nhất quán design system đó trên cấu trúc/luồng thực tế hiện có. Không sao chép nội dung câu hỏi, tài khoản mẫu hay trạng thái quiz cố định trong HTML sang ứng dụng thật.

Bộ tài nguyên đi kèm (nếu dùng UI kit):

- `white-purple.css`: token trắng–tím, accent sự kiện, lớp presentation opt-in và animation.
- `assets/tet/`, `assets/20-11/`, `assets/halloween/`, `assets/giang-sinh/`: 28 SVG trích từ chính HTML (mỗi chủ đề: cursor, button, hai góc panel, ba particle). SVG được dùng như file ảnh tĩnh nội bộ.
- `EventVisualLayer.tsx`: component hiển thị tùy chọn, chỉ nhận trạng thái đã có từ provider, không tự điều khiển sự kiện.

Đây là gói tham chiếu tích hợp UI; không phải patch đã kiểm chứng trên repository. Đọc và thích ứng với cấu trúc thực tế, không chép đè toàn bộ source.

## 2. Prompt Vibe Coding — yêu cầu bắt buộc

Bạn là senior React/TypeScript frontend developer. Đọc source hiện hành trước khi sửa: package.json, layout, Tailwind/CSS/theme provider, UI primitives, routes, page components, auth, provider và trang quản lý sự kiện. Xác định tên file và component thật. Triển khai bằng thay đổi nhỏ có thể review. Chỉ sửa UI, CSS, cấu trúc trình bày JSX, asset và token giao diện cần thiết.

- **Toàn bộ LearnHub đổi từ tím–đen sang trắng–tím**, bao gồm ba portal, đăng nhập/đăng ký, OTP 8 ô, quên mật khẩu, đặt lại mật khẩu, dashboard, học tập, bài giảng, quản trị và các overlay/modal.
- Cố định giao diện trắng–tím là base theme. Không còn dark mode/tím–đen trong phạm vi này. Gỡ hoặc ẩn control đổi sáng/tối nếu có; nếu ứng dụng đang lưu dark preference, vô hiệu hóa hiệu ứng dark ở render và migrate/ignore giá trị giao diện cũ ở phạm vi frontend, không sửa dữ liệu nghiệp vụ hoặc ghi đè Supabase. Tránh flash nền tối lúc khởi động.
- Giữ menu **Giao diện sự kiện** ở Admin, giữ quyền kích hoạt/tắt/xem trước và luồng đồng bộ hiện tại. Không thêm switcher sự kiện ở trang học viên/giảng viên như prototype.
- Giữ mọi handler, validation, mutation, API, query, route guard và logic phân quyền. Không thay đổi logic OTP, session, xác nhận email, dashboard, nội dung bài học, tiến độ, quiz, điểm, khóa học, hồ sơ hoặc báo cáo.
- Không sửa schema/database/RLS/Edge Functions/realtime, không tự seed tài khoản hay khóa học, không thay đổi thông tin thật thành placeholder. Nếu phát hiện chức năng lỗi hoặc thiếu provider, báo riêng ngoài phạm vi thay vì tự viết lại backend.
- Không tái tạo riêng một app mới, không thay thế React app bằng HTML tĩnh. Prototype chỉ có một trang quiz, các trang khác phải giữ đầy đủ chức năng/mục đang tồn tại.

## 3. Design system lấy trực tiếp từ HTML

### 3.1. Màu nền tảng khi không có sự kiện

| Token gốc                             | HEX               | Cách dùng                                  |
| ------------------------------------- | ----------------- | ------------------------------------------ |
| light-primary / indigo                | #4F46E5           | CTA, focus, tiến độ, link                  |
| light-on-primary                      | #FFFFFF           | Chữ trên CTA tím                           |
| light-primary-container / indigo-tint | #EEEDFF           | Active menu, đáp án đã chọn, banner        |
| light-on-primary-container            | #1D00A5           | Chữ đậm trên vùng tím nhạt                 |
| light-secondary                       | #413F82           | Hover/secondary accent                     |
| light-secondary-container             | #E2DFFF           | Badge/nhóm accent phụ                      |
| light-on-secondary-container          | #140F54           | Chữ trên secondary container               |
| light-surface / canvas                | #F7F7FC           | Nền toàn trang (không gradient tối)        |
| light-surface-container-lowest        | #FFFFFF           | Header, sidebar, card, bảng, dialog, input |
| light-surface-container-low           | #F2EFFF           | Hover nhẹ, table header nếu cần            |
| light-surface-container               | #EEEDFF           | Tab/menu active, banner nhẹ                |
| light-surface-container-high          | #E3E0F4           | Track, phân tách, skeleton                 |
| light-on-surface / ink                | #191731           | Tiêu đề, văn bản chính                     |
| light-on-surface-variant              | #464555           | Văn bản mô tả/phụ                          |
| light-outline                         | #777587           | Viền cần tương phản, placeholder/icon      |
| light-outline-variant / border-subtle | #DEDDEC           | Border card/bảng/phân cách                 |
| light-success / container             | #006D30 / #C5FFCA | Thành công, hoàn thành, đã xuất bản        |
| light-warning / container             | #9B4500 / #FFEDE5 | Cảnh báo, chờ xử lý                        |
| light-error / container               | #BA1A1A / #FFEDEA | Lỗi, thao tác hủy/xóa                      |

Màu chữ đậm #191731 trong mẫu không phải nền tối; giữ màu chữ này để dễ đọc. Không dùng màu tối của các token dark-surface #1A192D, #141324, #222038, #2A2842, #34324E làm nền ở bất kỳ page/card/overlay nào. Màu CTA tím #4F46E5 thay cho tím nhạt trên nền đen ở bản cũ. Không dùng #FFFFFF làm chữ trên nền trắng.

Định nghĩa token trong design system hiện tại (CSS variables hoặc Tailwind config, shadcn nếu có). Nếu app đang dùng token HSL/OKLCH hoặc dark variant, map đúng format của nó; không dán HEX trực tiếp vào hsl(var(...)). Xóa hoặc neutralize dark class/inline color/gradient do cài đặt cũ gây ra, không dùng hàng loạt !important trên toàn app. Chỉ token chung, không tạo thêm một theme engine độc lập.

### 3.2. Typography và hình học

| Thành phần       | Token từ HTML                                          |
| ---------------- | ------------------------------------------------------ |
| Tiêu đề chính    | Mulish, 32px / 40px, 700; mobile 24px / 32px           |
| Tiêu đề hero lớn | Mulish, 40px / 48px, 800; mobile 30px / 38px           |
| Tiêu đề panel    | Mulish 24px / 32px hoặc 20px / 28px, 700               |
| Label/title      | Instrument Sans 16px / 24px, 600                       |
| Văn bản thường   | Instrument Sans 16px / 24px, 400; phụ 14px / 21px      |
| Label nhỏ        | Instrument Sans 12px / 16px, 600                       |
| Số liệu/quiz     | Source Code Pro 13px / 18px, 500, tabular nums         |
| Radius           | 4 / 8 / 12 / 16 / 20 / 9999px                          |
| Spacing          | 4 / 8 / 16 / 24 / 32 / 48px, page padding 24px desktop |
| Transition state | 120ms ease-out; enter 240ms; exit 150ms                |

Dùng font đang có nếu đã tương thích; nếu cần bổ sung font, ưu tiên asset nội bộ/nguồn được phép và có fallback tiếng Việt. Không sao chép CDN Tailwind hoặc unpkg lucide@latest vào bản build sản xuất; dùng Tailwind/Lucide React hoặc thư viện đã cài. Không bắt buộc đổi thư viện component.

## 4. Áp dụng theo từng nhóm màn hình

### 4.1. Layout chung Student / Lecturer / Admin

- Nền main #F7F7FC. Sidebar và topbar #FFFFFF, border #DEDDEC; logo LearnHub không đổi.
- Nav icon/label #464555, item đang chọn #EEEDFF + #4F46E5, radius 8–12px, hover #F2EFFF. Giữ nguyên menu theo role, breadcrumb và route.
- Header cao khoảng 64px như mẫu quiz (điều chỉnh layout đang dùng); hiện đúng avatar, hành động, thông tin hiện hữu.
- Card/surface trắng, border 1px, radius 16px, shadow nhẹ; không dùng card tối hoặc glassmorphism đậm. CTA chính tím, nút phụ nền trắng viền, icon nhất quán.
- Bảng trắng, header tím rất nhạt, đường kẻ #DEDDEC, hover sáng; giữ cột, dữ liệu, phân trang, sort/filter hiện tại. Không cắt tên khóa học hoặc thao tác; scroll ngang đúng vùng trên mobile.
- Search/input/select/textarea nền trắng, chữ #191731, placeholder #777587, border rõ, focus ring tím. Error/success giữ màu ngữ nghĩa. Dropdown/popover/menu/toast/dialog cùng nền trắng, không sót portal DOM màu đen.
- Bảng biểu, chart, skeleton, loading, empty state, disabled, error, tooltip, scrollbar đều áp token. Không thêm thống kê giả, nhãn trang trí hoặc dòng text không cần thiết.
- Duy trì responsive, sidebar mobile/drawer và kích thước control thuận tiện. Không gỡ menu hoặc đổi chức năng.

### 4.2. Xác thực / public

Nền sáng, card trắng viền nhẹ và điểm tím. Giữ mascot/logo hiện có nếu có; không thêm ảnh không được cung cấp. Form email và mật khẩu dễ đọc, icon eye và focus đúng; OTP giữ đúng 8 số, dán mã, resend, loading/error, navigation hiện tại. Không đổi loại xác thực hoặc redirect, không sửa thư Supabase. Các route public dùng base trắng–tím, không cần event layer khi chưa đăng nhập nếu hiện tại không có.

### 4.3. Student

- Tổng quan, danh sách khóa học, khóa học của tôi, bài giảng, tiến độ, kết quả bài kiểm tra và hồ sơ giữ nguyên dữ liệu.
- Course card ảnh hiện có, nền trắng, badge đúng trạng thái, CTA tím; progress dùng track #E3E0F4 và fill #4F46E5 hoặc accent sự kiện tại slot an toàn.
- Trình đọc bài: title rõ, nội dung/tài liệu dễ đọc, video giữ trình phát và subtitle hiện tại; danh sách chương/bài nền trắng, bài đang học tím nhạt.
- Trang làm quiz bám sát prototype: topbar trắng, nút quay lại, thương hiệu/avatar hiện có; container centered max-width khoảng 896px, padding 16/24px. Banner nền #EEEDFF, chip ngưỡng đạt trắng; card tiến độ màu trắng, track #E3E0F4, nút số câu hỏi 40px. Câu hiện tại tím đặc; câu đã trả lời tím nhạt; chưa trả lời trắng viền #DEDDEC. Radio card lớn, viền tím và nền tím nhạt chỉ khi học viên đã chọn. Giữ số câu hỏi, nội dung, ngưỡng, timer, tiến độ, đáp án và điều kiện nộp từ state thực. Không lộ đáp án đúng trước khi nộp, không hardcode số 5 hoặc 70%. CTA nộp hiện disabled đúng logic. Giữ đầy đủ modal xác nhận nếu có. Không làm gián đoạn timer hoặc tạo state reset khi đổi sự kiện.

### 4.4. Lecturer

Dashboard, khóa học, form tạo/sửa khóa học, bài giảng, bài kiểm tra, học viên, thống kê, hồ sơ: dùng cùng nền canvas/card trắng. Form chia nhóm nội dung hợp lý, label rõ. Giữ chức năng V5.1.4: văn bản bài học, video, tài liệu, attachment, subtitle hiện có. Không thay đổi input field/API hoặc điều kiện xuất bản. Danh sách Bài kiểm tra như hình trước đây đổi từ nền đen thành card/filter/table trắng; nút tạo khóa học tím, trạng thái bản nháp trung tính/tím nhạt, đã xuất bản xanh. Không đổi thao tác mở bài kiểm tra.

### 4.5. Admin

Dashboard và các menu quản trị áp trắng–tím. Giữ nguyên quyền admin, quản lý người dùng/khóa học và biểu mẫu. Không thêm lại mục yêu cầu quản trị đã bỏ. Trang **Giao diện sự kiện** sử dụng grid card trắng, border nhẹ, preview trong card, trạng thái đang hoạt động rõ; nút Kích hoạt / Tắt / Xem trước phải vẫn gọi đúng chức năng hiện có. Không tạo selector sự kiện cho role khác.

## 5. Giữ trang trí sự kiện — hình ảnh và màu đúng file

Base trắng–tím luôn giữ ở background, sidebar, header, body text và card. Khi có sự kiện, chỉ đổi accent chọn lọc (CTA, banner, progress, panel viền/vật trang trí phù hợp). Không đổi màu ngữ nghĩa lỗi/thành công hoặc toàn bộ nền thành màu sự kiện.

| Sự kiện    | Accent  | Hover   | Nền nhạt | Viền    |
| ---------- | ------- | ------- | -------- | ------- |
| Mặc định   | #4F46E5 | #413F82 | #EEEDFF  | #DEDDEC |
| Tết        | #B91C1C | #991B1B | #FEE2E2  | #FCA5A5 |
| 20/11      | #BE185D | #9D174D | #FCE7F3  | #F9A8D4 |
| Halloween  | #9A3412 | #7C2D12 | #FFEDD5  | #FDBA74 |
| Giáng sinh | #166534 | #14532D | #DCFCE7  | #86EFAC |

Phụ kiện lấy đúng họa tiết của `code.html`:

| Chủ đề     | Đầu nút CTA   | Góc panel/bảng              | Particle                      | Con trỏ         |
| ---------- | ------------- | --------------------------- | ----------------------------- | --------------- |
| Tết        | Lì xì đỏ vàng | Lồng đèn + hoa mai          | Hoa mai, hoa đào, lì xì       | Mũi tên đỏ vàng |
| 20/11      | Hoa vàng      | Hoa hướng dương + phong thư | Hoa, tim hồng, thư            | Bút hồng        |
| Halloween  | Bí ngô        | Mạng nhện + bí ngô          | Bí ngô, dơi, sao/lá cam       | Mũ phù thủy tím |
| Giáng sinh | Mũ Noel       | Vòng thông + bông tuyết     | Bông tuyết, sao vàng, kẹo gậy | Mũ Noel đỏ      |

- Dùng phụ kiện cạnh góc nút chính (~24px) và góc ngoài card/bảng (~34px), đường trang trí mảnh 4px, tương tự HTML. Giới hạn khoảng 8 nút/chủ đề trên một màn hình, tối đa 3 panel chính nếu không có bảng. Không trang trí mọi ô dữ liệu, radio, icon nhỏ hoặc nút đóng. Không để hình chồng tên/ảnh avatar, che text, hitbox, focus ring, hoặc làm overflow ngang. Wrapper trang trí tách khỏi vùng scroll của bảng.
- Hiệu ứng rơi: tối đa khoảng 16 particle desktop, 6 mobile; 7–13s, rơi từ trên đến dưới theo kích thước viewport thực, sway nhẹ, delay âm lệch nhau. Không cần dùng JS cập nhật từng frame. Sử dụng transform/opacity; particle ở rìa, phía sau nội dung hoặc ở vùng trống vẫn nhìn rõ.
- Con trỏ: dùng file SVG nhỏ và hotspot phù hợp, CSS cursor fallback; chỉ khu vực trống/không tương tác ở desktop. Giữ cursor gốc trên input/textarea/nút/link/drag/resize/disabled. Không copy `cursor:none !important` trên body và toàn bộ descendants vì sẽ làm ẩn con trỏ khi di chuyển, kể cả cập nhật trang lỗi. Không dùng JS mousemove toàn trang.
- Layer trang trí pointer-events:none, aria-hidden, không focusable; thử modal, dropdown, toolbar, toast, video/fullscreen. Không copy cách HTML ép mọi button/a lên z-index 31. Không ghi DOM trực tiếp bằng querySelectorAll/innerHTML/appendChild vào tree React. Không copy overflow:visible !important trên wrapper scroll.
- Với quiz, editor hoặc tác vụ quan trọng: ưu tiên phụ kiện tĩnh ở banner, giảm/tắt particle và custom cursor ở vùng làm bài. OS prefers-reduced-motion: tắt animation, giữ phần tĩnh nếu phù hợp.
- Không khôi phục nút “Chuyển động nền” giả trên header. Giữ tùy chọn phụ kiện/hiệu ứng/cursor do admin bật/tắt nếu đã có, giữ tùy chọn giảm hiệu ứng cá nhân nếu tồn tại.

## 6. Tích hợp trạng thái Admin hiện có (không đổi nghiệp vụ)

Prototype chứa `DEFAULT_EVENT='giang-sinh'`, localStorage key `learnhub_event_theme` và floating switcher ở góc phải. **Không đưa các phần đó vào ứng dụng.** Chúng chỉ phục vụ demo HTML. Không mặc định Giáng sinh, không tự kích hoạt theo ngày, không thêm bộ nhớ cho phép student/lecturer tự chọn event. Lấy trạng thái thật từ provider/store/API hiện hành. Giữ nguồn sự thật và realtime hiện có.

Nếu giá trị server sử dụng tên như `christmas`, `teachers_day` từ V5.1.5 còn prototype dùng `giang-sinh`, `20-11`, map duy nhất ở presentation:

- default → default
- tet → tet
- teachers_day hoặc 20-11 → 20-11
- halloween → halloween
- christmas hoặc giang-sinh → giang-sinh
- giá trị không hỗ trợ → default (chỉ fallback hiển thị)

Không đổi dữ liệu/enum đã lưu để làm khớp HTML. Dùng state `effects_enabled`, `cursor_enabled` thực tế nếu có; không tự tạo state điều khiển toàn hệ thống khác. Chỉ thêm data attribute vào root/layout nhận theme để CSS hiển thị (ví dụ data-lh-event, data-lh-motion, data-lh-cursor, data-lh-quiet). Admin preview nhận giá trị cục bộ riêng trong vùng preview, không phát lệnh global trước khi bấm kích hoạt. Khi admin tắt, dọn decoration/particle/cursor, trở lại #4F46E5 và nền trắng.

## 7. Gợi ý sử dụng UI kit

1. Unzip UI kit vào thư mục tham chiếu cạnh repo, **không đè thẳng vào src**. Sao chép asset tĩnh và CSS token sau khi đọc theme hiện hành.
2. Đặt CSS và thư mục assets cạnh nhau trong bundler (giữ đường dẫn tương đối), import CSS một lần hoặc chuyển token vào stylesheet hiện có. Class `lh-ui-*` và `lh-ev-*` là opt-in, ghép với UI primitives, không bắt buộc đổi class mọi component.
3. Nếu cần, tích hợp `EventVisualLayer.tsx` trong layout hiện có, truyền preset đã lấy từ server, đặt một layer duy nhất trong stacking context thích hợp, không tạo provider hoặc hook backend mới. Nếu đã có overlay tương đương, dùng CSS và assets kit thay cho overlay cũ, không mount cả hai.
4. Bọc component cần trang trí bằng slot `lh-ev-button-slot` / `lh-ev-panel-slot` hoặc thực hiện tương đương bằng React JSX. Kiểm tra không chèn span vào thẻ table/tr. Garland render có điều kiện và aria-hidden.
5. Các class `lh-ui-primary`, `lh-ui-soft`, `lh-ui-accent`, `lh-ui-progress-track`, `lh-ui-progress-fill` minh họa mapping accent. Áp vào component hiện có, giữ đủ trạng thái disabled/selected/error và contrast. Không thêm nút giả.
6. Không tự import prototype JS vào production; giữ riêng để đối chiếu hình ảnh. File kit là mã presentation bổ sung, không chạy độc lập như ứng dụng LearnHub.

## 8. Quy trình triển khai và nghiệm thu

1. Kiểm kê component/route thật, chụp trước thay đổi nếu chạy được. Xác định nguồn màu tối, theme persisted, CSS variables, dark variant, inline background, chart, portal UI.
2. Refactor token và layout chung trước, sau đó primitives, các page và state. Lấy ưu tiên màn hình quiz trong mẫu để đối chiếu. Không thêm/bỏ nghiệp vụ.
3. Tích hợp bộ SVG và accent event trên provider sẵn có. Kiểm thử từng sự kiện rồi quay về mặc định. Admin-only controls và Realtime phải hoạt động như trước.
4. Kiểm tra desktop 1440px, tablet 768px, mobile 390px; screenshot tất cả route khả dụng và dialog/empty/loading/form. Không còn nền tím–đen, dark flash khi tải lại, text trắng trên trắng, clipping/overflow.
5. Kiểm tra A11y: tương phản text/CTA; focus visible; bàn phím, zoom, reduced motion; cursor fallback; decoration không chặn thao tác. Đo hoặc quan sát hiệu năng thực tế khi 16 hạt chạy; kiểm tra tab ẩn/reconnect/đổi event không rò layer.
6. Regression: giữ hành vi và kết quả OTP (8 số), role redirect, reset password, CRUD khóa học/bài giảng, quiz, tiến độ, profile, role permissions; admin chọn Tết/20-11/Halloween/Giáng sinh, hai session Student/Lecturer nhận event như trước, tắt về trắng–tím. Không tuyên bố đã đồng bộ khi không kiểm thử được backend.
7. Chạy lint, typecheck, test, build theo project. Kiểm tra diff không có thay đổi schema/API/business logic, không thay .env/secret. Báo file thay đổi, ảnh đối chiếu, kết quả test thực tế, phần nào chưa kiểm chứng.

**Kết quả cần đạt:** LearnHub có giao diện trắng–tím đồng bộ, hiện đại giống design system mẫu; bốn sự kiện vẫn sử dụng phụ kiện và màu accent lấy từ HTML; quyền thay đổi toàn hệ thống vẫn chỉ thuộc Admin; mọi nghiệp vụ giữ nguyên.
