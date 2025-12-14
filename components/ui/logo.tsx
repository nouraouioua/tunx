import Image from "next/image";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
  showText?: boolean;
}

export function Logo({ className, size = "md", showText = true }: LogoProps) {
  const sizes = {
    sm: { icon: 24, text: "text-lg" },
    md: { icon: 32, text: "text-xl" },
    lg: { icon: 40, text: "text-2xl" },
  };

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Image
        src="/img/logo_bg.png"
        alt="TUNX Logo"
        width={sizes[size].icon}
        height={sizes[size].icon}
        className="flex-shrink-0"
      />
      {showText && (
        <span className={cn("font-bold tracking-tight", sizes[size].text)}>
          TUNX
        </span>
      )}
    </div>
  );
}

export function LogoIcon({ className, size = 32 }: { className?: string; size?: number }) {
  return (
    <Image
      src="/img/logo_bg.png"
      alt="TUNX Logo"
      width={size}
      height={size}
      className={cn("flex-shrink-0", className)}
    />
  );
}
