# V5.1.2 · Recovery OTP 8 chữ số

## Production frontend 2026-12-16

**PASS deployment:** commit `94267dd` được đóng gói bằng `git archive HEAD` và deploy thủ công tới project `bin-b827/learn_hub`, ID `prj_liviDcsTn8vClJ1Q5TegFn7WW8Hw`. Deployment `dpl_7eoYpcQDFto8rMzu8pignhTUaTCz` có target production, trạng thái `READY`; `vercel inspect learnhub-omega.vercel.app` xác nhận alias chính và alias phụ cùng trỏ bản mới. Build production dùng cấu hình Vercel hiện có; `vercel.json` tiếp tục tắt Git auto deploy cho `main`.

**PASS HTTP smoke có giới hạn:** `vercel curl` qua Deployment Protection trả 200 cho `/forgot-password`, `/reset-password`, `/auth/recovery`; các route này có `Cache-Control: no-store` và `Referrer-Policy: no-referrer`. Asset thiếu `/assets/missing.js` trả 404. Vercel Authentication vẫn bật; smoke này không chứng minh truy cập công khai hoặc Auth hoạt động trong browser.

**NOT RUN hosted provider:** chưa có inbox test được phép để xác minh body Reset Password hosted, mã OTP 8 chữ số, phiên recovery, cập nhật mật khẩu và đăng nhập lại. Không thay template/Auth settings hosted hoặc apply migration remote. Nếu hosted vẫn gửi link V4, callback tương thích trong frontend tiếp tục xử lý link, nhưng kết quả này chưa được kiểm tra sau deploy.

## Phạm vi và cấu hình

Frontend `/forgot-password` trước đây nhận 6 hoặc 8 chữ số; Supabase hosted ref đã đối chiếu trong V5.1.1 phát OTP 8 chữ số. Bản này cố định recovery OTP là 8 tại `src/features/auth/recovery-otp.ts`, dùng trong kiểm tra Zod, input và nút xác minh. Cấu hình `supabase/config.toml` local đổi từ 6 sang 8. Cấu hình này dùng chung cho Email OTP local; nonce reauthentication và MFA không dùng hằng số recovery. Không có migration, thay đổi RLS, secret hoặc thay đổi hosted Auth settings.

Template `supabase/templates/recovery.html` tiếp tục dùng `{{ .Token }}`. Signup confirmation, callback link recovery cũ, `resetPasswordForEmail`, `verifyOtp(type: 'recovery')`, kiểm tra identity/session và `updateUser` giữ nguyên. Mã thật không được ghi vào báo cáo.

## Kiểm thử

| Kiểm tra | Kết quả | Giới hạn |
|---|---|---|
| Nhập 6/7 số, Enter/form submit | PASS RTL | Không gọi verify; hiển thị lỗi độ dài |
| Nhập/dán 8 số có số 0 đầu | PASS RTL | Gửi nguyên chuỗi 8 ký tự tới service |
| Dán có khoảng trắng, chữ, quá 8 số | PASS RTL | Chỉ loại khoảng trắng; từ chối chuỗi sai |
| Verify sai, resend và guard reset | PASS RTL | Provider được mock |
| Signup/login và các luồng app khác | PASS unit suite | Chưa kiểm tra browser hosted |
| Lint, format, typecheck, test, build, diff check | PASS | 177/177 test; build vẫn cảnh báo chunk >500 kB |
| Local Auth/Mailpit sau đổi config | BLOCKED | Docker Desktop Linux Engine từ sandbox trả `permission denied`; chưa chạy probe |
| Hosted email, role và reset thật | NOT RUN | Cần inbox test được phép và template Reset Password đúng project |

Sau khi được phép phát hành, kiểm tra chính xác Vercel project/alias và Supabase ref trong runbook. Kiểm tra template Reset Password hosted riêng; thông tin V5.1.1 cho thấy subject và độ dài 8 đã đúng nhưng body còn link. Giữ template link cũ cho đến khi bản frontend sẵn sàng và có inbox test. Dùng account tổng hợp, xác minh email OTP 8 chữ số, mã sai/hết hạn/dùng lại, reset mật khẩu và đăng nhập lại trên đúng project. Không suy ra hosted PASS từ test mock hoặc Mailpit.
