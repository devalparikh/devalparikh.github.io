import { ArtSvg, Halftone, type ArtProps } from "./shared";

const NODES = [
  [18, 83], [44, 32], [64, 125], [92, 63], [122, 18],
  [146, 93], [178, 45], [185, 115], [24, 145],
];

/** Typed edges fan out from the query. The lens picks out one two-hop path. */
export function GraphRagArt({ uid }: ArtProps) {
  return (
    <ArtSvg>
      <defs>
        <Halftone id={`${uid}-dots`} ink="k1" pitch={3.6} dot={0.9} />
      </defs>
      <circle cx="92" cy="72" r="63" fill={`url(#${uid}-dots)`} />
      <g fill="none" strokeWidth="2" className="sk2">
        <path d="M24 145 18 83 44 32 122 18 178 45 185 115 146 93 64 125 24 145 M18 83 64 125 44 32 92 63 122 18 146 93 178 45" />
        <path d="M64 125 92 63 178 45 M92 63 185 115" strokeDasharray="4 5" />
      </g>
      <path d="M18 83 92 63 146 93" fill="none" className="sk1" strokeWidth="5" />
      {NODES.map(([x, y], i) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          {i % 3 === 1 ? (
            <rect x="-7" y="-7" width="14" height="14" className="k2 sg" strokeWidth="2" />
          ) : (
            <circle r={i === 3 ? 15 : 9} className="k1 sg" strokeWidth="2" />
          )}
        </g>
      ))}
      <circle cx="92" cy="63" r="6" className="g" />
      <g className="gr-lens" fill="none">
        <path d="M127 105 170 148" strokeWidth="18" strokeLinecap="round" className="sg" />
        <path d="M127 105 170 148" strokeWidth="12" strokeLinecap="round" className="sk2" />
        <circle cx="92" cy="70" r="49" className="sg" strokeWidth="11" />
        <circle cx="92" cy="70" r="49" className="sk2" strokeWidth="6" />
        <path d="M57 53 A39 39 0 0 1 77 34" className="sk2" strokeWidth="3" strokeLinecap="round" />
      </g>
    </ArtSvg>
  );
}
