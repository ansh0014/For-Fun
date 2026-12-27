import { heroConfig } from "./hero";

export const bookIntroConfig = {
  title: "Welcome to My Coding Journey",
  subtitle: "Every line of code is a new chapter.",
  initials: "A. J.",
  greeting: heroConfig.greeting,
  introduction: heroConfig.description,
  chapters: [
    { title: "About Me", target: "about", description: "The person behind the code. My story, interests, and approach to engineering." },
    { title: "Projects", target: "projects", description: "Ideas made tangible. Explore the systems I have designed and built." },
    { title: "Skills", target: "skills", description: "The tools of my craft. Languages, platforms, and technologies I work with." },
    { title: "Research", target: "bookmarks", description: "Learning through open source. Explore my existing contributions and engineering investigations." },
    { title: "Contact", target: "contact", description: "The next chapter starts with a conversation. Let's build something thoughtful." },
  ],
};
