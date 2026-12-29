// Lấy phần chữ trong một tệp để tìm kiếm. Chạy trên máy chủ của Hub, không gửi nội dung đi đâu.
// Tệp có trang (slide, trang PDF, trang tính) thì các trang cách nhau bằng ký tự \f để biết chữ nằm ở trang nào.
import { strFromU8, unzipSync } from "fflate";
import { boThe, giaiMa } from "@/lib/doc-html";
import { kieuXem } from "@/lib/hien-tep";

export const TOI_DA_CHU = 150_000;
const TOI_DA_XML = 40 * 1024 * 1024;

// Bỏ ký tự điều khiển (PDF hay lẫn vào) và khoảng trắng thừa, giữ dấu ngắt trang
const gon = (s: string) =>
  s
    .replace(/[^\S\f]+/g, " ")
    .replace(/[\u0000-\u0008\u000e-\u001f\u00ad\u200b\ufeff]/g, "")
    .normalize("NFC")
    .trim();
const soTrong = (s: string) => Number(s.match(/(\d+)\.xml$/)?.[1] ?? 0);

// Chỉ giải nén các phần XML cần đọc, bỏ qua ảnh và video trong tệp
function giaiNen(buf: Uint8Array, can: RegExp) {
  let tong = 0;
  const z = unzipSync(buf, { filter: (f) => can.test(f.name) && (tong += f.originalSize) <= TOI_DA_XML });
  return Object.entries(z)
    .sort(([a], [b]) => soTrong(a) - soTrong(b))
    .map(([, nd]) => strFromU8(nd));
}
// Chữ nằm trong thẻ <x:t>; hết đoạn, xuống dòng hay tab thì chèn khoảng trắng
const chuXml = (xml: string) =>
  [...xml.matchAll(/<(?:[aw]:)?t(?:\s[^>]*)?>([^<]*)<\/(?:[aw]:)?t>|<\/(?:[aw]:p|si|is)>|<(?:[aw]:br|w:tab)\b/g)].map((m) => (m[1] === undefined ? " " : giaiMa(m[1]))).join("");

function chuBangTinhSoan(nd: { sheets?: { name?: string; celldata?: { v?: { v?: unknown; m?: unknown } | null }[] }[] }) {
  return (nd.sheets ?? []).map((t) => [t.name, ...(t.celldata ?? []).map((o) => o.v?.m ?? o.v?.v)].filter((x) => x != null && x !== "").join(" ")).join("\f");
}

export async function docChu(loai: string, buf: Buffer): Promise<string> {
  const kieu = kieuXem(loai);
  let chu = "";
  if (kieu === "ppt") chu = giaiNen(buf, /^ppt\/slides\/slide\d+\.xml$/).map(chuXml).join("\f");
  else if (kieu === "word") chu = giaiNen(buf, /^word\/(document|footnotes)\.xml$/).map(chuXml).join(" ");
  else if (kieu === "excel") {
    const ten = giaiNen(buf, /^xl\/workbook\.xml$/).flatMap((x) => [...x.matchAll(/<(?:\w+:)?sheet\s[^>]*?name="([^"]*)"/g)].map((m) => giaiMa(m[1])));
    chu = [ten.join(" "), ...giaiNen(buf, /^xl\/(sharedStrings|worksheets\/sheet\d+)\.xml$/).map(chuXml)].join(" ");
  } else if (loai === "hdoc") chu = boThe(String((JSON.parse(buf.toString("utf8")) as { html?: string }).html ?? ""));
  else if (loai === "hsheet") chu = chuBangTinhSoan(JSON.parse(buf.toString("utf8")));
  else if (loai === "html" || loai === "htm") chu = boThe(buf.toString("utf8").replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/gi, " "));
  else if (["txt", "md", "csv", "json"].includes(loai)) chu = buf.toString("utf8", 0, TOI_DA_CHU * 4);
  else if (loai === "pdf") {
    const { extractText, getDocumentProxy } = await import("unpdf");
    const pdf = await getDocumentProxy(new Uint8Array(buf));
    try {
      chu = (await extractText(pdf, { mergePages: false })).text.join("\f");
    } finally {
      await pdf.loadingTask.destroy();
    }
  }
  return gon(chu).slice(0, TOI_DA_CHU);
}
