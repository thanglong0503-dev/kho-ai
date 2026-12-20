// Tin nhanh về AI: đọc RSS của báo trong nước và trang công nghệ quốc tế, lưu đệm phía máy chủ, làm mới mỗi giờ.
// Chỉ lấy tiêu đề, vài dòng tóm tắt và đường dẫn về bài gốc.
import { cacheLife } from "next/cache";
import { boThe, giaiMa, layThe } from "@/lib/doc-html";

export type TinAI = { tieuDe: string; link: string; nguon: string; ngay: string; tomTat: string; tiengViet: boolean };

type NguonTin = { ten: string; url: string; tiengViet: boolean; locAI: boolean };
const NGUON: NguonTin[] = [
  { ten: "Genk", url: "https://genk.vn/rss/ai.rss", tiengViet: true, locAI: false },
  { ten: "VnExpress", url: "https://vnexpress.net/rss/khoa-hoc-cong-nghe.rss", tiengViet: true, locAI: true },
  { ten: "Tuổi Trẻ", url: "https://tuoitre.vn/rss/cong-nghe.rss", tiengViet: true, locAI: true },
  { ten: "Thanh Niên", url: "https://thanhnien.vn/rss/cong-nghe.rss", tiengViet: true, locAI: true },
  { ten: "Vietnamnet", url: "https://vietnamnet.vn/cong-nghe.rss", tiengViet: true, locAI: true },
  { ten: "TechCrunch", url: "https://techcrunch.com/category/artificial-intelligence/feed/", tiengViet: false, locAI: false },
  { ten: "The Verge", url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml", tiengViet: false, locAI: false },
  { ten: "OpenAI", url: "https://openai.com/news/rss.xml", tiengViet: false, locAI: false },
  { ten: "Google AI", url: "https://blog.google/innovation-and-ai/technology/ai/rss/", tiengViet: false, locAI: false },
  { ten: "Hugging Face", url: "https://huggingface.co/blog/feed.xml", tiengViet: false, locAI: false },
];

// Báo tổng hợp công nghệ: chỉ giữ bài nói về AI
const TU_KHOA_AI =
  /(\bAI\b|trí tuệ nhân tạo|ChatGPT|OpenAI|Gemini|Claude|Anthropic|Copilot|Grok|DeepSeek|Nvidia|chatbot|\bLLM\b|mô hình ngôn ngữ|học máy|robot|deepfake|Sora|Midjourney|Perplexity|Qwen|Llama)/i;

function catNgan(s: string, toiDa = 220) {
  if (s.length <= toiDa) return s;
  const c = s.slice(0, toiDa);
  return c.slice(0, c.lastIndexOf(" ")) + "…";
}

async function docNguon(n: NguonTin): Promise<TinAI[]> {
  try {
    const r = await fetch(n.url, {
      headers: { "User-Agent": "DigitalBusinessHub/1.0" },
      signal: AbortSignal.timeout(10000),
    });
    if (!r.ok) return [];
    const xml = await r.text();
    const khoi = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) ?? xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) ?? [];
    return khoi.slice(0, 40).flatMap((k) => {
      const tieuDe = boThe(layThe(k, "title"));
      const link = giaiMa(layThe(k, "link")).trim() || (k.match(/<link[^>]*href="([^"]+)"/i)?.[1] ?? "");
      const ngayTho = layThe(k, "pubDate") || layThe(k, "published") || layThe(k, "updated") || layThe(k, "dc:date");
      const ngay = new Date(giaiMa(ngayTho).trim());
      const tomTat = catNgan(boThe(layThe(k, "description") || layThe(k, "summary") || layThe(k, "content")));
      if (!tieuDe || !link.startsWith("http") || isNaN(+ngay)) return [];
      if (n.locAI && !TU_KHOA_AI.test(`${tieuDe} ${tomTat}`)) return [];
      return [{ tieuDe, link, nguon: n.ten, ngay: ngay.toISOString(), tomTat, tiengViet: n.tiengViet }];
    });
  } catch {
    return [];
  }
}

export async function layTinAI(): Promise<{ tin: TinAI[]; luc: string }> {
  "use cache";
  cacheLife("hours");
  const tatCa = (await Promise.all(NGUON.map(docNguon))).flat();
  // Bỏ tin trùng đường dẫn, chỉ giữ 4 ngày gần nhất, mới nhất lên đầu
  const tuNgay = Date.now() - 4 * 86400000;
  const daCo = new Set<string>();
  const tin = tatCa
    .filter((t) => +new Date(t.ngay) >= tuNgay && !daCo.has(t.link) && daCo.add(t.link))
    .sort((a, b) => b.ngay.localeCompare(a.ngay))
    .slice(0, 120);
  return { tin, luc: new Date().toISOString() };
}
