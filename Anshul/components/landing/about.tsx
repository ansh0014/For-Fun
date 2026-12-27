import { aboutGreetings, aboutItems, siteConfig } from "@/config/site";
import { AboutGreeting } from "./about-greeting";
import Link from "next/link";

export const About = () => {
  return (
    <section className="no-js-visible border-t border-solid pt-4">
      <h2 className="section-heading mb-4 px-6 py-1.5 font-serif text-[26px] leading-8 font-medium italic">
        <AboutGreeting
          fallback={siteConfig.about.title}
          greetings={aboutGreetings}
        />
      </h2>
      <p className="max-w-3xl px-6 pb-5 text-sm leading-7 text-muted-foreground">
        Anshul Jagota is a B.Tech Electronics and Computer Engineering student
        at Thapar Institute of Engineering and Technology. He builds backend
        systems, distributed platforms, and cloud-native software, and is open
        to software engineering internships and technical collaborations.
        <Link
          href="/resume"
          className="ml-1 text-foreground underline decoration-border/60 underline-offset-4"
        >
          View the resume.
        </Link>
      </p>
      <div className="grid grid-cols-1 gap-4 px-6 pb-2 md:grid-cols-3">
        {aboutItems.map((item) => (
          <article
            key={item.id}
            className="glass-card rounded-xl p-5 text-sm leading-7 text-muted-foreground"
          >
            <p className="font-medium text-foreground">{item.lead}</p>
            <p className="mt-1.5">{item.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
};
