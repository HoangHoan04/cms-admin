<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/ledio-dark.svg">
    <img alt="Ledio" src=".github/assets/ledio.svg" height="64">
  </picture>
</p>

<h1 align="center">cms-admin</h1>

<p align="center">Trang quản trị của Ledio: nội dung, lịch phát, giám sát màn hình, báo cáo và phân quyền.</p>

<p align="center">
  <a href="https://github.com/HoangHoan04/cms-admin/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/HoangHoan04/cms-admin/actions/workflows/ci.yml/badge.svg?branch=main"></a>
  <a href="LICENSE"><img alt="Giấy phép AGPL-3.0" src="https://img.shields.io/badge/gi%E1%BA%A5y_ph%C3%A9p-AGPL--3.0-2447D6"></a>
  <img alt="React 19" src="https://img.shields.io/badge/React-19-087EA4?logo=react&logoColor=white">
  <img alt="Vite 8" src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white">
  <img alt="Node.js 22" src="https://img.shields.io/badge/Node.js-22-5FA04E?logo=nodedotjs&logoColor=white">
</p>

![Trang Tổng quan với dữ liệu mẫu](.github/assets/home.png)

| Giám sát | Thư viện media | Lịch phát |
| --- | --- | --- |
| ![Trang Giám sát](.github/assets/monitor.png) | ![Trang Thư viện media](.github/assets/media.png) | ![Trang Lịch phát](.github/assets/schedule.png) |

Ledio là phần mềm quản lý nội dung cho TV, máy chiếu và màn hình ở nhiều chi nhánh. Repo này là trang quản trị. Muốn dựng cả hệ thống để dùng thật, xem [hướng dẫn tự triển khai](https://github.com/HoangHoan04/cms#tự-triển-khai).

| Repo | Vai trò | Công nghệ |
| --- | --- | --- |
| [cms-api](https://github.com/HoangHoan04/cms-api) | Máy chủ REST và Socket.IO | NestJS 11, PostgreSQL, Redis |
| [cms-admin](https://github.com/HoangHoan04/cms-admin) | Trang quản trị trên trình duyệt | React 19, Vite, Tailwind CSS 4 |
| [cms-player](https://github.com/HoangHoan04/cms-player) | Trình phát, chạy trong trình duyệt hoặc trong vỏ ứng dụng | React 19, Vite |
| [cms](https://github.com/HoangHoan04/cms) | Vỏ ứng dụng cho Windows, Linux, Android và hướng dẫn chung | Electron, Kotlin |

## Chạy trên máy

Cần Node.js 22.13 trở lên trong nhánh 22 và [cms-api](https://github.com/HoangHoan04/cms-api#chạy-trên-máy) đang chạy.

```bash
git clone https://github.com/HoangHoan04/cms-admin.git
cd cms-admin
npm ci
echo 'VITE_API_BASE_URL="http://localhost:4300"' > .env
npm run dev
```

Trang mở ở http://localhost:3510.

| Biến | Ý nghĩa |
| --- | --- |
| `VITE_API_BASE_URL` | Địa chỉ cms-api, không có `/api` ở cuối. Bỏ trống thì dùng `http://localhost:4300` |

## Đưa lên máy chủ

Biến `VITE_*` được ghi cứng vào bản build, nên đặt địa chỉ thật ngay lúc build:

```bash
VITE_API_BASE_URL=https://ledio.example.com npm run build
```

Thư mục `dist` là trang tĩnh, phục vụ bằng nginx theo [cấu hình mẫu](https://github.com/HoangHoan04/cms#4-cấu-hình-nginx-và-https). Đưa lên Vercel cũng được, [`vercel.json`](vercel.json) đã cấu hình sẵn đường dẫn.

<details>
<summary>Dùng Docker</summary>

```bash
docker build --build-arg VITE_API_BASE_URL=https://ledio.example.com -t ledio-admin .
docker run -d --name ledio-admin --restart unless-stopped \
  --add-host api:host-gateway -p 127.0.0.1:8080:80 ledio-admin
```

nginx trong image chuyển `/api/` tới máy có tên `api`, thiếu tên này thì container không khởi động. Image không chuyển tiếp `/socket.io/` và chỉ nhận tệp tối đa 1 MB qua `/api/`, nên nginx bên ngoài vẫn cần chuyển thẳng `/api/` và `/socket.io/` tới cms-api như cấu hình mẫu.

</details>

## Lệnh hay dùng

| Lệnh | Việc làm |
| --- | --- |
| `npm run dev` | Chạy và tự nạp lại khi sửa mã |
| `npm run build` | Kiểm tra kiểu rồi build vào `dist` |
| `npm run preview` | Xem thử bản đã build |
| `npm run lint`, `npm run typecheck` | Kiểm tra trước khi đẩy |

## Cấu trúc

```text
src/
├── pages/        Từng trang
├── components/   Thành phần giao diện dùng chung
├── layout/       Khung trang, menu, tìm nhanh
├── hooks/        Gọi API bằng React Query
├── services/     Lớp gọi API, xuất Excel
└── store/        Trạng thái chung bằng Zustand
```

## Đóng góp

1. Tạo nhánh từ `main`, sửa và mở pull request.
2. Viết commit và tiêu đề pull request theo [Conventional Commits](https://www.conventionalcommits.org/): loại bằng tiếng Anh, mô tả bằng tiếng Việt, tối đa 72 ký tự. Ví dụ: `fix(player): giữ âm lượng sau khi khởi động lại`.
3. Chạy các lệnh kiểm tra ở trên trước khi đẩy lên. CI chạy lại đúng các lệnh đó.

## Giấy phép

Bản quyền © 2026 HoangHoan. Ledio phát hành theo [GNU Affero General Public License phiên bản 3](LICENSE) (AGPL-3.0).

- Bạn được xem, tự triển khai, sửa và phân phối lại mã nguồn.
- Khi phân phối Ledio, hoặc cho người khác dùng bản bạn đã sửa qua mạng, bạn phải cung cấp mã nguồn của bản đó cho họ theo cùng giấy phép.
- Phần mềm được cung cấp nguyên trạng, không kèm bảo hành.

Đây chỉ là tóm tắt, nội dung có hiệu lực là tệp [LICENSE](LICENSE).
