"""Export regression test cases from Zephyr Essential into Markdown for the QA Brain.

Env: ZEPHYR_TOKEN, QA_PROJECT_KEY, REGRESSION_CYCLES (e.g. SHOP-R2..SHOP-R9), SMOKE_CYCLE, optional ZEPHYR_BASE_URL.
Usage: python3 tools/export_test_cases.py test-cases.md
"""
import os,json,urllib.request,urllib.parse,re,html,sys,time
from concurrent.futures import ThreadPoolExecutor
B=os.environ.get("ZEPHYR_BASE_URL","https://prod-api.zephyr4jiracloud.com/v2")
PROJECT=os.environ["QA_PROJECT_KEY"]
first,last=os.environ["REGRESSION_CYCLES"].split("..")  # e.g. SHOP-R2..SHOP-R9
SMOKE=os.environ["SMOKE_CYCLE"]  # e.g. SHOP-R1
lo,hi=int(first.rsplit("R",1)[1]),int(last.rsplit("R",1)[1])
H={"Authorization":"Bearer "+os.environ["ZEPHYR_TOKEN"],"Accept":"application/json"}
def get(p,q=None):
    for a in range(4):
        try:
            r=urllib.request.Request(B+p+("?"+urllib.parse.urlencode(q) if q else ""),headers=H)
            return json.load(urllib.request.urlopen(r,timeout=60))
        except Exception as e:
            if a==3: raise
            time.sleep(2*(a+1))
def txt(h):
    if not h or h=="None": return ""
    h=re.sub(r"</(p|li|h\d|div|tr)>|<br\s*/?>","\n",h); h=re.sub(r"<[^>]+>","",h)
    return "\n".join(l.strip() for l in html.unescape(h).splitlines() if l.strip())
def execs(k):
    out=[];s=0
    while True:
        d=get("/testexecutions",{"projectKey":PROJECT,"testCycle":k,"maxResults":500,"startAt":s})
        out+=[e["testCase"]["self"].split("/testcases/")[1].split("/")[0] for e in d["values"]]
        if d.get("isLast",True) or not d["values"]: return out
        s+=len(d["values"])
cycles=[]
for n in range(lo,hi+1):
    k=f"{PROJECT}-R{n}"; c=get(f"/testcycles/{k}")
    cycles.append((k,c["name"].split(" / ",1)[-1],execs(k)))
smoke=set(execs(SMOKE))
tcs={};s=0
while True:
    d=get("/testcases",{"projectKey":PROJECT,"maxResults":1000,"startAt":s})
    for t in d["values"]: tcs[t["key"]]=t
    if d.get("isLast",True) or not d["values"]: break
    s+=len(d["values"])
keys=sorted({k for _,_,ks in cycles for k in ks})
def steps(k):
    try:
        d=get(f"/testcases/{k}/teststeps",{"maxResults":100})
        return k,[(txt(v.get("inline",{}).get("description")),txt(v.get("inline",{}).get("expectedResult"))) for v in d.get("values",[]) if v.get("inline")]
    except Exception as e: return k,None
with ThreadPoolExecutor(6) as ex: st=dict(ex.map(steps,keys))
out=sys.argv[1]
L=["# Regression test cases (Zephyr export)","",
f"Exported from Zephyr on {time.strftime('%Y-%m-%d')}: {len(keys)} cases in {len(cycles)} cycles ({first}–{last}). `[SMOKE]` = also in the core smoke set (cycle {SMOKE}, {len(smoke)} cases).",
"Source of truth is Zephyr; regenerate this file instead of editing it.",""]
L.append("## Cycles\n"); L+= [f"- {name} ({k}): {len(ks)} cases" for k,name,ks in cycles]; L.append("")
miss=0
for k,name,ks in cycles:
    L.append(f"## {name} ({k})\n")
    for key in ks:
        t=tcs.get(key)
        if not t: miss+=1; L.append(f"### {key} (not found)\n"); continue
        tag=" [SMOKE]" if key in smoke else ""
        L.append(f"### {key}{tag}: {t['name'].strip()}")
        o=txt(t.get("objective")); p=txt(t.get("precondition"))
        if o: L.append("**Objective:** "+o.replace("\n"," / "))
        if p: L.append("**Precondition:** "+p.replace("\n"," / "))
        ss=st.get(key) or []
        for i,(dsc,exp) in enumerate(ss,1):
            line=f"{i}. {dsc.replace(chr(10),' / ')}"
            if exp: line+=f" → *{exp.replace(chr(10),' / ')}*"
            L.append(line)
        L.append("")
open(out,"w").write("\n".join(L))
print("cases",len(keys),"cycles",len(cycles),"smoke",len(smoke),"missing",miss,"no-steps",sum(1 for k in keys if not st.get(k)))
