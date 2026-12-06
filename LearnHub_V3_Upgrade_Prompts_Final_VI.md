# LearnHub / Learn365 V3 — Nâng cấp bằng Vibe Coding (OTP gốc của Supabase)

## Prompt tổng thể — đọc trước khi triển khai

Hãy đóng vai trò kỹ sư React/TypeScript cấp cao, nhà thiết kế UI/UX, kỹ sư bảo mật Supabase và kỹ sư QA. Nâng cấp repository LearnHub/Learn365 HIỆN CÓ. Không khởi tạo dự án thay thế, tự ý đổi tên sản phẩm hoặc xóa chức năng/dữ liệu hiện tại. Giữ nguyên V1/V2, React + TypeScript + Vite, React Router, TanStack Query, Zustand, Tailwind/shadcn, Supabase và các thư viện thực tế đã cài đặt, trừ khi có vấn đề tương thích đã được xác minh cần thay đổi. Trước tiên, kiểm tra git status, AGENTS.md, tài liệu, migration, xác thực, route, hồ sơ, RLS, storage, service worker, script kiểm thử và quy tắc Fe_skill. Tham khảo https://github.com/Yiben633/Fe_skill, đọc các file thực tế liên quan và ghi lại đường dẫn/commit SHA; không tự bịa quy tắc thiết kế. Bảo toàn các thay đổi cục bộ hiện có. Không push, deploy, chạy migration production, gửi email thật hàng loạt hoặc thay đổi cấu hình từ xa khi chưa được phép. Sử dụng giao diện tiếng Việt và định danh trong code bằng tiếng Anh. Mọi chức năng phải hoạt động thực tế, không giả lập thành công. Sử dụng TypeScript strict, module theo kiến trúc feature-based, component tái sử dụng, khả năng tiếp cận, giao diện responsive và các trạng thái đang tải/lỗi/rỗng có ý nghĩa.

Đặc tả V3 hợp nhất này chỉ thay thế V2 tại những điểm được nêu rõ: trang đăng ký công khai cho cả ba vai trò; xác nhận email tạo phiên đăng nhập thật và điều hướng đúng portal; nền động trên các route đã đăng nhập; hồ sơ chi tiết, có thể chỉnh sửa theo vai trò; tải ảnh đại diện; OTP email xác thực lại gốc của Supabase (mục tiêu 6 chữ số, đối chiếu với cấu hình nhà cung cấp thực tế) để đổi mật khẩu khi đang đăng nhập, cùng cơ chế khôi phục mật khẩu gốc. Giữ một trang đăng nhập chung và không có bộ chuyển vai trò. Quản trị viên gốc vẫn là tài khoản đã xác minh, được cấp quyền an toàn ADMIN_EMAIL; không tạo mật khẩu mặc định hoặc cấp quyền dựa trên so khớp chuỗi email. Đăng ký Admin công khai nghĩa là công khai gửi yêu cầu, KHÔNG phải cấp ngay quyền quản trị. Vai trò và dữ liệu hiện có phải được bảo toàn. Báo cáo yêu cầu chưa đáp ứng thay vì làm suy yếu bảo mật.

Thực hiện U10–U17 theo thứ tự. Với mỗi giai đoạn: kiểm tra hiện trạng, xác định file bị tác động, triển khai, thực sự chạy lint/typecheck/test/build, sửa lỗi liên quan, ghi PASS/FAIL/NOT RUN và trở ngại vào docs/PROGRESS.md và docs/V3_TEST_REPORT.md. Dừng ở cuối từng giai đoạn trừ khi được yêu cầu rõ ràng tiếp tục. Không tuyên bố đã đọc repository hoặc kiểm thử đã đạt nếu chưa thực hiện. Nếu không truy cập được backend hoặc Fe_skill, ghi nhận và chỉ tiếp tục các công việc độc lập an toàn.

## U10 — Rà soát và lập kế hoạch migration

- Kiểm tra các route hiện tại, cấp vai trò lúc đăng ký, xác nhận email, provider xác thực/phiên đăng nhập, bảng hồ sơ, RLS, storage, cấp quyền Admin, theme và layout. Xác định phiên bản SDK Supabase thực tế và luồng xác thực đã cấu hình (implicit/PKCE/token-hash). Tìm tài liệu V2 và nguồn tham khảo thiết kế.
- Tạo docs/V3_PLAN.md, docs/V3_AUTH_FLOW.md, docs/V3_PROFILE_SCHEMA.md, docs/V3_SECURITY.md. Bao gồm schema hiện tại thực tế, migration bổ sung đề xuất, kế hoạch tương thích/điền dữ liệu cũ, hoàn tác và ma trận kiểm thử.
- Không thiết kế migration phá hủy dữ liệu. Giữ UUID xác thực ổn định, tham chiếu quyền sở hữu, đăng ký khóa học, bài kiểm tra, bài giảng, phê duyệt và cài đặt hiện tại. Chỉ điền lại vai trò đã được chứng minh. Vai trò không xác định phải bị chặn, tuyệt đối không mặc định thành Admin. Giữ một vai trò cho mỗi người dùng. Ghi nhận tên sản phẩm và giữ nhận diện hiện tại.
- Xác định các cấu hình production cần chủ sở hữu thao tác, gồm người gửi SMTP, danh sách miền được phép, bảo mật mật khẩu, storage và bí mật môi trường. Không xuất thông tin xác thực bí mật.

**Tiêu chí nghiệm thu:** Kế hoạch dựa trên file thực tế; ghi nhận rủi ro migration và bảo mật; không sửa đổi ngoài phạm vi.

## U11 — Đăng ký công khai cho Student, Instructor, Admin

Route: /register (ba liên kết đăng ký riêng biệt), /register/student, /register/instructor, /register/admin, /login (một trang đăng nhập chung), /auth/check-email, /auth/confirm (hoặc route tương đương hiện có), /auth/pending-approval, /403, /account-blocked.

- Form Student: họ tên, Gmail, mật khẩu, xác nhận mật khẩu, trường học, mã học viên và trình độ (tùy chọn); checkbox điều khoản. Form Instructor: họ tên, Gmail, mật khẩu, xác nhận mật khẩu, đơn vị công tác, chuyên môn, giới thiệu ngắn (tùy chọn); điều khoản. Form Admin: email, mật khẩu, xác nhận mật khẩu, điều khoản; không thêm trường hồ sơ không cần thiết. Mật khẩu là của LearnHub, không phải Gmail.
- Sử dụng React Hook Form + Zod, hiện/ẩn mật khẩu, lỗi theo trường, trạng thái gửi form, label có khả năng tiếp cận, autocomplete, tương thích trình quản lý mật khẩu, thiết kế responsive. Giữ chính sách email hiện tại (nếu bắt buộc chỉ Gmail, kiểm tra chính xác domain ở cả backend và frontend); chuẩn hóa theo nhà cung cấp, không nâng quyền dựa trên bí danh email. Ngăn đăng ký trùng giữa các vai trò mà không tiết lộ tài khoản có tồn tại hay không. Không ghi đè vai trò khi đăng ký lại. Dữ liệu nhập công khai chỉ được chỉ định vai trò yêu cầu, không phải quyền có hiệu lực.
- Lưu vai trò có hiệu lực trong bảng được bảo vệ hoặc claim đáng tin cậy do máy chủ quản lý; tách requested_role và trạng thái/phê duyệt. Giữ nguyên Student và Instructor hiện có. Student/Instructor đã xác minh được vào portal tương ứng; giữ cơ chế kiểm duyệt khóa học.
- Với yêu cầu Admin: tạo tài khoản chờ duyệt đã xác minh nhưng KHÔNG có quyền Admin, không truy cập dữ liệu quản trị và không thể tự nâng quyền. Admin hiện có, được xác thực và cấp quyền an toàn, xem xét duyệt/từ chối qua thao tác chỉ thực hiện phía máy chủ, có nhật ký kiểm toán. Khi duyệt, gắn vai trò với UUID đã xác thực và email đã xác minh; người đang chờ duyệt không thể chỉnh trạng thái phê duyệt. Chỉ vào dashboard Admin sau khi được duyệt. Ngăn đăng ký công khai chiếm địa chỉ quản trị viên gốc dành riêng; nếu đã cấp tài khoản thì giữ nguyên. Việc cấp quyền quản trị gốc do người vận hành có thẩm quyền thực hiện, không dựa vào metadata đăng ký hoặc chỉ so sánh email. Bảo vệ endpoint phê duyệt bằng RLS/kiểm tra phía máy chủ và ưu tiên MFA/xác thực lại. Không tự động nâng quyền từ đăng ký công khai kể cả khi request body ghi admin.
- Thêm trang chờ duyệt hiển thị trạng thái, nút làm mới và đăng xuất. Người bị từ chối nhận thông báo rõ ràng và hướng hỗ trợ, không được truy cập. Tài khoản bị khóa phải bị từ chối theo nguyên tắc fail closed.
- Thêm CAPTCHA/giới hạn tần suất nếu được hỗ trợ; kiểm tra mọi quy tắc bảo mật tại máy chủ/CSDL, không chỉ frontend.

**Tiêu chí nghiệm thu:** Cả ba form đều truy cập được khi chưa đăng nhập; trang đăng nhập không có bộ chọn vai trò; Student/Instructor không thể tự nâng quyền; Admin chờ duyệt không có quyền đặc biệt; đăng ký trùng không thay đổi vai trò cũ; Admin hiện tại vẫn hoạt động.

## U12 — Xác nhận email và tự động vào đúng portal

- Giữ Confirm Email bật. Sau đăng ký hiển thị trang check-email với email đã che bớt, thời gian chờ gửi lại, hướng dẫn đổi email/bắt đầu lại, không tạo phiên đăng nhập quá sớm. Gửi email tiếng Việt mang thương hiệu qua SMTP Supabase đã cấu hình. Khi gửi production thực tế, sử dụng custom SMTP và người gửi đã xác minh; chỉ ghi log trạng thái không nhạy cảm của nhà cung cấp. Kiểm thử bằng Mailpit cục bộ hoặc hộp thư thật được phép sử dụng.
- Triển khai một callback xác nhận phù hợp SDK đã cài và luồng xác thực thực tế. Với template token-hash, kiểm tra type được phép cho đăng ký và gọi verifyOtp với token_hash; với callback mã PKCE dùng exchangeCodeForSession; với implicit flow dùng cơ chế phát hiện phiên được SDK hỗ trợ. Không trộn hoặc chạy nhiều phương thức một cách mù quáng. Production dùng URL chuyển hướng HTTPS tuyệt đối nằm trong danh sách cho phép; development cho phép localhost. Cân nhắc luồng token-hash khi mở email bằng trình duyệt/thiết bị khác và kiểm thử rõ ràng. Không lưu/ghi log token xác nhận hay đưa token vào analytics/referrer; làm sạch URL ngay sau khi dùng, đặt no-referrer và tránh tài nguyên bên thứ ba trên callback. Xử lý trình quét liên kết, link hết hạn/đã dùng bằng gửi lại an toàn và phương án dự phòng; không giả tạo session. Nếu trình quét email dùng link trước người dùng, ghi nhận cách giảm thiểu/trang xác nhận trung gian rõ ràng nếu cần.
- Sau khi xác minh token thành công và tạo phiên thực tế, xác thực người dùng với nhà cung cấp, kiểm tra email_confirmed_at, truy vấn vai trò/trạng thái đáng tin cậy, rồi điều hướng bằng replace tới /student/dashboard, /instructor/dashboard hoặc /admin/dashboard (chỉ Admin đã duyệt). Admin chờ duyệt -> /auth/pending-approval. Vai trò không hợp lệ -> /403, bị khóa -> /account-blocked. Không yêu cầu đăng nhập thủ công lần nữa khi xác nhận hợp lệ đã tạo được phiên sử dụng được. Nếu callback không tạo được phiên, nêu lý do và cho phép quay về đăng nhập; không bỏ qua xác thực.
- Sử dụng máy trạng thái xử lý xác thực chung: booting, unauthenticated, verifying, authenticated, pending, blocked, error. Tránh vòng lặp điều hướng và hiển thị thoáng qua dashboard trước khi xác định vai trò. Trang đăng nhập chung dùng cùng bộ xử lý route. Xử lý refresh, nhiều tab, đổi tài khoản, đăng xuất, phiên hết hạn, callback trùng và nút quay lại. Xóa cache riêng tư TanStack Query khi đổi danh tính và đăng xuất; PWA không cache nội dung riêng tư.
- Callback không chấp nhận next URL tùy ý, vai trò do người dùng cung cấp hoặc đích chuyển hướng không đáng tin cậy. Ngăn login CSRF/nhầm lẫn phiên khi tài khoản khác đang đăng nhập; xác minh danh tính thực tế và xử lý rõ ràng trường hợp không khớp. Giữ callback đặt lại mật khẩu và đổi email cho mục đích riêng.

**Tiêu chí nghiệm thu:** Link đăng ký hợp lệ đăng nhập người dùng và đưa đến route đúng mà không nhập lại mật khẩu; Admin chưa duyệt vào trang chờ; link hết hạn/đã dùng/không hợp lệ không cấp quyền; không lặp điều hướng hoặc hiện dữ liệu tài khoản cũ. Gửi email thật đánh dấu NOT RUN cho tới khi kiểm thử.

## U13 — Nền động cho toàn bộ giao diện đã đăng nhập

- Đọc quy tắc thiết kế Fe_skill thực tế. Tạo một component AuthenticatedBackground / AnimatedBackground dùng chung, gắn trong khung từng portal đã xác thực (StudentLayout, InstructorLayout, AdminLayout), không tạo một animation cho mỗi trang. Dùng design token và theme hiện có. Nền nằm sau sidebar, header, dashboard, trang khóa học, hồ sơ/cài đặt và màn hình học. Không đổi trang công khai/xác thực trừ khi hành vi hiện tại yêu cầu. Dùng lớp fixed inset:0 ổn định; isolation ở cha, phân lớp z-index, pointer-events:none, aria-hidden. Không để z-index âm thoát khỏi lớp; không chặn điều khiển, dropdown, modal, sidebar hay focus. Dùng CSS gradient mesh, ánh sáng trôi chậm, hạt thưa hoặc WebM cục bộ nhẹ đã tối ưu nếu tài nguyên và hiệu năng cho phép. Không hotlink GIF ngẫu nhiên; không script ngoài, âm thanh tự phát hoặc tài nguyên có bản quyền chưa được phép. Mặc định không dùng video toàn màn hình nặng.
- Phong cách riêng theo vai trò: Student gradient xanh dương/indigo nhẹ và hạt chuyển động dịu; Instructor teal/emerald và gradient chuyển động êm; Admin slate/navy với lưới/ánh sáng xanh tinh tế. Giữ thương hiệu LearnHub chung. Đảm bảo chữ dễ đọc, bề mặt đục cho bảng/form/trình phát video, viền focus và độ tương phản. Dùng hiệu ứng kính mờ tiết chế nếu Fe_skill cho phép; dùng bề mặt đục dự phòng nếu blur tốn tài nguyên.
- Hỗ trợ prefers-reduced-motion và cài đặt bật/tắt Animation, mặc định tắt nếu người dùng giảm chuyển động; lưu tùy chọn an toàn theo người dùng/thiết bị. Tạm dừng khi tài liệu bị ẩn, tránh React re-render liên tục. Không nhấp nháy, hiệu ứng mạnh hay quá nhiều node DOM. Mobile tiết kiệm năng lượng dùng gradient tĩnh dự phòng. Ưu tiên animation transform/opacity khi phù hợp; kiểm tra DevTools và kích thước viewport thực. Giữ đồng nhất theme sáng/tối.
- Module gợi ý (điều chỉnh theo repo): components/common/AnimatedBackground.tsx, components/common/AnimatedBackground.css, hooks/useReducedMotion.ts, layouts/*Layout.tsx. Một animation dùng chung mỗi portal, không trùng DOM giữa route lồng nhau.

**Tiêu chí nghiệm thu:** Nền động xuất hiện trên mọi route đã đăng nhập, không chồng lấn/chặn UI; giảm chuyển động hoạt động; mobile vẫn sử dụng được; điều hướng không khởi động lại animation không cần thiết; so sánh Lighthouse và profiling render, không bịa số liệu.

## U14 — Thiết kế lại hồ sơ theo vai trò và migration dữ liệu

Tạo /student/profile, /instructor/profile, /admin/profile với bố cục trang độc lập; giữ /profile cũ làm chuyển hướng an toàn theo vai trò đáng tin cậy nếu cần. Component chung: ProfileHeader, AvatarUploader, ProfileSection, ProfileEditForm, AccountSecurity, PasswordChangeDialog. Dùng dữ liệu thật đã lưu, không dùng số liệu dashboard giả. Form sửa/hủy/lưu và cảnh báo thay đổi chưa lưu; chỉ cập nhật lạc quan nếu có thể hoàn tác an toàn. Tách danh tính hồ sơ khỏi email xác thực và vai trò có hiệu lực.

**Student:** Avatar, ảnh bìa tùy chọn, họ tên, email đã xác minh, điện thoại tùy chọn, ngày sinh tùy chọn, trường/đại học, chuyên ngành, lớp, mã sinh viên, năm học/trình độ, giới thiệu, sở thích và mục tiêu học tập; thống kê tiến độ chỉ đọc từ enrollments/lesson_progress/kết quả quiz. Mặc định bảo vệ riêng tư: trường nhạy cảm tùy chọn, không công khai với học viên khác; giảng viên chỉ thấy thông tin học viên cần thiết cho khóa học được cấp quyền. Tránh thu thập trường không cần; kiểm tra hợp lệ và cho phép xóa giá trị tùy chọn. Không tự suy ra/ghi đè mã định danh chính thức khi chưa có quy tắc phù hợp.

**Instructor:** Avatar, ảnh bìa tùy chọn, họ tên, email đã xác minh, điện thoại tùy chọn, đơn vị công tác, chức vụ, khoa, học vị tùy chọn, chuyên môn, số năm kinh nghiệm tùy chọn, giới thiệu, kỹ năng, portfolio/website tùy chọn. Thống kê thật chỉ đọc cho khóa học sở hữu, học viên đã đăng ký và trạng thái khóa học. Không tạo chứng chỉ giả hoặc huy hiệu nghề nghiệp chưa xác minh. Giữ thông tin chứng nhận tùy chọn riêng tư trừ khi người dùng chủ động công khai trường phù hợp.

**Admin:** Phần danh tính chỉ hiển thị avatar và email; không thêm trường cá nhân hoặc vai trò có thể sửa. Cho phép sửa avatar và thao tác bảo mật tài khoản. Email có thể chỉ đọc vì là danh tính có hiệu lực; nếu cho đổi email, dùng luồng đổi email có xác minh của nhà cung cấp với bảo vệ phù hợp, đặc biệt với Admin gốc. Không coi văn bản trong hồ sơ là email xác thực. Không vô tình thay thế danh tính Admin gốc; ghi tài liệu quy trình khôi phục được cấp phép.

Điều chỉnh schema theo CSDL hiện tại: profiles(user_id PK/FK auth.users, full_name, avatar_path, updated_at), student_profiles(user_id PK/FK, các trường học viên tùy chọn), instructor_profiles(user_id PK/FK, các trường giảng viên tùy chọn), account_roles/account_status được bảo vệ và tách khỏi dữ liệu người dùng có thể ghi. Chỉ thêm cột/bảng còn thiếu; giữ schema hiện tại và ánh xạ trường cũ. Thêm RLS và quyền cấp cột hoặc RPC máy chủ rõ ràng cho trường được phép; ngăn gán hàng loạt role, trạng thái xác minh, phê duyệt, owner ID. Không để thông tin định danh cá nhân riêng tư lộ qua truy vấn khóa học/giảng viên công khai. Dùng view công khai tối thiểu để ghi nhận giảng viên khóa học. Rà soát quyền truy cập theo vai trò và sở hữu tài nguyên. Sinh kiểu TS khi hỗ trợ; dùng Zod tại ứng dụng và kiểm tra hợp lệ tại máy chủ/CSDL. Từ chối ngày, URL, số và chuỗi không hợp lệ theo giới hạn; render văn bản an toàn, không dùng HTML chưa làm sạch.

**Tiêu chí nghiệm thu:** Mỗi vai trò chỉ thấy trường đúng mục đích, sửa được trường cá nhân được phép, refresh vẫn lưu; tài khoản khác không đọc/sửa được hồ sơ riêng tư; role/phê duyệt/xác minh email không thể đổi qua API trực tiếp. Admin chỉ hiện avatar/email và thao tác bảo mật.

## U15 — Tải lên và chỉnh sửa ảnh đại diện

- Dùng bucket Supabase Storage hiện có hoặc tạo bucket avatars riêng tư với RLS theo chủ sở hữu và chiến lược signed URL phù hợp. Avatar giảng viên công khai cần chính sách ảnh công khai rõ ràng riêng; mặc định không lộ file riêng tư. Dùng đường dẫn theo UUID chủ sở hữu, ví dụ UUID người dùng/ID đối tượng ngẫu nhiên.ext, không dùng tên/email. Chỉ chủ sở hữu được tạo/sửa/xóa avatar của mình; kiểm tra UUID xác thực phía máy chủ và trong storage policy. Chỉ có role Admin không đồng nghĩa được ghi đè avatar tùy ý nếu chưa được cấp quyền riêng.
- Chấp nhận JPEG, PNG, WebP, tối đa đề xuất 5 MB; từ chối SVG/nội dung thực thi và MIME giả bằng kiểm tra kiểu/nội dung phía máy chủ nếu hỗ trợ. Xem trước thay đổi kích thước/cắt 1:1, giới hạn kích thước pixel, loại metadata không cần thiết, giữ tỷ lệ ảnh. Input file có khả năng tiếp cận và kéo thả tùy chọn; cắt ảnh thao tác được bằng bàn phím hoặc có phương án đơn giản thay thế. Hiện tiến độ/lỗi/thử lại, hủy và xóa/đặt lại thành chữ cái đầu tên.
- Tải đối tượng mới có ID riêng, chỉ cập nhật tham chiếu hồ sơ sau khi thành công, invalidate query hồ sơ và làm mới avatar header/sidebar, chỉ dọn đối tượng cũ sau khi lưu thành công; xử lý lỗi/dọn dẹp an toàn. Ngăn signed URL cũ hết hiệu lực và tránh cache riêng tư trong service worker. Luôn có avatar dự phòng nếu thiếu file.

**Tiêu chí nghiệm thu:** Thay đổi avatar được lưu và phản ánh ở mọi portal; file không hợp lệ bị từ chối; thao tác đối tượng của người khác thất bại; tải lên lỗi vẫn giữ avatar trước đó.

## U16 — OTP email gốc của Supabase và bảo mật mật khẩu

Sử dụng Supabase Auth làm cơ quan duy nhất quản lý mật khẩu và OTP. Không tự tạo, băm, lưu hoặc xác minh OTP. Không bổ sung bảng password_change_challenges hoặc các Edge Function request-password-code, verify-password-code, change-password cho chức năng này. Nếu chúng đã tồn tại từ các phiên bản trước, kiểm tra phụ thuộc, chuyển đổi an toàn sang cơ chế xác thực gốc và loại bỏ tham chiếu ứng dụng lỗi thời; không xóa dữ liệu hoặc function production khi chưa được phép. Giữ nguyên Edge Function không liên quan, RLS, role guard, link xác nhận đăng ký và cấu hình email.

### A. Kiểm tra và cấu hình nhà cung cấp

- Kiểm tra phiên bản @supabase/supabase-js đã cài đặt, thiết lập Auth, độ dài và thời hạn OTP/nonce thực tế, SMTP, giới hạn tần suất Auth và cấu hình phiên. Mục tiêu OTP email 6 chữ số nếu được hỗ trợ. Cấu hình Supabase local hỗ trợ độ dài OTP email 6–10 chữ số. Không mặc định mọi nonce xác thực lại có cùng độ dài hoặc thời hạn với OTP email có thể cấu hình; kiểm thử gửi thật và sử dụng độ dài thực tế được hỗ trợ trong UI. Tuyệt đối không cắt ngắn mã.
- Project hosted: bật Email provider, Confirm email, Secure password change và yêu cầu mật khẩu hiện tại nếu được hỗ trợ và phù hợp luồng tài khoản/khôi phục hiện có. Dùng chính sách mật khẩu mạnh (đề xuất tối thiểu 12 ký tự), bảo vệ mật khẩu đã rò rỉ nếu có, Custom SMTP với người gửi đã xác minh và giới hạn tần suất do nhà cung cấp thực thi. Bật thông báo bảo mật khi đổi mật khẩu nếu hỗ trợ. Ghi lại cấu hình thực tế; xin chủ sở hữu phê duyệt trước khi sửa cấu hình từ xa.
- Mục tiêu thời hạn OTP email 600 giây (10 phút) và khoảng chờ gửi lại 60 giây, tùy khả năng hỗ trợ thực tế. Thay đổi thời hạn OTP email dùng chung cũng có thể rút ngắn thời hạn link đăng ký, lời mời, đổi email và khôi phục; kiểm thử các luồng đó trước khi áp dụng. Không cam kết thời hạn nonce riêng hoặc số lần nhập sai cố định nếu nhà cung cấp không thực thi. Đồng hồ đếm ngược UI chỉ hỗ trợ trải nghiệm. Xử lý lỗi giới hạn tần suất của nhà cung cấp và không tự động thử lại liên tục.
- Ví dụ cấu hình chỉ dành cho local, hợp nhất vào config.toml hiện tại, không tạo section trùng; không thay thế cấu hình Dashboard của project hosted:

```toml
[auth.email]
enable_confirmations = true
secure_password_change = true
otp_length = 6
otp_expiry = 600
max_frequency = "1m"
```

### B. Đổi mật khẩu từ hồ sơ khi đang đăng nhập

1. Dùng Supabase client đã xác thực hiện có và xác minh người dùng bằng getUser(). Yêu cầu email đã xác nhận và trạng thái tài khoản hợp lệ, được cấp quyền. Chỉ hiển thị email đã xác minh dưới dạng che bớt; không có trường nhập địa chỉ nhận tùy ý.
2. Khi người dùng chủ động bấm Gửi mã xác nhận, gọi `supabase.auth.reauthenticate()`. Chỉ hiển thị thành công nếu nhà cung cấp không trả lỗi; điều này có nghĩa yêu cầu đã được chấp nhận, không chứng minh email đã đến hộp thư. Xử lý thiếu phiên, lỗi SMTP, thời gian chờ và giới hạn tần suất. Gửi lại dùng cùng phương thức gốc này, không dùng resend đăng ký.
3. Hiển thị input OTP số có khả năng tiếp cận theo độ dài nonce thực tế (mục tiêu 6), giữ số 0 đầu dưới dạng chuỗi, hỗ trợ dán/backspace, điều hướng bàn phím và `autocomplete="one-time-code"`. Chỉ giữ nonce và mật khẩu trong state tạm thời của component; xóa khi hủy, đổi danh tính, đăng xuất hoặc thành công. Không đưa các giá trị này vào console log, analytics, localStorage, query parameter hoặc kho lưu trữ lâu dài.
4. Thu thập mật khẩu mới và xác nhận; thêm mật khẩu hiện tại nếu đã bật/được hỗ trợ. Kiểm tra khớp và chính sách mật khẩu thực tế bằng React Hook Form + Zod. Gửi nonce gốc cùng mật khẩu mới, không dùng verifyOtp(type=email) cho nonce xác thực lại:

```ts
const { error: sendError } = await supabase.auth.reauthenticate();
if (sendError) throw sendError;
// Sau khi người dùng nhập mã và mật khẩu mới đã được kiểm tra:
const { error: changeError } = await supabase.auth.updateUser({
  password: newPassword,
  nonce: otpCode,
});
if (changeError) throw changeError;
```

Nếu bật bắt buộc mật khẩu hiện tại, dùng trường SDK hỗ trợ (đối chiếu SDK/type thực tế đã cài) hoặc nâng cấp tương thích sau khi rà soát; không bỏ qua kiểm tra nhà cung cấp bằng cập nhật mật khẩu qua admin/service-role. Không đưa email vào updateUser khi chỉ đổi mật khẩu. Xử lý reauthentication_needed, reauthentication_not_valid, weak_password, giới hạn tần suất và lỗi nhà cung cấp bằng phản hồi tiếng Việt. Ngăn gửi trùng.

5. Ranh giới bảo mật quan trọng: Secure password change yêu cầu xác thực lại khi phiên không còn mới (thông thường cũ hơn 24 giờ). Phiên mới có thể đổi mật khẩu không cần nonce ở cấp nhà cung cấp. Ứng dụng yêu cầu OTP cho mỗi lần đổi từ hồ sơ, nhưng chặn ở UI không thể bảo đảm mọi lời gọi Auth API trực tiếp đều yêu cầu OTP. Kiểm thử nonce thiếu/sai với cả phiên mới và phiên cũ; ghi lại hành vi quan sát được. Nếu Auth gốc không kiểm tra nonce được cung cấp trong phiên mới, không hiển thị xác minh thành công dựa trên luồng UI đó: dùng luồng OTP khôi phục chuyên biệt bên dưới khi cần bằng chứng email rõ ràng. Không tuyên bố bắt buộc OTP trên mọi đường gọi. Giữ bảo vệ mật khẩu hiện tại gốc của nhà cung cấp nếu hỗ trợ; đối với Admin, giữ kiểm tra quyền máy chủ và yêu cầu MFA mạnh nếu hỗ trợ. Không làm suy yếu xác thực production.
6. Sau khi nhà cung cấp xác nhận cập nhật mật khẩu, xóa input nhạy cảm, thông báo thành công và đăng xuất theo chính sách (khuyến nghị đăng xuất toàn cục rồi về đăng nhập chung; ghi nhận access JWT đã phát hành có thể còn hiệu lực đến lúc hết hạn). Gửi thông báo đổi mật khẩu gốc nếu đã cấu hình. Xóa cache riêng tư. Không bao giờ gửi mật khẩu qua email.

### C. Quên mật khẩu gốc / luồng khôi phục bằng OTP rõ ràng

Giữ xác nhận đăng ký riêng biệt và dùng link. Đối với khôi phục mật khẩu, dùng template Reset Password của Supabase với `{{ .Token }}` thay link khôi phục nếu muốn nhập mã. Thiết lập route/state khôi phục riêng; không thay toàn bộ template email đăng ký bằng OTP. Yêu cầu đặt lại gốc: `supabase.auth.resetPasswordForEmail(email)`; sử dụng redirect thực tế đã cấu hình khi hỗ trợ khôi phục qua link. Với khôi phục bằng mã, xác minh mã gửi email bằng `supabase.auth.verifyOtp({ email, token: otpCode, type: 'recovery' })`, sau đó yêu cầu phiên khôi phục hợp lệ của đúng tài khoản dự kiến trước khi gọi `supabase.auth.updateUser({ password: newPassword })`. Kiểm tra tương thích SDK đã cài, danh tính và lỗi ở mỗi bước. Không dùng hành vi tạo tài khoản `shouldCreateUser`, không thay thế bằng đăng nhập magic link. Với hồ sơ đang đăng nhập gọi luồng khôi phục rõ ràng này, cố định danh tính tài khoản đã xác minh, xử lý thay thế phiên an toàn và từ chối danh tính không khớp. Route khôi phục không được bộ điều hướng vai trò thông thường đưa về dashboard quá sớm. Coi phiên khôi phục hợp lệ là nhạy cảm, yêu cầu form mật khẩu và đăng xuất khi hoàn tất hoặc hủy theo chính sách. Giữ khôi phục bằng link nếu đã cấu hình và chưa có yêu cầu thay thế rõ ràng; kiểm thử cả hai luồng đang bật. Phản hồi yêu cầu công khai không được tiết lộ tài khoản có tồn tại hay không.

### D. Template email và giao diện

- Supabase Authentication > Email Templates > Reauthentication: dùng biến gốc `{{ .Token }}`. Tiêu đề ví dụ: Learn365 – Mã xác nhận đổi mật khẩu. Nội dung: header thương hiệu tiếng Việt, mã thực tế, hướng dẫn không chia sẻ và thông tin thời hạn nhất quán cấu hình nhà cung cấp. Không chèn OTP hardcode hoặc thời hạn sai. Dùng template Recovery riêng và giữ nguyên link xác nhận đăng ký Confirm.
- Tái sử dụng AccountSecurity, PasswordChangeDialog và component nhập OTP chung trong StudentProfilePage, InstructorProfilePage, AdminProfilePage. Các bước UI: Gửi mã → Nhập mã và mật khẩu mới → Xác nhận → Thành công. Thiết kế đếm ngược gửi lại, trạng thái đang tải, mã sai/hết hạn và xử lý lỗi có khả năng tiếp cận. Hồ sơ Admin vẫn chỉ avatar/email cùng thao tác bảo mật.

**Tiêu chí nghiệm thu:** Mã thật do nhà cung cấp tạo đến hộp thư kiểm thử đã xác minh; UI OTP khớp độ dài thực tế; số 0 đầu và dán hoạt động; khôi phục gốc từ chối mã sai/hết hạn/đã dùng; hành vi xác thực lại gốc được kiểm thử ở cả phiên mới và cũ, giới hạn được ghi nhận; gửi lại/giới hạn tần suất của nhà cung cấp hoạt động; chỉ cập nhật mật khẩu khi nhà cung cấp xác nhận thành công; kiểm thử mật khẩu cũ/mới; không đưa thêm bảng OTP tự xây, bí mật hoặc đường bỏ qua service-role; tự đăng nhập từ link đăng ký và điều hướng ba vai trò vẫn hoạt động. Kiểm thử SMTP thật và bảo mật nhà cung cấp phải đánh dấu NOT RUN cho đến khi thực hiện trên project local/staging được phép. Không deploy hoặc thay đổi cấu hình hosted khi chưa được phê duyệt.

## U17 — Tích hợp, QA, phát hành và tài liệu

- Chạy script của trình quản lý gói đã cài từ package.json: lint, format, typecheck, unit test, integration test, build production; sử dụng framework E2E hiện có hoặc thêm kiểm thử Playwright nếu có lý do phù hợp. Dùng Supabase local/staging biệt lập và hộp thư kiểm thử. Không chạy trên production khi chưa được phê duyệt.
- Ma trận kiểm thử: form công khai Student/Instructor/Admin; từ chối email dành riêng/bảo vệ danh tính; đăng ký trùng; Admin chờ duyệt/bị từ chối/đã duyệt/bị khóa; metadata vai trò độc hại; xác nhận email hợp lệ/hết hạn/đã dùng lại, cùng/trình duyệt mới, tài khoản khác đang đăng nhập; tự điều hướng/refresh/đăng xuất và không có bộ chọn vai trò; người dùng A không truy cập được hồ sơ/avatar B; phạm vi giảng viên; giới hạn trường hồ sơ Admin; avatar sai định dạng/quá dung lượng/hỏng/lỗi storage; sửa/lưu/hủy/refresh hồ sơ; độ dài OTP/nonce gốc và số 0 đầu, mã khôi phục sai/hết hạn/đã dùng, giới hạn tần suất nhà cung cấp và gửi lại, danh tính không khớp giữa tài khoản, chưa xác minh/bị khóa, Auth API trực tiếp với phiên mới/cũ và nonce thiếu/sai, bắt buộc mật khẩu hiện tại nếu bật; mật khẩu cũ/mới; lỗi nhà cung cấp; dọn phiên và khôi phục gốc; viewport 360/390/768/1440, desktop, điều hướng bàn phím, giảm chuyển động, dark/light, z-index menu/modal, không lỗi console, riêng tư PWA; hồi quy khóa học, bài giảng, đăng ký học, tiến độ, quiz, phê duyệt và dashboard.
- Đo hiệu năng trước/sau trong điều kiện tương đương. Báo số đo thực tế hoặc NOT RUN. Không bịa số liệu hay ảnh chụp. Ưu tiên local/staging và hộp thư thật được phép kiểm thử; không gửi mã tới Admin gốc khi chưa được phép rõ ràng.
- Cập nhật AGENTS.md, README.md, docs/PROGRESS.md, docs/DECISIONS.md, docs/V3_PLAN.md, docs/V3_AUTH_FLOW.md, docs/V3_PROFILE_SCHEMA.md, docs/V3_SECURITY.md, docs/V3_TEST_REPORT.md, docs/REQUIREMENTS_TRACEABILITY.md. Bao gồm migration, hoàn tác, thiết lập SMTP cần thiết, tên biến môi trường (không gồm giá trị), các bước deploy chính xác và cấu hình thủ công còn lại. Chỉ cập nhật minh chứng báo cáo thực tập bằng kết quả triển khai/kiểm thử đã xác minh. Trả về danh sách file thay đổi, lệnh/kết quả thực tế, PASS/FAIL/NOT RUN/BLOCKED, ảnh chụp chỉ khi thực sự chụp và rủi ro còn lại. Không tự động deploy.

## Prompt thực hiện nhanh

Đọc LearnHub_V3_Upgrade_Prompts_Final_VI.md làm đặc tả V3 duy nhất có hiệu lực, cùng các đặc tả V1/V2 hiện có, AGENTS.md và tài liệu repository. Bỏ qua các file prompt V3 hoặc V3.1 đã bị thay thế. Nếu V3 đã được triển khai, rà soát U10 và thực hiện OTP gốc tại U16 cùng các kiểm thử hồi quy chịu ảnh hưởng ở U17; nếu chưa, tiếp tục U10–U17 theo thứ tự. Bảo toàn source code và dữ liệu hiện tại. Xác minh quy tắc Fe_skill từ file thực tế. Không cấp quyền Admin thông qua đăng ký công khai. Không giả lập OTP hoặc xác nhận email. Báo cáo hiện trạng, migration đề xuất, quyết định bảo mật, kiểm thử và trở ngại. Nếu nâng cấp V3 từ đầu, sau khi rà soát U10 thực hiện U11, rồi U12–U17 theo thứ tự. Nếu V3 đã triển khai, chỉ thực hiện thay đổi U16/U17 có mục tiêu, trừ khi rà soát phát hiện sửa đổi cần thiết khác.

## Tài liệu tham khảo chính thức

- https://supabase.com/docs/guides/auth/auth-email-templates
- https://supabase.com/docs/guides/auth/passwords
- https://supabase.com/docs/guides/auth/password-security
- https://supabase.com/docs/guides/local-development/cli/config
- https://supabase.com/docs/guides/auth/auth-smtp
- https://supabase.com/docs/guides/auth/rate-limits
- https://supabase.com/docs/guides/security/production-checklist

- https://supabase.com/docs/reference/javascript/auth-reauthenticate
- https://supabase.com/docs/reference/javascript/auth-verifyotp
- https://supabase.com/docs/reference/javascript/auth-resetpasswordforemail
