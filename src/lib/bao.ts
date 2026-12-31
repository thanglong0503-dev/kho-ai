// Thông báo góc màn hình và hộp hỏi dùng chung cho cả Hub, thay cho alert / confirm / prompt của trình duyệt.
// Gọi được từ bất cứ đâu ở phía trình duyệt; phần hiển thị là components/ThongBao.tsx, gắn sẵn trong layout.
export type NutBao = { ten: string; lam: () => void };
export type Bao = { id: number; ok: boolean; chu: string; nut?: NutBao };
export type CauHoi = {
  tieuDe: string;
  chiTiet?: string;
  ds?: string[]; // danh sách tên sẽ bị ảnh hưởng, để người dùng soát trước khi bấm
  nut: string;
  nguyHiem?: boolean;
  o?: { nhan: string; giaTri: string; goiY?: string; batBuoc?: boolean }; // có ô nhập chữ
};
type DangHoi = CauHoi & { id: number; tra: (x: string | null) => void };
type Kho = { bao: Bao[]; hoi: DangHoi[] };

const TOI_DA = 4;
let kho: Kho = { bao: [], hoi: [] };
let dem = 0;
const nghe = new Set<() => void>();
const dat = (x: Partial<Kho>) => {
  kho = { ...kho, ...x };
  nghe.forEach((f) => f());
};

export const ngheBao = (f: () => void) => {
  nghe.add(f);
  return () => void nghe.delete(f);
};
export const docBao = () => kho;

const them = (ok: boolean, chu: string, nut?: NutBao) => {
  // Cùng một câu đang hiện thì thay bằng cái mới, không xếp chồng
  dat({ bao: [...kho.bao.filter((b) => b.chu !== chu), { id: ++dem, ok, chu, nut }].slice(-TOI_DA) });
};
export const baoXong = (chu: string, nut?: NutBao) => them(true, chu, nut);
export const baoLoi = (chu: string) => them(false, chu);
export const tatBao = (id: number) => dat({ bao: kho.bao.filter((b) => b.id !== id) });

const hoi = (c: CauHoi) =>
  new Promise<string | null>((xong) => {
    const id = ++dem;
    const tra = (x: string | null) => {
      dat({ hoi: kho.hoi.filter((h) => h.id !== id) });
      xong(x);
    };
    dat({ hoi: [...kho.hoi, { ...c, id, tra }] });
  });

// Trả true khi người dùng bấm nút đồng ý; Huỷ, Esc hay bấm ra ngoài đều là false
export const hoiXacNhan = async (c: Omit<CauHoi, "o">) => (await hoi(c)) !== null;
// Trả chữ đã nhập, hoặc null khi huỷ
export const hoiChu = (c: CauHoi & { o: NonNullable<CauHoi["o"]> }) => hoi(c);
