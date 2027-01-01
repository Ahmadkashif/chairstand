"use client";
import Link from "next/link";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { type Change, HEADS, say } from "@/engine/change";
import { Counter, SECONDS, result } from "@/engine/count";
import { framing, look } from "@/engine/pose";
import { draw, eye } from "./eye";
import { Chair, Person as Drawn } from "./figure";
import { send } from "./send";
import { type Sound, tell, wake } from "./sound";

export type Who = { id: string; name: string; camera: boolean; open: boolean; done: number | null; last: string | null };
type Way = "camera" | "file" | "tap" | "typed";
type Phase = "set" | "ready" | "go" | "done" | "saved";
const WAYS: [Way, string][] = [["camera", "Camera"], ["file", "A video"], ["tap", "Tap"], ["typed", "Type it in"]];
/** Added to a video's own time, so there is room before its first moment. */
const LEAD = 1000;
/** Under 4 pictures a second stands get lost (study/README.md). */
const TOO_SLOW = 250;
const words = (e: unknown) => {
  const n = (e as Error).name;
  if (n === "NotAllowedError") return "This browser blocked the camera. Allow it next to the web address, or count by tapping.";
  if (n === "NotFoundError") return "This device has no camera. Count by tapping, or choose a video.";
  if (n === "NotReadableError") return "Another app is using the camera. Close it and try again.";
  return "The camera counter could not start. Count by tapping.";
};

export function TestDay({ people, today }: { people: Who[]; today: string }) {
  const [list, setList] = useState(people), [at, setAt] = useState<string | null>(null), stage = useRef<HTMLDivElement>(null);
  const [way, setWay] = useState<Way>("camera"), [sound, setSound] = useState<Sound>("voice"), [day, setDay] = useState(today);
  useEffect(() => { const s = localStorage.getItem("chairstand-sound"); if (s === "beep" || s === "off") setSound(s); }, []);
  const who = list.find((p) => p.id === at), able = list.filter((p) => p.open), left = able.filter((p) => p.done === null && p.id !== at), next = left[0];
  const go = (id: string) => { setAt(id); requestAnimationFrame(() => stage.current?.focus()); };
  return (
    <div className="test-day" data-on={who ? true : undefined}>
      <ul className="row-of-chairs" aria-label="Who is next?">{list.map((p, i) => (
        <li key={p.id}>{p.open
          ? <button type="button" aria-pressed={p.id === at} data-done={p.done !== null || undefined} onClick={() => go(p.id)}><svg viewBox="8 -13 82 117" aria-hidden="true"><Chair /><Drawn t={p.id === at ? 1 : 0} look={i} /></svg><b>{p.name}</b><span>{p.done !== null ? `${p.done} today` : (p.last ?? "first test")}</span></button>
          : <span className="closed"><b>{p.name}</b><span>with their instructor</span></span>}</li>
      ))}</ul>
      {who && <div className="stage" ref={stage} tabIndex={-1} aria-label={`Test for ${who.name}`} role="region">
        <div className="stage-top"><h2>{who.name}</h2>
          <fieldset className="ways"><legend className="hide">How to count</legend>{WAYS.map(([w, t]) => <label key={w}><input type="radio" name="way" checked={way === w} onChange={() => setWay(w)} />{t}</label>)}</fieldset></div>
        {(way === "camera" || way === "file") && !who.camera
          ? <p className="no-camera">{who.name} hasn&apos;t agreed to the camera. Choose Tap, or <Link href={`/app/people/${who.id}#agreed`}>write down that they agree</Link>.</p>
          : <Run key={`${who.id} ${way}`} who={who} way={way} day={day} sound={sound}
            saved={(n) => setList((l) => l.map((p) => (p.id === who.id ? { ...p, done: n } : p)))} next={next ? () => go(next.id) : null} nextName={next?.name} />}
        <div className="stage-foot"><label>Day of the test <input type="date" value={day} max={today} onChange={(e) => setDay(e.target.value)} /></label>
          <label>Sound <select value={sound} onChange={(e) => { const s = e.target.value as Sound; setSound(s); localStorage.setItem("chairstand-sound", s); }}><option value="voice">Say the count</option><option value="beep">Beep</option><option value="off">Silent</option></select></label></div>
      </div>}
    </div>
  );
}

function Run({ who, way, day, sound, saved, next, nextName }: { who: Who; way: Way; day: string; sound: Sound; saved: (n: number) => void; next: (() => void) | null; nextName?: string }) {
  const seeing = way === "camera" || way === "file";
  const [phase, setPhase] = useState<Phase>(way === "typed" ? "done" : "set"), [n, setN] = useState(0), [left, setLeft] = useState(SECONDS), [tip, setTip] = useState(""), [error, setError] = useState(""), [note, setNote] = useState("");
  const [front, setFront] = useState(false), [file, setFile] = useState<string | null>(null), [live, setLive] = useState(false), [slow, setSlow] = useState(false), [seen, setSeen] = useState<number | null>(null), [change, setChange] = useState<Change | null>(null);
  const video = useRef<HTMLVideoElement>(null), canvas = useRef<HTMLCanvasElement>(null), counter = useRef(new Counter()), now = useRef<Phase>(phase), began = useRef(0), ear = useRef(sound), tapped = useRef(0), sits = useRef<number | null>(null), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  ear.current = sound; now.current = phase;

  const clock = () => (way === "file" ? video.current!.currentTime * 1000 + LEAD : performance.now());
  function finish(count: number) {
    if (now.current !== "go") return;
    now.current = "done"; setPhase("done"); setN(count); setLeft(0); if (seeing) setSeen(count);
    if (way === "file") video.current?.pause(); else if (canvas.current) draw(canvas.current, canvas.current.width, canvas.current.height, undefined);
    tell(ear.current, `Stop. ${count}.`, "stop");
  }
  const done = useRef(finish); done.current = finish;

  // The camera, or a video from this device.
  useEffect(() => {
    if (!seeing || (way === "file" && !file)) return;
    const v = video.current!; let stop = false, stream: MediaStream | null = null, frame = 0, last = -1, stamp = 0, cost = 0;
    setError(""); setLive(false); setTip("Getting the counter ready. The first time takes a moment.");
    (async () => {
      const found = eye();
      if (way === "camera") {
        if (!navigator.mediaDevices) throw Object.assign(new Error(), { name: "NotFoundError" });
        stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: front ? "user" : "environment", width: { ideal: 960 }, height: { ideal: 720 } } });
        if (stop) { stream.getTracks().forEach((t) => t.stop()); return; }
        v.srcObject = stream; await v.play();
      } else { v.srcObject = null; v.src = file!; }
      const model = await found;
      if (stop) return;
      setLive(true); setTip("");
      const step = () => {
        if (stop || !canvas.current) return;
        frame = requestAnimationFrame(step);
        // Nobody uses the pictures after the count, and reading them makes the page slow.
        if (now.current === "done" || now.current === "saved") return;
        if (v.readyState < 2 || !v.videoWidth || v.currentTime === last) return;
        last = v.currentTime; stamp = Math.max(stamp + 1, performance.now());
        const t = clock(), p = model.detectForVideo(v, stamp).landmarks[0], took = performance.now() - stamp;
        cost = cost ? cost * 0.8 + took * 0.2 : Math.min(took, TOO_SLOW);
        // A video can wait for a slow device. The camera can't.
        if (way === "file") v.playbackRate = Math.max(0.1, Math.min(1, 90 / cost)); setSlow(cost > TOO_SLOW - (way === "file" ? 70 : 0));
        draw(canvas.current, v.videoWidth, v.videoHeight, p);
        if (now.current === "set" || now.current === "ready") { setTip(framing(p) ?? "Good. I can see the whole person."); sits.current = look(p, v.videoWidth / v.videoHeight)?.rise ?? null; if (now.current === "ready") counter.current.see(t, sits.current); return; }
        if (now.current !== "go" || t - began.current >= SECONDS * 1000) return;
        const told = counter.current.see(t, look(p, v.videoWidth / v.videoHeight)?.rise ?? null);
        if (told?.kind === "stand") { setN(told.n); setTip(""); tell(ear.current, String(told.n)); }
        if (told?.kind === "half") setTip("Not counted: not all the way up.");
        if (told?.kind === "lost") setTip("I lost sight of them for a moment. Check the count.");
      };
      step();
    })().catch((e) => { if (!stop) { setError(words(e)); setTip(""); } });
    return () => { stop = true; cancelAnimationFrame(frame); stream?.getTracks().forEach((t) => t.stop()); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seeing, way, front, file]);

  // The clock.
  useEffect(() => {
    if (phase !== "go") return;
    const tick = setInterval(() => {
      const gone = clock() - began.current, over = way === "file" && video.current!.ended;
      setLeft(Math.max(0, Math.ceil(SECONDS - gone / 1000)));
      if (gone >= SECONDS * 1000 || over) { if (seeing) counter.current.end(clock()); done.current(seeing ? counter.current.n : tapped.current); }
    }, 50);
    return () => clearInterval(tick);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);
  useEffect(() => () => { clearTimeout(timer.current); if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel(); }, []);
  useEffect(() => {
    if (phase !== "go" && phase !== "ready") return;
    let lock: { release: () => Promise<void> } | null = null, off = false;
    navigator.wakeLock?.request("screen").then((l) => { if (off) void l.release(); else lock = l; }).catch(() => {});
    return () => { off = true; void lock?.release(); };
  }, [phase]);

  function start() {
    wake(); counter.current = new Counter(); tapped.current = 0; setN(0); setSeen(null); setLeft(SECONDS); setPhase("ready"); setTip("");
    tell(sound, "Ready", "go");
    const begin = async () => { if (way === "file") { if (sits.current !== null) counter.current.seated(clock(), sits.current); await video.current!.play(); } began.current = clock(); counter.current.n = 0; setPhase("go"); tell(ear.current, "Go", "go"); };
    if (way === "file") void begin(); else timer.current = setTimeout(begin, 2000);
  }
  const tap = () => { if (now.current !== "go") return; tapped.current++; setN(tapped.current); tell(ear.current, String(tapped.current)); };
  const again = () => { if (way === "file") video.current!.currentTime = (began.current - LEAD) / 1000; setPhase(way === "typed" ? "done" : "set"); setChange(null); setNote(""); setN(0); setLeft(SECONDS); };

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setNote("");
    const f = new FormData(e.currentTarget), arms = f.has("arms"), score = Number(f.get("score"));
    try {
      const got = await send<{ change: Change }>("/api/tests", { person_id: who.id, kind: "chair", day, score, arms, how: seeing ? "camera" : way, seen, note: String(f.get("note") ?? "") });
      setChange(got.change); setPhase("saved"); saved(result(score, arms));
    } catch (x) { setNote((x as Error).message); }
  }

  return (
    <div className="run" data-phase={phase} data-way={way}>
      {seeing && <div className="view" data-empty={!live || undefined}>
        <video ref={video} muted playsInline controls={way === "file" && phase === "set"} /><canvas ref={canvas} aria-hidden="true" />
        {way === "file" && !file && <label className="pick">Choose a video on this device<input type="file" accept="video/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) setFile(URL.createObjectURL(f)); }} /><small>It is read here and never sent.</small></label>}
      </div>}
      <div className="score">
        {(phase === "ready" || phase === "go" || phase === "set") && way !== "typed" && <p className="count" aria-live={phase === "go" ? "polite" : "off"}><b>{phase === "ready" ? "Ready" : n}</b><span>{phase === "ready" ? "" : `${left} seconds`}</span></p>}
        {error && <p role="alert">{error}</p>}
        {tip && <p role="status" className="tip">{tip}</p>}
        {slow && (way === "camera" ? phase !== "saved" : way === "file" && phase === "go") && <p role="status" className="tip">{way === "camera" ? "This device reads pictures too slowly to be sure of every stand. Count along, or use Tap." : "This device reads pictures slowly, so the video plays slowly too. It still counts 30 seconds of the video."}</p>}
        {phase === "set" && way !== "typed" && <>
          {way === "tap" ? <p>Press start, then tap at every full stand.</p> : way === "camera" ? <p>Stand the phone where it sees head to feet, best from the side, with nobody else in the picture.</p> : file && <p>Move the video to the moment they begin. Then press start.</p>}
          <p className="do-row"><button type="button" className="main" disabled={seeing && !live} onClick={start}>Start 30 seconds</button> {way === "camera" && live && <button type="button" onClick={() => setFront(!front)}>Use the other camera</button>}</p></>}
        {phase === "go" && way === "tap" && <button type="button" className="tap" autoFocus onClick={tap}>Tap at each stand</button>}
        {(phase === "go" || phase === "ready") && <button type="button" onClick={() => { clearTimeout(timer.current); video.current?.pause(); again(); if (way === "camera") void video.current?.play(); }}>Stop and start over</button>}
        {phase === "done" && <form onSubmit={save} className="keep">
          <label className="big">Full stands in 30 seconds<input name="score" type="number" min={0} max={60} step={1} required inputMode="numeric" defaultValue={way === "typed" ? "" : n} autoFocus /></label>
          {seen !== null && <p>The camera counted {seen}. If you counted something else, change it.</p>}
          <label className="tick"><input type="checkbox" name="arms" /> They pushed up with their arms. The test&apos;s rules make this 0.</label>
          <label>Note, if it helps later<input name="note" maxLength={300} placeholder="Used the higher chair" /></label>
          <p role="alert">{note}</p>
          <p className="do-row"><button type="submit" className="main">Save</button> {way !== "typed" && <button type="button" onClick={() => { again(); if (way === "camera") void video.current?.play(); }}>Do it again</button>}</p></form>}
        {phase === "saved" && change && <div className="told" data-state={change.standing}><h3>{HEADS[change.standing]}</h3><p>{say(change)}</p>
          <p className="do-row">{next && <button type="button" className="main" autoFocus onClick={next}>Next: {nextName}</button>} <button type="button" onClick={again}>Another test for {who.name}</button> <Link href={`/app/people/${who.id}`}>Open {who.name}&apos;s page</Link></p>{!next && <p>That was everyone.</p>}</div>}
      </div>
    </div>
  );
}

/** One leg, by stopwatch. The camera is not used, because we have not tested it for this. */
export function Balance({ personId, today }: { personId: string; today: string }) {
  const [began, setBegan] = useState<number | null>(null), [t, setT] = useState(0), [error, setError] = useState(""), [over, setOver] = useState(false);
  useEffect(() => { if (began === null) return; const i = setInterval(() => { const s = (performance.now() - began) / 1000; setT(Math.min(60, s)); if (s >= 60) { setBegan(null); setOver(true); } }, 50); return () => clearInterval(i); }, [began]);
  const save = async () => { try { await send("/api/tests", { person_id: personId, kind: "balance", day: today, score: Math.round(t * 10) / 10, how: "tap" }); window.location.reload(); } catch (e) { setError((e as Error).message); } };
  return <div className="balance"><p className="secs"><b>{t.toFixed(1)}</b> seconds</p><p className="do-row">{began !== null ? <button type="button" className="main" onClick={() => { setBegan(null); setOver(true); }}>Foot down</button> : <button type="button" className={over ? "" : "main"} onClick={() => { setT(0); setOver(false); setBegan(performance.now()); }}>{over ? "Time it again" : "Foot up, start"}</button>} {over && <button type="button" className="main" onClick={save}>Save</button>}</p><p role="alert">{error}</p></div>;
}
