# `-stabilize` test clips

Upload to `https://abhitronix.github.io/html/vidstab_tests/`, except the `no-licence-do-not-upload-yet` folder.

Expected result for every clip: the same number of frames, shape and exit code (`0`) with `-stabilize` as without it.

| File | Frames | Frame shape | Covers | Made from |
|---|---|---|---|---|
| `shaky.mp4` | 132 | 360x640 | shaky video | BBB |
| `normal.mp4` | 132 | 720x1280 | steady video | BBB |
| `black.mp4` | 50 | 240x320 | nothing to track | FFmpeg |
| `noise.mp4` | 25 | 240x320 | no real motion to match | FFmpeg |
| `cuts_black.mp4` | 75 | 240x320 | scene cuts, black in between | FFmpeg |
| `one_frame.mp4`, `three_frames.mp4` | 1, 3 | 240x320 | too short to smooth | FFmpeg |
| `tiny_16x16.mp4`, `tiny_64x64.mp4` | 25 | 16x16, 64x64 | smaller than measurement fields | FFmpeg |
| `odd_420.mkv`, `odd_444.mp4` | 25 | 240x320 | odd source size (321x241) | FFmpeg |
| `size_change.ts` | 50 | 240x320 | resolution changes mid-stream | FFmpeg |
| `vfr.mp4` | 49 | 360x640 | variable framerate | BBB |
| `rotated.mp4` | 25 | 640x360 | 90° rotation metadata | BBB |
| `interlaced.mp4` | 13 | 360x640 | interlaced | BBB |
| `anamorphic.mp4` | 25 | 360x640 | non-square pixels | BBB |
| `ten_bit422.mkv` | 25 | 360x640 | 10-bit 4:2:2 (HEVC) | BBB |
| `gray.mkv` | 25 | 360x640 | grayscale | BBB |
| `anim.gif` | 25 | 180x320 | RGB frames, crash vid.stab without the guard | BBB |
| `corrupt.ts`, `truncated.ts` | 132, 21 | 720x1280 | damaged files | BBB |
| `raw.h264` | 50 | 720x1280 | no duration, so not stabilized (warning) | BBB |

BBB: derived from *Big Buck Bunny*, (c) 2008 Blender Foundation, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). FFmpeg: generated with FFmpeg's `lavfi` sources.

`no-licence-do-not-upload-yet/stabfr_walking2_shaky.mp4` (249 frames, 572x1040) is from the [StabFR dataset](https://zhangleibit.github.io/download/stabfr/dataset.html), which states no licence. Get its authors' permission before re-hosting it.
