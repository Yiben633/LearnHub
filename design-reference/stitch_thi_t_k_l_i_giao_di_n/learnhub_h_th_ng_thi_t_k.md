---
name: "LearnHub — Hệ thống thiết kế"
description: "Hệ thống giao diện sáng, gọn, rõ thứ bậc thông tin cho nền tảng học trực tuyến LearnHub với 4 không gian Công khai, Học viên, Giảng viên và Quản trị viên."
---

## Overview

LearnHub là nền tảng học trực tuyến bằng tiếng Việt gồm 4 không gian: Công khai, Học viên (Student), Giảng viên (Instructor) và Quản trị viên (Admin). Hệ thống thiết kế hướng tới sự **sáng sủa, mạch lạc, đáng tin cậy** theo phong cách **Modern EdTech / Clean SaaS**, sử dụng các panel trắng sắc nét nổi trên nền xám tím dịu `#F7F7FC`, nhấn bằng sắc Indigo `#4F46E5` và chữ chính `#191731`.

Mọi thành phần và bố cục đều phục vụ mục tiêu: làm rõ thứ bậc thông tin, thao tác chính và trạng thái dữ liệu thực (đang tải, rỗng, lỗi có nút thử lại, thành công) mà không thêm hiệu ứng trang trí thừa hay trạng thái giả.

## Colors

Bảng màu giữ nguyên các mã màu cốt lõi từ hệ thống hiện tại của LearnHub và mở rộng các vai trò tương phản đạt chuẩn WCAG AA (>= 4.5:1). Khu vực portal hỗ trợ bảng màu tối (`dark:`) theo thiết lập hệ điều hành.

- **Indigo (`#4F46E5`) & Indigo Tint (`#EEEDFF`):** Màu thương hiệu chính cho CTA, trạng thái đang chọn và vùng nhấn.
- **Ink (`#191731`) & Canvas (`#F7F7FC`):** Chữ chính độ tương phản cao trên nền trang xám tím rất nhạt.
- **Border Subtle (`#DEDDEC`):** Đường viền mảnh phân tách panel, bảng và ô nhập liệu.
- **Semantic Status:** `success`, `warning`, `error` chỉ dùng để truyền đạt trạng thái (đạt, chờ duyệt, từ chối/lỗi), luôn đi kèm nhãn chữ hoặc icon.

```yaml
colors:
  indigo: "#4F46E5"
  indigo-tint: "#EEEDFF"
  ink: "#191731"
  canvas: "#F7F7FC"
  border-subtle: "#DEDDEC"
  light:
    primary: "#4F46E5"
    on-primary: "#FFFFFF"
    primary-container: "#EEEDFF"
    on-primary-container: "#1D00A5"
    secondary: "#413F82"
    on-secondary: "#FFFFFF"
    secondary-container: "#E2DFFF"
    on-secondary-container: "#140F54"
    surface: "#F7F7FC"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F2EFFF"
    surface-container: "#EEEDFF"
    surface-container-high: "#E3E0F4"
    on-surface: "#191731"
    on-surface-variant: "#464555"
    outline: "#777587"
    outline-variant: "#DEDDEC"
    success: "#006D30"
    on-success: "#FFFFFF"
    success-container: "#C5FFCA"
    on-success-container: "#00210A"
    warning: "#9B4500"
    on-warning: "#FFFFFF"
    warning-container: "#FFEDE5"
    on-warning-container: "#331200"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFEDEA"
    on-error-container: "#410002"
  dark:
    primary: "#A4A1FF"
    on-primary: "#1D00A5"
    primary-container: "#3323CC"
    on-primary-container: "#E2DFFF"
    secondary: "#C3C0FF"
    on-secondary: "#140F54"
    secondary-container: "#2A276A"
    on-secondary-container: "#E2DFFF"
    surface: "#1A192D"
    surface-container-lowest: "#141324"
    surface-container-low: "#222038"
    surface-container: "#2A2842"
    surface-container-high: "#34324E"
    on-surface: "#F2EEFF"
    on-surface-variant: "#C7C4D8"
    outline: "#918FA1"
    outline-variant: "#464555"
```

## Typography

Hệ thống sử dụng cặp font Google Fonts hỗ trợ đầy đủ dấu tiếng Việt: **Mulish** cho tiêu đề (hiện đại, hình học gọn gàng), **Instrument Sans** cho nội dung giao diện và biểu mẫu (khoảng mở rộng, dễ đọc ở kích thước nhỏ), cùng **Source Code Pro** cho số liệu, mã khóa học và thời lượng (`tabular-nums`).

Icons: Lucide

```yaml
typography:
  display-lg:
    fontFamily: "Mulish"
    fontSize: 40px
    fontWeight: 800
    lineHeight: 48px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Mulish"
    fontSize: 30px
    fontWeight: 800
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Mulish"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.3px
  headline-lg-mobile:
    fontFamily: "Mulish"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Mulish"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.2px
  headline-sm:
    fontFamily: "Mulish"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Bố cục tuân theo lưới bước **4 px** và bội **8 px**.
- **Không gian Công khai:** Vùng nội dung canh giữa tối đa `1152px`; catalog desktop 3 cột, tablet 2 cột, mobile 1 cột (`375px`).
- **Trang Tài khoản (Auth):** Biểu mẫu canh giữa rộng tối đa `576px` với viền nhấn màu chính ở mép trên.
- **Không gian Portal:** Rộng tối đa `1280px` (Admin có thể mở rộng thêm để chứa bảng). Từ `1024px`, Học viên dùng menu ngang trên topbar; Giảng viên và Admin dùng sidebar cố định bên trái. Dưới `1024px`, điều hướng chuyển vào drawer. Bảng rộng cuộn ngang bên trong panel chứa bảng.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Phân cấp chiều sâu ưu tiên **tầng bề mặt + viền mảnh `#DEDDEC`** kết hợp bóng đổ rất nhẹ (`0 1px 3px rgba(25, 23, 49, 0.05)`) cho các panel trắng (`surface-container-lowest`) trên nền `surface` (`#F7F7FC`). Tránh bóng đổ nặng hoặc viền dày; dialog và drawer sử dụng lớp phủ mờ nhẹ và bóng đổ tách biệt rõ khỏi nội dung nền.

## Shapes

Ngôn ngữ bo góc nhất quán theo kích thước thành phần:
- Điều khiển nhỏ, nút bấm, ô nhập liệu: `8px` (`DEFAULT`)
- Thẻ khóa học và panel nội dung: `16px` (`lg`)
- Section lớn, hero banner: `20px` (`xl`)
- Badge trạng thái và avatar: `9999px` (`full`)

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Chuyển động nhanh, dứt khoát và tôn trọng `prefers-reduced-motion: reduce` (tắt toàn bộ chuyển động trang trí và chuyển cảnh khi người dùng bật). Chỉ animate `transform`, `opacity` và màu sắc.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Ngôn ngữ:** Toàn bộ giao diện, nhãn nút, thông báo lỗi và trạng thái dùng **tiếng Việt** tự nhiên, ngắn gọn, cụ thể.
- **Nhãn hành động:** Dùng cụm động từ chỉ kết quả rõ ràng (*"Ghi danh miễn phí"*, *"Tiếp tục học"*, *"Gửi duyệt"*, *"Duyệt và xuất bản"*, *"Thử lại"*), không dùng chữ chung chung như *"OK"* hay *"Submit"*.
- **Trạng thái dữ liệu:** Mọi màn hình lấy dữ liệu đều có 4 trạng thái rõ ràng: đang tải (skeleton), có dữ liệu, rỗng (kèm hướng dẫn/CTA tiếp theo) và lỗi (kèm nút thử lại). Không hiển thị trạng thái thành công giả hoặc tiết lộ đáp án đúng trước khi nộp bài.
- **Số liệu & thời gian:** Luôn dùng `tabular-nums` cho điểm số, phần trăm tiến độ, thời lượng (`45 phút`, `12 bài`) và ngày tháng (`15/12/2026`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
