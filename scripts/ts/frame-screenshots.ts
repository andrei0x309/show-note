//@ts-nocheck
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { frameScreenshot } from 'appshots';
import { createCanvas, loadImage } from 'canvas';

// ==========================================
// 1. MARKETING HEADLINES PER SCREENSHOT
// ==========================================
const SLIDES = [
  {
    file: '01_home.png',
    title: 'Your Notes, Ready to Show',
    subtitle: 'Custom chronological order built your way',
  },
  {
    file: '02_search.png',
    title: 'Find Any Note in Seconds',
    subtitle: 'Instant search when you need it most',
  },
  {
    file: '03_note.png',
    title: 'Keeps Your Screen Awake',
    subtitle: 'Show notes with custom text size & alignment',
  },
  {
    file: '04_settings.png',
    title: 'Customize & Back Up Easily',
    subtitle: 'Import, export & personalize your display',
  },
];

// ==========================================
// 2. PLAY STORE TARGET PRESETS
// ==========================================
const TARGETS = [
  {
    folder: 'phoneScreenshots',
    device: 'android-phone', // 1080 x 1920
    padding: 0.05,
    titleSize: 0.058,
    subtitleSize: 0.03,
    trimMiddleGapPx: 190, // Slices out excess gap between subtitle and phone bezel
  },
  {
    folder: 'sevenInchScreenshots',
    device: 'android-tablet-10',
    padding: 0.1,
    titleSize: 0.065,
    subtitleSize: 0.032,
    trimMiddleGapPx: 0,
  },
  {
    folder: 'tenInchScreenshots',
    device: 'android-tablet-10',
    padding: 0.1,
    titleSize: 0.065,
    subtitleSize: 0.032,
    trimMiddleGapPx: 0,
  },
];

const BACKGROUND = 'linear-gradient(135deg, #0f172a, #312e81)';

// Uses @napi-rs/canvas (already loaded by appshots) to avoid Windows sharp+canvas DLL conflict
async function tightenPhoneSpacing(
  pngBuffer: Buffer,
  cutHeight: number,
): Promise<Buffer> {
  if (cutHeight <= 0) return pngBuffer;

  const img = await loadImage(pngBuffer);
  const width = img.width;
  const height = img.height;
  const cutY = 330; // Safely below subtitle text and above phone bezel
  const newHeight = height - cutHeight;

  const canvas = createCanvas(width, newHeight);
  const ctx = canvas.getContext('2d');

  // Draw top header (0 .. cutY)
  ctx.drawImage(img, 0, 0, width, cutY, 0, 0, width, cutY);
  // Draw bottom phone frame pulled up by cutHeight
  ctx.drawImage(
    img,
    0,
    cutY + cutHeight,
    width,
    height - (cutY + cutHeight),
    0,
    cutY,
    width,
    height - (cutY + cutHeight),
  );

  return canvas.toBuffer('image/png');
}

export async function frameAllScreenshots() {
  for (const target of TARGETS) {
    const rawDir = `screenshots/raw/${target.folder}`;
    const outDir = `screenshots/framed/${target.folder}`;

    console.log(`\n🎨 Framing ${target.folder} (${target.device})...`);
    await rm(outDir, { recursive: true, force: true });
    await mkdir(outDir, { recursive: true });

    for (const slide of SLIDES) {
      const inputPath = `${rawDir}/${slide.file}`;
      const outputPath = `${outDir}/${slide.file}`;

      if (!(await Bun.file(inputPath).exists())) {
        console.warn(`⚠️ Skipping missing raw screenshot: ${inputPath}`);
        continue;
      }

      console.log(`  ✨ Rendering ${slide.file}...`);
      let buffer = await frameScreenshot({
        input: inputPath,
        device: target.device,
        title: slide.title,
        subtitle: slide.subtitle,
        options: {
          background: BACKGROUND,
          textPosition: 'top',
          autoFitTitle: true,
          titleSize: target.titleSize,
          subtitleSize: target.subtitleSize,
          padding: target.padding,
          shadow: true,
        },
      });

      buffer = await tightenPhoneSpacing(buffer, target.trimMiddleGapPx);
      await writeFile(outputPath, buffer);
    }
  }

  console.log(
    '\n🎉 All framed Play Store screenshots saved to ./screenshots/framed/',
  );
}

if (import.meta.main) {
  frameAllScreenshots().catch((err) => {
    console.error('❌ Error:', err.message || err);
    process.exit(1);
  });
}
