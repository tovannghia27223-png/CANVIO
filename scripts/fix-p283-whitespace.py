#!/usr/bin/env python3
from pathlib import Path
p=Path("index.html")
data=p.read_bytes().decode("utf-8")
bad=r"replace(/\\s+/g,' ')"
good=r"replace(/\s+/g,' ')"
count=data.count(bad)
if count != 2:
    raise SystemExit("Expected two escaped whitespace regexes, found "+str(count))
p.write_bytes(data.replace(bad,good).encode("utf-8"))
t=Path("tests/p283/run-p283-source.cjs")
test=t.read_bytes().decode("utf-8")
needle="  p109NoHardcodedStudioLabel:!p109.includes(\"trigger.innerHTML='Studio \"),"
addition=needle+"\n  p109WhitespaceNormalizationCorrect:p109.includes(\"replace(/\\\\s+\")&&!p109.includes(\"replace(/\\\\\\\\s+\"),"
if needle not in test:
    raise SystemExit("Could not locate P283 source test insertion point")
t.write_bytes(test.replace(needle,addition).encode("utf-8"))
print("P283 whitespace-regex correction applied")
