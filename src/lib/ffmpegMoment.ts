"use client";

import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile } from "@ffmpeg/util";

let ffmpeg: FFmpeg | null = null;
let ffmpegLoaded = false;

async function ensureFfmpegLoaded() {
  // ffmpeg.wasm нельзя запускать на сервере (Node.js), только в браузере
  if (typeof window === "undefined") {
    throw new Error("ffmpeg.wasm доступен только в браузере");
  }

  if (!ffmpeg) {
    ffmpeg = new FFmpeg();
  }
  if (!ffmpegLoaded) {
    await ffmpeg.load();
    ffmpegLoaded = true;
  }
}

/**
 * Обрезает видео под момент:
 * - по времени: от startSec, максимум maxDurationSec секунд
 * - по кадру: кроп до 9:16 по центру
 */
export async function trimMomentVideo(
  file: File,
  startSec: number,
  maxDurationSec: number = 15,
): Promise<File> {
  await ensureFfmpegLoaded();

  if (!ffmpeg) {
    throw new Error("FFmpeg не инициализирован");
  }

  const inputName = "input.mp4";
  const outputName = "output.mp4";

  await ffmpeg.writeFile(inputName, await fetchFile(file));

  const safeStart = Math.max(0, Math.floor(startSec));
  const safeDuration = Math.max(1, Math.round(maxDurationSec));

  await ffmpeg.exec([
    "-ss",
    String(safeStart),
    "-i",
    inputName,
    "-t",
    String(safeDuration),
    "-vf",
    "crop=ih*9/16:ih:(iw-ih*9/16)/2:0",
    "-c:v",
    "libx264",
    "-preset",
    "fast",
    "-crf",
    "23",
    "-c:a",
    "copy",
    outputName,
  ]);

  const data = await ffmpeg.readFile(outputName);

  const trimmedFile = new File(
    [data.buffer],
    file.name.replace(/\.[^/.]+$/, "") + "-moment.mp4",
    {
      type: "video/mp4",
    },
  );

  try {
    await ffmpeg.deleteFile(inputName);
  } catch {
    // ignore
  }
  try {
    await ffmpeg.deleteFile(outputName);
  } catch {
    // ignore
  }

  return trimmedFile;
}
