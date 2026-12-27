import type { SVGProps } from "react";

export interface LogoProps extends SVGProps<SVGSVGElement> {
  size?: number | string;
}

export function Logo({ size = 20, className, ...props }: LogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 32 32"
      width={size}
      height={size}
      fill="none"
      className={className}
      {...props}
    >
      <rect
        width="32"
        height="32"
        rx="10"
        className="fill-foreground transition-colors"
      />
      <path
        d="M19.5 8.5 V18.5 C19.5 21.8 17.3 23.8 14.3 23.8 C12.4 23.8 11 22.9 10.2 21.6"
        className="stroke-background transition-colors"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default Logo;
