import type {
  ChallengeSpec,
  LearningPathUnit,
  PracticeItem,
} from './learning-path-engine';

export function buildGrade12Lesson1Units(): LearningPathUnit[] {
  // ---------------- DẠNG 1 ----------------
  const d1Practices: PracticeItem[] = [
    {
      id: 'g12-b1-d1-p1',
      label: 'Luyện tập 1 (SGK Tr.6)',
      promptSvgVisualId: 'g12-b1-h15-cubic',
      prompt: 'Quan sát đồ thị hàm số $y = x^3 - 3x^2 + 2$ (Hình 1.5, đạt cực đại tại $(0; 2)$ và cực tiểu tại $(2; -2)$). Hàm số nghịch biến trên khoảng nào?',
      options: ['$(0; 2)$', '$(-\\infty; 0)$', '$(2; +\\infty)$', '$(-2; 2)$'],
      correctIndex: 0,
      explanation: 'Trên khoảng $(0; 2)$, đồ thị đi xuống từ $(0; 2)$ đến $(2; -2)$ nên hàm số nghịch biến trên $(0; 2)$.',
    },
    {
      id: 'g12-b1-d1-p2',
      label: 'HĐ2 (SGK Tr.7)',
      prompt: 'Xét hàm số $y = -x$ khi $x < -1$; $y = 1$ khi $-1 \\le x \\le 1$; $y = x$ khi $x > 1$. Khẳng định nào đúng trên khoảng $(-1; 1)$?',
      options: [
        "Hàm số không đổi ($y = 1$) và có đạo hàm $y' = 0$",
        'Hàm số đồng biến trên $(-1; 1)$',
        'Hàm số nghịch biến trên $(-1; 1)$',
        'Hàm số không có đạo hàm trên $(-1; 1)$',
      ],
      correctIndex: 0,
      explanation: "Trên $(-1; 1)$, đồ thị là đoạn thẳng nằm ngang $y = 1$ nên hàm số không đổi và $y' = 0$.",
    },
  ];

  // ---------------- DẠNG 2 ----------------
  const d2Practices: PracticeItem[] = [
    {
      id: 'g12-b1-d2-p1',
      label: 'Luyện tập 2 (SGK Tr.7)',
      prompt: 'Tìm khoảng đồng biến của hàm số $y = -x^2 + 2x + 3$.',
      options: ['$(-\\infty; 1)$', '$(1; +\\infty)$', '$(-1; 3)$', '$(-\\infty; 2)$'],
      correctIndex: 0,
      explanation: "Ta có $y' = -2x + 2 > 0 \\Leftrightarrow x < 1$, nên hàm số đồng biến trên $(-\\infty; 1)$.",
    },
    {
      id: 'g12-b1-d2-p2',
      label: 'Luyện tập 3a (SGK Tr.9)',
      prompt: 'Tìm khoảng nghịch biến của hàm số $y = \\frac{1}{3}x^3 + 3x^2 + 5x + 2$.',
      options: ['$(-5; -1)$', '$(-\\infty; -5)$', '$(-1; +\\infty)$', '$(1; 5)$'],
      correctIndex: 0,
      explanation: "Ta có $y' = x^2 + 6x + 5 = (x + 1)(x + 5) < 0 \\Leftrightarrow -5 < x < -1$.",
    },
    {
      id: 'g12-b1-d2-p3',
      label: 'Luyện tập 3b (SGK Tr.9)',
      prompt: 'Hàm số $y = \\frac{-x^2 + 5x - 7}{x - 2}$ đồng biến trên các khoảng nào sau đây?',
      options: [
        '$(1; 2)$ và $(2; 3)$',
        '$(1; 3)$',
        '$(-\\infty; 1)$ và $(3; +\\infty)$',
        '$(-\\infty; 2)$ và $(2; +\\infty)$',
      ],
      correctIndex: 0,
      explanation: "TXĐ $\\mathbb{R}\\setminus\\{2\\}$. $y' = \\frac{-x^2 + 4x - 3}{(x - 2)^2} > 0 \\Leftrightarrow 1 < x < 3, x \\neq 2$. Do đó hàm số đồng biến trên $(1; 2)$ và $(2; 3)$.",
    },
  ];

  // ---------------- DẠNG 3 ----------------
  const d3Practices: PracticeItem[] = [
    {
      id: 'g12-b1-d3-p1',
      label: 'HĐ4 (SGK Tr.9)',
      promptSvgVisualId: 'g12-b1-h17-extrema',
      prompt: 'Quan sát đồ thị hàm số $y = x^3 + 3x^2 - 4$ (Hình 1.7). Giá trị cực tiểu của hàm số bằng bao nhiêu?',
      options: ['$-4$', '$0$', '$-2$', '$(0; -4)$'],
      correctIndex: 0,
      explanation: 'Hàm số đạt cực tiểu tại $x = 0$ và giá trị cực tiểu của hàm số là $y_{\\text{CT}} = f(0) = -4$.',
    },
    {
      id: 'g12-b1-d3-p2',
      label: 'Bài 1.1b (SGK Tr.13)',
      prompt: 'Quan sát Hình 1.12 là đồ thị của hàm số $y = \\sqrt[3]{(x^2 - 4)^2}$. Hàm số có bao nhiêu điểm cực tiểu?',
      options: ['$2$ điểm cực tiểu ($x = -2$ và $x = 2$)', '$1$ điểm cực tiểu ($x = 0$)', '$0$ điểm cực tiểu vì không có đạo hàm tại $\\pm 2$', '$3$ điểm cực tiểu'],
      correctIndex: 0,
      explanation: 'Tại $x = \\pm 2$ hàm số vẫn liên tục và $f(x) > f(\\pm 2) = 0$ trong lân cận, nên $x = -2$ và $x = 2$ vẫn là $2$ điểm cực tiểu dù đạo hàm không tồn tại tại đó.',
    },
    {
      id: 'g12-b1-d3-p3',
      label: 'Bài 1.8 (SGK Tr.14)',
      prompt: 'Với hàm số $y = |x|$, khẳng định nào sau đây là đúng tại $x = 0$?',
      options: [
        'Hàm số không có đạo hàm tại $x = 0$ nhưng vẫn đạt cực tiểu tại $x = 0$',
        'Hàm số có đạo hàm $f\'(0) = 0$ và đạt cực tiểu tại $x = 0$',
        'Hàm số không đạt cực trị tại $x = 0$ vì không có đạo hàm',
        'Hàm số đạt cực đại tại $x = 0$',
      ],
      correctIndex: 0,
      explanation: 'Giới hạn đạo hàm bên phải là $1$, bên trái là $-1$ nên không tồn tại $f\'(0)$; tuy nhiên $|x| > 0 = f(0)$ với mọi $x \\neq 0$ nên $x = 0$ là điểm cực tiểu.',
    },
  ];

  // ---------------- DẠNG 4 ----------------
  const d4Practices: PracticeItem[] = [
    {
      id: 'g12-b1-d4-p1',
      label: 'HĐ5 (SGK Tr.10)',
      prompt: 'Hàm số $y = \\frac{1}{3}x^3 - 3x^2 + 8x + 1$ đạt cực đại và cực tiểu lần lượt tại:',
      options: [
        'Cực đại tại $x = 2$, cực tiểu tại $x = 4$',
        'Cực đại tại $x = 4$, cực tiểu tại $x = 2$',
        'Cực đại tại $x = -2$, cực tiểu tại $x = -4$',
        'Hàm số không có cực trị',
      ],
      correctIndex: 0,
      explanation: "Ta có $y' = x^2 - 6x + 8 = (x - 2)(x - 4)$. Đạo hàm đổi dấu $+$ sang $-$ qua $x = 2$ (CĐ) và $-$ sang $+$ qua $x = 4$ (CT).",
    },
    {
      id: 'g12-b1-d4-p2',
      label: 'Luyện tập 5a (SGK Tr.12)',
      prompt: 'Tìm số điểm cực trị và giá trị cực đại của hàm số $y = x^4 - 3x^2 + 1$.',
      options: [
        '$3$ điểm cực trị; giá trị cực đại $y_{\\text{CĐ}} = 1$',
        '$1$ điểm cực trị; giá trị cực đại $y_{\\text{CĐ}} = 1$',
        '$3$ điểm cực trị; giá trị cực đại $y_{\\text{CĐ}} = -\\frac{5}{4}$',
        '$2$ điểm cực trị; giá trị cực đại $y_{\\text{CĐ}} = 0$',
      ],
      correctIndex: 0,
      explanation: "Ta có $y' = 4x^3 - 6x = 2x(2x^2 - 3) = 0 \\Leftrightarrow x = 0$ hoặc $x = \\pm\\frac{\\sqrt{6}}{2}$. Hàm đạt CĐ tại $x = 0$ ($y_{\\text{CĐ}} = 1$) và CT tại $x = \\pm\\frac{\\sqrt{6}}{2}$ ($y_{\\text{CT}} = -\\frac{5}{4}$).",
    },
    {
      id: 'g12-b1-d4-p3',
      label: 'Luyện tập 5b (SGK Tr.12)',
      prompt: 'Hàm số $y = \\frac{-x^2 + 2x - 1}{x + 2}$ đạt cực đại tại điểm nào?',
      options: ['$x = 1$ (với $y_{\\text{CĐ}} = 0$)', '$x = -5$ (với $y_{\\text{CĐ}} = 12$)', '$x = -2$', 'Hàm số không có cực đại'],
      correctIndex: 0,
      explanation: "TXĐ $\\mathbb{R}\\setminus\\{-2\\}$. $y' = \\frac{-x^2 - 4x + 5}{(x + 2)^2} = 0 \\Leftrightarrow x = -5$ (CT, $y = 12$) hoặc $x = 1$ (CĐ, $y = 0$).",
    },
    {
      id: 'g12-b1-d4-p4',
      label: 'Bài 1.7d (SGK Tr.14)',
      prompt: 'Tìm cực trị của hàm số $y = \\sqrt{4x - 2x^2}$.',
      options: [
        'Đạt cực đại tại $x = 1$ với $y_{\\text{CĐ}} = \\sqrt{2}$, không có cực tiểu',
        'Đạt cực tiểu tại $x = 1$ với $y_{\\text{CT}} = \\sqrt{2}$',
        'Đạt cực đại tại $x = 2$ và cực tiểu tại $x = 0$',
        'Hàm số không có cực trị trên $[0; 2]$',
      ],
      correctIndex: 0,
      explanation: "TXĐ $[0; 2]$. Với $x \\in (0; 2)$, $y' = \\frac{2 - 2x}{\\sqrt{4x - 2x^2}} = 0 \\Leftrightarrow x = 1$. Đạo hàm đổi dấu $+$ sang $-$ qua $x = 1$ nên đạt CĐ tại $x = 1$ ($y_{\\text{CĐ}} = \\sqrt{2}$).",
    },
  ];

  // ---------------- DẠNG 5 ----------------
  const d5Practices: PracticeItem[] = [
    {
      id: 'g12-b1-d5-p1',
      label: 'Bài 1.6a (SGK Tr.14)',
      prompt: 'Cho đồ thị đạo hàm $y = f\'(x)$ như Hình 1.13 (cắt trục $Ox$ tại $0; 2; 4; 6$; nằm trên $Ox$ trên $(2; 4)$ và $(6; +\\infty)$). Hàm số $f(x)$ đồng biến trên những khoảng nào?',
      options: [
        '$(2; 4)$ và $(6; +\\infty)$',
        '$(0; 2)$ và $(4; 6)$',
        '$(1; 3)$ và $(5; 7)$',
        '$(2; 6)$',
      ],
      correctIndex: 0,
      explanation: "Hàm số $f(x)$ đồng biến trên các khoảng mà đồ thị $y = f'(x)$ nằm phía trên trục hoành $Ox$ (tức $f'(x) > 0$), đó là $(2; 4)$ và $(6; +\\infty)$.",
    },
    {
      id: 'g12-b1-d5-p2',
      label: 'Bài 1.6b (SGK Tr.14)',
      prompt: 'Từ đồ thị đạo hàm $y = f\'(x)$ ở Hình 1.13, hàm số $f(x)$ đạt cực đại và cực tiểu tại các điểm nào trên $(0; +\\infty)$?',
      options: [
        'Cực đại tại $x = 4$; cực tiểu tại $x = 2$ và $x = 6$',
        'Cực đại tại $x = 3$; cực tiểu tại $x = 1$ và $x = 5$',
        'Cực đại tại $x = 2$ và $x = 6$; cực tiểu tại $x = 4$',
        'Chỉ có $1$ cực đại tại $x = 4$ và $1$ cực tiểu tại $x = 2$',
      ],
      correctIndex: 0,
      explanation: "Tại $x = 4$, $f'(x)$ đổi dấu từ $+$ sang $-$ nên $x = 4$ là điểm cực đại. Tại $x = 2$ và $x = 6$, $f'(x)$ đổi dấu từ $-$ sang $+$ nên là hai điểm cực tiểu.",
    },
  ];

  // ---------------- DẠNG 6 ----------------
  const d6Practices: PracticeItem[] = [
    {
      id: 'g12-b1-d6-p1',
      label: 'Vận dụng 2 (SGK Tr.12)',
      prompt: 'Một vật phóng thẳng đứng lên trên có độ cao $h(t) = 2 + 24{,}5t - 4{,}9t^2$ (mét, $t \\ge 0$ giây). Tại thời điểm nào vật đạt độ cao lớn nhất?',
      options: [
        '$t = 2{,}5$ giây (độ cao $32{,}625$ m)',
        '$t = 5$ giây (độ cao $2$ m)',
        '$t = 2$ giây (độ cao $31{,}4$ m)',
        '$t = 3$ giây (độ cao $31{,}4$ m)',
      ],
      correctIndex: 0,
      explanation: "Vận tốc $h'(t) = 24{,}5 - 9{,}8t = 0 \\Leftrightarrow t = 2{,}5$. Vì $h'(t)$ đổi dấu từ $+$ sang $-$ qua $t = 2{,}5$, vật đạt độ cao lớn nhất $h(2{,}5) = 32{,}625$ m tại $t = 2{,}5$ giây.",
    },
    {
      id: 'g12-b1-d6-p2',
      label: 'Bài 1.5 (SGK Tr.13)',
      prompt: 'Số dân thị trấn sau $t$ năm kể từ năm 2000 là $N(t) = \\frac{25t + 10}{t + 5}$ (nghìn người, $t \\ge 0$). Số dân năm 2015 và ngưỡng giới hạn dân số là:',
      options: [
        'Năm 2015: $19{,}25$ nghìn người; luôn tăng nhưng không vượt quá $25$ nghìn người',
        'Năm 2015: $20$ nghìn người; không vượt quá $30$ nghìn người',
        'Năm 2015: $19{,}25$ nghìn người; tăng vô hạn khi $t \\to +\\infty$',
        'Năm 2015: $2$ nghìn người; không vượt quá $25$ nghìn người',
      ],
      correctIndex: 0,
      explanation: "Năm 2015 ứng với $t = 15 \\Rightarrow N(15) = \\frac{385}{20} = 19{,}25$ nghìn người. Vì $N'(t) = \\frac{115}{(t+5)^2} > 0$ và $\\lim_{t \\to +\\infty} N(t) = 25$, dân số luôn tăng nhưng bị chặn dưới $25$ nghìn người.",
    },
    {
      id: 'g12-b1-d6-p3',
      label: 'Bài 1.9 (SGK Tr.14)',
      prompt: 'Doanh số sản phẩm mới tuân theo quy luật logistic $f(t) = \\frac{5000}{1 + 5e^{-t}}$ ($t \\ge 0$, năm). Sau bao nhiêu năm thì tốc độ bán hàng $f\'(t)$ đạt giá trị lớn nhất?',
      options: [
        '$t = \\ln 5 \\approx 1{,}61$ năm',
        '$t = 5$ năm',
        '$t = \\ln 2 \\approx 0{,}69$ năm',
        '$t = 1$ năm',
      ],
      correctIndex: 0,
      explanation: "Ta có $f'(t) = \\frac{25000 e^{-t}}{(1 + 5e^{-t})^2}$ và $f''(t) = \\frac{25000 e^{-t}(5e^{-t} - 1)}{(1 + 5e^{-t})^3} = 0 \\Leftrightarrow 5e^{-t} = 1 \\Leftrightarrow t = \\ln 5 \\approx 1{,}61$ năm.",
    },
  ];

  const unit1: LearningPathUnit = {
    id: 'c12-b1-d1',
    problemTypeTitle: 'Dạng 1: Nhận biết tính đơn điệu qua đồ thị và định nghĩa',
    theoryContent: 'Định nghĩa đồng biến, nghịch biến trên tập K và cách đọc đồ thị hàm số.',
    methodSections: [
      {
        heading: '1. Định nghĩa tính đơn điệu trên khoảng, đoạn hoặc nửa khoảng K',
        lines: [
          'Giả sử $K$ là một khoảng, một đoạn hoặc một nửa khoảng và $y = f(x)$ là hàm số xác định trên $K$.',
          '- Hàm số $y = f(x)$ gọi là đồng biến trên $K$ nếu $\\forall x_1, x_2 \\in K,\\; x_1 < x_2 \\Rightarrow f(x_1) < f(x_2)$.',
          '- Hàm số $y = f(x)$ gọi là nghịch biến trên $K$ nếu $\\forall x_1, x_2 \\in K,\\; x_1 < x_2 \\Rightarrow f(x_1) > f(x_2)$.',
        ],
        calloutTitle: 'Chú ý hình học & quy ước (SGK Tr.6)',
        calloutLines: [
          '- Nếu hàm số đồng biến trên $K$ thì đồ thị đi lên từ trái sang phải.',
          '- Nếu hàm số nghịch biến trên $K$ thì đồ thị đi xuống từ trái sang phải.',
          '- Khi xét tính đơn điệu mà không chỉ rõ tập $K$ thì hiểu là xét trên tập xác định của hàm số.',
        ],
      },
    ],
    workedExample: 'Xem 3 ví dụ minh họa kèm đồ thị SVG dựng trực tiếp.',
    examples: [
      {
        id: 'g12-b1-d1-ex1',
        label: 'Ví dụ 1 · HĐ1 (Tr.6)',
        title: 'Đọc khoảng đơn điệu từ đồ thị parabol $y = x^2$',
        prompt: 'Quan sát đồ thị hàm số $y = x^2$ (Hình 1.2). Xác định khoảng đồng biến và khoảng nghịch biến của hàm số.',
        solutionLines: [
          '1. Tập xác định của hàm số là $\\mathbb{R}$.',
          '2. Trên khoảng $(-\\infty; 0)$, đồ thị đi xuống từ trái sang phải nên hàm số nghịch biến trên $(-\\infty; 0)$.',
          '3. Trên khoảng $(0; +\\infty)$, đồ thị đi lên từ trái sang phải nên hàm số đồng biến trên $(0; +\\infty)$.',
        ],
        svgVisualId: 'g12-b1-h12-parabola',
      },
      {
        id: 'g12-b1-d1-ex2',
        label: 'Ví dụ 2 · VD1 SGK (Tr.6)',
        title: 'Xét tính đơn điệu của hàm trị tuyệt đối $y = |x|$',
        prompt: 'Hình 1.4 là đồ thị của hàm số $y = f(x) = |x|$. Hãy tìm các khoảng đồng biến, khoảng nghịch biến của hàm số.',
        solutionLines: [
          '1. Tập xác định của hàm số là $\\mathbb{R}$.',
          '2. Nhánh bên phải trục tung đi lên $\\Rightarrow$ hàm số đồng biến trên $(0; +\\infty)$.',
          '3. Nhánh bên trái trục tung đi xuống $\\Rightarrow$ hàm số nghịch biến trên $(-\\infty; 0)$.',
        ],
        svgVisualId: 'g12-b1-h14-abs',
      },
      {
        id: 'g12-b1-d1-ex3',
        label: 'Ví dụ 3 · Luyện tập 1 (Tr.6)',
        title: 'Đọc khoảng đơn điệu hàm bậc ba $y = x^3 - 3x^2 + 2$',
        prompt: 'Hình 1.5 là đồ thị của hàm số $y = x^3 - 3x^2 + 2$. Hãy tìm các khoảng đồng biến và khoảng nghịch biến của hàm số.',
        solutionLines: [
          '1. Đọc hoành độ hai điểm đổi chiều: $x = 0$ (tại đỉnh $(0; 2)$) và $x = 2$ (tại đáy $(2; -2)$).',
          '2. Đồ thị đi lên trên $(-\\infty; 0)$ và $(2; +\\infty)$ $\\Rightarrow$ hàm số đồng biến trên $(-\\infty; 0)$ và $(2; +\\infty)$.',
          '3. Đồ thị đi xuống trên $(0; 2)$ $\\Rightarrow$ hàm số nghịch biến trên $(0; 2)$.',
        ],
        svgVisualId: 'g12-b1-h15-cubic',
      },
    ],
    videoUrl: '',
    practice: d1Practices[0],
    practices: d1Practices,
  };

  const unit2: LearningPathUnit = {
    id: 'c12-b1-d2',
    problemTypeTitle: 'Dạng 2: Xét tính đơn điệu bằng đạo hàm và Bảng biến thiên',
    theoryContent: 'Định lý dấu đạo hàm và quy trình 4 bước lập bảng biến thiên.',
    methodSections: [
      {
        heading: '1. Mối liên hệ giữa tính đơn điệu và dấu của đạo hàm (SGK Tr.7)',
        lines: [
          'Cho hàm số $y = f(x)$ có đạo hàm trên khoảng $K$:',
          "- Nếu $f'(x) > 0$ với mọi $x \\in K$ thì hàm số $f(x)$ đồng biến trên khoảng $K$.",
          "- Nếu $f'(x) < 0$ với mọi $x \\in K$ thì hàm số $f(x)$ nghịch biến trên khoảng $K$.",
        ],
        calloutTitle: 'Chú ý mở rộng quan trọng',
        calloutLines: [
          "- Nếu $f'(x) \\ge 0$ (hoặc $f'(x) \\le 0$) với mọi $x \\in K$ và $f'(x) = 0$ chỉ tại một số hữu hạn điểm của $K$ thì hàm số vẫn đồng biến (hoặc nghịch biến) trên $K$.",
          "- Nếu $f'(x) = 0$ với mọi $x \\in K$ thì hàm số không đổi (hàm hằng) trên $K$.",
        ],
      },
      {
        heading: '2. Quy trình 4 bước xét tính đơn điệu bằng Bảng biến thiên (SGK Tr.8)',
        lines: [
          '1. Tìm tập xác định $D$ của hàm số.',
          "2. Tính đạo hàm $f'(x)$. Tìm các điểm $x_i$ mà tại đó đạo hàm bằng $0$ hoặc không tồn tại.",
          "3. Sắp xếp các điểm $x_i$ theo thứ tự tăng dần và lập bảng biến thiên (ghi dấu $y'$ và mũi tên chiều biến thiên của $y$).",
          '4. Kết luận các khoảng đồng biến, nghịch biến (không gộp hai khoảng rời nhau bằng dấu hợp $\\cup$).',
        ],
      },
    ],
    workedExample: 'Xem 4 ví dụ minh họa chuẩn SGK gồm hàm đa thức, phân thức và bài toán chuyển động.',
    examples: [
      {
        id: 'g12-b1-d2-ex1',
        label: 'Ví dụ 1 · VD2 SGK (Tr.7)',
        title: 'Hàm đa thức bậc hai $y = x^2 - 4x + 2$',
        prompt: 'Tìm các khoảng đồng biến, khoảng nghịch biến của hàm số $y = x^2 - 4x + 2$.',
        solutionLines: [
          '1. Tập xác định của hàm số là $\\mathbb{R}$.',
          "2. Đạo hàm: $y' = 2x - 4$. Ta có $y' = 0 \\Leftrightarrow x = 2$.",
          "3. Xét dấu: $y' > 0$ với $x \\in (2; +\\infty)$; $y' < 0$ với $x \\in (-\\infty; 2)$.",
          '4. Kết luận: Hàm số đồng biến trên $(2; +\\infty)$ và nghịch biến trên $(-\\infty; 2)$.',
        ],
        svgVisualId: 'g12-b1-bbt-vd2',
      },
      {
        id: 'g12-b1-d2-ex2',
        label: 'Ví dụ 2 · VD3 SGK (Tr.8)',
        title: 'Hàm phân thức bậc hai trên bậc nhất $y = \\frac{x^2 - 2x + 5}{x - 1}$',
        prompt: 'Tìm các khoảng đơn điệu của hàm số $y = \\frac{x^2 - 2x + 5}{x - 1}$.',
        solutionLines: [
          '1. Tập xác định: $D = \\mathbb{R} \\setminus \\{1\\}$.',
          "2. Đạo hàm: $y' = \\frac{(2x - 2)(x - 1) - (x^2 - 2x + 5)}{(x - 1)^2} = \\frac{x^2 - 2x - 3}{(x - 1)^2}$.",
          "3. Giải $y' = 0 \\Leftrightarrow x = -1$ hoặc $x = 3$. Tính $y(-1) = -4$, $y(3) = 4$.",
          '4. Kết luận: Đồng biến trên $(-\\infty; -1)$ và $(3; +\\infty)$; nghịch biến trên $(-1; 1)$ và $(1; 3)$.',
        ],
        svgVisualId: 'g12-b1-bbt-vd3',
      },
      {
        id: 'g12-b1-d2-ex3',
        label: 'Ví dụ 3 · VD4 SGK (Tr.8)',
        title: 'Xét chiều biến thiên hàm nhất biến $y = \\frac{x - 2}{x + 1}$',
        prompt: 'Xét chiều biến thiên của hàm số $y = \\frac{x - 2}{x + 1}$.',
        solutionLines: [
          '1. Tập xác định: $D = \\mathbb{R} \\setminus \\{-1\\}$.',
          "2. Đạo hàm: $y' = \\frac{3}{(x + 1)^2} > 0$ với mọi $x \\neq -1$.",
          '3. Kết luận: Hàm số đồng biến trên các khoảng $(-\\infty; -1)$ và $(-1; +\\infty)$.',
        ],
        svgVisualId: 'g12-b1-bbt-vd4',
      },
      {
        id: 'g12-b1-d2-ex4',
        label: 'Ví dụ 4 · Vận dụng 1 (Tr.5 & 9)',
        title: 'Bài toán chuyển động thực tế $s(t) = t^3 - 9t^2 + 15t$',
        prompt: 'Chất điểm chuyển động trên trục số nằm ngang với vị trí $s(t) = t^3 - 9t^2 + 15t$ ($t \\ge 0$). Trong khoảng thời gian nào chất điểm chuyển động sang phải, sang trái?',
        solutionLines: [
          "1. Vận tốc tại thời điểm $t$ là $v(t) = s'(t) = 3t^2 - 18t + 15$.",
          '2. Giải $v(t) = 0 \\Leftrightarrow t = 1$ hoặc $t = 5$ (thỏa $t \\ge 0$).',
          '3. Chất điểm chuyển động sang phải ($v(t) > 0$) khi $t \\in [0; 1)$ và $(5; +\\infty)$; sang trái ($v(t) < 0$) khi $t \\in (1; 5)$.',
        ],
        svgVisualId: 'g12-b1-motion-h11',
        needsIllustration: true,
        illustrationHint: 'Dán thêm ảnh minh họa chuyển động thực tế (Ctrl + V) nếu muốn.',
      },
    ],
    videoUrl: '',
    practice: d2Practices[0],
    practices: d2Practices,
  };

  const unit3: LearningPathUnit = {
    id: 'c12-b1-d3',
    problemTypeTitle: 'Dạng 3: Nhận biết khái niệm cực trị & đọc cực trị từ đồ thị y = f(x)',
    theoryContent: 'Định nghĩa điểm cực đại, cực tiểu và đọc cực trị trực tiếp từ đồ thị.',
    methodSections: [
      {
        heading: '1. Định nghĩa cực đại, cực tiểu của hàm số (SGK Tr.9)',
        lines: [
          'Cho hàm số $y = f(x)$ xác định và liên tục trên khoảng $(a; b)$ và điểm $x_0 \\in (a; b)$:',
          '- Nếu tồn tại $h > 0$ sao cho $f(x) < f(x_0)$ với mọi $x \\in (x_0 - h; x_0 + h) \\subset (a; b), x \\neq x_0$ thì hàm số đạt cực đại tại $x_0$.',
          '- Nếu tồn tại $h > 0$ sao cho $f(x) > f(x_0)$ với mọi $x \\in (x_0 - h; x_0 + h) \\subset (a; b), x \\neq x_0$ thì hàm số đạt cực tiểu tại $x_0$.',
        ],
        calloutTitle: 'Phân biệt chính xác 3 thuật ngữ cực trị (rất hay nhầm khi thi)',
        calloutLines: [
          '- Điểm cực đại / cực tiểu của hàm số: là hoành độ $x_0$.',
          '- Giá trị cực đại / cực tiểu của hàm số: là tung độ $y_{\\text{CĐ}} = f(x_0)$ hoặc $y_{\\text{CT}} = f(x_0)$.',
          '- Điểm cực đại / cực tiểu của đồ thị hàm số: là cặp tọa độ $M_0(x_0; f(x_0))$.',
          '- Lưu ý: Hàm số vẫn có thể đạt cực trị tại điểm không có đạo hàm (điểm nhọn) như $y = |x|$ tại $x = 0$ hoặc $y = \\sqrt[3]{(x^2-4)^2}$ tại $x = \\pm 2$.',
        ],
      },
    ],
    workedExample: 'Xem 4 ví dụ đọc cực trị từ đồ thị chuẩn SGK (HĐ4, Ví dụ 5, Luyện tập 4, Bài 1.1).',
    examples: [
      {
        id: 'g12-b1-d3-ex1',
        label: 'Ví dụ 1 · HĐ4 (Tr.9)',
        title: 'Hoàn thiện Bảng biến thiên và đọc cực trị hàm $y = x^3 + 3x^2 - 4$',
        prompt: 'Quan sát đồ thị hàm số $y = x^3 + 3x^2 - 4$ (Hình 1.7). Xét dấu đạo hàm và xác định điểm cực đại, điểm cực tiểu.',
        solutionLines: [
          "1. Đạo hàm $y' = 3x^2 + 6x = 3x(x + 2) = 0 \\Leftrightarrow x = -2$ hoặc $x = 0$.",
          '2. Hàm số đạt cực đại tại $x = -2$ với $y_{\\text{CĐ}} = 0$; điểm cực đại của đồ thị là $(-2; 0)$.',
          '3. Hàm số đạt cực tiểu tại $x = 0$ với $y_{\\text{CT}} = -4$; điểm cực tiểu của đồ thị là $(0; -4)$.',
        ],
        svgVisualId: 'g12-b1-h17-extrema',
      },
      {
        id: 'g12-b1-d3-ex2',
        label: 'Ví dụ 2 · VD5 SGK (Tr.10)',
        title: 'Đọc 3 điểm cực trị từ đồ thị Hình 1.8',
        prompt: 'Hình 1.8 là đồ thị của hàm số $y = f(x)$. Hãy tìm các cực trị của hàm số.',
        solutionLines: [
          '1. Tại $x = -1$, đồ thị tạo đáy thấp cục bộ: hàm số đạt cực tiểu tại $x = -1$ và $y_{\\text{CT}} = y(-1) = 2$.',
          '2. Tại $x = 0$, đồ thị tạo đỉnh cao cục bộ: hàm số đạt cực đại tại $x = 0$ và $y_{\\text{CĐ}} = y(0) = 3$.',
          '3. Tại $x = 1$, đồ thị tạo đáy thấp cục bộ: hàm số đạt cực tiểu tại $x = 1$ và $y_{\\text{CT}} = y(1) = 2$.',
        ],
        svgVisualId: 'g12-b1-h18-quartic',
      },
      {
        id: 'g12-b1-d3-ex3',
        label: 'Ví dụ 3 · Luyện tập 4 (Tr.10)',
        title: 'Tìm cực trị từ đồ thị Hình 1.9',
        prompt: 'Hình 1.9 là đồ thị của hàm số $y = f(x)$. Hãy tìm các cực trị của hàm số.',
        solutionLines: [
          '1. Quan sát đỉnh nhô cao nhất cục bộ tại hoành độ $x = -1$: hàm số đạt cực đại tại $x = -1$ với $y_{\\text{CĐ}} = 5$.',
          '2. Quan sát đáy thấp cục bộ tại hoành độ $x = 1$: hàm số đạt cực tiểu tại $x = 1$ với $y_{\\text{CT}} = 1$.',
        ],
        svgVisualId: 'g12-b1-h19-cubic',
      },
      {
        id: 'g12-b1-d3-ex4',
        label: 'Ví dụ 4 · Bài 1.1 (Tr.13)',
        title: 'Đọc đơn điệu & cực trị hai đồ thị Hình 1.11 và Hình 1.12',
        prompt: 'Quan sát Hình 1.11 ($y = x^3 - \\frac{3}{2}x^2$) và Hình 1.12 ($y = \\sqrt[3]{(x^2-4)^2}$). Xác định khoảng đơn điệu và cực trị của từng hàm số.',
        solutionLines: [
          '1. Hình 1.11: Đồng biến trên $(-\\infty; 0)$ và $(1; +\\infty)$, nghịch biến trên $(0; 1)$; CĐ tại $x = 0$ ($y = 0$), CT tại $x = 1$ ($y = -\\frac{1}{2}$).',
          '2. Hình 1.12: Nghịch biến trên $(-\\infty; -2)$ và $(0; 2)$, đồng biến trên $(-2; 0)$ và $(2; +\\infty)$; CĐ tại $x = 0$ ($y = \\sqrt[3]{16}$), CT tại hai điểm nhọn $x = -2$ và $x = 2$ ($y = 0$).',
        ],
        svgVisualId: 'g12-b1-h111-112-bt11',
      },
    ],
    videoUrl: '',
    practice: d3Practices[0],
    practices: d3Practices,
  };

  const unit4: LearningPathUnit = {
    id: 'c12-b1-d4',
    problemTypeTitle: 'Dạng 4: Tìm cực trị của hàm số bằng đạo hàm và Bảng biến thiên',
    theoryContent: 'Định lý đổi dấu đạo hàm và quy trình 4 bước tìm cực trị hàm số.',
    methodSections: [
      {
        heading: '1. Dấu hiệu nhận biết cực trị qua sự đổi dấu của đạo hàm (SGK Tr.10–11)',
        lines: [
          'Giả sử hàm số $y = f(x)$ liên tục trên khoảng $(a; b)$ chứa $x_0$ và có đạo hàm trên $(a; x_0)$ và $(x_0; b)$:',
          "- Nếu $f'(x) < 0$ trên $(a; x_0)$ và $f'(x) > 0$ trên $(x_0; b)$ (đổi dấu $-$ sang $+$) thì $x_0$ là điểm cực tiểu của hàm số.",
          "- Nếu $f'(x) > 0$ trên $(a; x_0)$ và $f'(x) < 0$ trên $(x_0; b)$ (đổi dấu $+$ sang $-$) thì $x_0$ là điểm cực đại của hàm số.",
        ],
        calloutTitle: 'Cảnh báo bẫy nghiệm kép (SGK Tr.11)',
        calloutLines: [
          "- Nếu $f'(x_0) = 0$ nhưng $f'(x)$ không đổi dấu khi $x$ đi qua $x_0$ thì $x_0$ KHÔNG phải là điểm cực trị (ví dụ $y = x^3$ tại $x = 0$).",
          '- Điểm cực trị chỉ có thể xảy ra tại nơi $f\'(x) = 0$ hoặc $f\'(x)$ không xác định nhưng hàm số $f(x)$ vẫn liên tục tại đó.',
        ],
      },
      {
        heading: '2. Quy trình 4 bước tìm cực trị của hàm số y = f(x)',
        lines: [
          '1. Tìm tập xác định $D$ của hàm số.',
          "2. Tính đạo hàm $f'(x)$. Tìm các điểm mà tại đó $f'(x) = 0$ hoặc $f'(x)$ không tồn tại.",
          '3. Lập bảng biến thiên của hàm số.',
          '4. Từ sự đổi dấu của $f\'(x)$ trên bảng biến thiên, kết luận điểm cực đại, giá trị cực đại, điểm cực tiểu, giá trị cực tiểu.',
        ],
      },
    ],
    workedExample: 'Xem 4 ví dụ chuẩn SGK Trang 11–12: đa thức bậc 3, phản ví dụ x³, phân thức bậc 2/1 và hàm nhất biến.',
    examples: [
      {
        id: 'g12-b1-d4-ex1',
        label: 'Ví dụ 1 · VD6 SGK (Tr.11)',
        title: 'Tìm cực trị hàm đa thức bậc ba $y = x^3 - 6x^2 + 9x + 30$',
        prompt: 'Tìm cực trị của hàm số $y = x^3 - 6x^2 + 9x + 30$.',
        solutionLines: [
          '1. Tập xác định của hàm số là $\\mathbb{R}$.',
          "2. Đạo hàm: $y' = 3x^2 - 12x + 9$; giải $y' = 0 \\Leftrightarrow x = 1$ hoặc $x = 3$.",
          '3. Tính giá trị tại hai điểm tới hạn: $y(1) = 34$, $y(3) = 30$ và lập bảng biến thiên.',
          '4. Kết luận: Hàm số đạt cực đại tại $x = 1$ ($y_{\\text{CĐ}} = 34$) và đạt cực tiểu tại $x = 3$ ($y_{\\text{CT}} = 30$).',
        ],
        svgVisualId: 'g12-b1-bbt-vd6',
      },
      {
        id: 'g12-b1-d4-ex2',
        label: 'Ví dụ 2 · Hình 1.10 (Tr.11)',
        title: "Phản ví dụ kinh điển: $y = x^3$ có $f'(0) = 0$ nhưng không có cực trị",
        prompt: "Giải thích vì sao hàm số $y = f(x) = x^3$ có $f'(0) = 0$ nhưng $x = 0$ không phải là điểm cực trị.",
        solutionLines: [
          "1. Đạo hàm $f'(x) = 3x^2 \\ge 0$ với mọi $x \\in \\mathbb{R}$, và $f'(x) = 0 \\Leftrightarrow x = 0$.",
          "2. Khi $x$ đi qua $0$, dấu của $f'(x)$ là $+$ sang $+$ (không đổi dấu).",
          '3. Đồ thị đi lên liên tục qua gốc $O(0; 0)$ nên hàm số đồng biến trên $\\mathbb{R}$ và không có cực trị.',
        ],
        svgVisualId: 'g12-b1-h110-xcubed',
      },
      {
        id: 'g12-b1-d4-ex3',
        label: 'Ví dụ 3 · VD7 SGK (Tr.12)',
        title: 'Tìm cực trị hàm phân thức $y = \\frac{x^2 - 2x + 9}{x - 2}$',
        prompt: 'Tìm cực trị của hàm số $y = \\frac{x^2 - 2x + 9}{x - 2}$.',
        solutionLines: [
          '1. Tập xác định: $D = \\mathbb{R} \\setminus \\{2\\}$.',
          "2. Đạo hàm: $y' = \\frac{(2x - 2)(x - 2) - (x^2 - 2x + 9)}{(x - 2)^2} = \\frac{x^2 - 4x - 5}{(x - 2)^2}$.",
          "3. Giải $y' = 0 \\Leftrightarrow x = -1$ hoặc $x = 5$. Tính $y(-1) = -4$, $y(5) = 8$.",
          '4. Kết luận: Đạt cực đại tại $x = -1$ ($y_{\\text{CĐ}} = -4$) và đạt cực tiểu tại $x = 5$ ($y_{\\text{CT}} = 8$). Chú ý ở hàm phân thức này $y_{\\text{CĐ}} = -4 < y_{\\text{CT}} = 8$ là hoàn toàn bình thường.',
        ],
        svgVisualId: 'g12-b1-bbt-vd7',
      },
      {
        id: 'g12-b1-d4-ex4',
        label: 'Ví dụ 4 · VD8 SGK (Tr.12)',
        title: 'Hàm nhất biến $y = \\frac{x + 1}{x - 1}$ không có cực trị',
        prompt: 'Tìm cực trị của hàm số $y = \\frac{x + 1}{x - 1}$.',
        solutionLines: [
          '1. Tập xác định: $D = \\mathbb{R} \\setminus \\{1\\}$.',
          "2. Đạo hàm: $y' = \\frac{(x - 1) - (x + 1)}{(x - 1)^2} = \\frac{-2}{(x - 1)^2} < 0$ với mọi $x \\neq 1$.",
          '3. Đạo hàm luôn âm trên hai khoảng xác định, không đổi dấu nên hàm số không có cực trị.',
        ],
        svgVisualId: 'g12-b1-bbt-vd8',
      },
    ],
    videoUrl: '',
    practice: d4Practices[0],
    practices: d4Practices,
  };

  const unit5: LearningPathUnit = {
    id: 'c12-b1-d5',
    problemTypeTitle: "Dạng 5: Đọc tính đơn điệu và cực trị từ đồ thị đạo hàm y = f'(x)",
    theoryContent: "Quy tắc đọc dấu của f'(x) theo vị trí so với trục hoành Ox để suy ra chiều biến thiên và cực trị của f(x).",
    methodSections: [
      {
        heading: "1. Quy tắc vàng khi đề bài cho đồ thị đạo hàm y = f'(x) (Bài 1.6, Tr.14)",
        lines: [
          "KHÔNG nhìn dáng đi lên/đi xuống của đường cong $y = f'(x)$, mà chỉ nhìn vị trí của đường cong so với trục hoành $Ox$:",
          "- Khoảng nào đồ thị $y = f'(x)$ nằm PHÍA TRÊN trục $Ox$ $\\Rightarrow f'(x) > 0 \\Rightarrow$ hàm số $f(x)$ đồng biến.",
          "- Khoảng nào đồ thị $y = f'(x)$ nằm PHÍA DƯỚI trục $Ox$ $\\Rightarrow f'(x) < 0 \\Rightarrow$ hàm số $f(x)$ nghịch biến.",
        ],
        calloutTitle: 'Xác định nhanh cực trị của f(x) tại giao điểm với trục Ox',
        calloutLines: [
          "- Đồ thị $y = f'(x)$ cắt trục $Ox$ đi từ TRÊN xuống DƯỚI ($+$ sang $-$) tại $x_0$ $\\Rightarrow x_0$ là điểm cực đại của $f(x)$.",
          "- Đồ thị $y = f'(x)$ cắt trục $Ox$ đi từ DƯỚI lên TRÊN ($-$ sang $+$) tại $x_0$ $\\Rightarrow x_0$ là điểm cực tiểu của $f(x)$.",
          "- Nếu đồ thị $y = f'(x)$ chỉ tiếp xúc trục $Ox$ rồi bật ngược lại (không cắt xuyên qua) $\\Rightarrow$ không đổi dấu $\\Rightarrow$ không phải điểm cực trị.",
        ],
      },
    ],
    workedExample: 'Phân tích trọn vẹn Bài 1.6 (Hình 1.13 SGK Tr.14) kèm Bảng biến thiên suy ra.',
    examples: [
      {
        id: 'g12-b1-d5-ex1',
        label: 'Ví dụ 1 · Bài 1.6 (Tr.14)',
        title: "Đọc khoảng đồng biến và cực trị của f(x) từ đồ thị y = f'(x) (Hình 1.13)",
        prompt: "Đồ thị của đạo hàm bậc nhất $y = f'(x)$ của hàm số $f(x)$ được cho trong Hình 1.13. a) Hàm số $f(x)$ đồng biến trên những khoảng nào? b) Tại giá trị nào của $x$ thì $f(x)$ có cực đại hoặc cực tiểu?",
        solutionLines: [
          "1. Xác định các giao điểm cắt ngang trục hoành của đồ thị $y = f'(x)$ trên $(0; +\\infty)$: $x = 2$, $x = 4$, $x = 6$.",
          "2. Xét dấu $f'(x)$ theo vị trí trên/dưới trục $Ox$: $f'(x) < 0$ trên $(0; 2)$ và $(4; 6)$; $f'(x) > 0$ trên $(2; 4)$ và $(6; +\\infty)$.",
          '3. Trả lời câu a): Hàm số $f(x)$ đồng biến trên các khoảng $(2; 4)$ và $(6; +\\infty)$.',
          "4. Trả lời câu b): Tại $x = 4$, $f'(x)$ đổi dấu từ $+$ sang $-$ nên $f(x)$ đạt cực đại tại $x = 4$. Tại $x = 2$ và $x = 6$, $f'(x)$ đổi dấu từ $-$ sang $+$ nên $f(x)$ đạt cực tiểu tại $x = 2$ và $x = 6$.",
        ],
        svgVisualId: 'g12-b1-h113-fprime',
      },
    ],
    videoUrl: '',
    practice: d5Practices[0],
    practices: d5Practices,
  };

  const unit6: LearningPathUnit = {
    id: 'c12-b1-d6',
    problemTypeTitle: 'Dạng 6: Ứng dụng đơn điệu & cực trị vào bài toán thực tế (Vật lý, Dân số, Kinh tế)',
    theoryContent: 'Mô hình hóa tốc độ biến thiên, tìm cực trị thực tế và phân tích ngưỡng tiệm cận.',
    methodSections: [
      {
        heading: '1. Quy trình giải bài toán thực tế bằng đạo hàm (SGK Tr.12–14)',
        lines: [
          '1. Xác định miền thực tế của biến số (thường thời gian $t \\ge 0$ hoặc số lượng sản phẩm $x > 0$).',
          "2. Nhận diện đại lượng cần tối ưu hoặc xét chiều biến thiên: nếu hỏi về độ cao/dân số $f(t)$ thì xét $f'(t)$; nếu hỏi về tốc độ tăng trưởng/tốc độ bán hàng $v(t) = f'(t)$ thì phải xét đạo hàm cấp hai $v'(t) = f''(t)$.",
          '3. Lập bảng biến thiên trên miền thực tế để kết luận cực trị, khoảng tăng/giảm và xét giới hạn khi $t \\to +\\infty$ nếu bài toán hỏi về ngưỡng giới hạn.',
        ],
      },
    ],
    workedExample: 'Xem 3 bài toán thực tế kinh điển của SGK Trang 12–14 (Vận dụng 2, Bài 1.5, Bài 1.9).',
    examples: [
      {
        id: 'g12-b1-d6-ex1',
        label: 'Ví dụ 1 · Vận dụng 2 (Tr.12)',
        title: 'Vật lý: Tìm thời điểm vật phóng thẳng đứng đạt độ cao lớn nhất',
        prompt: 'Một vật được phóng thẳng đứng lên trên từ độ cao $2\\text{ m}$ với vận tốc ban đầu $24{,}5\\text{ m/s}$, có độ cao $h(t) = 2 + 24{,}5t - 4{,}9t^2$ ($t \\ge 0$, giây). Hỏi tại thời điểm nào vật đạt độ cao lớn nhất?',
        solutionLines: [
          '1. Xét hàm độ cao $h(t) = 2 + 24{,}5t - 4{,}9t^2$ với $t \\ge 0$.',
          "2. Đạo hàm vận tốc: $h'(t) = 24{,}5 - 9{,}8t$; giải $h'(t) = 0 \\Leftrightarrow t = 2{,}5$ (giây).",
          "3. Vì $h'(t) > 0$ trên $[0; 2{,}5)$ và $h'(t) < 0$ trên $(2{,}5; +\\infty)$, hàm số đạt cực đại duy nhất tại $t = 2{,}5$.",
          '4. Kết luận: Vật đạt độ cao lớn nhất là $h(2{,}5) = 32{,}625\\text{ m}$ tại thời điểm $t = 2{,}5$ giây.',
        ],
        svgVisualId: 'g12-b1-vd2-projectile',
        needsIllustration: true,
        illustrationHint: 'Bạn có thể dán thêm ảnh minh họa phóng vật/tên lửa (Ctrl + V) vào khung này.',
      },
      {
        id: 'g12-b1-d6-ex2',
        label: 'Ví dụ 2 · Bài 1.5 (Tr.13)',
        title: 'Dân số: Phân tích xu hướng tăng và ngưỡng giới hạn thị trấn',
        prompt: 'Số dân thị trấn sau $t$ năm kể từ năm 2000 là $N(t) = \\frac{25t + 10}{t + 5}$ ($t \\ge 0$, nghìn người). a) Tính số dân năm 2000 và 2015. b) Tính $N\'(t)$ và $\\lim_{t \\to +\\infty} N(t)$ để giải thích vì sao dân số luôn tăng nhưng không vượt quá một ngưỡng.',
        solutionLines: [
          '1. Năm 2000 ($t = 0$): $N(0) = \\frac{10}{5} = 2$ nghìn người ($2\\,000$ người).',
          '2. Năm 2015 ($t = 15$): $N(15) = \\frac{25 \\cdot 15 + 10}{15 + 5} = 19{,}25$ nghìn người ($19\\,250$ người).',
          "3. Đạo hàm $N'(t) = \\frac{25(t + 5) - (25t + 10)}{(t + 5)^2} = \\frac{115}{(t + 5)^2} > 0$ với mọi $t \\ge 0$ nên dân số luôn tăng.",
          '4. Ta có $\\lim_{t \\to +\\infty} N(t) = 25$ và $N(t) = 25 - \\frac{115}{t + 5} < 25$ với mọi $t \\ge 0$. Do đó dân số luôn tăng nhưng không bao giờ vượt quá ngưỡng $25\\,000$ người.',
        ],
        svgVisualId: 'g12-b1-b15-population',
        needsIllustration: true,
        illustrationHint: 'Dán ảnh minh họa đô thị/thị trấn (Ctrl + V) nếu muốn.',
      },
      {
        id: 'g12-b1-d6-ex3',
        label: 'Ví dụ 3 · Bài 1.9 (Tr.14)',
        title: 'Kinh tế Logistic: Tìm thời điểm tốc độ bán hàng đạt cực đại',
        prompt: 'Doanh số sản phẩm mới mô hình hóa bởi hàm logistic $f(t) = \\frac{5000}{1 + 5e^{-t}}$ ($t \\ge 0$, năm). Đạo hàm $f\'(t)$ biểu thị tốc độ bán hàng. Sau bao nhiêu năm thì tốc độ bán hàng lớn nhất?',
        solutionLines: [
          "1. Tốc độ bán hàng: $v(t) = f'(t) = \\frac{5000 \\cdot 5e^{-t}}{(1 + 5e^{-t})^2} = \\frac{25000 e^{-t}}{(1 + 5e^{-t})^2}$ với $t \\ge 0$.",
          "2. Tính đạo hàm của $v(t)$: $v'(t) = \\frac{25000 e^{-t}(5e^{-t} - 1)}{(1 + 5e^{-t})^3}$.",
          "3. Giải $v'(t) = 0 \\Leftrightarrow 5e^{-t} - 1 = 0 \\Leftrightarrow e^t = 5 \\Leftrightarrow t = \\ln 5 \\approx 1{,}61$ (năm).",
          "4. Bảng xét dấu: $v'(t) > 0$ trên $[0; \\ln 5)$ và $v'(t) < 0$ trên $(\\ln 5; +\\infty)$. Vậy tốc độ bán hàng lớn nhất sau $t = \\ln 5 \\approx 1{,}61$ năm (đạt $1\\,250$ sản phẩm/năm).",
        ],
        svgVisualId: 'g12-b1-b19-logistic',
        needsIllustration: true,
        illustrationHint: 'Dán ảnh biểu đồ sản phẩm / thương mại (Ctrl + V) nếu muốn.',
      },
    ],
    videoUrl: '',
    practice: d6Practices[0],
    practices: d6Practices,
  };

  return [unit1, unit2, unit3, unit4, unit5, unit6];
}

export function buildGrade12Lesson1Challenge(): ChallengeSpec {
  return {
    id: 'ls-test-c12-b1',
    title: 'Thử thách cuối Bài 1: Tính đơn điệu và cực trị của hàm số (5 câu tổng hợp)',
    durationMinutes: 15,
    questions: [
      {
        id: 'ch-b1-q1',
        label: 'Câu 1 · Bài 1.2a (Tr.13)',
        prompt: 'Hàm số $y = \\frac{1}{3}x^3 - 2x^2 + 3x + 1$ nghịch biến trên khoảng nào sau đây?',
        options: ['$(1; 3)$', '$(-\\infty; 1)$', '$(3; +\\infty)$', '$(-3; -1)$'],
        correctIndex: 0,
        explanation: "Ta có $y' = x^2 - 4x + 3 = (x - 1)(x - 3) < 0 \\Leftrightarrow 1 < x < 3$.",
      },
      {
        id: 'ch-b1-q2',
        label: 'Câu 2 · Bài 1.4b (Tr.13)',
        prompt: 'Hàm số $y = \\frac{x}{x^2 + 1}$ đồng biến trên khoảng nào?',
        options: ['$(-1; 1)$', '$(-\\infty; -1)$', '$(1; +\\infty)$', '$\\mathbb{R}$'],
        correctIndex: 0,
        explanation: "Ta có $y' = \\frac{1 - x^2}{(x^2 + 1)^2} > 0 \\Leftrightarrow -1 < x < 1$.",
      },
      {
        id: 'ch-b1-q3',
        label: 'Câu 3 · Bài 1.7a (Tr.14)',
        prompt: 'Giá trị cực tiểu của hàm số $y = 2x^3 - 9x^2 + 12x - 5$ bằng:',
        options: ['$-1$', '$0$', '$2$', '$1$'],
        correctIndex: 0,
        explanation: "Ta có $y' = 6x^2 - 18x + 12 = 6(x - 1)(x - 2)$. Hàm số đạt cực tiểu tại $x = 2$ với $y_{\\text{CT}} = y(2) = -1$.",
      },
      {
        id: 'ch-b1-q4',
        label: 'Câu 4 · Bài 1.7b (Tr.14)',
        prompt: 'Hàm số $y = x^4 - 4x^2 + 2$ có bao nhiêu điểm cực tiểu?',
        options: ['$2$ điểm cực tiểu ($x = \\pm\\sqrt{2}$)', '$1$ điểm cực tiểu ($x = 0$)', '$3$ điểm cực tiểu', '$0$ điểm cực tiểu'],
        correctIndex: 0,
        explanation: "Ta có $y' = 4x^3 - 8x = 4x(x^2 - 2) = 0 \\Leftrightarrow x = 0$ (CĐ) hoặc $x = \\pm\\sqrt{2}$ (CT).",
      },
      {
        id: 'ch-b1-q5',
        label: 'Câu 5 · Bài 1.6 (Tr.14)',
        prompt: "Biết đồ thị $y = f'(x)$ cắt trục $Ox$ theo thứ tự từ trái sang phải tại $2; 4; 6$ và $f'(x) > 0$ trên $(2; 4) \\cup (6; +\\infty)$. Số điểm cực đại của $f(x)$ trên $(0; +\\infty)$ là:",
        options: ['$1$ (tại $x = 4$)', '$2$ (tại $x = 2$ và $x = 6$)', '$3$', '$0$'],
        correctIndex: 0,
        explanation: "Đạo hàm $f'(x)$ chỉ đổi dấu từ $+$ sang $-$ đúng một lần tại $x = 4$, nên $f(x)$ có đúng $1$ điểm cực đại trên $(0; +\\infty)$.",
      },
    ],
  };
}
