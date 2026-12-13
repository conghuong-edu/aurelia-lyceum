---
name: supabase-rbac-guard
description: "Quy chuẩn bảo mật CSDL Supabase và pháp lý Việt Nam (NĐ 13/2023): bật RLS 100%, tách khách vãng lai/đăng nhập, bảo vệ đáp án Server Action, mã hóa BYOK AES-GCM và sổ cái Credits."
---

# SKILL: supabase-rbac-guard
## Bảo mật CSDL & Pháp lý Việt Nam
1. 100% bảng mới tạo trong `supabase/migrations/` PHẢI bật `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;` ngay lập tức.
2. Tách biệt tuyệt đối Khách vãng lai (`is_demo_public = true`, chỉ đọc) với Người dùng đăng nhập (100% dữ liệu thật theo `auth.uid()`).
3. Đáp án & lời giải câu hỏi trong phòng thi đang mở CHỈ được xử lý ở Server Action / RPC, cấm gửi xuống client trước khi nộp bài.
4. Khóa AI BYOK mã hóa AES-GCM bằng `BYOK_ENCRYPTION_SECRET`, chặn đọc trực tiếp qua RLS từ trình duyệt.
5. Sổ cái Credits (`user_credits_ledger`) là dòng tiền một chiều: chỉ cộng qua webhook đối soát hoặc thưởng nghiệm thu đặt hàng câu hỏi, CẤM chuyển khoản giữa người dùng, CẤM quy đổi tiền mặt.
6. Bảo vệ dữ liệu cá nhân (NĐ 13/2023): Lưu bản ghi đồng ý `user_consents`, hỗ trợ xuất/xóa dữ liệu cá nhân, dùng SBD/bí danh cho HS dưới 16 tuổi.
