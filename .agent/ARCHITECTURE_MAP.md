# AURELIA LYCEUM — ARCHITECTURE MAP (MỤC LỤC KHÓA PHẠM VI)
> Luật bắt buộc: Mọi Agent chỉ đọc tệp này để định vị mô-đun, tối đa mở 3–5 tệp mỗi lượt. CẤM quét toàn repo.

## 1. Phân khu Ứng dụng (src/app)
- (auth)/       : Đăng nhập Email/Google, phân luồng Admin/GV/HS, đồng ý Nghị định 13.
- (realm)/      : Không gian Học sinh — Bản đồ 3D/2D + Thời tiết, Vòng lặp 4 bước, Phòng thi.
- (lyceum)/     : Không gian Giáo viên — Sàn nạp lô 5-10 câu, Kho câu hỏi, Ma trận, Trộn đề, p-d.
- (olympus)/    : Không gian Admin — Duyệt kho chung, Cây kép, Hàng đợi Agora, Giám sát AI 8 tầng, Báo cáo thuế/doanh thu.
- journal/      : Nhật ký Tri thức (AI, Công nghệ, STEM, NCKH, Đổi mới sáng tạo) + Thăm dò dư luận.
- agora/        : Diễn đàn tách chủ đề + Sàn Xin/Trao đổi/Đặt hàng câu hỏi theo cây kép & mức độ.
- legal/        : Chính sách Bảo mật, Điều khoản Dịch vụ, Minh bạch Thuế/Phí, Quy chế Diễn đàn.

## 2. Mô-đun Lõi Nghiệp vụ (src/modules)
- latex-engine/       : Parser ex_test.sty thuần TS (0đ), SHA-256 chống trùng, đóng băng tkz-tab/tikz, xuất SVG 2 tầng.
- taxonomy-matrix/    : Cây chương trình kép, bốc đề ma trận, hoán đổi 1 chạm, trộn mã đề seed, tính p-d & nhiễu.
- mythos-3d/          : Cảnh 3D Lyceum/Alexandria/Atlantis (R3F nhẹ mượt) + 5 Thời tiết + Bản đồ 2D đồng bộ.
- ai-orchestrator/    : AI 8 tầng (BYOK, Prompt, RAG, Tools, RBAC, Guardrails, Cache+Router, Eval).
- community-exchange/ : Nhật ký, Poll, Diễn đàn Agora, Escrow đặt hàng câu hỏi, Kiểm duyệt nội dung.

## 3. Quy tắc Dữ liệu Bất biến
- Khách vãng lai (auth.uid() IS NULL): CHỈ đọc bản ghi `is_demo_public = true`, không ghi DB.
- Người dùng đăng nhập: 100% dữ liệu thật theo RLS; CẤM fallback mock data.
- Dòng tiền: Tách tuyệt đối Ủng hộ tự nguyện (Ly cà phê đá) với Phí dịch vụ/Credits một chiều (không rút tiền mặt, không chuyển khoản chéo).
