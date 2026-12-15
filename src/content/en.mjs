// English content for every page. Edit the text here, then run: node src/build.mjs
export default {
  lang: "en",
  dir: "ltr",
  name: "Amirhossein Zarei",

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
      description: "Tell me about your project, then reach me on Telegram, Bale, Eitaa, Instagram or LinkedIn.",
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
    hoverHint: "Hover over the monitor and the pulse picks up. 💓",
    monitorLabel: "Heart monitor animation",
    live: "Live",
    crumbs: "Breadcrumb",
    allWork: "All work",
    allServices: "All services",
    caseStudy: "📖 Read the case study",
    visit: "🌐 Visit the site",
    liveBadge: "Live",
    socials: "Social links",
  },

  // [page, label]
  nav: [
    ["work", "🧩 Work"],
    ["services", "🧰 Services"],
    ["skills", "🛠️ Skills"],
    ["interests", "❤️ Interests"],
    ["contact", "✉️ Contact"],
  ],

  /* ---------------- home ---------------- */
  hero: {
    first: "Amirhossein",
    last: "Zarei",
    lead: "I'm a medical student, and I also design and build websites. 🩺💻",
    primary: "🚀 Start a project",
    secondary: "🧩 See my work",
    channels: [
      ["Studying", "Medicine 🩺"],
      ["Building", "Websites in HTML, CSS, JavaScript and C# ⚡"],
      ["Interests", "Volleyball 🏐, piano 🎹 and Formula 1 🏎️"],
    ],
  },

  featured: {
    title: "🧩 Selected work",
    intro: "A few things I've built. ✨",
    more: "🧩 All work",
  },

  homeServices: {
    title: "🧰 What I can build for you",
    intro: "Small, fast, custom sites for businesses. 🚀",
    more: "🧰 See all services",
  },

  skills: {
    title: "🛠️ Skills",
    intro: "What I study and what I build with. ⚙️",
    groups: [
      {
        title: "🔬 Science",
        items: ["Stem-cell biology", "Regenerative medicine", "Computational biology", "AI in biology"],
      },
      {
        title: "🌐 Web",
        items: ["HTML and CSS", "JavaScript", "Bootstrap", "C# and .NET Core", "Right-to-left and Persian typography"],
      },
      {
        title: "🧰 Tools",
        items: ["VS Code", "Rider", "Git and GitHub", "GitHub Pages"],
      },
    ],
  },

  interests: {
    title: "❤️ Interests",
    intro: "Some of these come with a toy to play with. 🎛️",
    items: {
      medicine: "🩺 Medicine",
      computer: "💻 Computer",
      volleyball: "🏐 Volleyball",
      piano: "🎹 Piano",
      f1: "🏎️ Formula 1",
      barca: "⚽ FC Barcelona",
    },
    pianoHint: "Try the keys 🎹",
    pianoLabel: "Two-octave piano keyboard",
    cal: {
      nextMatch: "Next match",
      upcoming: "Coming up",
      home: "Home",
      away: "Away",
      neutral: "Neutral",
      tba: "time TBA",
      tz: "Times are shown in your local time.",
      none: "No upcoming fixtures in the calendar. 🏁",
    },
    ballHint: "Tap the ball to keep the rally going",
    rally: "Rally",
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
      loading: "Loading the calendar…",
      error: "Couldn't load the calendar right now.",
      ended: "The season is over. See you next year 🏁",
      live: "Race weekend is on 🏁",
      d: "days",
      h: "hours",
      m: "min",
      s: "sec",
    },
  },

  cta: {
    title: "Have a project in mind? 💡",
    text: "Tell me what you need and I'll reply with a plan.",
    button: "✉️ Start a project",
  },

  /* ---------------- projects ---------------- */
  projects: {
    sina: {
      slug: "sina-insurance",
      title: "🛡️ Sina Insurance",
      sub: "Insurance agency 6569, Hamedan",
      text: "A Persian, right-to-left website with 31 pages: coverage guides, a magazine and contact tools. Built with HTML, CSS and JavaScript, with a custom slider and a glass-style interface.",
      tags: ["HTML", "CSS", "JavaScript", "Bootstrap"],
      url: "https://ahz785.github.io/bimesina/",
      host: "ahz785.github.io/bimesina",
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
    lead: "Websites I've designed and built, with the story behind each one. ✨",
    soon: "More projects are on the way. 🚧",
  },

  workGallery: {
    title: "🖼️ A closer look",
    intro: "More screens from the Sina Insurance project. ✨",
    items: [
      ["sina-inner.webp", "A coverage guide page"],
      ["sina-contact.webp", "The contact page"],
      ["sina-mobile.webp", "The home page on a phone"],
    ],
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
      ["🌌", "A live background", "A soft gradient layer that follows the pointer for depth, without slowing the page down."],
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
    lead: "Custom websites for small businesses and personal brands: quick to load, easy to read and simple to keep up. 🚀",
    offerTitle: "🎁 What I offer",
    offers: [
      ["🏢", "Business websites", "Multi-page sites that explain what you do, show your work and make it easy to get in touch."],
      ["🎯", "Landing pages", "One focused page for a product, an event or an offer."],
      ["↔️", "Right-to-left and bilingual sites", "Layouts and typography that work in right-to-left and left-to-right languages, with a language switch when you need one."],
      ["⚡", "Fixes and speed-ups", "Cleaner code, faster loading, search basics and help with hosting for a site you already have."],
    ],
    includedTitle: "✅ Every site includes",
    included: [
      ["📱", "A layout that works on phones, tablets and desktops"],
      ["⚡", "Fast loading, with no heavy frameworks"],
      ["🔎", "Search basics: titles, descriptions and a sitemap"],
      ["♿", "Keyboard-friendly, readable pages"],
      ["🌗", "Light and dark themes when they fit"],
      ["🧭", "A custom 404 page"],
      ["🌍", "Help with your domain and hosting"],
      ["📦", "All the files, handed over to you"],
    ],
    processTitle: "🛤️ How we work",
    steps: [
      ["💬", "Talk", "You tell me about your business and what the site should do."],
      ["🗺️", "Plan", "We agree on pages, content and a rough schedule."],
      ["🎨", "Design and build", "I build a first version for you to review."],
      ["🚀", "Launch", "Domain, hosting and search basics go live."],
      ["🤝", "Support", "Small fixes and updates afterwards."],
    ],
    faqTitle: "❓ Questions",
    faq: [
      ["How much does it cost?", "It depends on the number of pages and the features you need. Tell me what you want and I'll send a clear quote."],
      ["How long does it take?", "It depends on the size of the site and how quickly the content arrives. I'll give you an estimate after we talk."],
      ["Who owns the site?", "You do. I hand over all the files."],
      ["Do you also host the site?", "I help you set up hosting, including free options such as GitHub Pages, or a host you prefer."],
      ["Can you improve a site I already have?", "Yes. Send me the link and tell me what you'd like to change."],
    ],
    ctaTitle: "Ready to start? 🚀",
    ctaText: "Describe your project and I'll reply with a plan.",
    ctaButton: "✉️ Start a project",
  },

  /* ---------------- contact ---------------- */
  contactPage: {
    title: "✉️ Contact",
    lead: "Describe your project, then send it to me in the app you prefer. 💬",
    form: {
      name: "Your name",
      namePh: "For example: Sara",
      type: "What do you need?",
      types: ["A business website", "A landing page", "A redesign or fixes", "Something else"],
      details: "Details",
      detailsPh: "What's your business, and what should the site do?",
      via: "Send it with",
      preview: "Your message",
      button: "📋 Copy and open",
      copied: "Message copied. Paste it into the chat. 👋",
      failed: "Couldn't copy automatically. Select the message above and copy it.",
      template: "Hi Amirhossein! I'm {name}. I'm looking for: {type}. {details}",
      fallbackName: "a visitor",
    },
    socialsTitle: "👋 Or find me here",
  },

  /* ---------------- shared ---------------- */
  notFound: {
    title: "This page doesn't exist. 🧭",
    text: "The link may be old or mistyped.",
    home: "🏠 Home",
  },

  // Add your own links here. An empty email is hidden automatically.
  links: {
    github: "https://github.com/ahz785",
    email: "",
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
    copy: "Amirhossein Zarei 🩺💻🎹",
    pages: "Pages",
    find: "Find me",
  },
};
