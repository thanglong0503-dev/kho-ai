# Lay danh sach repo theo chu de bang GitHub Search API (khong can dang nhap, 10 lan/phut)
import json, time, urllib.request, urllib.parse, sys
CHU_DE = {
  "ai-agent-mcp": ["topic:mcp stars:>1500", "topic:ai-agents stars:>3000", "topic:mcp-server stars:>1000"],
  "tro-ly-lap-trinh": ["topic:claude-code stars:>800", "topic:coding-agent stars:>1000", "topic:ai-coding stars:>1500"],
  "skill-prompt": ["topic:agent-skills stars:>300", "topic:prompt-engineering stars:>3000", "claude skills in:name,description stars:>1500"],
  "nen-tang-rag": ["topic:rag stars:>4000", "topic:llmops stars:>3000", "topic:workflow-automation stars:>5000"],
  "mo-hinh-ai": ["topic:llm stars:>20000", "topic:fine-tuning stars:>3000", "topic:local-llm stars:>3000"],
  "ai-anh-giong-noi": ["topic:stable-diffusion stars:>8000", "topic:text-to-speech stars:>5000", "topic:speech-recognition stars:>6000"],
  "video-slide": ["topic:video-editing stars:>3000", "topic:presentation stars:>4000", "topic:video-generation stars:>3000"],
  "tai-lieu-ocr": ["topic:ocr stars:>5000", "topic:pdf stars:>8000", "topic:document-parsing stars:>1500"],
  "hoc-ai": ["topic:machine-learning topic:tutorial stars:>5000", "topic:deep-learning topic:course stars:>3000", "llm course in:name,description stars:>8000"],
  "thu-thap-du-lieu": ["topic:web-scraping stars:>5000", "topic:browser-automation stars:>3000", "topic:crawler stars:>8000"],
  "frontend-giao-dien": ["topic:react stars:>40000", "topic:ui-components stars:>10000", "topic:tailwindcss stars:>15000"],
  "backend-csdl": ["topic:database stars:>20000", "topic:backend stars:>20000", "topic:api stars:>30000"],
  "devops-tu-host": ["topic:self-hosted stars:>20000", "topic:docker stars:>30000", "topic:monitoring stars:>15000"],
  "bao-mat": ["topic:security stars:>15000", "topic:penetration-testing stars:>10000"],
  "tien-ich-nang-suat": ["topic:productivity stars:>15000", "topic:note-taking stars:>10000", "topic:windows stars:>20000"],
  "hoc-lap-trinh": ["topic:awesome-list stars:>50000", "topic:interview stars:>20000", "topic:roadmap stars:>15000", "topic:books stars:>20000"],
  "do-hoa-3d": ["topic:3d stars:>10000", "topic:data-visualization stars:>15000", "topic:diagram stars:>10000"],
}
UA = {"User-Agent": "KhoAI-thu-repo/1.0", "Accept": "application/vnd.github+json"}
ra = {}
for cd, qs in CHU_DE.items():
    for q in qs:
        url = "https://api.github.com/search/repositories?" + urllib.parse.urlencode({"q": q + " archived:false", "sort": "stars", "per_page": 40})
        for lan in range(3):
            try:
                d = json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30)); break
            except Exception as e:
                print("loi", q, e, file=sys.stderr); time.sleep(30)
        else: continue
        for it in d.get("items", []):
            k = it["full_name"]
            if k in ra: continue
            ra[k] = dict(ten=k, chuDe=cd, sao=it["stargazers_count"], ngonNgu=it["language"], moTaGoc=(it["description"] or "")[:300],
                         chuDeGH=it.get("topics", [])[:8], capNhat=it["pushed_at"][:10], trangChu=it.get("homepage") or "", giayPhep=(it.get("license") or {}).get("spdx_id"))
        print(cd, q, len(d.get("items", [])), file=sys.stderr)
        time.sleep(7)
json.dump(list(ra.values()), open("du-lieu/repo-tho.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print("tong", len(ra))
