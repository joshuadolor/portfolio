import imgEzbiz from '../../assets/preview-ezbiz.webp'
import imgPmap from '../../assets/preview-pmap.webp'
import imgByob from '../../assets/preview-byob.webp'
import imgGym from '../../assets/preview-gym.webp'
import imgReactDashboard from '../../assets/preview-react-dashboard.webp'
import imgMessaging from '../../assets/preview-messaging.webp'
import imgTopbuild from '../../assets/topbuild.webp'
import imgLiberty from '../../assets/libertyliveholdings.webp'
import imgLyft from '../../assets/lyft.webp'
import imgQrestoo from '../../assets/qrestoo.webp'
import imgMamaFina from '../../assets/mamafinas.webp'
import imgTravelLeisure from '../../assets/travelandleisure.webp'
import imgWhoIsHireable from '../../assets/whoishireable.webp'
import imgSolar from '../../assets/solarloadout.webp'
import imgVvi from '../../assets/victorvanguardinternational.webp'


export default [
  {
    title: 'Liberty Live Holdings',
    image: imgLiberty,
    summary: 'Investor relations site for Liberty Live Holdings, Inc. (LLYVA) — company overview, news, SEC filings, and financial information.',
    skills: ['Insite', 'jQuery', 'SASS', 'Bootstrap', 'PHP'],
    link: 'https://www.libertyliveholdings.com/',
    featured: true,
    external: true,
    ctaLabel: 'Open project'
  },
  {
    title: 'Aperture (eKYC & OCR Pipeline)',
    summary:
      'In development — eKYC workflow focused on document extraction and checks — OCR and fine-tuned extraction, schema validation, confidence routing, and human fallback queues. Extraction and verification orchestration only, not a standalone government-ID validity service.',
    skills: ['OCR', 'LLM extraction', 'Schema validation', 'Confidence routing'],
    featured: true,
    status: 'In development',
    ctaLabel: 'In development'
  },
  {
    title: 'WhoIsHireable.com (Multi-tenant ATS)',
    summary:
      'Multi-tenant applicant tracking for Philippine hiring teams — the first tenant of the Aperture identity-verification platform. One apply link per role with typed, coloured stages and pre- and post-stage requirements, assessments, interviews, e-signed or print-and-upload offers and contracts with countersign, a public CV with a branded QR code, and a per-document verdict on every requirement upload. Hired opens a DOLE 201 onboarding checklist and hire CSV handoff for finance.',
    skills: ['Bun', 'Hono', 'React', 'PostgreSQL', 'Zod'],
    link: 'https://whoishireable.com',
    image: imgWhoIsHireable,
    featured: true,
    external: true,
    status: 'Live · Early access',
    ctaLabel: 'Open project'
  },
  {
    title: 'Solar Loadout',
    summary:
      '3D solar and power-station configurator built with React Three Fiber: mix panels, batteries, inverters and mounts across five placements, with deterministic cold-weather Voc and current limits that block unsafe builds and route checkout to uncloaked affiliate offers.',
    skills: ['React Three Fiber', 'Drei', 'Zustand', 'Hono', 'PostgreSQL'],
    link: 'https://solarloadout.com',
    image: imgSolar,
    featured: true,
    external: true,
    status: 'Live',
    ctaLabel: 'Open project'
  },
  {
    title: 'Victor Vanguard International',
    summary:
      'Wholesale marketplace for Philippine businesses buying from Chinese vendors verified on-site by VVI — curated product catalogue, vendor storefronts with bulk CSV import, and order requests where VVI confirms stock, freight and pricing before shipment.',
    skills: ['React', 'Vite', 'Tailwind CSS', 'Zod'],
    link: 'https://victorvanguardinternational.com',
    image: imgVvi,
    featured: true,
    external: true,
    status: 'Live',
    ctaLabel: 'Open project'
  },
  {
    title: 'QRestoo',
    summary:
      'Business catalog, QR codes, and online bookings — help small businesses get online fast with a public page, hours, and booking without heavy setup.',
    skills: ['Laravel', 'Docker', 'VueJS', 'Tailwind', 'MySQL', 'Twilio'],
    link: 'https://qrestoo.com',
    image: imgQrestoo,
    featured: true,
    external: true,
    ctaLabel: 'Open project'
  },
  {
    title: "Mama Fina's",
    summary:
      'Restaurant site for Mama Fina’s in Hackensack, NJ — Filipino kitchen story, menu, online ordering, reservations, and press highlights.',
    skills: ['Laravel', 'Docker', 'NextJS', 'Tailwind', 'MySQL', 'Twilio'],
    link: 'https://mamafinas.com',
    image: imgMamaFina,
  },
  {
    title: 'TopBuild',
    image: imgTopbuild,
    summary: 'Investor relations website for TopBuild Corp — corporate info, financials, SEC filings, and stock data.',
    skills: ['Insite', 'jQuery', 'SASS', 'Bootstrap', 'PHP'],
    link: 'https://topbuild.com/'
  },
  {
    title: 'Travel + Leisure Investor Relations',
    summary: 'Investor relations platform for Travel + Leisure, Inc. — financial results, presentations, SEC filings, and stock data.',
    skills: ['Insite', 'jQuery', 'SASS', 'Bootstrap', 'PHP'],
    link: 'https://investor.travelandleisureco.com/',
    image: imgTravelLeisure,
  },
  {
    title: 'Lyft Investor Relations',
    image: imgLyft,
    summary: 'Investor relations platform for Lyft, Inc. — financial results, presentations, SEC filings, and stock data.',
    skills: ['Insite', 'jQuery', 'SASS', 'Bootstrap', 'PHP'],
    link: 'https://investor.lyft.com/'
  },
  {
    "title": "Gym Website",
    "image": imgGym,
    "summary": "A complete Typescript fitness application.",
    "skills": [
      "React",
      "Typescript",
      "Vite",
      "Tailwind",
      "Hero Icons",
      "Framer Motion"
    ],
    "link": "https://joshuadolor.com/sample/gym"
  },
  {
    "title": "React Dashboard",
    "image": imgReactDashboard,
    "summary": "A React admin dashboard application.",
    "skills": ["React", "Tailwind", "React Icons", "Syncfusion"],
    "link": "https://joshuadolor.com/sample/react-dashboard"
  },
  {
    "title": "Realtime Messaging app",
    "image": imgMessaging,
    "summary": "A realtime chat application",
    "skills": ["React", "socket.io", "React Emoji", "node", "express"],
    "link": "https://joshuadolor.com/sample/realtime-messaging"
  },
  {
    "title": "People Management Association of the Philippines",
    "image": imgPmap,
    "summary": "An event booking website featuring members, events, and a variety of webinars – both private and public",
    "skills": [
      "Laravel",
      "VueJS",
      "Laravel-mix",
      "SASS",
      "Laravel Passport",
      "Laravel Voyager",
      "MySQL"
    ],
    "link": "https://pmap.org.ph",
    "isOutdated": true
  },
  {
    "title": "BYOB - Bring your own bottle",
    "image": imgByob,
    "summary": "An e-commerce site for NutriAsia condiments, where you can bring your own bottle for easy refills.",
    "skills": [
      "Laravel",
      "NextJS",
      "ReactJS",
      "SASS",
      "REST API",
      "Laravel Passport",
      "MySQL",
      "Websockets"
    ],
    "link": "https://selectandcollect.ph/",
    "isOutdated": true
  },
  {
    "title": "SIPS",
    "image": imgEzbiz,
    "summary": "A simple inventory/payroll web app for small medium enterprise",
    "skills": ["Laravel", "VueJS", "Vuetify", "MySQL", "SASS", "Vuex"],
    "link": "https://easybizit.net/",
    "isOutdated": true
  },
]
