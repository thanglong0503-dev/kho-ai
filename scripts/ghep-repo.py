# Ghep danh sach repo da chon voi mo ta tieng Viet thanh du-lieu/repo.json
import json, glob, datetime
chon = json.load(open("du-lieu/goc/repo-chon.json", encoding="utf-8"))
mt = {}
for f in sorted(glob.glob("du-lieu/goc/mo-ta-*.txt")):
    for d in open(f, encoding="utf-8"):
        d = d.strip()
        if d:
            i, t = d.split("|", 1)
            mt[int(i)] = t.strip()
hom_nay = datetime.date.today().isoformat()
cu = {r["ten"]: r for r in json.load(open("du-lieu/repo.json", encoding="utf-8"))} if __import__("os").path.exists("du-lieu/repo.json") else {}
ra = []
for i, r in enumerate(chon):
    t = mt.get(i)
    if not t or t == "BO":
        continue
    ra.append(dict(ten=r["ten"], chuDe=r["chuDe"], sao=r["sao"], ngonNgu=r["ngonNgu"], moTa=t, capNhat=r["capNhat"],
                   them=cu.get(r["ten"], {}).get("them", hom_nay), trangChu=r["trangChu"] if (r["trangChu"] or "").startswith("http") else "", giayPhep=r["giayPhep"],
                   moTaGoc=r.get("moTaGoc") or "", chuDeGH=r.get("chuDeGH") or []))
json.dump(ra, open("du-lieu/repo.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print("repo:", len(ra), "thieu mo ta:", [i for i in range(len(chon)) if i not in mt])
