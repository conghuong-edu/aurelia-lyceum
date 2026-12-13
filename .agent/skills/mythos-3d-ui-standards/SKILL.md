---
name: mythos-3d-ui-standards
description: "Tiêu chuẩn bản sắc giao diện và ngân sách 3D (Three.js/R3F) Aurelia Lyceum: bảng màu Đêm Địa Trung Hải, thang chữ, tiểu tiết UI bắt buộc và bản đồ SVG 2D đồng bộ."
---

# SKILL: mythos-3d-ui-standards
## Bản sắc Aurelia Lyceum
- Bảng màu cứng: Nền Đêm Địa Trung Hải `#0B1320`, Bề mặt Đá cẩm thạch tối `#131D2E`, Viền đá `#24324A`, Vàng cổ đại `#D4AF37`, Xanh Aegean `#1E6F8C`, Chữ Ngà cổ `#F1ECE1`.
- Thang chữ khóa cứng: Tiêu đề `20–24px`, Nội dung & Công thức KaTeX `15–16px`, Nhãn phụ `12–13px`. KHÔNG nút bấm to thô kiểu game trẻ em.
## Tiểu tiết Giao diện Bắt buộc (Mọi trang)
1. `BackToTopButton`: Tự hiện ở góc phải (phía trên icon cà phê) khi cuộn quá 400px.
2. `IcedCoffeeSupportWidget`: Góc phải cuối trang, mở modal VietQR ủng hộ tinh thần (tách biệt hoàn toàn dịch vụ trả phí).
3. `CenteredNumericPagination`: Phân trang theo số ở giữa cuối trang cho mọi danh sách/lưới thẻ nhiều mục.
4. `DualHorizontalScrollContainer`: Thanh cuộn ngang đồng bộ TRÊN và DƯỚI cho mọi bảng rộng (Ma trận, Sàn duyệt, Thống kê p-d).
5. Thanh đỉnh có đủ 3 công tắc gọn: VN/EN, 3D/2D và chọn Thời tiết (5 khí quyển cổ đại).
## Ngân sách 3D (Three.js / R3F)
- Kiến trúc chân thực thời trước CN: Lyceum (cột Doric, sân tròn), Alexandria (hải đăng, thư viện bậc thang), Atlantis (vòng thành đồng tâm ven biển).
- Dùng `InstancedMesh`, LOD và shader nước tối ưu để giữ >= 50 FPS; bắt buộc tồn tại Bản đồ SVG 2D đồng bộ 100% trạng thái và tự hạ cấp cho máy yếu.
