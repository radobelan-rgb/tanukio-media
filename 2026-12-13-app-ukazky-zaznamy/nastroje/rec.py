import sys, time, subprocess
sys.path.insert(0, r"G:/GPT/Tanukio reklama/play-1.2.0/tools")
import shots
from pathlib import Path
shots.APK = Path(r"G:/GPT/_tanukio_shots/app/build/outputs/apk/debug/app-debug.apk")
D = shots.Dev("emulator-5580")
