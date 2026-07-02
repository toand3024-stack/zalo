# Webhook Zalo Bot gọi Cloudflare AI

Dự án Node.js Serverless (tối ưu cho Vercel) dùng để xây dựng Webhook cho Zalo OA (Official Account), tích hợp gọi API mô hình ngôn ngữ lớn `@cf/meta/llama-3.1-8b-instruct` từ Cloudflare Workers AI.

Tác giả: **Toàn Đinh**

---

## 🛠️ Cấu hình biến môi trường (Environment Variables)

Dự án yêu cầu các biến môi trường sau được cấu hình để hoạt động chính xác. Bạn có thể tạo file `.env` ở môi trường local hoặc cấu hình trực tiếp trên giao diện của Vercel:

| Tên biến | Mô tả |
| :--- | :--- |
| `ZALO_ACCESS_TOKEN` | Access Token của Zalo Official Account dùng để gửi tin nhắn. |
| `CLOUDFLARE_ACCOUNT_ID` | Account ID của tài khoản Cloudflare của bạn. |
| `CLOUDFLARE_API_TOKEN` | API Token được cấp quyền truy cập Workers AI của Cloudflare. |

---

## 💻 Chạy thử nghiệm ở Local

### 1. Cài đặt thư viện:
```bash
npm install
```

### 2. Tạo file `.env` tại thư mục gốc:
```env
ZALO_ACCESS_TOKEN=your_zalo_access_token
CLOUDFLARE_ACCOUNT_ID=your_cloudflare_account_id
CLOUDFLARE_API_TOKEN=your_cloudflare_api_token
```

### 3. Khởi chạy Server Local:
```bash
node api/webhook.js
```
Server sẽ chạy tại `http://localhost:3000` và sẵn sàng nhận webhook tại đường dẫn `http://localhost:3000/api/webhook`. Bạn có thể sử dụng các công cụ như `ngrok` hoặc `localtunnel` để public URL local này thành URL HTTPS công khai nhằm kiểm thử với Zalo.

Hoặc sử dụng Vercel CLI để chạy local:
```bash
vercel dev
```

---

## 🚀 Hướng dẫn Deploy lên Vercel

### Cách 1: Sử dụng Vercel CLI (Nhanh chóng & Dễ dàng)

1. Cài đặt Vercel CLI (nếu chưa có):
   ```bash
   npm install -g vercel
   ```
2. Đăng nhập vào tài khoản Vercel:
   ```bash
   vercel login
   ```
3. Khởi tạo deploy dự án:
   ```bash
   vercel
   ```
   *Làm theo các bước hướng dẫn trên terminal. Vercel sẽ tự động phát hiện cấu trúc `/api` và tạo các Serverless Functions.*
4. Thêm các biến môi trường trên trang quản trị dự án Vercel hoặc cấu hình trực tiếp thông qua CLI:
   ```bash
   vercel env add ZALO_ACCESS_TOKEN your_zalo_access_token
   vercel env add CLOUDFLARE_ACCOUNT_ID your_cloudflare_account_id
   vercel env add CLOUDFLARE_API_TOKEN your_cloudflare_api_token
   ```
5. Deploy lên môi trường Production:
   ```bash
   vercel --prod
   ```

### Cách 2: Deploy qua GitHub Integration

1. Đẩy mã nguồn lên một repository GitHub mới:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <URL_REPOSITORY_CỦA_BẠN>
   git branch -M main
   git push -u origin main
   ```
2. Truy cập vào trang dashboard của [Vercel](https://vercel.com).
3. Chọn **Add New** -> **Project**.
4. Import repository GitHub vừa đẩy lên.
5. Trong phần **Environment Variables**, điền đầy đủ các biến môi trường:
   - `ZALO_ACCESS_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
   - `CLOUDFLARE_API_TOKEN`
6. Nhấn nút **Deploy** và chờ Vercel build xong. Vercel sẽ cung cấp cho bạn một tên miền HTTPS dạng `https://ten-du-an.vercel.app/api/webhook` để bạn dán vào cấu hình Webhook trên trang quản lý Zalo Developer.
