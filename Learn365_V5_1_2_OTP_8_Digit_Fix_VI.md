# Learn365 / LearnHub V5.1.2 — Đồng bộ OTP 8 chữ số

## Mục tiêu và phạm vi

Email Reset password hiện đã gửi mã OTP gồm 8 chữ số, nhưng form xác minh chỉ nhận 6. Sửa lỗi trên mã nguồn hiện tại; V5.1.2 ghi đè toàn bộ giả định 6 chữ số trong luồng recovery của V5.1 và V5.1.1. Giữ nguyên template `{{ .Token }}`, thiết kế V5, motion fix, các portal, phân quyền, RLS, xác nhận đăng ký và chức năng khác. Không tự thay đổi hosted Auth settings, không tạo OTP riêng, không dùng mã thật trong log/test.

## U48 — Rà soát và đồng bộ độ dài OTP

- Đọc AGENTS.md, package.json, V5, V5.1 và source thật; kiểm tra git status, giữ thay đổi hiện có. Xác định đúng project Supabase local/hosted (không in secret).
- Tìm `maxLength={6}`, `slice(0, 6)`, `substring(0, 6)`, `length === 6`, `length !== 6`, `length(6)`, regex `\\d{6}`, `Array.from({length: 6})`, OTP_LENGTH, InputOTPGroup/InputOTPSlot và các thông báo/validation tương đương. Kiểm tra form, schema, state, hook, service, test; không thay mọi số 6 trong repo một cách mù quáng.
- Xác minh cấu hình Email OTP length của project. Chọn 8 cho recovery theo email thực tế. Đặt một hằng số dùng chung `RECOVERY_OTP_LENGTH = 8` hoặc config public đã được kiểm chứng. Nếu dùng Vite env thì phải đồng bộ từng môi trường, validate giá trị lúc khởi tạo và cập nhật .env.example (không lưu secret). Không suy đoán độ dài theo mã vừa nhập. Các luồng OTP khác chỉ thay khi xác minh dùng chung cấu hình; nonce reauthentication/MFA không mặc nhiên dùng cùng độ dài.

## U49 — Sửa giao diện và schema

- Hiển thị hướng dẫn “Nhập mã xác nhận gồm 8 chữ số”; nếu dùng InputOTP thì đủ 8 slot (có thể nhóm 4 + 4), co giãn trên mobile, hoặc giữ input đơn hiện có và cho nhận đủ 8 chữ số. Dùng `type="text"`, `inputMode="numeric"`, `autoComplete="one-time-code"`. OTP luôn là string để giữ số 0 đầu.
- Cho phép gõ số, Ctrl+V, paste cả 8 chữ số, xóa và sửa. Chỉ loại bỏ khoảng trắng phân tách khi paste; từ chối chữ cái/chuỗi dài hơn 8 thay vì cắt thành một mã khác. Không để native maxLength cắt mất phần paste trước khi kiểm tra: nếu dùng maxLength=8 thì xử lý onPaste trước, hoặc dùng input không maxLength và giới hạn trong handler. Không tự gửi mã khi paste.
- Schema Zod (nếu dự án đang dùng) và submit guard kiểm tra đúng 8 chữ số; nút xác minh chỉ bật khi đủ 8 và không pending. Nếu thiếu, báo “Vui lòng nhập đủ 8 chữ số” mà không gọi API. Cập nhật mô tả, accessibility, lỗi inline và test.

Ví dụ logic (thích ứng vào component thật, không ghi đè toàn bộ auth):

```tsx
const RECOVERY_OTP_LENGTH = 8;
const isValidRecoveryOtp = (value: string) =>
  /^[0-9]+$/.test(value) && value.length === RECOVERY_OTP_LENGTH;

function handleOtpChange(raw: string) {
  const value = raw.replace(/\s/g, '');
  if (!/^[0-9]*$/.test(value) || value.length > RECOVERY_OTP_LENGTH) return;
  setOtp(value);
}
// input type=text, inputMode=numeric, autoComplete=one-time-code,
// value={otp}, onChange={e => handleOtpChange(e.target.value)}
// disabled={isVerifying || !isValidRecoveryOtp(otp)}
```

Nếu dùng schema Zod: `z.string().length(RECOVERY_OTP_LENGTH).regex(/^[0-9]+$/)`. Không dùng Number, parseInt hay OTP slice(0,6).

## U50 — Xác minh recovery cùng tab

- Giữ `resetPasswordForEmail(email)` và `verifyOtp({ email, token: otp, type: 'recovery' })`. Gửi nguyên chuỗi đủ 8 chữ số. Kiểm tra submit guard kể cả Enter/form submit. Không dùng `signInWithOtp`, không đổi type để né lỗi, không bypass Supabase.
- Chỉ chuyển bước tạo mật khẩu sau khi provider xác minh thành công, có session và user đúng danh tính flow. Giữ recovery guard V5.1, không redirect dashboard. Kiểm tra lại session/identity trước `updateUser({password: newPassword})`; giữ xác thực bổ sung nếu provider yêu cầu.
- Nếu mã sai/hết hạn, giữ email và hiện lỗi; gửi lại bằng resetPasswordForEmail theo cooldown thật, xóa mã cũ trên form, hướng dẫn dùng thư mới nhất. Không ghi OTP/password/session vào console, URL hay storage tự tạo. Không gửi mã thật trong báo cáo.
- Giữ nút hiện/ẩn mật khẩu, xử lý thành công/lỗi và điều hướng cùng tab như V5.1. Không xóa hoặc thay template signup. Không thay đổi Supabase hosted settings nếu chưa được yêu cầu.

## U51 — Kiểm thử và bàn giao

| Ca                                               | Kết quả mong đợi                                          |
| ------------------------------------------------ | --------------------------------------------------------- |
| Nhập 6 hoặc 7 số                                 | Không cho submit, không gọi verifyOtp                     |
| Nhập 8 số                                        | Nút xác minh bật                                          |
| Dán 8 số bắt đầu bằng 0 (dữ liệu giả trong test) | Giữ nguyên cả 8 ký tự và số 0 đầu                         |
| Dán hơn 8 số hoặc có chữ                         | Từ chối, không cắt thành mã hợp lệ                        |
| Dán mã có khoảng trắng phân cách                 | Chuẩn hóa thành đúng 8 số                                 |
| Nhập mã sai/hết hạn                              | Backend từ chối, không vào reset                          |
| Gửi lại mã                                       | Cooldown, xóa mã trên form, dùng email mới nhất           |
| OTP hợp lệ                                       | verifyOtp type recovery thành công, chuyển reset cùng tab |
| Đặt mật khẩu mới                                 | Chỉ báo thành công khi updateUser thành công              |
| Dark/light, mobile 320px, keyboard               | Không tràn, nhập/dán hoạt động                            |
| Luồng signup và login                            | Không hồi quy                                             |

Chạy lint/typecheck/test/build theo package.json. Test thật chỉ với tài khoản test được phép và đúng môi trường Supabase. Ghi PASS/FAIL/NOT RUN theo kết quả thực tế, không tự khẳng định OTP đã chạy nếu chưa nhận/verify email thật. Nếu local và hosted khác độ dài, ghi rõ config cần đồng bộ. Cập nhật hướng dẫn V5.1 về độ dài, template và các file sửa. Không commit, push, deploy khi chưa được yêu cầu.

## Tham khảo chính thức

- https://supabase.com/docs/guides/local-development/cli/config — auth.email.otp_length (6–10 chữ số).
- https://supabase.com/docs/reference/javascript/auth-verifyotp
- https://supabase.com/docs/guides/auth/auth-email-templates
