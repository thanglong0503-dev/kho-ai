---
name: vn-map-sovereignty
description: Every Vietnam map/globe in MAPS videos must visibly show Hoàng Sa and Trường Sa archipelagos with labels
metadata:
  node_type: memory
  type: feedback
  originSessionId: ac8c9fdc-b703-461f-b06d-036cb7f666fb
  modified: 2026-11-27T06:19:42.380Z
---

Every map or globe showing Vietnam must clearly show both Hoàng Sa and Trường Sa archipelagos, drawn in the Vietnam colour and labelled "QĐ. HOÀNG SA (VIỆT NAM)" / "QĐ. TRƯỜNG SA (VIỆT NAM)". Tiny overlay dots are not enough.

**Why:** On 27/11/2026 the user flagged the outro map as missing both archipelagos. Natural Earth data does not assign them to Vietnam, so they have to be added on purpose.

**How to apply:** The scripts in `.claude/skills/dung-video/natural-earth/` draw the islands automatically from `vn-islands.txt` whenever country 704 is highlighted. Add labels in each frame but NO circles/dashed rings around the archipelagos (user removed them 27/11/2026), and check them before handing anything over. Related: [[maps-ban-tin-project]]
