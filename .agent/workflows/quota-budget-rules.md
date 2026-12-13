# WORKFLOW: quota-budget-rules
1. Luôn đọc `.agent/ARCHITECTURE_MAP.md` trước (không quét toàn repo).
2. Mỗi phiên chỉ nạp tối đa 1–2 tệp `SKILL.md` liên quan trực tiếp đến tác vụ hiện tại.
3. Mọi kiểm tra cú pháp, kiểu TypeScript, khóa i18n và logic Toán đẩy về lệnh máy (`npm run verify:all`), không dùng LLM để soi lỗi chính tả.
4. Khi sửa lỗi từ vòng kiểm định, chỉ đọc `.agent/last-failure.json` thay vì đọc toàn bộ log terminal.
