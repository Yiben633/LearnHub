# LearnHub / Learn365 — V5.1.5: Global Event Themes

> Prompt Vibe Coding dành cho lần nâng cấp tiếp theo của dự án React + TypeScript + Supabase. Tiếp nối V5.1.4 Lesson Content Upgrade và các bản sửa OTP trước đó. Số phiên bản là đề xuất; đây chưa phải mã nguồn đã triển khai.

## 1. Mục tiêu và hiện trạng

Giao diện hiện có nút “Chuyển động nền: Bật” ở thanh header nhưng khi bật không nhìn thấy thay đổi, như ảnh màn hình Bài kiểm tra của giảng viên. Nâng cấp hệ thống trang trí theo sự kiện do quản trị viên điều khiển tập trung, không cần học viên hoặc giảng viên tự bật từng tài khoản.

Yêu cầu bắt buộc:

- Kiểm tra và sửa hạ tầng animation hiện tại; nếu không mang lại hiệu quả hoặc trùng chức năng, bỏ cơ chế chuyển động nền thông thường và nút cũ khỏi header.
- Thay thế bằng một mục “Giao diện sự kiện” dành riêng cho quản trị viên.
- Có bốn chủ đề: Tết Nguyên đán, Ngày Nhà giáo Việt Nam 20/11, Halloween, Giáng sinh.
- Mỗi chủ đề có phụ kiện trang trí, hiệu ứng chuyển động và con trỏ chuột phù hợp.
- Admin kích hoạt thủ công khi đến dịp sự kiện. Toàn bộ portal của học viên và giảng viên đang mở nhận cấu hình mới và đổi giao diện đồng bộ; người đăng nhập sau cũng nhận chủ đề đang hoạt động.
- Có lựa chọn “Mặc định” và nút tắt sự kiện để trở về giao diện gốc ngay lập tức.
- Giữ giao diện LearnHub V5, bố cục, dữ liệu, dark/light mode và nghiệp vụ đang hoạt động. Không chỉnh lại toàn bộ hệ thống màu/typography chỉ để trang trí.

## 2. Phân tích và xử lý lỗi chuyển động nền

Trước khi sửa, đọc repo hiện tại, xác định header, root layout, provider, hook/store điều khiển chuyển động, CSS animation và nhánh desktop/mobile. Không đoán tên file nếu không tồn tại.

Kiểm tra:

- Nút có thực sự thay đổi state không; state có được truyền đến component render hiệu ứng hay chỉ đổi chữ trên nút?
- Layer trang trí có bị nền đặc của layout che hoàn toàn, bị cắt bởi overflow, thiếu kích thước hoặc sai stacking context không?
- CSS keyframes có được khai báo/import, có bị animation-play-state, lớp CSS động không được build, giá trị duration = 0 hoặc style override làm vô hiệu không?
- Browser/OS reduced motion có đang chủ động vô hiệu hóa chuyển động không?
- Provider có bị remount khi đổi route, mất state, xuất hiện nhiều instance hoặc dùng state cục bộ khác nhau không?
- Kiểm tra DevTools, computed styles, trạng thái thực tế và sự khác biệt bằng ảnh/video trước và sau khi bật.

Phương án ưu tiên: tái sử dụng phần animation thực sự hữu ích cho EventDecorationLayer, bỏ nút “Chuyển động nền” thông thường khỏi header của cả ba portal; không duy trì hai cơ chế cạnh tranh. Nếu animation cũ không thể sửa hợp lý, gỡ component, CSS và state riêng không còn dùng sau khi kiểm tra phụ thuộc. Không xóa dark/light theme hoặc tùy chọn trợ năng liên quan. Không báo đã sửa nếu chưa kiểm chứng hiệu ứng nhìn thấy được.

## 3. Module giao diện sự kiện trong Admin

Thêm menu sidebar “Giao diện sự kiện” (icon Sparkles hoặc Palette, theo thư viện hiện hành). Route ví dụ /admin/event-themes; tuân theo convention hiện có.

### Layout

- Tiêu đề: Giao diện sự kiện.
- Trạng thái: chủ đề đang hoạt động, thời điểm cập nhật, thông tin kết nối/đồng bộ nếu cần.
- Nút “Tắt sự kiện” khi đang có chủ đề hoạt động.
- Grid 5 thẻ giao diện: Mặc định, Tết Nguyên đán, 20/11, Halloween, Giáng sinh. Responsive, hai hoặc ba cột tùy màn hình.
- Mỗi thẻ gồm hình xem trước đúng chủ đề, tên, màu chủ đạo, nút “Xem trước”, “Kích hoạt”. Chỉ thẻ đang chọn chính thức có trạng thái “Đang hoạt động”; không dùng trạng thái local để giả lập thành công.
- “Xem trước” chỉ hiển thị trong khung preview ở trang Admin, không thay đổi dữ liệu toàn hệ thống. Cho phép xem trước dark/light và desktop/mobile nếu phù hợp.
- “Kích hoạt” mở xác nhận: “Áp dụng giao diện [tên sự kiện] cho toàn bộ học viên và giảng viên?”. Sau xác nhận phải ghi dữ liệu server thành công mới hiển thị thông báo.
- Hiển thị loading, lỗi, vô hiệu nút khi đang xử lý, thử lại khi lỗi. Thông báo thành công dựa trên phản hồi server, không khẳng định mọi client đã nhận nếu chưa kiểm chứng.
- Chỉ một chủ đề được kích hoạt tại một thời điểm. Kích hoạt chủ đề mới thay thế chủ đề cũ, không trộn animation.
- Admin có thể biến thể hiện/ẩn hiệu ứng và con trỏ của chủ đề nếu cần; không bắt buộc thêm nhiều cấu hình. Mặc định cả hai bật cho sự kiện, nhưng luôn tôn trọng trợ năng.
- Không thêm chức năng lịch tự động trong phạm vi này. Tết theo âm lịch không có ngày dương cố định; admin chủ động kích hoạt. Admin cũng chủ động tắt sau dịp lễ.

## 4. Thiết kế chi tiết bốn chủ đề

Tất cả chủ đề dùng asset tự tạo hoặc được phép sử dụng, lưu nội bộ project với kích thước tối ưu. Có thể dùng PNG/WebP/SVG tự thiết kế cho icon/phụ kiện và CSS animation. Không phụ thuộc ảnh hoặc cursor tải từ nguồn ngẫu nhiên; không thay đổi logo thương hiệu LearnHub.

### 4.1. Tết Nguyên đán — tet

- Màu nhấn: đỏ lễ hội #C62828, vàng kim #E9B949, điểm hồng hoa đào. Giữ màu chữ/độ tương phản theo base theme.
- Header: cành mai/đào nhỏ ở góc, lồng đèn đỏ hoặc câu đối trang trí cách xa nội dung tương tác.
- Sidebar: dây đỏ/vàng nhẹ ở phần đầu, lì xì nhỏ cạnh logo hoặc cạnh tiêu đề.
- Layer chuyển động: cánh hoa mai/đào rơi, lì xì hoặc hạt sáng vàng trôi chậm tại khoảng trống cạnh màn hình.
- Con trỏ desktop: biểu tượng hoa mai/lì xì nhỏ đi kèm hình mũi tên, hotspot chính xác tại đầu mũi tên, fallback auto.
- Không sử dụng pháo nhấp nháy liên tục hoặc hiệu ứng toàn màn hình che nội dung.

### 4.2. Ngày Nhà giáo Việt Nam 20/11 — teachers_day

- Màu nhấn: hồng ấm #D35D79, kem #F4D6A0, xanh navy nhẹ.
- Header/Sidebar: sách, bút, hoa, lời chúc ngắn “Tri ân thầy cô” không làm dịch chuyển layout.
- Layer chuyển động: cánh hoa, sao nhỏ, hình sách/bút nhẹ tại vùng rìa.
- Con trỏ desktop: bút hoặc hoa nhỏ đi cùng mũi tên, không ảnh hưởng con trỏ nhập liệu.
- Phong cách trang nhã; phân biệt rõ với Tết, không dùng quá nhiều phụ kiện.

### 4.3. Halloween — halloween

- Màu nhấn: cam bí ngô #EA7B25, tím #8053C7; dùng vừa đủ trong light và dark mode.
- Header: bí ngô nhỏ, mạng nhện trang trí ở góc trống, sao/tia sáng tím.
- Sidebar: bí ngô hoặc dơi cách xa điều hướng.
- Layer chuyển động: dơi nhỏ bay ngang tại rìa trên, lá hoặc đốm sáng cam rơi nhẹ.
- Con trỏ desktop: bí ngô/mũ phù thủy nhỏ đi cùng mũi tên.
- Không jumpscare, âm thanh tự phát, chuyển màu toàn màn hình hoặc ảnh kinh dị làm gián đoạn học tập.

### 4.4. Giáng sinh — christmas

- Màu nhấn: đỏ #B3263C, xanh thông #23845C, trắng tuyết và vàng ấm.
- Header: dây đèn trang trí tĩnh hoặc sáng chuyển nhẹ, nhánh thông, chuông.
- Sidebar: cây thông nhỏ hoặc quả châu cách xa menu.
- Layer chuyển động: bông tuyết rơi chậm, ít và mờ vừa phải; tránh đè lên chữ/biểu mẫu.
- Con trỏ desktop: bông tuyết hoặc mũ Noel nhỏ kèm mũi tên.
- Không nhạc tự phát; đèn không nhấp nháy nhanh.

### 4.5. Mặc định — default

- Không có phụ kiện, overlay, animation lễ hội hoặc cursor tùy chỉnh.
- Khi tắt sự kiện/đổi chủ đề, loại bỏ hoàn toàn class, layer, subscription/event listener thuộc chủ đề cũ; trả cursor về chuẩn.
- Không thay đổi dark/light preference của người dùng.

## 5. Kiến trúc frontend đề xuất

Tái sử dụng cấu trúc feature-based, thư viện state/query hiện có. Tên dưới đây là gợi ý, phải đối chiếu repo trước khi thêm.

```text
src/
  features/
    event-theme/
      components/
        EventThemeAdminPage.tsx
        EventThemeCard.tsx
        EventThemePreview.tsx
        EventDecorationLayer.tsx
        EventHeaderDecoration.tsx
        EventSidebarDecoration.tsx
      hooks/
        useGlobalEventTheme.ts
        useReducedMotion.ts
      api/
        eventTheme.repository.ts
      model/
        eventTheme.types.ts
        eventTheme.presets.ts
      styles/
        event-theme.css
      assets/
        tet/
        teachers-day/
        halloween/
        christmas/
  app/
    providers/
      EventThemeProvider.tsx
```

- Định nghĩa union type 'default' | 'tet' | 'teachers_day' | 'halloween' | 'christmas'. Preset tĩnh chỉ mô tả style/asset an toàn, không nhận CSS/HTML/script tùy ý từ DB.
- EventThemeProvider ở root chung của các portal authenticated; chia sẻ qua layout hiện có. Không tạo subscription trên từng trang. Các portal học viên và giảng viên dùng chung provider.
- Chỉ một overlay trang trí, quản lý mount/unmount, đặt layer đúng stacking context để nhìn thấy nhưng không che nội dung. Trang trí góc header/sidebar độc lập và giữ kích thước bố cục.
- Dùng CSS data attribute/class của root và CSS variables cho accent theo sự kiện. Không override toàn bộ màu nền hoặc base theme của app.
- Layer decoration có pointer-events: none, aria-hidden, không focusable; modal/dropdown/toast luôn rõ, click, scroll và keyboard hoạt động bình thường. Không ép z-index toàn trang quá cao.
- Cursor: dùng CSS cursor asset kích thước nhỏ, hotspot đúng, fallback chuẩn. Chỉ áp dụng trên thiết bị pointer fine/hover, ở khu vực bình thường; giữ pointer, text, grab, resize, not-allowed phù hợp trên control và editor. Không dùng JS bám chuột tốn tài nguyên; tùy chọn cursor không bắt buộc trên touch.
- Không làm hiệu ứng khi reduced motion đang bật. Trợ năng cho phép người dùng giảm chuyển động riêng trên thiết bị mà không thay đổi chủ đề toàn hệ thống; có thể giữ phần trang trí tĩnh. Nếu có tùy chọn giảm hiệu ứng cá nhân, phân biệt rõ với việc admin tắt sự kiện.
- Giới hạn số particle theo kích thước màn hình; ưu tiên CSS transform và opacity, asset nhỏ, tải theo chủ đề đang dùng, dừng animation khi tab ẩn. Không render hàng trăm hạt hoặc dùng blur lớn/box-shadow liên tục; không để React re-render theo từng khung hình.
- Trên trang làm bài kiểm tra, xem video toàn màn hình, form quan trọng: giảm hoặc tắt particle/cursor tùy chỉnh tại vùng tác vụ để không gây mất tập trung; vẫn có thể giữ phụ kiện tĩnh không cản nội dung.
- Admin được thấy trạng thái đang kích hoạt và preview. Không bắt buộc phủ hiệu ứng trên chính trang cấu hình admin; học viên và giảng viên là phạm vi bắt buộc. Không áp lên trang đăng nhập/đăng ký nếu chưa có yêu cầu riêng.

## 6. Supabase: cấu hình toàn hệ thống và phân quyền

### 6.1. Dữ liệu

Trước khi tạo bảng, kiểm tra app đã có system_settings/global_config hay chưa. Tái sử dụng nếu phù hợp. Nếu chưa, thêm bảng singleton event_theme_settings (chỉ một dòng cấu hình, ID cố định/check constraint) bằng migration có thể chạy an toàn và không phá dữ liệu cũ.

Các trường gợi ý:

| Trường          | Kiểu              | Mục đích                                                                                       |
| --------------- | ----------------- | ---------------------------------------------------------------------------------------------- |
| id              | integer hoặc text | Khóa singleton cố định                                                                         |
| active_theme    | text/enum         | default, tet, teachers_day, halloween, christmas; có CHECK/enum                                |
| effects_enabled | boolean           | true khi cần chuyển động sự kiện                                                               |
| cursor_enabled  | boolean           | true khi cần cursor chủ đề                                                                     |
| version         | bigint            | Tăng trên server khi cập nhật, chống áp cấu hình cũ                                            |
| updated_at      | timestamptz       | Thời gian cập nhật do server đặt                                                               |
| updated_by      | uuid              | ID admin từ phiên auth, chỉ lưu khi cần audit; không trả thông tin riêng cho người dùng thường |

Seed mặc định là default; không reset trạng thái hiện hữu khi deploy lại. Có thể tách audit log quản trị hoặc RPC trả view cấu hình công khai trong nhóm tài khoản đã đăng nhập nếu dữ liệu audit cần bảo vệ. Không mở quyền đọc thông tin admin không cần thiết. Chỉ cho client đọc những trường phục vụ render. Bản ghi không được xóa/tạo tùy ý từ frontend; trở về default bằng cập nhật.

### 6.2. Phân quyền thực tế

- Bật RLS, grant/select có chủ đích cho authenticated với cấu hình hiển thị. Không mở public/anon nếu không cần.
- Chỉ tài khoản admin đã được xác thực quyền phía backend được cập nhật bản ghi. Dùng role authority hiện có (ví dụ bảng role đáng tin/RPC kiểm tra quyền). Không dùng metadata có thể tự sửa hoặc giá trị role, email, localStorage do client gửi.
- Nếu dùng RPC để cập nhật, kiểm tra quyền admin trong chính hàm; giới hạn EXECUTE, search_path an toàn nếu SECURITY DEFINER thực sự cần thiết, kiểm tra allowlist chủ đề, cập nhật version/thời gian/audit trong một giao dịch.
- Không đưa service_role key vào trình duyệt. Học viên và giảng viên không có quyền ghi dù gọi trực tiếp API/REST/RPC.
- Nếu có nhiều admin cập nhật đồng thời, version do server tăng và có thể dùng optimistic concurrency hoặc báo trạng thái mới nhất; không cho phép bản cập nhật cũ lấn át bản mới.
- Giữ nguyên phân quyền các module khác và không mở lại đăng ký tự cấp admin.

### 6.3. Đồng bộ realtime

Cấu hình server là nguồn sự thật, không chỉ dùng localStorage. Tận dụng Supabase Realtime hoặc cơ chế sync hiện có.

- Khi portal mount/đăng nhập, fetch cấu hình hiện hành và subscribe một lần. Khi subscription sẵn sàng, fetch/reconcile lại để không bỏ sót thay đổi giữa lần fetch và subscribe.
- Với Postgres Changes, thêm đúng bảng cấu hình vào publication supabase_realtime nếu chưa có, không drop/recreate publication đang dùng cho module khác. Kiểm tra grant/select/RLS cho subscriber. Với hệ thống quy mô lớn, cân nhắc Broadcast được phân quyền.
- Khi nhận sự kiện update, reconcile với version mới nhất hoặc invalidate query rồi lấy dữ liệu hiện hành. Bỏ qua version cũ, map theme allowlist; nếu giá trị không hợp lệ dùng default.
- Khi admin kích hoạt/tắt, ghi backend trước, cập nhật provider sau xác nhận, các client nhận realtime đã commit. Không điều hướng, không reload trang, không làm mất form đang nhập.
- Khi reconnect, refresh tab, window focus hoặc mở lại ứng dụng, lấy cấu hình mới nhất. Nếu realtime lỗi hoặc chưa được cấu hình, thực hiện refetch định kỳ hợp lý (ví dụ 30 giây có backoff), tránh spam API. Hiển thị lỗi đồng bộ phù hợp; không tuyên bố tuyệt đối khi client offline.
- Khi mất mạng, giữ cấu hình hợp lệ gần nhất hoặc default lúc khởi động chưa có cache; khi có mạng tự reconcile. Không phát sinh local setting giả làm cấu hình toàn hệ thống.
- Hủy channel/subscription khi logout/unmount, tránh nhiều listener, không rò dữ liệu giữa tài khoản.
- Mục tiêu nghiệm thu trong điều kiện realtime hoạt động: trang đang mở của học viên và giảng viên đổi chủ đề trong vài giây mà không tải lại. Đo thời gian thực tế, không công bố số liệu nếu chưa kiểm thử.

Tham khảo triển khai:

- https://supabase.com/docs/guides/realtime/subscribing-to-database-changes
- https://supabase.com/docs/guides/realtime/postgres-changes
- https://supabase.com/docs/guides/realtime/authorization

## 7. Kiểm thử bắt buộc

| Tình huống                                                     | Kết quả mong đợi                                                                         |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Admin xem trước Tết                                            | Chỉ preview thay đổi; học viên/giảng viên chưa bị tác động                               |
| Admin kích hoạt lần lượt cả bốn chủ đề                         | Phụ kiện khác biệt, hiệu ứng thấy được, cursor phù hợp trên desktop, không đổi nghiệp vụ |
| Mở đồng thời Admin, Student và Lecturer bằng các session riêng | Sau khi admin lưu thành công, hai portal còn lại nhận cấu hình khi realtime hoạt động    |
| Admin đổi Tết sang Halloween                                   | Không còn hoa/lì xì hoặc cursor của Tết; chỉ Halloween                                   |
| Admin tắt sự kiện                                              | Giao diện gốc, cursor chuẩn, không còn particle                                          |
| Refresh, đăng nhập mới, đổi route                              | Chủ đề hiện hành được lấy từ backend, không trùng overlay                                |
| Mất mạng / realtime chưa bật                                   | Fallback hoạt động; reconnect lấy cấu hình mới nhất; không báo thành công giả            |
| Học viên/giảng viên gọi API thay đổi cấu hình                  | Backend từ chối; dữ liệu không thay đổi                                                  |
| Dark/light, màn hình nhỏ, touch                                | Chữ dễ đọc, bố cục ổn định, không ép cursor trên touch                                   |
| prefers-reduced-motion                                         | Không chạy particle; phụ kiện tĩnh vẫn phù hợp                                           |
| Làm bài kiểm tra, mở dropdown/modal, gõ form                   | Không chặn click, hover, focus; không mất dữ liệu form; không che câu hỏi                |
| Tab ẩn, quay lại, logout                                       | Không rò timer/listener, hiệu ứng phục hồi đúng hoặc được dọn                            |
| Kiểm tra build                                                 | TypeScript, lint, test và build thực tế chạy theo các script repo                        |

## 8. Điều kiện hoàn thành

1. Nút “Chuyển động nền” cũ không còn xuất hiện hoặc không còn là nút giả tạo trạng thái Bật/Tắt. Giải thích rõ thành phần nào được tái sử dụng/gỡ bỏ.
2. Admin có lựa chọn mặc định và 4 nút kích hoạt chủ đề, có preview, xác nhận và tắt.
3. Chủ đề được lưu trên Supabase và đồng bộ cross-account cho 2 portal khi online; không chỉ đổi theme trong trình duyệt của admin.
4. Mỗi chủ đề thực sự dễ nhận biết, có phụ kiện, chuyển động phù hợp và cursor desktop nếu bật; đảm bảo hiệu năng và trợ năng.
5. Không phá các chức năng đã có: đăng ký/OTP, đăng nhập, khóa học, bài học V5.1.4, bài kiểm tra, dashboard, RLS, dark/light.
6. Báo cáo file đã sửa, migration cần chạy, cấu hình Realtime cần bật, kết quả test/build; ghi rõ phần nào chưa xác minh. Không cam kết đã deploy hoặc đồng bộ toàn bộ nếu chưa thử nghiệm.

## 9. Phạm vi

Đặc tả này được tạo từ ảnh giao diện và yêu cầu nâng cấp. Chưa trực tiếp sửa repo, Supabase hoặc website triển khai. Việc bỏ nút chuyển động nền thông thường và dùng cơ chế trang trí tập trung là lựa chọn thiết kế đề xuất; bảo lưu tùy chọn trợ năng giảm hiệu ứng. Không tự động lên lịch sự kiện vì người dùng muốn admin bấm kích hoạt.
