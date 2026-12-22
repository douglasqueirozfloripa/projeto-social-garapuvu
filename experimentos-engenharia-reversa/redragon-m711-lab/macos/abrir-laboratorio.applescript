do shell script "launchctl kickstart gui/$(id -u)/com.local.m711lab >/dev/null 2>&1 || launchctl bootstrap gui/$(id -u) $HOME/Library/LaunchAgents/com.local.m711lab.plist >/dev/null 2>&1 || true; for i in 1 2 3 4 5 6 7 8 9 10; do curl -s -o /dev/null http://127.0.0.1:8711/ && break; sleep 0.5; done"
open location "http://127.0.0.1:8711"
