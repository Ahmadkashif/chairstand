import { body } from "./body";

const line = (...p: [number, number][]) => `M${p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`;
/** The hall chair from the side: moulded seat and back, metal legs, tennis balls on its feet. */
export function Chair() {
  return <g className="chair"><path className="legs" d="M36 70 31 98M58 70 62 98M33 86H60" /><path className="shell" d="M27 34Q33 66 37 70Q46 73 63 70" /><circle className="ball" cx="31" cy="98" r="3.6" /><circle className="ball" cx="62" cy="98" r="3.6" /></g>;
}
/** One person. The look is chosen by number, so a class is a mix of people. */
export function Person({ t, look = 0 }: { t: number; look?: number }) {
  const b = body(t), k = look % 6;
  return (
    <g className="person" data-look={k}>
      <path className="shoe" d={line([b.ankle[0] - 3, b.ankle[1] + 3], b.toe)} /><path className="trousers" d={line(b.hip, b.knee, b.ankle)} />
      <path className="top" d={line([b.hip[0], b.hip[1] - 2], [b.neck[0], b.neck[1] + 5])} />
      <path className="skin neck" d={line(b.neck, [b.head[0] - 1, b.head[1] + 4])} />
      {k % 3 === 0 && <circle className="hair" cx={b.head[0] - 8} cy={b.head[1] - 5} r="4.2" />}
      <circle className="hair" cx={b.head[0] - 1.6} cy={b.head[1] - 1.6} r="8" /><path className="skin face" d={`M${b.head[0] - 3} ${b.head[1] - 3}a6.6 6.6 0 1 0 8 -2.6q-3 3 -8 2.6`} />
      {k % 2 === 1 && <path className="glasses" d={`M${b.head[0] - 1} ${b.head[1] + 0.6}h5.4m-1.4 -2.2h3v3.6h-3z`} />}
      <path className="sleeve" d={line([b.neck[0], b.neck[1] + 6], b.elbow)} /><path className="sleeve" d={line(b.elbow, [b.hand[0] + 1, b.hand[1] + 6])} /><circle className="skin" cx={b.hand[0] + 1} cy={b.hand[1] + 4} r="2.8" />
    </g>
  );
}
/** The bones the camera sees, over the drawn person. */
export function Bones({ t }: { t: number }) {
  const b = body(t);
  return <g className="bones"><path d={line(b.neck, b.hip, b.knee, b.ankle)} />{[b.neck, b.hip, b.knee, b.ankle].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.4" />)}</g>;
}
