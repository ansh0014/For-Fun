import type { ExperienceItem } from "@/config/types";

export const experienceSectionConfig = {
  title: "Experience",
};

export const experienceConfig: ExperienceItem[] = [
  {
    id: "zidio-development",
    role: "Web Developer - Backend Engineer",
    company: "Zidio Development",
    period: "May 2025 - August 2025",
    summary:
      "Built backend-focused web products with the MERN stack, including a data visualization platform and a blogging platform with secure, scalable content workflows.",
    highlights: [
      "Built interactive charts and dashboards from Excel datasets, improving load times by 35% through optimized processing and REST API design",
      "Developed a blogging platform with Cloudinary image management and MongoDB storage for more than 1,000 posts",
      "Integrated JWT authentication and role-based access control, improving API reliability by 40% during concurrent usage",
      "Automated testing and debugging with Postman and Git, supporting 99% deployment reliability",
    ],
    order: 1,
    enabled: true,
  },
];
