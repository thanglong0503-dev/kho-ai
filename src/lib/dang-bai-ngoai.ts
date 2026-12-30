// Gọi dịch vụ ngoài cho mục Đăng bài: ElevenLabs (giọng đọc) và YouTube (số liệu công khai). Chỉ chạy trên máy chủ.
// Khoá đặt trong biến môi trường của máy chủ: ELEVENLABS_API_KEY, YOUTUBE_API_KEY. Không ghi vào mã, không gửi xuống trình duyệt.
import { MODEL, THONG_SO, type GiongDoc, type SoLieu, type ThongSo } from "@/lib/dang-bai-chung";

export class LoiNgoai extends Error {}
// Khi chạy thử trên máy có thể trỏ sang máy chủ giả; bản chạy thật luôn gọi địa chỉ chính thức
const goc = (that: string) => (process.env.NODE_ENV !== "production" && process.env.DANG_BAI_API_THU) || that;

async function goi(ten: string, url: string, init: RequestInit, han = 20_000) {
  const r = await fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(han) }).catch(() => null);
  if (!r) throw new LoiNgoai(`Chưa kết nối được tới ${ten}, thử lại sau.`);
  if (r.ok) return r;
  console.error(`Đăng bài, ${ten} trả lỗi`, r.status);
  if (r.status === 401 || r.status === 403) throw new LoiNgoai(`${ten} từ chối khoá API. Kiểm tra khoá, quyền của khoá và hạn mức.`);
  if (r.status === 429) throw new LoiNgoai(`${ten} đang giới hạn lượt gọi hoặc đã hết hạn mức.`);
  if (r.status === 404) throw new LoiNgoai(`${ten} không tìm thấy mục này. Kiểm tra lại mã giọng hoặc link.`);
  throw new LoiNgoai(`${ten} báo lỗi ${r.status}, thử lại sau.`);
}

// ---- ElevenLabs ----
export type GiongEleven = { voiceId: string; ten: string; loai: string; ngheMau: string | null };
export type TinhHinhEleven = { coKhoa: boolean; daDung: number | null; hanMuc: number | null; lamMoi: number | null; ds: GiongEleven[]; conNua: boolean };
const khoaEleven = () => {
  const k = process.env.ELEVENLABS_API_KEY;
  if (!k) throw new LoiNgoai("Hub chưa có khoá ElevenLabs.");
  return { "xi-api-key": k };
};

export async function tinhHinhEleven(): Promise<TinhHinhEleven> {
  if (!process.env.ELEVENLABS_API_KEY) return { coKhoa: false, daDung: null, hanMuc: null, lamMoi: null, ds: [], conNua: false };
  const g = goc("https://api.elevenlabs.io");
  const headers = khoaEleven();
  // Khoá có thể chỉ được cấp quyền đọc giọng, không được xem hạn mức: thiếu hạn mức vẫn dùng được
  const [giong, han] = await Promise.all([
    goi("ElevenLabs", `${g}/v2/voices?page_size=100&voice_type=saved&include_total_count=false`, { headers }).then((r) => r.json()),
    goi("ElevenLabs", `${g}/v1/user/subscription`, { headers }).then((r) => r.json()).catch(() => null),
  ]);
  const so = (x: unknown) => (typeof x === "number" ? x : null);
  return {
    coKhoa: true,
    daDung: so(han?.character_count),
    hanMuc: so(han?.character_limit),
    lamMoi: so(han?.next_character_count_reset_unix),
    ds: ((giong.voices ?? []) as Record<string, unknown>[]).map((v) => ({
      voiceId: String(v.voice_id),
      ten: String(v.name),
      loai: String(v.category ?? ""),
      ngheMau: typeof v.preview_url === "string" && /^https?:\/\//.test(v.preview_url) ? v.preview_url : null,
    })),
    conNua: giong.has_more === true,
  };
}

export async function docTiengEleven(g: GiongDoc, chu: string): Promise<Buffer> {
  const TEN: Record<ThongSo, string> = { onDinh: "stability", giongGoc: "similarity_boost", phongCach: "style", tocDo: "speed" };
  const thongSo = Object.fromEntries(
    // v3 chỉ nhận độ ổn định 0; 0,5; 1
    MODEL[g.model].thongSo.map((t) => [TEN[t], t === "onDinh" && g.model === "eleven_v3" ? Math.round(g[t] * 2) / 2 : (g[t] ?? THONG_SO[t].goc)]),
  );
  const r = await goi(
    "ElevenLabs",
    `${goc("https://api.elevenlabs.io")}/v1/text-to-speech/${encodeURIComponent(g.voiceId)}?output_format=mp3_44100_128`,
    { method: "POST", headers: { ...khoaEleven(), "Content-Type": "application/json" }, body: JSON.stringify({ text: chu, model_id: g.model, language_code: "vi", voice_settings: thongSo }) },
    180_000,
  );
  const b = Buffer.from(await r.arrayBuffer());
  if (!b.length) throw new LoiNgoai("ElevenLabs trả về tệp trống, thử lại sau.");
  return b;
}

// ---- YouTube ----
async function youtube(duong: string) {
  const khoa = process.env.YOUTUBE_API_KEY;
  if (!khoa) throw new LoiNgoai("Hub chưa có khoá YouTube Data API nên chưa tự lấy số được. Bạn vẫn nhập tay được.");
  const r = await goi("YouTube", `${goc("https://www.googleapis.com")}/youtube/v3/${duong}`, { headers: { "X-Goog-Api-Key": khoa } });
  return ((await r.json()).items ?? []) as { id: string; statistics?: Record<string, string | boolean> }[];
}
const so = (x: unknown) => (x == null || !Number.isFinite(Number(x)) ? null : Number(x));

export async function soVideoYoutube(ma: string[]) {
  const kq = new Map<string, Pick<SoLieu, "xem" | "thich" | "binhLuan">>();
  for (let i = 0; i < ma.length; i += 50)
    for (const v of await youtube(`videos?part=statistics&id=${ma.slice(i, i + 50).join(",")}`))
      kq.set(v.id, { xem: so(v.statistics?.viewCount), thich: so(v.statistics?.likeCount), binhLuan: so(v.statistics?.commentCount) });
  return kq;
}
// Khoá của kết quả là @tên hoặc mã kênh, viết thường
export async function soKenhYoutube(ds: { handle?: string; id?: string }[]) {
  const kq = new Map<string, number>();
  await Promise.all(
    ds.map(async (x) => {
      const [k] = await youtube(`channels?part=statistics&${x.handle ? `forHandle=${encodeURIComponent(x.handle)}` : `id=${x.id}`}`);
      const s = k?.statistics?.hiddenSubscriberCount === true ? null : so(k?.statistics?.subscriberCount);
      if (s != null) kq.set((x.handle ?? x.id!).toLowerCase(), s);
    }),
  );
  return kq;
}
