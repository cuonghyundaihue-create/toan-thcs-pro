// Đo mốc: node scripts/do-moc.mjs
// Mốc là 5.000 câu đã kiểm tra đúng (người dùng đồng ý ngày 25/12/2026, thay cho mốc 100 MB).
// Cách đếm: mỗi câu biên soạn sẵn tính 1. Mỗi dạng bài sinh tự động chỉ tính tối đa 10 câu,
// dù app sinh được nhiều hơn, vì đổi số trong cùng một dạng không làm kho phong phú thêm mãi.
import { createServer } from "vite";

const GOAL = 5000;
const PER_FORM = 10;
const server = await createServer({ configFile: false, appType: "custom", server: { middlewareMode: true, hmr: false, ws: false }, optimizeDeps: { noDiscovery: true }, logLevel: "error" });
try {
  const { CURATED_QUESTIONS } = await server.ssrLoadModule("/src/data/questionBank.ts");
  const { CURRICULUM_CHAPTERS } = await server.ssrLoadModule("/src/data/curriculum.ts");
  const { generateQuestion, templatesOf } = await server.ssrLoadModule("/src/engine/generator.ts");
  let forms = 0;
  let made = 0;
  for (const ch of CURRICULUM_CHAPTERS)
    for (const d of [1, 2, 3, 4])
      templatesOf(ch.id, d).forEach((_, form) => {
        const prompts = new Set();
        for (let i = 0; i < 400 && prompts.size < PER_FORM; i++) prompts.add(generateQuestion(ch.grade, ch.id, d, "mcq", form).prompt);
        forms++;
        made += prompts.size;
      });
  const total = CURATED_QUESTIONS.length + made;
  console.log(`Câu biên soạn sẵn: ${CURATED_QUESTIONS.length}`);
  console.log(`Dạng bài sinh tự động: ${forms} dạng, tính ${made} câu`);
  console.log(`Tổng: ${total} / ${GOAL} câu (${((total / GOAL) * 100).toFixed(1)}%)`);
} finally {
  await server.close();
}
