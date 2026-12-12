import { ArtSvg, Halftone, type ArtProps } from "./shared";

const MESSAGE = "M33 10h79a20 20 0 0 1 20 20v40a20 20 0 0 1-20 20H61l-30 23 5-23h-3a20 20 0 0 1-20-20V30a20 20 0 0 1 20-20Z";
const REPLY = "M98 62h68a19 19 0 0 1 19 19v36a19 19 0 0 1-19 19h-5l4 21-27-21H98a19 19 0 0 1-19-19V81a19 19 0 0 1 19-19Z";

/** In comes a message, out comes its tone. */
export function ChatArt({ uid }: ArtProps) {
  return (
    <ArtSvg>
      <defs>
        <Halftone id={`${uid}-dots`} ink="k2" pitch={3} dot={0.95} />
      </defs>
      <path d={MESSAGE} transform="translate(9 9)" fill={`url(#${uid}-dots)`} />
      <path d={MESSAGE} className="k1" />
      {[45, 70, 95].map((cx, i) => (
        <circle key={cx} cx={cx} cy="46" r="8" className="chat-dot g" style={{ animationDelay: `${i * 160}ms` }} />
      ))}
      <g className="chat-tone" style={{ transformOrigin: "132px 100px" }}>
        <path d={REPLY} className="k2 sg" strokeWidth="5" strokeLinejoin="round" />
        <g className="sg" strokeWidth="6" strokeLinecap="round" fill="none">
          <path d="M119 84v8 M145 84v8 M110 105c8 21 36 21 44 0" />
        </g>
        <path d="M151 46l6-14 M164 54l16-9 M138 44l-1-9" className="sk2" strokeWidth="4" strokeLinecap="round" />
      </g>
    </ArtSvg>
  );
}
