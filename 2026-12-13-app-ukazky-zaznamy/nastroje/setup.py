from rec import *
import time
PKG = shots.PKG
def status():
    for c in ["settings put global sysui_demo_allowed 1",
              "am broadcast -a com.android.systemui.demo -e command enter",
              "am broadcast -a com.android.systemui.demo -e command clock -e hhmm 0941",
              "am broadcast -a com.android.systemui.demo -e command battery -e level 100 -e plugged false",
              "am broadcast -a com.android.systemui.demo -e command network -e wifi show -e level 4 -e fully true",
              "am broadcast -a com.android.systemui.demo -e command network -e mobile hide",
              "am broadcast -a com.android.systemui.demo -e command notifications -e visible false"]:
        D.sh(c, check=False)
shots.Dev.demo_mode = lambda self: status()

def clear_all_notifs():
    D.sh("cmd statusbar expand-notifications"); time.sleep(1.5)
    n = D.by_text("Clear all")
    if n: D.tap(n[0], wait=1.0)
    D.sh("cmd statusbar collapse", check=False); time.sleep(0.8)

def reset(notifs=True):
    exec(open("prep.py", encoding="utf-8").read().split("from rec import *")[1], globals())
    status()
    D.sh("cmd notification allow_listener com.tanukio.app.dev/com.tanukio.app.notifications.PaymentNotificationListenerService", check=False)
    if notifs:
        D.tap_xy(970, 235, wait=2.5)          # settings gear
        for _ in range(3): D.swipe(1500, 500, ms=500)
        D.tap(D.by_text("Payments from notifications")[0], wait=2.5)
        D.tap_xy(927, 422, wait=2)            # Detect card payments
        c = D.by_text("Continue with limited functionality")
        if c: D.tap(c[0], wait=1.5)
        t = D.by_text("Detected payments")
        if t:
            y = (D.bounds(t[0])[1] + 50)
            D.tap_xy(906, y, wait=1.5)        # alert toggle
        D.back(); D.back(); time.sleep(1)
    # dismiss the warranty "To check" card so Home is clean
    g = D.by_text("Got it")
    if g: D.tap(g[0], wait=1.2)
    clear_all_notifs()
    status()
