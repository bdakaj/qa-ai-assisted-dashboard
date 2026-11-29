"""Build the compact test case index from test-cases.md, split into two files
so each one fits in a single Read (under ~25k tokens).

Usage: python3 tools/build_index.py   (run from the brain/ folder)
"""
import re

src = open("test-cases.md").read().splitlines()
cycles, cur = [], None
for line in src:
    m = re.match(r"## (.+) \(([A-Z][A-Z0-9]*-R\d+)\)$", line)
    if m:
        cur = [f"## {m.group(1)} ({m.group(2)})", ""]
        cycles.append(cur)
        continue
    m = re.match(r"### ([A-Z][A-Z0-9]*-T\d+)( \[SMOKE\])?: (.*)", line)
    if m and cur is not None:
        cur.append(f"- {m.group(1)}{' [SMOKE]' if m.group(2) else ''}: {m.group(3)}")

total = sum(len("\n".join(c)) for c in cycles)
parts, acc = [[], []], 0
for c in cycles:
    size = len("\n".join(c))
    parts[0 if acc + size / 2 <= total / 2 else 1].append(c)
    acc += size

for i, part in enumerate(parts, 1):
    names = ", ".join(c[0][3:].rsplit(" (", 1)[0] for c in part)
    head = [
        f"# Test case index, part {i} of 2",
        "",
        "One line per case: key, `[SMOKE]` if it is in the core smoke set, name.",
        "Full steps: Grep the key in `test-cases.md`. Read both parts.",
        "",
        f"Cycles in this part: {names}",
        "",
    ]
    body = "\n".join("\n".join(c) + "\n" for c in part)
    open(f"test-cases-index-{i}.md", "w").write("\n".join(head) + "\n" + body)
    print(f"test-cases-index-{i}.md: {len(part)} cycles, {len(body)} chars")
