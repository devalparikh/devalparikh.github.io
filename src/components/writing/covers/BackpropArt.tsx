import { ArtSvg, Halftone, type ArtProps } from "./shared";

const AXES = [20, 100, 180];

/** A parallel coordinates plot. Follow one training epoch back across the fan. */
export function BackpropArt({ uid }: ArtProps) {
  return (
    <ArtSvg>
      <defs>
        <Halftone id={`${uid}-dots`} ink="k2" pitch={3.2} dot={1} />
      </defs>
      <circle cx="100" cy="80" r="65" fill={`url(#${uid}-dots)`} />
      {AXES.map((x, i) => (
        <g key={x}>
          <path d={`M${x} 12 V138`} className="sk1" strokeWidth="2.5" />
          {Array.from({ length: 9 }, (_, j) => (
            <path key={j} d={`M${x - 5} ${15 + j * 15} h10`} className="sk1" strokeWidth="1.5" />
          ))}
          <text x={x} y="155" className="cover-svg-type k1" textAnchor="middle" fontSize="10">
            {["EPOCH", "LOSS", "MAE"][i]}
          </text>
        </g>
      ))}
      {Array.from({ length: 17 }, (_, i) => (
        <path
          key={i}
          d={`M20 ${135 - i * 7.5} 100 ${Math.round(135 - 120 * Math.exp(-i / 5))} 180 ${Math.round(15 + i * 7.5 + 13 * Math.sin(i * 1.6))}`}
          className="sk1"
          fill="none"
          strokeWidth="2.2"
        />
      ))}
      <path d="M180 63 100 113 20 90" className="sg" fill="none" strokeWidth="11" />
      <path d="M180 63 100 113 20 90" className="bp-trace sk2" fill="none" strokeWidth="6" pathLength="100" strokeDasharray="100" />
      {AXES.map((x, i) => (
        <circle key={x} cx={x} cy={[90, 113, 63][i]} r="8" className="k2 sg" strokeWidth="2.5" />
      ))}
    </ArtSvg>
  );
}
