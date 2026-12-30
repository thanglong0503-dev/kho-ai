// Tải tệp lên kho (chạy trên trình duyệt): chia tệp thành phần 4 MB, gửi lần lượt, phần nào rớt mạng thì tự gửi lại.
import { TOI_DA_MB } from "@/lib/hien-tep";

const PHAN = 4 * 1024 * 1024;
const THU_LAI = 3;
type NoiLuu = Record<string, string | number | null>;

class LoiMayChu extends Error {}

async function gui(url: string, init: RequestInit) {
  for (let lan = 1; ; lan++) {
    try {
      const r = await fetch(url, { method: "POST", ...init });
      if (r.ok) return;
      const kq = (await r.json().catch(() => ({}))) as { loi?: string };
      const thongBao = kq.loi ?? (r.status === 401 ? "Phiên đăng nhập đã hết, hãy đăng nhập lại." : `Máy chủ báo lỗi ${r.status}, thử lại sau.`);
      // Lỗi do yêu cầu sai thì gửi lại cũng vậy; lỗi 5xx thì thử lại
      if (r.status < 500 || lan >= THU_LAI) throw new LoiMayChu(thongBao);
    } catch (e) {
      if (e instanceof LoiMayChu) throw e;
      if (lan >= THU_LAI) throw new Error("Mất kết nối khi đang tải lên, kiểm tra mạng rồi thử lại.");
    }
    await new Promise((x) => setTimeout(x, lan * 1000));
  }
}

// Trả về số tệp đã lưu; tienDo nhận phần trăm của cả lượt. Lỗi thì ném ra lời báo tiếng Việt.
export async function taiLen(ds: File[], noi: NoiLuu, tienDo: (phanTram: number) => void, noiNhan = "/quan-ly/tai-len") {
  const rong = ds.find((t) => !t.size);
  if (rong) throw new Error(`Tệp "${rong.name}" đang trống.`);
  const qua = ds.find((t) => t.size > TOI_DA_MB * 1024 * 1024);
  if (qua) throw new Error(`Tệp "${qua.name}" lớn hơn ${TOI_DA_MB} MB.`);
  const tong = ds.reduce((s, t) => s + t.size, 0);
  let xong = 0;
  tienDo(0);
  for (const [i, t] of ds.entries()) {
    try {
      const ma = Array.from(crypto.getRandomValues(new Uint8Array(16)), (x) => x.toString(16).padStart(2, "0")).join("");
      for (let tu = 0; tu < t.size; tu += PHAN) {
        const phan = t.slice(tu, tu + PHAN);
        await gui(`/quan-ly/tai-len/phan?ma=${ma}&tu=${tu}`, { body: phan, headers: { "Content-Type": "application/octet-stream" } });
        xong += phan.size;
        tienDo(Math.min(99, Math.round((xong / tong) * 100)));
      }
      await gui(noiNhan, { headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ma, ten: t.name, kichThuoc: t.size, ...noi }) });
    } catch (e) {
      const chu = e instanceof Error ? e.message : "Tải lên chưa được, thử lại sau.";
      throw new Error(i ? `${chu} (Đã lưu ${i}/${ds.length} tệp trước đó.)` : chu);
    }
  }
  return ds.length;
}
