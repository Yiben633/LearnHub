# LearnHub V3 · Kế hoạch nâng cấp

## U10 · Phạm vi và baseline

Tên sản phẩm tiếp tục là **LearnHub**. Repo hiện tại là `main` tại `16a4443`, cộng các báo cáo V2 cục bộ và brief V3 có sẵn. Giữ React, strict TypeScript, Vite, Router, TanStack Query, Zustand, Tailwind, các primitive shadcn/Radix và Supabase. Kế hoạch U10 chỉ thay tài liệu. Bản sửa format sau U10 cập nhật quy tắc xuống dòng ở Prettier. Giữ nghiệp vụ danh mục, duyệt khóa, giảng dạy, ghi danh, bài học, tiến độ, quiz, kết quả, RLS và PWA. [Phạm vi U10–U17](../LearnHub_V3_Upgrade_Prompts_Final_VI.md) · [Kế hoạch V2](UPGRADE_V2_PLAN.md) · [Route V2](ROUTES.md)

## Trình tự thực hiện

| Phase | Phạm vi và file dự kiến                                                    | Điều kiện qua phase                                                                                  |
| ----- | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| U10   | Tài liệu V3, baseline QA, kiểm tra source Fe_skill và đọc cấu hình hiện có | Có bằng chứng và ranh giới triển khai; không đổi runtime                                             |
| U11   | `app-routes`, feature `auth`/`admin`, migrations và database types         | Ba form riêng, một login, yêu cầu Admin chờ duyệt, giữ tài khoản cũ, quyền do DB kiểm tra            |
| U12   | Callback, AuthProvider, template xác nhận, headers và auth tests           | Xác minh thật, có session, route đúng quyền, xử lý tab mới, link cũ, danh tính không khớp và lịch sử |
| U13   | `src/layouts`, `src/index.css`, UI store và kiểm thử responsive            | Một lớp nền cho mỗi portal; giảm chuyển động, overlay và điều hướng không lỗi                        |
| U14   | Feature profile, route theo vai trò, migration/RPC và types                | Sửa và lưu trường được phép, mở route cũ an toàn, truy cập chéo bị từ chối                           |
| U15   | Profile/avatar, Storage policy và kiểm thử                                 | Upload hợp lệ, truy cập theo chủ sở hữu, lỗi giữa chừng giữ ảnh trước                                |
| U16   | Account security, recovery, template và kiểm thử phiên mới/cũ              | Dùng API gốc, kiểm chứng nonce thực tế và phiên khôi phục, không báo xác minh khi SDK chưa xác thực  |
| U17   | Suite tích hợp, browser, hiệu năng và tài liệu vận hành                    | Có kết quả thật hoặc blocker, chuẩn bị rollback và xin duyệt phát hành                               |

Mỗi phase ghi PASS/FAIL/NOT RUN trong [tiến độ](PROGRESS.md) và [báo cáo V3](V3_TEST_REPORT.md). Giữ nguyên các đích `/courses`, `/learn/:courseId/:lessonId`, `/quiz/:quizId`, ba dashboard, login và các alias V1. `/profile` sẽ chuyển theo quyền đã xác minh. Giữ URL callback V2 trong cửa sổ tương thích; chuyển template chỉ sau khi app hiểu định dạng mới và có kiểm thử. [Luồng Auth](V3_AUTH_FLOW.md) · [Schema hồ sơ](V3_PROFILE_SCHEMA.md) · [Bảo mật](V3_SECURITY.md)

Baseline giao diện dùng CSS token trong `src/index.css` và nhãn `data-portal` từ `DashboardLayout`. `PageBackdrop` hiện dùng ở trang chủ công khai và ở nhánh dashboard không có `portal`, trong khi ba shell vai trò đều truyền `portal`. Vì vậy V3 cần kiểm tra cả phần học/quiz dùng StudentLayout, giữ focus và các lớp điều hướng. Chưa tìm thấy cơ chế chuyển dark mode trong CSS/layout được rà. Ghi điều kiện này và kiểm tra theme hiện có trước khi bổ sung theme. [CSS](../src/index.css) · [DashboardLayout](../src/layouts/dashboard-layout.tsx)

## U16 · Tương thích và hoàn tác

U16 chỉ cập nhật frontend, template và cấu hình Auth local. Không có migration hoặc backfill. Giữ Recovery PKCE, link xác nhận đăng ký và các alias V1. Cờ profile OTP mặc định tắt. Bật từng môi trường sau khi kiểm thử đúng Site URL, redirect, độ dài OTP, rate limit và gửi thư. Có thể quay về luồng link bằng cờ build; giữ URL callback của bản trước trong thời gian hoàn tác. [Hướng dẫn triển khai](../README.md#đổi-mật-khẩu-trong-hồ-sơ-u16)

## U17 · Tích hợp và chuyển giao

Rehearsal dùng chuỗi migration trong repo, Auth SDK hiện có, Mailpit và Chrome. Test backend V1/V2 được giữ để tái lập baseline ở schema tương ứng. Ma trận cho V3 dùng thêm probe quyền Admin, hồ sơ, ảnh đại diện và mật khẩu. Scope phát hành gồm các migration U11/U14/U15 và migration tiến tới U17 sửa Auth ban cho Admin được duyệt, Edge Function `profile-avatar`, artifact, template Auth và env build. Migration U17 thay guard và giữ dữ liệu. Owner duyệt riêng staging, backup/restore, account thử và production cutover. [Runbook](DEPLOYMENT.md#phát-hành-v3-u17) · [Bằng chứng](V3_TEST_REPORT.md#u17--tích-hợp-và-sẵn-sàng-phát-hành)

## Nguồn Fe_skill đã đối chiếu

GitHub `main` và bản clone tham chiếu đều ở `3540e15924d7c653101ae8d4e47df546a7615491`. Các phần dưới đã được đọc từ file thực. [Nguồn tại commit](https://github.com/Yiben633/Fe_skill/tree/3540e15924d7c653101ae8d4e47df546a7615491) · [Audit V2](FE_SKILL_AUDIT.md)

| Quy tắc quan sát được                                                                                                                 | Áp dụng dự kiến                                                                                   |
| ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `ai/skills/design-systems/ninja-forms-field-layout-system/SKILL.md` dòng 24, 368 và 412 mô tả label, trợ giúp, lỗi, loading và focus  | Giữ `Field`, `Input` của LearnHub, label nối đúng control, thông báo dễ thấy và thao tác bàn phím |
| `ai/skills/design-systems/linear-change-interface-system-ui/SKILL.md` dòng 10–21 dùng token theo layer và tôn trọng reduced motion    | Dùng CSS token và lớp trang trí riêng. Palette Student/Instructor/Admin lấy từ đặc tả V3          |
| `ai/skills/design-systems/superhi-learning-platform-ui/SKILL.md` dòng 71 và 442 dùng panel theo token, yêu cầu kiểm tra chuyển động   | Giữ bề mặt form, nội dung học và profile đồng nhất với UI hiện có                                 |
| `ai/skills/design-systems/plainadmin-analytics-dashboard-ui/SKILL.md` dòng 42 và 56 tách vùng bảng có thể cuộn, control và phân trang | Dùng `DataTable` hiện có cho hàng chờ duyệt và kiểm tra bố cục hẹp                                |
| `ai/skills/design-systems/canva-editor-ui-system/SKILL.md` dòng 158–180 phân biệt hover, focus và error                               | Giữ trạng thái riêng khi sửa hồ sơ và thao tác avatar                                             |

Chỉ áp dụng nguyên tắc. Hình học nền, màu riêng theo vai trò và cách tổ chức profile là quyết định LearnHub dự kiến, không quy cho nguồn. V1/V2 hiện có backdrop CSS dùng trong layout, nhưng cần kiểm tra nơi mount qua các route và mobile trước khi sửa ở U13. Chưa chạy browser V3 hoặc đo hiệu năng. [Backdrop](../src/layouts/page-backdrop.tsx) · [Portal](../src/layouts/portal-layouts.tsx)
