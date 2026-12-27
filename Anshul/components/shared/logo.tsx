import Image from "next/image";

export interface LogoProps {
  size?: number;
  className?: string;
}

export function Logo({ size = 40, className }: LogoProps) {
  return (
    <Image
      src="/images/journal/profile-avatar.webp"
      alt=""
      width={size}
      height={size}
      sizes={`${size}px`}
      loading="eager"
      className={className}
    />
  );
}

export default Logo;
