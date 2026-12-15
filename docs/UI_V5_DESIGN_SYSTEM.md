# LearnHub V5 · Hệ thống giao diện

Nguồn: `design-reference/Learn365_V5_Complete_UI_UX_Upgrade_VI.md`, hai tài liệu Markdown và 38 `code.html` trong thư mục Stitch. Tất cả mẫu đã được đọc và render để đối chiếu. Ảnh đối chiếu nằm trong `docs/ui-v5/visual/`.

| Thành phần | Quy ước đã áp dụng |
| --- | --- |
| Màu chính | Indigo `#4F46E5`; nền `#F7F7FC`; bề mặt trắng; màu chữ `#191731`; accent `#EEEDFF` |
| Dark mode | Theo `prefers-color-scheme`; token nền, chữ, viền, trạng thái và sidebar đổi đồng bộ |
| Font | Mulish cho heading, Instrument Sans cho nội dung, Source Code Pro cho số; font được đóng gói nội bộ |
| Kích thước | Nhịp 4 px; control 8 px; panel 16 px; section 20 px; sidebar 256 px |
| Điều khiển | Button, input, select, dialog, bảng và thẻ khóa học dùng token; focus ring rõ ràng |
| Responsive | Lưới và thanh điều hướng thay đổi theo viewport; menu công khai dùng dialog có focus trap |
| Motion | Nền động portal hiện có; tôn trọng `prefers-reduced-motion` và trạng thái tab ẩn |

Các token nằm ở [`src/index.css`](../src/index.css). Không thay đổi contract của service hoặc cơ sở dữ liệu. Bản Stitch có một số ảnh tham chiếu tải từ URL ngoài không xuất hiện trong môi trường kiểm thử; ảnh hero của ứng dụng dùng asset nội bộ hiện có.

Giới hạn: chưa xác nhận thủ công tương phản của mọi trạng thái và mọi màn hình có dữ liệu thật. Dark mode đã có token toàn cục nhưng chưa có bộ ảnh chụp toàn tuyến.
