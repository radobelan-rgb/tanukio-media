from rec import *
D.adb("install","-r","-g",str(shots.APK))
PKG=shots.PKG
D.sh(f"pm clear {PKG}",check=False)
for c in [f"pm grant {PKG} android.permission.POST_NOTIFICATIONS", f"pm grant {PKG} android.permission.CAMERA",
          "settings put system font_scale 1.0","svc power stayon true","settings put system screen_off_timeout 1800000",
          "input keyevent 224","cmd uimode night no"]:
    D.sh(c,check=False)
rec=Path(r"G:/GPT/Tanukio reklama/play-1.2.0/receipts")
D.sh(f"run-as {PKG} mkdir -p files/receipts",check=False)
for i in (1,2,3):
    D.adb("push",str(rec/f"demo_{i}.jpg"),f"/data/local/tmp/demo_{i}.jpg")
    D.sh(f"run-as {PKG} cp /data/local/tmp/demo_{i}.jpg files/receipts/demo_{i}.jpg",check=False)
D.sh("rm -f /sdcard/Pictures/*.jpg",check=False)
D.adb("push",r"G:/GPT/Tanukio reklama/App-ukazky-2026-12/nastroje/greenleaf.jpg","/sdcard/Pictures/greenleaf.jpg")
D.sh("am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d file:///sdcard/Pictures/greenleaf.jpg",check=False)
D.sh(f"cmd locale set-app-locales {PKG} --locales en",check=False)
D.sh(f"am start -W -n {PKG}/com.tanukio.app.debug.MarketingDemoSeedActivity --es lang en")
for _ in range(120):
    out=D.sh(f"run-as {PKG} cat files/demo-seed-result.txt",check=False).strip()
    if out.startswith(("OK","FAIL")): break
    time.sleep(1)
print("seed:",out)
D.sh(f"am force-stop {PKG}")
D.demo_mode()
D.launch()
