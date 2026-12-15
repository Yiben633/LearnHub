# LearnHub V5 · Báo cáo kiểm thử

U31, phần đổi mật khẩu U37 và nghiệm thu recovery U39 hiện được cập nhật theo [V5.1 OTP và motion](V5_1_TEST_REPORT.md). Phần link recovery bên dưới là bằng chứng lịch sử của V5; link cũ vẫn được client V5.1 xử lý.

## Phát hành production 2026-12-15

| Kiểm tra | Kết quả | Bằng chứng / giới hạn |
| --- | --- | --- |
| Git và Vercel target | PASS | Commit `08196f86c01e718c95d6bcdac99e12e48c9ce68d` ở `origin/main`; project `bin-b827/learn_hub`, production branch `main`, domain `learnhub-omega.vercel.app` |
| Deployment lượt đầu | FAIL | `dpl_41frUg88sXdyxVGXJaFjbjyzVhcZ`: Vercel `Resource provisioning timed out` trước build |
| Deployment thử lại | PASS | `dpl_6EJyrKF474tmPAcknT7GCn12efZe`: `Ready`, target production; `vercel inspect learnhub-omega.vercel.app` xác nhận alias |
| Smoke qua Vercel Authentication bypass | PASS có giới hạn | `/`, `/courses`, `/auth/recovery` HTTP 200; recovery `no-store` và `no-referrer`; HTML có V5 và asset mới |
| Gmail, signup/recovery, RLS và role hosted | NOT RUN | Chưa có kiểm thử tài khoản production được duyệt; Vercel Authentication vẫn bật |
| Migration và Auth/SMTP hosted | NOT RUN | V5 chỉ thay frontend, không apply migration hay đổi cấu hình Auth/SMTP |

## Lệnh và kết quả

| Kiểm tra | Kết quả | Ghi chú |
| --- | --- | --- |
| `npm run lint` | PASS | ESLint 0 lỗi sau thay đổi script chụp |
| `npm run typecheck` | PASS | TypeScript strict; cũng chạy trong build |
| `npm run build` | PASS | Vite tạo bundle; cảnh báo chunk chính 857 kB |
| `npm test -- --pool=threads --maxWorkers=1 --reporter=dot` | FAIL lượt đầu | 171/172 test đạt; assertion first-paint còn đòi màu header cũ |
| `npm test -- --pool=threads --maxWorkers=1 --reporter=dot` | PASS lượt cuối | 20 file, 172/172 test đạt |
| `npx vitest run src/test/home-first-paint.test.ts ...` | PASS | 5/5 sau cập nhật assertion V5 |
| `npx vitest run src/features/lessons/learning-flow.test.tsx ...` | PASS | 10/10 sau khi thêm đường quay về từ bài học/quiz |
| `npm run format:check` | PASS | Loại thư mục reference và brief V4 chưa theo dõi khỏi phạm vi format mã nguồn |
| Browser Chrome headless | PASS có giới hạn | 38 mẫu Stitch và 7 route ứng dụng ở 1440/768/375; 21 ảnh app không tràn ngang, menu mobile mở/đóng; thêm 3 ảnh home dark mode; ảnh ở `ui-v5/visual/` |
| Docker API | BLOCKED | Docker Desktop Linux Engine chưa chạy |
| Backend/Gmail/RLS thực | NOT RUN | Cần môi trường local/staging và tài khoản thử được phép |

Mẫu Stitch có nội dung giả để minh họa. Không dùng các số liệu hoặc nút mô phỏng đó trong ứng dụng production. Dev preview của repo chỉ tồn tại ở development. Ảnh Chrome của catalog hiện ở trạng thái skeleton vì phiên browser không có backend; ảnh này chỉ chứng minh bố cục responsive, không chứng minh dữ liệu hay pagination.

## Ma trận U25–U40

| Nhóm | Kết quả hiện tại |
| --- | --- |
| U25–U28 | PASS phần kiểm kê, token, component/layout chung; đối chiếu hình thức tiếp tục ở các route bảo vệ |
| U29–U31 | PASS giao diện công khai/xác thực chính và test Auth hiện có; Gmail thật NOT RUN |
| U32–U37 | PARTIAL: khung giao diện chung và tổng quan đã cập nhật; các màn có dữ liệu và luồng role chưa được nghiệm thu trực quan |
| U38 | PARTIAL: font nội bộ, chart nhẹ và reduced motion; bundle chính còn cảnh báo |
| U39–U40 | PARTIAL: 172 test đạt, quality gates đạt và ảnh đối chiếu; còn thiếu E2E/backend và nghiệm thu toàn tuyến |

Trong phiên triển khai giao diện ban đầu, chưa commit, push, deploy hoặc chạy migration; hoạt động phát hành sau đó được ghi riêng ở phần đầu báo cáo. Không chạy migration remote trong đợt V5.
