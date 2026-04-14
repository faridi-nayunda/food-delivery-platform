"use client";

interface MarqueeProps {
  children: React.ReactNode;
  speed?: number;
  reverse?: boolean;
  className?: string;
  pauseOnHover?: boolean;
}

export function Marquee({
  children,
  speed = 25,
  reverse = false,
  className = "",
  pauseOnHover = false,
}: MarqueeProps) {
  return (
    <div className={`overflow-hidden marquee-mask ${className}`}>
      <div
        className={`flex w-max gap-4 ${
          reverse ? "animate-marquee-reverse" : "animate-marquee"
        } ${pauseOnHover ? "hover:[animation-play-state:paused]" : ""}`}
        style={{ "--duration": `${speed}s` } as React.CSSProperties}
      >
        {children}
        {children}
      </div>
    </div>
  );
}
