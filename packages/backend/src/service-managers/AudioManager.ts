import ffmpegPath from "ffmpeg-static";
import fs from "fs";
import { execFile } from "node:child_process";

export async function finalMix(options: {
  inputDir: string;
  outputPath: string;
  roomCode?: string; // optional filter
}): Promise<string> {
  return new Promise((resolve, reject) => {
    const audioClips: string[] = [];

    fs.readdir(options.inputDir, { withFileTypes: true }, (err, files) => {
      if (err) return;
      files.forEach((file) => {
        if (file.isFile()) {
          audioClips.push("-i", `${file.parentPath}${file.name}`);
        }
      });

      if (!ffmpegPath) {
        return reject(new Error("FFmpeg binary not found"));
      }

      execFile(
        ffmpegPath,
        [
          "-y",
          ...audioClips,
          "-filter_complex",
          `amix=inputs=${audioClips.length / 2}:duration=longest`,
          `${options.outputPath}/output.mp3`,
        ],
        (error, stdout, stderr) => {
          if (error) {
            console.error(stderr);
            return reject(error);
          }
          if (stdout) {
            console.log(stdout);
          }

          console.log("Mixed audio created:", "uploads/output/output.mp3");
          resolve(options.outputPath);
          // return true;
        }
      );
    });
  });

  //   return "uploads/output/output.mp3";
}
