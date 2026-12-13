import fs from 'node:fs';
import path from 'node:path';

const full = path.join(process.cwd(), 'src/modules/knowledge-tree/learning-path-engine.ts');
let src = fs.readFileSync(full, 'utf8').replace(/\r\n/g, '\n');

src = src.replace(
  /if \(lower\.includes\('đơn điệu'\)\) \{[\s\S]*?videoUrl: '',/,
  `if (lower.includes('đơn điệu')) {
    return {
      id,
      problemTypeTitle,
      theoryContent:
        "**Phương pháp 3 bước:**\\n1. Tìm tập xác định $D$ và tính đạo hàm $y'$.\\n2. Giải $y' = 0$ (hoặc tìm điểm không xác định của $y'$) để lập bảng biến thiên.\\n3. Kết luận khoảng đồng biến ($y' > 0$) và nghịch biến ($y' < 0$).",
      workedExample:
        "**Ví dụ:** Xét tính đơn điệu của $y = x^3 - 3x^2 + 1$.\\n- $y' = 3x^2 - 6x = 0 \\\\Leftrightarrow x = 0$ hoặc $x = 2$.\\n- Hàm số đồng biến trên $(-\\\\infty; 0)$ và $(2; +\\\\infty)$, nghịch biến trên $(0; 2)$.",
      videoUrl: '',`
);

src = src.replace(
  /parsed\.pathname\.replace\([^)]+\)/,
  "parsed.pathname.replace(/^\\/+/, '')"
);

fs.writeFileSync(full, src, 'utf8');
console.log('[FIX] src/modules/knowledge-tree/learning-path-engine.ts');