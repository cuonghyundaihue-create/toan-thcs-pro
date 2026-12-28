import { WorkedExample } from "../types";

// v1.0.11: ví dụ bổ sung cho lớp 7, nối sau các ví dụ đã phát hành.
export const GRADE7_EXTRA_EXAMPLES: Record<string, WorkedExample[]> = {
  "g7-c1": [
    {
      "title": "Phân biệt số hữu tỉ, số vô tỉ và so sánh",
      "problem": "Trong các số $-0{,}75$; $\\frac{2}{3}$; $\\sqrt{9}$; $\\sqrt{5}$; $0$, số nào là số hữu tỉ, số nào là số vô tỉ? So sánh $-0{,}75$ và $-\\frac{2}{3}$.",
      "steps": [
        "Viết dưới dạng phân số: $-0{,}75 = -\\frac{75}{100} = -\\frac{3}{4}$, $\\sqrt{9} = 3 = \\frac{3}{1}$ và $0 = \\frac{0}{1}$. Vậy $-0{,}75$, $\\frac{2}{3}$, $\\sqrt{9}$ và $0$ là số hữu tỉ.",
        "$\\sqrt{5} = 2{,}2360679\\ldots$ là số thập phân vô hạn không tuần hoàn, nên $\\sqrt{5}$ là số vô tỉ.",
        "Quy đồng mẫu số: $-\\frac{3}{4} = -\\frac{9}{12}$ và $-\\frac{2}{3} = -\\frac{8}{12}$. Vì $-9 < -8$ nên $-0{,}75 < -\\frac{2}{3}$."
      ],
      "answer": "Số hữu tỉ: $-0{,}75$; $\\frac{2}{3}$; $\\sqrt{9}$; $0$. Số vô tỉ: $\\sqrt{5}$. So sánh: $-0{,}75 < -\\frac{2}{3}$."
    },
    {
      "title": "Tính giá trị biểu thức chứa lũy thừa của số hữu tỉ",
      "problem": "Tính $A = \\left(-\\frac{1}{2}\\right)^2 \\cdot \\left(-\\frac{1}{2}\\right)^3 + \\left(\\frac{2}{3} \\cdot \\frac{9}{4}\\right)^2 - \\left[\\left(\\frac{1}{2}\\right)^2\\right]^2$.",
      "steps": [
        "Nhân hai lũy thừa cùng cơ số: $\\left(-\\frac{1}{2}\\right)^2 \\cdot \\left(-\\frac{1}{2}\\right)^3 = \\left(-\\frac{1}{2}\\right)^5 = -\\frac{1}{32}$.",
        "Lũy thừa của một tích: $\\left(\\frac{2}{3} \\cdot \\frac{9}{4}\\right)^2 = \\left(\\frac{3}{2}\\right)^2 = \\frac{9}{4}$.",
        "Lũy thừa của một lũy thừa: $\\left[\\left(\\frac{1}{2}\\right)^2\\right]^2 = \\left(\\frac{1}{2}\\right)^4 = \\frac{1}{16}$.",
        "Quy đồng mẫu số $32$: $A = -\\frac{1}{32} + \\frac{72}{32} - \\frac{2}{32} = \\frac{69}{32}$."
      ],
      "answer": "$A = \\frac{69}{32}$"
    }
  ],
  "g7-c2": [
    {
      "title": "Tìm hạng tử chưa biết của tỉ lệ thức",
      "problem": "Tìm $x$ biết $\\frac{x - 2}{5} = \\frac{6}{15}$.",
      "steps": [
        "Áp dụng tính chất của tỉ lệ thức: $15 \\cdot (x - 2) = 5 \\cdot 6 = 30$.",
        "Suy ra $x - 2 = 30 : 15 = 2$, nên $x = 2 + 2 = 4$.",
        "Thử lại: với $x = 4$, vế trái là $\\frac{4 - 2}{5} = \\frac{2}{5}$ và vế phải là $\\frac{6}{15} = \\frac{2}{5}$."
      ],
      "answer": "$x = 4$"
    },
    {
      "title": "Bài toán đại lượng tỉ lệ thuận",
      "problem": "Một xe máy đi đều được $135$ km trong $3$ giờ. Với cùng vận tốc, xe đi được bao nhiêu ki-lô-mét trong $5$ giờ?",
      "steps": [
        "Khi vận tốc không đổi, quãng đường $y$ tỉ lệ thuận với thời gian $x$: $y = kx$.",
        "Hệ số tỉ lệ chính là vận tốc: $k = 135 : 3 = 45$ (km/giờ).",
        "Trong $5$ giờ, xe đi được $y = 45 \\cdot 5 = 225$ (km)."
      ],
      "answer": "$225$ km"
    }
  ],
  "g7-c3": [
    {
      "title": "Trừ hai đa thức và tìm bậc",
      "problem": "Cho $A(x) = 3x^3 - 2x^2 + 4x - 1$ và $B(x) = 3x^3 + x^2 - 5x + 2$. Tính $A(x) - B(x)$ và tìm bậc của đa thức kết quả.",
      "steps": [
        "Đổi dấu tất cả các hạng tử của $B(x)$: $A(x) - B(x) = 3x^3 - 2x^2 + 4x - 1 - 3x^3 - x^2 + 5x - 2$.",
        "Thu gọn các hạng tử đồng dạng: $(3x^3 - 3x^3) + (-2x^2 - x^2) + (4x + 5x) + (-1 - 2) = -3x^2 + 9x - 3$.",
        "Hạng tử có số mũ lớn nhất với hệ số khác $0$ là $-3x^2$, nên đa thức kết quả có bậc $2$."
      ],
      "answer": "$-3x^2 + 9x - 3$, bậc $2$"
    },
    {
      "title": "Nhân và chia đa thức một biến",
      "problem": "Tính tích $(2x - 3)(x + 4)$. Chia đa thức $6x^3 - 9x^2 + 3x$ cho đơn thức $3x$ với $x \\neq 0$.",
      "steps": [
        "Nhân mỗi hạng tử của đa thức thứ nhất với từng hạng tử của đa thức thứ hai: $(2x - 3)(x + 4) = 2x \\cdot x + 2x \\cdot 4 - 3 \\cdot x - 3 \\cdot 4$.",
        "Thu gọn: $2x^2 + 8x - 3x - 12 = 2x^2 + 5x - 12$.",
        "Chia từng hạng tử cho $3x$: $(6x^3 - 9x^2 + 3x) : 3x = 2x^2 - 3x + 1$.",
        "Thử lại phép chia: $3x(2x^2 - 3x + 1) = 6x^3 - 9x^2 + 3x$."
      ],
      "answer": "Tích: $2x^2 + 5x - 12$. Thương: $2x^2 - 3x + 1$."
    }
  ],
  "g7-c4": [
    {
      "title": "Tính góc kề bù và góc đối đỉnh",
      "problem": "Hai đường thẳng $xx'$ và $yy'$ cắt nhau tại $O$. Hai góc kề bù $\\widehat{xOy}$ và $\\widehat{yOx'}$ có $\\widehat{xOy}$ lớn hơn $\\widehat{yOx'}$ là $40^\\circ$. Tính hai góc đó và góc $\\widehat{x'Oy'}$.",
      "steps": [
        "Đặt số đo của $\\widehat{yOx'}$ là $a$ (độ). Khi đó $\\widehat{xOy} = a + 40^\\circ$.",
        "Hai góc kề bù có tổng bằng $180^\\circ$: $a + (a + 40^\\circ) = 180^\\circ \\Rightarrow 2a = 140^\\circ \\Rightarrow a = 70^\\circ$.",
        "Suy ra $\\widehat{xOy} = 70^\\circ + 40^\\circ = 110^\\circ$.",
        "Góc $\\widehat{x'Oy'}$ đối đỉnh với $\\widehat{xOy}$ nên $\\widehat{x'Oy'} = 110^\\circ$."
      ],
      "answer": "$\\widehat{xOy} = 110^\\circ$, $\\widehat{yOx'} = 70^\\circ$, $\\widehat{x'Oy'} = 110^\\circ$"
    },
    {
      "title": "Nhận biết hai đường thẳng song song",
      "problem": "Đường thẳng $c$ cắt hai đường thẳng $a$ và $b$, tạo thành một cặp góc so le trong có số đo $(3x + 10)^\\circ$ và $(5x - 30)^\\circ$. Tìm $x$ để $a // b$ và tính số đo hai góc đó. Qua điểm $M$ không nằm trên $a$, vẽ được bao nhiêu đường thẳng song song với $a$?",
      "steps": [
        "Nếu một cặp góc so le trong bằng nhau thì hai đường thẳng song song: $3x + 10 = 5x - 30$.",
        "Chuyển vế: $10 + 30 = 5x - 3x \\Rightarrow 40 = 2x \\Rightarrow x = 20$.",
        "Số đo hai góc: $3 \\cdot 20 + 10 = 70^\\circ$ và $5 \\cdot 20 - 30 = 70^\\circ$. Vậy $a // b$.",
        "Theo tiên đề Euclid, qua điểm $M$ ở ngoài đường thẳng $a$ chỉ có một đường thẳng song song với $a$."
      ],
      "answer": "$x = 20$; hai góc đều bằng $70^\\circ$; chỉ có $1$ đường thẳng song song."
    }
  ],
  "g7-c5": [
    {
      "title": "Tính góc ngoài của tam giác",
      "problem": "Cho $\\triangle ABC$ có $\\widehat{A} = 48^\\circ$, $\\widehat{B} = 67^\\circ$. Trên tia đối của tia $CB$, lấy điểm $D$. Tính góc ngoài $\\widehat{ACD}$ và góc $\\widehat{ACB}$.",
      "steps": [
        "$\\widehat{ACD}$ là góc ngoài tại đỉnh $C$ của $\\triangle ABC$, bằng tổng hai góc trong không kề với nó: $\\widehat{ACD} = 48^\\circ + 67^\\circ = 115^\\circ$.",
        "Hai góc $\\widehat{ACB}$ và $\\widehat{ACD}$ kề bù nên $\\widehat{ACB} = 180^\\circ - 115^\\circ = 65^\\circ$.",
        "Kiểm tra tổng ba góc trong tam giác: $48^\\circ + 67^\\circ + 65^\\circ = 180^\\circ$."
      ],
      "answer": "$\\widehat{ACD} = 115^\\circ$, $\\widehat{ACB} = 65^\\circ$"
    },
    {
      "title": "Chứng minh hai tam giác bằng nhau",
      "problem": "Cho $\\triangle ABC$ và $\\triangle DEF$ có $AB = DE$, $AC = DF$ và $\\widehat{A} = \\widehat{D} = 50^\\circ$. Biết $BC = 7\\text{ cm}$, $\\widehat{B} = 60^\\circ$. Chứng minh $\\triangle ABC = \\triangle DEF$, rồi tính $EF$, $\\widehat{E}$ và $\\widehat{F}$.",
      "steps": [
        "Xét $\\triangle ABC$ và $\\triangle DEF$ có $AB = DE$, $\\widehat{BAC} = \\widehat{EDF}$ và $AC = DF$.",
        "Vậy $\\triangle ABC = \\triangle DEF$ theo trường hợp cạnh - góc - cạnh (c.g.c).",
        "Các cạnh và góc tương ứng bằng nhau: $EF = BC = 7\\text{ cm}$, $\\widehat{E} = \\widehat{B} = 60^\\circ$.",
        "Tổng ba góc trong $\\triangle DEF$ bằng $180^\\circ$: $\\widehat{F} = 180^\\circ - 50^\\circ - 60^\\circ = 70^\\circ$."
      ],
      "answer": "$\\triangle ABC = \\triangle DEF$ (c.g.c); $EF = 7\\text{ cm}$, $\\widehat{E} = 60^\\circ$, $\\widehat{F} = 70^\\circ$"
    },
    {
      "title": "Tìm cạnh thứ ba bằng bất đẳng thức tam giác",
      "problem": "Tam giác $MNP$ có $MN = 4\\text{ cm}$, $MP = 7\\text{ cm}$. Độ dài $NP$ tính bằng xăng-ti-mét là một số nguyên. Tìm tất cả giá trị có thể có của $NP$ và chu vi lớn nhất của tam giác.",
      "steps": [
        "Theo bất đẳng thức tam giác: $7 - 4 < NP < 7 + 4$, tức là $3 < NP < 11$.",
        "Vì độ dài $NP$ tính bằng xăng-ti-mét là số nguyên nên $NP \\in \\{4; 5; 6; 7; 8; 9; 10\\}$ (cm).",
        "Giá trị lớn nhất của $NP$ là $10\\text{ cm}$. Chu vi lớn nhất là $4 + 7 + 10 = 21\\text{ cm}$."
      ],
      "answer": "$NP \\in \\{4; 5; 6; 7; 8; 9; 10\\}$ (cm); chu vi lớn nhất $21\\text{ cm}$"
    }
  ]
};
