// Kiểu và hàm thuần của Quy trình, dùng chung cho máy chủ và trình duyệt

// sau: các bước phải xong trước bước này (mũi tên đi vào). duyet: người duyệt xong mới được làm bước kế.
export type Buoc = { id: string; ten: string; agent: string; sau: string[]; duyet: boolean; huongDan: string; x: number; y: number };
export type QuyTrinh = { id: string; ten: string; moTa: string; buoc: Buoc[]; ngay: number };

// Thứ tự làm: bước nào hết bước phải chờ thì làm trước; cùng lúc thì bước nằm trên, bên trái trước.
// Trả về ít bước hơn đầu vào nghĩa là quy trình có vòng.
export function sapThuTu(buoc: Buoc[]): Buoc[] {
  const con = new Map(buoc.map((b) => [b.id, b.sau.filter((s) => s !== b.id).length]));
  const kq: Buoc[] = [];
  const truoc = (a: Buoc, b: Buoc) => a.y - b.y || a.x - b.x;
  let san = buoc.filter((b) => con.get(b.id) === 0).sort(truoc);
  while (san.length) {
    const b = san.shift()!;
    kq.push(b);
    for (const k of buoc) {
      if (!k.sau.includes(b.id)) continue;
      const n = (con.get(k.id) ?? 0) - 1;
      con.set(k.id, n);
      if (n === 0) san = [...san, k].sort(truoc);
    }
  }
  return kq;
}

// Xếp tự động: mỗi tầng (số bước phải chờ dài nhất) một cột, trái sang phải
export function xepTuDong(buoc: Buoc[]): Buoc[] {
  const tang = new Map<string, number>();
  for (const b of sapThuTu(buoc)) tang.set(b.id, b.sau.length ? Math.max(...b.sau.map((s) => (tang.get(s) ?? 0) + 1)) : 0);
  const dem = new Map<number, number>();
  return buoc.map((b) => {
    const t = tang.get(b.id) ?? 0;
    const i = dem.get(t) ?? 0;
    dem.set(t, i + 1);
    return { ...b, x: t * 280, y: i * 150 };
  });
}
