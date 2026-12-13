# WORKFLOW: pre-merge-gate
Trước khi chuyển sang bước kế tiếp hoặc gộp `dev` -> `main`:
- [ ] `npm run verify:all` trả về PASS 100%.
- [ ] Đã cập nhật `.agent/ARCHITECTURE_MAP.md` nếu có thêm mô-đun mới.
- [ ] Không có tệp `.env.local` hay khóa bí mật lọt vào `git status`.
- [ ] Commit theo chuẩn ngữ nghĩa rõ ràng (vd: `feat(step-2): add supabase migrations and rls`).
