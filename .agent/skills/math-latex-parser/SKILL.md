---
name: math-latex-parser
description: "Ranh giới bất biến cho bộ phân tích LaTeX Toán: tách câu bằng TypeScript thuần, cấm AI sửa tkz-tab/tikz/pgfplots, đóng băng question_assets và kiểm tra cân bằng ngoặc Guardrails."
---

# SKILL: math-latex-parser
## Ranh giới bất biến
1. Tách câu `\begin{ex}...\end{ex}`, `\choice`, `\choiceTF`, `\shortans`, `\loigiai` PHẢI làm bằng TypeScript thuần (0đ).
2. CẤM dùng AI để trộn đề hoặc chỉnh sửa mã `tkz-tab`, `tikz`, `pgfplots`.
3. Đóng băng mọi khối hình/bảng biến thiên vào mảng `question_assets` kèm `slot_key` (`TAB_1`, `FIG_1`...) để xuất nguyên bản khi in `.tex`/PDF và hiển thị SVG tương thích nền tối trên web.
4. Chuẩn hóa chuỗi (bỏ khoảng trắng thừa, comment `%`) rồi băm SHA-256 trước khi ghi để chống trùng lặp tuyệt đối.
5. AI chỉ tham gia ở khâu OCR ảnh/PDF/Word sang `ex_test.sty` và đề xuất nhãn Cây kép, bắt buộc đi qua tầng Guardrails kiểm tra cân bằng dấu ngoặc `{}` và môi trường `\begin...\end`.
