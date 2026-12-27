export const footerStory = {
  title: "A little engineering story",
  chapters: {
    cpp: { label: "C++", role: "Systems", dialogue: "C++ for systems. Every detail matters." },
    go: { label: "Go", role: "Backend", dialogue: "Oh, I love Go for backend." },
    rust: { label: "Rust", role: "A curious visitor", dialogue: "Wait… who invited the crab?" },
  },
  ending: "There's room for another chapter.",
  signature: [
    "I build things with code.",
    "I unwind with anime.",
    "Thanks for stopping by. See you in the next arc.",
  ],
  artwork: "/images/journal/footer-story/",
} as const;

export type FooterChapter = keyof typeof footerStory.chapters;
