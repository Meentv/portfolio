import chessShowcaseImg from '../assets/images/chess_90fall_showcase_1797521461996.jpg';
import cosmosShowcaseImg from '../assets/images/cosmos_meen_showcase_1797521460639.jpg';

export interface ProjectCaseStudy {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  category: string;
  accentColor: string;
  secondaryAccent: string;
  liveUrl?: string;
  githubUrl?: string;
  heroImage: string;
  galleryImages: { src: string; alt: string; caption: string }[];
  shortSummary: string;
  concept: string;
  problemOrIdea: string;
  designApproach: string;
  whatIBuilt: string[];
  technologies: string[];
  interactiveType: 'chess' | 'cosmos' | 'iframe-preview';
  hasPublicLiveSite: boolean;
}

export interface SkillGroup {
  group: string;
  items: string[];
}

export const BRAND_ASSETS = {
  portrait: '/assets/brand/alameen-portrait.jpg',
  meendevBanner: '/assets/brand/meendev-banner.png',
};

export const PROFILE = {
  brand: 'MEENDEV',
  fullName: 'Alameen Ahmed',
  headline: 'I BUILD WHAT IDEAS BECOME.',
  introLead:
    "I'm Alameen Ahmed. Developer and problem solver creating digital experiences, products and technology.",
  roleLines: ['Developer.', 'Problem solver.', 'Builder.'],
  education: 'Computer Science undergraduate at Al-Hikmah University',
  bioParagraphs: [
    "I'm Alameen Ahmed, a Computer Science undergraduate at Al-Hikmah University who cares deeply about turning raw concepts into working software.",
    'I approach development from both structure and feel: writing clean frontend and full-stack code while shaping interfaces that feel deliberate, clear, and responsive.',
    'My focus spans web development, full-stack systems, artificial intelligence, and building digital products designed to solve real-world problems.',
  ],
  interests: [
    'Web development',
    'Full-stack development',
    'Artificial intelligence',
    'Technology and innovation',
    'Building digital products',
    'Solving real-world problems',
  ],
  contact: {
    email: 'alameenahmed588@gmail.com',
    whatsappDisplay: '09132798151',
    whatsappHref: 'https://wa.me/2349132798151?text=Hello%20Alameen%2C%20I%20visited%20MEENDEV%20and%20would%20like%20to%20build%20something%20together.',
    github: 'https://github.com/Meentv',
    linkedin: 'https://www.linkedin.com/in/alameen-ahmed-53b402429/',
  },
};

export const SKILL_GROUPS: SkillGroup[] = [
  {
    group: 'Frontend',
    items: ['HTML', 'CSS', 'JavaScript', 'React', 'TypeScript', 'Tailwind CSS', 'Bootstrap'],
  },
  {
    group: 'Tools',
    items: ['Git', 'GitHub', 'VS Code'],
  },
  {
    group: 'Backend and Services',
    items: ['Supabase', 'Firebase'],
  },
];

export const PROJECTS: ProjectCaseStudy[] = [
  {
    id: '90-fall-chess',
    index: '01',
    title: '90 FALL CHESS',
    subtitle: 'The Man Who Never Stopped Playing',
    category: 'Interactive Game · Engine Integration',
    accentColor: '#B8955A',
    secondaryAccent: '#E8DFCC',
    liveUrl: 'https://90fall-chess.vercel.app',
    githubUrl: 'https://github.com/Meentv',
    heroImage: chessShowcaseImg,
    galleryImages: [
      {
        src: chessShowcaseImg,
        alt: '90 FALL Chess antique ivory and obsidian atmosphere',
        caption: 'Candlelit antique ivory and #15130F obsidian match atmosphere',
      },
      {
        src: '/assets/projects/90fall-icon.png',
        alt: '90 FALL Chess PWA application emblem',
        caption: 'Standalone PWA application emblem and installable board identity',
      },
    ],
    shortSummary:
      'A story-driven chess encounter with a forgotten legend, powered by Stockfish 19 WebAssembly.',
    concept:
      '90 FALL Chess reimagines a browser chess match as a quiet, atmospheric encounter rather than a sterile utility grid. You sit across from a legend who never stopped playing.',
    problemOrIdea:
      'Most web chess interfaces look identical and feel transactional. The goal was to wrap a serious chess engine inside an evocative narrative frame with tactile typography and focused pacing.',
    designApproach:
      'Anchored in deep obsidian (#15130F), warm ivory typography, and muted gold accents (#B8955A), the layout strips away distracting sidebars so every move carries dramatic weight.',
    whatIBuilt: [
      'Story-driven introductory sequence with progressive asset loading and deliberate typographic pacing',
      'Legal move validation and board state management powered by chess.js',
      'Client-side Stockfish 19 NNUE WebAssembly engine integration with multi-threaded and single-threaded engine profiles',
      'Installable Progressive Web App configuration with manifest and standalone viewport support',
    ],
    technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Stockfish 19 WASM', 'chess.js', 'PWA'],
    interactiveType: 'chess',
    hasPublicLiveSite: true,
  },
  {
    id: 'morrow-coffee-co',
    index: '02',
    title: 'MORROW COFFEE CO.',
    subtitle: 'Good coffee, made human',
    category: 'Hospitality Storefront · Multi-Page Web App',
    accentColor: '#C98A45',
    secondaryAccent: '#F5EFE6',
    liveUrl: 'https://morrow-coffee-co-rosy.vercel.app',
    githubUrl: 'https://github.com/Meentv/Morrow-Coffee-Co',
    heroImage: '/assets/projects/morrow-home-desktop.png',
    galleryImages: [
      {
        src: '/assets/projects/morrow-home-desktop.png',
        alt: 'Morrow Coffee Co. desktop homepage',
        caption: 'Two-column editorial hero pairing Fraunces display typography with warm photography',
      },
      {
        src: '/assets/projects/morrow-menu-desktop.png',
        alt: 'Morrow Coffee Co. filterable menu view',
        caption: 'Filterable menu interface with category switching and instant search',
      },
      {
        src: '/assets/projects/morrow-kitchen-desktop.png',
        alt: 'Morrow Coffee Co. kitchen and private chef section',
        caption: 'Kitchen showcase and private-chef enquiry flow',
      },
    ],
    shortSummary:
      'An editorial coffee, kitchen, and private-chef booking storefront evolved from static vanilla pages into a typed React 19 application.',
    concept:
      'Morrow Coffee Co. brings the warmth of a neighbourhood coffee bar and kitchen online, connecting daily espresso pours, bakery items, and private-chef event enquiries in one cohesive space.',
    problemOrIdea:
      'Started as a five-page HTML, CSS, and JavaScript site, the project needed scalable typed state for a persistent cart, validated booking forms, and automated test coverage without losing its calm editorial warmth.',
    designApproach:
      'Warm cream surfaces, deep espresso ink, and Fraunces italic display accents create an unhurried hospitality rhythm across Home, Menu, Shop, Kitchen, Journal, Order, and Enquire routes.',
    whatIBuilt: [
      'Typed React 19, TypeScript, and React Router architecture across dedicated storefront pages',
      'Persistent shopping bag state powered by Zustand with live quantity and subtotal updates',
      'Validated order, kitchen booking, and enquiry forms built with React Hook Form and Zod schemas',
      'Filterable and searchable coffee and kitchen menu with Motion transitions and responsive navigation',
      'Unit and end-to-end test suites configured with Vitest, Testing Library, and Playwright',
    ],
    technologies: ['React 19', 'TypeScript', 'Vite', 'Tailwind CSS', 'React Router', 'Zustand', 'Zod', 'Motion'],
    interactiveType: 'iframe-preview',
    hasPublicLiveSite: true,
  },
  {
    id: 'meen-cosmos',
    index: '03',
    title: 'MEEN COSMOS',
    subtitle: 'Interactive Space & Solar System Exploration',
    category: 'Spatial Exploration · Interactive Cosmos',
    accentColor: '#A7DDE1',
    secondaryAccent: '#7770E8',
    githubUrl: 'https://github.com/Meentv/meen-cosmos',
    heroImage: cosmosShowcaseImg,
    galleryImages: [
      {
        src: cosmosShowcaseImg,
        alt: 'Meen Cosmos solar system orbital visualization',
        caption: 'Orbital trajectory framing across the solar system in deep-space obsidian',
      },
    ],
    shortSummary:
      'An interactive digital exploration of space and the solar system focused on orbital clarity and spatial immersion.',
    concept:
      'Meen Cosmos explores how astronomy and planetary motion can be experienced directly in the browser as an interactive spatial journey rather than a static reference table.',
    problemOrIdea:
      'Space education tools often bury curiosity under dense text or cluttered dashboards. Meen Cosmos centers the orbital system itself so visitors inspect planets and trajectories naturally.',
    designApproach:
      'Set against deep cosmic darkness with restrained ice-blue orbital arcs and soft atmospheric contrast, the visual language keeps planetary scale and motion legible across screen sizes.',
    whatIBuilt: [
      'Interactive solar system exploration workspace centered on orbital paths and planetary inspection',
      'Spatial navigation flow designed around planetary scale, motion, and clean typographic HUD labels',
      'Source repository hosted under Meentv/meen-cosmos',
    ],
    technologies: ['JavaScript', 'HTML', 'CSS', 'Interactive Web Graphics'],
    interactiveType: 'cosmos',
    hasPublicLiveSite: false,
  },
  {
    id: 'natural-remedies',
    index: '04',
    title: 'NATURAL REMEDIES',
    subtitle: "Nature's Herbal Remedies",
    category: 'Client Product Showcase · Direct Enquiry',
    accentColor: '#4F8B6A',
    secondaryAccent: '#EBF3EC',
    liveUrl: 'https://nature-s-herbal-remedies.vercel.app',
    githubUrl: 'https://github.com/Meentv/Nature-s-Herbal-Remedies',
    heroImage: '/assets/projects/herbal-hero-herbs.jpg',
    galleryImages: [
      {
        src: '/assets/projects/herbal-hero-herbs.jpg',
        alt: "Nature's Herbal Remedies botanical hero visual",
        caption: 'Natural wellness hero photography paired with Playfair Display and DM Sans typography',
      },
      {
        src: '/assets/projects/herbal-blend.jpg',
        alt: 'Herbal Wellness Blend product photograph',
        caption: 'Herbal Wellness Blend presented in the responsive product catalog',
      },
      {
        src: '/assets/projects/herbal-tea.jpg',
        alt: 'Detox Herbal Tea product photograph',
        caption: 'Detox Herbal Tea product card with category filtering and direct WhatsApp enquiry',
      },
    ],
    shortSummary:
      'A responsive herbal medicine storefront where customers browse natural products by category and send pre-filled enquiries directly to WhatsApp.',
    concept:
      "Built for Nature's Herbal Remedies, the site presents natural teas, oils, tinctures, capsules, and skincare remedies with clear pricing and zero checkout friction.",
    problemOrIdea:
      'Small herbal businesses often lose customers to complicated account sign-ups and multi-step carts when customers simply want to ask about a product and order via WhatsApp.',
    designApproach:
      'Botanical greens, clean light surfaces, Playfair Display headings, and DM Sans body copy showcase locally hosted, compressed product photography with rapid load times.',
    whatIBuilt: [
      'Responsive herbal catalog covering 9 products across Teas, Oils and Vinegar, Wellness, and Skin Care',
      'Client-side category filtering across product collections with clean grid transitions',
      'Serverless WhatsApp enquiry builder that formats product selections and opens wa.me/2349132798151 pre-filled',
      'Self-contained local image assets resized and compressed for fast delivery with zero external image dependencies',
    ],
    technologies: ['HTML5', 'CSS3', 'JavaScript', 'WhatsApp Enquiry Flow', 'Responsive Grid'],
    interactiveType: 'iframe-preview',
    hasPublicLiveSite: true,
  },
  {
    id: 'veyora-properties',
    index: '05',
    title: 'VEYORA PROPERTIES',
    subtitle: 'A better place to belong',
    category: 'Real Estate Discovery · Multi-Currency UI',
    accentColor: '#D6B98C',
    secondaryAccent: '#F3F1EC',
    liveUrl: 'https://veyora-properties.vercel.app',
    githubUrl: 'https://github.com/Meentv/veyora-properties',
    heroImage: '/assets/projects/veyora-exterior.jpg',
    galleryImages: [
      {
        src: '/assets/projects/veyora-exterior.jpg',
        alt: 'Veyora Properties curated residential exterior',
        caption: 'Curated international property exterior showcase from the VEY-001 listing',
      },
      {
        src: '/assets/projects/veyora-living.jpg',
        alt: 'Veyora Properties interior living room gallery',
        caption: 'Six-photo gallery view covering living spaces, kitchens, bedrooms, and amenities',
      },
      {
        src: '/assets/projects/veyora-pool.jpg',
        alt: 'Veyora Properties garden and pool architectural view',
        caption: 'Architectural outdoor view with local currency pricing and viewing enquiry tools',
      },
    ],
    shortSummary:
      'An international real-estate discovery platform featuring curated listings across global cities, multi-currency pricing, side-by-side comparison, and viewing enquiries.',
    concept:
      'VEYORA Properties presents international residential listings across Dubai, London, Lagos, Los Angeles, Barcelona, Paris, and Austin inside a calm, editorial brokerage interface.',
    problemOrIdea:
      'Property portals frequently overwhelm buyers with visual noise and inconsistent listing details. VEYORA structures every residence with consistent photography, specs, and comparison tools.',
    designApproach:
      'Using Playfair Display editorial headlines, design-token CSS, and balanced architectural spacing, listings read clearly across home, buy, rent, and property detail routes.',
    whatIBuilt: [
      'Multi-route React 18 and React Router 6 experience (Home, Properties, Property Details, Buy, Rent, About, Contact)',
      '8 handpicked property listings, each backed by 6 photography views, floorplan specs, amenities, and location data',
      'Local currency display across AED, GBP, EUR, NGN, and USD',
      'Multi-criteria search by city, area, or reference ID plus filters for transaction type, price, bedrooms, and bathrooms',
      'Saved favourites, recently viewed history, side-by-side comparison for up to 3 properties, and direct WhatsApp, phone, email, or viewing request enquiries',
    ],
    technologies: ['React 18', 'React Router 6', 'Vite', 'JavaScript', 'CSS Design Tokens', 'Lucide React'],
    interactiveType: 'iframe-preview',
    hasPublicLiveSite: true,
  },
];
