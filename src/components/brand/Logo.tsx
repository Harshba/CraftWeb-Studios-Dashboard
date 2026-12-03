import { useId } from "react";

/**
 * CraftWeb Studios brand mark, rebuilt as vector SVG from the supplied logo:
 * a glowing rounded square (cyan → blue → magenta gradient border) containing
 * a gradient line-art laptop, with the "CraftWeb / STUDIOS" lockup.
 */

function gradientIds() {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return {
    frame: `cwsFrame${id}`,
    lap: `cwsLap${id}`,
    glow: `cwsGlow${id}`,
  };
}

/** Square icon mark (laptop in glowing gradient frame). */
export function LogoMark({
  size = 44,
  className,
  glow = true,
}: {
  size?: number;
  className?: string;
  glow?: boolean;
}) {
  const ids = gradientIds();
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label="CraftWeb Studios"
    >
      <defs>
        <linearGradient id={ids.frame} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#22d3ee" />
          <stop offset="50%" stopColor="#4f7cff" />
          <stop offset="100%" stopColor="#c026d3" />
        </linearGradient>
        <linearGradient id={ids.lap} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="100%" stopColor="#22d3ee" />
        </linearGradient>
        <filter id={ids.glow} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>

      {glow && (
        <rect
          x="9"
          y="9"
          width="82"
          height="82"
          rx="21"
          fill="none"
          stroke={`url(#${ids.frame})`}
          strokeWidth="6"
          opacity="0.65"
          filter={`url(#${ids.glow})`}
        />
      )}

      <rect
        x="9"
        y="9"
        width="82"
        height="82"
        rx="21"
        fill="#0a0f22"
        stroke={`url(#${ids.frame})`}
        strokeWidth="4.5"
      />

      <g
        fill="none"
        stroke={`url(#${ids.lap})`}
        strokeWidth="5.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <rect x="35" y="30" width="30" height="23" rx="4" />
        <path d="M30.5 59 H69.5 L74 67.5 H26 Z" />
      </g>
    </svg>
  );
}

/** Compact sidebar lockup: mark + CraftWeb / STUDIOS wordmark. */
export function LogoLockup({ markSize = 40 }: { markSize?: number }) {
  return (
    <div className="flex items-center gap-3">
      <LogoMark size={markSize} className="shrink-0" />
      <div className="leading-none">
        <p className="text-[15px] font-extrabold tracking-tight text-white">
          Craft
          <span className="bg-gradient-to-r from-blue-400 via-sky-400 to-cyan-300 bg-clip-text text-transparent">
            Web
          </span>
        </p>
        <p className="mt-1 text-[9px] font-bold tracking-[0.32em] text-slate-400">STUDIOS</p>
      </div>
    </div>
  );
}

/** Full vertical lockup with tagline — used on the login page. */
export function LogoFull() {
  return (
    <div className="flex flex-col items-center">
      <LogoMark size={112} className="drop-shadow-[0_0_35px_rgba(56,189,248,0.25)]" />

      <p className="mt-6 text-[42px] font-extrabold leading-none tracking-tight sm:text-5xl">
        <span className="text-white">Craft</span>
        <span className="bg-gradient-to-r from-blue-400 via-sky-400 to-cyan-300 bg-clip-text text-transparent">
          Web
        </span>
      </p>

      <div className="mt-4 rounded-full bg-gradient-to-b from-cyan-400 via-sky-500 to-fuchsia-600 p-[2px]">
        <div className="rounded-full bg-slate-950 px-6 py-1.5">
          <span className="text-sm font-bold tracking-[0.4em] text-white">STUDIOS</span>
        </div>
      </div>

      <p className="mt-5 text-center text-sm font-medium text-slate-300 sm:text-base">
        Custom High-Converting Websites
      </p>
      <p className="mt-2.5 text-center text-[10px] font-semibold tracking-[0.32em] text-slate-500">
        IDEAS<span className="mx-3 text-slate-700">|</span>WEBSITES
        <span className="mx-3 text-slate-700">|</span>REAL IMPACT
      </p>
    </div>
  );
}
