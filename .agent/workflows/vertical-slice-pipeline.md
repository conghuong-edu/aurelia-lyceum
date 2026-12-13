# WORKFLOW: vertical-slice-pipeline (3 AGENT KIỂM TRA CHÉO)
## Pha 1 — Orchestrator (Khóa phạm vi)
- Đọc `ARCHITECTURE_MAP.md` + 1–2 Skill cần thiết.
- Phát hành danh sách KHÓA đúng 3–5 tệp được phép chỉnh sửa cùng tiêu chí kiểm định đầu ra.

## Pha 2 — Builder (Thực thi lát cắt dọc)
- Chỉ sửa đúng 3–5 tệp đã khóa.
- Bổ sung unit test Vitest cho mọi hàm xử lý thuần và cập nhật đủ khóa song ngữ `vi.json`/`en.json`.

## Pha 3 — Sentinel (Kiểm tra chéo tối đa 1 vòng)
- Bước 3.1: Chạy `npm run verify:all` (tĩnh + i18n + logic + rls).
- Bước 3.2: Nếu máy báo xanh, rà soát đúng 1 lượt 4 chốt chặn:
  (a) RLS & bảo mật đáp án/BYOK/Credits một chiều;
  (b) Toàn vẹn cú pháp `ex_test.sty` & `tkz-tab`/`tikz`;
  (c) Thang chữ 20-24px / 15-16px / 12-13px + đủ tiểu tiết UI (BackToTop, Cafe, Phân trang giữa, Cuộn ngang trên/dưới);
  (d) Hiệu năng 3D + nút 2D + dữ liệu Demo tách biệt dữ liệu Thật.
- Nếu phát hiện lỗi: trả phiếu sửa gọn cho Builder tối đa 1 vòng; quá 1 vòng phải dừng báo cáo người dùng.
