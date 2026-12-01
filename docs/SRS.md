# LearnHub · Đặc tả yêu cầu phần mềm

Phase 01 · Mốc đặc tả để triển khai. Các mặc định cần duyệt nằm trong [nhật ký quyết định](DECISIONS.md). Mỗi ID dưới đây giữ nguyên qua [truy vết](REQUIREMENTS_TRACEABILITY.md) và [kế hoạch kiểm thử](TEST_PLAN.md).

## Mục tiêu và phạm vi

LearnHub giúp học viên tự học từ khóa miễn phí đã được kiểm duyệt, giúp giảng viên soạn nội dung trong phạm vi sở hữu, và giúp quản trị viên vận hành danh mục và luồng duyệt. MVP dùng giao diện tiếng Việt và bao gồm tài khoản, hồ sơ, catalog, ghi danh, bài học video hoặc văn bản, tiến độ, quiz single-choice, các dashboard cơ bản, trình biên tập khóa học và các công cụ quản trị trong backlog. Hoàn thành Must trước, sau đó bổ sung Should trong các phase portal tương ứng.

Thanh toán, livestream, chat, AI tutor, chứng chỉ, gamification, tải video dung lượng lớn, phiên bản song song cho khóa đã xuất bản, phân quyền tùy biến và xóa tài khoản nằm ngoài MVP. PWA chỉ cung cấp shell công khai và thông báo offline.

## Tác nhân và ma trận quyền

Ba vai trò được lưu trên server. **Student** học và xem dữ liệu cá nhân. **Instructor** soạn khóa và xem dữ liệu học tập phục vụ giảng dạy của khóa mình. **Admin** quản trị vai trò, danh mục và kiểm duyệt. Khách chưa đăng nhập là trạng thái truy cập công khai.

Mỗi dòng ma trận liệt kê quyền theo thứ tự **Khách / Student / Instructor / Admin**. Dấu **—** biểu thị từ chối. Phạm vi hàng và trường dữ liệu xem tại [ERD](ERD.md).

- **Catalog và chi tiết đã xuất bản** · đọc / đọc / đọc / đọc.
- **Hồ sơ cá nhân** · — / đọc, sửa tên mình / đọc, sửa tên mình / đọc, sửa tên mình.
- **Ghi danh** · — / tự ghi danh khóa miễn phí đã xuất bản / — / —.
- **Bài học, hoàn thành, quiz học viên** · — / khóa đã ghi danh còn phục vụ học viên / — / —.
- **Lịch sử điểm cá nhân** · — / đọc điểm của mình / — / —.
- **Soạn khóa, mục, bài, quiz và đáp án** · — / — / tạo và sửa bản nháp hoặc bị từ chối thuộc sở hữu, xóa bản nháp đủ điều kiện, gửi duyệt / —.
- **Học viên và kết quả theo khóa** · — / — / đọc tổng hợp và điểm trong khóa mình / —.
- **Hàng đợi và nội dung kiểm duyệt** · — / — / đọc trạng thái và lý do của khóa mình / đọc nội dung cần duyệt, duyệt hoặc từ chối, lưu trữ khóa đã xuất bản. Preview dùng bài học và câu hỏi/lựa chọn, kèm trạng thái hợp lệ của quiz.
- **Danh mục** · đọc danh mục có khóa đã xuất bản / như khách / đọc danh mục để gán khóa / tạo, sửa và xóa khi đủ điều kiện.
- **Người dùng, vai trò và số liệu hệ thống** · — / — / — / đọc danh sách và số liệu giới hạn, cấp hoặc thu hồi Instructor.

## Quy tắc nghiệp vụ

- **BR-01 · Tài khoản.** Đăng ký email và mật khẩu luôn gán Student, kể cả khi metadata gửi vai trò khác. Mỗi tài khoản có một vai trò hiện hành do DB quản lý. Profile chỉ sửa tên hiển thị. Khi đổi quyền, quyền cũ hết hiệu lực ở server ngay. Student được nâng thành Instructor tạm mất quyền portal học tập. Khi về Student, dữ liệu và quyền học theo ghi danh được khôi phục. Admin chỉ đổi Student ↔ Instructor trong portal. Admin do quy trình vận hành được ủy quyền cấp hoặc thu hồi và bảo vệ Admin cuối cùng.
- **BR-02 · Vòng đời khóa.** Instructor tạo `draft`, gửi `pending_review`, Admin chuyển thành `published` hoặc `rejected`. Khóa bị từ chối có lý do, tác giả có thể sửa và gửi lại. Mỗi lần gửi tăng mã vòng duyệt và khóa chỉnh sửa. Quyết định dựa trên vòng đang xem. Khóa đã xuất bản giữ nguyên metadata, bài và quiz đã duyệt. Muốn phát hành nội dung sửa, tạo khóa nháp mới rồi gửi duyệt từ đầu. Bản mới có ID riêng và không tự chuyển ghi danh. Chỉ xóa bản `draft` chưa từng gửi và không có lịch sử học tập. Admin có thể chuyển `published` thành `archived`. Khóa đã lưu trữ rời catalog và dừng ghi danh mới. Student đã ghi danh vẫn học, nộp quiz và xem điểm tại portal. Không mở lại khóa archived trong MVP. Thu hồi Instructor giữ nguyên dữ liệu và trạng thái khóa. Hàng đợi vẫn được Admin xử lý và người đang học giữ quyền theo ghi danh.
- **BR-03 · Nội dung.** Gửi duyệt cần tiêu đề, mô tả, danh mục, cấp độ và ít nhất một bài có văn bản hoặc video được phép. Bài video cần phụ đề cho lời thoại ghi sẵn và bản văn bản tương đương khi video truyền tải hướng dẫn trực quan cần thiết. Vị trí mục, bài, câu hỏi và lựa chọn xác định thứ tự. Các chỉnh sửa và chuyển trạng thái cùng dùng khóa giao dịch cấp khóa học. Quiz là tùy chọn. Quiz kèm khóa gửi duyệt phải có 1–50 câu, mỗi câu 2–6 lựa chọn và đúng một đáp án; ngưỡng đạt là số nguyên 0–100.
- **BR-04 · Ghi danh và tiến độ.** Chỉ Student tự ghi danh khóa miễn phí đã xuất bản. Cặp Student–khóa duy nhất. Các lần gửi trùng trả lại ghi danh cũ khi khóa vẫn mở ghi danh. Tiến độ bằng số bài đã hoàn thành thuộc khóa chia số bài học được của khóa × 100, làm tròn đến phần trăm nguyên. Không có bài thì trả 0%. Mỗi bài hoàn thành một lần theo thao tác chủ động và lưu khi tải lại. Học viên chỉ đọc bài cùng khóa ghi danh.
- **BR-05 · Quiz.** Mỗi câu chọn một đáp án và phải trả lời đủ trước khi nộp. Có thể làm lại bằng lượt mới. Server xác thực ghi danh và quan hệ quiz–câu hỏi–lựa chọn, tính `score = round(100 × correct / total, 2)`, ghi ngưỡng tại thời điểm nộp và xác định đạt khi điểm đã lưu ≥ ngưỡng. Lưu câu trả lời và kết quả cùng giao dịch. Cùng ID nộp và cùng tập lựa chọn trả về lượt trước. Cùng ID và tập khác trả xung đột. Học viên xem điểm, đạt/chưa đạt và thời gian trong lịch sử.
- **BR-06 · Danh mục và media.** Tên danh mục duy nhất sau khi bỏ khoảng trắng đầu/cuối và chuyển chữ thường. Xóa danh mục chỉ khi mọi trạng thái khóa đều không tham chiếu. Chỉ ảnh đại diện khóa thuộc nguồn công khai đã cho phép. Video lưu riêng tư và cấp URL ngắn hạn theo quyền sở hữu, quyền duyệt hoặc ghi danh hiện tại. Video và phụ đề có đường dẫn riêng cho từng phiên bản. Giữ nguyên tệp được tham chiếu từ khi gửi duyệt đến hết vòng đời bản published hoặc archived. Muốn thay tệp phải dùng đường dẫn mới trong bản được phép chỉnh sửa và gửi duyệt.

## Yêu cầu chức năng và user stories Must (P0)

### AUTH-01 · Đăng ký, đăng nhập và đăng xuất

**Actor và luồng.** Khách tạo tài khoản, xác nhận email nếu cần, đăng nhập, vào khu vực theo vai trò rồi đăng xuất. Màn hình `/register`, `/login`, `/auth/callback` và menu tài khoản. Supabase Auth lưu danh tính; server cấp profile Student và profile cá nhân xác định menu. Khách chỉ dùng endpoint Auth công khai, profile cần session.

- **Given** email mới và yêu cầu xác nhận email **When** đăng ký thành công **Then** tài khoản nhận Student, UI yêu cầu kiểm tra email và portal chờ session hợp lệ.
- **Given** session hợp lệ **When** tải lại route được phép rồi đăng xuất **Then** route giữ được sau tải lại; đăng xuất xóa trạng thái riêng và yêu cầu đăng nhập khi quay lại.
- **Given** đích chuyển hướng ngoài site hoặc sai quyền **When** đăng nhập **Then** điều hướng về dashboard đúng vai trò; truy cập trực tiếp nhóm khác hiển thị 403.

### AUTH-02 · Quản lý hồ sơ

**Actor và luồng.** Người đã đăng nhập mở `/profile`, sửa tên hiển thị và lưu. Dữ liệu thuộc `profiles`, chỉ bản ghi của chính mình và trường tên được sửa.

- **Given** tên hợp lệ **When** lưu và tải lại **Then** tên mới hiển thị.
- **Given** tên rỗng hoặc request sửa role/ID **When** gửi **Then** form báo lỗi hoặc server từ chối và dữ liệu giữ nguyên.

### PUB-01 · Tìm và lọc khóa học

**Actor và luồng.** Mọi người mở `/` hoặc `/courses`, tìm theo tiêu đề, lọc danh mục/cấp độ, sắp xếp và phân trang. API đọc projection published của courses/categories; chỉ trạng thái công khai được trả.

- **Given** dữ liệu ở nhiều trạng thái và danh mục **When** lọc và chia sẻ URL **Then** mở URL khác cho cùng tập lọc và chỉ hiển thị khóa published theo thứ tự ổn định.
- **Given** kết quả rỗng hoặc lỗi mạng **When** tải danh sách **Then** UI lần lượt hiển thị xóa lọc hoặc thử lại.

### PUB-02 · Xem chi tiết và hành động ghi danh

**Actor và luồng.** Mọi người mở `/courses/:courseId` để xem metadata, tiêu đề mục và bài, thời lượng và CTA. Dữ liệu công khai chỉ là projection; trạng thái ghi danh đọc riêng bằng session Student.

- **Given** khóa published và khách **When** mở chi tiết rồi chọn ghi danh **Then** metadata xuất hiện, CTA dẫn đăng nhập và payload công khai chỉ chứa metadata.
- **Given** ID khóa draft, pending hoặc rejected **When** mở route công khai **Then** trả 404. Hành vi của khóa archived được kiểm tra riêng khi triển khai Should.

### STU-01 · Ghi danh và tìm khóa đã đăng ký

**Actor và luồng.** Student chọn ghi danh tại chi tiết rồi vào `/student/dashboard` hoặc `/student/my-courses`. Server tạo `enrollments` theo danh tính hiện tại; dashboard đọc số khóa, khóa tiếp tục và kết quả gần đây của chính mình.

- **Given** Student và khóa published miễn phí **When** gửi hai lần đồng thời **Then** chỉ có một ghi danh và hai lần thành công cùng trả ID nếu khóa còn mở.
- **Given** khóa chưa xuất bản hoặc Student B không có ghi danh của Student A **When** gửi yêu cầu ghi danh khóa đó hoặc đọc ghi danh của A **Then** server từ chối thao tác tương ứng và giữ nguyên dữ liệu. Tranh chấp với thao tác archive thuộc Should.

### STU-02 · Học và lưu tiến độ

**Actor và luồng.** Student đã ghi danh mở `/learn/:courseId/:lessonId`, phát video/đọc bài, chọn bài và đánh dấu hoàn thành. Server kiểm tra lesson thuộc khóa, enrollment và trạng thái, sau đó ghi `lesson_progress`.

- **Given** khóa đã ghi danh có hai bài **When** hoàn thành một bài hai lần và tải lại **Then** chỉ một dòng completion và thanh tiến độ hiển thị 50%.
- **Given** bài ở khóa khác hoặc Student chưa ghi danh **When** mở URL hoặc gửi hoàn thành **Then** dữ liệu bài, video và tiến độ được bảo vệ. Phép tính với khóa rỗng trả 0%.

### STU-03 · Nộp quiz và xem kết quả

**Actor và luồng.** Student đủ quyền vào `/quiz/:quizId`, chọn đáp án, xác nhận nộp và xem `/student/results`. Server đọc khóa bí mật để chấm, ghi attempts/answers và trả kết quả cho người nộp.

- **Given** quiz 4 câu có ngưỡng 75 **When** nộp 3 câu đúng và 1 câu sai **Then** kết quả lưu 75.00, đạt, và còn sau tải lại. Payload học viên chỉ chứa câu hỏi/lựa chọn và kết quả cho phép.
- **Given** thiếu câu, option thuộc câu khác, hoặc ID nộp bị dùng cho payload khác **When** gửi **Then** trả lỗi và không phát sinh lượt mới. Gửi lại payload tương đương với cùng ID trả cùng lượt.

### INS-01 · Quản lý khóa sở hữu

**Actor và luồng.** Instructor mở dashboard, danh sách hoặc `/instructor/courses/create`, tạo khóa rồi sửa/xóa bản nháp đủ điều kiện ở `/instructor/courses/:courseId/edit`. Server gán owner, kiểm tra trạng thái, giới hạn dashboard theo khóa sở hữu.

- **Given** Instructor A có bản nháp hợp lệ chưa gửi **When** sửa rồi xác nhận xóa **Then** cập nhật lưu thành công và bản nháp được xóa.
- **Given** Instructor B hoặc khóa đang chờ duyệt/đã xuất bản **When** thử cập nhật hoặc xóa trực tiếp **Then** server từ chối theo owner hoặc trạng thái.

### INS-02 · Soạn mục, bài học và quiz

**Actor và luồng.** Instructor dùng tab Nội dung và Quiz trong editor để tạo, đọc, sửa, xóa và sắp xếp mục/bài của bản editable, rồi soạn quiz với câu, lựa chọn và một đáp án. Khóa, thứ tự, quan hệ con và answer keys riêng tư được kiểm tra phía server.

- **Given** khóa editable của mình **When** lưu bài và quiz có lựa chọn đúng **Then** editor tải lại đúng thứ tự và một đáp án đúng cho mỗi câu.
- **Given** option từ quiz khác hoặc Instructor không sở hữu **When** lưu hoặc đọc đáp án **Then** thao tác bị từ chối và các thay đổi dở dang không được lưu.

### INS-03 · Gửi khóa để duyệt

**Actor và luồng.** Instructor kiểm tra sẵn sàng ở editor rồi chọn gửi. RPC kiểm tra owner, đầy đủ nội dung và trạng thái, tạo vòng duyệt mới và cập nhật `courses`.

- **Given** khóa draft hoặc rejected có metadata, bài hợp lệ và quiz hợp lệ nếu có **When** gửi **Then** khóa vào pending với vòng mới; editor chuyển sang chỉ đọc.
- **Given** thiếu bài hoặc quiz lỗi **When** gửi **Then** UI hiển thị lỗi sửa được và khóa giữ trạng thái hiện tại.

### ADM-02 · Duyệt hoặc từ chối khóa

**Actor và luồng.** Admin dùng `/admin/courses` và `/admin/courses/:courseId` để đọc preview, duyệt hoặc từ chối qua RPC cho đúng vòng. `courses` lưu trạng thái hiện hành, `course_reviews` lưu lịch sử.

- **Given** khóa đang chờ và đúng vòng **When** Admin duyệt **Then** khóa xuất hiện ở catalog và lịch sử lưu quyết định.
- **Given** một lượt từ chối có lý do hoặc hai thao tác cạnh tranh **When** các quyết định tới server **Then** chỉ một quyết định cho vòng đó được ghi; nếu từ chối, Instructor thấy lý do và có thể sửa/gửi lại. Từ chối thiếu lý do hoặc gọi từ vai trò khác không đổi trạng thái.

## Backlog

- **Must · P0.** AUTH-01, AUTH-02, PUB-01, PUB-02, STU-01, STU-02, STU-03, INS-01, INS-02, INS-03, ADM-02. Dashboard Student và Instructor gồm các số đếm và liên kết thuộc phạm vi của STU-01 và INS-01.
- **Should · MVP sau P0.** INS-04 xem học viên và điểm của khóa sở hữu. ADM-01 tìm người dùng và cấp/thu hồi Instructor. ADM-03 CRUD danh mục. ADM-04 dashboard Admin với số đếm và Recharts. Lưu trữ khóa của BR-02 thuộc ADM-02 ở mức Should. Local seed cung cấp danh mục, Instructor và Admin để các luồng P0 chạy trước.
- **Could.** Avatar, khôi phục mật khẩu khi email redirects đã được cấu hình, tìm kiếm nâng cao và biểu đồ bổ sung. Quy trình thêm phiên bản live, thanh toán và các tính năng ngoài MVP cần quyết định phạm vi riêng.

## Luồng và trường hợp biên

- **Xuất bản đến học tập.** Instructor tạo và soạn → gửi vòng duyệt → Admin duyệt → Student tìm khóa → ghi danh → học → xác nhận nộp quiz → xem kết quả. Nhánh từ chối trả lý do về editor và tạo vòng mới khi gửi lại.
- **Phiên hết hạn hoặc thay đổi quyền.** Dừng hiển thị dữ liệu riêng, xác định lại profile/quyền và hủy query cũ. Người dùng đăng nhập lại nếu hết phiên. Server kiểm tra quyền hiện tại dù UI đang dùng dữ liệu cũ.
- **Đồng thời và mất mạng.** Khi chưa rõ kết quả nộp quiz và biểu mẫu còn mở, giữ nguyên ID và tập lựa chọn để thử lại. Nếu đã rời biểu mẫu, xem lịch sử trước khi bắt đầu lượt mới. Với ghi danh hoặc hoàn thành, truy vấn lại trạng thái chuẩn. Quyết định duyệt cũ không áp dụng cho vòng mới. Không hiển thị thành công trước khi server xác nhận.
- **Dữ liệu lỗi.** Route sai định dạng ID, tài nguyên ngoài phạm vi hoặc cặp khóa/bài sai hiển thị 404. Phiên hợp lệ vào nhóm route sai vai trò hiển thị 403. Video hết hạn có thao tác tải nguồn mới. Quiz rỗng chặn nộp và báo chưa khả dụng.

## Yêu cầu phi chức năng

- **NFR-01 · Quyền và riêng tư.** RLS và grants trên tài nguyên ứng dụng; kiểm tra server cho mọi RPC nhạy cảm. Không phát đáp án cho Student, cho phép ghi điểm từ client, nhúng secret vào app, hoặc cache API riêng trong Service Worker. Xóa cache riêng theo tài khoản khi thoát/đổi quyền. Truy vết tại SEC-01–04.
- **NFR-02 · Tiếp cận và hiển thị.** Tiếng Việt, Indigo `#4F46E5`, đáp ứng 375/768/1440 px và thao tác bằng bàn phím. Mục tiêu WCAG 2.2 AA các luồng chính, với QA cho focus, nhãn, contrast, video và fallback đồ thị. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- **NFR-03 · Tin cậy và hiệu năng.** Phân trang server, sắp xếp ổn định, trạng thái tải/lỗi/rỗng rõ, retry an toàn cho thao tác trùng, tải route hợp lý và đo bản build sản xuất ở Phase 10. Dữ liệu thật hoặc local seed được ghi rõ môi trường.
- **NFR-04 · Duy trì và kiểm chứng.** Kiến trúc feature-based, TypeScript strict, kiểm tra lint, format, typecheck, test và build khi có script. Dùng migrations và bộ kiểm thử quyền với tài khoản tách biệt. Các mục đo chưa chạy vẫn là NOT RUN.
