import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { headers } from "next/headers";
import Link from "next/link";
import { BAY_NGAY, docNhatKyGanDay, dsMa } from "@/lib/nhat-ky-agent";
import { docSoAgent } from "@/lib/so-agent";
import { ngayGioVN } from "@/lib/hien-tep";
import { QuanLyMa } from "./QuanLyMa";

export const metadata: Metadata = { title: "Mã báo cáo agent" };

async function NoiDung() {
  await connection();
  const [ma, nk, agent] = await Promise.all([dsMa(), docNhatKyGanDay(BAY_NGAY), docSoAgent()]);
  const ds = ma.map((m) => {
    const cua = nk.filter((l) => l.nguon === m.ten);
    const cuoi = cua.reduce((x, l) => Math.max(x, l.t), 0);
    return { id: m.id, ten: m.ten, dieuKhien: m.dieuKhien === true, ngay: ngayGioVN(m.ngay), luot: cua.length, lanCuoi: cuoi ? ngayGioVN(cuoi) : null };
  });
  const h = await headers();
  const goc = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("x-forwarded-host") ?? h.get("host")}`;
  return <QuanLyMa ds={ds} viDuAgent={agent[0]?.ten ?? "Agent viết kịch bản"} goc={goc} />;
}

export default function TrangMa() {
  return (
    <>
      <section className="pt-8 pb-6">
        <p className="text-[13px] text-chu-phu">
          <Link href="/so-agent" className="hover:text-nhan">
            Sổ agent
          </Link>{" "}
          / <span className="font-semibold text-cam-dam">Mã báo cáo</span>
        </p>
        <h1 className="mt-2 text-3xl leading-[1.25] font-bold">Mã báo cáo agent</h1>
        <p className="mt-3 max-w-2xl text-chu-phu">
          Agent gửi nhật ký chạy về Sổ agent bằng mã báo cáo, không cần đăng nhập. Mã ghi nhật ký, nhận việc và gửi video chờ duyệt. Muốn Claude soạn bài và xếp lịch trong mục Đăng bài thì bật thêm quyền ở bảng bên dưới; không mã nào duyệt bài được. Chỉ tài khoản quyền sửa mới vào trang này.
        </p>
      </section>
      <Suspense fallback={<div className="h-60 animate-pulse rounded-xl bg-nen-phu" />}>
        <NoiDung />
      </Suspense>
    </>
  );
}
