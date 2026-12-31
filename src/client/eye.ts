import type { NormalizedLandmark, PoseLandmarker } from "@mediapipe/tasks-vision";

let ready: Promise<PoseLandmarker> | null = null;
/** The pose model. The program and the model come from our own address and run on this device. */
export function eye(): Promise<PoseLandmarker> {
  ready ??= (async () => {
    const { FilesetResolver, PoseLandmarker } = await import("@mediapipe/tasks-vision"), files = await FilesetResolver.forVisionTasks("/pose/wasm");
    const make = (delegate: "GPU" | "CPU") => PoseLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: "/pose/pose_landmarker_lite.task", delegate }, runningMode: "VIDEO", numPoses: 1 });
    try { return await make("GPU"); } catch { return make("CPU"); }
  })();
  ready.catch(() => { ready = null; });
  return ready;
}
const BONES = [[11, 12], [11, 23], [12, 24], [23, 24], [23, 25], [24, 26], [25, 27], [26, 28]];
export function draw(canvas: HTMLCanvasElement, w: number, h: number, p: NormalizedLandmark[] | undefined) {
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  const c = canvas.getContext("2d")!; c.clearRect(0, 0, w, h);
  if (!p) return;
  for (const [width, colour] of [[w / 60, "#2b1019"], [w / 110, "#d7f23c"]] as const) {
    c.lineWidth = width; c.strokeStyle = colour; c.lineCap = "round"; c.beginPath();
    for (const [a, b] of BONES) { c.moveTo(p[a].x * w, p[a].y * h); c.lineTo(p[b].x * w, p[b].y * h); }
    c.stroke();
  }
}
