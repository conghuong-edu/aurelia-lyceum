---
name: academic-i18n-lexicon
description: "Quy tắc song ngữ chuyên nghiệp VN/EN cho Aurelia Lyceum: cấm hardcoded text, quản lý 4 miền từ điển math.*, stem.*, mythos.*, ui.* và đồng bộ 1:1 vi.json/en.json."
---

# SKILL: academic-i18n-lexicon
## Quy tắc Song ngữ Chuyên nghiệp VN/EN
1. CẤM viết chuỗi hiển thị cứng (hardcoded text) trong component UI. Mọi chữ hiển thị phải gọi qua `t("domain.key")`.
2. Quản lý 4 miền từ điển chuẩn tại `src/i18n/dictionaries/vi.json` và `en.json`:
   - `math.*`: Thuật ngữ Toán & Khảo thí (Độ phân cách <-> Discrimination Index, Bảng biến thiên <-> Variation Table, Vận dụng cao <-> High-Order Application).
   - `stem.*`: Thuật ngữ AI, Công nghệ, STEM, NCKH, Đổi mới sáng tạo.
   - `mythos.*`: Tên Đền đài, Thời tiết, Không gian Aurelia Lyceum & Agora.
   - `ui.*`: Điều hướng, nút bấm, pháp lý, thông báo hệ thống.
3. Mọi thay đổi ở `vi.json` bắt buộc đồng bộ 1:1 sang `en.json`; script `npm run check:i18n` sẽ đánh trượt nếu thiếu khóa hoặc lệch tham số.
