import type {
  ChallengeSpec,
  LearningPathUnit,
  PracticeItem,
} from './learning-path-engine';
import type {
  EssayExerciseItem,
  ShortAnswerQuestion,
  TrueFalseQuestion,
  WeeklyChallengePack,
} from './grade12-week1-challenge';

export function buildGrade12Lesson5Units(): LearningPathUnit[] {
  const d1Practices: PracticeItem[] = [
    {
      id: 'g12-b5-d1-p1',
      label: 'Ví dụ 1c (SGK Tr.34)',
      prompt: 'Một vật phóng thẳng đứng lên trên có độ cao $h(t) = 2 + 24{,}5t - 4{,}9t^2$ (m, $t \\ge 0$ giây). Vận tốc của vật sau $2$ giây là:',
      promptSvgVisualId: 'g12-b5-vd1-projectile',
      options: ['$4{,}9\\text{ m/s}$', '$19{,}6\\text{ m/s}$', '$-4{,}9\\text{ m/s}$', '$31{,}4\\text{ m/s}$'],
      correctIndex: 0,
      explanation: "Vận tốc tức thời là $v(t) = h'(t) = 24{,}5 - 9{,}8t$. Tại $t = 2$, ta có $v(2) = 24{,}5 - 9{,}8 \\cdot 2 = 4{,}9\\text{ m/s}$.",
    },
    {
      id: 'g12-b5-d1-p2',
      label: 'Luyện tập 1 (SGK Tr.36)',
      prompt: 'Huyết áp tâm thu của một người được cho bởi $P(t) = \\frac{25t^2 + 125}{t^2 + 1}$ (mmHg, $0 \\le t \\le 10$ giây). Tốc độ thay đổi của huyết áp sau $5$ giây kể từ khi máu rời tim là:',
      options: [
        '$-\\frac{250}{169} \\approx -1{,}48\\text{ mmHg/giây}$',
        '$\\frac{250}{169} \\approx 1{,}48\\text{ mmHg/giây}$',
        '$-\\frac{1000}{26} \\approx -38{,}46\\text{ mmHg/giây}$',
        '$28{,}85\\text{ mmHg/giây}$',
      ],
      correctIndex: 0,
      explanation: "Viết $P(t) = 25 + \\frac{100}{t^2 + 1} \\Rightarrow P'(t) = \\frac{-200t}{(t^2 + 1)^2}$. Thay $t = 5$: $P'(5) = \\frac{-1000}{676} = -\\frac{250}{169} \\approx -1{,}48\\text{ mmHg/giây}$.",
    },
  ];

  const d2Practices: PracticeItem[] = [
    {
      id: 'g12-b5-d2-p1',
      label: 'Ví dụ 3 (SGK Tr.35)',
      prompt: 'Hàm chi phí sản xuất $x$ đơn vị hàng hóa là $C(x) = 30\\,000 + 300x - 2{,}5x^2 + 0{,}125x^3$ (nghìn đồng). Chi phí biên tại $x = 200$ bằng bao nhiêu và mang ý nghĩa gì?',
      options: [
        '$14\\,300$ nghìn đồng — xấp xỉ chi phí sản xuất thêm đơn vị hàng hóa thứ $201$',
        '$14\\,300$ nghìn đồng — tổng chi phí sản xuất $200$ đơn vị hàng hóa',
        '$14\\,372{,}625$ nghìn đồng — chi phí trung bình của mỗi sản phẩm',
        '$990\\,000$ nghìn đồng — chi phí sản xuất đơn vị thứ $200$',
      ],
      correctIndex: 0,
      explanation: "Hàm chi phí biên là $C'(x) = 300 - 5x + 0{,}375x^2 \\Rightarrow C'(200) = 14\\,300$ nghìn đồng, xấp xỉ chi phí sản xuất thêm sản phẩm thứ $201$.",
    },
    {
      id: 'g12-b5-d2-p2',
      label: 'Ví dụ 7 (SGK Tr.39–40)',
      prompt: 'Quan sát đồ thị lợi nhuận máy xay sinh tố $P(x) = -0{,}3x^3 + 36x^2 + 1800x - 48000$ (Hình 1.36). Sản lượng tối thiểu để hòa vốn và sản lượng cho lợi nhuận lớn nhất lần lượt là:',
      promptSvgVisualId: 'g12-b5-h136-blender',
      options: [
        'Hòa vốn: $20$ chiếc; lợi nhuận tối đa $192$ triệu đồng tại $x = 100$ chiếc',
        'Hòa vốn: $48$ chiếc; lợi nhuận tối đa $192$ triệu đồng tại $x = 100$ chiếc',
        'Hòa vốn: $20$ chiếc; lợi nhuận tối đa tại $x = 200$ chiếc',
        'Hòa vốn: $100$ chiếc; lợi nhuận tối đa $192$ triệu đồng tại $x = 150$ chiếc',
      ],
      correctIndex: 0,
      explanation: 'Từ Hình 1.36: $P(20) = 0$ (cần ít nhất $20$ chiếc để hòa vốn) và cực đại tại $x = 100$ cho $P(100) = 192\\,000$ nghìn đồng ($192$ triệu đồng).',
    },
  ];

  const d3Practices: PracticeItem[] = [
    {
      id: 'g12-b5-d3-p1',
      label: 'Chú ý Ví dụ 5 (SGK Tr.37)',
      prompt: 'Để sản xuất một chiếc hộp hình trụ kín hai đáy có thể tích $V$ không đổi sao cho diện tích bề mặt (chi phí vật liệu) nhỏ nhất, tỉ số giữa chiều cao $h$ và bán kính đáy $r$ phải bằng:',
      options: ['$\\frac{h}{r} = 2$ (chiều cao bằng đường kính đáy)', '$\\frac{h}{r} = 1$ (chiều cao bằng bán kính đáy)', '$\\frac{h}{r} = \\pi$', '$\\frac{h}{r} = \\frac{1}{2}$'],
      correctIndex: 0,
      explanation: "Diện tích $S(r) = 2\\pi r^2 + \\frac{2V}{r}$ đạt cực tiểu khi $S'(r) = 4\\pi r - \\frac{2V}{r^2} = 0 \\Leftrightarrow V = 2\\pi r^3$. Vì $V = \\pi r^2 h$ nên $h = 2r$.",
    },
    {
      id: 'g12-b5-d3-p2',
      label: 'Luyện tập 2 (SGK Tr.38 — Hình 1.35)',
      prompt: 'Anh An chèo thuyền từ $A$ trên bờ sông thẳng rộng $3\\text{ km}$ (vận tốc $6\\text{ km/h}$) đến điểm $D$ giữa $C$ và $B$ ($CB = 8\\text{ km}$, đặt $CD = x$) rồi chạy bộ đến $B$ (vận tốc $8\\text{ km/h}$). Vị trí $D$ để đến $B$ sớm nhất cách $C$ một khoảng bằng:',
      promptSvgVisualId: 'g12-b5-h135-river-only',
      options: ['$x = \\frac{9\\sqrt{7}}{7} \\approx 3{,}40\\text{ km}$', '$x = 4\\text{ km}$', '$x = 0\\text{ km}$ (chèo thẳng sang $C$)', '$x = 8\\text{ km}$ (chèo thẳng tới $B$)'],
      correctIndex: 0,
      explanation: "Thời gian $T(x) = \\frac{\\sqrt{x^2 + 9}}{6} + \\frac{8 - x}{8}$ có $T'(x) = 0 \\Leftrightarrow 4x = 3\\sqrt{x^2 + 9} \\Leftrightarrow 7x^2 = 81 \\Leftrightarrow x = \\frac{9\\sqrt{7}}{7} \\approx 3{,}40\\text{ km}$.",
    },
  ];

  const d4Practices: PracticeItem[] = [
    {
      id: 'g12-b5-d4-p1',
      label: 'Ví dụ 6 (SGK Tr.33 & 38)',
      prompt: 'Sân vận động sức chứa $55\\,000$ khán giả: giá $100$ nghìn/vé có $27\\,000$ khán giả; cứ giảm $10$ nghìn/vé tăng thêm $3\\,000$ khán giả. Giá vé tối ưu để doanh thu bán vé lớn nhất là:',
      options: ['$95$ nghìn đồng/vé', '$90$ nghìn đồng/vé', '$85$ nghìn đồng/vé', '$100$ nghìn đồng/vé'],
      correctIndex: 0,
      explanation: "Số khán giả theo giá vé $p$ là $x = -300p + 57\\,000$. Doanh thu $R(p) = -300p^2 + 57\\,000p$ đạt cực đại tại $p = 95$ nghìn đồng ($R_{\\max} = 2\\,707{,}5$ triệu đồng).",
    },
    {
      id: 'g12-b5-d4-p2',
      label: 'Vận dụng Ti vi (SGK Tr.40)',
      prompt: 'Bán $1\\,000$ ti vi/tuần với giá $14$ triệu/chiếc; cứ giảm $500$ nghìn đồng bán thêm $100$ ti vi/tuần. Với hàm chi phí $C(x) = 12\\,000 - 3x$ (triệu đồng), nhà sản xuất nên đặt giá bán bao nhiêu để lợi nhuận hằng tuần lớn nhất?',
      options: ['$8$ triệu đồng/chiếc', '$9{,}5$ triệu đồng/chiếc', '$11$ triệu đồng/chiếc', '$10{,}5$ triệu đồng/chiếc'],
      correctIndex: 0,
      explanation: "Hàm cầu $p(x) = 19 - 0{,}005x$. Lợi nhuận $P(x) = x(19 - 0{,}005x) - (12\\,000 - 3x) = -0{,}005x^2 + 22x - 12\\,000$ đạt cực đại tại $x = 2\\,200 \\Rightarrow p = 19 - 0{,}005(2200) = 8$ triệu đồng.",
    },
  ];

  const unit1: LearningPathUnit = {
    id: 'c12-b5-d1',
    problemTypeTitle: 'Dạng 1: Tốc độ thay đổi tức thời trong Vật lý, Sinh học và Y học',
    theoryContent: 'Ý nghĩa thực tiễn của đạo hàm như tốc độ thay đổi tức thời của một đại lượng.',
    methodSections: [
      {
        heading: '1. Tốc độ thay đổi trung bình và tốc độ thay đổi tức thời (SGK Tr.33)',
        lines: [
          'Với đại lượng $y = f(x)$, khi $x$ thay đổi từ $x_1$ đến $x_2$ ($\\Delta x = x_2 - x_1$, $\\Delta y = f(x_2) - f(x_1)$):',
          '- Tốc độ thay đổi trung bình trên $[x_1; x_2]$ là $\\frac{\\Delta y}{\\Delta x} = \\frac{f(x_2) - f(x_1)}{x_2 - x_1}$.',
          "- Tốc độ thay đổi tức thời tại $x_1$ chính là đạo hàm $f'(x_1) = \\lim_{\\Delta x \\to 0} \\frac{\\Delta y}{\\Delta x}$.",
        ],
        calloutTitle: 'Bốn ứng dụng kinh điển của đạo hàm trong khoa học tự nhiên',
        calloutLines: [
          "- Vật lý: Vận tốc tức thời $v(t) = s'(t)$; gia tốc tức thời $a(t) = v'(t) = s''(t)$.",
          "- Hóa học: Với nồng độ $C(t)$ của chất phản ứng, $C'(t)$ là tốc độ phản ứng tức thời.",
          "- Sinh học: Với số cá thể $P(t)$ của quần thể, $P'(t)$ là tốc độ tăng trưởng tức thời.",
          '- Chú ý dấu: $f\'(t) > 0$ nghĩa là đại lượng đang tăng; $f\'(t) < 0$ nghĩa là đại lượng đang giảm (hay chuyển động ngược chiều dương).',
        ],
      },
    ],
    workedExample: 'Xem 3 ví dụ liên môn chuẩn SGK Trang 34–36 (Ví dụ 1 vật phóng, Ví dụ 2 nấm men, Luyện tập 1 huyết áp).',
    examples: [
      {
        id: 'g12-b5-d1-ex1',
        label: 'Ví dụ 1 · VD1 SGK (Tr.34)',
        title: 'Vật lý: Vận tốc, độ cao cực đại và thời điểm chạm đất của vật phóng thẳng đứng',
        prompt: 'Độ cao (mét) của vật phóng thẳng đứng từ độ cao $2\\text{ m}$ với vận tốc đầu $24{,}5\\text{ m/s}$ là $h(t) = 2 + 24{,}5t - 4{,}9t^2$. a) Tìm vận tốc sau $2\\text{ s}$. b) Khi nào đạt độ cao lớn nhất? c) Khi nào chạm đất và vận tốc lúc chạm đất?',
        solutionLines: [
          "1. Câu a) Vận tốc tức thời là $v(t) = h'(t) = 24{,}5 - 9{,}8t$ (m/s). Sau $2$ giây: $v(2) = 24{,}5 - 9{,}8 \\cdot 2 = 4{,}9\\text{ m/s}$.",
          '2. Câu b) Hàm bậc hai $h(t)$ có $a = -4{,}9 < 0$ đạt cực đại tại $t = -\\frac{b}{2a} = 2{,}5\\text{ s}$ với độ cao cực đại $h(2{,}5) = 32{,}625\\text{ m}$.',
          '3. Câu c) Vật chạm đất khi $h(t) = 0 \\Leftrightarrow -4{,}9t^2 + 24{,}5t + 2 = 0 \\Rightarrow t \\approx 5{,}08\\text{ s}$ (vì $t > 0$).',
          '4. Vận tốc lúc chạm đất: $v(5{,}08) = 24{,}5 - 9{,}8 \\cdot 5{,}08 = -25{,}284\\text{ m/s}$ (dấu âm chứng tỏ vật chuyển động hướng xuống, ngược chiều dương đã chọn).',
        ],
        svgVisualId: 'g12-b5-vd1-projectile',
      },
      {
        id: 'g12-b5-d1-ex2',
        label: 'Ví dụ 2 · VD2 SGK (Tr.34–35)',
        title: 'Sinh học: Xác định tham số và xu hướng dài hạn của quần thể nấm men',
        prompt: 'Số lượng quần thể nấm men mô hình hóa bởi $P(t) = \\frac{a}{b + e^{-0{,}75t}}$ ($t$ giờ). Tại $t = 0$, quần thể có $20$ tế bào và tăng với tốc độ $12$ tế bào/giờ. Tìm $a, b$ và nêu điều gì xảy ra về lâu dài.',
        solutionLines: [
          "1. Tính đạo hàm tốc độ tăng trưởng: $P'(t) = \\frac{0{,}75a e^{-0{,}75t}}{(b + e^{-0{,}75t})^2}$ ($t \\ge 0$).",
          '2. Từ $P(0) = 20$ và $P\'(0) = 12$ lập hệ: $\\frac{a}{b + 1} = 20$ và $\\frac{0{,}75a}{(b + 1)^2} = 12$.',
          '3. Thay $a = 20(b + 1)$ vào phương trình dưới: $\\frac{15}{b + 1} = 12 \\Rightarrow b = \\frac{1}{4}$ và $a = 25$.',
          "4. Với $a = 25, b = \\frac{1}{4}$, luôn có $P'(t) > 0$ và $\\lim_{t \\to +\\infty} P(t) = \\frac{25}{1/4} = 100$. Vậy quần thể luôn tăng nhưng không vượt quá ngưỡng $100$ tế bào.",
        ],
        svgVisualId: 'g12-b5-vd2-yeast',
      },
      {
        id: 'g12-b5-d1-ex3',
        label: 'Ví dụ 3 · Luyện tập 1 (Tr.36)',
        title: 'Y học: Tính tốc độ thay đổi huyết áp tâm thu $P(t) = \\frac{25t^2 + 125}{t^2 + 1}$',
        prompt: 'Huyết áp tâm thu $P$ (mmHg) được cho bởi $P(t) = \\frac{25t^2 + 125}{t^2 + 1}$ ($0 \\le t \\le 10$ giây). Tính tốc độ thay đổi của huyết áp sau $5$ giây kể từ khi máu rời tim.',
        solutionLines: [
          '1. Tách gọn biểu thức: $P(t) = \\frac{25(t^2 + 1) + 100}{t^2 + 1} = 25 + \\frac{100}{t^2 + 1}$.',
          "2. Tốc độ thay đổi tức thời là $P'(t) = \\frac{-200t}{(t^2 + 1)^2}$ (mmHg/giây).",
          "3. Thay $t = 5$: $P'(5) = \\frac{-200 \\cdot 5}{(25 + 1)^2} = -\\frac{1000}{676} = -\\frac{250}{169} \\approx -1{,}48\\text{ mmHg/giây}$.",
          '4. Kết luận: Tại thời điểm $t = 5$ giây, huyết áp tâm thu đang giảm với tốc độ khoảng $1{,}48\\text{ mmHg/giây}$.',
        ],
        svgVisualId: 'g12-b5-lt1-bp',
      },
    ],
    videoUrl: '',
    practice: d1Practices[0],
    practices: d1Practices,
  };

  const unit2: LearningPathUnit = {
    id: 'c12-b5-d2',
    problemTypeTitle: 'Dạng 2: Chi phí biên, Doanh thu & Lợi nhuận biên trong Kinh tế và Môi trường',
    theoryContent: 'Khái niệm chi phí biên C\'(x), doanh thu biên R\'(x), lợi nhuận biên P\'(x) và khảo sát đồ thị kinh tế.',
    methodSections: [
      {
        heading: '1. Bốn hàm số nền tảng trong Kinh tế học vi mô (SGK Tr.34 & 38)',
        lines: [
          '- Hàm chi phí $C(x)$: tổng chi phí sản xuất $x$ đơn vị hàng hóa. Đạo hàm $C\'(x)$ gọi là chi phí biên — xấp xỉ chi phí sản xuất thêm đơn vị thứ $x + 1$ (tức $C\'(x) \\approx C(x + 1) - C(x)$).',
          '- Hàm cầu (hàm giá) $p(x)$: giá bán mỗi đơn vị khi bán $x$ đơn vị (thường là hàm giảm theo $x$).',
          '- Hàm doanh thu $R(x) = x \\cdot p(x)$ và doanh thu biên $R\'(x)$.',
          '- Hàm lợi nhuận $P(x) = R(x) - C(x)$ và lợi nhuận biên $P\'(x)$.',
        ],
      },
    ],
    workedExample: 'Xem 3 ví dụ chuẩn SGK Trang 35–40 (Ví dụ 3 chi phí biên, Ví dụ 4 khí thải, Ví dụ 7 máy xay sinh tố).',
    examples: [
      {
        id: 'g12-b5-d2-ex1',
        label: 'Ví dụ 1 · VD3 SGK (Tr.35)',
        title: 'Chi phí biên $C\'(200)$ và so sánh với chi phí sản xuất đơn vị thứ $201$',
        prompt: 'Chi phí sản xuất $x$ đơn vị hàng hóa là $C(x) = 30\\,000 + 300x - 2{,}5x^2 + 0{,}125x^3$ (nghìn đồng). a) Tìm hàm chi phí biên. b) Tính $C\'(200)$ và nêu ý nghĩa. c) So sánh $C\'(200)$ với $C(201) - C(200)$.',
        solutionLines: [
          "1. Câu a) Hàm chi phí biên là $C'(x) = 300 - 5x + 0{,}375x^2$.",
          "2. Câu b) $C'(200) = 300 - 5 \\cdot 200 + 0{,}375 \\cdot 200^2 = 14\\,300$ (nghìn đồng). Ý nghĩa: chi phí để sản xuất thêm đơn vị hàng hóa thứ $201$ xấp xỉ $14\\,300$ nghìn đồng ($14{,}3$ triệu đồng).",
          '3. Câu c) Chi phí thực tế sản xuất đơn vị thứ $201$: $C(201) - C(200) = 1\\,004\\,372{,}625 - 990\\,000 = 14\\,372{,}625$ (nghìn đồng), rất xấp xỉ giá trị $C\'(200) = 14\\,300$.',
        ],
      },
      {
        id: 'g12-b5-d2-ex2',
        label: 'Ví dụ 2 · VD4 SGK (Tr.35–36)',
        title: 'Môi trường: Khảo sát chi phí xử lý $x\\%$ khí thải $C(x) = \\frac{300x}{100 - x}$ (Hình 1.34)',
        prompt: 'Chi phí loại bỏ $x\\%$ chất gây ô nhiễm không khí từ khí thải nhà máy là $C(x) = \\frac{300x}{100 - x}$ (triệu đồng, $0 \\le x < 100$). Khảo sát sự biến thiên, vẽ đồ thị và giải thích vì sao không thể loại bỏ $100\\%$ chất ô nhiễm.',
        solutionLines: [
          "1. Với $x \\in [0; 100)$, ta có $C'(x) = \\frac{30\\,000}{(100 - x)^2} > 0 \\Rightarrow$ hàm số luôn đồng biến trên $[0; 100)$.",
          '2. Tiệm cận đứng: $\\lim_{x \\to 100^-} C(x) = +\\infty \\Rightarrow$ TCĐ là $x = 100$.',
          '3. Câu a) Khi $x$ tăng, chi phí cần bỏ ra $C(x)$ luôn tăng.',
          '4. Câu b) Vì $\\lim_{x \\to 100^-} C(x) = +\\infty$ (và $C(x)$ không xác định tại $x = 100$), nhà máy không thể loại bỏ $100\\%$ chất gây ô nhiễm dù bỏ ra bao nhiêu chi phí đi nữa.',
        ],
        svgVisualId: 'g12-b5-h134-pollution',
      },
      {
        id: 'g12-b5-d2-ex3',
        label: 'Ví dụ 3 · VD7 SGK (Tr.39–40)',
        title: 'Phân tích điểm hòa vốn và đỉnh lợi nhuận máy xay sinh tố (Hình 1.36)',
        prompt: 'Lợi nhuận hằng tháng khi bán $x$ chiếc máy xay sinh tố là $P(x) = -0{,}3x^3 + 36x^2 + 1800x - 48000$ (nghìn đồng, $x \\ge 0$). a) Cần sản xuất ít nhất bao nhiêu chiếc để hòa vốn? b) Tìm lợi nhuận lớn nhất và trả lời có nên sản xuất $200$ chiếc/tháng không?',
        solutionLines: [
          "1. Đạo hàm: $P'(x) = -0{,}9x^2 + 72x + 1800 = 0 \\Leftrightarrow x = 100$ (vì $x \\ge 0$). Hàm đồng biến trên $[0; 100)$, nghịch biến trên $(100; +\\infty)$.",
          '2. Cực đại tại $x = 100$ với $P(100) = 192\\,000$ nghìn đồng ($192$ triệu đồng).',
          '3. Câu a) Đồ thị xuất phát tại $(0; -48\\,000)$ (đang lỗ) và cắt trục $Ox$ lần đầu tại $x = 20$ ($P(20) = 0$). Vậy cần sản xuất ít nhất $20$ chiếc/tháng để hòa vốn.',
          '4. Câu b) Lợi nhuận lớn nhất là $192$ triệu đồng/tháng khi sản xuất đúng $100$ chiếc. Không nên sản xuất $200$ chiếc vì khi $x > 100$ lợi nhuận giảm mạnh (tại $x = 200$ bị lỗ $648$ triệu đồng).',
        ],
        svgVisualId: 'g12-b5-h136-blender',
      },
    ],
    videoUrl: '',
    practice: d2Practices[0],
    practices: d2Practices,
  };

  const unit3: LearningPathUnit = {
    id: 'c12-b5-d3',
    problemTypeTitle: 'Dạng 3: Bài toán Tối ưu hóa Hình học & Chuyển động (Quy trình 3 bước)',
    theoryContent: 'Quy trình 3 bước giải bài toán tối ưu hóa đại lượng hình học, thời gian và khoảng cách.',
    methodSections: [
      {
        heading: '1. Quy trình 3 bước giải bài toán tối ưu hóa (SGK Tr.36–37)',
        lines: [
          '1. Bước 1: Xác định đại lượng $Q$ cần làm cho lớn nhất hoặc nhỏ nhất và biểu diễn $Q$ qua các đại lượng khác trong bài toán.',
          '2. Bước 2: Chọn một ẩn thích hợp $x$, biểu diễn tất cả các đại lượng còn lại theo $x$ để đưa về hàm một biến $Q = Q(x)$ và tìm tập xác định (miền điều kiện thực tế) của $Q(x)$.',
          '3. Bước 3: Tìm giá trị lớn nhất hoặc giá trị nhỏ nhất của $Q(x)$ bằng đạo hàm (lập BBT hoặc quy tắc 3 bước trên đoạn) rồi kết luận rõ ràng kèm đơn vị.',
        ],
      },
    ],
    workedExample: 'Xem 2 bài toán tối ưu kinh điển SGK Trang 37–38 (Ví dụ 5 hộp hình trụ 1 lít & Luyện tập 2 chèo thuyền qua sông).',
    examples: [
      {
        id: 'g12-b5-d3-ex1',
        label: 'Ví dụ 1 · VD5 SGK (Tr.37)',
        title: 'Hình học không gian: Hộp hình trụ thể tích $1$ lít tốn ít vật liệu nhất',
        prompt: 'Một nhà sản xuất cần làm những hộp đựng hình trụ có thể tích $1\\text{ lít}$ ($1\\,000\\text{ cm}^3$). Tìm bán kính đáy $r$ và chiều cao $h$ (cm, làm tròn đến 2 chữ số thập phân) để diện tích toàn phần (chi phí vật liệu) nhỏ nhất.',
        solutionLines: [
          '1. Đổi $1\\text{ lít} = 1\\,000\\text{ cm}^3$. Từ $V = \\pi r^2 h = 1\\,000 \\Rightarrow h = \\frac{1\\,000}{\\pi r^2}$ ($r > 0$).',
          '2. Hàm diện tích toàn phần: $S(r) = 2\\pi r^2 + 2\\pi rh = 2\\pi r^2 + \\frac{2\\,000}{r}$ ($r > 0$).',
          "3. Đạo hàm: $S'(r) = 4\\pi r - \\frac{2\\,000}{r^2} = 0 \\Leftrightarrow \\pi r^3 = 500 \\Leftrightarrow r = \\sqrt[3]{\\frac{500}{\\pi}} \\approx 5{,}42\\text{ cm}$.",
          '4. Từ bảng biến thiên, $S(r)$ nhỏ nhất khi $r \\approx 5{,}42\\text{ cm}$ và $h = \\frac{1\\,000}{\\pi r^2} = 2r \\approx 10{,}84\\text{ cm}$ (chiều cao bằng đường kính đáy).',
        ],
        svgVisualId: 'g12-b5-vd5-cylinder',
        needsIllustration: true,
        illustrationHint: 'Hình trụ 3D và BBT đã dựng sẵn bằng SVG; bạn có thể Ctrl + V ảnh hộp/lon thực tế nếu muốn.',
      },
      {
        id: 'g12-b5-d3-ex2',
        label: 'Ví dụ 2 · Luyện tập 2 (Tr.38)',
        title: 'Chuyển động tối ưu thời gian: Anh An chèo thuyền qua sông và chạy bộ (Hình 1.35)',
        prompt: 'Anh An chèo thuyền từ $A$ trên bờ sông thẳng rộng $3\\text{ km}$ (vận tốc $6\\text{ km/h}$) tới điểm $D$ nằm giữa $C$ và $B$ ($CB = 8\\text{ km}$) rồi chạy bộ tới $B$ (vận tốc $8\\text{ km/h}$). Tìm vị trí $D$ để đến $B$ sớm nhất.',
        solutionLines: [
          '1. Đặt $CD = x$ (km), điều kiện $0 \\le x \\le 8$. Khi đó quãng đường chèo thuyền là $AD = \\sqrt{x^2 + 9}$ và quãng đường chạy bộ là $DB = 8 - x$.',
          '2. Tổng thời gian di chuyển: $T(x) = \\frac{\\sqrt{x^2 + 9}}{6} + \\frac{8 - x}{8}$ (giờ) trên đoạn $[0; 8]$.',
          "3. Đạo hàm: $T'(x) = \\frac{x}{6\\sqrt{x^2 + 9}} - \\frac{1}{8} = 0 \\Leftrightarrow 4x = 3\\sqrt{x^2 + 9} \\Leftrightarrow 7x^2 = 81 \\Leftrightarrow x = \\frac{9\\sqrt{7}}{7} \\approx 3{,}40\\text{ km}$ (thuộc $(0; 8)$).",
          '4. So sánh: $T(0) = 1{,}5\\text{ h}$, $T(8) \\approx 1{,}424\\text{ h}$, $T\\left(\\frac{9\\sqrt{7}}{7}\\right) = 1 + \\frac{\\sqrt{7}}{8} \\approx 1{,}33\\text{ h}$. Vậy anh An nên cập bờ tại điểm $D$ cách $C$ khoảng $3{,}40\\text{ km}$ về phía hạ lưu.',
        ],
        svgVisualId: 'g12-b5-h135-river',
      },
    ],
    videoUrl: '',
    practice: d3Practices[0],
    practices: d3Practices,
  };

  const unit4: LearningPathUnit = {
    id: 'c12-b5-d4',
    problemTypeTitle: 'Dạng 4: Bài toán Tối ưu hóa Doanh thu & Lợi nhuận từ Hàm cầu tuyến tính',
    theoryContent: 'Phương pháp lập hàm cầu bậc nhất từ khảo sát tăng/giảm giá để tối ưu doanh thu và lợi nhuận.',
    methodSections: [
      {
        heading: '1. Kỹ thuật lập hàm cầu bậc nhất p = ax + b (SGK Tr.38 & 40)',
        lines: [
          'Khi bài toán cho biết ở mức giá $p_1$ bán được $x_1$ sản phẩm, và cứ thay đổi giá $\\Delta p$ thì lượng bán đổi $\\Delta x$:',
          '1. Viết phương trình đường thẳng đi qua hai điểm $(x_1; p_1)$ và $(x_2; p_2)$: $p - p_1 = \\frac{p_2 - p_1}{x_2 - x_1}(x - x_1)$ (hoặc đặt số lần tăng/giảm giá làm ẩn phụ).',
          '2. Lập hàm doanh thu $R = p \\cdot x$ và hàm lợi nhuận $P = R - C(x)$ theo đúng một biến ($x$ hoặc $p$), kiểm tra điều kiện ràng buộc (như sức chứa sân vận động, số căn hộ tối đa).',
          '3. Tìm cực đại của hàm bậc hai/bậc ba vừa lập rồi suy ngược ra mức giá tối ưu.',
        ],
      },
    ],
    workedExample: 'Xem 2 bài toán kinh tế kinh điển SGK (Ví dụ 6 giá vé sân vận động & Vận dụng bán ti vi màn hình phẳng).',
    examples: [
      {
        id: 'g12-b5-d4-ex1',
        label: 'Ví dụ 1 · Mở đầu & VD6 (Tr.33 & 38–39)',
        title: 'Đặt giá vé bóng đá tối ưu doanh thu cho sân vận động $55\\,000$ chỗ',
        prompt: 'Sân vận động có sức chứa $55\\,000$ khán giả. Giá vé $100$ nghìn đồng thì có $27\\,000$ khán giả; cứ giảm thêm $10$ nghìn đồng có thêm $3\\,000$ khán giả. Nên đặt giá vé bao nhiêu để doanh thu lớn nhất?',
        solutionLines: [
          '1. Gọi $p$ (nghìn đồng) là giá vé và $x$ là số khán giả. Đường thẳng hàm cầu đi qua $(27\\,000; 100)$ và $(30\\,000; 90)$:',
          '- $p - 100 = -\\frac{1}{300}(x - 27\\,000) \\Rightarrow x = -300p + 57\\,000$ (với $0 < x \\le 55\\,000 \\Leftrightarrow \\frac{20}{3} \\le p < 190$).',
          '2. Hàm doanh thu: $R(p) = p \\cdot x = -300p^2 + 57\\,000p$ (nghìn đồng).',
          "3. Đạo hàm: $R'(p) = -600p + 57\\,000 = 0 \\Leftrightarrow p = 95$ (nghìn đồng, lúc đó $x = 28\\,500 \\le 55\\,000$ thỏa mãn sức chứa).",
          '4. Kết luận: Đặt giá vé $95$ nghìn đồng/vé thì doanh thu lớn nhất đạt $2\\,707{,}5$ triệu đồng.',
        ],
        svgVisualId: 'g12-b5-vd6-stadium',
        needsIllustration: true,
        illustrationHint: 'Đồ thị doanh thu & BBT đã dựng sẵn bằng SVG; bạn có thể Ctrl + V ảnh sân vận động bóng đá (Tr.33) ngay kế bên.',
      },
      {
        id: 'g12-b5-d4-ex2',
        label: 'Ví dụ 2 · Vận dụng Ti vi (Tr.40)',
        title: 'Tối ưu doanh thu và lợi nhuận khi giảm giá bán ti vi màn hình phẳng',
        prompt: 'Bán $1\\,000$ ti vi/tuần với giá $14$ triệu đồng/chiếc; cứ giảm $500$ nghìn đồng bán thêm $100$ ti vi/tuần. a) Tìm hàm cầu. b) Cần giảm giá bao nhiêu để doanh thu lớn nhất? c) Với chi phí $C(x) = 12\\,000 - 3x$ (triệu đồng), đặt giá bao nhiêu để lợi nhuận lớn nhất?',
        solutionLines: [
          '1. Câu a) Đường thẳng hàm cầu $p(x)$ (triệu đồng) qua $(1\\,000; 14)$ và $(1\\,100; 13{,}5)$ có hệ số góc $\\frac{-0{,}5}{100} = -0{,}005$: $p(x) = 14 - 0{,}005(x - 1\\,000) = 19 - 0{,}005x$ ($0 \\le x \\le 3\\,800$).',
          "2. Câu b) Doanh thu $R(x) = x(19 - 0{,}005x) = 19x - 0{,}005x^2$; $R'(x) = 19 - 0{,}01x = 0 \\Leftrightarrow x = 1\\,900$ chiếc. Giá bán tối ưu là $p(1\\,900) = 9{,}5$ triệu đồng $\\Rightarrow$ cần giảm $14 - 9{,}5 = 4{,}5$ triệu đồng/chiếc.",
          "3. Câu c) Lợi nhuận $P(x) = R(x) - C(x) = (19x - 0{,}005x^2) - (12\\,000 - 3x) = -0{,}005x^2 + 22x - 12\\,000$.",
          "4. Đạo hàm $P'(x) = -0{,}01x + 22 = 0 \\Leftrightarrow x = 2\\,200$ chiếc. Giá bán tương ứng để lợi nhuận lớn nhất là $p(2\\,200) = 19 - 0{,}005 \\cdot 2\\,200 = 8$ triệu đồng/chiếc (lợi nhuận $12\\,200$ triệu đồng/tuần).",
        ],
        needsIllustration: true,
        illustrationHint: 'Bạn có thể Ctrl + V thêm hình minh họa ti vi hoặc biểu đồ lợi nhuận vào khung này nếu muốn.',
      },
    ],
    videoUrl: '',
    practice: d4Practices[0],
    practices: d4Practices,
  };

  return [unit1, unit2, unit3, unit4];
}

export function buildGrade12Lesson5Challenge(): ChallengeSpec {
  return {
    id: 'ls-test-c12-b5',
    title: 'Thử thách cuối Bài 5: Ứng dụng đạo hàm vào thực tiễn (5 câu tổng hợp)',
    durationMinutes: 15,
    questions: [
      {
        id: 'ch-b5-q1',
        label: 'Câu 1 · Bài 1.26c (Tr.40)',
        prompt: 'Một hạt chuyển động trên trục thẳng đứng có tọa độ $y(t) = t^3 - 12t + 3$ (mét, $t \\ge 0$ giây). Tổng quãng đường hạt đi được trong khoảng thời gian $0 \\le t \\le 3$ bằng:',
        options: ['$23\\text{ m}$', '$9\\text{ m}$', '$16\\text{ m}$', '$7\\text{ m}$'],
        correctIndex: 0,
        explanation: "Vì $v(t) = 3t^2 - 12 = 0 \\Leftrightarrow t = 2 \\in (0; 3)$, hạt đổi chiều tại $t = 2$. Quãng đường $S = |y(2) - y(0)| + |y(3) - y(2)| = |-13 - 3| + |-6 - (-13)| = 16 + 7 = 23\\text{ m}$.",
      },
      {
        id: 'ch-b5-q2',
        label: 'Câu 2 · Bài 1.26d (Tr.40)',
        prompt: 'Với chuyển động $y(t) = t^3 - 12t + 3$ ($t \\ge 0$), trong khoảng thời gian nào hạt tăng tốc (tốc độ $|v(t)|$ tăng)?',
        options: ['$(2; +\\infty)$', '$(0; 2)$', '$(0; +\\infty)$', '$(0; 3)$'],
        correctIndex: 0,
        explanation: 'Hạt tăng tốc khi vận tốc $v(t) = 3t^2 - 12$ và gia tốc $a(t) = 6t$ cùng dấu. Do $a(t) > 0$ với mọi $t > 0$, hạt tăng tốc khi $v(t) > 0 \\Leftrightarrow t > 2$.',
      },
      {
        id: 'ch-b5-q3',
        label: 'Câu 3 · Bài 1.27b (Tr.41)',
        prompt: 'Hàm chi phí sản xuất (trăm nghìn đồng) là $C(x) = 23\\,000 + 50x - 0{,}5x^2 + 0{,}00175x^3$. Giá trị chi phí biên $C\'(100)$ bằng:',
        options: ['$2{,}5$ trăm nghìn đồng', '$52{,}5$ trăm nghìn đồng', '$2{,}53$ triệu đồng', '$102{,}5$ trăm nghìn đồng'],
        correctIndex: 0,
        explanation: "Hàm chi phí biên $C'(x) = 50 - x + 0{,}00525x^2 \\Rightarrow C'(100) = 50 - 100 + 52{,}5 = 2{,}5$ trăm nghìn đồng ($250\\,000$ đồng).",
      },
      {
        id: 'ch-b5-q4',
        label: 'Câu 4 · Bài 1.28 (Tr.41)',
        prompt: 'Khu chung cư có $100$ căn hộ: giá thuê $8$ triệu/tháng kín phòng; cứ tăng giá thêm $100$ nghìn đồng thì có thêm $1$ căn bị bỏ trống. Giá thuê mỗi căn để doanh thu lớn nhất là:',
        options: ['$9$ triệu đồng/tháng', '$8{,}5$ triệu đồng/tháng', '$10$ triệu đồng/tháng', '$9{,}5$ triệu đồng/tháng'],
        correctIndex: 0,
        explanation: "Số căn thuê theo giá $p$ (triệu đồng) là $180 - 10p$. Doanh thu $R(p) = -10p^2 + 180p$ đạt cực đại $810$ triệu/tháng tại $p = 9$ triệu đồng.",
      },
      {
        id: 'ch-b5-q5',
        label: 'Câu 5 · Bài 1.29a (Tr.41)',
        prompt: 'Cho hàm cầu $p = \\frac{354}{1 + 0{,}01x}$ ($x \\ge 0$, $p$ tính bằng nghìn đồng). Tập xác định của hàm số ngược $x = x(p)$ là:',
        options: ['$(0; 354]$', '$(0; +\\infty)$', '$[0; 354]$', '$(100; 354]$'],
        correctIndex: 0,
        explanation: 'Từ $x(p) = \\frac{35\\,400}{p} - 100 \\ge 0$ và $p > 0$ suy ra $0 < p \\le 354$, tức tập xác định là $(0; 354]$.',
      },
    ],
  };
}

export function buildGrade12Lesson5PracticePack(): WeeklyChallengePack {
  const mcqQuestions = buildGrade12Lesson5Challenge().questions;

  const trueFalseQuestions: TrueFalseQuestion[] = [
    {
      id: 'b5-tf-1',
      label: 'Câu 1 · Chuyển thể Bài 1.26 (SGK Tr.40)',
      stem: 'Một hạt chuyển động trên một trục thẳng đứng chiều dương hướng lên trên có tọa độ $y(t) = t^3 - 12t + 3$ (mét, $t \\ge 0$ giây). Xét tính đúng sai của bốn mệnh đề sau:',
      svgVisualId: 'g12-b5-126-particle',
      statements: [
        {
          key: 'a',
          text: 'Hàm vận tốc và hàm gia tốc của hạt lần lượt là $v(t) = 3t^2 - 12$ (m/s) và $a(t) = 6t$ (m/s²).',
          isTrue: true,
          explanation: "Ta có $v(t) = y'(t) = 3t^2 - 12$ và $a(t) = v'(t) = 6t$.",
        },
        {
          key: 'b',
          text: 'Hạt chuyển động đi xuống trong khoảng thời gian $0 \\le t < 2$ và đi lên khi $t > 2$.',
          isTrue: true,
          explanation: 'Trên $[0; 2)$ có $v(t) < 0$ (ngược chiều dương, đi xuống); trên $(2; +\\infty)$ có $v(t) > 0$ (đi lên).',
        },
        {
          key: 'c',
          text: 'Tổng quãng đường hạt đi được trong khoảng thời gian $0 \\le t \\le 3$ bằng $9\\text{ m}$.',
          isTrue: false,
          explanation: 'Sai: $9\\text{ m}$ chỉ là độ lớn độ dịch chuyển $|y(3) - y(0)|$. Do hạt đổi chiều tại $t = 2$, quãng đường thực tế là $16 + 7 = 23\\text{ m}$.',
        },
        {
          key: 'd',
          text: 'Hạt giảm tốc trên khoảng $(0; 2)$ và tăng tốc trên khoảng $(2; +\\infty)$.',
          isTrue: true,
          explanation: 'Trên $(0; 2)$, $v(t) < 0$ và $a(t) > 0$ trái dấu nên giảm tốc; trên $(2; +\\infty)$, $v(t) > 0$ và $a(t) > 0$ cùng dấu nên tăng tốc.',
        },
      ],
    },
    {
      id: 'b5-tf-2',
      label: 'Câu 2 · Chuyển thể Bài 1.28 & 1.29 (SGK Tr.41)',
      stem: 'Xét hai mô hình kinh tế: quản lý cho thuê $100$ căn hộ chung cư (Bài 1.28) và hàm cầu sản phẩm $p = \\frac{354}{1 + 0{,}01x}$ ($x \\ge 0$, Bài 1.29). Kiểm tra tính đúng sai:',
      svgVisualId: 'g12-b5-128-apartment',
      needsCtrlVImage: true,
      ctrlVPromptText: 'Gợi ý Ctrl + V: Đồ thị doanh thu chung cư đã vẽ sẵn bằng SVG; bạn có thể Ctrl + V ảnh minh họa tòa nhà chung cư kế bên.',
      statements: [
        {
          key: 'a',
          text: 'Ở Bài 1.28, nếu đặt giá thuê $9$ triệu đồng/tháng thì có $10$ căn hộ bị bỏ trống và doanh thu đạt cực đại $810$ triệu đồng/tháng.',
          isTrue: true,
          explanation: 'Tăng từ $8$ lên $9$ triệu là tăng $10$ lần $100$ nghìn nên có $10$ căn trống, còn $90$ căn thuê: $90 \\cdot 9 = 810$ triệu đồng.',
        },
        {
          key: 'b',
          text: 'Ở Bài 1.28, cho thuê kín cả $100$ căn hộ ở mức $8$ triệu đồng sẽ đem lại doanh thu cao nhất.',
          isTrue: false,
          explanation: 'Sai: ở mức $8$ triệu doanh thu chỉ là $800$ triệu đồng/tháng, thấp hơn mức tối ưu $810$ triệu đồng/tháng tại $9$ triệu.',
        },
        {
          key: 'c',
          text: 'Ở Bài 1.29, khi giá bán $p = 240$ nghìn đồng thì số lượng đơn vị sản phẩm bán được là $x(240) = 47{,}5$.',
          isTrue: true,
          explanation: 'Từ $x(p) = \\frac{35\\,400}{p} - 100$, thay $p = 240$ thu được $147{,}5 - 100 = 47{,}5$.',
        },
        {
          key: 'd',
          text: 'Ở Bài 1.29, hàm $x(p)$ đồng biến trên $(0; 354]$ nghĩa là giá càng cao thì bán càng nhiều sản phẩm.',
          isTrue: false,
          explanation: "Sai: $x'(p) = -\\frac{35\\,400}{p^2} < 0$ nên hàm $x(p)$ nghịch biến — giá tăng thì sản lượng bán giảm.",
        },
      ],
    },
  ];

  const shortAnswerQuestions: ShortAnswerQuestion[] = [
    {
      id: 'b5-sa-1',
      label: 'Câu 1 · Bài 1.26c (SGK Tr.40)',
      prompt: 'Tính tổng quãng đường (mét) hạt chuyển động theo phương trình $y(t) = t^3 - 12t + 3$ đi được trong khoảng thời gian $0 \\le t \\le 3$.',
      expectedValue: 23,
      tolerance: 0.01,
      displayAnswer: '23',
      unit: 'm',
      explanation: 'Hạt đổi chiều tại $t = 2$: $S = |y(2) - y(0)| + |y(3) - y(2)| = |-13 - 3| + |-6 - (-13)| = 16 + 7 = 23\\text{ m}$.',
    },
    {
      id: 'b5-sa-2',
      label: 'Câu 2 · Bài 1.27b (SGK Tr.41)',
      prompt: 'Cho hàm chi phí $C(x) = 23\\,000 + 50x - 0{,}5x^2 + 0{,}00175x^3$ (trăm nghìn đồng). Tính giá trị chi phí biên $C\'(100)$ (đơn vị: trăm nghìn đồng).',
      expectedValue: 2.5,
      tolerance: 0.01,
      displayAnswer: '2,5',
      unit: 'trăm nghìn đồng',
      explanation: "Ta có $C'(x) = 50 - x + 0{,}00525x^2 \\Rightarrow C'(100) = 50 - 100 + 52{,}5 = 2{,}5$ trăm nghìn đồng.",
    },
    {
      id: 'b5-sa-3',
      label: 'Câu 3 · Bài 1.28 (SGK Tr.41)',
      prompt: 'Với khu chung cư $100$ căn hộ (giá $8$ triệu kín phòng, tăng mỗi $100$ nghìn thêm $1$ phòng trống), doanh thu lớn nhất mỗi tháng đạt bao nhiêu triệu đồng?',
      expectedValue: 810,
      tolerance: 0.01,
      displayAnswer: '810',
      unit: 'triệu đồng',
      explanation: 'Đặt giá tối ưu $p = 9$ triệu đồng thì có $90$ căn được thuê, doanh thu tối đa là $90 \\cdot 9 = 810$ triệu đồng/tháng.',
    },
    {
      id: 'b5-sa-4',
      label: 'Câu 4 · Bài 1.29a (SGK Tr.41)',
      prompt: 'Với hàm cầu $p = \\frac{354}{1 + 0{,}01x}$ ($x \\ge 0$), tính số đơn vị sản phẩm $x$ bán được khi giá bán $p = 240$ nghìn đồng.',
      expectedValue: 47.5,
      tolerance: 0.01,
      displayAnswer: '47,5',
      unit: 'đơn vị sản phẩm',
      explanation: 'Từ $x(p) = \\frac{35\\,400}{p} - 100$, thay $p = 240$ ta được $x(240) = 147{,}5 - 100 = 47{,}5$.',
    },
  ];

  const essayExercises: EssayExerciseItem[] = [
    {
      id: 'essay-1-26',
      code: 'Bài 1.26',
      sourceRef: 'SGK Tr.40',
      title: 'Chuyển động thẳng đứng của hạt: Vận tốc, gia tốc, quãng đường & tăng/giảm tốc',
      level: 'VD',
      promptLines: [
        'Giả sử một hạt chuyển động trên một trục thẳng đứng chiều dương hướng lên trên sao cho tọa độ của hạt (đơn vị: mét) tại thời điểm $t$ (giây) là $y = t^3 - 12t + 3$, $t \\ge 0$.',
        'a) Tìm các hàm vận tốc và gia tốc.',
        'b) Khi nào hạt chuyển động lên trên và khi nào hạt chuyển động xuống dưới?',
        'c) Tìm quãng đường hạt đi được trong khoảng thời gian $0 \\le t \\le 3$.',
        'd) Khi nào hạt tăng tốc? Khi nào hạt giảm tốc?',
      ],
      hints: [
        'Câu c) cẩn thận bẫy đổi chiều: giải $v(t) = 0$ tìm mốc $t = 2 \\in (0; 3)$ rồi cộng riêng quãng đường trên $[0; 2]$ và $[2; 3]$.',
        'Câu d) nhớ tiêu chuẩn tăng tốc khi $v(t) \\cdot a(t) > 0$ (cùng dấu) và giảm tốc khi $v(t) \\cdot a(t) < 0$ (trái dấu).',
      ],
      solutionLines: [
        "1. Câu a) Hàm vận tốc là $v(t) = y'(t) = 3t^2 - 12$ (m/s); hàm gia tốc là $a(t) = v'(t) = 6t$ (m/s²).",
        '2. Câu b) Với $t \\ge 0$, giải $v(t) = 0 \\Leftrightarrow t = 2$. Hạt chuyển động lên trên ($v(t) > 0$) khi $t > 2$; chuyển động xuống dưới ($v(t) < 0$) khi $0 \\le t < 2$.',
        '3. Câu c) Tính tọa độ tại các mốc: $y(0) = 3$, $y(2) = -13$, $y(3) = -6$.',
        '- Do hạt đổi chiều tại $t = 2$, tổng quãng đường đi được trên $[0; 3]$ là $S = |y(2) - y(0)| + |y(3) - y(2)| = |-13 - 3| + |-6 - (-13)| = 16 + 7 = 23\\text{ m}$.',
        '4. Câu d) Với $t > 0$ luôn có $a(t) = 6t > 0$. Trên $(0; 2)$ có $v(t) < 0$ và $a(t) > 0$ (trái dấu) $\\Rightarrow$ hạt giảm tốc. Trên $(2; +\\infty)$ có $v(t) > 0$ và $a(t) > 0$ (cùng dấu) $\\Rightarrow$ hạt tăng tốc.',
      ],
      svgVisualIds: ['g12-b5-126-particle'],
    },
    {
      id: 'essay-1-27',
      code: 'Bài 1.27',
      sourceRef: 'SGK Tr.41',
      title: 'Kinh tế: Hàm chi phí biên $C\'(100)$ và đối chiếu đơn vị hàng hóa thứ $101$',
      level: 'TH',
      promptLines: [
        'Giả sử chi phí (tính bằng trăm nghìn đồng) để sản xuất $x$ đơn vị của một loại hàng hóa là $C(x) = 23\\,000 + 50x - 0{,}5x^2 + 0{,}00175x^3$.',
        'a) Tìm hàm chi phí biên.',
        "b) Tìm $C'(100)$ và giải thích ý nghĩa của nó.",
        "c) So sánh $C'(100)$ với chi phí sản xuất đơn vị hàng hóa thứ $101$.",
      ],
      hints: [
        'Chi phí biên là đạo hàm $C\'(x)$; chi phí thực tế sản xuất đơn vị hàng hóa thứ $101$ là hiệu $C(101) - C(100)$.',
        'Chú ý đơn vị của $C(x)$ là trăm nghìn đồng ($1$ trăm nghìn đồng $= 100\\,000$ đồng).',
      ],
      solutionLines: [
        "1. Câu a) Hàm chi phí biên là $C'(x) = 50 - x + 0{,}00525x^2$ (trăm nghìn đồng).",
        "2. Câu b) Thay $x = 100$: $C'(100) = 50 - 100 + 0{,}00525 \\cdot 100^2 = 50 - 100 + 52{,}5 = 2{,}5$ (trăm nghìn đồng, tức $250\\,000$ đồng).",
        '- Ý nghĩa: Chi phí để sản xuất thêm một đơn vị hàng hóa tiếp theo (đơn vị thứ $101$) xấp xỉ $250\\,000$ đồng.',
        '3. Câu c) Tính trực tiếp $C(100) = 24\\,750$ và $C(101) = 24\\,752{,}52675$ (trăm nghìn đồng).',
        '- Chi phí thực tế sản xuất đơn vị hàng hóa thứ $101$ là $C(101) - C(100) = 2{,}52675$ trăm nghìn đồng ($252\\,675$ đồng), rất xấp xỉ với giá trị chi phí biên $C\'(100) = 2{,}5$ trăm nghìn đồng.',
      ],
      svgVisualIds: [],
    },
    {
      id: 'essay-1-28',
      code: 'Bài 1.28',
      sourceRef: 'SGK Tr.41',
      title: 'Tối ưu doanh thu cho thuê $100$ căn hộ chung cư',
      level: 'VD',
      promptLines: [
        'Người quản lí một khu chung cư có $100$ căn hộ cho thuê nhận thấy rằng tất cả các căn hộ sẽ có người thuê nếu giá thuê một căn hộ là $8$ triệu đồng/tháng.',
        'Khảo sát thị trường cho thấy cứ mỗi lần tăng giá thuê thêm $100$ nghìn đồng thì có thêm $1$ căn hộ bị bỏ trống. Người quản lí nên đặt giá thuê mỗi căn hộ là bao nhiêu để doanh thu lớn nhất?',
      ],
      hints: [
        'Đặt giá thuê là $p$ (triệu đồng, $8 \\le p \\le 18$) hoặc đặt số lần tăng $100$ nghìn đồng là $k$ ($0 \\le k \\le 100$).',
        'Biểu diễn doanh thu $R = (\\text{số căn thuê}) \\times (\\text{giá thuê})$ thành hàm bậc hai rồi tìm cực đại.',
      ],
      solutionLines: [
        '1. Gọi $p$ (triệu đồng) là giá thuê mỗi căn hộ mỗi tháng ($8 \\le p \\le 18$).',
        '2. Số lần tăng $0{,}1$ triệu đồng là $\\frac{p - 8}{0{,}1} = 10(p - 8)$, nên số căn hộ bị bỏ trống là $10(p - 8)$ và số căn hộ được thuê là $100 - 10(p - 8) = 180 - 10p$.',
        '3. Hàm doanh thu hằng tháng (triệu đồng): $R(p) = p(180 - 10p) = -10p^2 + 180p$ trên đoạn $[8; 18]$.',
        "4. Đạo hàm: $R'(p) = -20p + 180 = 0 \\Leftrightarrow p = 9 \\in (8; 18)$. Tính $R(8) = 800$, $R(9) = 810$, $R(18) = 0$.",
        '5. Kết luận: Người quản lí nên đặt giá thuê $9$ triệu đồng/tháng (khi đó có $90$ căn được thuê) để đạt doanh thu lớn nhất là $810$ triệu đồng/tháng.',
      ],
      svgVisualIds: ['g12-b5-128-apartment'],
      needsCtrlVImage: true,
      ctrlVPromptText: 'Gợi ý Ctrl + V: Đồ thị doanh thu R(p) đã vẽ sẵn bằng SVG; bạn có thể Ctrl + V ảnh tòa nhà chung cư minh họa nếu muốn.',
    },
    {
      id: 'essay-1-29',
      code: 'Bài 1.29',
      sourceRef: 'SGK Tr.41',
      title: 'Hàm cầu ngược $x = x(p)$: Khảo sát đồ thị và ý nghĩa giới hạn $\\lim_{p \\to 0^+} x(p)$',
      level: 'VD',
      promptLines: [
        'Giả sử hàm cầu đối với một loại hàng hóa được cho bởi $p = \\frac{354}{1 + 0{,}01x}$, $x \\ge 0$, trong đó $p$ là giá bán (nghìn đồng) và $x$ là số lượng đơn vị sản phẩm đã bán.',
        'a) Tìm công thức tính $x$ như là hàm số của $p$. Tìm tập xác định của hàm số này. Tính số đơn vị sản phẩm đã bán khi giá bán là $240$ nghìn đồng.',
        'b) Khảo sát sự biến thiên và vẽ đồ thị của $x = x(p)$. Từ đồ thị, cho biết số sản phẩm bán được thay đổi thế nào khi $p$ tăng và ý nghĩa thực tiễn của $\\lim_{p \\to 0^+} x(p)$.',
      ],
      hints: [
        'Câu a) rút $1 + 0{,}01x = \\frac{354}{p}$ rồi dùng điều kiện $x \\ge 0$ và $p > 0$ để tìm đúng miền $(0; 354]$.',
        'Câu b) tính $x\'(p) = -\\frac{35\\,400}{p^2} < 0$ và nhận diện tiệm cận đứng $p = 0$.',
      ],
      solutionLines: [
        '1. Câu a) Từ $p = \\frac{354}{1 + 0{,}01x} \\Rightarrow 1 + 0{,}01x = \\frac{354}{p} \\Rightarrow x(p) = \\frac{35\\,400}{p} - 100$.',
        '- Điều kiện $x \\ge 0$ và $p > 0 \\Leftrightarrow \\frac{35\\,400}{p} \\ge 100 \\Leftrightarrow 0 < p \\le 354$. Vậy tập xác định là $D = (0; 354]$.',
        '- Khi giá bán $p = 240$ nghìn đồng: $x(240) = \\frac{35\\,400}{240} - 100 = 147{,}5 - 100 = 47{,}5$ (đơn vị sản phẩm).',
        "2. Câu b) Khảo sát trên $(0; 354]$: $x'(p) = -\\frac{35\\,400}{p^2} < 0$ với mọi $p \\in (0; 354]$ $\\Rightarrow$ hàm nghịch biến trên $(0; 354]$.",
        '- Tiệm cận đứng: $\\lim_{p \\to 0^+} x(p) = +\\infty$ (TCĐ là trục tung $p = 0$); điểm cuối tại $x(354) = 0$.',
        '- Nhận xét thực tiễn: Khi giá bán $p$ tăng thì số lượng sản phẩm bán ra giảm dần (tới $354$ nghìn đồng thì không bán được đơn vị nào). Giới hạn $\\lim_{p \\to 0^+} x(p) = +\\infty$ cho thấy nếu giá bán giảm tiến sát về $0$ (gần như miễn phí) thì lượng cầu sản phẩm tăng vọt không giới hạn.',
      ],
      svgVisualIds: ['g12-b5-129-demand'],
    },
  ];

  return {
    id: 'lesson-pack-c12-b5',
    gradeCode: '12',
    weekNumber: 5,
    title: 'Luyện tập cuối Bài 5: Ứng dụng đạo hàm giải quyết vấn đề thực tiễn',
    subtitle:
      'Trọn bộ Bài tập cuối Bài 5 (SGK Tr.40–41: Bài 1.26 → 1.29) với đủ 4 định dạng: Tự luận · Trắc nghiệm · Đúng/Sai · Trả lời ngắn.',
    durationMinutes: 45,
    linkedLessonLabel: 'Bài 5 (Chương I — Toán 12 KNTT)',
    mcqQuestions,
    trueFalseQuestions,
    shortAnswerQuestions,
    essayExercises,
  };
}
