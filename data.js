/* ==========================================================================
   Học Cùng Hoàng — Dữ liệu khởi động (Đề mẫu, Công thức SVG, Tài liệu, Lời chúc)
   ========================================================================== */

window.HCH_DATA = (() => {
  const QUOTES = [
    '“Thành công không đến từ sự vội vàng, mà đến từ từng ngày kiên trì học hỏi.”',
    '“Mỗi lỗi sai hôm nay là một viên gạch xây nên điểm 10 ngày mai.”',
    '“Bạn không cần phải giỏi ngay từ đầu, chỉ cần không ngừng tiến lên mỗi ngày.”',
    '“Học tập là ánh sáng soi đường — càng đi càng thấy chân trời rộng mở.”',
    '“Đừng so sánh mình với người khác — hãy so sánh với chính bạn của ngày hôm qua.”',
    '“Một câu hỏi, một phút tập trung, một bước nhỏ mỗi ngày tạo nên kỳ tích lớn.”'
  ];

  const DAILY_WISHES = [
    'Chúc {name} một ngày học tập tràn đầy năng lượng, tâm trí sáng suốt và luôn tự tin chinh phục mọi thử thách! 🌊',
    'Chúc {name} học đến đâu nhớ sâu đến đó, giữ vững niềm vui khám phá và sớm đạt mục tiêu mơ ước! ✨',
    'Mong {name} hôm nay thật bình tĩnh, tập trung và mỉm cười thật tươi sau mỗi câu trả lời đúng! 🌟',
    'Chúc {name} dù gặp câu khó vẫn vững tâm — sai thì sửa ngay, đúng thì tự hào và tiến bước thật xa! 🚀',
    'Gửi đến {name} thật nhiều sức khỏe, sự bền bỉ và nguồn cảm hứng rực rỡ trên hành trình tri thức! 💫'
  ];

  const CORRECT_MESSAGES = [
    'Tuyệt vời! Bạn đang nắm rất chắc kiến thức ✨',
    'Chuẩn xác rồi! Tiếp tục giữ vững phong độ nhé 🌟',
    'Xuất sắc lắm! Tư duy siêu mượt 💡',
    'Quá đỉnh! Một bước nữa gần hơn tới mục tiêu 🚀',
    'Đúng rồi đó! Nỗ lực của bạn đang đơm hoa kết trái 🍀'
  ];

  const WRONG_MESSAGES = [
    'Không sao đâu, sai một lần là nhớ mãi! Xem đáp án đúng và bẫy bên dưới nhé 💪',
    'Gần đúng rồi! Đừng nản lòng, đây chính là lúc bạn học thêm điều mới 🌱',
    'Sai là chuyện bình thường khi luyện đề. Mình đã lưu câu này vào Sổ câu sai để bạn ôn lại nha ❤️',
    'Bình tĩnh đọc kỹ giải thích — lần gặp lại chắc chắn bạn sẽ làm đúng ngay! ✨'
  ];

  const SVGS = {
    mono: `<svg viewBox="0 0 360 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <line x1="20" y1="84" x2="340" y2="84" stroke="#60a5fa" stroke-width="1.2" opacity="0.6"/>
      <line x1="115" y1="10" x2="115" y2="110" stroke="#60a5fa" stroke-width="1.2" opacity="0.6"/>
      <path d="M40 106 C75 42, 95 26, 115 26 C145 26, 175 84, 225 84" stroke="#fde047" stroke-width="2.6"/>
      <path d="M115 26 C145 26, 175 84, 225 84" stroke="#fb7185" stroke-width="3.2"/>
      <path d="M225 84 C265 84, 285 56, 315 16" stroke="#fde047" stroke-width="2.6"/>
      <circle cx="115" cy="26" r="5" fill="#fde047" stroke="#07223a" stroke-width="2"/>
      <circle cx="225" cy="84" r="5" fill="#34d399" stroke="#07223a" stroke-width="2"/>
      <text x="102" y="100" fill="#e0f2fe" font-size="11" font-weight="700">0</text>
      <text x="222" y="100" fill="#e0f2fe" font-size="11" font-weight="700">2</text>
      <rect x="210" y="10" width="136" height="22" rx="6" fill="#be123c"/>
      <text x="278" y="25" fill="#fff" font-size="10" font-weight="700" text-anchor="middle">(0; 2): nghịch biến</text>
    </svg>`,
    extrema: `<svg viewBox="0 0 360 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <line x1="20" y1="64" x2="340" y2="64" stroke="#60a5fa" stroke-width="1.2" opacity="0.6"/>
      <line x1="65" y1="10" x2="65" y2="110" stroke="#60a5fa" stroke-width="1.2" opacity="0.6"/>
      <path d="M40 22 C70 64, 95 94, 125 94 C165 94, 195 34, 240 34 C275 34, 300 62, 326 106" stroke="#fde047" stroke-width="2.6"/>
      <circle cx="125" cy="94" r="5" fill="#34d399" stroke="#07223a" stroke-width="2"/>
      <circle cx="240" cy="34" r="5" fill="#fde047" stroke="#07223a" stroke-width="2"/>
      <text x="125" y="79" fill="#34d399" font-size="10" font-weight="700" text-anchor="middle">CT: y = -4</text>
      <text x="240" y="22" fill="#fde047" font-size="10" font-weight="700" text-anchor="middle">CĐ: y = 4</text>
      <rect x="115" y="8" width="126" height="20" rx="6" fill="#0369a1"/>
      <text x="178" y="22" fill="#fde68a" font-size="10" font-weight="700" text-anchor="middle">Tổng = -4 + 4 = 0</text>
    </svg>`,
    drone: `<svg viewBox="0 0 360 106" fill="none" xmlns="http://www.w3.org/2000/svg">
      <line x1="36" y1="72" x2="184" y2="30" stroke="#fde047" stroke-width="3"/>
      <line x1="184" y1="30" x2="318" y2="74" stroke="#e0f2fe" stroke-width="2" stroke-dasharray="5 4"/>
      <circle cx="36" cy="72" r="5" fill="#fff"/>
      <circle cx="184" cy="30" r="5" fill="#34d399"/>
      <circle cx="318" cy="74" r="5" fill="#22d3ee"/>
      <text x="36" y="92" fill="#e0f2fe" font-size="11" font-weight="700" text-anchor="middle">A</text>
      <text x="184" y="18" fill="#34d399" font-size="11" font-weight="800" text-anchor="middle">B</text>
      <text x="296" y="92" fill="#22d3ee" font-size="10" font-weight="700" text-anchor="middle">O (ra đa)</text>
      <rect x="44" y="14" width="110" height="22" rx="6" fill="#0369a1"/>
      <text x="99" y="29" fill="#fde68a" font-size="10" font-weight="700" text-anchor="middle">AB = 750 m · 30p</text>
      <rect x="114" y="66" width="144" height="22" rx="6" fill="#065f46"/>
      <text x="186" y="81" fill="#d1fae5" font-size="10" font-weight="700" text-anchor="middle">OB ≈ 930,91 m</text>
    </svg>`,
    parallelepiped: `<svg viewBox="0 0 360 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <polygon points="80,92 205,92 250,62 125,62" stroke="#93c5fd" stroke-width="1.4" stroke-dasharray="4 3"/>
      <polygon points="80,44 205,44 250,16 125,16" stroke="#e0f2fe" stroke-width="1.7"/>
      <line x1="80" y1="92" x2="80" y2="44" stroke="#fde047" stroke-width="3"/>
      <line x1="205" y1="92" x2="205" y2="44" stroke="#e0f2fe" stroke-width="1.6"/>
      <line x1="250" y1="62" x2="250" y2="16" stroke="#e0f2fe" stroke-width="1.6"/>
      <line x1="125" y1="62" x2="125" y2="16" stroke="#93c5fd" stroke-width="1.3" stroke-dasharray="4 3"/>
      <line x1="80" y1="92" x2="205" y2="92" stroke="#fde047" stroke-width="3"/>
      <line x1="80" y1="92" x2="125" y2="62" stroke="#fde047" stroke-width="2.5"/>
      <line x1="80" y1="92" x2="250" y2="16" stroke="#34d399" stroke-width="3.2"/>
      <text x="66" y="98" fill="#fde047" font-size="11" font-weight="800">A</text>
      <text x="256" y="16" fill="#34d399" font-size="12" font-weight="800">C'</text>
      <rect x="234" y="80" width="114" height="22" rx="6" fill="#059669"/>
      <text x="291" y="95" fill="#fff" font-size="10" font-weight="700" text-anchor="middle">Tổng = vec AC'</text>
    </svg>`
  };

  const SUBJECT_CATALOG = {
    '6': [
      { key: 'Toán', name: 'Toán 6', emoji: '📐', core: true },
      { key: 'Ngữ văn', name: 'Ngữ văn 6', emoji: '📖', core: true },
      { key: 'Tiếng Anh', name: 'Tiếng Anh 6', emoji: '🌍', core: true },
      { key: 'KHTN', name: 'Khoa học tự nhiên 6', emoji: '🔬', core: false },
      { key: 'Lịch sử & Địa lí', name: 'Lịch sử & Địa lí 6', emoji: '🗺️', core: false },
      { key: 'GDCD', name: 'GDCD 6', emoji: '⚖️', core: false },
      { key: 'Tin học', name: 'Tin học 6', emoji: '💻', core: false },
      { key: 'Công nghệ', name: 'Công nghệ 6', emoji: '🔧', core: false }
    ],
    '7': [
      { key: 'Toán', name: 'Toán 7', emoji: '📐', core: true },
      { key: 'Ngữ văn', name: 'Ngữ văn 7', emoji: '📖', core: true },
      { key: 'Tiếng Anh', name: 'Tiếng Anh 7', emoji: '🌍', core: true },
      { key: 'KHTN', name: 'Khoa học tự nhiên 7', emoji: '🔬', core: false },
      { key: 'Lịch sử & Địa lí', name: 'Lịch sử & Địa lí 7', emoji: '🗺️', core: false },
      { key: 'GDCD', name: 'GDCD 7', emoji: '⚖️', core: false },
      { key: 'Tin học', name: 'Tin học 7', emoji: '💻', core: false },
      { key: 'Công nghệ', name: 'Công nghệ 7', emoji: '🔧', core: false }
    ],
    '8': [
      { key: 'Toán', name: 'Toán 8', emoji: '📐', core: true },
      { key: 'Ngữ văn', name: 'Ngữ văn 8', emoji: '📖', core: true },
      { key: 'Tiếng Anh', name: 'Tiếng Anh 8', emoji: '🌍', core: true },
      { key: 'KHTN', name: 'Khoa học tự nhiên 8', emoji: '🔬', core: false },
      { key: 'Lịch sử & Địa lí', name: 'Lịch sử & Địa lí 8', emoji: '🗺️', core: false },
      { key: 'GDCD', name: 'GDCD 8', emoji: '⚖️', core: false },
      { key: 'Tin học', name: 'Tin học 8', emoji: '💻', core: false },
      { key: 'Công nghệ', name: 'Công nghệ 8', emoji: '🔧', core: false }
    ],
    '9': [
      { key: 'Toán', name: 'Toán 9', emoji: '📐', core: true },
      { key: 'Ngữ văn', name: 'Ngữ văn 9', emoji: '📖', core: true },
      { key: 'Tiếng Anh', name: 'Tiếng Anh 9', emoji: '🌍', core: true },
      { key: 'KHTN', name: 'Khoa học tự nhiên 9', emoji: '🔬', core: false },
      { key: 'Lịch sử & Địa lí', name: 'Lịch sử & Địa lí 9', emoji: '🗺️', core: false },
      { key: 'GDCD', name: 'GDCD 9', emoji: '⚖️', core: false },
      { key: 'Tin học', name: 'Tin học 9', emoji: '💻', core: false },
      { key: 'Công nghệ', name: 'Công nghệ 9', emoji: '🔧', core: false }
    ],
    '10': [
      { key: 'Toán', name: 'Toán 10', emoji: '📐', core: true },
      { key: 'Ngữ văn', name: 'Ngữ văn 10', emoji: '📖', core: true },
      { key: 'Tiếng Anh', name: 'Tiếng Anh 10', emoji: '🌍', core: true },
      { key: 'Vật lí', name: 'Vật lí 10', emoji: '⚡', core: false },
      { key: 'Hóa học', name: 'Hóa học 10', emoji: '🧪', core: false },
      { key: 'Sinh học', name: 'Sinh học 10', emoji: '🧬', core: false },
      { key: 'Lịch sử', name: 'Lịch sử 10', emoji: '🏛️', core: false },
      { key: 'Địa lí', name: 'Địa lí 10', emoji: '🗺️', core: false },
      { key: 'GDKT&PL', name: 'GDKT&PL 10', emoji: '⚖️', core: false },
      { key: 'Tin học', name: 'Tin học 10', emoji: '💻', core: false },
      { key: 'Công nghệ', name: 'Công nghệ 10', emoji: '🔧', core: false }
    ],
    '11': [
      { key: 'Toán', name: 'Toán 11', emoji: '📐', core: true },
      { key: 'Ngữ văn', name: 'Ngữ văn 11', emoji: '📖', core: true },
      { key: 'Tiếng Anh', name: 'Tiếng Anh 11', emoji: '🌍', core: true },
      { key: 'Vật lí', name: 'Vật lí 11', emoji: '⚡', core: false },
      { key: 'Hóa học', name: 'Hóa học 11', emoji: '🧪', core: false },
      { key: 'Sinh học', name: 'Sinh học 11', emoji: '🧬', core: false },
      { key: 'Lịch sử', name: 'Lịch sử 11', emoji: '🏛️', core: false },
      { key: 'Địa lí', name: 'Địa lí 11', emoji: '🗺️', core: false },
      { key: 'GDKT&PL', name: 'GDKT&PL 11', emoji: '⚖️', core: false },
      { key: 'Tin học', name: 'Tin học 11', emoji: '💻', core: false },
      { key: 'Công nghệ', name: 'Công nghệ 11', emoji: '🔧', core: false }
    ],
    '12': [
      { key: 'Toán', name: 'Toán 12', emoji: '📐', core: true },
      { key: 'Ngữ văn', name: 'Ngữ văn 12', emoji: '📖', core: true },
      { key: 'Tiếng Anh', name: 'Tiếng Anh 12', emoji: '🌍', core: true },
      { key: 'Vật lí', name: 'Vật lí 12', emoji: '⚡', core: false },
      { key: 'Hóa học', name: 'Hóa học 12', emoji: '🧪', core: false },
      { key: 'Sinh học', name: 'Sinh học 12', emoji: '🧬', core: false },
      { key: 'Lịch sử', name: 'Lịch sử 12', emoji: '🏛️', core: false },
      { key: 'Địa lí', name: 'Địa lí 12', emoji: '🗺️', core: false },
      { key: 'GDKT&PL', name: 'GDKT&PL 12', emoji: '⚖️', core: false },
      { key: 'Tin học', name: 'Tin học 12', emoji: '💻', core: false },
      { key: 'Công nghệ', name: 'Công nghệ 12', emoji: '🔧', core: false },
      { key: 'Khoa học', name: 'Khoa học tự nhiên', emoji: '🚀', core: false }
    ]
  };

  const SAMPLE_DECKS = [
    {
      id: 'sample-math10',
      grade: '10',
      subjectKey: 'Toán',
      tier: 'quiz',
      title: 'Toán 10 · Hàm số bậc hai & Vectơ phẳng',
      subject: 'Toán 10',
      description: 'Ôn chắc đỉnh parabol, dấu tam thức bậc hai, bất phương trình & các phép toán vectơ trong mặt phẳng.',
      emoji: '📘',
      timeLimitMin: 20,
      isSample: true,
      questions: [
        {
          id: 'm10-1',
          type: 'mcq',
          points: 1,
          partLabel: 'Phần I · Trắc nghiệm',
          level: 'BIẾT',
          text: 'Tọa độ đỉnh $I$ của parabol $y = x^2 - 4x + 3$ là:',
          options: ['$I(2; -1)$', '$I(-2; 15)$', '$I(2; 1)$', '$I(4; 3)$'],
          answer: 0,
          explanation: 'Hoành độ đỉnh $x_I = -\\dfrac{b}{2a} = \\dfrac{4}{2} = 2$. Thay vào: $y_I = 4 - 8 + 3 = -1 \\Rightarrow I(2; -1)$.',
          trap: 'Nhớ công thức $x_I = -\\dfrac{b}{2a}$, đừng quên dấu trừ trước $b$!'
        },
        {
          id: 'm10-2',
          type: 'mcq',
          points: 1,
          partLabel: 'Phần I · Trắc nghiệm',
          level: 'HIỂU',
          text: 'Tập nghiệm của bất phương trình $x^2 - 5x + 6 < 0$ là:',
          options: ['$(-\\infty; 2) \\cup (3; +\\infty)$', '$(2; 3)$', '$[2; 3]$', '$(-3; -2)$'],
          answer: 1,
          explanation: 'Phương trình có hai nghiệm $x = 2, x = 3$. Vì $a = 1 > 0$ nên tam thức âm TRONG khoảng 2 nghiệm: $(2; 3)$.',
          trap: 'Dấu $<$ (không có dấu $=$) thì dùng ngoặc tròn $(2; 3)$, không dùng ngoặc vuông!'
        },
        {
          id: 'm10-3',
          type: 'mcq',
          points: 1,
          partLabel: 'Phần I · Trắc nghiệm',
          level: 'BIẾT',
          text: 'Trong mặt phẳng $Oxy$, cho $\\vec{a} = (3; -4)$. Độ dài $|\\vec{a}|$ bằng:',
          options: ['$1$', '$7$', '$5$', '$25$'],
          answer: 2,
          explanation: '$|\\vec{a}| = \\sqrt{3^2 + (-4)^2} = \\sqrt{9 + 16} = \\sqrt{25} = 5$.'
        },
        {
          id: 'm10-4',
          type: 'tf',
          points: 1,
          partLabel: 'Phần II · Đúng / Sai',
          level: 'HIỂU',
          text: 'Cho tam giác $ABC$ có $A(1; 2)$, $B(3; 4)$, $C(5; 0)$. Xét đúng/sai:',
          statements: [
            { label: 'a', text: 'Tọa độ $\\overrightarrow{AB} = (2; 2)$.', correct: true, explain: '$B - A = (3-1; 4-2) = (2; 2)$.' },
            { label: 'b', text: 'Trung điểm $M$ của $AB$ là $M(2; 3)$.', correct: true, explain: '$M = \\left(\\frac{1+3}{2}; \\frac{2+4}{2}\\right) = (2; 3)$.' },
            { label: 'c', text: 'Trọng tâm $G$ của tam giác có hoành độ bằng $4$.', correct: false, explain: '$x_G = \\frac{1+3+5}{3} = 3$.' },
            { label: 'd', text: 'Tích vô hướng $\\overrightarrow{AB} \\cdot \\overrightarrow{AC} = 4$.', correct: true, explain: '$\\overrightarrow{AC} = (4; -2) \\Rightarrow 2\\cdot 4 + 2\\cdot(-2) = 4$.' }
          ],
          trap: 'Trọng tâm tam giác chia cho $3$, trung điểm mới chia cho $2$!'
        },
        {
          id: 'm10-5',
          type: 'short',
          points: 1,
          partLabel: 'Phần III · Trả lời ngắn',
          level: 'VD',
          text: 'Giá trị nhỏ nhất của hàm số $y = 2x^2 - 8x + 11$ bằng bao nhiêu?',
          shortAnswer: '3',
          accepted: ['3'],
          explanation: '$a = 2 > 0$ nên hàm đạt GTNN tại đỉnh $x = 2$, $y(2) = 8 - 16 + 11 = 3$.',
          trap: 'Đề hỏi giá trị nhỏ nhất ($y = 3$), không hỏi $x = 2$!'
        }
      ]
    },
    {
      id: 'sample-lit10',
      grade: '10',
      subjectKey: 'Ngữ văn',
      tier: 'quiz',
      title: 'Ngữ văn 10 · Thần thoại, Sử thi & Biện pháp tu từ',
      subject: 'Ngữ văn 10',
      description: 'Nhận diện đặc trưng thần thoại, sử thi, ẩn dụ, hoán dụ và cách viết đoạn nghị luận xã hội ngắn.',
      emoji: '📜',
      timeLimitMin: 12,
      isSample: true,
      questions: [
        {
          id: 'l10-1',
          type: 'mcq',
          points: 1,
          partLabel: 'Đọc hiểu',
          level: 'BIẾT',
          text: 'Nhân vật trung tâm trong **sử thi** thường có phẩm chất nổi bật nào?',
          options: ['Bình dị, đời thường', 'Anh hùng đại diện cho sức mạnh cộng đồng', 'Trầm lặng, suy tư cá nhân', 'Hài hước, trào phúng'],
          answer: 1,
          explanation: 'Sử thi ngợi ca người anh hùng mang tầm vóc và lý tưởng của cả cộng đồng, bộ tộc.'
        },
        {
          id: 'l10-2',
          type: 'mcq',
          points: 1,
          partLabel: 'Đọc hiểu',
          level: 'BIẾT',
          text: 'Không gian trong **thần thoại** thường mang đặc điểm gì?',
          options: ['Gắn liền với khu phố hiện đại', 'Không gian vũ trụ rộng lớn, kỳ ảo', 'Chỉ diễn ra trong phòng kín', 'Ghi chép chính xác theo bản đồ'],
          answer: 1,
          explanation: 'Thần thoại giải thích nguồn gốc vũ trụ, muôn loài nên không gian mang tính nguyên sơ, kỳ ảo.'
        },
        {
          id: 'l10-3',
          type: 'mcq',
          points: 1,
          partLabel: 'Tiếng Việt',
          level: 'HIỂU',
          text: 'Trong câu “Bàn tay ta làm nên tất cả”, từ “bàn tay” sử dụng biện pháp tu từ nào?',
          options: ['So sánh', 'Hoán dụ', 'Nhân hóa', 'Điệp ngữ'],
          answer: 1,
          explanation: 'Lấy bộ phận (“bàn tay”) để chỉ toàn thể con người lao động → **hoán dụ**.',
          trap: 'Ẩn dụ dựa vào tương đồng; hoán dụ dựa vào quan hệ gần gũi (bộ phận – toàn thể).'
        },
        {
          id: 'l10-4',
          type: 'mcq',
          points: 1,
          partLabel: 'Tiếng Việt',
          level: 'BIẾT',
          text: 'Trích dẫn lời nói trực tiếp của nhân vật trong văn bản nghị luận nên đặt trong dấu câu nào?',
          options: ['Dấu ngoặc kép “...”', 'Dấu chấm hỏi ?', 'Dấu chấm phẩy ;', 'Dấu gạch ngang ngắn -'],
          answer: 0,
          explanation: 'Lời dẫn trực tiếp được đặt nguyên văn trong dấu ngoặc kép.'
        }
      ]
    },
    {
      id: 'sample-math11',
      grade: '11',
      subjectKey: 'Toán',
      tier: 'quiz',
      title: 'Toán 11 · Lượng giác, Cấp số & Giới hạn',
      subject: 'Toán 11',
      description: 'Luyện nhanh công thức lượng giác, cấp số cộng/nhân, giới hạn & đạo hàm cơ bản lớp 11.',
      emoji: '📗',
      timeLimitMin: 25,
      isSample: true,
      questions: [
        {
          id: 'm11-1',
          type: 'mcq',
          points: 1,
          partLabel: 'Phần I · Trắc nghiệm',
          level: 'BIẾT',
          text: 'Công thức nghiệm của phương trình $\\sin x = 0$ là:',
          options: ['$x = k2\\pi$', '$x = k\\pi$', '$x = \\dfrac{\\pi}{2} + k\\pi$', '$x = \\dfrac{\\pi}{2} + k2\\pi$'],
          answer: 1,
          explanation: '$\\sin x = 0 \\Leftrightarrow x = k\\pi\\ (k \\in \\mathbb{Z})$.',
          trap: 'Đừng nhầm với $\\cos x = 0 \\Leftrightarrow x = \\dfrac{\\pi}{2} + k\\pi$!'
        },
        {
          id: 'm11-2',
          type: 'mcq',
          points: 1,
          partLabel: 'Phần I · Trắc nghiệm',
          level: 'BIẾT',
          text: 'Cho cấp số cộng $(u_n)$ có $u_1 = 3$ và công sai $d = 4$. Số hạng $u_5$ bằng:',
          options: ['$15$', '$19$', '$23$', '$12$'],
          answer: 1,
          explanation: '$u_n = u_1 + (n-1)d \\Rightarrow u_5 = 3 + 4\\cdot 4 = 19$.',
          trap: 'Hệ số của $d$ là $(n - 1) = 4$, không phải $5$!'
        },
        {
          id: 'm11-3',
          type: 'mcq',
          points: 1,
          partLabel: 'Phần I · Trắc nghiệm',
          level: 'HIỂU',
          text: 'Giá trị của giới hạn $\\lim \\dfrac{4n^2 - 3n + 1}{2n^2 + 5}$ bằng:',
          options: ['$0$', '$1$', '$2$', '$4$'],
          answer: 2,
          explanation: 'Bậc tử bằng bậc mẫu ($n^2$), lấy tỉ số hệ số cao nhất: $\\dfrac{4}{2} = 2$.'
        },
        {
          id: 'm11-4',
          type: 'tf',
          points: 1,
          partLabel: 'Phần II · Đúng / Sai',
          level: 'HIỂU',
          text: 'Cho cấp số nhân $(u_n)$ với $u_1 = 2$, công bội $q = 3$. Xét đúng/sai:',
          statements: [
            { label: 'a', text: 'Số hạng thứ hai là $u_2 = 6$.', correct: true, explain: '$u_2 = u_1 \\cdot q = 2 \\cdot 3 = 6$.' },
            { label: 'b', text: 'Số hạng tổng quát $u_n = 2 \\cdot 3^n$.', correct: false, explain: 'Đúng là $u_n = 2 \\cdot 3^{n-1}$.' },
            { label: 'c', text: 'Số hạng $u_4 = 54$.', correct: true, explain: '$u_4 = 2 \\cdot 3^3 = 54$.' },
            { label: 'd', text: 'Tổng $3$ số hạng đầu $S_3 = 26$.', correct: true, explain: '$2 + 6 + 18 = 26$.' }
          ],
          trap: 'Số mũ của công bội là $n - 1$, không phải $n$!'
        },
        {
          id: 'm11-5',
          type: 'short',
          points: 1,
          partLabel: 'Phần III · Trả lời ngắn',
          level: 'HIỂU',
          text: 'Cho hàm số $f(x) = x^3 - 2x^2 + 5$. Tính giá trị đạo hàm $f\'(2)$.',
          shortAnswer: '4',
          accepted: ['4'],
          explanation: '$f\'(x) = 3x^2 - 4x \\Rightarrow f\'(2) = 3\\cdot 4 - 8 = 4$.'
        }
      ]
    },
    {
      id: 'sample-lit11',
      grade: '11',
      subjectKey: 'Ngữ văn',
      tier: 'quiz',
      title: 'Ngữ văn 11 · Truyện thơ, Tùy bút & Nghị luận',
      subject: 'Ngữ văn 11',
      description: 'Củng cố đặc trưng truyện thơ, tùy bút/tản văn và cách lập luận sắc bén trong bài viết.',
      emoji: '📙',
      timeLimitMin: 12,
      isSample: true,
      questions: [
        {
          id: 'l11-1',
          type: 'mcq',
          points: 1,
          partLabel: 'Đọc hiểu',
          level: 'BIẾT',
          text: 'Yếu tố nổi bật kết hợp trong thể loại **truyện thơ** là gì?',
          options: ['Tự sự và trữ tình', 'Hài kịch và châm biếm', 'Báo chí và thống kê', 'Hội thoại và chỉ dẫn sân khấu'],
          answer: 0,
          explanation: 'Truyện thơ vừa có cốt truyện, nhân vật (tự sự) vừa giàu cảm xúc, nhịp điệu (trữ tình).'
        },
        {
          id: 'l11-2',
          type: 'mcq',
          points: 1,
          partLabel: 'Đọc hiểu',
          level: 'HIỂU',
          text: 'Trong **tùy bút**, yếu tố nào giữ vai trò chủ đạo kết nối các hình ảnh, sự việc?',
          options: ['Cốt truyện ly kỳ có nút thắt', 'Cái “tôi” trữ tình giàu cảm xúc của tác giả', 'Số liệu thí nghiệm khoa học', 'Biểu bảng tài chính'],
          answer: 1,
          explanation: 'Tùy bút đậm chất chủ quan, xoay quanh cảm xúc và suy tư của cái tôi tác giả.'
        },
        {
          id: 'l11-3',
          type: 'mcq',
          points: 1,
          partLabel: 'Tiếng Việt',
          level: 'HIỂU',
          text: 'Biện pháp nào giúp tăng tính liên kết và nhấn mạnh nhịp điệu giữa các câu liên tiếp?',
          options: ['Phép lặp cấu trúc / điệp ngữ', 'Bỏ dấu chấm câu', 'Dùng từ mơ hồ', 'Rút ngắn chủ ngữ'],
          answer: 0,
          explanation: 'Lặp từ ngữ hoặc cấu trúc cú pháp tạo sự liên kết chặt chẽ và nhấn mạnh ý.'
        },
        {
          id: 'l11-4',
          type: 'mcq',
          points: 1,
          partLabel: 'Viết',
          level: 'BIẾT',
          text: 'Trong bài văn nghị luận xã hội, **phản đề** có tác dụng gì?',
          options: ['Làm bài dài hơn cho đủ số chữ', 'Giúp lập luận khách quan, toàn diện và thuyết phục hơn', 'Bác bỏ hoàn toàn luận điểm của chính mình', 'Thay thế phần mở bài'],
          answer: 1,
          explanation: 'Nhìn nhận vấn đề từ chiều ngược lại giúp người viết thuyết phục và sâu sắc hơn.'
        }
      ]
    },
    {
      id: 'sample-math12',
      grade: '12',
      subjectKey: 'Toán',
      tier: 'quiz',
      title: 'Toán 12 · Đề chuẩn 3 phần (ABCD · Đ/S · Ngắn)',
      subject: 'Toán 12',
      description: 'Đủ 3 dạng câu hỏi chuẩn cấu trúc mới: Đạo hàm, Cực trị, Oxyz thực tế (Drone), Cực trị vectơ & Mẫu ghép nhóm.',
      emoji: '📐',
      timeLimitMin: 45,
      isSample: true,
      isFreeDemo: true,
      questions: [
        {
          id: 'm1',
          type: 'mcq',
          points: 0.5,
          partLabel: 'Phần I · Trắc nghiệm',
          level: 'BIẾT',
          text: 'Cho hàm số $y = x^3 - 3x^2 + 2$. Hàm số nghịch biến trên khoảng nào?',
          svg: SVGS.mono,
          options: ['$(-\\infty; 0)$', '$(2; +\\infty)$', '$(0; 2)$', '$(0; +\\infty)$'],
          answer: 2,
          explanation: '$y\' = 3x^2 - 6x = 0 \\Leftrightarrow x = 0, x = 2$. Vì $a = 3 > 0$ nên $y\' < 0$ trên $(0; 2)$.',
          trap: 'Hệ số $a > 0$: âm TRONG khoảng 2 nghiệm, dương NGOÀI khoảng 2 nghiệm.'
        },
        {
          id: 'm2',
          type: 'mcq',
          points: 0.5,
          partLabel: 'Phần I · Trắc nghiệm',
          level: 'HIỂU',
          text: 'Cho $y = -2x^3 + 12x^2 - 18x + 4$. Tổng các **giá trị cực trị** bằng:',
          svg: SVGS.extrema,
          options: ['$4$', '$0$', '$-4$', '$8$'],
          answer: 1,
          explanation: '$y\' = -6x^2 + 24x - 18 = 0 \\Leftrightarrow x = 1, x = 3$. Giá trị: $y(1) = -4$, $y(3) = 4$. Tổng $= 0$.',
          trap: 'Đừng cộng 2 điểm cực trị $1 + 3 = 4$ — đề hỏi GIÁ TRỊ cực trị ($y$)!'
        },
        {
          id: 'm3',
          type: 'mcq',
          points: 0.5,
          partLabel: 'Phần I · Trắc nghiệm',
          level: 'BIẾT',
          text: 'Tìm tiệm cận xiên của đồ thị hàm số $y = \\dfrac{4x^2 + 5x - 2}{-3x + 4}$.',
          options: [
            '$y = \\dfrac{4}{3}x - \\dfrac{31}{9}$',
            '$y = -\\dfrac{4}{3}x - \\dfrac{31}{9}$',
            '$y = -\\dfrac{4}{3}x + \\dfrac{31}{9}$',
            '$y = \\dfrac{4}{3}x + \\dfrac{31}{9}$'
          ],
          answer: 1,
          explanation: 'Chia đa thức $4x^2 + 5x - 2$ cho $-3x + 4$ được thương $-\\dfrac{4}{3}x - \\dfrac{31}{9}$, dư $\\dfrac{106}{9} \\ne 0$.',
          trap: 'Quên dấu âm của mẫu $-3x + 4$ là bẫy cực hay dính!'
        },
        {
          id: 'm4',
          type: 'mcq',
          points: 0.5,
          partLabel: 'Phần I · Trắc nghiệm',
          level: 'BIẾT',
          text: 'Cho hình hộp $ABCD.A\'B\'C\'D\'$. Tổng $\\overrightarrow{AB} + \\overrightarrow{AD} + \\overrightarrow{AA\'}$ bằng:',
          svg: SVGS.parallelepiped,
          options: ['$\\overrightarrow{AC}$', '$\\overrightarrow{AC\'}$', '$\\overrightarrow{BD\'}$', '$\\overrightarrow{CA\'}$'],
          answer: 1,
          explanation: 'Theo quy tắc hình hộp, tổng 3 cạnh chung gốc $A$ bằng vectơ đường chéo $\\overrightarrow{AC\'}$.',
          trap: '$\\overrightarrow{AC}$ chỉ là tổng của 2 vectơ $\\overrightarrow{AB} + \\overrightarrow{AD}$ thôi!'
        },
        {
          id: 'm5',
          type: 'mcq',
          points: 0.5,
          partLabel: 'Phần I · Trắc nghiệm',
          level: 'BIẾT',
          text: 'Trong $Oxyz$, cho $A(3; 2; -4)$ và $B(1; -4; 5)$. Tọa độ $K$ để $\\overrightarrow{KA} = 2\\overrightarrow{KB}$ là:',
          options: ['$K(-1; 10; 14)$', '$K(1; -10; 14)$', '$K(5; 8; -13)$', '$K(-1; -10; 14)$'],
          answer: 3,
          explanation: '$A - K = 2(B - K) \\Rightarrow K = 2B - A = (2-3;\\ -8-2;\\ 10+4) = (-1; -10; 14)$.',
          trap: 'Cẩn thận dấu tung độ: $2(-4) - 2 = -10$!'
        },
        {
          id: 'm6',
          type: 'tf',
          points: 1.0,
          partLabel: 'Phần II · Đúng / Sai',
          level: 'VD',
          text: 'Một ra đa ở $O$, drone bay thẳng đều từ $A(100; 150; 40)$ đến $B(550; 750; 40)$ trong $30$ phút (đơn vị: mét). Xét đúng/sai:',
          svg: SVGS.drone,
          statements: [
            { label: 'a', text: 'Quãng đường $AB = 750$ m.', correct: true, explain: '$\\overrightarrow{AB}=(450;600;0) \\Rightarrow AB = \\sqrt{450^2+600^2} = 750$ m.' },
            { label: 'b', text: 'Tốc độ bay là $30$ m/phút.', correct: false, explain: 'Tốc độ đúng là $750 / 30 = 25$ m/phút.' },
            { label: 'c', text: 'Ba điểm $O, A, B$ thẳng hàng.', correct: false, explain: '$\\overrightarrow{OA}$ và $\\overrightarrow{OB}$ không cùng phương.' },
            { label: 'd', text: 'Bay thẳng về $O$ mất $\\approx 37{,}24$ phút.', correct: true, explain: '$OB = \\sqrt{866600} \\approx 930{,}91$ m $\\Rightarrow t = OB/25 \\approx 37{,}24$ phút.' }
          ],
          trap: 'Lấy quãng đường chia thời gian ($750/30 = 25$), không phải $30$!'
        },
        {
          id: 'm7',
          type: 'tf',
          points: 1.0,
          partLabel: 'Phần II · Đúng / Sai',
          level: 'HIỂU',
          text: 'Thời gian $80$ cuộc gọi (phút): $[0;1): 8$; $[1;2): 17$; $[2;3): 25$; $[3;4): 20$; $[4;5): 10$. Xét đúng/sai:',
          statements: [
            { label: 'a', text: 'Khoảng biến thiên $R = 5$.', correct: true, explain: '$R = 5 - 0 = 5$.' },
            { label: 'b', text: 'Khoảng tứ phân vị $\\Delta_Q = \\dfrac{61}{31}$.', correct: false, explain: '$Q_1 = \\frac{29}{17}$, $Q_3 = \\frac{7}{2}$ nên $\\Delta_Q = \\frac{61}{34}$.' },
            { label: 'c', text: 'Nhóm chứa $Q_1$ là $[1; 2)$.', correct: true, explain: 'Cộng dồn: $8, 25, 50, 70, 80$ và $n/4 = 20$.' },
            { label: 'd', text: 'Nhóm chứa $Q_3$ là $[3; 4)$.', correct: true, explain: '$3n/4 = 60$, nằm giữa cộng dồn $50$ và $70$.' }
          ],
          trap: 'Luôn lập hàng tần số cộng dồn trước khi xác định nhóm chứa tứ phân vị!'
        },
        {
          id: 'm8',
          type: 'short',
          points: 0.5,
          partLabel: 'Phần III · Trả lời ngắn',
          level: 'HIỂU',
          text: 'Trong $Oxyz$, cho $\\vec{u} = (1; 1; -2)$ và $\\vec{v} = (2; m; -1)$ tạo góc $60^\\circ$. Tính **tổng** các giá trị của $m$.',
          shortAnswer: '16',
          accepted: ['16'],
          explanation: '$\\cos 60^\\circ = \\frac{1}{2} = \\frac{m+4}{\\sqrt{6}\\sqrt{m^2+5}}$ (ĐK $m+4 \\ge 0$). Bình phương: $m^2 - 16m - 17 = 0 \\Rightarrow m = 17$ hoặc $m = -1$ (nhận cả 2). Tổng $= 16$.',
          trap: 'Nhớ kiểm tra điều kiện $m + 4 \\ge 0$ sau khi bình phương!'
        },
        {
          id: 'm9',
          type: 'short',
          points: 0.5,
          partLabel: 'Phần III · Trả lời ngắn',
          level: 'VD',
          text: 'Khách sạn 60 phòng, giá $x$ nghìn/ngày thì thuê được $60 - \\dfrac{x}{20}$ phòng ($x \\in [0; 1200]$). Đặt **mức giá** bao nhiêu để doanh thu lớn nhất?',
          shortAnswer: '600',
          accepted: ['600'],
          unit: 'nghìn đồng',
          explanation: '$R(x) = x(60 - x/20) \\Rightarrow R\'(x) = 60 - x/10 = 0 \\Leftrightarrow x = 600$.',
          trap: 'Đề hỏi MỨC GIÁ ($600$), không hỏi doanh thu ($18000$)!'
        },
        {
          id: 'm10',
          type: 'short',
          points: 0.5,
          partLabel: 'Phần III · Trả lời ngắn',
          level: 'HIỂU',
          text: 'Điểm $20$ học sinh: $[4;6): 4$; $[6;8): 10$; $[8;10): 6$ (biết $\\bar{x} = 7{,}2$). Tính **độ lệch chuẩn** $s$.',
          shortAnswer: '1,4',
          accepted: ['1,4', '1.4', '7/5'],
          unit: 'điểm',
          explanation: '$s^2 = \\frac{4(5-7{,}2)^2 + 10(7-7{,}2)^2 + 6(9-7{,}2)^2}{20} = 1{,}96 \\Rightarrow s = \\sqrt{1{,}96} = 1{,}4$.',
          trap: 'Đừng nhầm phương sai ($1{,}96$) với độ lệch chuẩn ($1{,}4$)!'
        }
      ]
    },
    {
      id: 'sample-lit12',
      grade: '12',
      subjectKey: 'Ngữ văn',
      tier: 'quiz',
      title: 'Ngữ văn 12 · Tiếng Việt & Kỹ năng Đọc hiểu',
      subject: 'Ngữ văn 12',
      description: 'Ôn chắc nói mỉa, nghịch ngữ, lỗi logic, câu mơ hồ & cấu trúc đề nghị luận ~600 chữ.',
      emoji: '📖',
      timeLimitMin: 15,
      isSample: true,
      questions: [
        {
          id: 'l1',
          type: 'mcq',
          points: 1,
          partLabel: 'Tiếng Việt',
          level: 'BIẾT',
          text: 'Trong câu: “Bác ấy giỏi quá, việc gì khó cứ đùn hết cho người khác!”, biện pháp tu từ nào được dùng?',
          options: ['Ẩn dụ', 'Nói mỉa', 'Nghịch ngữ', 'So sánh'],
          answer: 1,
          explanation: 'Khen bề ngoài “giỏi quá” nhưng ý thực chất là châm biếm, phê phán → **nói mỉa**.',
          trap: 'Nói mỉa dựa vào mâu thuẫn giữa lời khen bề ngoài và ý chê bên trong!'
        },
        {
          id: 'l2',
          type: 'mcq',
          points: 1,
          partLabel: 'Tiếng Việt',
          level: 'BIẾT',
          text: 'Cụm từ “tiếng im lặng đến chói tai” sử dụng biện pháp tu từ nào?',
          options: ['Nói quá', 'Hoán dụ', 'Nghịch ngữ', 'Nói giảm nói tránh'],
          answer: 2,
          explanation: 'Kết hợp 2 yếu tố trái nghĩa trực tiếp (“im lặng” – “chói tai”) tạo ấn tượng sâu sắc → **nghịch ngữ**.'
        },
        {
          id: 'l3',
          type: 'mcq',
          points: 1,
          partLabel: 'Tiếng Việt',
          level: 'HIỂU',
          text: 'Câu nào dưới đây mắc **lỗi logic**?',
          options: [
            'Mưa lớn khiến đường phố ngập sâu.',
            'Em thích đọc tiểu thuyết, truyện ngắn và các tác phẩm văn học.',
            'Mỗi sáng em đều tập thể dục đều đặn.',
            'Dù trời lạnh, buổi lễ vẫn diễn ra trang nghiêm.'
          ],
          answer: 1,
          explanation: '“Tiểu thuyết, truyện ngắn” nằm trong “tác phẩm văn học”. Phải sửa: “...và các tác phẩm văn học **khác**”.'
        },
        {
          id: 'l4',
          type: 'mcq',
          points: 1,
          partLabel: 'Tiếng Việt',
          level: 'HIỂU',
          text: 'Vì sao câu “Lan gặp Mai khi cô ấy vừa rời khỏi lớp” là câu **mơ hồ**?',
          options: [
            'Thiếu chủ ngữ chính.',
            'Đại từ “cô ấy” không rõ chỉ Lan hay Mai.',
            'Dùng sai dấu câu.',
            'Thừa từ nối.'
          ],
          answer: 1,
          explanation: 'Có 2 cách hiểu do “cô ấy” không xác định rõ. Nên lặp lại tên riêng cho thật tường minh.'
        }
      ]
    },
    {
      id: 'sample-english',
      grade: '12',
      subjectKey: 'Tiếng Anh',
      tier: 'quiz',
      title: 'Tiếng Anh · Ngữ pháp & Giao tiếp cốt lõi',
      subject: 'Tiếng Anh',
      description: 'Luyện phản xạ thì động từ, giới từ, từ trái nghĩa & thành ngữ phổ biến.',
      emoji: '🌍',
      timeLimitMin: 10,
      isSample: true,
      questions: [
        {
          id: 'e1',
          type: 'mcq',
          points: 1,
          text: '“She ____ to school every morning by bicycle.”',
          options: ['go', 'goes', 'going', 'went'],
          answer: 1,
          explanation: 'Chủ ngữ ngôi 3 số ít (“She”) ở thì hiện tại đơn thêm “-es”: goes.'
        },
        {
          id: 'e2',
          type: 'mcq',
          points: 1,
          text: 'What is the opposite of “confident”?',
          options: ['brave', 'shy / insecure', 'happy', 'proud'],
          answer: 1,
          explanation: '“confident” (tự tin) trái nghĩa với “shy / insecure” (rụt rè / thiếu tự tin).'
        },
        {
          id: 'e3',
          type: 'mcq',
          points: 1,
          text: 'Which sentence is grammatically correct?',
          options: [
            'I am agree with you.',
            'He don’t like coffee.',
            'They have lived here since 2020.',
            'She can to swim well.'
          ],
          answer: 2,
          explanation: '“since 2020” đi với thì hiện tại hoàn thành “have lived”.'
        },
        {
          id: 'e4',
          type: 'mcq',
          points: 1,
          text: 'What does “a piece of cake” mean?',
          options: ['Rất khó khăn', 'Rất dễ dàng', 'Rất ngon miệng', 'Rất đắt tiền'],
          answer: 1,
          explanation: 'Thành ngữ “a piece of cake” nghĩa là việc rất dễ dàng.'
        }
      ]
    },
    {
      id: 'sample-science',
      grade: '12',
      subjectKey: 'Khoa học',
      tier: 'full',
      title: 'Khoa học tự nhiên & Khám phá vũ trụ',
      subject: 'Khoa học',
      description: 'Những câu hỏi thú vị kích thích tư duy và trí tò mò mỗi ngày.',
      emoji: '🚀',
      timeLimitMin: 8,
      isSample: true,
      questions: [
        {
          id: 's1',
          type: 'mcq',
          points: 1,
          text: 'Hành tinh nào gần Mặt Trời nhất trong Hệ Mặt Trời?',
          options: ['Sao Kim', 'Sao Thủy', 'Trái Đất', 'Sao Hỏa'],
          answer: 1,
          explanation: 'Sao Thủy gần Mặt Trời nhất và cũng nhỏ nhất trong 8 hành tinh.'
        },
        {
          id: 's2',
          type: 'mcq',
          points: 1,
          text: 'Khí nào chiếm tỉ lệ lớn nhất trong bầu khí quyển Trái Đất?',
          options: ['Oxy (O₂)', 'CO₂', 'Nitơ (N₂)', 'Argon'],
          answer: 2,
          explanation: 'Nitơ chiếm khoảng 78%, Oxy khoảng 21%.'
        },
        {
          id: 's3',
          type: 'mcq',
          points: 1,
          text: 'Ánh sáng từ Mặt Trời tới Trái Đất mất khoảng bao lâu?',
          options: ['8 giây', '8 phút', '80 phút', '8 giờ'],
          answer: 1,
          explanation: 'Khoảng cách ~150 triệu km nên ánh sáng mất xấp xỉ 8 phút 20 giây.'
        }
      ]
    }
  ];

  const STARTER_DOCS = [
    {
      id: 'doc-math10-guide',
      grade: '10',
      title: 'Bí kíp Toán 10: Hàm số bậc hai, Tam thức & Vectơ phẳng',
      subject: 'Toán',
      source: 'Tổng hợp chuẩn · Khối 10',
      emoji: '📘',
      svg: '',
      isUploaded: false,
      content: `1. HÀM SỐ BẬC HAI y = ax² + bx + c (a ≠ 0):\n- Trục đối xứng: x = -b / (2a).\n- Đỉnh parabol: I(-b/2a ; -Δ/4a). Hoặc thay xI vào y.\n- a > 0: bề lõm quay lên (có GTNN tại đỉnh); a < 0: quay xuống (có GTLN).\n\n2. DẤU TAM THỨC & BẤT PHƯƠNG TRÌNH:\n- Δ < 0: luôn cùng dấu với a.\n- Δ = 0: cùng dấu với a (trừ x = -b/2a).\n- Δ > 0: TRONG trái dấu a, NGOÀI cùng dấu a.\n\n3. VECTƠ PHẲNG & TỌA ĐỘ:\n- AB = (xB - xA ; yB - yA) · |a| = √(x² + y²).\n- Trung điểm chia 2 · Trọng tâm tam giác chia 3.\n- Tích vô hướng: a·b = x1x2 + y1y2. Vuông góc ⇔ a·b = 0.`
    },
    {
      id: 'doc-math11-guide',
      grade: '11',
      title: 'Bí kíp Toán 11: Lượng giác, Cấp số & Đạo hàm cơ bản',
      subject: 'Toán',
      source: 'Tổng hợp chuẩn · Khối 11',
      emoji: '📗',
      svg: '',
      isUploaded: false,
      content: `1. LƯỢNG GIÁC:\n- sin²x + cos²x = 1 · tan x = sin x / cos x.\n- sin x = 0 ⇔ x = kπ · cos x = 0 ⇔ x = π/2 + kπ.\n\n2. CẤP SỐ CỘNG & CẤP SỐ NHÂN:\n- CSC: un = u1 + (n-1)d · Sn = n(u1 + un)/2.\n- CSN: un = u1·q^(n-1) · Sn = u1(1 - q^n)/(1 - q) (q ≠ 1).\n\n3. GIỚI HẠN & ĐẠO HÀM:\n- lim P(n)/Q(n) khi bậc tử = bậc mẫu: lấy tỉ số hệ số bậc cao nhất.\n- (x^n)' = n·x^(n-1) · (sin x)' = cos x · (cos x)' = -sin x.`
    },
    {
      id: 'doc-math-deriv',
      grade: '12',
      title: 'Bí kíp Chương I: Đạo hàm, Cực trị, GTLN–GTNN & Tiệm cận',
      subject: 'Toán',
      source: 'Tổng hợp chuẩn · Học Cùng Hoàng',
      emoji: '📐',
      svg: SVGS.extrema,
      isUploaded: false,
      content: `1. ĐƠN ĐIỆU:\n- y' > 0 ⇒ đồng biến; y' < 0 ⇒ nghịch biến.\n- Tam thức bậc 2 (a > 0): âm TRONG 2 nghiệm, dương NGOÀI 2 nghiệm.\n\n2. CỰC TRỊ:\n- Giải y' = 0 tìm điểm cực trị x₀, muốn tìm GIÁ TRỊ cực trị phải thay x₀ vào y (tính y(x₀)).\n- Bẫy kinh điển: Đừng cộng x₁ + x₂ khi đề hỏi tổng giá trị cực trị y₁ + y₂!\n\n3. GTLN – GTNN trên [a; b]:\n- Tìm nghiệm f' = 0 nằm trong (a; b).\n- Tính f tại các nghiệm đó VÀ 2 ĐẦU MÚT f(a), f(b) rồi so sánh.\n\n4. TIỆM CẬN:\n- TCĐ: nghiệm mẫu (không triệt tiêu bởi tử).\n- TCN: lim y khi x → ±∞.\n- TCX: thương ax + b khi chia đa thức tử cho mẫu (dư ≠ 0). Cẩn thận dấu âm của mẫu!`
    },
    {
      id: 'doc-math-oxyz',
      grade: '12',
      title: 'Bí kíp Chương II & III: Vectơ Oxyz & Mẫu ghép nhóm',
      subject: 'Toán',
      source: 'Tổng hợp chuẩn · Học Cùng Hoàng',
      emoji: '🧭',
      svg: SVGS.parallelepiped,
      isUploaded: false,
      content: `1. QUY TẮC VECTƠ:\n- Ba điểm: AB + BC = AC\n- Hình bình hành: AB + AD = AC\n- Hình hộp: AB + AD + AA' = AC' (đường chéo)\n\n2. HỆ TRỤC Oxyz:\n- Chiếu lên (Oxy): giữ x, y, cho z = 0.\n- Trung điểm: cộng chia 2 | Trọng tâm tam giác: cộng chia 3.\n- Tích vô hướng: a·b = x₁x₂ + y₁y₂ + z₁z₂.\n- Góc giữa 2 vectơ: cos(a,b) = (a·b) / (|a|·|b|). Bình phương nhớ kiểm tra dấu tử!\n- Cực trị |MA+MB+MC+MD| min với M thuộc trục: gom về 4MG rồi chiếu trọng tâm G lên trục đó.\n\n3. THỐNG KÊ MẪU GHÉP NHÓM:\n- Khoảng biến thiên R = mút phải cuối - mút trái đầu.\n- Tứ phân vị: LUÔN lập hàng tần số cộng dồn trước! Qk = um + ((kn/4 - C) / nm)·h.\n- Khoảng tứ phân vị: ΔQ = Q3 - Q1.\n- Độ lệch chuẩn: s = √(s²). Đừng nhầm phương sai (s²) với độ lệch chuẩn (s)!`
    },
    {
      id: 'doc-lit-guide',
      grade: '12',
      title: 'Cẩm nang Ngữ văn 12: Tiếng Việt trọng tâm & Dàn ý 600 chữ',
      subject: 'Ngữ văn',
      source: 'Phụ lục 6 · CV 13086/SGDĐT-GDPT',
      emoji: '📖',
      svg: '',
      isUploaded: false,
      content: `A. TIẾNG VIỆT CẦN NHỚ (Phần Đọc hiểu):\n1. NÓI MỈA: Khen bề ngoài nhưng ý thực chất châm biếm, phê phán.\n2. NGHỊCH NGỮ: Kết hợp 2 từ/vế trái nghĩa (vd: "tiếng im lặng đến chói tai").\n3. LỖI LOGIC: Mâu thuẫn nghĩa hoặc gộp khái niệm bao hàm nhau (phải thêm chữ "khác").\n4. LỖI CÂU MƠ HỒ: Hiểu được ≥ 2 nghĩa do đại từ hoặc trật tự từ không rõ → lặp lại tên riêng.\n\nB. DÀN Ý BÀI VIẾT ~600 CHỮ (5,0đ):\n- Nghị luận tuổi trẻ: Mở bài (50–70) → Giải thích & thực trạng (100) → Bàn luận sâu + 1–2 dẫn chứng thật (200) → Phản đề & bài học bản thân (130) → Kết bài (60–80).\n- So sánh 2 TP: Mở bài → Khái quát 2 TP → Điểm tương đồng (nội dung + nghệ thuật) → Điểm khác biệt & lý giải → Đánh giá & Kết bài.\n\nC. DẪN CHỨNG ĐA NĂNG:\n- Nguyễn Ngọc Ký (nghị lực), Thế hệ trẻ kháng chiến (lý tưởng), Sài Gòn Xanh / Nuôi Em (cộng đồng), GS. Ngô Bảo Châu (tri thức).`
    },
    {
      id: 'doc-eng-tips',
      grade: '12',
      title: 'Tóm tắt 12 thì tiếng Anh & Bẫy ngữ pháp hay gặp',
      subject: 'Tiếng Anh',
      source: 'Tổng hợp nhanh · Học Cùng Hoàng',
      emoji: '🌍',
      svg: '',
      isUploaded: false,
      content: `1. MẸO NHẬN BIẾT NHANH:\n- always / usually / every day → Hiện tại đơn (ngôi 3 số ít thêm -s/-es).\n- now / at the moment → Hiện tại tiếp diễn (am/is/are + V-ing).\n- since / for / already / just / yet → Hiện tại hoàn thành (have/has + V3/ed).\n- yesterday / ago / last week → Quá khứ đơn.\n\n2. LỖI HAY SAI:\n- "I agree with you" (KHÔNG có "am agree").\n- "She can swim" (KHÔNG có "to" sau can/must/should).\n- "Thank you for + V-ing/N" (giới từ FOR, không phải TO).`
    }
  ];

  return {
    QUOTES,
    DAILY_WISHES,
    CORRECT_MESSAGES,
    WRONG_MESSAGES,
    SVGS,
    SUBJECT_CATALOG,
    SAMPLE_DECKS,
    STARTER_DOCS
  };
})();
