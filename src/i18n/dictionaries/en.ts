/**
 * UI strings (chrome around the content). Content itself lives in /content.
 * `en` defines the shape; every other locale must satisfy `Dictionary`,
 * so a missing key is a TypeScript error.
 */
const en = {
  nav: {
    home: "Home",
    services: "Services",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    portfolio: "Portfolio",
    about: "About us",
    contact: "Contact us",
    skipToContent: "Skip to content",
    menu: "Menu",
    languageSwitcher: "Change language",
  },
  portfolio: {
    heading: "Portfolio",
    intro: "Selected work across print, events and digital.",
    all: "All",
    viewProject: "View project",
    viewAll: "View all",
    empty: "No projects yet.",
    projectCount: (n: number) => (n === 1 ? "1 project" : `${n} projects`),
  },
  project: {
    client: "Client",
    year: "Year",
    category: "Category",
    specs: "Specifications",
    date: "Date",
    venue: "Venue",
    highlights: "Highlights",
    watchVideo: "Watch video",
    platform: "Platform",
    deliverables: "Deliverables",
    visitSite: "Visit site",
    gallery: "Gallery",
    related: "More in this category",
    previousImage: "Previous image",
    nextImage: "Next image",
    fullscreenImage: "View fullscreen",
    tbc: "[TBC]",
  },
  home: {
    latestWork: "Latest work",
    stats: "In numbers",
    workFilter: "Filter projects by category",
    prevTestimonial: "Previous testimonial",
    nextTestimonial: "Next testimonial",
    goToTestimonial: (n: number) => `Show testimonial ${n}`,
    readMore: "Read more",
    readLess: "Show less",
  },
  contact: {
    phone: "Phone",
    fax: "Fax",
    whatsapp: "WhatsApp",
    email: "Email",
    address: "Address",
    hours: "Hours",
  },
  footer: {
    services: "Services",
    company: "Company",
    contact: "Contact",
    rights: (year: number, name: string) => `© ${year} ${name}`,
  },
  notFound: {
    heading: "Page not found",
    body: "The page you're looking for doesn't exist or has moved.",
    back: "Back to home",
  },
  breadcrumb: "Breadcrumb",
};

export type Dictionary = typeof en;
export default en;
