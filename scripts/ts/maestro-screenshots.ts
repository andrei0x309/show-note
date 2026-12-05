import { $ } from "bun";

const DEVICES = [
  { avd: "Pixel_8_API_35", folder: "phoneScreenshots" },
  { avd: "Tablet_7_API_35", folder: "sevenInchScreenshots" },
  { avd: "Pixel_Tablet_API_35", folder: "tenInchScreenshots" },
];

for (const device of DEVICES) {
  console.log(`📱 Booting ${device.avd}...`);
  const emulator = Bun.spawn(["emulator", "-avd", device.avd, "-no-window", "-no-audio"]);
  
  await $`adb wait-for-device`;
  // Wait for boot animation to finish
  await $`adb shell 'while [[ -z $(getprop sys.boot_completed) ]]; do sleep 1; done;'`;

  // Run your Maestro flow or adb navigation commands
  await $`mkdir -p ./screenshots/${device.folder}`;
  await $`maestro test screenshot-flow.yaml --output ./screenshots/${device.folder}`;

  await $`adb emu kill`;
  emulator.kill();
}