import type { SVGProps } from 'react';

export function StarburstIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 149 150"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <polygon points="55,2 67,60 69,62 93,38 77,64 76,70 121,52 86,76 86,78 99,76 88,84 145,101 80,94 79,96 85,105 72,100 70,101 78,145 62,96 60,94 49,102 52,90 51,87 19,122 46,79 44,78 36,84 42,72 4,73 44,64 45,62 33,46 52,58 53,57" />
    </svg>
  );
}

interface WaveformIconProps extends SVGProps<SVGSVGElement> {
  active?: boolean;
}

export function WaveformIcon({ active = false, ...props }: WaveformIconProps) {
  const bars = [
    { x: 1.4, y: 9, h: 14 },
    { x: 7.0, y: 4, h: 24 },
    { x: 12.6, y: 10, h: 12 },
    { x: 18.2, y: 7, h: 18 },
    { x: 23.8, y: 1, h: 30 },
    { x: 29.4, y: 4, h: 24 },
    { x: 35.0, y: 8.5, h: 15 },
  ];

  return (
    <svg
      viewBox="0 0 40 32"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      {bars.map((bar, index) => {
        const scale = active && index % 2 === 0 ? 1.12 : 1;
        const height = Math.min(30, bar.h * scale);
        const y = (32 - height) / 2;
        return (
          <rect
            key={bar.x}
            x={bar.x}
            y={y}
            width={3.6}
            height={height}
            rx={1.8}
          />
        );
      })}
    </svg>
  );
}

export function CaptionArrowIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 29 21"
      fill="currentColor"
      aria-hidden="true"
      {...props}
    >
      <polygon points="26,0 28,16 25.5,11 22,8.5 1,20 18.5,7 12,6" />
    </svg>
  );
}
