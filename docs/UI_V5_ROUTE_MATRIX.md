# LearnHub V5 · Ma trận route và mẫu Stitch

Trạng thái **Nền chung** nghĩa là route dùng token, component và layout V5 nhưng chưa được xác nhận hình thức với dữ liệu backend thật. **Đã đối chiếu** nghĩa là có ảnh ứng dụng và mẫu Stitch ở viewport tương ứng. Không suy diễn trạng thái hoàn thành nghiệp vụ từ ảnh dev preview.

| Nhóm | Route hiện có | Mẫu | Trạng thái |
| --- | --- | --- | --- |
| Public home | `/` | D01 | Đã đối chiếu desktop/tablet/mobile |
| Catalog | `/courses` | D02 | Đã đối chiếu desktop/tablet/mobile; dữ liệu server không có trong phiên Chrome |
| Chi tiết khóa | `/courses/:courseId` | D03 | Nền chung; cần khóa published thật để chụp |
| Login | `/login` | D04 | Đã đối chiếu desktop/tablet/mobile |
| Đăng ký | `/register`, `/register/student`, `/register/instructor` | D05 | Trang chọn đã đối chiếu; form dùng nền chung |
| Xác nhận email | `/auth/check-email`, `/auth/confirm` | D06 | Nền chung; giữ luồng V4 |
| Mật khẩu | `/forgot-password`, `/auth/recovery`, `/reset-password`, `/:role/profile` | D07, D18 | Nền chung; giữ guard và luồng V4 |
| Học viên | `/student/dashboard`, `/student/my-courses`, `/student/results` | D08, D11 | Dashboard và sidebar đối chiếu qua dev preview; dữ liệu thật chưa kiểm tra |
| Bài học và quiz | `/learn/:courseId/:lessonId`, `/quiz/:quizId` | D09, D10 | Nền chung; cần phiên Student và dữ liệu thật để chụp |
| Giảng viên | `/instructor/dashboard`, `/instructor/courses`, `/instructor/courses/create`, `/instructor/courses/:id/edit`, `/instructor/courses/:id/students` | D12, D13 | Dashboard/sidebar đối chiếu qua dev preview; editor chưa đối chiếu ứng dụng |
| Admin | `/admin/dashboard`, `/admin/users`, `/admin/courses`, `/admin/courses/:id`, `/admin/categories` | D14–D17 | Dashboard/sidebar đối chiếu qua dev preview; bảng chung đã nâng cấp; các màn có dữ liệu chưa chụp |
| Trạng thái | `/403`, `/404`, `/account-blocked` | D19 | Nền chung |

`/admin/registration-requests` chuyển sang `/admin/categories` theo V5. Mục “Yêu cầu quản trị” không còn trong điều hướng Admin. Bảng/RPC cũ được giữ để không làm mất dữ liệu hoặc thay đổi nghiệp vụ server.

Ảnh tại [`ui-v5/visual`](ui-v5/visual/) gồm 38 mẫu Stitch desktop/mobile và 7 route ứng dụng ở desktop/tablet/mobile. Trang dev preview chỉ dùng fixture trong môi trường development, không được đưa vào production.
