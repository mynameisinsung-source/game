#!/usr/bin/env python3
"""docs/story 의 문서를 읽어 게임용 JSON 을 만들고 앞뒤가 맞는지 검사한다.

    python3 story-data/build.py          # JSON 만들기
    python3 story-data/build.py --check  # 문서와 JSON 이 같은지만 확인
"""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
DOCS = HERE.parent / "docs" / "story"

# 엔딩 변수의 최댓값. None 은 전투와 조립 결과로 세는 값.
VARS = {"ddalkkak_trust": 10, "eungyeol_open": 3, "shwim_open": 3,
        "earned_stations": 5, "bells_returned": None}
CHOICE_TYPES = {"묻기": "ask", "고치기": "fix", "밀어붙이기": "push", "침묵": "silent"}
QUEST_FIELDS = {"장소": "place", "의뢰": "giver", "진행": "summary", "보상": "reward",
                "해금": "unlocks", "변수": "vars", "장면": "scenes"}
SPEAKERS = {"배막동", "구월", "콩이", "딸깍", "???", "나래", "한솔", "두리", "배달꾼",
            "서린", "편지", "기록통", "도래", "물레치기", "돛등", "봉출", "고물상", "무던",
            "받침", "깨어난 이", "주워담이", "등불이 할아범", "아이들", "표은결",
            "배급소 직원", "해온", "정시국 일꾼", "큰바늘", "작은바늘", "미리내", "쉼",
            "누름", "도담"}

errors = []


def fail(where, msg):
    errors.append(f"{where}: {msg}")


def effects(text, where):
    out = {}
    for name, n in re.findall(r"([a-z_]+)\+(\d+)", text):
        if name not in VARS:
            fail(where, f"모르는 변수 {name}")
        out[name] = out.get(name, 0) + int(n)
    return out


def condition(text, where):
    """'a>=2 & b<3 | c>=1' -> 바깥은 '또는', 안쪽은 '그리고'인 목록."""
    groups = []
    for part in text.split("|"):
        group = []
        for term in part.split("&"):
            m = re.fullmatch(r"\s*([a-z_]+)(>=|<)(\d+)\s*", term)
            if not m or m[1] not in VARS:
                fail(where, f"읽을 수 없는 조건 '{term.strip()}'")
                continue
            group.append({"var": m[1], "op": m[2], "value": int(m[3])})
        groups.append(group)
    return groups


def parse_quests(name):
    quests, act, q, in_goals = [], None, None, False
    for line in (DOCS / name).read_text(encoding="utf-8").splitlines():
        if m := re.match(r"## (.+)", line):
            act, q = m[1], None
        elif m := re.match(r"### ((MQ|SQ|CQ)\d+)\. (.+)", line):
            kind = {"MQ": "main", "SQ": "side", "CQ": "companion"}[m[2]]
            q = {"id": m[1], "type": kind, "group": act, "title": m[3], "goals": []}
            quests.append(q)
        elif q and (m := re.match(r"- \*\*(.+?):\*\*\s*(.*)", line)):
            in_goals = m[1] == "목표"
            if in_goals:
                continue
            if m[1] not in QUEST_FIELDS:
                fail(q["id"], f"모르는 항목 {m[1]}")
                continue
            key, val = QUEST_FIELDS[m[1]], m[2]
            if key == "vars":
                q["vars"] = effects(val, q["id"])
                q["varsNote"] = "" if val == "없음" else val
            elif key == "scenes":
                q["scenes"] = re.findall(r"S\d+", val)
            else:
                q[key] = "" if val == "없음" else val
        elif q and in_goals and (m := re.match(r"\s+\d+\. (.+)", line)):
            q["goals"].append(m[1])
    for q in quests:
        need = {"place", "giver", "summary", "reward", "unlocks", "vars"}
        if q["type"] == "main":
            need.add("scenes")
        for k in need - q.keys():
            fail(q["id"], f"빠진 항목 {k}")
        if not q["goals"]:
            fail(q["id"], "목표가 없음")
    return quests


def parse_line(text, where):
    if m := re.fullmatch(r"\*\*(.+?):\*\* (.+)", text):
        if m[1] not in SPEAKERS:
            fail(where, f"모르는 인물 {m[1]}")
        return {"type": "line", "speaker": m[1], "text": m[2]}
    if m := re.fullmatch(r"\*([^*].*)\*", text):
        return {"type": "action", "text": m[1]}
    fail(where, f"읽을 수 없는 줄: {text}")
    return None


def parse_script(name):
    scenes, scene, choice, cond = [], None, None, None
    for raw in (DOCS / name).read_text(encoding="utf-8").splitlines():
        line = raw.rstrip()
        if m := re.match(r"### (S\d+)\. (.+)", line):
            if cond:
                fail(scene["id"], "닫히지 않은 조건")
            scene = {"id": m[1], "title": m[2], "steps": []}
            scenes.append(scene)
            choice = cond = None
            continue
        if re.match(r"##? ", line):
            if cond:
                fail(scene["id"], "닫히지 않은 조건")
            scene = choice = cond = None
            continue
        if scene is None or not line or line == "---":
            continue
        where = scene["id"]
        if m := re.match(r"- (퀘스트|장소): (.+)", line):
            scene["quest" if m[1] == "퀘스트" else "place"] = m[2]
        elif m := re.match(r"\(조건: (.+)\)$", line):
            if cond:
                fail(where, "조건 안에 조건이 있음")
            cond, choice = condition(m[1], where), None
        elif line == "(조건 끝)":
            if cond is None:
                fail(where, "시작 없는 조건 끝")
            cond = choice = None
        elif m := re.match(r"- \[(.+?)\] (.+?)(?: \{(.+)\})?$", line):
            if m[1] not in CHOICE_TYPES:
                fail(where, f"모르는 선택지 종류 {m[1]}")
            option = {"kind": CHOICE_TYPES.get(m[1]), "text": m[2],
                      "effects": effects(m[3] or "", where), "reply": []}
            if e := re.search(r" \((.*엔딩.*)\)$", option["text"]):
                option["text"] = option["text"][:e.start()]
                ids = re.findall(r"\b[ABCD]\b|[ABCD](?=로| )", e[1])
                option["endings"] = sorted(set(ids))
            if choice is None:
                choice = {"type": "choice", "options": []}
                if cond:
                    choice["if"] = cond
                scene["steps"].append(choice)
            choice["options"].append(option)
        elif m := re.match(r"  - (.+)", line):
            if choice is None:
                fail(where, f"선택지 없는 반응: {line}")
            elif step := parse_line(m[1], where):
                choice["options"][-1]["reply"].append(step)
        elif step := parse_line(line, where):
            choice = None
            if cond:
                step["if"] = cond
            scene["steps"].append(step)
    return scenes


def parse_texts():
    texts, barks, t = [], [], None
    for line in (DOCS / "10-texts.md").read_text(encoding="utf-8").splitlines():
        if m := re.match(r"### (T\d+)\. (.+)", line):
            t = {"id": m[1], "title": m[2], "place": "", "body": []}
            texts.append(t)
        elif line.startswith("## "):
            t = None
        elif t and (m := re.match(r"- 장소: (.+)", line)):
            t["place"] = m[1]
        elif t and line.startswith("> "):
            t["body"].append(line[2:])
        elif t is None and (m := re.fullmatch(r"\| (.+?) \| (.+?) \| (.+?) \|", line)):
            if m[1] == "때":
                continue
            if m[2] not in SPEAKERS:
                fail("혼잣말", f"모르는 인물 {m[2]}")
            barks.append({"when": m[1], "speaker": m[2], "text": m[3]})
    for t in texts:
        if not t["body"] or not t["place"]:
            fail(t["id"], "내용이나 장소가 없음")
    return texts, barks


def check(quests, scenes):
    for label, ids in (("퀘스트", [q["id"] for q in quests]), ("장면", [s["id"] for s in scenes])):
        for i in {i for i in ids if ids.count(i) > 1}:
            fail(i, f"{label} 번호가 겹침")
    qmap = {q["id"]: q for q in quests}
    smap = {s["id"]: s for s in scenes}
    for q in quests:
        for sid in q.get("scenes", []):
            if sid not in smap:
                fail(q["id"], f"없는 장면 {sid}")
            elif smap[sid].get("quest") != q["id"]:
                fail(q["id"], f"{sid} 의 퀘스트가 {smap[sid].get('quest')}")
    for s in scenes:
        if s.get("quest") not in qmap or s["id"] not in qmap[s["quest"]].get("scenes", []):
            fail(s["id"], "퀘스트 문서와 연결되지 않음")
        if not s.get("place"):
            fail(s["id"], "장소가 없음")
    # 얻을 수 있는 변수의 합이 최댓값과 같아야 한다.
    for var, cap in VARS.items():
        if cap is None:
            continue
        total = sum(q["vars"].get(var, 0) for q in quests)
        if total != cap:
            fail(var, f"퀘스트에서 얻는 합 {total} 이 최댓값 {cap} 과 다름")
    # 대본의 선택지 효과는 퀘스트 문서에 적힌 만큼만 있어야 한다.
    # 전투나 조립으로 얻는 값은 대본에 없을 수 있으므로 '더 많을 때'만 틀린 것으로 본다.
    for q in quests:
        got = {}
        for sid in q.get("scenes", []):
            for step in smap.get(sid, {}).get("steps", []):
                best = {}
                for o in step.get("options", []):
                    for k, v in o["effects"].items():
                        best[k] = max(best.get(k, 0), v)
                for k, v in best.items():
                    got[k] = got.get(k, 0) + v
        for k, v in got.items():
            if v > q["vars"].get(k, 0):
                fail(q["id"], f"대본의 {k}+{v} 가 퀘스트 문서보다 큼")
        for k, v in q["vars"].items():
            if q["type"] == "main" and got.get(k, 0) < v:
                notes.append(f"{q['id']}: {k}+{v} 는 대본 선택지가 아니라 플레이 결과로 줌")


notes = []


def main():
    quests = parse_quests("05-main-quests.md") + parse_quests("06-side-quests.md")
    scenes = parse_script("07-script-act0-2.md") + parse_script("08-script-act3-6.md")
    texts, barks = parse_texts()
    check(quests, scenes)
    if errors:
        print("\n".join(errors), file=sys.stderr)
        return 1
    outputs = {"quests.json": quests, "dialogue.json": scenes,
               "texts.json": texts, "barks.json": barks}
    stale = []
    for name, data in outputs.items():
        body = json.dumps(data, ensure_ascii=False, indent=2) + "\n"
        path = HERE / name
        if "--check" in sys.argv:
            if not path.exists() or path.read_text(encoding="utf-8") != body:
                stale.append(name)
        else:
            path.write_text(body, encoding="utf-8")
    if stale:
        print("문서와 다른 파일: " + ", ".join(stale), file=sys.stderr)
        return 1
    lines = sum(1 for s in scenes for st in s["steps"] for x in
                ([st] + [r for o in st.get("options", []) for r in o["reply"]])
                if x["type"] == "line")
    print(f"퀘스트 {len(quests)}, 장면 {len(scenes)}, 대사 {lines}, 글 {len(texts)}, 혼잣말 {len(barks)}")
    for n in notes:
        print("참고 -", n)
    return 0


if __name__ == "__main__":
    sys.exit(main())
