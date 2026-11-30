// Đóng gói kho skill trước mỗi lần build:
// - đọc plugins/<tên>/skills/<tên>/SKILL.md, lấy name/description
// - nén từng skill thành public/tai/<tên>.zip (thư mục skill nằm ở gốc zip, đúng yêu cầu của ứng dụng Claude)
// - ghi du-lieu/skill.json cho trang web và .claude-plugin/marketplace.json cho Claude Code
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { zipSync } from "fflate";
import YAML from "yaml";

const GOC = path.resolve(import.meta.dirname, "..");
const PLUGINS = path.join(GOC, "plugins");
const TAI = path.join(GOC, "public", "tai");
fs.rmSync(TAI, { recursive: true, force: true });
fs.mkdirSync(TAI, { recursive: true });

const lietKe = (thuMuc, goc = thuMuc) =>
  fs.readdirSync(thuMuc, { withFileTypes: true }).flatMap((m) => {
    const p = path.join(thuMuc, m.name);
    return m.isDirectory() ? lietKe(p, goc) : [path.relative(goc, p).split(path.sep).join("/")];
  });

const ngayGit = (p) => {
  try {
    return execSync(`git log -1 --format=%cs -- "${p}"`, { cwd: GOC }).toString().trim();
  } catch {
    return "";
  }
};

const ds = [];
for (const ten of fs.readdirSync(PLUGINS).sort()) {
  const thuMuc = path.join(PLUGINS, ten, "skills", ten);
  const tepSkill = path.join(thuMuc, "SKILL.md");
  if (!fs.existsSync(tepSkill)) throw new Error(`Thiếu ${tepSkill}`);
  const tho = fs.readFileSync(tepSkill, "utf8").replace(/\r\n/g, "\n");
  const m = tho.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error(`${ten}: SKILL.md thiếu phần đầu YAML`);
  const dau = YAML.parse(m[1]);
  if (dau.name !== ten) throw new Error(`${ten}: name trong SKILL.md phải là "${ten}"`);
  if (!dau.description || dau.description.length > 200) throw new Error(`${ten}: description phải có và không quá 200 ký tự (ứng dụng Claude giới hạn)`);
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGINS, ten, ".claude-plugin", "plugin.json"), "utf8"));

  const tep = lietKe(thuMuc);
  const zip = zipSync(Object.fromEntries(tep.map((t) => [`${ten}/${t}`, fs.readFileSync(path.join(thuMuc, t))])), { level: 9 });
  fs.writeFileSync(path.join(TAI, `${ten}.zip`), zip);
  ds.push({
    ten,
    moTa: dau.description,
    phienBan: manifest.version ?? "1.0.0",
    tacGia: manifest.author?.name ?? "",
    tep: tep.map((t) => ({ duong: t, co: fs.statSync(path.join(thuMuc, t)).size })),
    dungLuongZip: zip.length,
    noiDung: m[2].trim(),
    capNhat: ngayGit(thuMuc) || new Date().toISOString().slice(0, 10),
  });
}

fs.writeFileSync(path.join(GOC, "du-lieu", "skill.json"), JSON.stringify(ds, null, 1));
fs.mkdirSync(path.join(GOC, ".claude-plugin"), { recursive: true });
fs.writeFileSync(
  path.join(GOC, ".claude-plugin", "marketplace.json"),
  JSON.stringify(
    {
      name: "kho-skill",
      description: "Kho skill dùng chung cho Claude: cài một lần, cập nhật khi kho có bản mới.",
      owner: { name: "Kho AI" },
      plugins: ds.map((s) => ({ name: s.ten, source: `./plugins/${s.ten}`, description: s.moTa })),
    },
    null,
    2,
  ) + "\n",
);
// ---------- Bộ dự án: cả một thư mục dự án Claude Code (CLAUDE.md, .claude/skills, .claude/agents, mã đi kèm) ----------
// Mỗi bộ nằm ở bo-du-an/<tên>/ kèm tệp giới thiệu bo-du-an/<tên>.json
const BO = path.join(GOC, "bo-du-an");
const dsBo = [];
const docDau = (tep) => {
  const m = fs.readFileSync(tep, "utf8").replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---/);
  if (!m) return {};
  try {
    return YAML.parse(m[1]);
  } catch {
    // Mô tả có dấu hai chấm không đặt trong ngoặc: Claude Code vẫn đọc được, nên đọc dễ dãi từng dòng
    return Object.fromEntries(m[1].split("\n").map((d) => d.match(/^(\w+):\s*(.*)$/)).filter(Boolean).map((x) => [x[1], x[2].replace(/^["']|["']$/g, "")]));
  }
};
if (fs.existsSync(BO)) {
  for (const ten of fs.readdirSync(BO).filter((f) => fs.statSync(path.join(BO, f)).isDirectory()).sort()) {
    const thuMuc = path.join(BO, ten);
    const gioiThieu = JSON.parse(fs.readFileSync(path.join(BO, `${ten}.json`), "utf8"));
    const tep = lietKe(thuMuc);
    const zip = zipSync(Object.fromEntries(tep.map((t) => [`${ten}/${t}`, fs.readFileSync(path.join(thuMuc, t))])), { level: 9 });
    fs.writeFileSync(path.join(TAI, `${ten}.zip`), zip);
    const skill = tep
      .filter((t) => /^\.claude\/skills\/[^/]+\/SKILL\.md$/.test(t))
      .map((t) => {
        const d = docDau(path.join(thuMuc, t));
        return { ten: d.name ?? t.split("/")[2], moTa: String(d.description ?? "").replace(/\s+/g, " ").trim() };
      });
    const agent = tep
      .filter((t) => /^\.claude\/agents\/[^/]+\.md$/.test(t))
      .map((t) => {
        const d = docDau(path.join(thuMuc, t));
        return { ten: d.name ?? path.basename(t, ".md"), moTa: String(d.description ?? "").replace(/\s+/g, " ").trim() };
      });
    dsBo.push({
      ...gioiThieu,
      ten,
      skill,
      agent,
      soTep: tep.length,
      dungLuongZip: zip.length,
      capNhat: ngayGit(thuMuc) || new Date().toISOString().slice(0, 10),
    });
  }
}
fs.writeFileSync(path.join(GOC, "du-lieu", "bo-du-an.json"), JSON.stringify(dsBo, null, 1));
console.log(`Đã đóng gói ${dsBo.length} bộ dự án:`, dsBo.map((b) => `${b.ten} (${b.skill.length} skill, ${b.agent.length} agent, ${(b.dungLuongZip / 1048576).toFixed(1)} MB)`).join(", "));

console.log(`Đã đóng gói ${ds.length} skill:`, ds.map((s) => `${s.ten} (${(s.dungLuongZip / 1024).toFixed(0)} KB)`).join(", "));
