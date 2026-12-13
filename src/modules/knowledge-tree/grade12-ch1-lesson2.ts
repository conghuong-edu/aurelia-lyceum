import type {
  ChallengeSpec,
  LearningPathUnit,
  PracticeItem,
} from './learning-path-engine';

export function buildGrade12Lesson2Units(): LearningPathUnit[] {
  const d1Practices: PracticeItem[] = [
    {
      id: 'g12-b2-d1-p1',
      label: 'HĐ1 (SGK Tr.15)',
      promptSvgVisualId: 'g12-b2-h115-quad',
      prompt: 'Cho hàm số $y = f(x) = x^2 - 2x$ trên đoạn $[0; 3]$ (Hình 1.15). Giá trị lớn nhất $M$ và giá trị nhỏ nhất $m$ của hàm số trên $[0; 3]$ lần lượt là:',
      options: ['$M = 3$ và $m = -1$', '$M = 0$ và $m = -1$', '$M = 3$ và $m = 0$', '$M = 2$ và $m = -1$'],
      correctIndex: 0,
      explanation: 'Trên đoạn $[0; 3]$, đỉnh parabol tại $(1; -1)$ cho $m = -1$ và đầu mút $x = 3$ cho $M = f(3) = 3$.',
    },
    {
      id: 'g12-b2-d1-p2',
      label: 'Luyện tập 1a (SGK Tr.17)',
      prompt: 'Tìm giá trị lớn nhất và giá trị nhỏ nhất của hàm số $y = \\sqrt{2x - x^2}$.',
      options: [
        '$\\max y = 1$ (tại $x = 1$); $\\min y = 0$ (tại $x = 0$ và $x = 2$)',
        '$\\max y = 2$ (tại $x = 1$); $\\min y = 0$ (tại $x = 0$)',
        '$\\max y = 1$ (tại $x = 1$); không có giá trị nhỏ nhất',
        '$\\max y = \\sqrt{2}$; $\\min y = 0$',
      ],
      correctIndex: 0,
      explanation: 'TXĐ $[0; 2]$. Ta có $2x - x^2 = 1 - (x - 1)^2 \\in [0; 1]$, suy ra $0 \\le y \\le 1$. Vậy $\\max y = 1$ tại $x = 1$ và $\\min y = 0$ tại $x = 0, x = 2$.',
    },
  ];

  const d2Practices: PracticeItem[] = [
    {
      id: 'g12-b2-d2-p1',
      label: 'Luyện tập 1b (SGK Tr.17)',
      prompt: 'Khẳng định nào đúng về giá trị lớn nhất và giá trị nhỏ nhất của hàm số $y = -x + \\frac{1}{x - 1}$ trên khoảng $(1; +\\infty)$?',
      options: [
        'Hàm số không có giá trị lớn nhất và cũng không có giá trị nhỏ nhất',
        'Hàm số có giá trị nhỏ nhất bằng $0$ và không có giá trị lớn nhất',
        'Hàm số có giá trị lớn nhất bằng $1$ và không có giá trị nhỏ nhất',
        'Hàm số đạt cực tiểu tại $x = 2$',
      ],
      correctIndex: 0,
      explanation: "Ta có $y' = -1 - \\frac{1}{(x - 1)^2} < 0$ với mọi $x > 1$. Hàm số giảm từ $+\\infty$ xuống $-\\infty$ nên không có GTLN và không có GTNN.",
    },
    {
      id: 'g12-b2-d2-p2',
      label: 'Bài 1.10c (SGK Tr.19)',
      prompt: 'Giá trị nhỏ nhất của hàm số $y = \\frac{x^2 - 2x + 3}{x - 1}$ trên khoảng $(1; +\\infty)$ bằng:',
      options: ['$2\\sqrt{2}$', '$2$', '$3$', '$\\sqrt{2}$'],
      correctIndex: 0,
      explanation: "Ta có $y = (x - 1) + \\frac{2}{x - 1}$ và $y' = 0 \\Leftrightarrow x = 1 + \\sqrt{2}$ (vì $x > 1$). Từ bảng biến thiên, $\\min_{(1;+\\infty)} y = y(1 + \\sqrt{2}) = 2\\sqrt{2}$.",
    },
  ];

  const d3Practices: PracticeItem[] = [
    {
      id: 'g12-b2-d3-p1',
      label: 'Luyện tập 2a (SGK Tr.18)',
      prompt: 'Tìm giá trị lớn nhất và giá trị nhỏ nhất của hàm số $y = 2x^3 - 3x^2 + 5x + 2$ trên đoạn $[0; 2]$.',
      options: [
        '$\\max_{[0;2]} y = 16$; $\\min_{[0;2]} y = 2$',
        '$\\max_{[0;2]} y = 14$; $\\min_{[0;2]} y = 2$',
        '$\\max_{[0;2]} y = 16$; $\\min_{[0;2]} y = 0$',
        '$\\max_{[0;2]} y = 12$; $\\min_{[0;2]} y = 2$',
      ],
      correctIndex: 0,
      explanation: "Ta có $y' = 6x^2 - 6x + 5 > 0$ với mọi $x \\in \\mathbb{R}$, nên hàm số đồng biến trên $[0; 2]$. Suy ra $\\min = y(0) = 2$ và $\\max = y(2) = 16$.",
    },
    {
      id: 'g12-b2-d3-p2',
      label: 'Luyện tập 2b (SGK Tr.18)',
      prompt: 'Tìm giá trị lớn nhất và giá trị nhỏ nhất của hàm số $y = (x + 1)e^{-x}$ trên đoạn $[-1; 1]$.',
      options: [
        '$\\max_{[-1;1]} y = 1$; $\\min_{[-1;1]} y = 0$',
        '$\\max_{[-1;1]} y = \\frac{2}{e}$; $\\min_{[-1;1]} y = 0$',
        '$\\max_{[-1;1]} y = 1$; $\\min_{[-1;1]} y = \\frac{2}{e}$',
        '$\\max_{[-1;1]} y = e$; $\\min_{[-1;1]} y = 0$',
      ],
      correctIndex: 0,
      explanation: "Ta có $y' = -x e^{-x} = 0 \\Leftrightarrow x = 0 \\in (-1; 1)$. So sánh $y(-1) = 0$, $y(0) = 1$, $y(1) = \\frac{2}{e} \\approx 0{,}74$ suy ra $\\max = 1$ và $\\min = 0$.",
    },
    {
      id: 'g12-b2-d3-p3',
      label: 'Bài 1.12a (SGK Tr.19)',
      prompt: 'Giá trị lớn nhất và giá trị nhỏ nhất của hàm số $y = 2x^3 - 6x + 3$ trên đoạn $[-1; 2]$ lần lượt là:',
      options: ['$7$ và $-1$', '$7$ và $3$', '$3$ và $-1$', '$11$ và $-1$'],
      correctIndex: 0,
      explanation: "Ta có $y' = 6x^2 - 6 = 0 \\Leftrightarrow x = 1 \\in (-1; 2)$. So sánh $y(-1) = 7$, $y(1) = -1$, $y(2) = 7$ suy ra $\\max = 7$ và $\\min = -1$.",
    },
  ];

  const d4Practices: PracticeItem[] = [
    {
      id: 'g12-b2-d4-p1',
      label: 'Ví dụ 3 (SGK Tr.15 & 17)',
      prompt: 'Từ tấm bìa hình vuông cạnh $60\\text{ cm}$, cắt bốn hình vuông cạnh $x$ ở bốn góc rồi gập thành chiếc hộp không nắp. Giá trị $x$ và thể tích lớn nhất của hộp là:',
      options: [
        '$x = 10\\text{ cm}$; $V_{\\max} = 16\\,000\\text{ cm}^3$',
        '$x = 15\\text{ cm}$; $V_{\\max} = 13\\,500\\text{ cm}^3$',
        '$x = 12\\text{ cm}$; $V_{\\max} = 15\\,552\\text{ cm}^3$',
        '$x = 20\\text{ cm}$; $V_{\\max} = 8\\,000\\text{ cm}^3$',
      ],
      correctIndex: 0,
      explanation: "Thể tích $V(x) = x(60 - 2x)^2$ trên $(0; 30)$ có $V'(x) = 12(x - 10)(x - 30) = 0 \\Leftrightarrow x = 10$, đạt $V_{\\max} = 10 \\cdot 40^2 = 16\\,000\\text{ cm}^3$.",
    },
    {
      id: 'g12-b2-d4-p2',
      label: 'Vận dụng (SGK Tr.18)',
      prompt: 'Số người nhiễm virus mô hình hóa bởi $N(t) = -t^3 + 12t^2$ ($0 \\le t \\le 12$, đơn vị trăm người, $t$ tính bằng tuần). Thời điểm có số người nhiễm tối đa và thời điểm virus lây lan nhanh nhất lần lượt là:',
      options: [
        'Tuần thứ $8$ (tối đa $25\\,600$ người) và tuần thứ $4$',
        'Tuần thứ $4$ (tối đa $12\\,800$ người) và tuần thứ $8$',
        'Tuần thứ $6$ và tuần thứ $3$',
        'Tuần thứ $12$ và tuần thứ $6$',
      ],
      correctIndex: 0,
      explanation: "Ta có $N'(t) = -3t^2 + 24t = 0 \\Leftrightarrow t = 8$ (đỉnh $N(8) = 256$ trăm $= 25\\,600$ người). Tốc độ lây lan $v(t) = N'(t)$ có $v'(t) = -6t + 24 = 0 \\Leftrightarrow t = 4$ (tuần thứ 4).",
    },
  ];

  const unit1: LearningPathUnit = {
    id: 'c12-b2-d1',
    problemTypeTitle: 'Dạng 1: Định nghĩa & Nhận biết GTLN – GTNN qua đồ thị và đánh giá trực tiếp',
    theoryContent: 'Định nghĩa GTLN, GTNN trên tập D và quy ước xét trên tập xác định.',
    methodSections: [
      {
        heading: '1. Định nghĩa giá trị lớn nhất và giá trị nhỏ nhất (SGK Tr.15)',
        lines: [
          'Cho hàm số $y = f(x)$ xác định trên tập $D$:',
          '- Số $M$ gọi là giá trị lớn nhất của $f(x)$ trên $D$ nếu $f(x) \\le M$ với mọi $x \\in D$ và tồn tại $x_0 \\in D$ sao cho $f(x_0) = M$. Kí hiệu $M = \\max_{x \\in D} f(x)$.',
          '- Số $m$ gọi là giá trị nhỏ nhất của $f(x)$ trên $D$ nếu $f(x) \\ge m$ với mọi $x \\in D$ và tồn tại $x_0 \\in D$ sao cho $f(x_0) = m$. Kí hiệu $m = \\min_{x \\in D} f(x)$.',
        ],
        calloutTitle: 'Chú ý bắt buộc khi chứng minh bằng đánh giá',
        calloutLines: [
          '- Phải chỉ ra đầy đủ 2 ý: bất đẳng thức $f(x) \\le M$ (hoặc $\\ge m$) đúng với mọi $x \\in D$, VÀ có ít nhất một điểm $x_0 \\in D$ để dấu bằng xảy ra.',
          '- Khi đề bài không ghi rõ tập $D$, mặc định hiểu là xét trên tập xác định của hàm số.',
        ],
      },
    ],
    workedExample: 'Xem 2 ví dụ chuẩn SGK Trang 15–16 (HĐ1 Hình 1.15 & Ví dụ 1).',
    examples: [
      {
        id: 'g12-b2-d1-ex1',
        label: 'Ví dụ 1 · HĐ1 (Tr.15)',
        title: 'Đọc GTLN và GTNN của $y = x^2 - 2x$ trên đoạn $[0; 3]$ từ đồ thị',
        prompt: 'Cho hàm số $y = f(x) = x^2 - 2x$ với $x \\in [0; 3]$ có đồ thị như Hình 1.15. Tìm $M = \\max_{[0;3]} f(x)$, $m = \\min_{[0;3]} f(x)$ và các điểm $x_0$ tương ứng.',
        solutionLines: [
          '1. Quan sát điểm cao nhất của đồ thị trên đoạn $[0; 3]$ là điểm $(3; 3)$ $\\Rightarrow M = \\max_{[0;3]} f(x) = 3$, đạt tại $x_0 = 3$.',
          '2. Quan sát điểm thấp nhất của đồ thị trên đoạn $[0; 3]$ là đỉnh $(1; -1)$ $\\Rightarrow m = \\min_{[0;3]} f(x) = -1$, đạt tại $x_0 = 1$.',
        ],
        svgVisualId: 'g12-b2-h115-quad',
      },
      {
        id: 'g12-b2-d1-ex2',
        label: 'Ví dụ 2 · VD1 SGK (Tr.16)',
        title: 'Tìm GTLN và GTNN của $y = \\sqrt{1 - x^2}$ bằng 2 cách',
        prompt: 'Tìm giá trị lớn nhất và giá trị nhỏ nhất của hàm số $y = f(x) = \\sqrt{1 - x^2}$.',
        solutionLines: [
          '1. Tập xác định của hàm số là $D = [-1; 1]$.',
          '2. Cách 1 (Định nghĩa): Vì $0 \\le 1 - x^2 \\le 1$ nên $0 \\le \\sqrt{1 - x^2} \\le 1$. Dấu bằng $0$ tại $x = \\pm 1$ $\\Rightarrow \\min_{[-1;1]} y = 0$; dấu bằng $1$ tại $x = 0$ $\\Rightarrow \\max_{[-1;1]} y = 1$.',
          "3. Cách 2 (Bảng biến thiên): Với $x \\in (-1; 1)$, $y' = -\\frac{x}{\\sqrt{1 - x^2}} = 0 \\Leftrightarrow x = 0$. Lập BBT trên $[-1; 1]$ suy ra $\\min_{[-1;1]} y = 0$ và $\\max_{[-1;1]} y = 1$.",
        ],
        svgVisualId: 'g12-b2-vd1-semi',
      },
    ],
    videoUrl: '',
    practice: d1Practices[0],
    practices: d1Practices,
  };

  const unit2: LearningPathUnit = {
    id: 'c12-b2-d2',
    problemTypeTitle: 'Dạng 2: Tìm GTLN – GTNN (nếu có) trên khoảng, nửa khoảng bằng Bảng biến thiên',
    theoryContent: 'Phương pháp lập BBT kết hợp tính giới hạn tại biên để kết luận sự tồn tại của GTLN, GTNN trên khoảng mở.',
    methodSections: [
      {
        heading: '1. Khi nào phải lập Bảng biến thiên để tìm GTLN – GTNN? (SGK Tr.16–17)',
        lines: [
          'Khi miền $D$ là khoảng mở $(a; b)$, nửa khoảng $[a; b)$ hoặc miền vô hạn $(a; +\\infty)$, $\\mathbb{R}$, hàm số có thể KHÔNG tồn tại GTLN hoặc GTNN.',
          '1. Tính đạo hàm $f\'(x)$ và tìm tất cả điểm tới hạn thuộc $D$.',
          '2. Tính giá trị hàm số tại các điểm tới hạn và tính giới hạn $\\lim$ tại các đầu mút hở hoặc $\\pm\\infty$.',
          '3. Lập bảng biến thiên đầy đủ rồi kết luận: nếu giá trị cao nhất/thấp nhất chỉ đạt qua giới hạn tại đầu mút không thuộc $D$ thì kết luận KHÔNG có GTLN/GTNN.',
        ],
      },
    ],
    workedExample: 'Xem 2 ví dụ chuẩn (Ví dụ 2 SGK & Luyện tập 1b).',
    examples: [
      {
        id: 'g12-b2-d2-ex1',
        label: 'Ví dụ 1 · VD2 SGK (Tr.16–17)',
        title: 'Hàm số $y = x - 2 + \\frac{1}{x}$ trên khoảng $(0; +\\infty)$',
        prompt: 'Tìm giá trị lớn nhất và giá trị nhỏ nhất (nếu có) của hàm số $y = x - 2 + \\frac{1}{x}$ trên khoảng $(0; +\\infty)$.',
        solutionLines: [
          "1. Đạo hàm: $y' = 1 - \\frac{1}{x^2} = 0 \\Leftrightarrow x = 1$ (vì $x > 0$). Tính $y(1) = 0$.",
          '2. Tính giới hạn hai đầu khoảng mở: $\\lim_{x \\to 0^+} y = +\\infty$ và $\\lim_{x \\to +\\infty} y = +\\infty$.',
          '3. Từ bảng biến thiên: $\\min_{(0; +\\infty)} y = y(1) = 0$; hàm số không có giá trị lớn nhất trên $(0; +\\infty)$.',
        ],
        svgVisualId: 'g12-b2-bbt-vd2',
      },
      {
        id: 'g12-b2-d2-ex2',
        label: 'Ví dụ 2 · Luyện tập 1b (Tr.17)',
        title: 'Trường hợp không có cả GTLN lẫn GTNN: $y = -x + \\frac{1}{x - 1}$ trên $(1; +\\infty)$',
        prompt: 'Tìm giá trị lớn nhất và giá trị nhỏ nhất (nếu có) của hàm số $y = -x + \\frac{1}{x - 1}$ trên khoảng $(1; +\\infty)$.',
        solutionLines: [
          "1. Đạo hàm: $y' = -1 - \\frac{1}{(x - 1)^2} < 0$ với mọi $x \\in (1; +\\infty)$.",
          '2. Giới hạn: $\\lim_{x \\to 1^+} y = +\\infty$ và $\\lim_{x \\to +\\infty} y = -\\infty$.',
          '3. Hàm số nghịch biến liên tục từ $+\\infty$ xuống $-\\infty$ nên không có GTLN và không có GTNN trên $(1; +\\infty)$.',
        ],
        svgVisualId: 'g12-b2-bbt-lt1b',
      },
    ],
    videoUrl: '',
    practice: d2Practices[0],
    practices: d2Practices,
  };

  const unit3: LearningPathUnit = {
    id: 'c12-b2-d3',
    problemTypeTitle: 'Dạng 3: Tìm GTLN – GTNN của hàm số liên tục trên đoạn [a; b] (Quy tắc 3 bước)',
    theoryContent: 'Quy tắc 3 bước không cần lập bảng biến thiên cho hàm số liên tục trên đoạn đóng [a; b].',
    methodSections: [
      {
        heading: '1. Quy tắc 3 bước tìm GTLN – GTNN trên đoạn [a; b] (SGK Tr.18)',
        lines: [
          'Giả sử $y = f(x)$ liên tục trên đoạn $[a; b]$ và có đạo hàm trên $(a; b)$ (có thể trừ hữu hạn điểm):',
          '1. Tìm các điểm $x_1, x_2, \\dots, x_n \\in (a; b)$ tại đó $f\'(x) = 0$ hoặc $f\'(x)$ không tồn tại (chú ý loại mọi nghiệm nằm ngoài khoảng $(a; b)$).',
          '2. Tính các giá trị $f(x_1), f(x_2), \\dots, f(x_n)$ và hai đầu mút $f(a), f(b)$.',
          '3. Chọn số lớn nhất $M = \\max_{[a;b]} f(x)$ và số nhỏ nhất $m = \\min_{[a;b]} f(x)$ trong các giá trị vừa tính.',
        ],
      },
    ],
    workedExample: 'Xem 4 ví dụ chuẩn SGK Trang 17–18 (HĐ2 Hình 1.16, Ví dụ 4, Ví dụ 5, Luyện tập 2).',
    examples: [
      {
        id: 'g12-b2-d3-ex1',
        label: 'Ví dụ 1 · HĐ2 (Tr.17–18)',
        title: 'Hàm bậc ba $y = x^3 - 2x^2 + 1$ trên đoạn $[-1; 2]$ (Hình 1.16)',
        prompt: 'Tìm giá trị lớn nhất và giá trị nhỏ nhất của $y = x^3 - 2x^2 + 1$ trên đoạn $[-1; 2]$.',
        solutionLines: [
          "1. Đạo hàm $f'(x) = 3x^2 - 4x = 0 \\Leftrightarrow x = 0$ hoặc $x = \\frac{4}{3}$ (cả hai đều thuộc $(-1; 2)$).",
          '2. Tính các giá trị: $f(-1) = -2$, $f(0) = 1$, $f\\left(\\frac{4}{3}\\right) = -\\frac{5}{27}$, $f(2) = 1$.',
          '3. Kết luận: $\\max_{[-1;2]} f(x) = 1$ (đạt tại $x = 0$ và $x = 2$); $\\min_{[-1;2]} f(x) = -2$ (đạt tại $x = -1$).',
        ],
        svgVisualId: 'g12-b2-h116-cubic',
      },
      {
        id: 'g12-b2-d3-ex2',
        label: 'Ví dụ 2 · VD4 SGK (Tr.18)',
        title: 'Hàm trùng phương $y = x^4 - 4x^2 + 3$ trên đoạn $[0; 4]$',
        prompt: 'Tìm giá trị lớn nhất và giá trị nhỏ nhất của hàm số $y = x^4 - 4x^2 + 3$ trên đoạn $[0; 4]$.',
        solutionLines: [
          "1. Đạo hàm: $y' = 4x^3 - 8x = 4x(x^2 - 2) = 0$. Trên khoảng $(0; 4)$ chỉ nhận nghiệm $x = \\sqrt{2}$ (loại $x = 0$ và $x = -\\sqrt{2}$).",
          '2. Tính giá trị: $y(0) = 3$, $y(4) = 195$, $y(\\sqrt{2}) = -1$.',
          '3. Kết luận: $\\max_{[0;4]} y = y(4) = 195$; $\\min_{[0;4]} y = y(\\sqrt{2}) = -1$.',
        ],
      },
      {
        id: 'g12-b2-d3-ex3',
        label: 'Ví dụ 3 · VD5 SGK (Tr.18)',
        title: 'Hàm lượng giác $y = \\sin x + \\cos x$ trên đoạn $[0; 2\\pi]$',
        prompt: 'Tìm giá trị lớn nhất và giá trị nhỏ nhất của hàm số $y = \\sin x + \\cos x$ trên đoạn $[0; 2\\pi]$.',
        solutionLines: [
          "1. Đạo hàm: $y' = \\cos x - \\sin x = 0 \\Leftrightarrow \\tan x = 1 \\Leftrightarrow x = \\frac{\\pi}{4}$ hoặc $x = \\frac{5\\pi}{4}$ trên $(0; 2\\pi)$.",
          '2. Tính giá trị: $y(0) = 1$, $y(2\\pi) = 1$, $y\\left(\\frac{\\pi}{4}\\right) = \\sqrt{2}$, $y\\left(\\frac{5\\pi}{4}\\right) = -\\sqrt{2}$.',
          '3. Kết luận: $\\max_{[0;2\\pi]} y = \\sqrt{2}$; $\\min_{[0;2\\pi]} y = -\\sqrt{2}$.',
        ],
        svgVisualId: 'g12-b2-vd5-trig',
      },
      {
        id: 'g12-b2-d3-ex4',
        label: 'Ví dụ 4 · Luyện tập 2 (Tr.18)',
        title: 'Hàm mũ $y = (x + 1)e^{-x}$ trên đoạn $[-1; 1]$',
        prompt: 'Tìm giá trị lớn nhất và giá trị nhỏ nhất của hàm số $y = (x + 1)e^{-x}$ trên đoạn $[-1; 1]$.',
        solutionLines: [
          "1. Đạo hàm: $y' = 1 \\cdot e^{-x} + (x + 1)(-e^{-x}) = -x e^{-x}$.",
          "2. Giải $y' = 0 \\Leftrightarrow x = 0 \\in (-1; 1)$.",
          '3. Tính giá trị: $y(-1) = 0$, $y(0) = 1$, $y(1) = \\frac{2}{e} \\approx 0{,}736$.',
          '4. Kết luận: $\\max_{[-1;1]} y = y(0) = 1$; $\\min_{[-1;1]} y = y(-1) = 0$.',
        ],
      },
    ],
    videoUrl: '',
    practice: d3Practices[0],
    practices: d3Practices,
  };

  const unit4: LearningPathUnit = {
    id: 'c12-b2-d4',
    problemTypeTitle: 'Dạng 4: Bài toán tối ưu thực tế bằng GTLN – GTNN (Hình học & Dịch tễ)',
    theoryContent: 'Quy trình 4 bước lập hàm mục tiêu và tìm cực trị / GTLN – GTNN cho bài toán thực tiễn.',
    methodSections: [
      {
        heading: '1. Quy trình 4 bước giải bài toán tối ưu thực tế (SGK Tr.15–18)',
        lines: [
          '1. Đặt ẩn số đại diện (ví dụ cạnh $x$, bán kính $r$, thời gian $t$) và xác định chặt chẽ điều kiện thực tế của ẩn.',
          '2. Biểu diễn đại lượng cần tối ưu (thể tích $V$, diện tích $S$, chi phí $C$, số ca nhiễm $N$) theo đúng một biến số.',
          '3. Tìm GTLN hoặc GTNN của hàm số trên miền điều kiện bằng quy tắc 3 bước (đoạn đóng) hoặc lập BBT (khoảng mở).',
          '4. Đối chiếu điều kiện thực tế và kết luận kèm đơn vị đo chính xác.',
        ],
      },
    ],
    workedExample: 'Xem 2 bài toán thực tế trọng tâm (Ví dụ 3 cắt hộp bìa & Vận dụng lây lan virus).',
    examples: [
      {
        id: 'g12-b2-d4-ex1',
        label: 'Ví dụ 1 · VD3 SGK (Tr.15 & 17)',
        title: 'Tối ưu thể tích chiếc hộp gập từ tấm bìa vuông cạnh 60 cm (Hình 1.14)',
        prompt: 'Từ tấm bìa carton hình vuông cạnh $60\\text{ cm}$, cắt bốn hình vuông bằng nhau cạnh $x$ ở bốn góc rồi gập thành chiếc hộp không nắp. Tìm $x$ để thể tích hộp lớn nhất.',
        solutionLines: [
          '1. Gọi cạnh hình vuông nhỏ bị cắt là $x$ ($\\text{cm}$), điều kiện $0 < x < 30$.',
          '2. Đáy hộp là hình vuông cạnh $60 - 2x$, chiều cao là $x$. Thể tích hộp là $V(x) = (60 - 2x)^2 x = 4x^3 - 240x^2 + 3600x$ ($\\text{cm}^3$).',
          "3. Đạo hàm: $V'(x) = 12x^2 - 480x + 3600 = 0 \\Leftrightarrow x = 10$ (nhận) hoặc $x = 30$ (loại).",
          '4. Lập bảng biến thiên trên $(0; 30)$: $V(x)$ đạt GTLN bằng $16\\,000\\text{ cm}^3$ tại $x = 10\\text{ cm}$.',
        ],
        svgVisualId: 'g12-b2-h114-box',
        needsIllustration: true,
        illustrationHint: 'Sơ đồ cắt bìa & hộp 3D đã vẽ sẵn bằng SVG; bạn có thể Ctrl + V ảnh hộp carton thực tế nếu muốn.',
      },
      {
        id: 'g12-b2-d4-ex2',
        label: 'Ví dụ 2 · Vận dụng (Tr.18)',
        title: 'Dịch tễ học: Ước tính đỉnh dịch và tốc độ lây lan nhanh nhất của virus',
        prompt: 'Sự lây lan của virus mô hình hóa bởi $N(t) = -t^3 + 12t^2$ ($0 \\le t \\le 12$, $N$ tính bằng trăm người, $t$ tính bằng tuần). a) Ước tính số người nhiễm tối đa. b) Virus lây lan nhanh nhất khi nào?',
        solutionLines: [
          "1. Câu a) Tìm GTLN của $N(t)$ trên $[0; 12]$: $N'(t) = -3t^2 + 24t = 0 \\Leftrightarrow t = 0$ hoặc $t = 8$.",
          '- Tính $N(0) = 0$, $N(8) = 256$ (trăm người), $N(12) = 0$. Vậy số người tối đa bị nhiễm là $25\\,600$ người (tại tuần thứ $8$).',
          "2. Câu b) Tốc độ lây lan là $v(t) = N'(t) = -3t^2 + 24t$ trên $[0; 12]$.",
          "- Đạo hàm $v'(t) = -6t + 24 = 0 \\Leftrightarrow t = 4 \\in (0; 12)$. Vì $v(0) = 0$, $v(4) = 48$, $v(12) = -144$, tốc độ lây lan lớn nhất đạt $4\\,800$ người/tuần vào tuần thứ $4$.",
        ],
        svgVisualId: 'g12-b2-virus',
        needsIllustration: true,
        illustrationHint: 'Đồ thị N(t) đã vẽ tự động bằng SVG; có thể Ctrl + V thêm hình minh họa dịch tễ nếu cần.',
      },
    ],
    videoUrl: '',
    practice: d4Practices[0],
    practices: d4Practices,
  };

  return [unit1, unit2, unit3, unit4];
}

export function buildGrade12Lesson2Challenge(): ChallengeSpec {
  return {
    id: 'ls-test-c12-b2',
    title: 'Thử thách cuối Bài 2: Giá trị lớn nhất và giá trị nhỏ nhất (5 câu tổng hợp)',
    durationMinutes: 15,
    questions: [
      {
        id: 'ch-b2-q1',
        label: 'Câu 1 · Bài 1.10b (Tr.19)',
        prompt: 'Giá trị nhỏ nhất của hàm số $y = x^3 - 2x^2 + 1$ trên nửa khoảng $[0; +\\infty)$ bằng:',
        options: ['$-\\frac{5}{27}$', '$1$', '$0$', 'Không tồn tại'],
        correctIndex: 0,
        explanation: "Đạo hàm $y' = 3x^2 - 4x = 0 \\Leftrightarrow x = 0$ hoặc $x = \\frac{4}{3}$. Trên $[0; +\\infty)$ hàm đạt GTNN tại $x = \\frac{4}{3}$ với $y\\left(\\frac{4}{3}\\right) = -\\frac{5}{27}$.",
      },
      {
        id: 'ch-b2-q2',
        label: 'Câu 2 · Bài 1.11b (Tr.19)',
        prompt: 'Giá trị lớn nhất của hàm số $y = xe^{-x}$ trên $\\mathbb{R}$ bằng:',
        options: ['$\\frac{1}{e}$', '$e$', '$0$', 'Không tồn tại'],
        correctIndex: 0,
        explanation: "Đạo hàm $y' = (1 - x)e^{-x} = 0 \\Leftrightarrow x = 1$. BBT cho thấy $y$ tăng từ $-\\infty$ lên $\\frac{1}{e}$ rồi giảm về $0$, nên $\\max_{\\mathbb{R}} y = \\frac{1}{e}$.",
      },
      {
        id: 'ch-b2-q3',
        label: 'Câu 3 · Bài 1.11d (Tr.19)',
        prompt: 'Giá trị lớn nhất và giá trị nhỏ nhất của hàm số $y = \\sqrt{x - 1} + \\sqrt{3 - x}$ lần lượt là:',
        options: ['$2$ và $\\sqrt{2}$', '$2\\sqrt{2}$ và $\\sqrt{2}$', '$2$ và $0$', '$\\sqrt{6}$ và $\\sqrt{2}$'],
        correctIndex: 0,
        explanation: "TXĐ $[1; 3]$. Đạo hàm $y' = 0 \\Leftrightarrow x = 2$. Tính $y(1) = y(3) = \\sqrt{2}$ và $y(2) = 2$. Vậy $\\max = 2$, $\\min = \\sqrt{2}$.",
      },
      {
        id: 'ch-b2-q4',
        label: 'Câu 4 · Bài 1.12b (Tr.19)',
        prompt: 'Giá trị lớn nhất và giá trị nhỏ nhất của hàm số $y = x^4 - 3x^2 + 2$ trên đoạn $[0; 3]$ lần lượt là:',
        options: ['$56$ và $-\\frac{1}{4}$', '$56$ và $2$', '$2$ và $-\\frac{1}{4}$', '$56$ và $0$'],
        correctIndex: 0,
        explanation: "Nghiệm $y' = 0$ trong $(0; 3)$ là $x = \\frac{\\sqrt{6}}{2}$. So sánh $y(0) = 2$, $y\\left(\\frac{\\sqrt{6}}{2}\\right) = -\\frac{1}{4}$, $y(3) = 56$ suy ra $\\max = 56$, $\\min = -\\frac{1}{4}$.",
      },
      {
        id: 'ch-b2-q5',
        label: 'Câu 5 · Bài 1.14 (Tr.19)',
        prompt: 'Chiếc hộp hình hộp chữ nhật không nắp đáy vuông cạnh $x$, diện tích bề mặt $108\\text{ cm}^2$ đạt thể tích lớn nhất bằng bao nhiêu?',
        options: ['$108\\text{ cm}^3$ (khi $x = 6\\text{ cm}, h = 3\\text{ cm}$)', '$72\\text{ cm}^3$ (khi $x = 6\\text{ cm}, h = 2\\text{ cm}$)', '$216\\text{ cm}^3$ (khi $x = 6\\text{ cm}, h = 6\\text{ cm}$)', '$96\\text{ cm}^3$ (khi $x = 4\\text{ cm}, h = 6\\text{ cm}$)'],
        correctIndex: 0,
        explanation: "Từ $x^2 + 4xh = 108 \\Rightarrow V(x) = 27x - \\frac{x^3}{4}$. Đạt $V_{\\max} = 108\\text{ cm}^3$ khi $x = 6\\text{ cm}$ và $h = 3\\text{ cm}$.",
      },
    ],
  };
}
