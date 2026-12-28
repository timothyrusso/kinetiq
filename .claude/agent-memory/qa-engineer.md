# qa-engineer memory: operational lessons

Read at the start of every run. Append only under the rules in the plugin's
agent-memory/README.md. Humans curate at PR review.

## Known environment

- Simulator: iPhone 17 Pro (`qa.simulator` in `kit.config.json`); `npm run ios` targets it.
- Metro: port 8084 only (`npx expo start --dev-client --port 8084`). 8081 belongs to another
  project on this machine and 8082 to a long-running Metro: never start or stop either.
- Stop any Metro or simulator process the run started before reporting.
- Linux VPS (Android only, no iOS or watch): emulator AVD `qa35`, x86_64. Load the SDK paths first
  with `. ~/.profile`, then boot it with `emulator -avd qa35 -no-window -no-audio -gpu
  swiftshader_indirect`.

## Lessons

- [2026-09-26] The iOS 26.5 and watchOS 26.5 simulator pair cannot deliver `transferUserInfo` or
  `transferFile`: both report success on the sender and never arrive. `sendMessage` and the
  application context work, so phone to watch snapshots can be checked on the simulator, but a
  workout sent from the watch to the phone inbox only arrives on hardware.
- [2026-09-26] The phone reports the watch app installed only after the watch app has been
  installed and launched on the watch simulator and the phone app relaunched.
- [2026-12-27] The Linux VPS has 7.6 GB of RAM: build with the emulator off
  (`npx expo prebuild --platform android`, then in `android/` `./gradlew :app:assembleDebug
  -PreactNativeArchitectures=x86_64`, then `./gradlew --stop`), and only then boot `qa35` and
  `adb install -r` the APK.
- [2026-12-27] To attach the dev build on Android: `adb reverse tcp:8084 tcp:8084`, then open
  `kinetiq://expo-development-client/?url=http%3A%2F%2Flocalhost%3A8084`. The first bundle takes
  about 40 seconds on a blank screen.
- [2026-12-27] The first dev launch on `qa35` can pass the app's 5 second start deadline and show
  "Try again" and "Reset local data" for a moment. Wait for it to clear, never press reset, and
  report it only if it stays or a second launch shows it.
- [2026-12-27] The dev client's floating gear covers header actions and row buttons, and a tap
  there opens the dev menu: drag it to an empty spot with `adb shell input swipe` first.
- [2026-12-27] On `qa35`, `agent-device fill` and `type` did not commit into the app's text fields:
  tap the field and use `adb shell input text` (`%s` for a space). No keyboard shows then, so
  Back leaves the screen instead of closing a keyboard.
