# LearnHub · Kịch bản demo 7 phút

## Chuẩn bị trước giờ demo

- Chạy Supabase V2 local cách ly với Mailpit. Trước khi chạy fixture, đặt `[auth.email.smtp].enabled = false` trong bản sao config của stack thử và giữ xác nhận email bật. Kiểm tra thư thử trong Mailpit trước khi bật Student/Instructor signup cho buổi demo. Dùng ba tài khoản hư cấu trong ba hồ sơ trình duyệt hoặc cửa sổ tách phiên. Tắt trình quản lý mật khẩu khỏi vùng chia sẻ màn hình. Với V2, tránh seed nhiều Admin dành cho V1. [Runbook local](AUTH_V2.md#chạy-kiểm-thử-u03-local)
- Dùng form Học viên và Giảng viên với địa chỉ tổng hợp, xác nhận qua Mailpit. Bootstrap một Admin tổng hợp theo đúng UUID đã xác minh trong stack cách ly. Mật khẩu demo sinh riêng, giữ trong tiến trình thử hoặc vault local, không trình chiếu. Kịch bản Chrome local trong README có thể tự chạy luồng ba vai trò bằng fixture sau khi chuẩn bị Admin của stack.
- Chuẩn bị một bản nháp thuộc Instructor có danh mục, một mục, hai bài văn bản và quiz một câu có hai lựa chọn. Giữ ở trạng thái nháp. Dùng tên dễ tìm và giữ sẵn trang tổng quan ở hai vai trò còn lại.
- Xác nhận ba phiên đăng nhập hoạt động, cổng Vite cố định và tiêu đề bản nháp chưa xuất hiện ở catalog. Mở trước báo cáo kiểm thử, không hiển thị trang cài đặt Supabase, biến môi trường, công cụ lưu trữ token hoặc email riêng.

## Kịch bản

| Thời gian | Trình bày và thao tác | Kết quả cần thấy |
| --- | --- | --- |
| 0:00–0:45 | Giới thiệu bài toán và ba vai trò. Mở catalog rồi gõ tên khóa demo. | Catalog có tìm kiếm và URL phản ánh bộ lọc. Khóa nháp chưa công khai. |
| 0:45–2:00 | Qua cửa sổ Instructor, mở editor. Chỉnh một tiêu đề bài, lưu, lướt tab Quiz rồi gửi duyệt. | Nội dung giữ thứ tự, trạng thái thành chờ duyệt và editor chỉ đọc. |
| 2:00–3:00 | Qua cửa sổ Admin, mở hàng đợi chờ duyệt và preview khóa. Duyệt vòng đang xem. | Khóa chuyển sang đã xuất bản. Giải thích ngắn lý do bắt buộc ở nhánh từ chối. |
| 3:00–4:10 | Qua Student, tìm lại khóa, mở chi tiết, ghi danh miễn phí và tiếp tục học. | Catalog thấy khóa vừa duyệt. Trang chi tiết công khai chỉ có metadata và đề cương. |
| 4:10–5:45 | Hoàn thành bài đầu tiên, tải lại, mở quiz, chọn một phương án rồi nộp. | Tiến độ giữ 50% vì khóa có hai bài. Quiz dẫn tới lịch sử và có điểm/đạt hoặc chưa đạt theo server. |
| 5:45–6:25 | Trên phiên Student mở trực tiếp `/admin/courses`. Cho xem giao diện hẹp hoặc đi Tab qua màn hình đã chuẩn bị. | UI báo 403. Giải thích RLS và RPC là lớp chặn dữ liệu phía server. |
| 6:25–7:00 | Mở báo cáo kiểm thử và nêu giới hạn hiện tại. | Phân biệt PASS local, bằng chứng lịch sử, các mục NOT RUN và trạng thái triển khai. |

## Khi demo gặp lỗi

Nếu mất kết nối, trình bày trang ngoại tuyến từ production smoke hoặc ảnh đã chụp đúng môi trường và nói rõ bước trực tiếp chưa hoàn thành. Nếu khóa vừa duyệt chưa xuất hiện, thử tải lại catalog và kiểm tra trạng thái bằng cửa sổ Admin. Nếu hết thời gian, giữ phần trình bày phân quyền và chỉ vào bằng chứng kiểm thử có thật. [Báo cáo test](TEST_REPORT.md) · [Khởi động local](../README.md)
