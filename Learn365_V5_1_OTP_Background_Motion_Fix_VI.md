# Learn365 / LearnHub V5.1 — OTP Password Recovery & Background Motion Fix

Bản vá nối tiếp V5, tiếng Việt. Áp dụng trực tiếp trên repository React + TypeScript hiện tại; không tạo dự án mới. Đây là đặc tả thực thi cho Codex CLI / Claude Code / Cursor, không phải báo cáo đã sửa hoặc kiểm thử mã nguồn.

## 0. Master prompt và thứ tự ưu tiên

Bạn là Senior Front-end Engineer chuyên React, TypeScript, Supabase Authentication và CSS performance. Đọc `AGENTS.md`, `package.json`, lockfile, cấu trúc `src`, `supabase`, cấu hình Vercel, `Learn365_V4_Auth_Admin_Upgrade_VI.md` và `Learn365_V5_Complete_UI_UX_Upgrade_VI.md`. Kiểm tra git status, bảo toàn thay đổi chưa commit của người dùng. Đọc các file thực tế trước khi chọn tên component, route, store hoặc API. Tiến hành sửa trực tiếp theo U41–U47, không chỉ tạo kế hoạch hoặc giao diện giả.

- V5.1 ghi đè V4 U20, phần recovery của U21/U23/U24, V5 U31, phần đổi mật khẩu của U37, tiêu chí recovery của U39 và bổ sung U26/U38 về chuyển động nền. Các quy định còn lại giữ nguyên.
- Phạm vi: quên mật khẩu, đổi mật khẩu trong hồ sơ của cả ba vai trò, xác minh mã, reset form, guard, email template, setting chuyển động nền.
- Giữ xác nhận đăng ký bằng email/link của V5 U30 (không tự đổi template Confirm signup hay Magic link). Giữ đồng bộ tab đăng ký, đăng nhập theo role, RLS, cơ chế cấp quyền admin, trạng thái chờ duyệt và khóa tài khoản. Không đưa lại mục Yêu cầu quản trị.
- Giữ Design System Indigo, Mulish/Instrument Sans, Light/Dark, mascot, responsive và chức năng học tập/giảng dạy/quản trị. Không thay brand đang dùng (LearnHub trên UI nếu repo đang dùng tên này).
- Không tự tạo mã OTP, không lưu bảng OTP, không thêm dịch vụ email tự chế, không dùng service role ở trình duyệt. Không mở public passwordless signup qua recovery. Không xóa migrations/dữ liệu; không tắt secure password change, MFA, CAPTCHA hoặc RLS để chữa lỗi.
- Không commit/push/deploy hoặc thay cấu hình Supabase hosted khi chưa được cho phép. Viết file template và checklist cấu hình để chủ dự án tự áp dụng. Nếu không có môi trường thật, ghi NOT RUN thay vì PASS.

## U41 — Audit lỗi và hiện trạng

1. Tìm `resetPasswordForEmail`, `verifyOtp`, `updateUser`, `reauthenticate`, `PASSWORD_RECOVERY`, `SIGNED_IN`, auth bootstrap, public/auth/role guards, `forgot-password`, `reset-password`, `auth/recovery`, `window.open`, `target=_blank`, `location.href` và mọi auto redirect liên quan. Xác định phiên bản SDK, singleton client, flowType, storage và session persistence thực tế. Kiểm tra luồng cũ bằng tài khoản test được phép nếu có.
2. Xác định nguyên nhân tab gốc không chuyển trang bằng code và log đã loại bí mật. Ảnh người dùng chỉ chứng minh tồn tại nhiều tab, không đủ để kết luận chính xác lỗi ở Supabase hay router. Không giả định lỗi đã tái hiện nếu chưa chạy.
3. Tìm setting “Chuyển động nền” / `backgroundMotion`, `motionEnabled`, `animationsEnabled`, `reduceMotion`, animation provider, CSS variables/keyframes, `prefers-reduced-motion`, layout và overlay. Kiểm tra toggle có cập nhật state thật, có ghi preference, background có subscribe cùng store hay không, CSS có chạy hay đang bị phủ.
4. Ghi mapping đường dẫn thật và hành vi trước sửa. Chạy baseline lint/typecheck/test/build theo scripts có sẵn; phân biệt lỗi cũ và lỗi mới. Không in `.env`, JWT, OTP, email thật, password, service-role key.

## U42 — Thiết lập Supabase OTP cho password recovery

### 42.1. Sử dụng đúng API và template

Dùng `supabase.auth.resetPasswordForEmail(email, options?)` để gửi mã khôi phục, không dùng `signInWithOtp` (đây là luồng passwordless sign-in và có thể tạo tài khoản nếu cấu hình sai). Email template **Reset password** quyết định nội dung thư; dùng `{{ .Token }}` thay cho liên kết. Không dùng `{{ .TokenHash }}` làm mã nhập của người dùng. Mã do Supabase tạo và xác minh. Mặc định giao diện thiết kế 6 chữ số; kiểm tra độ dài thực tế của project/SDK, nếu khác thì đồng bộ schema, component và tài liệu. Không chuyển OTP thành kiểu Number vì mất số 0 đầu.

Trong hosted Dashboard: Authentication > Email Templates > Reset password (tên menu có thể khác theo phiên bản), chỉnh Subject và Body. Giữ Confirm signup, Invite, Magic link và Change email hiện có. Sao lưu template cũ trước khi chỉnh.

**Subject đề xuất:** Mã xác nhận đặt lại mật khẩu LearnHub

**Body HTML (lưu thành file recovery template theo convention repo):**

```html
<div style="max-width:520px;margin:24px auto;padding:24px;font-family:Arial,sans-serif;color:#191731;border:1px solid #DEDDEC;border-radius:16px">
  <h2 style="color:#4F46E5;margin-top:0">Đặt lại mật khẩu LearnHub</h2>
  <p>Bạn vừa yêu cầu đặt lại mật khẩu. Hãy sao chép mã bên dưới và nhập vào trang xác minh đang mở.</p>
  <div style="text-align:center;background:#EEEDFF;padding:20px;border-radius:12px;font-size:32px;font-weight:700;letter-spacing:5px;color:#413F82">{{ .Token }}</div>
  <p>Mã chỉ sử dụng theo thời hạn được hệ thống quy định. Không chia sẻ mã với bất kỳ ai.</p>
  <p>Nếu bạn không yêu cầu đặt lại mật khẩu, hãy bỏ qua email này.</p>
</div>
```

Không thêm nút bấm/ConfirmationURL vào template recovery mới. Chỉ hướng dẫn quay lại tab đang mở. Nếu repo có Supabase CLI local, dùng `auth.email.template.recovery` trong config và đường dẫn template đúng phiên bản; không overwrite template khác hoặc reset database. Kiểm tra cấu hình local bằng mail catcher (nếu có), không coi mail catcher là Gmail thật.

### 42.2. Cấu hình email và chống spam

- Xác nhận Email provider hoạt động, Site URL và Redirect URLs đúng origin. Giữ callback/signup và route reset legacy trong allowlist nếu đang dùng; Vercel SPA fallback hoạt động khi reload. Không hardcode origin cũ nếu deployment thay đổi.
- Kiểm tra SMTP, auth logs, spam, sender/domain, quota và giới hạn email. Nếu default SMTP chỉ gửi tới địa chỉ được phép, cấu hình Custom SMTP để gửi email người dùng thực tế. Theo thay đổi Supabase ngày 03/06/2026, project Free mới dùng SMTP mặc định không sửa được email template; nếu gặp giới hạn này dùng Custom SMTP hoặc plan phù hợp, không lách hạn chế. Project cũ/paid có điều kiện khác. Không tự chuyển gói hay nhập secret vào repo.
- Kiểm tra OTP expiry, minimum resend interval, rate limits, CAPTCHA hiện có. Đề xuất expiry 10 phút và resend cooldown 60 giây chỉ khi cấu hình phù hợp; việc sửa expiry có thể ảnh hưởng signup/magic links/invitation. Không tự đổi config toàn project; hiển thị countdown gửi lại theo giới hạn thật, không tự khẳng định mã hết hạn chỉ vì đồng hồ client. Xử lý 429 và Retry-After nếu có. Supabase quyết định mã còn hợp lệ.
- Email request có phản hồi trung tính: “Nếu địa chỉ email có thể khôi phục tài khoản, hệ thống sẽ gửi mã xác nhận.” Không tiết lộ email đăng ký hay chưa; lỗi mạng hoặc rate limit được báo chung. Không khẳng định đã giao thư chỉ vì API trả thành công. Không tạo tài khoản mới khi email chưa tồn tại.
- Release phối hợp template và code: local/staging kiểm thử trước; hosted chỉ chuyển template khi bản UI OTP sẵn sàng và được chủ dự án phê duyệt. Giữ phương án khôi phục template/code cũ nếu lỗi, không để email gửi mã mà client chỉ hiểu link.

## U43 — Luồng 3 bước trong cùng tab

### 43.1. State machine và điều hướng

Dùng flow container tại route `/forgot-password` hiện hữu (tên chỉ là đề xuất). Bước nhập email → nhập OTP → đặt mật khẩu mới → thành công. Dùng React state/reducer hoặc feature context theo repo; không tạo `window.open`, không mở tab khác, không dùng link Gmail bắt buộc. Nếu repo cần `/reset-password` riêng, navigate trong chính tab, giữ flow context qua provider được mount ở layout chung. URL không chứa email đầy đủ, OTP, password, token hoặc cờ cấp quyền.

| Trạng thái | Điều kiện vào | Hành động chính | Thoát lỗi |
|---|---|---|---|
| email | Bắt đầu/restart | Gửi mã | Hiện lỗi field/mạng |
| sending | Email hợp lệ, request pending | Chờ kết quả | Quay email hoặc thông báo rate limit |
| otp | Request trả về thành công (phản hồi trung tính) | Xác minh / gửi lại / đổi email | Giữ bước OTP, báo lỗi |
| verifying | Mã đủ độ dài, request pending | Đợi SDK xác minh | Không tới reset nếu thất bại |
| reset | verifyOtp recovery trả thành công và có session/user đúng | Nhập mật khẩu mới | Session sai/hết hạn thì restart |
| saving | Mật khẩu hợp lệ | updateUser | Giữ form nếu lỗi có thể sửa |
| done | updateUser xác nhận thành công | Đăng nhập lại | Báo rõ nếu logout gặp lỗi |

- Chốt email tại lúc gửi; nếu đổi email thì hủy flow cũ, xóa OTP và trạng thái verification, tạo request mới. Disable các action cạnh tranh khi pending; chặn double submit, kết quả request cũ không được ghi đè flow mới. Gửi lại dùng `resetPasswordForEmail` cùng email, không dùng `auth.resend({type:'recovery'})` vì resend không phải API recovery. Xóa ô mã khi resend thành công, hướng dẫn dùng mã mới nhất; backend quyết định hiệu lực mã trước.
- `verifyOtp({email, token: code, type:'recovery'})` là bước xác minh. Kiểm tra không có error, có session và user hợp lệ, email/user ID khớp flow. Tách verify ra khỏi auth event handler; không await các thao tác Supabase lâu trong `onAuthStateChange`. Không dùng type `email`/`magiclink` thay thế recovery chỉ để làm cho request qua. Không dựa vào query string, boolean localStorage, sự tồn tại của session thường hay nút demo làm chứng cứ OTP hợp lệ.
- Trước khi gọi verify, auth flow biết đang xử lý recovery; auth guard không được redirect sang dashboard khi SDK phát PASSWORD_RECOVERY/SIGNED_IN trong khi request đang diễn ra. Chỉ chuyển bước reset dựa vào kết quả verify hợp lệ, đúng identity; global auth guard ưu tiên recovery flow, không cấp quyền từ metadata. Không nhân đôi listener hoặc verify trong useEffect (StrictMode).
- Session recovery của Supabase là phiên xác thực do provider cấp, không mặc định là loại token chỉ được phép đổi mật khẩu. Guard client là kiểm soát UX, không phải lớp bảo mật server; không tuyên bố chặn mọi API ngoài reset nếu backend không thực thi. Giữ nguyên chính sách RLS, role, tài khoản khóa và yêu cầu xác thực mạnh hiện có. Nếu cần bắt buộc recovery-only ở backend, báo yêu cầu thiết kế riêng thay vì giả lập bằng flag.
- Khi bắt đầu forgot từ tab có tài khoản khác đang đăng nhập, thông báo/cho người dùng xác nhận đăng xuất trước khi khôi phục để tránh thay thế session không chủ ý. Với profile đổi mật khẩu, chỉ gửi đến email tài khoản đã xác thực từ `getUser()`, khóa trường email, ràng buộc user ID trước và sau verify. Không reset account khác. Làm sạch dữ liệu cache khi auth identity thay đổi; không truyền OTP/mật khẩu qua tab.
- Refresh/back/cancel: không lưu OTP, password hay proof xác minh trong localStorage/sessionStorage; dữ liệu flow nhạy cảm để trong memory. Nếu mất context, đưa về bước yêu cầu mã mới (fail closed); phiên recovery còn sót phải được xử lý theo chính sách auth đã xác minh, không tự coi là quyền reset. Xử lý logout/cancel đúng session, không xóa session tài khoản khác. Với link recovery cũ đang còn hạn: giữ callback hợp lệ nếu có thể, kiểm tra type và session theo V4; nếu không hỗ trợ, hiển thị yêu cầu gửi mã mới. Không làm hỏng callback đăng ký.

### 43.2. Mẫu tích hợp SDK (khung tham chiếu, điều chỉnh theo source)

```ts
// Trong service dùng singleton Supabase client có sẵn.
// Không dùng snippet như auth guard hoàn chỉnh; controller phải kiểm tra flow,
// pending request, identity, session, race/cancel và chính sách provider.
export const sendRecoveryCode = (email: string) =>
  supabase.auth.resetPasswordForEmail(email.trim());

export const verifyRecoveryCode = (email: string, code: string) =>
  supabase.auth.verifyOtp({ email: email.trim(), token: code, type: 'recovery' });

export const saveNewPassword = (password: string) =>
  supabase.auth.updateUser({ password });
```

Sau verify thành công, lấy user/session đã được SDK xác thực, đối chiếu danh tính với request, chuyển step reset trong cùng tab. Trước update, kiểm tra lại phiên và identity đang đúng flow. Mật khẩu tuân theo cấu hình provider thật. Nếu provider yêu cầu current password, nonce, MFA hay challenge bổ sung, hiển thị đúng yêu cầu. `reauthenticate()` và `updateUser({password, nonce})` là nhánh xác thực lại dành cho người đang đăng nhập khi provider yêu cầu; nonce khác recovery OTP, không dùng thay cho nhau. Nếu đổi mật khẩu có chính sách khác recovery, triển khai nhánh phù hợp SDK, không vô hiệu hóa bảo mật.

Chỉ báo “Đổi mật khẩu thành công” khi updateUser trả success. Dọn state, xóa password/OTP, đăng xuất phiên theo chính sách đã chọn và chuyển về login bằng replace; không tự điều hướng dashboard. Với profile có thể dùng cùng flow và về login để đăng nhập lại, theo yêu cầu V4. Nếu logout lỗi, nói rõ mật khẩu đã cập nhật nhưng cần kết thúc phiên/đăng nhập lại, không báo rằng cập nhật thất bại. Không hứa thu hồi mọi phiên nếu chưa kiểm chứng. Test mật khẩu cũ bị từ chối và mật khẩu mới hoạt động trên tài khoản test.

## U44 — Thiết kế giao diện Email / OTP / Reset

Giữ AuthLayout V5, logo, mascot và typography đang có. Card max-width 480–576px, padding 24–32 desktop / 16–24 mobile, radius 16px, input/button tối thiểu 44px, primary Indigo `#4F46E5`, nền `#F7F7FC`, dark theme theo token V5. Không tạo trang mô phỏng state hoặc copy nguyên HTML prototype. Hỗ trợ keyboard, screen reader, focus rõ, responsive 320/375/390/768/1440.

**Bước 1 — Quên mật khẩu:** icon Mail/Lock, tiêu đề, nội dung “Nhập email để nhận mã xác nhận đặt lại mật khẩu”, email field, CTA “Gửi mã xác nhận”, quay về đăng nhập. Hiện spinner trong nút, validation ngay dưới input; không xóa email khi lỗi. Đối với profile, hiển thị email chỉ đọc và nút gửi mã.

**Bước 2 — Xác minh mã OTP:** tiêu đề “Xác minh email”, mô tả kiểm tra hộp thư và spam, email che bớt, chỉ dùng email thật đang chờ. Step indicator “1 Email → 2 Xác minh → 3 Mật khẩu”. Tái sử dụng OTP component nếu đã có (shadcn InputOTP/input-otp hoặc input đơn semantic với sáu slot hiển thị). Sáu ô số đề xuất 40–48px desktop, co giãn theo chiều rộng mobile, gap 6–8, không tràn ngang 320px. Mã là string; `inputMode="numeric"`, `autoComplete="one-time-code"`, `type="text"`, độ dài đúng cấu hình, chỉ nhận 0–9. Không dùng input number/spinner. Label nhóm “Mã xác nhận”; nếu 6 input thật, label từng chữ số, xử lý focus đúng.

- Gõ số chuyển ô tiếp; Backspace quay lại ô trước khi ô hiện tại rỗng; cho phím mũi tên và Tab hoạt động tự nhiên. Dán toàn bộ OTP ở bất kỳ vị trí hợp lý: bỏ khoảng trắng/dấu phân cách dự kiến, kiểm tra đúng số chữ số; không tự cắt một chuỗi sai độ dài thành mã hợp lệ. Giữ số 0 đầu. Hỗ trợ autofill, mobile keyboard và Ctrl+V; có thể dùng Clipboard API chỉ khi người dùng bấm “Dán mã” và xử lý permission denied bằng hướng dẫn dán thủ công. Không tự đọc clipboard nền.
- Nút “Xác minh mã” bật khi đủ số; không auto verify khi paste để tránh submit nhiều lần. Enter submit hợp lệ, spinner + disabled khi pending. Lỗi inline với aria-live: “Mã không hợp lệ hoặc đã hết hạn. Vui lòng thử lại hoặc yêu cầu mã mới.” Không lộ thông tin tài khoản. Không xóa email khi verify lỗi. Focus ô OTP sau lỗi; khi chuyển step focus heading/field hợp lý.
- Dòng “Chưa nhận được mã?” + “Gửi lại sau 00:59” (ví dụ; theo cooldown thật) → “Gửi lại mã” khi hết chờ. Dùng mốc thời gian deadline thay vì đếm giảm dựa vào số lần timer tick; cleanup interval, đồng bộ khi tab lấy lại focus. Rate limit backend vẫn là nguồn quyết định. Không để đổi email/refresh trở thành cách bypass quota. “Đổi email” và “Quay lại” có hành vi thật.

**Bước 3 — Đặt lại mật khẩu:** tiêu đề “Tạo mật khẩu mới”, hai PasswordField riêng có nút Eye/EyeOff `type=button`, aria-label tiếng Việt, `autoComplete="new-password"`; mặc định ẩn, giữ value/caret khi đổi. Validation RHF/Zod theo repo và policy thật, kiểm tra hai mật khẩu khớp; không hardcode độ dài/độ phức tạp trái Supabase. Không dùng OTP form như form đăng nhập. CTA “Cập nhật mật khẩu”, trạng thái thành công, nút “Về trang đăng nhập”. Giữ form dễ đọc trên dark/mobile.

## U45 — Fix mục Chuyển động nền (Background Motion)

### 45.1. Cơ chế state thật

- Chỉ có một nguồn preference, dùng setting store/context đang tồn tại (Zustand nếu repo dùng). Không tạo state local độc lập trong switch. Dùng Switch controlled (`checked` và `onCheckedChange` với shadcn, hoặc `aria-checked` với role switch). Nút toggle phải tác động tới preference ngay, không chờ reload/Save nếu setting hiện tại là instant apply. Label “Chuyển động nền”, mô tả “Bật hiệu ứng chuyển động trang trí của nền. Tắt để nền đứng yên.” Hiển thị Bật/Tắt rõ ràng, accessible name và keyboard.
- Lưu preference không nhạy cảm bằng persistence mechanism hiện có; nếu chưa có, dùng storage key có namespace/version, ví dụ `learnhub.ui.background-motion.v1`. Kiểm tra giá trị boolean, xử lý storage bị chặn, tránh hydration flash và ghi đè mặc định sai. Nếu app có settings theo tài khoản, không lẫn preference giữa các user; quy định rõ phạm vi device hoặc account. Không lưu credential cùng settings. Nếu đã có setting Reduce motion khác, tách rõ hoặc ánh xạ nhất quán; không đảo ngược boolean.
- `effectiveMotion = preference && !systemReducedMotion && pageAllowsMotion && isVisible` (pageAllowsMotion theo layout hiện hữu). `matchMedia('(prefers-reduced-motion: reduce)')` có listener change, cleanup; `visibilitychange` pause khi tab ẩn, resume đúng khi hiện. Nếu OS yêu cầu reduced motion, mô tả “Thiết bị đang giảm chuyển động” thay vì switch bật nhưng im lặng. Tắt background không làm mất hover/focus/feedback thiết yếu.
- Giữ hiệu ứng/asset nền V3–V5 hiện có nếu hoạt động; sửa wiring trước. Nếu chưa có effect thật, dùng hai lớp gradient/orb CSS nhẹ. Chuyển động rõ ràng nhưng chậm, không gây nhấp nháy, không che chữ; không thêm video autoplay/canvas nặng hoặc thư viện chỉ vì một toggle.

### 45.2. Lớp nền và hiệu năng

Mount background dùng chung tại authenticated layout (Student, Instructor, Admin) và nơi V5 vốn có nền động; không tạo nhiều instance khi chuyển route. Có thể tách `AnimatedBackground` theo convention. Container `position:relative; isolation:isolate;` nền tuyệt đối/fixed trong stacking context đúng; `pointer-events:none`, `aria-hidden=true`, z-index nằm trên màu nền cơ sở nhưng dưới nội dung. Không dùng z-index âm làm nền chìm sau body. Card có nền opaque hợp lý; vùng trống xung quanh card cần nhìn thấy hiệu ứng, không giảm tương phản chữ để làm lộ nền. Nền không chặn click, form, dialog, sidebar hay scroll.

Ví dụ CSS tham chiếu, ưu tiên token hiện có:

```css
.portal-shell { position: relative; isolation: isolate; min-height: 100dvh; }
.portal-motion-bg { position: absolute; inset: 0; overflow: hidden; pointer-events: none; z-index: 0; }
.portal-content { position: relative; z-index: 1; }
.portal-motion-orb {
  position: absolute; width: 48vw; height: 48vw; max-width: 620px;
  max-height: 620px; top: -10%; left: -8%; border-radius: 50%;
  background: radial-gradient(circle, rgba(79,70,229,.17), transparent 70%);
  transform: translate3d(0,0,0);
}
.portal-motion-orb--secondary { top: 40%; left: 62%; background: radial-gradient(circle, rgba(164,161,255,.19), transparent 70%); }
.portal-motion-bg[data-motion="on"] .portal-motion-orb { animation: portal-drift 14s ease-in-out infinite alternate; }
.portal-motion-bg[data-motion="on"] .portal-motion-orb--secondary { animation-duration: 19s; animation-direction: alternate-reverse; }
.portal-motion-bg[data-motion="off"] .portal-motion-orb { animation: none; transform: none; }
@keyframes portal-drift { from { transform: translate3d(0,0,0) scale(1); } to { transform: translate3d(12vw,5vh,0) scale(1.12); } }
@media (prefers-reduced-motion: reduce) { .portal-motion-orb { animation: none !important; transform: none !important; } }
```

Không sao chép nếu xung đột với layout CSS thực tế. Tránh animate filter blur lớn, background-position gây repaint toàn viewport, state React mỗi frame, interval chạy liên tục khi off. Với canvas/rAF hiện có, cancel frame và cleanup khi off/unmount/hidden; không chỉ đặt opacity=0 mà animation vẫn chạy. Giữ static gradient khi off. Dùng DevTools xác minh computed `animation-name`, `animation-play-state`, transform theo thời gian, layer ordering và CPU; không chỉ kiểm tra switch đổi màu.

### 45.3. Nghiệm thu hành vi

Bật switch → nền thật sự di chuyển trong vài giây, không reload. Tắt → ngừng animation ngay, nền tĩnh. Chuyển route giữa dashboard/hồ sơ/khóa học → preference nhất quán; reload → giữ giá trị. Đổi theme sáng/tối → hiệu ứng vẫn thấy nhưng chữ đủ tương phản. Tab ẩn → pause/cleanup. OS reduced motion → nền đứng yên, có giải thích. Mobile không lag đáng kể, không overflow hoặc chặn tương tác. Nếu hiệu ứng bị che bởi wrapper opaque, xử lý đúng lớp, không làm toàn bộ UI trong suốt.

## U46 — Kiểm thử hồi quy (ít nhất các ca sau)

Dùng tài khoản test được phép, local/staging trước. Không chạy mutation production ngoài phạm vi được cho phép. Chỉ dùng mock cho unit/integration test; production không có mã mặc định. Mỗi ca ghi PASS/FAIL/NOT RUN, môi trường, mô tả kết quả thật; không lưu OTP/mật khẩu/token vào screenshot hoặc log. Chạy scripts lint/typecheck/test/build thực tế, bổ sung tests theo công cụ repo. Nếu có Playwright/Cypress, dùng E2E cho same-tab recovery, auth guard, responsive và motion.

| ID | Ca kiểm thử | Kết quả mong đợi |
|---|---|---|
| F01 | Gửi recovery từ email hợp lệ | Email chứa mã thật, UI bước OTP, không mở tab mới |
| F02 | Email chưa đăng ký | Phản hồi trung tính, không tạo user |
| F03 | Email sai định dạng | Validation, không gọi API |
| F04 | Gmail thật | Nhận mã từ đúng template; không chỉ test mail catcher |
| F05 | Dán mã có số 0 đầu | Giữ nguyên chuỗi, đủ slot |
| F06 | Dán chuỗi sai độ dài/chữ cái | Không verify mã bị cắt hoặc sai |
| F07 | Gõ, Backspace, keyboard, autofill | Focus và giá trị đúng |
| F08 | OTP sai/hết hạn | Báo lỗi, không vào reset |
| F09 | OTP đã dùng lại | Backend từ chối theo policy; không fake success |
| F10 | OTP hợp lệ | Session/user đúng, reset cùng tab, không đá dashboard |
| F11 | Double click/StrictMode | Không gửi/verify/update lặp |
| F12 | Gửi lại trước/sau cooldown, 429 | UI và backend xử lý đúng giới hạn |
| F13 | Đổi email khi chờ mã | Xóa state cũ, ràng buộc email mới |
| F14 | Mạng lỗi/SMTP lỗi | Phản hồi đúng, retry an toàn |
| F15 | Direct reset URL, session thường hoặc fake flag | Không mở reset qua UI khi thiếu flow hợp lệ |
| F16 | Refresh/back/cancel giữa các bước | Fail closed, restart an toàn, không leak session |
| F17 | Account khác đăng nhập/multiple tabs | Không reset nhầm, không truyền bí mật |
| F18 | Profile student/instructor/admin | Email chỉ đọc, đúng danh tính, OTP thực |
| F19 | Policy nonce/current password/MFA | Tôn trọng cấu hình, không bypass |
| F20 | Hai mật khẩu không khớp/chưa đạt policy | Không submit, lỗi rõ |
| F21 | Eye toggles | Độc lập, không mất value, không submit |
| F22 | Update password thành công/thất bại | Chỉ success khi API xác nhận, xử lý logout |
| F23 | Login bằng password cũ/mới | Cũ bị từ chối, mới hoạt động |
| F24 | Link recovery legacy | Xử lý an toàn hoặc hướng dẫn xin mã mới |
| F25 | Signup/confirm email/login 3 vai trò | Không hồi quy, không tự cấp admin |
| F26 | OTP UI 320/375/390/768/1440, zoom 200%, dark | Không tràn, focus/contrast/labels phù hợp |
| F27 | Switch on/off | Hiệu ứng thật chạy/ngừng ngay |
| F28 | Đổi route/reload | Preference vẫn nhất quán |
| F29 | Light/dark và ba portal | Nền đúng lớp, chữ rõ |
| F30 | OS reduced motion, đổi khi đang mở app | Nền đứng yên, giải thích đúng |
| F31 | Tab ẩn, unmount | Không còn timer/rAF/leak không cần thiết |
| F32 | Click, scroll, modal, form khi nền bật | Không bị background chặn |
| F33 | Storage lỗi/giá trị hỏng | Fallback hợp lệ, không crash |
| F34 | Kiểm tra DevTools/hiệu năng trước-sau | Không render mỗi frame, không layout shift rõ rệt |
| F35 | RLS và UI admin | Không hồi quy quyền, không có Yêu cầu quản trị |

## U47 — Bàn giao và tiêu chí hoàn tất

- Báo cáo nguyên nhân lỗi thực tế, file sửa, flow cũ/mới, mapping route, state machine, cấu hình hosted cần thao tác, ảnh local/staging nếu có. Tạo tài liệu `docs` theo convention repo, kèm mẫu email và cách rollback. Ghi rõ nếu chỉ có template file chứ hosted chưa áp dụng.
- Chỉ coi chức năng OTP hoàn tất end-to-end khi email thật nhận mã, xác minh đúng, reset ở cùng tab, mật khẩu mới đăng nhập được. Chỉ coi motion fix hoàn tất khi switch thay đổi animation thực tế và giữ preference sau reload.
- Cập nhật test U31/U37/U39 của V5 từ link recovery sang OTP; giữ test signup link riêng. Không để đặc tả cũ xung đột với hành vi mới. Ghi rõ phần chưa triển khai/kiểm thử và lý do.
- Không tự đổi cấu hình hosted, commit, push hay deploy. Báo cáo các lệnh test đã chạy, kết quả thật và blocker. Không chỉ trả lại đề xuất.

## Prompt ngắn thực thi

Đọc AGENTS.md, source, package.json và các file V4, V5, Learn365_V5_1_OTP_Background_Motion_Fix_VI.md. Thực hiện trực tiếp U41–U47 trên mã nguồn hiện tại. Thay link quên/đổi mật khẩu bằng OTP recovery do Supabase gửi qua template Reset password chứa {{ .Token }}. Dùng resetPasswordForEmail → verifyOtp type recovery → updateUser; giao diện email/OTP/reset cùng tab, paste mã, resend/cooldown, eye toggle, guard không đá về dashboard. Giữ nguyên xác nhận đăng ký, các portal, RLS, quyền admin và toàn bộ thiết kế V5. Sửa nút Chuyển động nền bằng shared state/persistence và animation thật, tôn trọng reduced motion. Chạy lint/typecheck/test/build và kiểm thử F01–F35 theo môi trường có thật. Viết template/checklist Supabase, không thay hosted/commit/push/deploy khi chưa được phép. Báo PASS/FAIL/NOT RUN trung thực, sửa code chứ không chỉ lập kế hoạch.

## Nguồn kỹ thuật chính thức đã đối chiếu

- https://supabase.com/docs/guides/auth/auth-email-templates
- https://supabase.com/docs/reference/javascript/auth-resetpasswordforemail
- https://supabase.com/docs/reference/javascript/auth-verifyotp
- https://supabase.com/docs/reference/swift/v3/auth-resetpasswordforemail (mô tả xác minh mã recovery; thực thi dự án dùng JS SDK)
- https://supabase.com/docs/reference/javascript/auth-updateuser
- https://supabase.com/docs/reference/javascript/auth-reauthenticate
- https://supabase.com/docs/guides/auth/password-security
- https://supabase.com/docs/guides/auth/auth-email-passwordless (cấu hình OTP và expiry dùng chung; không dùng signInWithOtp cho recovery)
- https://supabase.com/changelog/46599-changes-to-email-template-customisation-on-free-tier

Các tên route/component, kích thước, thời gian cooldown và expiry đề xuất phải đối chiếu repo và cấu hình thật. Bản đặc tả không có quyền truy cập source hiện tại hoặc Supabase hosted nên chưa xác nhận triển khai, gửi mail, motion hoặc kiểm thử thành công.
