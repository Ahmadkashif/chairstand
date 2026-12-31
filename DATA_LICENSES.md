# Data, fonts and code we use

| What | Where | Licence | Words of the licence |
|---|---|---|---|
| Body-point model, MediaPipe pose landmarker lite, by Google | `public/pose/pose_landmarker_lite.task`, fetched from Google's public model store on 2026-12-31, unchanged | Apache License 2.0, named in its [model card](https://storage.googleapis.com/mediapipe-assets/Model%20Card%20BlazePose%20GHUM%203D.pdf) | Full text in `public/pose/LICENSE-Apache-2.0.txt` |
| `@mediapipe/tasks-vision` 0.10.35, runs the model in the browser | npm. Its files are copied to `public/pose/wasm` when the app is built | Apache License 2.0 | Same text. We stay on this version because it has no usage reports to Google in it. Later ones do |
| Rokkitt and Figtree fonts | `public/fonts/` | SIL Open Font License 1.1 | Full text beside the fonts |
| VIDIMU, videos of healthy adults doing daily movements | Used to measure the counter. **Not in this repository**, neither the videos nor body points read from them. Only our own counts, in `study/truth.txt`. [Zenodo 15075076](https://zenodo.org/records/15075076), downloaded once on 2026-12-31 | Creative Commons Attribution 4.0 | "You are free to: Share ... Adapt ... for any purpose, even commercially." Credit: Martínez-Zarzuela and others, *VIDIMU. Multimodal video and IMU kinematic dataset on daily life activities using affordable devices* |
| How much a person's count moves from day to day | Two numbers in `study/change.ts`, linked in `study/README.md` | Facts aren't protected. No text or table copied | |
| People, centers and counts in samples, tests and pictures | `src/product/seed.ts`, `tests/` | Made up for this product | |

**Looked at and not used:** Stanford's sit to stand videos (no licence given), REHAB24-6 (not for commercial use), SPPB-Edge (needs a login).

**Code packages.** Production packages are MIT, Apache-2.0, ISC, BSD-3-Clause, 0BSD, MIT-0, MPL-2.0 (lightningcss), LGPL-3.0-or-later (the libvips library inside sharp, used unchanged) and CC-BY-4.0 (caniuse-lite data). No package is limited to non-commercial use.
