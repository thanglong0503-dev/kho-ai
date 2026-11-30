// Làm mới số liệu GitHub của kho và đóng gói zip cho skill miễn phí (skill của tác giả khác).
// Chạy hằng tuần bằng GitHub Actions (có GITHUB_TOKEN), hoặc chạy tay:
//   node scripts/lam-moi-github.mjs            -> cả số liệu lẫn zip
//   node scripts/lam-moi-github.mjs --chi-zip  -> chỉ đóng gói zip (ít gọi API, chạy được khi không có token)
import fs from "node:fs";
import path from "node:path";
import { zipSync, strToU8 } from "fflate";
import YAML from "yaml";

const GOC = path.resolve(import.meta.dirname, "..");
const TOKEN = process.env.GITHUB_TOKEN;
const CHI_ZIP = process.argv.includes("--chi-zip");
const docJson = (f, macDinh) => (fs.existsSync(path.join(GOC, f)) ? JSON.parse(fs.readFileSync(path.join(GOC, f), "utf8")) : macDinh);
const ghiJson = (f, d) => fs.writeFileSync(path.join(GOC, f), JSON.stringify(d, null, 1) + "\n");

const dauHoi = { "User-Agent": "kho-ai-lam-moi", Accept: "application/vnd.github+json", ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}) };
async function api(duong) {
  for (let lan = 0; lan < 3; lan++) {
    const r = await fetch(`https://api.github.com${duong}`, { headers: dauHoi });
    if (r.ok) return r.json();
    if (r.status === 404) return null;
    if (r.status === 403 || r.status === 429) throw new Error(`GitHub chặn vì gọi quá nhiều (${r.status}). Cần GITHUB_TOKEN.`);
    await new Promise((x) => setTimeout(x, 1500 * (lan + 1)));
  }
  throw new Error(`Không gọi được ${duong}`);
}
async function tai(url) {
  const r = await fetch(url, { headers: { "User-Agent": "kho-ai-lam-moi" } });
  if (!r.ok) throw new Error(`Không tải được ${url} (${r.status})`);
  return new Uint8Array(await r.arrayBuffer());
}

// Danh sách skill miễn phí nằm rải trong du-lieu/skill-mien-phi-*.json
const SKILL_MP = fs
  .readdirSync(path.join(GOC, "du-lieu"))
  .filter((f) => /^skill-mien-phi.*\.json$/.test(f))
  .sort()
  .flatMap((f) => docJson(`du-lieu/${f}`, []));

// ---------- 1. Số liệu GitHub ----------
async function lamMoiSoLieu() {
  const repo = docJson("du-lieu/repo.json", []).map((r) => r.ten);
  const them = [...SKILL_MP.map((s) => s.repo), ...docJson("du-lieu/skill-ngoai.json", []).map((s) => s.nguon)];
  // --chi-skill: chỉ làm mới repo của skill (ít lượt gọi, chạy được khi không có token)
  const CHI_SKILL = process.argv.includes("--chi-skill");
  const ds = [...new Set(CHI_SKILL ? them : [...repo, ...them])];
  const cu = docJson("du-lieu/github.json", { repo: {} }).repo ?? {};
  const moi = CHI_SKILL ? { ...cu } : {};
  let i = 0;
  async function tho() {
    while (i < ds.length) {
      const ten = ds[i++];
      const d = await api(`/repos/${ten}`);
      if (!d) {
        if (cu[ten]) moi[ten] = cu[ten];
        console.warn("Không thấy repo:", ten);
        continue;
      }
      moi[ten] = {
        sao: d.stargazers_count,
        fork: d.forks_count,
        issue: d.open_issues_count,
        nhanh: d.default_branch,
        ngonNgu: d.language,
        chuDe: (d.topics ?? []).slice(0, 12),
        giayPhep: d.license?.spdx_id && d.license.spdx_id !== "NOASSERTION" ? d.license.spdx_id : null,
        capNhat: (d.pushed_at ?? "").slice(0, 10),
        moTaGoc: d.description ?? "",
        trangChu: d.homepage?.startsWith("http") ? d.homepage : "",
      };
    }
  }
  await Promise.all(Array.from({ length: 6 }, tho));
  const sapXep = Object.fromEntries(Object.keys(moi).sort().map((k) => [k, moi[k]]));
  ghiJson("du-lieu/github.json", { lamMoiLuc: new Date().toISOString().slice(0, 10), repo: sapXep });
  console.log(`Số liệu: ${Object.keys(moi).length}/${ds.length} repo`);
}

// ---------- 2. Zip cho skill miễn phí ----------
// Ứng dụng Claude chỉ nhận mô tả skill tối đa 200 ký tự, nên mô tả dài được rút gọn (có ghi chú trong NGUON.txt)
function rutMoTa(s) {
  const t = s.replace(/\s+/g, " ").trim();
  if (t.length <= 200) return t;
  const cat = t.slice(0, 197);
  return cat.slice(0, cat.lastIndexOf(" ")).replace(/[,;:\-–(]+$/, "") + "...";
}
function suaSkillMd(vanBan) {
  const m = vanBan.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { vanBan, daSua: false };
  const dau = YAML.parse(m[1]);
  if (!dau?.description || String(dau.description).replace(/\s+/g, " ").trim().length <= 200) return { vanBan, daSua: false };
  dau.description = rutMoTa(String(dau.description));
  return { vanBan: `---\n${YAML.stringify(dau, { lineWidth: 0 }).trimEnd()}\n---\n` + vanBan.slice(m[0].length), daSua: true };
}

async function dongGoiZip() {
  const thuMuc = path.join(GOC, "public", "tai-ngoai");
  fs.mkdirSync(thuMuc, { recursive: true });
  const cay = new Map();
  const ketQua = {};
  for (const s of SKILL_MP) {
    const khoa = `${s.repo}@${s.nhanh}`;
    if (!cay.has(khoa)) cay.set(khoa, (await api(`/repos/${s.repo}/git/trees/${s.nhanh}?recursive=1`))?.tree ?? []);
    const tatCa = cay.get(khoa);
    const tienTo = s.duongDan ? `${s.duongDan}/` : "";
    // Skill nằm ở gốc repo (vd humanizer): chỉ lấy SKILL.md và các thư mục con thường gặp của skill
    const tep = tatCa.filter(
      (t) =>
        t.type === "blob" &&
        t.path.startsWith(tienTo) &&
        (s.duongDan || t.path === "SKILL.md" || /^(references|scripts|assets|templates|examples)\//.test(t.path)),
    );
    if (!tep.some((t) => t.path === `${tienTo}SKILL.md`)) {
      console.warn("Bỏ qua, không thấy SKILL.md:", s.ten);
      continue;
    }
    const zip = {};
    let daSua = false;
    for (const t of tep) {
      const tuongDoi = t.path.slice(tienTo.length);
      let noiDung = await tai(`https://raw.githubusercontent.com/${s.repo}/${s.nhanh}/${t.path}`);
      if (tuongDoi === "SKILL.md") {
        const kq = suaSkillMd(new TextDecoder().decode(noiDung));
        noiDung = strToU8(kq.vanBan);
        daSua = kq.daSua;
      }
      zip[`${s.ten}/${tuongDoi}`] = noiDung;
    }
    // Kèm giấy phép của repo nếu thư mục skill chưa có
    if (!tep.some((t) => /LICENSE/i.test(t.path.slice(tienTo.length)))) {
      const gp = tatCa.find((t) => /^LICEN[SC]E(\.md|\.txt)?$/i.test(t.path));
      if (gp) zip[`${s.ten}/LICENSE.txt`] = await tai(`https://raw.githubusercontent.com/${s.repo}/${s.nhanh}/${gp.path}`);
    }
    zip[`${s.ten}/NGUON.txt`] = strToU8(
      [
        `Skill "${s.ten}" của ${s.tacGia}, giấy phép ${s.giayPhep}.`,
        `Nguồn gốc: https://github.com/${s.repo}/tree/${s.nhanh}/${s.duongDan}`,
        `Kho AI chỉ đóng gói lại để cài vào ứng dụng Claude, không phải tác giả.`,
        daSua ? `Thay đổi: rút gọn trường description trong SKILL.md còn tối đa 200 ký tự theo giới hạn của ứng dụng Claude.` : `Không thay đổi nội dung.`,
      ].join("\n") + "\n",
    );
    const goi = zipSync(zip, { level: 9, mtime: new Date("2026-01-01") });
    fs.writeFileSync(path.join(thuMuc, `${s.ten}.zip`), goi);
    ketQua[s.ten] = { dungLuong: goi.length, soTep: Object.keys(zip).length };
    console.log("zip", s.ten, Object.keys(zip).length, "tệp", goi.length, "B");
  }
  // Xóa zip của skill đã bỏ khỏi kho
  for (const f of fs.readdirSync(thuMuc)) if (!ketQua[f.replace(/\.zip$/, "")]) fs.rmSync(path.join(thuMuc, f));
  ghiJson("du-lieu/zip-ngoai.json", ketQua);
}

if (!CHI_ZIP) await lamMoiSoLieu();
await dongGoiZip();
