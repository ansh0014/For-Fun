import type { ReactNode } from "react";
import { footerConfig } from "@/config/site";
import { FooterRibbonScene } from "./footer-ribbon-scene";

export function FooterScene({ children }: { children: ReactNode }) {
  return <footer className="relative w-full overflow-hidden bg-background px-6 pt-12 pb-24">
    <figure className="mx-auto max-w-sm text-center">
      <blockquote className="font-serif text-2xl italic leading-snug">{footerConfig.quote}</blockquote>
      <figcaption className="mt-3 font-mono text-[10px] text-muted-foreground">{footerConfig.attribution}</figcaption>
    </figure>
    <p className="mt-5 text-center font-mono text-[10px] text-muted-foreground">{footerConfig.credit}</p>
    <FooterRibbonScene />
    <div className="mt-6 flex justify-center">{children}</div>
  </footer>;
}
