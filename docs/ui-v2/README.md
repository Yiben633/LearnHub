# Ảnh giao diện U02

Ảnh chụp bằng Chrome headless tại 1440 × 900 CSS px. Ba portal dùng bản xem trước dev với trạng thái rỗng, không tải dữ liệu riêng hay cấp quyền.

- Đăng nhập [trước U02](before-login.png) và [sau U02](after-login.png).
- Đăng ký học viên [trước U02](before-student-registration.png) và [sau U02](after-student-registration.png).
- [Trang chủ](after-home.png) và [trang đăng ký giảng viên](after-instructor-registration.png).
- [Student](after-student.png), [Instructor](after-instructor.png) và [Admin](after-admin.png) sau U02. Không có ảnh baseline của ba portal.

## Ảnh kiểm thử U08

Chrome headless chụp viewport cao 900 px. Tài khoản và khóa học là dữ liệu tổng hợp trên Supabase cách ly. Ảnh check-email đã che người nhận và ảnh callback chỉ chụp nội dung sau khi URL được làm sạch. Tên file ghi chiều rộng CSS. Các màn hình được kiểm tra ở cả 375, 768 và 1440 px. Giữ ảnh 768 px cho các màn hình có thay đổi bố cục đáng chú ý.

- Công khai và form: [Home](u08-home-1440.png), [catalog rỗng](u08-catalog-empty-375.png), [login](u08-login-1440.png), [Student 375 px](u08-signup-student-375.png), [Student 768 px](u08-signup-student-768.png), [Instructor](u08-signup-instructor-1440.png).
- Xác thực: [check-email](u08-check-email-375.png), [callback thành công](u08-callback-success-375.png), [callback lỗi](u08-callback-error-375.png).
- Portal có phiên local: [Student](u08-student-dashboard-375.png), [Instructor](u08-instructor-dashboard-1440.png), [editor 768 px](u08-instructor-editor-768.png), [Admin](u08-admin-dashboard-1440.png), [bảng người dùng 375 px](u08-admin-users-375.png), [bảng người dùng 768 px](u08-admin-users-768.png).

[Đối chiếu từng quy tắc nguồn](../FE_SKILL_AUDIT.md#đối-chiếu-u08)
