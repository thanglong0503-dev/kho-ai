// Công cụ nhỏ đọc HTML và RSS, dùng chung cho Tin AI và Radar đối thủ
const THUC_THE: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—", hellip: "…", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“" };
// Một số báo mã hóa chữ có dấu thành &agrave; &acirc;... : ghép chữ cái với dấu tương ứng
const DAU: Record<string, string> = { grave: "̀", acute: "́", circ: "̂", tilde: "̃", uml: "̈" };
for (const c of "aeiouyAEIOUY") for (const [ten, dau] of Object.entries(DAU)) THUC_THE[c + ten] = (c + dau).normalize("NFC");
export function giaiMa(s: string) {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => THUC_THE[n] ?? THUC_THE[n.toLowerCase()] ?? m);
}
export const boThe = (s: string) => giaiMa(giaiMa(s).replace(/<[^>]+>/g, " ")).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
// Nội dung của thẻ đầu tiên tên `the` trong đoạn HTML/XML
export const layThe = (khoi: string, the: string) => khoi.match(new RegExp(`<${the}(?:\\s[^>]*)?>([\\s\\S]*?)</${the}>`, "i"))?.[1] ?? "";
