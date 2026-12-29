import type { Flashcard, Grade } from "../types";
import { CURRICULUM_CHAPTERS } from "./curriculum";

export const GRADE7_FINAL1_CHAPTERS = ["g7-c1", "g7-c2", "g7-c4", "g7-c5"];

export const GRADE7_FLASHCARDS: Flashcard[] = [
  {
    "id": "fc-g7-c1-rational",
    "grade": 7,
    "chapterId": "g7-c1",
    "title": "Số hữu tỉ",
    "question": "Số hữu tỉ được viết dưới dạng nào?",
    "answer": "Số hữu tỉ viết được dưới dạng $\\frac{a}{b}$, với $a, b$ là các số nguyên và $b \\neq 0$.",
    "example": "$-3 = \\frac{-3}{1}$; $0{,}5 = \\frac{1}{2}$.",
    "warning": "Mẫu số luôn phải khác 0."
  },
  {
    "id": "fc-g7-c1-powers",
    "grade": 7,
    "chapterId": "g7-c1",
    "title": "Nhân và chia lũy thừa",
    "question": "Khi nhân hoặc chia hai lũy thừa cùng cơ số, ta làm gì với số mũ?",
    "answer": "$x^m \\cdot x^n = x^{m+n}$ và $x^m : x^n = x^{m-n}$. Muốn chia thì $x \\neq 0$.",
    "example": "$2^3 \\cdot 2^4 = 2^7$; $3^5 : 3^2 = 3^3 = 27$.",
    "warning": "Khi nhân, cộng số mũ; khi lấy lũy thừa của lũy thừa, nhân số mũ: $(x^m)^n = x^{mn}$."
  },
  {
    "id": "fc-g7-c1-integer-exponents",
    "grade": 7,
    "chapterId": "g7-c1",
    "title": "Lũy thừa mũ 0 và mũ âm",
    "question": "Với $x \\neq 0$, hãy viết lại $x^0$ và $x^{-n}$ ($n$ là số tự nhiên).",
    "answer": "$x^0 = 1$ và $x^{-n} = \\frac{1}{x^n}$.",
    "example": "$5^0 = 1$; $2^{-3} = \\frac{1}{8}$; $\\left(\\frac{2}{3}\\right)^{-1} = \\frac{3}{2}$.",
    "warning": "Mũ âm không nhất thiết làm cho kết quả thành số âm. Chỉ có cơ số khác 0 mới áp dụng được $x^0 = 1$."
  },
  {
    "id": "fc-g7-c1-absolute",
    "grade": 7,
    "chapterId": "g7-c1",
    "title": "Giá trị tuyệt đối",
    "question": "Làm thế nào để tìm $x$ khi biết $|x| = a$?",
    "answer": "Nếu $a > 0$ thì $x = a$ hoặc $x = -a$. Nếu $a = 0$ thì $x = 0$. Nếu $a < 0$ thì không có $x$.",
    "example": "$|x| = 4$ thì $x = 4$ hoặc $x = -4$.",
    "warning": "Giá trị tuyệt đối không bao giờ âm, nên không có nghiệm khi vế phải là số âm."
  },
  {
    "id": "fc-g7-c1-sqrt",
    "grade": 7,
    "chapterId": "g7-c1",
    "title": "Căn bậc hai số học",
    "question": "Căn bậc hai số học $\\sqrt{a}$ của số không âm $a$ là gì?",
    "answer": "Đó là số không âm $x$ sao cho $x^2 = a$. Với $a \\ge 0$: $(\\sqrt{a})^2 = a$.",
    "example": "$\\sqrt{81} = 9$ vì $9 \\ge 0$ và $9^2 = 81$.",
    "warning": "$\\sqrt{81}$ chỉ bằng 9. Ngược lại, phương trình $x^2 = 81$ có hai nghiệm là 9 và $-9$."
  },
  {
    "id": "fc-g7-c1-numbers",
    "grade": 7,
    "chapterId": "g7-c1",
    "title": "Số thực và số vô tỉ",
    "question": "Tập hợp số thực gồm những số nào?",
    "answer": "Tập hợp số thực gồm các số hữu tỉ và các số vô tỉ. Số vô tỉ viết được dưới dạng số thập phân vô hạn không tuần hoàn.",
    "example": "$\\frac{1}{3} = 0{,}333\\ldots$ là số hữu tỉ; $\\sqrt{2}$ và $\\pi$ là số vô tỉ.",
    "warning": "Số thập phân vô hạn tuần hoàn vẫn là số hữu tỉ. Trong tập hợp số thực, số âm không có căn bậc hai."
  },
  {
    "id": "fc-g7-c2-proportion",
    "grade": 7,
    "chapterId": "g7-c2",
    "title": "Tính chất tỉ lệ thức",
    "question": "Với $b, d \\neq 0$, tỉ lệ thức $\\frac{a}{b} = \\frac{c}{d}$ tương đương với đẳng thức nào?",
    "answer": "$\\frac{a}{b} = \\frac{c}{d} \\Leftrightarrow ad = bc$.",
    "example": "$\\frac{3}{5} = \\frac{x}{20} \\Rightarrow 5x = 60 \\Rightarrow x = 12$.",
    "warning": "Nhân chéo: tử của phân số này với mẫu của phân số kia."
  },
  {
    "id": "fc-g7-c2-series",
    "grade": 7,
    "chapterId": "g7-c2",
    "title": "Dãy tỉ số bằng nhau",
    "question": "Cho $\\frac{a}{b} = \\frac{c}{d}$, với $b+d \\neq 0$ và $b-d \\neq 0$. Có thể viết thêm những tỉ số nào bằng chúng?",
    "answer": "$\\frac{a}{b} = \\frac{c}{d} = \\frac{a+c}{b+d} = \\frac{a-c}{b-d}$.",
    "example": "$\\frac{x}{2} = \\frac{y}{3}$, $x+y=20$ thì mỗi tỉ số bằng $\\frac{20}{5}=4$, nên $x=8$, $y=12$.",
    "warning": "Cộng tử với tử, mẫu với mẫu khi các tỉ số bằng nhau. Không dùng cách này để cộng hai phân số."
  },
  {
    "id": "fc-g7-c2-direct",
    "grade": 7,
    "chapterId": "g7-c2",
    "title": "Đại lượng tỉ lệ thuận",
    "question": "$y$ tỉ lệ thuận với $x$ theo hệ số $k \\neq 0$ được biểu diễn thế nào?",
    "answer": "$y = kx$. Với $x \\neq 0$, $\\frac{y}{x} = k$.",
    "example": "Mỗi quyển vở giá 8.000 đồng. 3 quyển giá 24.000 đồng, 5 quyển giá 40.000 đồng.",
    "warning": "Với hệ số dương, đại lượng này tăng 2 lần thì đại lượng kia cũng tăng 2 lần."
  },
  {
    "id": "fc-g7-c2-inverse",
    "grade": 7,
    "chapterId": "g7-c2",
    "title": "Đại lượng tỉ lệ nghịch",
    "question": "$y$ tỉ lệ nghịch với $x$ được nhận biết bằng công thức nào?",
    "answer": "$y = \\frac{a}{x}$ hay $x \\cdot y = a$, với $x \\neq 0$, $a \\neq 0$. Do đó $x_1 y_1 = x_2 y_2$.",
    "example": "Quãng đường 120 km: đi 40 km/h mất 3 giờ; đi 60 km/h mất 2 giờ.",
    "warning": "Tỉ lệ nghịch giữ nguyên tích của hai giá trị tương ứng; tỉ lệ thuận giữ nguyên thương."
  },
  {
    "id": "fc-g7-c2-split",
    "grade": 7,
    "chapterId": "g7-c2",
    "title": "Chia theo tỉ lệ",
    "question": "Chia một tổng số thành các phần tỉ lệ với các số cho trước bằng cách nào?",
    "answer": "Đặt $\\frac{x}{a} = \\frac{y}{b}$ rồi dùng tổng để tìm giá trị chung của các tỉ số.",
    "example": "Chia 35 quyển sách cho hai lớp theo tỉ số 3 và 4: một phần có 35 : 7 = 5 quyển. Hai lớp nhận 15 và 20 quyển.",
    "warning": "Sau khi tính, hãy cộng các kết quả để kiểm tra lại tổng ban đầu."
  },
  {
    "id": "fc-g7-c3-degree",
    "grade": 7,
    "chapterId": "g7-c3",
    "title": "Bậc của đa thức",
    "question": "Bậc của một đa thức một biến được xác định như thế nào?",
    "answer": "Thu gọn đa thức. Nếu đa thức khác đa thức không, bậc của nó là số mũ lớn nhất của biến.",
    "example": "$P(x) = 4x^3 + 2x - 4x^3 + 7 = 2x + 7$ có bậc 1.",
    "warning": "Phải thu gọn trước khi kết luận bậc. Đa thức không thì không có bậc."
  },
  {
    "id": "fc-g7-c3-value",
    "grade": 7,
    "chapterId": "g7-c3",
    "title": "Giá trị và nghiệm đa thức",
    "question": "Khi nào số $a$ là nghiệm của đa thức $P(x)$?",
    "answer": "Khi thay $x = a$ vào đa thức ta được $P(a) = 0$.",
    "example": "$P(x) = 2x - 6$, $P(3) = 0$ nên 3 là nghiệm; $P(1) = -4$ nên 1 không là nghiệm.",
    "warning": "Thay số âm cần đặt trong ngoặc, nhất là khi có lũy thừa: nếu $x=-2$ thì $x^2 = (-2)^2 = 4$."
  },
  {
    "id": "fc-g7-c3-add",
    "grade": 7,
    "chapterId": "g7-c3",
    "title": "Cộng và trừ đa thức",
    "question": "Thực hiện phép cộng và phép trừ hai đa thức như thế nào?",
    "answer": "Bỏ dấu ngoặc, rồi nhóm và cộng các đơn thức đồng dạng với nhau.",
    "example": "$(3x^2 + x) - (x^2 - 2x) = 3x^2 + x - x^2 + 2x = 2x^2 + 3x$.",
    "warning": "Dấu trừ trước ngoặc làm đổi dấu mọi hạng tử trong ngoặc."
  },
  {
    "id": "fc-g7-c3-multiply",
    "grade": 7,
    "chapterId": "g7-c3",
    "title": "Nhân đa thức",
    "question": "Nhân hai đa thức được thực hiện theo quy tắc nào?",
    "answer": "Nhân từng hạng tử của đa thức này với từng hạng tử của đa thức kia, rồi cộng các tích.",
    "example": "$(x+2)(x-3) = x^2 - 3x + 2x - 6 = x^2 - x - 6$.",
    "warning": "Nhân các lũy thừa cùng cơ số thì cộng số mũ: $x^2 \\cdot x^3 = x^5$."
  },
  {
    "id": "fc-g7-c3-divide",
    "grade": 7,
    "chapterId": "g7-c3",
    "title": "Chia đa thức cho đơn thức",
    "question": "Làm thế nào để chia một đa thức cho một đơn thức?",
    "answer": "Chia từng hạng tử của đa thức cho đơn thức đó, rồi viết tổng các thương.",
    "example": "$(6x^3 + 9x^2) : 3x = 2x^2 + 3x$ (với $x \\neq 0$).",
    "warning": "Không bỏ sót hạng tử nào. Khi chia lũy thừa cùng cơ số, lấy số mũ của số bị chia trừ số mũ của số chia."
  },
  {
    "id": "fc-g7-c4-adjacent",
    "grade": 7,
    "chapterId": "g7-c4",
    "title": "Góc kề bù và góc đối đỉnh",
    "question": "Hai góc kề bù và hai góc đối đỉnh khác nhau như thế nào?",
    "answer": "Hai góc kề bù có một cạnh chung, hai cạnh còn lại là hai tia đối nhau, tổng bằng $180^\\circ$. Hai góc đối đỉnh bằng nhau.",
    "example": "Góc kề bù với góc $70^\\circ$ là $110^\\circ$. Góc đối đỉnh với góc $70^\\circ$ là $70^\\circ$.",
    "warning": "Hai góc có tổng bằng $180^\\circ$ chưa chắc là hai góc kề bù nếu vị trí của chúng không phù hợp."
  },
  {
    "id": "fc-g7-c4-bisector",
    "grade": 7,
    "chapterId": "g7-c4",
    "title": "Tia phân giác",
    "question": "Tia phân giác của một góc là gì?",
    "answer": "Là tia nằm giữa hai cạnh của góc và tạo với hai cạnh ấy hai góc bằng nhau.",
    "example": "Nếu $\\widehat{xOy}=84^\\circ$ và $Oz$ là tia phân giác thì $\\widehat{xOz}=\\widehat{zOy}=42^\\circ$.",
    "warning": "Tia phân giác phải nằm giữa hai cạnh của góc."
  },
  {
    "id": "fc-g7-c4-parallel",
    "grade": 7,
    "chapterId": "g7-c4",
    "title": "Góc tạo bởi hai đường song song",
    "question": "Một đường thẳng cắt hai đường thẳng song song thì các cặp góc có quan hệ gì?",
    "answer": "Hai góc so le trong bằng nhau; hai góc đồng vị bằng nhau; hai góc trong cùng phía bù nhau (tổng bằng $180^\\circ$).",
    "example": "Nếu một góc bằng $65^\\circ$ thì góc so le trong với nó bằng $65^\\circ$, còn góc trong cùng phía với nó bằng $115^\\circ$.",
    "warning": "Xác định đúng tên cặp góc trước khi kết luận hai góc bằng nhau hay bù nhau."
  },
  {
    "id": "fc-g7-c4-recognize",
    "grade": 7,
    "chapterId": "g7-c4",
    "title": "Nhận biết hai đường song song",
    "question": "Dựa vào các cặp góc, làm sao chứng minh hai đường thẳng song song?",
    "answer": "Khi một đường thẳng cắt hai đường thẳng khác: nếu có một cặp góc so le trong bằng nhau, hoặc một cặp góc đồng vị bằng nhau, hoặc một cặp góc trong cùng phía bù nhau, thì hai đường thẳng đó song song.",
    "example": "Hai góc trong cùng phía là $120^\\circ$ và $60^\\circ$. Tổng bằng $180^\\circ$ nên hai đường thẳng song song.",
    "warning": "Phải ghi rõ căn cứ khi trình bày bài chứng minh."
  },
  {
    "id": "fc-g7-c4-euclid",
    "grade": 7,
    "chapterId": "g7-c4",
    "title": "Tiên đề Euclid",
    "question": "Qua một điểm nằm ngoài một đường thẳng, kẻ được mấy đường thẳng song song với đường thẳng đó?",
    "answer": "Chỉ có duy nhất một đường thẳng song song với đường thẳng đã cho. Hai đường thẳng phân biệt cùng song song với một đường thẳng thứ ba thì song song với nhau.",
    "example": "Nếu $a // b$ và $b // c$ ($a$, $c$ phân biệt) thì $a // c$.",
    "warning": "Hai đường thẳng phân biệt cùng vuông góc với một đường thẳng thứ ba cũng song song với nhau."
  },
  {
    "id": "fc-g7-c5-angles",
    "grade": 7,
    "chapterId": "g7-c5",
    "title": "Góc trong và góc ngoài tam giác",
    "question": "Tổng ba góc trong của một tam giác bằng bao nhiêu? Góc ngoài bằng tổng những góc nào?",
    "answer": "Tổng ba góc trong bằng $180^\\circ$. Mỗi góc ngoài bằng tổng hai góc trong không kề với nó.",
    "example": "Tam giác có hai góc $50^\\circ$ và $60^\\circ$ thì góc còn lại là $70^\\circ$. Góc ngoài tại đỉnh còn lại bằng $110^\\circ$.",
    "warning": "Góc ngoài và góc trong kề với nó luôn bù nhau."
  },
  {
    "id": "fc-g7-c5-inequality",
    "grade": 7,
    "chapterId": "g7-c5",
    "title": "Bất đẳng thức tam giác",
    "question": "Ba đoạn thẳng có độ dài dương cần điều kiện gì để là ba cạnh của một tam giác?",
    "answer": "Tổng độ dài hai cạnh bất kỳ phải lớn hơn độ dài cạnh còn lại. Chỉ cần kiểm tra tổng hai cạnh nhỏ hơn lớn hơn cạnh lớn nhất.",
    "example": "3 cm, 4 cm, 6 cm là ba cạnh một tam giác vì 3 + 4 = 7 > 6. 3 cm, 4 cm, 7 cm thì không.",
    "warning": "Tổng hai cạnh bằng cạnh thứ ba không tạo thành tam giác; tổng phải lớn hơn hẳn."
  },
  {
    "id": "fc-g7-c5-congruence",
    "grade": 7,
    "chapterId": "g7-c5",
    "title": "Trường hợp bằng nhau của tam giác",
    "question": "Nêu ba trường hợp bằng nhau của hai tam giác.",
    "answer": "Cạnh – cạnh – cạnh (c.c.c); cạnh – góc – cạnh (c.g.c); góc – cạnh – góc (g.c.g). Hai tam giác bằng nhau có các cạnh tương ứng và các góc tương ứng bằng nhau.",
    "example": "Nếu $AB=DE$, $BC=EF$, $CA=FD$ thì $\\triangle ABC = \\triangle DEF$ (c.c.c).",
    "warning": "Viết tên các đỉnh tương ứng theo đúng thứ tự. Ba góc bằng nhau chưa đủ để kết luận hai tam giác bằng nhau."
  },
  {
    "id": "fc-g7-c5-isosceles",
    "grade": 7,
    "chapterId": "g7-c5",
    "title": "Tam giác cân",
    "question": "Tam giác cân tại A có những tính chất gì?",
    "answer": "$AB = AC$ và $\\widehat{B} = \\widehat{C}$. Đường trung tuyến, đường phân giác, đường cao xuất phát từ $A$ trùng nhau.",
    "example": "Tam giác $ABC$ cân tại $A$, $\\widehat{A}=80^\\circ$ thì $\\widehat{B}=\\widehat{C}=(180^\\circ-80^\\circ):2=50^\\circ$.",
    "warning": "Đọc kỹ tam giác cân tại đỉnh nào để xác định đúng hai cạnh bên và hai góc ở đáy."
  },
  {
    "id": "fc-g7-c5-centroid",
    "grade": 7,
    "chapterId": "g7-c5",
    "title": "Trọng tâm tam giác",
    "question": "Trọng tâm là giao điểm của những đường nào? Trọng tâm chia đường đó theo tỉ số nào?",
    "answer": "Trọng tâm $G$ là giao điểm ba đường trung tuyến. Với trung tuyến $AM$: $AG = \\frac{2}{3}AM$, $GM = \\frac{1}{3}AM$, $AG = 2GM$.",
    "example": "Nếu $AM=15$ cm thì $AG=10$ cm và $GM=5$ cm.",
    "warning": "Đoạn từ đỉnh đến trọng tâm dài gấp đôi đoạn từ trọng tâm đến trung điểm cạnh đối diện."
  },
  {
    "id": "fc-g7-c5-centers",
    "grade": 7,
    "chapterId": "g7-c5",
    "title": "Các đường đồng quy khác",
    "question": "Ba đường phân giác, ba đường trung trực và ba đường cao của tam giác đồng quy tại những điểm nào?",
    "answer": "Ba đường phân giác đồng quy tại một điểm cách đều ba cạnh. Ba đường trung trực đồng quy tại một điểm cách đều ba đỉnh. Ba đường cao (hoặc đường chứa đường cao) đồng quy tại trực tâm.",
    "example": "Trong tam giác vuông, trực tâm là đỉnh của góc vuông. Đường tròn đi qua ba đỉnh của tam giác vuông có tâm là trung điểm cạnh huyền.",
    "warning": "Đường trung trực đi qua trung điểm một cạnh và vuông góc với cạnh đó; nó không nhất thiết đi qua đỉnh đối diện."
  }
];

/** Lớp 6, 8, 9 dùng lại công thức trong bài học hiện có. */
const OTHER_FLASHCARDS: Flashcard[] = CURRICULUM_CHAPTERS.filter((ch) => ch.grade !== 7).flatMap((ch) =>
  ch.keyFormulas.map((f, i) => ({
    id: "fc-" + ch.id + "-formula-" + i,
    grade: ch.grade,
    chapterId: ch.id,
    title: f.name,
    question: "Không nhìn bài, em hãy tự viết lại công thức hoặc tính chất này.",
    answer: "$$" + f.latex + "$$",
    example: "",
    warning: f.note || ""
  }))
);

export const FLASHCARDS: Flashcard[] = [...GRADE7_FLASHCARDS, ...OTHER_FLASHCARDS];

export function defaultFlashcardScope(grade: Grade): string {
  return grade === 7 ? "final1" : "all";
}

export function flashcardsFor(grade: Grade, scope: string): Flashcard[] {
  return FLASHCARDS.filter((card) => {
    if (card.grade !== grade) return false;
    if (scope === "all") return true;
    if (scope === "final1") return grade === 7 && GRADE7_FINAL1_CHAPTERS.includes(card.chapterId);
    return card.chapterId === scope;
  });
}
