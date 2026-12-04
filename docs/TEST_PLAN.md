# LearnHub · Kế hoạch kiểm thử

Phase 01 xác định kịch bản. Kết quả chạy và giới hạn kiểm tra được ghi trong [báo cáo Phase 10](TEST_REPORT.md). Quyền và hành vi chuẩn nằm trong [SRS](SRS.md), [API](API_CONTRACT.md) và [ERD](ERD.md).

## Môi trường và dữ liệu

- Vitest + React Testing Library cho validation, URL filters, state, guard, component và chuyển hướng. Dùng fixture tách riêng, thể hiện cả loading, rỗng, lỗi và thành công. Mock frontend chỉ chứng minh hành vi UI.
- Supabase local apply migration và seed Auth bằng cơ chế chính thức. Dùng khách, Student A/B, Instructor A/B và Admin. Tạo khóa của hai chủ ở trạng thái draft/pending/rejected/published, danh mục có và không có tham chiếu, ghi danh riêng, video mẫu riêng tư và quiz có kết quả dự kiến từ fixture nội bộ. Bổ sung khóa archived cho ca Should. Các actor thử SDK/RPC bằng quyền thật. Khóa quản trị chỉ dùng cho thiết lập test, cất khỏi client và log.
- Browser ở 375/768/1440 px cho điều hướng, video, responsive và accessibility. Dùng hai phiên độc lập cho tài khoản A/B. Dùng production build cho smoke test, đánh giá PWA và đo hiệu năng.

## Tiêu chí P0 và kịch bản

- **T01 · AUTH-01 · RTL và Supabase.** Đăng ký có xác nhận, gửi role ngoài form vẫn là Student, đăng nhập sai báo lỗi, tải lại role đúng và đăng xuất/đổi tài khoản xóa trạng thái riêng. Giữ một request riêng của A đang chờ rồi đăng xuất và mở cùng route bằng B. Phản hồi đến muộn của A không được đưa dữ liệu, trạng thái form hoặc URL media của A trở lại. Truy cập route sai quyền trả 403, đích bên ngoài bị bỏ qua.
- **T02 · AUTH-02 · RTL và API.** Lưu tên phù hợp, tải lại giữ tên, input rỗng có lỗi có thể đọc, caller không sửa profile người khác hoặc role của mình bằng API.
- **T03 · PUB-01 · RTL và API.** Lọc kết hợp từ URL, đổi trang, truy vấn có tiêu đề trùng, cùng dữ liệu cho thứ tự ổn định và total sau lọc, trang vượt phạm vi rỗng. Khách chỉ thấy published.
- **T04 · PUB-02 · API và browser.** Refresh deep link trực tiếp, kiểm tra CTA cho khách và Student. Payload public không chứa nội dung bài/video/quiz. Draft, pending và rejected cho 404.
- **T05 · STU-01 · Supabase và browser.** Hai request ghi danh song song chỉ có một dòng và trả cùng ID. Dashboard hiện khóa, Student B không thấy ghi danh A. Student không thể ghi danh khóa chưa xuất bản.
- **T06 · STU-02 · Unit, Supabase và browser.** 0/0 thành 0%; ghi một bài trong hai bài cho 50%; reload, replay và completion song song giữ dòng gốc. Truy xuất sai cặp course/lesson bị từ chối. Student ngoài khóa không lấy được body và signed URL, phiên hợp lệ xin URL mới khi đã hết hạn.
- **T07 · STU-03 · RTL và Supabase.** Quiz 4 câu ngưỡng 75, chọn đúng 3 câu đạt 75.00. Thiếu hoặc trùng câu và option sai quan hệ trả VALIDATION trong quiz được phép. Client không được ghi score trực tiếp. Attempt và answers không lưu dở khi lỗi. Hai lần nộp song song cùng tập nhưng thứ tự khác trả cùng attempt. Khi server đã ghi nhưng phản hồi bị mất, thử lại từ biểu mẫu cùng ID và tập chọn trả lượt đã lưu. Cùng ID khác tập trả 409, ID mới tạo lượt mới. Student B không lấy được kết quả A. Payload UI và API trước/sau nộp không chứa key.
- **T08 · INS-01 · RTL và Supabase.** Instructor A tạo, sửa, tìm, xóa draft chưa gửi; dashboard giới hạn owner. Instructor B bị từ chối qua API. Draft không thể xóa nếu không đáp ứng điều kiện; pending/published không sửa được.
- **T09 · INS-02 · RTL và Supabase.** Lưu và đổi thứ tự mục/bài đầy đủ, không cho trùng/thiếu ID khi reorder. Xóa mục có bài yêu cầu xác nhận. Lưu quiz một đáp án/câu thành công; option/câu thuộc cây khác, học viên, Admin và Instructor khác không lấy được keys qua editor. Nếu quiz update lỗi, không có dữ liệu con lưu dở.
- **T10 · INS-03 · Supabase và browser.** Draft/rejected hợp lệ gửi tạo vòng, từ chối nội dung thiếu hoặc quiz sai. Chỉnh sửa cạnh tranh với submit phải xảy ra trước khi khóa vòng hoặc bị từ chối sau đó. Kiểm tra client không thể ghi đè tệp video/phụ đề, luồng cấp tệp từ chối sửa/xóa object đang tham chiếu sau khi khóa được gửi hoặc duyệt, và tệp mới có đường dẫn riêng.
- **T11 · ADM-02 · Supabase và browser.** Admin xem rounds và preview, có lý do khi reject, gửi lại tạo vòng mới. Quyết định cũ/tranh chấp không sửa vòng hiện hành. Approve làm khóa xuất hiện ở catalog. Student/Instructor không tự publish hoặc gọi preview Admin.

## Kịch bản MVP mở rộng

- **T12 · INS-04.** Instructor xem tiến độ/kết quả khóa mình, giới hạn tên và dữ liệu cần thiết. Tài khoản khác hoặc role đã thu hồi không thể xem ngay cả khi giữ phiên cũ.
- **T13 · ADM-01.** Dùng Admin tìm và lọc giảng viên, khóa rồi mở khóa tài khoản ngoài Admin. Xác minh JWT cũ bị chặn sau khi khóa, role và dữ liệu giữ nguyên khi mở khóa, tài khoản Admin được bảo vệ, Student/Instructor bị từ chối và các role API không gọi được RPC đổi role V1.
- **T14 · ADM-03.** CRUD danh mục, tên tương đương sau trim và lowercase báo xung đột. Danh mục có khóa archived cũng không xóa được.
- **T15 · ADM-04.** So sánh tổng hợp với dữ liệu seed, vai trò khác không đọc được số hệ thống; biểu đồ có nội dung đọc được.
- **T16 · ADM-02.** Chỉ Admin lưu trữ published. Catalog bỏ khóa và chi tiết công khai trả 404. Khi archive tranh chấp với enroll, nếu archive thắng thì từ chối ghi danh mới. Ghi danh đã lưu tiếp tục học và nộp quiz. Khóa tài khoản tác giả không đổi trạng thái khóa học hoặc dữ liệu học.

## Kiểm tra xuyên suốt và bằng chứng

- **T17 · E2E.** Instructor tạo → thêm mục, bài và quiz → gửi → Admin duyệt → Student tìm và ghi danh → học/hoàn thành → nộp quiz → tải lại kết quả. Nhánh reject → sửa → gửi lại. Theo dõi T01–T11 bằng [register truy vết](REQUIREMENTS_TRACEABILITY.md).
- **T18 · Accessibility/responsive.** Kiểm tra bàn phím, focus, dialog, live region, contrast, phụ đề và nội dung thay thế. Kiểm tra 375/768/1440 px và reflow ở 320 CSS px tương đương (1280 px tại zoom 400%). Nội dung và thao tác vẫn dùng được, vùng cuộn ngang chỉ dành cho dữ liệu cần trình bày hai chiều, và thanh cố định không che hoàn toàn focus. Kiểm tra 403/loading không lóe dữ liệu riêng. Chạy công cụ tự động nếu có và kiểm tra tay phần còn lại.
- **T19 · Hiệu năng và phân phối.** Ghi điều kiện đo, bundle size, LCP/CLS/TBT, INP nếu có field data. Kiểm tra deep link dưới Docker/Vercel khi được phép. Sau dùng tài khoản, media và quiz, kiểm tra Cache Storage chỉ có shell/tài sản public và offline không hiển thị dữ liệu riêng. Xác minh cập nhật Service Worker và đổi tài khoản.
- Phase 02 trở đi chạy `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test` và `npm run build` khi setup xong. Phase 04 xác minh trên database/API thật ở local. Phase 10 tổng hợp test report và performance report; Phase 11–12 bổ sung release checks thực tế.
- Đánh dấu PASS khi có kết quả quan sát hoặc log và expected khớp actual. Ghi FAIL kèm bước tái lập, BLOCKED kèm phụ thuộc đã xác định, NOT RUN khi chưa có triển khai hoặc chưa chạy. Báo rõ commit hoặc trạng thái workspace, lệnh, phiên bản môi trường, thời điểm và link bằng chứng. Trước bàn giao, các ca Must phải pass, lỗi nghiêm trọng được xử lý và mọi mục phụ thuộc môi trường có trạng thái thật.
