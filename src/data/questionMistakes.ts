/**
 * Lỗi hay mắc ở từng câu biên soạn sẵn.
 * Trắc nghiệm: lý do cho mỗi phương án sai, theo đúng thứ tự phương án (null = phương án đúng).
 * Điền đáp số: [đáp số sai, lý do].
 */
import bankMistakes from "./bankMistakes.json";

const t = String.raw;

export const OPTION_MISTAKES: Record<string, (string | null)[]> = {
  "q-g6c1-1": [t`Bạn đã nhân cơ số với số mũ. $2^5$ là tích của năm thừa số $2$.`, t`Bạn mới nhân bốn thừa số $2$, đó là $2^4$.`, null, t`Bạn đã nhân dư một thừa số $2$, đó là $2^6$.`],
  "q-g6c1-3": [t`Kiểm tra lại phép tính: $9 \cdot 4 = 36$ và $8 \cdot 3 = 24$.`, null, t`$2^3 = 8$, không phải $2 \cdot 3 = 6$.`, t`$24$ mới là phần bị trừ $2^3 \cdot 3$. Còn phải lấy $36$ trừ đi nó.`],
  "q-g6c2-1": [null, t`Hai số cùng dấu âm thì cộng hai giá trị tuyệt đối, không trừ.`, t`Hai số cùng âm thì cộng hai giá trị tuyệt đối rồi đặt dấu trừ, không lấy hiệu.`, t`Tổng của hai số âm phải là số âm.`],
  "q-g6c2-3": [null, t`Bạn mới tính một tích. Có hai tích $-60$ cộng với nhau.`, t`Hai tích cùng bằng $-60$ nên cộng lại, không triệt tiêu nhau.`, t`Số âm nhân số dương ra số âm.`],
  "q-g6c3-1": [t`Cả tử và mẫu cùng chia cho $6$: $18 : 6 = 3$ và $24 : 6 = 4$.`, null, t`$\frac{6}{8}$ bằng phân số đã cho nhưng còn rút gọn được cho $2$.`, t`$\frac{9}{12}$ bằng phân số đã cho nhưng còn rút gọn được cho $3$.`],
  "q-g6c3-3": [t`Lấy $60 : 4 \cdot 3$, hãy tính lại từng bước.`, t`$40$ là $\frac{2}{3}$ của $60$, không phải $\frac{3}{4}$.`, null, t`$48$ là $\frac{4}{5}$ của $60$, không phải $\frac{3}{4}$.`],
  "q-g6c4-1": [t`Trung điểm chia đoạn thẳng làm hai phần bằng nhau: lấy $14 : 2$ và tính lại.`, null, t`$14$ cm là cả đoạn $AB$. $MA$ chỉ bằng một nửa.`, t`Bạn đã nhân đôi. $M$ là trung điểm nên phải chia đôi.`],
  "q-g6c4-3": [t`Góc nhọn nhỏ hơn $90^\circ$, còn $125^\circ$ lớn hơn $90^\circ$.`, t`Góc vuông có số đo đúng bằng $90^\circ$.`, null, t`Góc bẹt có số đo đúng bằng $180^\circ$.`],
  "q-g6c5-1": [t`Xúc xắc có mặt 1 chấm nên sự kiện này có thể xảy ra.`, t`Các mặt 2, 4, 6 chấm là mặt chẵn nên sự kiện này có thể xảy ra.`, null, t`Xúc xắc có mặt 6 chấm nên sự kiện này có thể xảy ra.`],
  "q-g6c5-3": [t`$0,4$ là xác suất thực nghiệm lấy được bóng đỏ ($8$ lần trong $20$ lần).`, t`Có hai màu không có nghĩa là mỗi màu $0,5$. Phải lấy số lần thấy bóng xanh chia cho tổng số lần.`, null, t`Lấy $12$ chia cho $20$, không phải chia cho số khác.`],
  "q-g7c1-1": [t`Căn bậc hai số học là số không âm.`, null, t`$\pm 9$ là các căn bậc hai của $81$. Căn bậc hai số học chỉ lấy số không âm.`, t`Cần tìm số không âm có bình phương bằng $81$, không phải chính số $81$.`],
  "q-g7c1-3": [t`Tích của các số khác $0$ thì khác $0$.`, null, t`Cả hai lũy thừa đều có số mũ $3$: $\left(\frac{1}{2} \cdot 2\right)^3$.`, t`Bạn mới tính $2^3$. Còn phải nhân với $\left(\frac{1}{2}\right)^3 = \frac{1}{8}$.`],
  "q-g7c2-1": [t`Dùng $x \cdot 3 = 6 \cdot 5$. Tỉ lệ thức không giữ nguyên hiệu.`, null, t`Dùng $x \cdot 3 = 6 \cdot 5$ rồi chia cho $3$.`, t`Từ $3x = 30$ phải chia cho $3$, không chia cho $2$.`],
  "q-g7c2-3": [t`$6$ là giá trị của $x$. Đề hỏi $y$.`, t`Hệ số chung là $21 : 7 = 3$, không phải $2$.`, null, t`Hệ số chung là $21 : (2 + 5) = 3$, rồi nhân với $5$.`],
  "q-g7c3-1": [t`$1$ là số mũ của hạng tử $7x$. Bậc là số mũ cao nhất.`, t`$2$ là số mũ của hạng tử $-5x^2$. Bậc là số mũ cao nhất.`, t`$3$ là hệ số của $x^4$. Bậc là số mũ, không phải hệ số.`, null],
  "q-g7c3-3": [null, t`Từ $4x = -12$ phải chia $-12$ cho $4$.`, t`Khi chuyển $12$ sang vế phải phải đổi dấu: $4x = -12$.`, t`$4$ là hệ số của $x$. Nghiệm là giá trị làm $4x + 12 = 0$.`],
  "q-g7c4-1": [t`$90^\circ$ là tổng hai góc phụ nhau.`, t`Hai góc kề bù ghép lại thành góc bẹt.`, null, t`$360^\circ$ là cả vòng quanh một điểm. Hai góc kề bù chỉ ghép thành góc bẹt.`],
  "q-g7c4-3": [t`Bạn lấy $90^\circ$ trừ đi. Hai góc so le trong bằng nhau, không phụ nhau.`, null, t`$108^\circ$ là góc trong cùng phía với góc đã cho. Hai góc so le trong thì bằng nhau.`, t`Bạn đã nhân đôi. Hai góc so le trong thì bằng nhau.`],
  "q-g7c5-1": [t`$60^\circ$ là góc $B$. Lấy $180^\circ$ trừ tổng hai góc đã biết.`, null, t`Kiểm tra lại phép trừ $180^\circ - 110^\circ$.`, t`Tổng ba góc là $180^\circ$. Lấy $180^\circ - 50^\circ - 60^\circ$.`],
  "q-g7c5-3": [t`$2 + 3 = 5$ nên ba điểm thẳng hàng. Tổng hai cạnh phải lớn hơn cạnh thứ ba.`, null, t`$1 + 2 < 4$ nên không tạo được tam giác.`, t`$4 + 5 < 10$ nên không tạo được tam giác.`],
  "q-g8c1-1": [t`Thiếu hạng tử $2ab$: $(a + b)^2 = a^2 + 2ab + b^2$.`, t`Hạng tử giữa là $2 \cdot x \cdot 3 = 6x$, không phải $3x$.`, null, t`Bình phương của một tổng thì hạng tử giữa mang dấu cộng.`],
  "q-g8c1-3": [t`$(x - 4)^2 = x^2 - 8x + 16$, đây là bình phương của một hiệu.`, t`$(x + 4)^2 = x^2 + 8x + 16$, đây là bình phương của một tổng.`, null, t`Nhân ra được $x^2 - 6x - 16$, dư hạng tử $-6x$.`],
  "q-g8c2-1": [t`$x = -1$ làm tử bằng $0$, phân thức vẫn xác định. Điều kiện xét ở mẫu.`, null, t`Mẫu $x - 5 = 0$ khi $x = 5$, chú ý dấu.`, t`Tại $x = 0$ mẫu bằng $-5 \neq 0$ nên phân thức vẫn xác định.`],
  "q-g8c2-3": [null, t`Phần số là $\frac{6}{9} = \frac{2}{3}$, bạn đã đảo ngược.`, t`$x^2 : x = x$ còn trên tử, $y^2 : y = y$ còn dưới mẫu.`, t`Phần chữ chưa triệt tiêu hết: còn $x$ trên tử và $y$ dưới mẫu.`],
  "q-g8c3-1": [t`$-5$ là tung độ gốc $b$. Hệ số góc là số nhân với $x$.`, null, t`$5$ không phải hệ số của $x$. Hệ số góc là số nhân với $x$.`, t`Giữ nguyên dấu của hệ số đứng trước $x$.`],
  "q-g8c3-3": [t`Hệ số góc $-2 \neq 2$ nên hai đường thẳng cắt nhau.`, null, t`Hệ số góc $1 \neq 2$ nên hai đường thẳng cắt nhau.`, t`Hai đường thẳng này trùng nhau. Song song cần tung độ gốc khác nhau.`],
  "q-g8c4-1": [t`$180^\circ$ là tổng ba góc của tam giác.`, t`Một đường chéo chia tứ giác thành hai tam giác: $2 \cdot 180^\circ$.`, null, t`$540^\circ$ là tổng các góc của ngũ giác.`],
  "q-g8c4-3": [t`$6$ là độ dài $MB$. Dùng $\frac{AM}{MB} = \frac{AN}{NC}$.`, null, t`$9$ là độ dài $AB$. Dùng $\frac{AM}{MB} = \frac{AN}{NC}$.`, t`$12$ là độ dài $AC$. Đề hỏi $NC = AC - AN$.`],
  "q-g8c5-1": [null, t`Dùng định lý Pythagore: $\sqrt{5^2 + 12^2}$.`, t`Dùng định lý Pythagore: $\sqrt{5^2 + 12^2} = \sqrt{169}$.`, t`Bạn đã cộng hai cạnh. Phải cộng bình phương rồi lấy căn.`],
  "q-g8c5-3": [t`$\frac{1}{3}$ là tỉ số độ dài. Tỉ số diện tích bằng bình phương tỉ số đồng dạng.`, t`Phải bình phương $\frac{1}{3}$, không nhân đôi mẫu.`, null, t`Phải bình phương $\frac{1}{3}$, không nghịch đảo.`],
  "q-g9c1-1": [null, t`Bạn đã đổi chỗ $x$ và $y$: thử lại thấy $2 - 3 = -1 \neq 1$.`, t`Đúng phương trình đầu nhưng $4 - 1 = 3 \neq 1$.`, t`Đúng phương trình đầu nhưng $1 - 4 = -3 \neq 1$.`],
  "q-g9c1-3": [t`$5$ là tổng $x + y$. Đề hỏi tích $x \cdot y$.`, null, t`$8$ là vế phải của phương trình đầu. Hãy giải ra $x$, $y$ rồi nhân.`, t`Trừ hai phương trình được $x = 3$, suy ra $y = 2$. Bạn mới bình phương $x$.`],
  "q-g9c2-1": [t`Tại $x = 4$ ta có $\sqrt{0} = 0$ vẫn xác định, nên phải lấy cả dấu bằng.`, null, t`Biểu thức dưới căn phải không âm: $x - 4 \ge 0$. Bạn đã ngược chiều.`, t`Điều kiện "khác" dùng cho mẫu. Dưới căn bậc hai phải không âm.`],
  "q-g9c2-3": [null, t`$\sqrt{48} = 4\sqrt{3}$. Tính lại $2\sqrt{3} + 3\sqrt{3} - 4\sqrt{3}$.`, t`$3\sqrt{3}$ mới là $\sqrt{27}$. Còn $2\sqrt{3}$ và $-4\sqrt{3}$.`, t`$2 + 3 - 4 = 1$, không phải $0$.`],
  "q-g9c3-1": [t`Tại $x = 1$ thì $y = 2 \cdot 1^2 = 2$.`, t`Bạn quên nhân với $2$: tại $x = 2$ thì $y = 2 \cdot 4 = 8$.`, null, t`Bình phương của $-1$ là $1$ nên $y = 2$, không âm.`],
  "q-g9c3-3": [t`Tổng hai nghiệm là $-\frac{b}{a}$, nhớ đổi dấu: $-(-8) = 8$.`, null, t`Tích hai nghiệm là $\frac{c}{a} = 15$, giữ nguyên dấu.`, t`Bạn đã đổi chỗ tổng và tích.`],
  "q-g9c4-1": [null, t`$\frac{\sqrt{2}}{2}$ là $\sin 45^\circ$.`, t`$\frac{\sqrt{3}}{2}$ là $\sin 60^\circ$ (cũng là $\cos 30^\circ$).`, t`$1$ là $\sin 90^\circ$.`],
  "q-g9c4-3": [null, t`$0,75 = \frac{AB}{AC}$. Côsin là cạnh kề chia cạnh huyền.`, t`$0,8 = \frac{AC}{BC}$ là $\sin B$. Cạnh kề góc $B$ là $AB$.`, t`Côsin của góc nhọn luôn nhỏ hơn $1$.`],
  "q-g9c5-1": [t`Góc nội tiếp bằng nửa số đo cung bị chắn. Nửa đường tròn là $180^\circ$.`, t`Góc nội tiếp bằng nửa số đo cung bị chắn: $180^\circ : 2$.`, null, t`$180^\circ$ là số đo cung. Góc nội tiếp bằng một nửa.`],
  "q-g9c5-3": [t`Góc nội tiếp bằng nửa góc ở tâm cùng chắn cung: $110^\circ : 2$.`, null, t`$70^\circ = 180^\circ - 110^\circ$. Góc nội tiếp bằng nửa góc ở tâm, không bù với nó.`, t`$110^\circ$ là góc ở tâm. Góc nội tiếp cùng chắn cung bằng một nửa.`]
};

export const NUMBER_MISTAKES: Record<string, [number, string][]> = {
  "q-g6c1-2": [[15, t`$15 = 3 \cdot 5$ nên là hợp số.`], [21, t`$21 = 3 \cdot 7$ nên là hợp số.`], [27, t`$27 = 3 \cdot 9$ nên là hợp số.`]],
  "q-g6c1-4": [[72, t`$72$ là BCNN. ƯCLN lấy thừa số chung với số mũ nhỏ nhất.`], [6, t`$6$ là ước chung nhưng chưa lớn nhất.`], [4, t`$4$ là ước chung nhưng chưa lớn nhất, còn thừa số chung $3$.`]],
  "q-g6c2-2": [[-2026, t`Số đối của một số âm là số dương.`]],
  "q-g6c2-4": [[23, t`Chuyển $18$ sang vế phải phải đổi dấu: $x = 5 - 18$.`], [13, t`$5 - 18$ là số âm.`]],
  "q-g6c3-2": [[1 / 3, t`Không cộng tử với tử, mẫu với mẫu. Phải quy đồng mẫu trước.`], [0.5, t`Khi quy đồng, $\frac{2}{5} = \frac{4}{10}$, phải nhân cả tử.`]],
  "q-g6c3-4": [[0.45, t`Còn phải nhân với $100$ để ra phần trăm.`], [55, t`$55\%$ là tỉ lệ học sinh không phải học sinh giỏi.`], [18, t`$18$ là số học sinh. Tính $18 : 40 \cdot 100$.`]],
  "q-g6c4-2": [[96, t`Bạn quên chia $2$: diện tích hình thoi bằng nửa tích hai đường chéo.`], [20, t`Bạn đã cộng hai đường chéo. Phải nhân rồi chia $2$.`]],
  "q-g6c4-4": [[24, t`Đó mới là nửa chu vi. Còn phải nhân $2$.`], [135, t`$135$ là diện tích. Chu vi bằng $2 \cdot (15 + 9)$.`]],
  "q-g6c5-2": [[18, t`$18$ là số lần ngửa. Số lần sấp là phần còn lại.`], [58, t`Phải lấy tổng số lần trừ đi số lần ngửa.`]],
  "q-g6c5-4": [[34, t`Đó là tổng điểm. Còn phải chia cho $4$ bài.`], [8, t`Tổng là $34$ điểm, chia $4$ được số thập phân.`], [9, t`Không làm tròn: $34 : 4$ ra số thập phân.`]],
  "q-g7c1-2": [[-5, t`$|-7,5| = 7,5$, giá trị tuyệt đối không âm.`], [5, t`$|-7,5| = 7,5$ rồi cộng thêm $2,5$, không trừ.`]],
  "q-g7c1-4": [[19, t`Trước $\sqrt{25}$ là dấu trừ.`], [14, t`Còn phải trừ $\sqrt{25} = 5$.`], [75, t`Phải lấy căn từng số trước khi cộng trừ.`]],
  "q-g7c2-2": [[0.75, t`$y = kx$ nên phải nhân, không chia.`], [7, t`$y = kx$ nên phải nhân, không cộng.`]],
  "q-g7c2-4": [[9, t`Nhiều máy hơn thì thời gian ít hơn: đây là tỉ lệ nghịch.`], [48, t`$48$ là tích số máy và số giờ. Còn phải chia cho $12$ máy.`]],
  "q-g7c3-2": [[15, t`$-3x$ tại $x = 2$ bằng $-6$, bạn đã cộng.`], [11, t`Chỉ bình phương $x$ rồi mới nhân $2$: $2 \cdot 2^2 = 8$.`], [2, t`Bạn quên cộng hạng tử tự do $1$.`]],
  "q-g7c3-4": [[5, t`Chưa sắp xếp theo lũy thừa giảm dần. Hạng tử bậc cao nhất là $-7x^3$.`], [7, t`Bạn quên dấu trừ trước $7x^3$.`], [3, t`$3$ là bậc của đa thức. Đề hỏi hệ số.`]],
  "q-g7c4-2": [[122, t`$122^\circ$ là góc kề bù. Hai góc đối đỉnh thì bằng nhau.`], [32, t`Hai góc đối đỉnh bằng nhau, không phụ nhau.`]],
  "q-g7c4-4": [[136, t`Tia phân giác chia góc thành hai phần bằng nhau, còn phải chia $2$.`], [272, t`Phải chia đôi góc, không nhân đôi.`], [44, t`$44^\circ$ là góc kề bù với góc $xOy$.`]],
  "q-g7c5-2": [[180, t`$180^\circ$ là tổng ba góc. Chia đều cho $3$.`], [90, t`Chia $180^\circ$ cho $3$ góc bằng nhau, không phải cho $2$.`]],
  "q-g7c5-4": [[5, t`$5$ cm là $GM$. $AG = \frac{2}{3}AM$.`], [7.5, t`Trọng tâm không phải trung điểm của $AM$: $AG = \frac{2}{3}AM$.`]],
  "q-g8c1-2": [[4, t`$51^2 - 49^2 \neq (51 - 49)^2$. Dùng $(51 - 49)(51 + 49)$.`], [2, t`Còn phải nhân với $51 + 49$.`], [100, t`Còn phải nhân với $51 - 49 = 2$.`]],
  "q-g8c1-4": [[100, t`Còn phải bình phương: $(102 - 2)^2$.`], [200, t`$100^2 = 100 \cdot 100$, không phải $100 \cdot 2$.`], [10816, t`$x^2 - 4x + 4 = (x - 2)^2$, không phải $(x + 2)^2$.`]],
  "q-g8c2-2": [[8, t`Rút gọn được $x + 1$, không phải $x - 1$.`], [80, t`Đó mới là tử số. Còn phải chia cho $x - 1 = 8$.`]],
  "q-g8c2-4": [[200, t`Hãy rút gọn trước: $\frac{2x + 6}{x + 3} = \frac{2(x + 3)}{x + 3}$.`], [103, t`$103$ là mẫu số. Rút gọn $\frac{2(x + 3)}{x + 3}$.`]],
  "q-g8c3-2": [[-3, t`Chuyển $-15$ sang vế phải phải đổi dấu thành $15$.`], [10, t`$5x = 15$ thì chia cho $5$, không trừ $5$.`], [15, t`Còn phải chia cho hệ số $5$.`]],
  "q-g8c3-4": [[-8, t`$-8$ là tung độ giao điểm với trục $Oy$. Với trục $Ox$ cho $y = 0$.`], [-2, t`$4x - 8 = 0$ nên $4x = 8$, chú ý dấu.`], [8, t`Còn phải chia $8$ cho hệ số $4$.`]],
  "q-g8c4-2": [[36, t`Đường trung bình bằng nửa cạnh đáy, không gấp đôi.`], [18, t`$18$ cm là cạnh đáy. Đường trung bình bằng một nửa.`], [6, t`Đường trung bình bằng $\frac{1}{2}$ cạnh đáy, không phải $\frac{1}{3}$.`]],
  "q-g8c4-4": [[260, t`Đó là tổng ba góc đã biết. Lấy $360^\circ$ trừ đi.`], [80, t`Tổng bốn góc là $360^\circ$. Kiểm tra lại phép tính.`]],
  "q-g8c5-2": [[9, t`$\triangle ABC$ là tam giác lớn hơn: chu vi $ABC$ bằng $2$ lần chu vi $DEF$.`], [72, t`Tỉ số chu vi bằng tỉ số đồng dạng. Bình phương chỉ dùng cho diện tích.`]],
  "q-g8c5-4": [[2, t`Phải trừ bình phương: $5^2 - 3^2$ rồi lấy căn.`], [16, t`$16$ là bình phương độ cao. Còn phải lấy căn.`], [8, t`Dùng định lý Pythagore, không cộng hai độ dài.`]],
  "q-g9c1-2": [[16, t`Chuyển $6$ sang vế phải phải đổi dấu: $y = 10 - 6$.`], [8, t`Phải thay $x = 2$ vào $3x$ được $6$, không phải $2$.`], [-4, t`$y = 10 - 6$ là số dương.`]],
  "q-g9c1-4": [[2, t`$2$ là giá trị của $y$. Đề hỏi $x$.`], [12, t`Cộng hai phương trình được $4x = 12$, còn phải chia cho $4$.`], [6, t`Cộng hai phương trình được $4x = 12$, không phải $2x$.`]],
  "q-g9c2-2": [[13, t`$\sqrt[3]{27} = 3$ vì $3^3 = 27$, không phải $27 : 3$.`], [11, t`$\sqrt{16} = 4$, không phải $16 : 2$.`]],
  "q-g9c2-4": [[2, t`Phải bình phương vế phải: $2x + 1 = 25$.`], [24, t`$2x = 24$, còn phải chia cho $2$.`], [13, t`Chuyển $1$ sang vế phải phải đổi dấu: $2x = 25 - 1$.`]],
  "q-g9c3-2": [[56, t`$\Delta = b^2 - 4ac$, trước $4ac$ là dấu trừ.`], [4, t`$4$ là $\Delta'$. Đề hỏi $\Delta = b^2 - 4ac$.`], [-56, t`$(-6)^2 = 36$, là số dương.`], [31, t`Bạn quên nhân $4$ trong $4ac$.`]],
  "q-g9c3-4": [[25, t`Còn phải trừ $2x_1x_2 = 8$.`], [33, t`$x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1x_2$, trước $2x_1x_2$ là dấu trừ.`], [21, t`Phải trừ $2x_1x_2$, không phải $x_1x_2$.`]],
  "q-g9c4-2": [[2, t`$\sin^2\alpha + \cos^2\alpha = 1$, không phải $2$.`], [25, t`Dùng công thức $\sin^2\alpha + \cos^2\alpha = 1$ với mọi góc nhọn.`]],
  "q-g9c4-4": [[1, t`Mỗi giá trị bằng $1$, còn phải cộng lại.`], [90, t`Cần cộng giá trị tang và côtang, không cộng số đo góc.`]],
  "q-g9c5-2": [[85, t`Hai góc đối của tứ giác nội tiếp bù nhau, không bằng nhau.`], [5, t`Hai góc đối bù nhau: $180^\circ - 85^\circ$, không phải $90^\circ - 85^\circ$.`], [275, t`Hai góc đối có tổng $180^\circ$, không phải $360^\circ$.`]],
  "q-g9c5-4": [[5, t`Độ dài đường tròn là $2\pi R$, bạn quên nhân $2$.`], [25, t`$\pi R^2$ là diện tích. Độ dài đường tròn là $2\pi R$.`]]
};

/** Lỗi hay mắc cho các câu kho bổ sung trong src/data/bank (từ v1.0.13), cùng quy ước với hai bảng trên. */
export const BANK_OPTION_MISTAKES = bankMistakes.option as Record<string, (string | null)[]>;
export const BANK_NUMBER_MISTAKES = bankMistakes.number as unknown as Record<string, [number, string][]>;
