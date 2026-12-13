from rec import *
import sys, time
def bank(title, text):
    D.adb("shell", "am", "start", "-n", "com.example.demobank/.Post", "--es", "title", f"'{title}'", "--es", "text", f"'{text}'")
if __name__ == "__main__":
    bank(sys.argv[1], sys.argv[2]); time.sleep(4)
    print([s for s in D.sh('cmd notification list',check=False).splitlines() if 'tanukio' in s or 'demobank' in s])
