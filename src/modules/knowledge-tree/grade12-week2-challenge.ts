import type {
  EssayExerciseItem,
  ShortAnswerQuestion,
  TrueFalseQuestion,
  WeeklyChallengePack,
} from './grade12-week1-challenge';
import { buildGrade12Lesson2Challenge } from './grade12-ch1-lesson2';

export function buildGrade12Week2Challenge(): WeeklyChallengePack {
  const mcqQuestions = buildGrade12Lesson2Challenge().questions;

  const trueFalseQuestions: TrueFalseQuestion[] = [
    {
      id: 'w2-tf-1',
      label: 'Câu 1 · Chuyển thể Bài 1.11b & 1.11c (SGK Tr.19)',
      stem: 'Xét hai hàm số $f(x) = x e^{-x}$ trên $\\mathbb{R}$ và $g(x) = x \\ln x$ trên $(0; +\\infty)$. Kiểm tra tính đúng sai của bốn nhận định sau:',
      svgVisualId: 'g12-b2-bbt-111bc',
      statements: [
        {
          key: 'a',
          text: 'Hàm số $f(x) = x e^{-x}$ đạt giá trị lớn nhất trên $\\mathbb{R}$ bằng $\\frac{1}{e}$ tại $x = 1$.',
          isTrue: true,
          explanation: "Đạo hàm $f'(x) = (1 - x)e^{-x}$ đổi dấu $+$ sang $-$ qua $x = 1$ nên $\\max_{\\mathbb{R}} f(x) = f(1) = \\frac{1}{e}$.",
        },
        {
          key: 'b',
          text: 'Hàm số $f(x) = x e^{-x}$ có giá trị nhỏ nhất trên $\\mathbb{R}$ bằng $0$.',
          isTrue: false,
          explanation: 'Vì $\\lim_{x \\to -\\infty} x e^{-x} = -\\infty$, hàm số không có giá trị nhỏ nhất trên $\\mathbb{R}$.',
        },
        {
          key: 'c',
          text: 'Hàm số $g(x) = x \\ln x$ đạt giá trị nhỏ nhất trên $(0; +\\infty)$ bằng $-\\frac{1}{e}$ tại $x = \\frac{1}{e}$.',
          isTrue: true,
          explanation: "Đạo hàm $g'(x) = \\ln x + 1 = 0 \\Leftrightarrow x = \\frac{1}{e}$, đổi dấu $-$ sang $+$, suy ra $\\min_{(0;+\\infty)} g(x) = -\\frac{1}{e}$.",
        },
        {
          key: 'd',
          text: 'Hàm số $g(x) = x \\ln x$ có giá trị lớn nhất trên $(0; +\\infty)$ bằng $0$.',
          isTrue: false,
          explanation: 'Vì $\\lim_{x \\to +\\infty} x \\ln x = +\\infty$, hàm số không có giá trị lớn nhất trên $(0; +\\infty)$.',
        },
      ],
    },
    {
      id: 'w2-tf-2',
      label: 'Câu 2 · Chuyển thể Bài 1.14 & 1.15 (SGK Tr.19)',
      stem: 'Xét hai bài toán tối ưu thiết kế bao bì: chiếc hộp không nắp đáy vuông cạnh $x$ có diện tích bề mặt $108\\text{ cm}^2$ (Hình 1.17) và chiếc bình hình trụ dung tích $1\\,000\\text{ cm}^3$ (giá 2 đáy $1{,}2\\text{ nghìn/cm}^2$, mặt bên $0{,}75\\text{ nghìn/cm}^2$).',
      svgVisualId: 'g12-b2-h117-box',
      needsCtrlVImage: true,
      ctrlVPromptText: 'Gợi ý Ctrl + V: Hình 1.17 đã vẽ bằng SVG bên trên; bạn có thể Ctrl + V thêm ảnh bao bì thực tế nếu muốn.',
      statements: [
        {
          key: 'a',
          text: 'Với chiếc hộp ở Bài 1.14, chiều cao biểu diễn theo cạnh đáy là $h = \\frac{108 - x^2}{4x}$ với $0 < x < 6\\sqrt{3}$.',
          isTrue: true,
          explanation: 'Diện tích 1 đáy vuông và 4 mặt bên là $x^2 + 4xh = 108 \\Rightarrow h = \\frac{108 - x^2}{4x} > 0 \\Leftrightarrow 0 < x < 6\\sqrt{3}$.',
        },
        {
          key: 'b',
          text: 'Chiếc hộp ở Bài 1.14 đạt thể tích lớn nhất khi chiều cao bằng đúng cạnh đáy ($h = x = 6\\text{ cm}$).',
          isTrue: false,
          explanation: 'Thể tích lớn nhất đạt khi $x = 6\\text{ cm}$ nhưng $h = \\frac{108 - 36}{24} = 3\\text{ cm}$ (chiều cao bằng nửa cạnh đáy).',
        },
        {
          key: 'c',
          text: 'Với chiếc bình hình trụ ở Bài 1.15, hàm chi phí (nghìn đồng) theo bán kính đáy $r$ là $C(r) = 2{,}4\\pi r^2 + \\frac{1500}{r}$.',
          isTrue: true,
          explanation: 'Chi phí $C(r) = 1{,}2(2\\pi r^2) + 0{,}75(2\\pi rh)$ với $h = \\frac{1000}{\\pi r^2}$, rút gọn được $2{,}4\\pi r^2 + \\frac{1500}{r}$.',
        },
        {
          key: 'd',
          text: 'Bình hình trụ có chi phí vật liệu nhỏ nhất khi tỉ số giữa chiều cao và bán kính đáy là $\\frac{h}{r} = 3{,}2$.',
          isTrue: true,
          explanation: "Từ $C'(r) = 0 \\Leftrightarrow \\pi r^3 = 312{,}5$, suy ra $\\frac{h}{r} = \\frac{1000}{\\pi r^3} = \\frac{1000}{312{,}5} = 3{,}2$.",
        },
      ],
    },
  ];

  const shortAnswerQuestions: ShortAnswerQuestion[] = [
    {
      id: 'w2-sa-1',
      label: 'Câu 1 · Bài 1.13 (SGK Tr.19)',
      prompt: 'Trong các hình chữ nhật có chu vi bằng $24\\text{ cm}$, diện tích lớn nhất có thể đạt được bằng bao nhiêu ($\\text{cm}^2$)?',
      expectedValue: 36,
      tolerance: 0.01,
      displayAnswer: '36',
      unit: 'cm²',
      explanation: 'Diện tích $S(x) = x(12 - x) \\le 36$, dấu bằng xảy ra khi hình chữ nhật là hình vuông cạnh $6\\text{ cm}$.',
    },
    {
      id: 'w2-sa-2',
      label: 'Câu 2 · Bài 1.14 (SGK Tr.19)',
      prompt: 'Tính thể tích lớn nhất ($\\text{cm}^3$) của chiếc hộp không nắp đáy vuông có diện tích bề mặt bằng $108\\text{ cm}^2$ (Hình 1.17).',
      expectedValue: 108,
      tolerance: 0.01,
      displayAnswer: '108',
      unit: 'cm³',
      explanation: 'Khi $x = 6\\text{ cm}$ và $h = 3\\text{ cm}$, thể tích lớn nhất là $V_{\\max} = 6^2 \\cdot 3 = 108\\text{ cm}^3$.',
    },
    {
      id: 'w2-sa-3',
      label: 'Câu 3 · Bài 1.15 (SGK Tr.19)',
      prompt: 'Với bình hình trụ dung tích $1\\,000\\text{ cm}^3$ (mặt trên & dưới $1{,}2$ nghìn đồng/$\\text{cm}^2$, mặt bên $0{,}75$ nghìn đồng/$\\text{cm}^2$), tìm bán kính đáy $r$ ($\\text{cm}$) để chi phí nhỏ nhất (làm tròn đến hàng phần trăm).',
      expectedValue: 4.63,
      tolerance: 0.02,
      displayAnswer: '4,63',
      unit: 'cm',
      explanation: 'Từ $4{,}8\\pi r - \\frac{1500}{r^2} = 0 \\Rightarrow r = \\sqrt[3]{\\frac{625}{2\\pi}} \\approx 4{,}63\\text{ cm}$.',
    },
    {
      id: 'w2-sa-4',
      label: 'Câu 4 · Bài 1.15 mở rộng (SGK Tr.19)',
      prompt: 'Khi bình hình trụ ở Bài 1.15 đạt chi phí nhỏ nhất, chiều cao $h$ của bình bằng bao nhiêu $\\text{cm}$? (Làm tròn đến hàng phần trăm).',
      expectedValue: 14.83,
      tolerance: 0.03,
      displayAnswer: '14,83',
      unit: 'cm',
      explanation: 'Ta có $h = 3{,}2r = 3{,}2 \\cdot \\sqrt[3]{\\frac{625}{2\\pi}} \\approx 14{,}83\\text{ cm}$.',
    },
  ];

  const essayExercises: EssayExerciseItem[] = [
    {
      id: 'essay-1-10',
      code: 'Bài 1.10',
      sourceRef: 'SGK Tr.19',
      title: 'Tìm GTLN và GTNN (nếu có) trên tập xác định, nửa khoảng và khoảng mở',
      level: 'TH',
      promptLines: [
        'Tìm giá trị lớn nhất và giá trị nhỏ nhất (nếu có) của các hàm số sau:',
        'a) $y = -x^2 + 4x + 3$;',
        'b) $y = x^3 - 2x^2 + 1$ trên $[0; +\\infty)$;',
        'c) $y = \\frac{x^2 - 2x + 3}{x - 1}$ trên $(1; +\\infty)$;',
        'd) $y = \\sqrt{4x - 2x^2}$.',
      ],
      hints: [
        'Các câu a, b, c xét trên miền vô hạn/khoảng mở: cần lập bảng biến thiên và tính giới hạn tại biên để kết luận rõ câu nào KHÔNG có GTLN hoặc GTNN.',
        'Câu d) tìm đúng tập xác định $[0; 2]$ trước khi tính đạo hàm.',
      ],
      solutionLines: [
        "1. Câu a) $y = -x^2 + 4x + 3$ (TXĐ $\\mathbb{R}$): $y' = -2x + 4 = 0 \\Leftrightarrow x = 2$ ($y(2) = 7$). Vì $\\lim_{x \\to \\pm\\infty} y = -\\infty$, suy ra $\\max_{\\mathbb{R}} y = 7$ (tại $x = 2$), không có GTNN.",
        "2. Câu b) $y = x^3 - 2x^2 + 1$ trên $[0; +\\infty)$: $y' = 3x^2 - 4x = 0 \\Leftrightarrow x = 0$ hoặc $x = \\frac{4}{3}$. Có $y(0) = 1$, $y\\left(\\frac{4}{3}\\right) = -\\frac{5}{27}$, $\\lim_{x \\to +\\infty} y = +\\infty$. Vậy $\\min_{[0;+\\infty)} y = -\\frac{5}{27}$ (tại $x = \\frac{4}{3}$), không có GTLN.",
        "3. Câu c) $y = \\frac{x^2 - 2x + 3}{x - 1}$ trên $(1; +\\infty)$: $y' = \\frac{x^2 - 2x - 1}{(x - 1)^2} = 0 \\Leftrightarrow x = 1 + \\sqrt{2}$ (vì $x > 1$). Có $y(1 + \\sqrt{2}) = 2\\sqrt{2}$ và hai giới hạn tại $1^+$ và $+\\infty$ đều bằng $+\\infty$. Vậy $\\min_{(1;+\\infty)} y = 2\\sqrt{2}$, không có GTLN.",
        "4. Câu d) $y = \\sqrt{4x - 2x^2}$ (TXĐ $[0; 2]$): $y' = \\frac{2 - 2x}{\\sqrt{4x - 2x^2}} = 0 \\Leftrightarrow x = 1$. Tính $y(0) = y(2) = 0$, $y(1) = \\sqrt{2}$. Vậy $\\max_{[0;2]} y = \\sqrt{2}$ (tại $x = 1$), $\\min_{[0;2]} y = 0$ (tại $x = 0$ hoặc $x = 2$).",
      ],
      svgVisualIds: ['g12-b2-bbt-110c', 'g12-b1-bbt-17d'],
    },
    {
      id: 'essay-1-11',
      code: 'Bài 1.11',
      sourceRef: 'SGK Tr.19',
      title: 'Tìm GTLN và GTNN của hàm trùng phương, mũ, lôgarit và tổng hai căn thức',
      level: 'VD',
      promptLines: [
        'Tìm giá trị lớn nhất và giá trị nhỏ nhất (nếu có) của các hàm số sau:',
        'a) $y = x^4 - 2x^2 + 3$;',
        'b) $y = x e^{-x}$;',
        'c) $y = x \\ln x$;',
        'd) $y = \\sqrt{x - 1} + \\sqrt{3 - x}$.',
      ],
      hints: [
        'Câu b) nhớ quy tắc đạo hàm tích $(uv)\' = u\'v + uv\'$ và giới hạn $\\lim_{x \\to +\\infty} x e^{-x} = 0$.',
        'Câu c) TXĐ là $(0; +\\infty)$ và $\\lim_{x \\to 0^+} x \\ln x = 0$. Câu d) TXĐ là đoạn $[1; 3]$, có thể giải bằng đạo hàm hoặc bất đẳng thức Bunhiacopxki.',
      ],
      solutionLines: [
        "1. Câu a) $y = x^4 - 2x^2 + 3$ (TXĐ $\\mathbb{R}$): $y' = 4x(x^2 - 1) = 0 \\Leftrightarrow x = 0, \\pm 1$. Có $y(\\pm 1) = 2$, $y(0) = 3$, $\\lim_{x \\to \\pm\\infty} y = +\\infty$. Vậy $\\min_{\\mathbb{R}} y = 2$ (tại $x = \\pm 1$), không có GTLN.",
        "2. Câu b) $y = x e^{-x}$ (TXĐ $\\mathbb{R}$): $y' = (1 - x)e^{-x} = 0 \\Leftrightarrow x = 1$. Có $y(1) = \\frac{1}{e}$, $\\lim_{x \\to -\\infty} y = -\\infty$, $\\lim_{x \\to +\\infty} y = 0$. Vậy $\\max_{\\mathbb{R}} y = \\frac{1}{e}$ (tại $x = 1$), không có GTNN.",
        "3. Câu c) $y = x \\ln x$ (TXĐ $(0; +\\infty)$): $y' = \\ln x + 1 = 0 \\Leftrightarrow x = \\frac{1}{e}$. Có $y\\left(\\frac{1}{e}\\right) = -\\frac{1}{e}$, $\\lim_{x \\to 0^+} y = 0$, $\\lim_{x \\to +\\infty} y = +\\infty$. Vậy $\\min_{(0;+\\infty)} y = -\\frac{1}{e}$, không có GTLN.",
        "4. Câu d) $y = \\sqrt{x - 1} + \\sqrt{3 - x}$ (TXĐ $[1; 3]$): Với $x \\in (1; 3)$, $y' = \\frac{1}{2\\sqrt{x - 1}} - \\frac{1}{2\\sqrt{3 - x}} = 0 \\Leftrightarrow x = 2$. Tính $y(1) = y(3) = \\sqrt{2}$, $y(2) = 2$. Vậy $\\max_{[1;3]} y = 2$ (tại $x = 2$), $\\min_{[1;3]} y = \\sqrt{2}$ (tại $x = 1$ và $x = 3$).",
      ],
      svgVisualIds: ['g12-b2-bbt-111bc'],
    },
    {
      id: 'essay-1-12',
      code: 'Bài 1.12',
      sourceRef: 'SGK Tr.19',
      title: 'Tìm GTLN và GTNN trên đoạn đóng [a; b] (Đa thức, Lượng giác, Mũ)',
      level: 'VD',
      promptLines: [
        'Tìm giá trị lớn nhất và giá trị nhỏ nhất của các hàm số sau:',
        'a) $y = 2x^3 - 6x + 3$ trên đoạn $[-1; 2]$;',
        'b) $y = x^4 - 3x^2 + 2$ trên đoạn $[0; 3]$;',
        'c) $y = x - \\sin 2x$ trên đoạn $[0; \\pi]$;',
        'd) $y = (x^2 - x)e^x$ trên đoạn $[0; 1]$.',
      ],
      hints: [
        'Áp dụng đúng Quy tắc 3 bước trên đoạn đóng: chỉ giữ lại các nghiệm $y\' = 0$ thuộc khoảng mở $(a; b)$.',
        'Câu c) giải $\\cos 2x = \\frac{1}{2}$ với $2x \\in (0; 2\\pi)$ được hai nghiệm $x = \\frac{\\pi}{6}$ và $x = \\frac{5\\pi}{6}$. Câu d) giải $x^2 + x - 1 = 0$ nhận $x = \\frac{\\sqrt{5} - 1}{2} \\in (0; 1)$.',
      ],
      solutionLines: [
        "1. Câu a) $y' = 6x^2 - 6 = 0 \\Rightarrow x = 1 \\in (-1; 2)$. Tính $y(-1) = 7$, $y(1) = -1$, $y(2) = 7$. Kết luận: $\\max_{[-1;2]} y = 7$ (tại $x = -1, x = 2$); $\\min_{[-1;2]} y = -1$ (tại $x = 1$).",
        "2. Câu b) $y' = 4x^3 - 6x = 0 \\Rightarrow x = \\frac{\\sqrt{6}}{2} \\in (0; 3)$. Tính $y(0) = 2$, $y\\left(\\frac{\\sqrt{6}}{2}\\right) = -\\frac{1}{4}$, $y(3) = 56$. Kết luận: $\\max_{[0;3]} y = 56$; $\\min_{[0;3]} y = -\\frac{1}{4}$.",
        "3. Câu c) $y' = 1 - 2\\cos 2x = 0 \\Leftrightarrow \\cos 2x = \\frac{1}{2} \\Rightarrow x = \\frac{\\pi}{6}$ hoặc $x = \\frac{5\\pi}{6}$ trên $(0; \\pi)$. Tính $y(0) = 0$, $y(\\pi) = \\pi$, $y\\left(\\frac{\\pi}{6}\\right) = \\frac{\\pi}{6} - \\frac{\\sqrt{3}}{2}$, $y\\left(\\frac{5\\pi}{6}\\right) = \\frac{5\\pi}{6} + \\frac{\\sqrt{3}}{2}$. Kết luận: $\\max_{[0;\\pi]} y = \\frac{5\\pi}{6} + \\frac{\\sqrt{3}}{2}$; $\\min_{[0;\\pi]} y = \\frac{\\pi}{6} - \\frac{\\sqrt{3}}{2}$.",
        "4. Câu d) $y' = (x^2 + x - 1)e^x = 0 \\Rightarrow x_0 = \\frac{\\sqrt{5} - 1}{2} \\in (0; 1)$. Tính $y(0) = 0$, $y(1) = 0$, $y(x_0) = (2 - \\sqrt{5})e^{\\frac{\\sqrt{5}-1}{2}} < 0$. Kết luận: $\\max_{[0;1]} y = 0$; $\\min_{[0;1]} y = (2 - \\sqrt{5})e^{\\frac{\\sqrt{5}-1}{2}}$.",
      ],
      svgVisualIds: [],
    },
    {
      id: 'essay-1-13',
      code: 'Bài 1.13',
      sourceRef: 'SGK Tr.19',
      title: 'Hình học phẳng: Hình chữ nhật có diện tích lớn nhất khi biết chu vi 24 cm',
      level: 'TH',
      promptLines: [
        'Trong các hình chữ nhật có chu vi là $24\\text{ cm}$, hãy tìm hình chữ nhật có diện tích lớn nhất.',
      ],
      hints: [
        'Nửa chu vi là $12\\text{ cm}$: đặt một cạnh là $x$ ($0 < x < 12$) thì cạnh còn lại là $12 - x$.',
        'Lập hàm diện tích $S(x) = x(12 - x)$ và tìm GTLN trên $(0; 12)$.',
      ],
      solutionLines: [
        '1. Gọi độ dài một cạnh của hình chữ nhật là $x$ ($\\text{cm}$), điều kiện $0 < x < 12$. Cạnh còn lại có độ dài $12 - x$ ($\\text{cm}$).',
        '2. Diện tích hình chữ nhật là $S(x) = x(12 - x) = -x^2 + 12x$ ($\\text{cm}^2$).',
        "3. Đạo hàm: $S'(x) = -2x + 12 = 0 \\Leftrightarrow x = 6 \\in (0; 12)$.",
        "4. Vì $S'(x) > 0$ trên $(0; 6)$ và $S'(x) < 0$ trên $(6; 12)$, diện tích đạt GTLN bằng $S(6) = 36\\text{ cm}^2$ khi $x = 6\\text{ cm}$ và $12 - x = 6\\text{ cm}$.",
        '5. Kết luận: Hình chữ nhật có diện tích lớn nhất là hình vuông cạnh $6\\text{ cm}$ (diện tích $36\\text{ cm}^2$).',
      ],
      svgVisualIds: [],
    },
    {
      id: 'essay-1-14',
      code: 'Bài 1.14',
      sourceRef: 'SGK Tr.19',
      title: 'Tối ưu hình hộp chữ nhật không nắp đáy vuông (Hình 1.17)',
      level: 'VD',
      promptLines: [
        'Một nhà sản xuất muốn thiết kế một chiếc hộp có dạng hình hộp chữ nhật không có nắp, có đáy là hình vuông cạnh $x$ và chiều cao $h$, diện tích bề mặt bằng $108\\text{ cm}^2$ như Hình 1.17.',
        'Tìm các kích thước của chiếc hộp sao cho thể tích của hộp là lớn nhất.',
      ],
      hints: [
        'Hộp không nắp gồm 1 mặt đáy diện tích $x^2$ và 4 mặt bên diện tích $4xh$: thiết lập $x^2 + 4xh = 108$ để rút $h$ theo $x$.',
        'Thế $h$ vào công thức thể tích $V = x^2 h$ để thu được hàm bậc ba $V(x)$ trên khoảng $(0; 6\\sqrt{3})$.',
      ],
      solutionLines: [
        '1. Gọi cạnh đáy là $x > 0$ ($\\text{cm}$) và chiều cao là $h > 0$ ($\\text{cm}$).',
        '2. Diện tích bề mặt hộp không nắp: $x^2 + 4xh = 108 \\Rightarrow h = \\frac{108 - x^2}{4x}$. Điều kiện $h > 0 \\Leftrightarrow 0 < x < 6\\sqrt{3}$.',
        '3. Thể tích hộp: $V(x) = x^2 h = x^2 \\cdot \\frac{108 - x^2}{4x} = 27x - \\frac{1}{4}x^3$ ($\\text{cm}^3$).',
        "4. Đạo hàm: $V'(x) = 27 - \\frac{3}{4}x^2 = 0 \\Leftrightarrow x^2 = 36 \\Leftrightarrow x = 6$ (thỏa mãn $0 < x < 6\\sqrt{3}$).",
        '5. Từ bảng biến thiên trên $(0; 6\\sqrt{3})$, $V(x)$ đạt GTLN bằng $V(6) = 108\\text{ cm}^3$ khi cạnh đáy $x = 6\\text{ cm}$ và chiều cao $h = \\frac{108 - 36}{24} = 3\\text{ cm}$.',
      ],
      promptSvgVisualIds: ['g12-b2-h117-box-only'],
      svgVisualIds: ['g12-b2-h117-bbt-only'],
      needsCtrlVImage: true,
      ctrlVPromptText: 'Gợi ý Ctrl + V: Hình 1.17 (hộp 3D) và BBT đã dựng sẵn bằng SVG bên dưới; bạn có thể Ctrl + V ảnh gốc SGK hoặc hộp mẫu thực tế kế bên.',
    },
    {
      id: 'essay-1-15',
      code: 'Bài 1.15',
      sourceRef: 'SGK Tr.19',
      title: 'Tối ưu chi phí sản xuất bình hình trụ dung tích 1 000 cm³',
      level: 'VDC',
      promptLines: [
        'Một nhà sản xuất cần làm ra những chiếc bình có dạng hình trụ với dung tích $1\\,000\\text{ cm}^3$.',
        'Mặt trên và mặt dưới của bình làm bằng vật liệu có giá $1{,}2$ nghìn đồng/$\\text{cm}^2$, trong khi mặt bên làm bằng vật liệu có giá $0{,}75$ nghìn đồng/$\\text{cm}^2$.',
        'Tìm bán kính đáy $r$ và chiều cao $h$ của bình để chi phí vật liệu sản xuất mỗi chiếc bình là nhỏ nhất.',
      ],
      hints: [
        'Từ dung tích $V = \\pi r^2 h = 1000$, rút $h = \\frac{1000}{\\pi r^2}$ với $r > 0$.',
        'Lập hàm tổng chi phí $C(r) = 1{,}2 \\cdot 2\\pi r^2 + 0{,}75 \\cdot 2\\pi rh$ rồi tìm GTNN trên $(0; +\\infty)$.',
      ],
      solutionLines: [
        '1. Gọi bán kính đáy là $r > 0$ ($\\text{cm}$) và chiều cao là $h > 0$ ($\\text{cm}$). Từ $\\pi r^2 h = 1000 \\Rightarrow h = \\frac{1000}{\\pi r^2}$.',
        '2. Diện tích hai đáy là $2\\pi r^2$, diện tích xung quanh (mặt bên) là $2\\pi rh$.',
        '3. Hàm chi phí vật liệu (nghìn đồng): $C(r) = 1{,}2 \\cdot 2\\pi r^2 + 0{,}75 \\cdot 2\\pi r \\cdot \\frac{1000}{\\pi r^2} = 2{,}4\\pi r^2 + \\frac{1500}{r}$ với $r \\in (0; +\\infty)$.',
        "4. Đạo hàm: $C'(r) = 4{,}8\\pi r - \\frac{1500}{r^2} = 0 \\Leftrightarrow r^3 = \\frac{1500}{4{,}8\\pi} = \\frac{625}{2\\pi} \\Leftrightarrow r = \\sqrt[3]{\\frac{625}{2\\pi}} \\approx 4{,}63\\text{ cm}$.",
        "5. Vì $C'(r) < 0$ trên $\\left(0; \\sqrt[3]{\\frac{625}{2\\pi}}\\right)$ và $C'(r) > 0$ trên $\\left(\\sqrt[3]{\\frac{625}{2\\pi}}; +\\infty\\right)$, chi phí nhỏ nhất đạt tại $r \\approx 4{,}63\\text{ cm}$ và chiều cao $h = \\frac{1000}{\\pi r^2} = 3{,}2r \\approx 14{,}83\\text{ cm}$ (chi phí khoảng $485{,}6$ nghìn đồng/bình).",
      ],
      svgVisualIds: ['g12-b2-115-cylinder'],
      needsCtrlVImage: true,
      ctrlVPromptText: 'Gợi ý Ctrl + V: Hình trụ 3D và đồ thị chi phí C(r) đã vẽ trực tiếp bằng SVG bên dưới; bạn có thể Ctrl + V ảnh bình/lon thực tế kế bên.',
    },
  ];

  return {
    id: 'g12-week-2',
    gradeCode: '12',
    weekNumber: 2,
    title: 'Thử thách Tuần 2 — Lớp 12: Giá trị lớn nhất & Giá trị nhỏ nhất của hàm số',
    subtitle: 'Khai thác trọn bộ Bài tập cuối Bài 2 (SGK Tr.19: Bài 1.10 → 1.15) theo đủ 4 định dạng: Tự luận · Trắc nghiệm · Đúng/Sai · Trả lời ngắn.',
    durationMinutes: 45,
    linkedLessonLabel: 'Bài 2 (Chương I — Toán 12 KNTT)',
    mcqQuestions,
    trueFalseQuestions,
    shortAnswerQuestions,
    essayExercises,
  };
}
