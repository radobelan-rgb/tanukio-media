"""Records the Tanukio app clips on emulator-5580.  python record.py <A|B|B2|C|D> <touch 0|1> [suffix]"""
import subprocess, sys, time, json
from pathlib import Path
from setup import *
OUT = Path(r"G:/GPT/Tanukio reklama/App-ukazky-2026-12/zaznamy")
ADB = shots.ADB
LOG = []

class Rec:
    def __init__(self, name):
        self.name = name
    def __enter__(self):
        D.sh("rm -f /sdcard/rec.mp4", check=False)
        self.p = subprocess.Popen([ADB, "-s", D.s, "shell", "screenrecord", "--bit-rate", "16000000", "--time-limit", "120", "/sdcard/rec.mp4"])
        time.sleep(1.2)
        self.t0 = time.time()
        return self
    def mark(self, what):
        t = round(time.time() - self.t0, 2); LOG.append((self.name, t, what)); print(f"  {t:6.2f}s {what}")
    def __exit__(self, *a):
        time.sleep(0.5)
        D.sh("pkill -INT screenrecord", check=False)
        self.p.wait(timeout=20); time.sleep(1.5)
        D.adb("pull", "/sdcard/rec.mp4", str(OUT / f"{self.name}.mp4"))

def slow_swipe(y1, y2, ms=1400, wait=1.2):
    D.sh(f"input swipe 540 {y1} 540 {y2} {ms}"); time.sleep(wait)

def tab(name, wait=2.5):
    n = [x for x in D.by_text(name) if D.bounds(x)[1] > 1650]
    D.tap(n[0], wait=wait)

def wait_text(*t, timeout=30, contains=False):
    end = time.time() + timeout
    while time.time() < end:
        r = D.by_text(*t, contains=contains)
        if r: return r
        time.sleep(0.3)
    raise RuntimeError(f"not found {t}")

def spend():
    r = D.dump(); n = D.by_text("You can still spend", root=r)
    y = D.bounds(n[0])[3]
    v = [x.get("text") for x in r.iter("node") if (x.get("text") or "").startswith("€") and D.bounds(x)[1] >= y][:1]
    return v[0] if v else "?"

def clip_A(name):
    with Rec(name) as R:
        R.mark(f"Home, can still spend {spend()}"); time.sleep(1.5)
        D.tap_xy(540, 1765, wait=1.8); R.mark("+ sheet")
        D.sh("input tap 540 1095"); R.mark("tap Scan a receipt"); time.sleep(0.7)
        D.sh("input tap 243 1602"); R.mark("tap Import from gallery")
        ph = D.wait_for(lambda r: [n for n in r.iter("node") if (n.get("content-desc") or "").startswith("Photo taken")], 20)
        time.sleep(0.8); D.tap(ph[0], wait=1.2); R.mark("photo picked")
        d = D.by_text("Done")
        if d: D.tap(d[0], wait=1.0)
        wait_text("Next"); time.sleep(1.5)
        D.sh("input tap 784 1772"); R.mark("tap Next (scan handed to Tanukio)")
        t = time.time()
        while True:
            r = D.dump()
            if [n for n in r.iter("node") if n.get("class") == "android.widget.EditText"] and D.by_text("Save expense", root=r):
                break
        R.mark(f"form filled (+{time.time()-t:.1f}s after Next incl. ~1s dump lag)")
        vals = [n.get("text") for n in r.iter("node") if n.get("text")]
        R.mark("form: " + " | ".join(v for v in vals if any(k in v for k in ("Receipt", "25", "›", "GREEN", "SPAR"))))
        time.sleep(2.0)
        if not any("›" in v for v in vals):
            g = D.by_text("Groceries")
            if g: D.tap(g[0], wait=1.8); R.mark("category chip Groceries")
        time.sleep(1.0)
        D.tap(D.by_text("Save expense")[0], wait=2.5); R.mark("Save expense")
        wait_text("You can still spend"); time.sleep(0.5)
        R.mark(f"Home, can still spend {spend()}"); time.sleep(3.0)

def notif_shade_tap():
    D.sh("cmd statusbar expand-notifications"); time.sleep(2.0)
    n = wait_text("Payment needs confirmation", "New payment", "Payment recognized", contains=True, timeout=10)
    return n

def clip_B(name, via_card=False):
    from bank import bank
    with Rec(name) as R:
        R.mark(f"Home, can still spend {spend()}"); time.sleep(1.5)
        bank("Payment approved", "€25.31 at GREENLEAF, Visa •• 4821"); R.mark("bank notification posted (Demo Bank)")
        t = time.time()
        while True:
            l = D.sh("cmd notification list", check=False)
            if any(s.startswith("0|com.tanukio.app.dev|0|") and "Aggregate" not in s and len(s.split("|")[3]) > 20 for s in l.splitlines()):
                break
            time.sleep(0.1)
        R.mark(f"Tanukio suggestion notification posted (+{time.time()-t:.2f}s)")
        time.sleep(3.5)
        if via_card:
            D.sh("cmd statusbar collapse", check=False); time.sleep(1.0)
            wait_text("Confirm", timeout=10); time.sleep(1.5)
            c = [n for n in D.by_text("Confirm")]; D.tap(c[0], wait=2.5); R.mark("Confirm on Home card")
        else:
            n = notif_shade_tap(); R.mark("shade open"); time.sleep(1.5)
            D.tap(n[0], wait=2.5); R.mark("tap Tanukio notification")
        r = D.dump()
        if D.by_text("Save expense", root=r):
            time.sleep(1.5)
            g = [x for x in D.by_text("Groceries", root=r)]
            if g: D.tap(g[0], wait=1.5); R.mark("category Groceries")
            time.sleep(1.0)
            D.tap(D.by_text("Save expense")[0], wait=2.5); R.mark("Save expense")
        wait_text("You can still spend"); time.sleep(0.5)
        R.mark(f"Home, can still spend {spend()}"); time.sleep(3.0)

def clip_C(name):
    X = {"Today": 116, "History": 327, "Budget": 751, "Documents": 963}
    def go(t, wait=2.0): D.sh(f"input tap {X[t]} 1765"); time.sleep(wait)
    with Rec(name) as R:
        R.mark("Today"); time.sleep(2.0)
        slow_swipe(1400, 800, ms=1300, wait=1.5)
        go("History"); R.mark("History list"); time.sleep(0.5)
        slow_swipe(1400, 800, ms=1300, wait=1.0)
        slow_swipe(800, 1400, ms=900, wait=0.8)
        D.sh("input tap 786 489"); time.sleep(2.0); R.mark("History > Insights"); time.sleep(0.5)
        slow_swipe(1400, 750, ms=1300, wait=1.5)
        go("Budget"); R.mark("Budget"); time.sleep(0.5)
        slow_swipe(1400, 750, ms=1300, wait=1.5)
        go("Documents"); R.mark("Documents (warranties)"); time.sleep(0.5)
        slow_swipe(1400, 800, ms=1300, wait=1.5)
        go("Today", wait=2.5); R.mark("Today")

def shot(name):
    status(); time.sleep(0.6)
    (OUT / "screenshots").mkdir(exist_ok=True)
    (OUT / "screenshots" / f"{name}.png").write_bytes(D.adb("exec-out", "screencap -p", binary=True))

def clip_D():
    shot("01-today")
    tab("History"); shot("02-history")
    D.tap(D.by_text("Insights")[0], wait=2.5); shot("03-insights")
    tab("Budget"); shot("04-budget")
    tab("Documents"); shot("05-documents")
    tab("Today", wait=1.5)
    D.tap_xy(540, 1765, wait=2); shot("06-add-sheet"); D.back()

if __name__ == "__main__":
    what, touch = sys.argv[1], sys.argv[2]
    suffix = sys.argv[3] if len(sys.argv) > 3 else ""
    reset(notifs=what.startswith("B"))
    D.sh(f"settings put system show_touches {touch}")
    status(); time.sleep(2)
    tag = "-dotyky" if touch == "1" else ""
    if what == "A": clip_A(f"A-scan-foto{tag}{suffix}")
    if what == "B": clip_B(f"B-notifikacia{tag}{suffix}")
    if what == "B2": clip_B(f"B2-notifikacia-karta{tag}{suffix}", via_card=True)
    if what == "C": clip_C(f"C-prechadzka{tag}{suffix}")
    if what == "D": clip_D()
    with open(OUT / "casy.log", "a", encoding="utf-8") as f:
        for n, t, w in LOG: f.write(f"{n}\t{t}\t{w}\n")
