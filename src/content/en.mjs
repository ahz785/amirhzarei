// English content for every page. Edit the text here, then run: node src/build.mjs
export default {
  lang: "en",
  dir: "ltr",
  name: "Amirhossein Zarei",
  phone: { href: "tel:+989907949967", display: "+98 990 794 9967" },

  meta: {
    home: {
      title: "Amirhossein Zarei, medical student and web developer",
      description: "Personal site of Amirhossein Zarei: medical student and web developer.",
    },
    work: {
      title: "Work | Amirhossein Zarei",
      description: "Websites I've designed and built, with the story behind each one.",
    },
    sina: {
      title: "Sina Insurance case study | Amirhossein Zarei",
      description: "How I designed and built a 31-page right-to-left website for an insurance agency.",
    },
    services: {
      title: "Services | Amirhossein Zarei",
      description: "Custom-built business websites, landing pages, right-to-left and bilingual sites, and speed-ups.",
    },
    contact: {
      title: "Contact | Amirhossein Zarei",
      description: "Tell me about your project, then reach me on Telegram, Bale, email, Instagram or LinkedIn.",
    },
  },

  ui: {
    skip: "Skip to content",
    menu: "Main menu",
    home: "Home",
    switchLabel: "فارسی",
    switchTitle: "مشاهده به فارسی",
    themeToDark: "Switch to the dark theme",
    themeToLight: "Switch to the light theme",
    bpm: "bpm",
    monitorLabel: "Heart monitor animation",
    crumbs: "Breadcrumb",
    allWork: "All work",
    allServices: "All services",
    caseStudy: "Read the case study",
    visit: "Visit the site",
    liveBadge: "Live",
    socials: "Social links",
    logoTitle: "Amirhossein Zarei — contact me",
    backTop: "Back to top",
    collapse: "Collapse section",
    expand: "Expand section",
    widgetsClose: "Close widgets",
    widgetsOpen: "Show widgets",
  },

  // [page, label]
  nav: [
    ["about", "About"],
    ["work", "Work"],
    ["services", "Services"],
    ["skills", "Skills"],
    ["interests", "Interests"],
    ["contact", "Contact"],
  ],

  /* ---------------- home ---------------- */
  hero: {
    first: "Amirhossein",
    last: "Zarei",
    lead: "I'm a medical student, and I also design and build websites. 🩺💻",
    primary: "Start a project",
    secondary: "See my work",
    channels: [
      ["Studying", "Medicine"],
      ["Building", "Websites in HTML, CSS, JavaScript and C#"],
      ["Interests", "Volleyball, piano, chess, Formula 1 and the physics of space and time"],
    ],
  },

  about: {
    title: "👋 About me",
    text: "I’m Amirhossein Zarei, a medical student at Tehran University of Medical Sciences. I also work on programming and software development projects. I’d be happy to learn more about your project and see how I can help!",
    linkedin: "Find me on LinkedIn",
    email: "Email me",
  },

  featured: {
    title: "🧩 Selected work",
    intro: "A few things I've built.",
    more: "All work",
  },

  homeServices: {
    title: "🧰 What I can build for you",
    intro: "Small, custom-built sites, from a single landing page to a multilingual business site.",
    more: "See all services",
  },

  skills: {
    title: "🛠️ Skills",
    intro: "What I study and what I build with.",
    groups: [
      {
        title: "🌐 Web",
        items: ["HTML and CSS", "JavaScript", "Bootstrap", "C# and .NET Core", "Right-to-left and Persian typography"],
      },
      {
        title: "🧰 Tools",
        items: ["VS Code", "Rider", "Git and GitHub", "GitHub Pages"],
      },
      {
        title: "🔬 Science",
        items: ["Stem-cell biology", "Regenerative medicine", "Computational biology", "AI in biology"],
      },
    ],
  },

  interests: {
    title: "❤️ Interests",
    intro: "Some of these come with a small toy to play with. My cosmos interest is the real physics of space and time — no astrology or superstition.",
    keywords: ["🌌 Cosmos", "⚛️ Quantum physics", "🚀 Space", "🕰️ Space-time physics"],
    items: {
      medicine: "🩺 Medicine",
      computer: "💻 Computer",
      piano: "🎹 Piano",
      f1: "🏎️ Formula 1",
      barca: "⚽ FC Barcelona",
      chess: "♟️ Chess",
      volley: "🏐 Volleyball",
      cosmos: "🌌 Cosmos",
      quantum: "⚛️ Quantum physics",
      space: "🚀 Space & time",
      spacetime: "🕰️ Space-time physics",
    },
    pianoHint: "Try the keys",
    pianoLabel: "Two-octave piano keyboard",
    pianoPedal: "Sustain pedal",
    pianoPedalTitle: "Let the notes ring after you release the keys",
    cal: {
      nextMatch: "Next match",
      upcoming: "Coming up",
      home: "Home",
      away: "Away",
      neutral: "Neutral",
      tba: "time TBA",
      tz: "Times are shown in your local time.",
      none: "No upcoming matches in the calendar right now.",
    },
    chess: {
      prompt: "White to move — find the forced mate.",
      label: "Chess puzzle board",
      hint: "Hint",
      hintMsg: "The highlighted piece makes the key move.",
      next: "Next puzzle",
      wrong: "That doesn't force mate — try another move.",
      good: "Good — keep the attack going.",
      mateIn: "Mate in {n}",
      reply: "Black plays {move} — your move.",
    },
    volley: {
      next: "Next match",
      upcoming: "Coming up",
      home: "Home",
      away: "Away",
      neutral: "Neutral",
      tba: "time TBA",
      none: "No upcoming matches in the calendar right now.",
      comp: "Italian SuperLega",
    },
    lastNews: "Latest news",
    word: {
      title: "📖 Word of the day",
      hint: "One word a day in English, German and Spanish.",
      langs: { en: "English", de: "Deutsch", es: "Español" },
    },
    clock: {
      hint: "Tehran",
      zone: "Asia/Tehran",
      jalali: "Persian date",
      gregorian: "Gregorian date",
      title: "Tehran time",
    },
    github: {
      repos: "Public repos",
      followers: "Followers",
      latest: "Latest work",
      loading: "Loading GitHub…",
      error: "Couldn't load GitHub right now.",
      open: "Open GitHub",
    },
    f1: {
      next: "Next race",
      lastGp: "Last Grand Prix",
      winner: "Winner",
      loading: "Loading the calendar…",
      error: "Couldn't load the calendar right now.",
      ended: "Season complete — see you next year 🏁",
      live: "Race weekend is on 🏁",
      d: "days",
      h: "hours",
      m: "min",
      s: "sec",
    },
  },

  cta: {
    title: "Let's talk about your site.",
    text: "Tell me what the site should do, and I'll reply with a scope and timeline.",
    button: "Send a message",
  },

  /* ---------------- projects ---------------- */
  projects: {
    sina: {
      slug: "sina-insurance",
      title: "🛡️ Sina Insurance",
      sub: "Insurance agency 6569, Hamedan",
      text: "A Persian, right-to-left website with 31 pages: coverage guides, a magazine and contact tools. Built with HTML, CSS and JavaScript, with a custom slider and a glass-style interface.",
      tags: ["HTML", "CSS", "JavaScript", "Bootstrap"],
      url: "https://bimetorabi.ir/",
      host: "bimetorabi.ir",
      alt: "Home page of the Sina Insurance website: a dark glass-style design with a slider and insurance categories",
    },
    self: {
      title: "🌐 This site",
      sub: "amirhzarei.ir",
      text: "Two languages, light and dark themes, no framework. The pulse at the top is a canvas drawing, and the keyboard further down plays real notes.",
      tags: ["HTML", "CSS", "JavaScript", "Node"],
      host: "amirhzarei.ir",
      alt: "The top of this website with the animated heart monitor",
    },
  },

  workPage: {
    title: "🧩 Work",
    lead: "Websites I've designed and built, with the story behind each one.",
  },

  /* ---------------- Sina case study ---------------- */
  sina: {
    crumbs: ["Home", "Work", "Sina Insurance"],
    title: "🛡️ Sina Insurance",
    lead: "A 31-page right-to-left website for an insurance agency in Hamedan: coverage guides, a magazine and quick ways to get in touch.",
    facts: [
      ["Type", "Business website"],
      ["Role", "Design and development"],
      ["Stack", "HTML, CSS, JavaScript, Bootstrap"],
      ["Pages", "31"],
    ],
    overviewTitle: "📌 The brief",
    overview:
      "The agency needed a site that explains each type of insurance clearly and makes it easy to call or message. I built it from scratch as plain HTML, CSS and JavaScript, with a dark glass-style design and careful Persian typography.",
    builtTitle: "🛠️ What I built",
    built: [
      ["🎞️", "A slider without libraries", "Hero and partner-logo sliders written from scratch: drag and swipe, right-to-left aware, with autoplay that pauses while you interact."],
      ["📚", "31 pages, one structure", "Guides for car, cargo, fire, life, engineering and liability insurance plus a magazine, all sharing one header and footer."],
      ["💬", "Quick messages", "A contact form that prepares a message and opens WhatsApp, with Telegram, Eitaa, SMS and copy as fallbacks."],
      ["📱", "A menu made for phones", "Navigation and layouts that stay comfortable on small screens, including right-to-left menus."],
      ["🔎", "Search basics", "Page titles, descriptions, structured data, a sitemap and a custom 404 page, generated by a small script."],
    ],
    galleryTitle: "🖼️ A closer look",
    gallery: [
      ["Home page", "The home page with its slider and insurance categories"],
      ["A coverage guide", "A coverage guide page with a hero and explanation cards"],
      ["Contact page", "The contact page"],
    ],
    mobileAlt: "The home page on a phone",
    mobileCaption: "On a phone",
    stackTitle: "🧰 Stack",
    stack: ["HTML", "CSS", "JavaScript", "Bootstrap", "Node scripts", "GitHub Pages"],
    next: "Want something like this for your business?",
  },

  /* ---------------- services ---------------- */
  services: {
    title: "🧰 Services",
    lead: "Custom websites for small businesses and personal brands: quick to load, easy to read and simple to keep up.",
    offerTitle: "What I offer",
    offers: [
      ["🏢", "Business websites", "Multi-page sites that explain what you do, show your work and make it easy to get in touch."],
      ["🎯", "Landing pages", "One focused page for a product, an event or an offer."],
      ["↔️", "Right-to-left and bilingual sites", "Layouts and typography that work in right-to-left and left-to-right languages, with a language switch when you need one."],
      ["⚡", "Fixes and speed-ups", "Cleaner code, faster loading, search basics and help with hosting for a site you already have."],
    ],
    includedTitle: "What every site includes",
    included: [
      "A layout that works on phones, tablets and desktops",
      "Fast loading, with no heavy frameworks",
      "Search basics and keyboard-friendly, readable pages",
      "All the files, handed over to you",
    ],
    processTitle: "How we work",
    process:
      "We start with a short conversation about what the site should do. We agree the pages, content and timeline in writing, I build a first version for review, then help with domain, hosting and launch. After launch I'm available for small fixes and updates.",
    faqTitle: "Questions",
    faq: [
      ["How much does it cost?", "I quote per project based on the pages and features you need. Send me a short description and you'll get a clear, fixed price before any work starts."],
      ["How long does it take?", "A small site usually takes a few weeks once the content is ready. I'll confirm a specific timeline in writing before we start."],
      ["Who owns the site?", "You do. I hand over all the files."],
      ["Do you also host the site?", "I help you set up hosting, including free options such as GitHub Pages, or a host you prefer."],
      ["Can you improve a site I already have?", "Yes. Send me the link and tell me what you'd like to change."],
    ],
    ctaTitle: "Let's talk about your site.",
    ctaText: "Tell me what the site should do, and I'll reply with a scope and timeline.",
    ctaButton: "Send a message",
  },

  /* ---------------- contact ---------------- */
  contactPage: {
    title: "✉️ Contact",
    lead: "Describe your project, then send it to me in the app you prefer.",
    quickTitle: "📞 Direct contact",
    quickHint: "The fastest ways to reach me",
    phoneLabel: "Phone",
    telegramLabel: "Telegram ID",
    baleLabel: "Bale ID",
    emailLabel: "Email",
    linkedinLabel: "LinkedIn",
    form: {
      name: "Your name",
      namePh: "For example: Sara",
      type: "What do you need?",
      types: ["A business website", "A landing page", "A redesign or fixes", "Something else"],
      details: "Details",
      detailsPh: "What's your business, and what should the site do?",
      via: "Send it with",
      preview: "Your message",
      button: "Copy and open",
      copied: "Message copied. Paste it into the chat.",
      failed: "Couldn't copy automatically. Select the message above and copy it.",
      template: "Hi Amirhossein! I'm {name}. I'm looking for: {type}. {details}",
      subject: "Project inquiry from amirhzarei.ir",
      fallbackName: "a visitor",
    },
  },

  /* ---------------- shared ---------------- */
  notFound: {
    title: "This page doesn't exist.",
    text: "The link may be old or mistyped.",
    home: "Home",
  },

  // Add your own links here. An empty email is hidden automatically.
  links: {
    github: "https://github.com/ahz785",
    email: "amirhzarei785@gmail.com",
    telegram: "https://t.me/ahz_785",
    instagram: "https://instagram.com/ahz_785",
    bale: "https://ble.ir/ahz_785",
    eitaa: "https://eitaa.com/ahz_785",
    linkedin: "https://www.linkedin.com/in/ahz785/",
  },
  linkLabels: {
    github: "GitHub",
    email: "Email",
    telegram: "Telegram",
    instagram: "Instagram",
    bale: "Bale",
    eitaa: "Eitaa",
    linkedin: "LinkedIn",
  },
  githubUser: "ahz785",

  footer: {
    copy: "Amirhossein Zarei",
    pages: "Pages",
    find: "Find me",
  },
};
