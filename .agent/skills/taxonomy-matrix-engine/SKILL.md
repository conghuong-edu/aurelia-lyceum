---
name: taxonomy-matrix-engine
description: "Quy chuẩn khảo thí và ma trận đề Cây kép: gắn curriculum_node_id & topic_node_id, hoán đổi câu tương đương, trộn mã đề theo shuffle_seed và tính chỉ số p, d, độ nhiễu."
---

# SKILL: taxonomy-matrix-engine
## Quy chuẩn Khảo thí
1. Mỗi câu hỏi trong `question_bank` bắt buộc gắn đồng thời 2 khóa ngoại: `curriculum_node_id` (Lớp->Chương->Bài) và `topic_node_id` (Chủ đề->Dạng toán), kèm `cognitive_level` (`NB|TH|VD|VDC`) và `format` (`mcq_4|true_false|short_answer`).
2. Bốc đề theo ma trận phải hỗ trợ hoán đổi 1 chạm câu hỏi tương đương (cùng ô ma trận, khác `id`, loại trừ câu đã chọn).
3. Trộn mã đề phải dùng bộ sinh ngẫu nhiên theo `shuffle_seed` (tái lập được 100%), bảo toàn nguyên khối `slot_key` hình vẽ và ánh xạ ngược chính xác từng lựa chọn về câu hỏi gốc.
4. Chỉ số khảo thí tính tự động trên PostgreSQL:
   - Độ khó: p = số đúng / tổng lượt làm.
   - Độ phân cách: d = p(nhóm 27% điểm cao nhất) - p(nhóm 27% điểm thấp nhất).
   - Độ nhiễu: tỷ lệ chọn từng phương án A/B/C/D theo từng nhóm năng lực.
