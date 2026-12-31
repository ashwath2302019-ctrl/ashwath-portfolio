export interface ExperienceItem {
  id: string;
  index: string;
  company: string;
  role: string;
  period: string;
  location: string;
  highlights: string[];
  technologies: string[];
  visualType: "testing" | "motor";
}

export interface ProjectItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  award?: string;
  description: string;
  technologies: string[];
  theme: "dark" | "ivory";
  visualType: "solar" | "pump" | "finance" | "website";
  caseStudy: {
    problem: string;
    approach: string;
    contribution: string;
    outcome: string;
    simulationNote: string;
  };
}

export interface SkillCategory {
  id: string;
  label: string;
  code: string;
  description: string;
  items: string[];
}

export const PORTFOLIO_DATA = {
  identity: {
    monogram: "ASK.",
    firstName: "ASHWATH",
    lastName: "S K.",
    roles: [
      "Full Stack Developer.",
      "Automation Engineer.",
      "IoT Enthusiast.",
      "Content Creator.",
    ],
    statement:
      "I build digital experiences, test the systems behind them, and connect software with the physical world.",
    location: "Coimbatore, Tamil Nadu, India",
    email: "ashwathkumaran109@gmail.com",
    github: "https://github.com/ashwath2302019-cit1",
    linkedin: "https://www.linkedin.com/in/ashwath-s-k",
    resumePath: "/Ashwath_SK_Resume.pdf",
  },
  story: {
    lines: ["Curiosity became code.", "Code became creation."],
    bio: "I’m Ashwath, an Electronics and Communication Engineering student exploring the intersection of software engineering, intelligent hardware and creative storytelling.",
    stats: [
      { value: 44000, suffix: "+", label: "YouTube Subscribers", decimals: 0, padZero: false },
      { value: 2, suffix: "", label: "Industry Internships", decimals: 0, padZero: true },
      { value: 4, suffix: "", label: "Featured Projects", decimals: 0, padZero: true },
      { value: 8.35, suffix: "", label: "Current CGPA", decimals: 2, padZero: false },
    ],
  },
  experiences: [
    {
      id: "tacbot-ai",
      index: "EXPERIENCE 01",
      company: "Tacbot AI",
      role: "Full Stack Developer Intern",
      period: "June 2026 – November 2026",
      location: "Coimbatore, India",
      highlights: [
        "Automated UI and API testing using Playwright and TypeScript.",
        "Developed reusable automation scripts, shared fixtures and API clients.",
        "Automated complex Case-to-Alert conversion workflows.",
        "Validated edge cases, cancellation flows and selection guardrails.",
        "Debugged test failures and collaborated through GitHub pull requests and code reviews.",
      ],
      technologies: ["TypeScript", "Playwright", "API Testing", "Git", "GitHub"],
      visualType: "testing",
    },
    {
      id: "spr-emf",
      index: "EXPERIENCE 02",
      company: "SPR EMF Innovations Private Limited",
      role: "R&D Intern",
      period: "July 2025 — 4 Weeks",
      location: "Coimbatore, India",
      highlights: [
        "Evaluated electric vehicle hub motor performance.",
        "Conducted loading and unloading tests.",
        "Supported experimental hardware setup.",
        "Recorded operating parameters during prototype validation.",
      ],
      technologies: ["EV Hub Motor", "Load Testing", "Hardware Setup", "Telemetry Logging"],
      visualType: "motor",
    },
  ] as ExperienceItem[],
  projects: [
    {
      id: "solar-digital-twin",
      number: "01",
      title: "Digital Twin",
      subtitle: "Solar Panel Health Monitoring System",
      award: "Best Innovation Award — Inter-College Hackathon",
      description:
        "A real-time digital twin that connects physical solar panels with a virtual monitoring environment, making electrical and thermal performance visible through live sensor telemetry.",
      technologies: ["ESP32", "MQTT", "HiveMQ Cloud", "IoT Sensors"],
      theme: "dark",
      visualType: "solar",
      caseStudy: {
        problem:
          "Physical solar installations often suffer silent efficiency drops due to thermal stress, shading, or electrical drift before manual inspection catches them.",
        approach:
          "Paired an ESP32 microcontroller and electrical/thermal sensors with HiveMQ Cloud over MQTT to stream live readings into a synchronized digital twin interface.",
        contribution:
          "Architected the hardware-to-cloud telemetry pipeline, configured MQTT topic streaming, and designed the real-time virtual twin visualization.",
        outcome:
          "Awarded Best Innovation Award at an Inter-College Hackathon for bridging physical solar hardware with an interactive digital twin.",
        simulationNote:
          "Interactive telemetry below is a simulated digital twin interface illustrating the physical-to-virtual sensor flow.",
      },
    },
    {
      id: "pump-digital-twin",
      number: "02",
      title: "Digital Twin-Based",
      subtitle: "Pump Monitoring System",
      description:
        "An industrial pump monitoring digital twin that visualizes live operating conditions, fluid dynamics, and machinery health across Normal, Warning, and Fault states.",
      technologies: ["IoT", "Cloud Telemetry", "Dashboard"],
      theme: "dark",
      visualType: "pump",
      caseStudy: {
        problem:
          "Industrial pumps require continuous health visibility so operators can distinguish normal operation from early warning signs or critical faults.",
        approach:
          "Built a remote monitoring digital twin that maps operational telemetry into clear visual states—Normal, Warning, and Fault—for immediate diagnostics.",
        contribution:
          "Designed the state-driven telemetry dashboard, animated fluid and machinery state indicators, and cloud-linked monitoring layout.",
        outcome:
          "Demonstrated real-time condition monitoring that translates raw operational states into intuitive operator decisions.",
        simulationNote:
          "Simulated industrial dashboard: switch between Normal, Warning, and Fault states to observe live telemetry response.",
      },
    },
    {
      id: "personal-finance-tracker",
      number: "03",
      title: "Personal Finance",
      subtitle: "Tracker — Categories Module",
      description:
        "An interactive personal finance web application featuring clean expense classification, visual spending breakdowns, and an intuitive Categories module.",
      technologies: ["Web Application", "UI/UX", "Expense Management"],
      theme: "ivory",
      visualType: "finance",
      caseStudy: {
        problem:
          "Expense tracking tools often overwhelm users with cluttered tables instead of clear, structured category insights.",
        approach:
          "Crafted a calm, editorial interface centered around structured expense categories and immediate visual feedback.",
        contribution:
          "Designed and implemented the Categories module, enabling smooth category selection, structured expense grouping, and clean visual summaries.",
        outcome:
          "Delivered a cohesive, user-friendly expense management experience with clear visual hierarchy.",
        simulationNote:
          "Illustrative interface showcasing the Categories module and interactive category selection.",
      },
    },
    {
      id: "we-build-website",
      number: "04",
      title: "We Build Website",
      subtitle: "Structured Client Enquiry Workflow",
      description:
        "A guided web development enquiry platform that streamlines project type selection, requirement gathering, and structured submission.",
      technologies: ["HTML", "CSS", "JavaScript"],
      theme: "dark",
      visualType: "website",
      caseStudy: {
        problem:
          "Prospective web clients frequently submit incomplete project briefs, leading to slow back-and-forth discovery.",
        approach:
          "Built a step-by-step interactive enquiry workflow in vanilla HTML, CSS, and JavaScript that guides visitors from website type selection to validated submission.",
        contribution:
          "Developed the multi-step form progression, interactive type selection UI, client-side validation, and confirmation state.",
        outcome:
          "Created a frictionless, structured enquiry experience that captures clear project requirements upfront.",
        simulationNote:
          "Interactive workflow simulation demonstrating the multi-step enquiry progression.",
      },
    },
  ] as ProjectItem[],
  skills: [
    {
      id: "programming",
      label: "Programming",
      code: "SYS_01",
      description: "Core languages for systems, automation, and web engineering.",
      items: ["Java", "Python", "JavaScript", "TypeScript", "C"],
    },
    {
      id: "frontend",
      label: "Frontend",
      code: "SYS_02",
      description: "Crafting responsive, interactive user interfaces.",
      items: ["HTML", "CSS", "React.js"],
    },
    {
      id: "testing",
      label: "Testing & QA",
      code: "SYS_03",
      description: "End-to-end reliability, fixtures, and API verification.",
      items: [
        "Playwright",
        "Automation Testing",
        "API Testing",
        "Software Testing",
        "Debugging",
      ],
    },
    {
      id: "database",
      label: "Database",
      code: "SYS_04",
      description: "Relational data modeling and structured persistence.",
      items: ["PostgreSQL"],
    },
    {
      id: "embedded",
      label: "Embedded Systems & IoT",
      code: "SYS_05",
      description: "Bridging physical sensors with cloud digital twins.",
      items: ["ESP32", "MQTT", "Digital Twin", "Embedded Systems", "IoT"],
    },
    {
      id: "tools",
      label: "Developer Tools",
      code: "SYS_06",
      description: "Version control and collaborative engineering workflows.",
      items: ["Git", "GitHub"],
    },
  ] as SkillCategory[],
  creator: {
    heading: "Beyond the code.",
    subscribers: 44000,
    statement:
      "Building software taught me how to solve problems. Creating content taught me how to communicate ideas.",
    detail:
      "Independently built and managed a YouTube community of 44,000+ subscribers — turning complex ideas into engaging visual stories.",
  },
  education: [
    {
      institution: "Sri Ramakrishna Engineering College",
      degree: "Bachelor of Engineering",
      field: "Electronics and Communication Engineering",
      location: "Coimbatore, India",
      metricLabel: "Current CGPA",
      metricValue: "8.35",
    },
    {
      institution: "Perks Matriculation School",
      degree: "Higher Secondary Education",
      field: "May 2023",
      location: "Coimbatore, India",
      metricLabel: "Percentage",
      metricValue: "88.86%",
    },
  ],
  achievements: [
    "Best Innovation Award — Inter-College Hackathon",
    "Independently built a YouTube community of 44,000+ subscribers",
  ],
  languages: [
    { name: "Tamil", level: "Native" },
    { name: "English", level: "Intermediate B1" },
    { name: "Hindi", level: "Beginner A1" },
  ],
};
