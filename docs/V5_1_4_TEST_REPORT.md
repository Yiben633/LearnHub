# V5.1.4 · Nội dung bài học · 17/12/2026

## Phạm vi

- Giảng viên mở khóa học nháp hoặc bị từ chối, chọn **Nội dung → Thêm bài học / Sửa bài học**. Có thể lưu văn bản, đường dẫn video riêng và VTT, YouTube hoặc nhiều liên kết HTTPS. Lưu bài lần đầu để có ID, sau đó sửa bài để tải PDF, PPTX hoặc DOCX tối đa 20 MB mỗi tệp.
- Học viên xem tài nguyên đã gắn vào bài. Admin mở từng bài trong màn hình duyệt để xem. Tệp dùng URL ký trong 120 giây. Mở liên kết hoặc tải tệp không tự hoàn thành bài học.
- Mã chính nằm trong `src/features/instructor`, `courses/services/authoring-service.ts`, `lessons`, `admin/admin-review-page.tsx` và `src/types/database.types.ts`. Giữ nguyên V5.1.5 và Auth đã phát hành. Không thêm khóa mẫu vào production.

## Kiểm tra local

| Kịch bản | Kết quả |
| --- | --- |
| Docker learnhub-v515-qa, hai Giảng viên, hai Học viên, một Admin và khách | PASS. RPC tạo bài chỉ có hai liên kết, sửa còn một, thêm YouTube, xóa hai tệp không còn gắn vào bài. Từ chối URL nguy hiểm, đường dẫn video sai, MIME không hợp lệ và giảng viên khác sửa hoặc upload. |
| Chrome headless | PASS. Sửa văn bản, tải và thay PDF trong form, lưu, đọc lại qua RPC. Admin mở chi tiết để duyệt. Học viên đã đăng ký thấy link và iframe, tải tệp hai lần. Hai màn hình soạn và học không tràn ngang tại 375 px tối, 768 và 1440 px sáng. |
| Phân quyền | PASS. Admin ký được tệp. Khách và học viên chưa đăng ký không ký được. Học viên khác không đọc được bài hay ký video riêng. Học viên đã đăng ký đọc được bài cũ, có quyền ký video và tiến độ vẫn bằng 0 sau khi tải tệp, tăng khi gọi complete_lesson. |
| Phạm vi dữ liệu thử | Dùng byte tổng hợp cho các định dạng để kiểm tra MIME, đường dẫn và quyền Storage. Không kiểm tra nội dung nhị phân bằng phần mềm Office hoặc phát video thật. Chặn YouTube trong Chrome QA. |
| Chưa chạy | NOT RUN phát video bên ngoài, chờ URL hết hạn, upload vượt 20 MB qua mạng, đăng nhập và thay đổi bài thật trên production. |

## Production

`supabase db query --read-only` và `supabase db push --dry-run` xác nhận project `goerbklmywzxizqyvann` đã có 18 migration, gồm `20261216000100`, RPC `save_lesson_content` và bucket riêng `lesson-files`. Không có migration chờ. Xem [nhật ký](PROGRESS.md) để đối chiếu bản phát hành và [hướng dẫn rollback](DEPLOYMENT.md) trước khi đổi artifact.
