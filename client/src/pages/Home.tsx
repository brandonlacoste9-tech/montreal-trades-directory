/*
Style reminder for this page: Métro Civic Wayfinding.
Use asymmetrical route-board composition, strict bilingual parity, deep navy with transit-red accents,
editorial spacing, and signage-inspired information hierarchy that feels local to Montreal.
*/

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  ArrowUpRight,
  Building2,
  ChevronRight,
  Compass,
  Languages,
  MapPinned,
  ShieldCheck,
  Wrench,
  Zap,
} from "lucide-react";

type Language = "en" | "fr";
type Category = "all" | "plumbing" | "electrical" | "construction";

type Business = {
  name: string;
  category: Exclude<Category, "all">;
  coverage: {
    en: string;
    fr: string;
  };
  website: string;
  description: {
    en: string;
    fr: string;
  };
  services: {
    en: string[];
    fr: string[];
  };
  image: string;
};

const images = {
  hero: "https://d2xsxph8kpxj0f.cloudfront.net/310519663473081819/JvNWSXr5TGk8QHpCT25FpY/montreal-trades-hero-NxadtKDmA6xDk7sjcKKkTD.webp",
  plumbing:
    "https://d2xsxph8kpxj0f.cloudfront.net/310519663473081819/JvNWSXr5TGk8QHpCT25FpY/montreal-plumbing-card-nuBYzngN86RaQTmkBr7eRV.webp",
  electrical:
    "https://d2xsxph8kpxj0f.cloudfront.net/310519663473081819/JvNWSXr5TGk8QHpCT25FpY/montreal-electrical-card-LyDxqbkc3iU6zpRDFetG4Q.webp",
  construction:
    "https://d2xsxph8kpxj0f.cloudfront.net/310519663473081819/JvNWSXr5TGk8QHpCT25FpY/montreal-construction-card-Kz6a8EsVCTXLvYYZfwp6mA.webp",
  neighbourhoods:
    "https://d2xsxph8kpxj0f.cloudfront.net/310519663473081819/JvNWSXr5TGk8QHpCT25FpY/montreal-neighbourhoods-panel-f45jjpMMqaUe858uWxrPYK.webp",
} as const;

const businesses: Business[] = [
  {
    name: "Pure Plomberie Inc.",
    category: "plumbing",
    coverage: {
      en: "Montréal / West Island",
      fr: "Montréal / Ouest-de-l'Île",
    },
    website: "https://pureplomberie.com/",
    description: {
      en: "Residential and commercial plumbing with a strong focus on service calls, installations, and dependable response across greater Montreal.",
      fr: "Plomberie résidentielle et commerciale avec un fort accent sur les appels de service, les installations et une réponse fiable dans le Grand Montréal.",
    },
    services: {
      en: ["Repairs", "Installations", "Residential"],
      fr: ["Réparations", "Installations", "Résidentiel"],
    },
    image: images.plumbing,
  },
  {
    name: "Levine Bros Plumbing",
    category: "plumbing",
    coverage: {
      en: "Central Montreal",
      fr: "Centre de Montréal",
    },
    website: "https://levinebros.com/",
    description: {
      en: "A long-standing family plumbing and heating company known for broad-service coverage and established experience in Montreal homes.",
      fr: "Une entreprise familiale de plomberie et de chauffage bien établie, reconnue pour sa vaste couverture de services et son expérience dans les résidences montréalaises.",
    },
    services: {
      en: ["Heating", "Emergency service", "Home plumbing"],
      fr: ["Chauffage", "Service d'urgence", "Plomberie résidentielle"],
    },
    image: images.plumbing,
  },
  {
    name: "Plomberie 5 Étoiles Inc.",
    category: "plumbing",
    coverage: {
      en: "Greater Montréal",
      fr: "Grand Montréal",
    },
    website: "https://plomberie5etoiles.com/",
    description: {
      en: "Professional plumbing services centered on urgent repairs, fixture installation, and practical on-site support for homeowners and businesses.",
      fr: "Services de plomberie professionnels axés sur les réparations urgentes, l'installation d'appareils et un soutien pratique sur place pour les propriétaires et les entreprises.",
    },
    services: {
      en: ["Urgent repairs", "Fixtures", "Commercial"],
      fr: ["Réparations urgentes", "Appareils", "Commercial"],
    },
    image: images.plumbing,
  },
  {
    name: "NDG Plumbing & Heating",
    category: "plumbing",
    coverage: {
      en: "NDG and nearby districts",
      fr: "NDG et quartiers voisins",
    },
    website: "https://www.ndgplumbing.com/",
    description: {
      en: "Neighbourhood-oriented plumbing and heating support serving NDG and surrounding Montreal communities with responsive field service.",
      fr: "Soutien de quartier en plomberie et en chauffage desservant NDG et les communautés montréalaises environnantes avec un service réactif sur le terrain.",
    },
    services: {
      en: ["Neighbourhood service", "Heating", "Maintenance"],
      fr: ["Service de quartier", "Chauffage", "Entretien"],
    },
    image: images.plumbing,
  },
  {
    name: "Dr. Plummer",
    category: "plumbing",
    coverage: {
      en: "West Island: Pointe-Claire, Kirkland, Beaconsfield, DDO",
      fr: "Ouest-de-l'Île : Pointe-Claire, Kirkland, Beaconsfield, DDO",
    },
    website: "https://www.drplummer.ca/",
    description: {
      en: "Residential plumbing company serving West Island households with repairs, drain work, emergency response, and long-standing local experience.",
      fr: "Entreprise de plomberie résidentielle au service des ménages de l'Ouest-de-l'Île avec réparations, travaux de drainage, interventions d'urgence et solide expérience locale.",
    },
    services: {
      en: ["Residential", "Drain work", "24/7 emergencies"],
      fr: ["Résidentiel", "Drainage", "Urgences 24/7"],
    },
    image: images.plumbing,
  },
  {
    name: "Genie Plomberie",
    category: "plumbing",
    coverage: {
      en: "West Island: Dorval, Pointe-Claire, DDO",
      fr: "Ouest-de-l'Île : Dorval, Pointe-Claire, DDO",
    },
    website: "https://www.genieplomberie.com/",
    description: {
      en: "Family-run plumbing business offering residential and commercial plumbing expertise across key West Island municipalities.",
      fr: "Entreprise familiale de plomberie offrant une expertise résidentielle et commerciale dans plusieurs municipalités clés de l'Ouest-de-l'Île.",
    },
    services: {
      en: ["Family business", "Commercial", "Residential"],
      fr: ["Entreprise familiale", "Commercial", "Résidentiel"],
    },
    image: images.plumbing,
  },
  {
    name: "Precision Plumbing",
    category: "plumbing",
    coverage: {
      en: "Pointe-Claire and surrounding West Island areas",
      fr: "Pointe-Claire et secteurs voisins de l'Ouest-de-l'Île",
    },
    website: "https://www.plomberieprecision.ca/",
    description: {
      en: "Pointe-Claire-focused plumbing service positioned around dependable solutions for repairs, service calls, and local plumbing needs.",
      fr: "Service de plomberie axé sur Pointe-Claire, misant sur des solutions fiables pour les réparations, les appels de service et les besoins locaux en plomberie.",
    },
    services: {
      en: ["Service calls", "Repairs", "Local coverage"],
      fr: ["Appels de service", "Réparations", "Couverture locale"],
    },
    image: images.plumbing,
  },
  {
    name: "Voltcom",
    category: "electrical",
    coverage: {
      en: "East Montreal",
      fr: "Est de Montréal",
    },
    website: "https://voltcom.ca/",
    description: {
      en: "Electrical services for residential, commercial, and industrial work, with a profile suited to varied project scales across Montreal.",
      fr: "Services électriques pour des travaux résidentiels, commerciaux et industriels, avec un profil adapté à différentes tailles de projets à Montréal.",
    },
    services: {
      en: ["Residential", "Commercial", "Industrial"],
      fr: ["Résidentiel", "Commercial", "Industriel"],
    },
    image: images.electrical,
  },
  {
    name: "Master Electrician FiX",
    category: "electrical",
    coverage: {
      en: "Greater Montréal",
      fr: "Grand Montréal",
    },
    website: "https://maitreelectricienfix.com/",
    description: {
      en: "Installation, maintenance, and urgent electrical support for property owners seeking practical and code-conscious electrical work.",
      fr: "Installation, entretien et soutien électrique urgent pour les propriétaires à la recherche de travaux électriques pratiques et conformes.",
    },
    services: {
      en: ["Installations", "Maintenance", "Urgent service"],
      fr: ["Installations", "Entretien", "Service urgent"],
    },
    image: images.electrical,
  },
  {
    name: "Monsieur Électrique Inc.",
    category: "electrical",
    coverage: {
      en: "Montréal",
      fr: "Montréal",
    },
    website: "https://monsieurelectrique.com/",
    description: {
      en: "Professional electrical contracting focused on safe execution, upgrades, and efficient solutions for homes and commercial properties.",
      fr: "Entreprise d'électricité professionnelle axée sur l'exécution sécuritaire, les mises à niveau et des solutions efficaces pour les résidences et les espaces commerciaux.",
    },
    services: {
      en: ["Upgrades", "Electrical work", "Property service"],
      fr: ["Mises à niveau", "Travaux électriques", "Service aux propriétés"],
    },
    image: images.electrical,
  },
  {
    name: "FFC Électrique",
    category: "electrical",
    coverage: {
      en: "Montréal and renovation corridors",
      fr: "Montréal et corridors de rénovation",
    },
    website: "https://ffcelectrique.ca/",
    description: {
      en: "Electrical work for renovations and new builds, suitable for clients comparing modernisation-focused contractors in the Montreal area.",
      fr: "Travaux électriques pour les rénovations et les nouvelles constructions, adaptés aux clients qui comparent des entrepreneurs axés sur la modernisation dans la région de Montréal.",
    },
    services: {
      en: ["Renovation", "New build", "Project support"],
      fr: ["Rénovation", "Nouvelle construction", "Soutien de projet"],
    },
    image: images.electrical,
  },
  {
    name: "A.J. Théorêt",
    category: "electrical",
    coverage: {
      en: "Montréal and West Island",
      fr: "Montréal et Ouest-de-l'Île",
    },
    website: "https://ajtheoret.com/en/",
    description: {
      en: "Established electrical contractor promoting broad installation, repair, and upgrade services for businesses and properties in Montreal and the West Island.",
      fr: "Entrepreneur électricien bien établi, mettant de l'avant des services d'installation, de réparation et de mise à niveau pour les entreprises et les propriétés à Montréal et dans l'Ouest-de-l'Île.",
    },
    services: {
      en: ["Installations", "Repairs", "Upgrades"],
      fr: ["Installations", "Réparations", "Mises à niveau"],
    },
    image: images.electrical,
  },
  {
    name: "Electrilex",
    category: "electrical",
    coverage: {
      en: "Pointe-Claire and West Island",
      fr: "Pointe-Claire et Ouest-de-l'Île",
    },
    website: "https://electrilex.com/",
    description: {
      en: "Pointe-Claire-based residential electrical company serving Montreal and the West Island with homeowner-focused electrical work.",
      fr: "Entreprise d'électricité résidentielle basée à Pointe-Claire, desservant Montréal et l'Ouest-de-l'Île avec des travaux axés sur les besoins des propriétaires.",
    },
    services: {
      en: ["Residential", "Homeowners", "West Island"],
      fr: ["Résidentiel", "Propriétaires", "Ouest-de-l'Île"],
    },
    image: images.electrical,
  },
  {
    name: "Prince Electric",
    category: "electrical",
    coverage: {
      en: "West Island service area",
      fr: "Territoire de service de l'Ouest-de-l'Île",
    },
    website: "https://www.princeelectrique.com/book-electrician",
    description: {
      en: "West Island electrician service offering quotes, installations, upgrades, and practical electrical support for local clients.",
      fr: "Service d'électricien de l'Ouest-de-l'Île offrant des soumissions, des installations, des mises à niveau et un soutien électrique pratique pour la clientèle locale.",
    },
    services: {
      en: ["Quotes", "Installations", "Electrical service"],
      fr: ["Soumissions", "Installations", "Service électrique"],
    },
    image: images.electrical,
  },
  {
    name: "Newsam Construction",
    category: "construction",
    coverage: {
      en: "Montreal residential market",
      fr: "Marché résidentiel montréalais",
    },
    website: "https://newsam.ca/",
    description: {
      en: "Construction management and high-end residential renovation with a profile suited to clients seeking coordinated project execution.",
      fr: "Gestion de construction et rénovation résidentielle haut de gamme, avec un profil adapté aux clients qui recherchent une exécution de projet coordonnée.",
    },
    services: {
      en: ["Renovation", "Construction management", "Residential"],
      fr: ["Rénovation", "Gestion de construction", "Résidentiel"],
    },
    image: images.construction,
  },
  {
    name: "Daoust Construction & Renovations",
    category: "construction",
    coverage: {
      en: "Greater Montréal",
      fr: "Grand Montréal",
    },
    website: "https://daoustconstruction.ca/",
    description: {
      en: "Comprehensive renovation services with an emphasis on quality delivery and client satisfaction for Montreal-area improvement projects.",
      fr: "Services de rénovation complets mettant l'accent sur la qualité d'exécution et la satisfaction du client pour des projets d'amélioration dans la région montréalaise.",
    },
    services: {
      en: ["Renovations", "Interior work", "Project coordination"],
      fr: ["Rénovations", "Travaux intérieurs", "Coordination de projet"],
    },
    image: images.construction,
  },
  {
    name: "Construction Daniel Dargis Inc.",
    category: "construction",
    coverage: {
      en: "Montréal",
      fr: "Montréal",
    },
    website: "https://www.danieldargis.com/",
    description: {
      en: "General contracting and engineering-oriented construction services spanning residential and commercial project contexts.",
      fr: "Services de construction à vocation d'ingénierie et d'entreprise générale couvrant des contextes de projets résidentiels et commerciaux.",
    },
    services: {
      en: ["Engineering", "General contracting", "Commercial"],
      fr: ["Ingénierie", "Entreprise générale", "Commercial"],
    },
    image: images.construction,
  },
  {
    name: "DCR Construction",
    category: "construction",
    coverage: {
      en: "Modern Montreal builds",
      fr: "Projets résidentiels modernes de Montréal",
    },
    website: "https://dcrconstruction.ca/",
    description: {
      en: "Builders and renovators associated with modern home construction and contemporary improvement projects in the city.",
      fr: "Constructeurs et rénovateurs associés à la construction de maisons modernes et à des projets d'amélioration contemporains dans la ville.",
    },
    services: {
      en: ["Modern homes", "Renovation", "Construction"],
      fr: ["Maisons modernes", "Rénovation", "Construction"],
    },
    image: images.construction,
  },
  {
    name: "Westside Renovation",
    category: "construction",
    coverage: {
      en: "West Island",
      fr: "Ouest-de-l'Île",
    },
    website: "https://westsiderenovation.com/",
    description: {
      en: "Licensed general contractor promoting home additions and renovation services specifically for West Island homeowners.",
      fr: "Entrepreneur général licencié mettant de l'avant des services d'agrandissement et de rénovation résidentielle pour les propriétaires de l'Ouest-de-l'Île.",
    },
    services: {
      en: ["General contractor", "Additions", "Renovations"],
      fr: ["Entreprise générale", "Agrandissements", "Rénovations"],
    },
    image: images.construction,
  },
  {
    name: "Apex Reno Inc.",
    category: "construction",
    coverage: {
      en: "Montréal and West Island",
      fr: "Montréal et Ouest-de-l'Île",
    },
    website: "https://apexreno.ca/",
    description: {
      en: "General contractor serving Montreal and the West Island with renovation expertise across kitchens, bathrooms, and broader residential improvements.",
      fr: "Entrepreneur général desservant Montréal et l'Ouest-de-l'Île, avec une expertise en rénovation de cuisines, salles de bains et autres améliorations résidentielles.",
    },
    services: {
      en: ["General contractor", "Kitchens", "Bathrooms"],
      fr: ["Entreprise générale", "Cuisines", "Salles de bains"],
    },
    image: images.construction,
  },
  {
    name: "Bass Renovations",
    category: "construction",
    coverage: {
      en: "West Island residential market",
      fr: "Marché résidentiel de l'Ouest-de-l'Île",
    },
    website: "https://bassrenovations.ca/about-renovation-contractor-west-island/",
    description: {
      en: "Licensed and insured renovation contractor focused on West Island homes, with experience in bathrooms, kitchens, and basement projects.",
      fr: "Entrepreneur en rénovation licencié et assuré, axé sur les maisons de l'Ouest-de-l'Île, avec de l'expérience en salles de bains, cuisines et projets de sous-sol.",
    },
    services: {
      en: ["Licensed contractor", "Bathrooms", "Basements"],
      fr: ["Entrepreneur licencié", "Salles de bains", "Sous-sols"],
    },
    image: images.construction,
  },
];

const categoryMeta = {
  all: {
    icon: MapPinned,
    accent: "bg-[#d84f2b]",
  },
  plumbing: {
    icon: Wrench,
    accent: "bg-[#185a7d]",
  },
  electrical: {
    icon: Zap,
    accent: "bg-[#d84f2b]",
  },
  construction: {
    icon: Building2,
    accent: "bg-[#44685a]",
  },
} as const;

const copy = {
  en: {
    nav: {
      categories: "Categories",
      directory: "Directory",
      coverage: "Coverage",
      process: "How it works",
    },
    hero: {
      eyebrow: "Bilingual trade discovery for Greater Montréal",
      title: "Find Montreal trades businesses through a cleaner, city-first directory.",
      body: "Browse plumbing, electrical, and construction companies in a bilingual interface designed for homeowners, property managers, and teams comparing service providers across Montreal.",
      primary: "Browse directory",
      secondary: "View categories",
      statBusinesses: "featured businesses",
      statCategories: "trade categories",
      statLanguages: "languages",
    },
    introPanelTitle: "Route map",
    introPanelBody:
      "Built to feel like a civic guide rather than a generic listing page, with parallel French and English content and direct links to public business websites.",
    categorySection: {
      label: "Trade lines",
      title: "Choose a route into the Montreal trades market.",
      body: "Each category condenses a set of businesses into a quick urban-style browse, while preserving clear access to websites and bilingual descriptions.",
      all: "All businesses",
      plumbing: "Plumbing",
      electrical: "Electrical",
      construction: "Construction",
    },
    directory: {
      label: "Directory board",
      title: "Featured businesses",
      body: "This static directory highlights selected Montreal-area trades businesses with category context, service tags, and direct website links.",
      openSite: "Visit website",
      serviceTags: "Service focus",
      neighbourhood: "Coverage",
    },
    coverage: {
      label: "Neighbourhood signal",
      title: "Designed for bilingual browsing across Montreal.",
      body: "The structure is intended to help users compare options quickly whether they start in English or French, and whether they think in categories, neighbourhoods, or project type.",
      areasTitle: "Common Montreal search zones",
      areas: [
        "NDG and the west side",
        "West Island",
        "Downtown and central districts",
        "East-end residential corridors",
        "Greater Montréal renovation market",
      ],
      trustTitle: "Why this format works",
      trustPoints: [
        "Parallel French and English descriptions",
        "Direct outbound links to business websites",
        "Category-first navigation instead of cluttered lists",
      ],
    },
    process: {
      label: "Journey sequence",
      title: "A directory flow that feels practical.",
      steps: [
        {
          title: "Switch language instantly",
          body: "Move between English and French without leaving the page or losing your place in the directory.",
        },
        {
          title: "Filter by trade line",
          body: "Use the category rail to focus on plumbing, electrical, or construction companies relevant to your project.",
        },
        {
          title: "Open public websites",
          body: "Jump directly to each company website for more details, contact information, and next-step research.",
        },
      ],
    },
    footer: {
      title: "Montreal Trades Directory",
      body: "A bilingual static showcase for discovering selected trades businesses in the Montreal area.",
      note: "External links open each business website in a new tab.",
      backToTop: "Back to top",
    },
  },
  fr: {
    nav: {
      categories: "Catégories",
      directory: "Répertoire",
      coverage: "Couverture",
      process: "Fonctionnement",
    },
    hero: {
      eyebrow: "Découverte bilingue des métiers du Grand Montréal",
      title: "Trouvez des entreprises de métiers à Montréal grâce à un répertoire plus clair et mieux structuré.",
      body: "Parcourez des entreprises de plomberie, d'électricité et de construction dans une interface bilingue conçue pour les propriétaires, les gestionnaires immobiliers et les équipes qui comparent des fournisseurs de services à Montréal.",
      primary: "Parcourir le répertoire",
      secondary: "Voir les catégories",
      statBusinesses: "entreprises en vedette",
      statCategories: "catégories de métiers",
      statLanguages: "langues",
    },
    introPanelTitle: "Plan de parcours",
    introPanelBody:
      "Le site est conçu comme un guide civique plutôt qu'une page de listes génériques, avec un contenu parallèle en français et en anglais et des liens directs vers les sites publics des entreprises.",
    categorySection: {
      label: "Lignes de métiers",
      title: "Choisissez une porte d'entrée dans le marché montréalais des métiers.",
      body: "Chaque catégorie condense un ensemble d'entreprises dans une navigation rapide de style urbain, tout en préservant un accès clair aux sites web et aux descriptions bilingues.",
      all: "Toutes les entreprises",
      plumbing: "Plomberie",
      electrical: "Électricité",
      construction: "Construction",
    },
    directory: {
      label: "Tableau du répertoire",
      title: "Entreprises en vedette",
      body: "Ce répertoire statique met en valeur une sélection d'entreprises de métiers de la région de Montréal avec leur catégorie, des repères de services et des liens directs vers leur site web.",
      openSite: "Visiter le site",
      serviceTags: "Spécialités",
      neighbourhood: "Territoire",
    },
    coverage: {
      label: "Signal de quartier",
      title: "Conçu pour une navigation bilingue dans Montréal.",
      body: "La structure aide les utilisateurs à comparer rapidement les options, qu'ils commencent en anglais ou en français, et qu'ils pensent en catégories, en quartiers ou en types de projets.",
      areasTitle: "Zones de recherche courantes à Montréal",
      areas: [
        "NDG et l'ouest de la ville",
        "L'Ouest-de-l'Île",
        "Le centre-ville et les secteurs centraux",
        "Les corridors résidentiels de l'est",
        "Le marché de la rénovation du Grand Montréal",
      ],
      trustTitle: "Pourquoi ce format fonctionne",
      trustPoints: [
        "Descriptions parallèles en français et en anglais",
        "Liens directs vers les sites des entreprises",
        "Navigation par catégories plutôt que listes encombrées",
      ],
    },
    process: {
      label: "Séquence de parcours",
      title: "Un flux de répertoire qui reste pratique.",
      steps: [
        {
          title: "Changer de langue instantanément",
          body: "Passez de l'anglais au français sans quitter la page ni perdre votre position dans le répertoire.",
        },
        {
          title: "Filtrer par ligne de métier",
          body: "Utilisez la barre de catégories pour cibler les entreprises de plomberie, d'électricité ou de construction selon votre projet.",
        },
        {
          title: "Ouvrir les sites publics",
          body: "Accédez directement au site de chaque entreprise pour obtenir plus de détails, les coordonnées et vos prochaines étapes de recherche.",
        },
      ],
    },
    footer: {
      title: "Répertoire des métiers de Montréal",
      body: "Une vitrine statique bilingue pour découvrir une sélection d'entreprises de métiers dans la région de Montréal.",
      note: "Les liens externes ouvrent le site de chaque entreprise dans un nouvel onglet.",
      backToTop: "Retour en haut",
    },
  },
} as const;

export default function Home() {
  const [language, setLanguage] = useState<Language>("en");
  const [activeCategory, setActiveCategory] = useState<Category>("all");

  const t = copy[language];

  const filteredBusinesses = useMemo(() => {
    if (activeCategory === "all") return businesses;
    return businesses.filter((business) => business.category === activeCategory);
  }, [activeCategory]);

  const categoryCounts = {
    all: businesses.length,
    plumbing: businesses.filter((business) => business.category === "plumbing").length,
    electrical: businesses.filter((business) => business.category === "electrical").length,
    construction: businesses.filter((business) => business.category === "construction").length,
  };

  const categories: { key: Category; image: string }[] = [
    { key: "all", image: images.neighbourhoods },
    { key: "plumbing", image: images.plumbing },
    { key: "electrical", image: images.electrical },
    { key: "construction", image: images.construction },
  ];

  return (
    <div className="min-h-screen bg-[#f3efe6] text-[#112331]">
      <header className="sticky top-0 z-50 border-b border-[#112331]/10 bg-[#f3efe6]/92 backdrop-blur-xl">
        <div className="container flex items-center justify-between gap-6 py-4">
          <a
            href="#top"
            className="flex items-center gap-3 text-sm font-medium tracking-[0.18em] text-[#112331] uppercase"
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-none border border-[#112331]/20 bg-[#112331] text-[#f3efe6]">
              <Compass className="h-4 w-4" />
            </span>
            <span className="flex flex-col leading-none">
              <span style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="text-2xl tracking-[0.12em]">
                Montréal Trades
              </span>
              <span className="text-[0.65rem] tracking-[0.28em] text-[#112331]/65">
                Bilingual directory
              </span>
            </span>
          </a>

          <nav className="hidden items-center gap-6 text-sm text-[#112331]/70 lg:flex">
            <a href="#categories" className="transition hover:text-[#112331]">
              {t.nav.categories}
            </a>
            <a href="#directory" className="transition hover:text-[#112331]">
              {t.nav.directory}
            </a>
            <a href="#coverage" className="transition hover:text-[#112331]">
              {t.nav.coverage}
            </a>
            <a href="#process" className="transition hover:text-[#112331]">
              {t.nav.process}
            </a>
          </nav>

          <div className="flex items-center gap-2 border border-[#112331]/15 bg-white/70 p-1">
            <button
              type="button"
              onClick={() => setLanguage("en")}
              className={`px-3 py-2 text-xs font-semibold tracking-[0.18em] uppercase transition ${
                language === "en"
                  ? "bg-[#112331] text-[#f3efe6]"
                  : "text-[#112331]/65 hover:bg-[#112331]/6"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage("fr")}
              className={`px-3 py-2 text-xs font-semibold tracking-[0.18em] uppercase transition ${
                language === "fr"
                  ? "bg-[#112331] text-[#f3efe6]"
                  : "text-[#112331]/65 hover:bg-[#112331]/6"
              }`}
            >
              FR
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        <section className="relative overflow-hidden border-b border-[#112331]/10 bg-[#f3efe6]">
          <div className="absolute inset-y-0 right-0 hidden w-[58%] lg:block">
            <img
              src={images.hero}
              alt="Montreal trades hero scene"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-l from-[#112331]/10 via-transparent to-[#f3efe6]" />
          </div>

          <div className="container relative py-12 sm:py-16 lg:py-24">
            <div className="grid gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,0.7fr)] lg:items-end">
              <div className="max-w-3xl space-y-8">
                <div className="space-y-5 border-l-4 border-[#d84f2b] pl-5">
                  <div className="inline-flex items-center gap-2 border border-[#112331]/15 bg-white/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#112331]/72">
                    <Languages className="h-4 w-4 text-[#d84f2b]" />
                    {t.hero.eyebrow}
                  </div>
                  <h1
                    style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
                    className="max-w-2xl text-5xl uppercase leading-[0.9] tracking-[0.02em] text-[#112331] sm:text-6xl lg:text-7xl"
                  >
                    {t.hero.title}
                  </h1>
                  <p className="max-w-xl text-lg leading-8 text-[#112331]/72">
                    {t.hero.body}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <Button asChild className="h-12 rounded-none bg-[#112331] px-6 text-sm uppercase tracking-[0.18em] text-[#f3efe6] hover:bg-[#183546]">
                    <a href="#directory">{t.hero.primary}</a>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    className="h-12 rounded-none border-[#112331]/20 bg-white/70 px-6 text-sm uppercase tracking-[0.18em] text-[#112331] hover:bg-white"
                  >
                    <a href="#categories">{t.hero.secondary}</a>
                  </Button>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    { value: businesses.length, label: t.hero.statBusinesses },
                    { value: 3, label: t.hero.statCategories },
                    { value: 2, label: t.hero.statLanguages },
                  ].map((stat) => (
                    <div key={stat.label} className="border border-[#112331]/12 bg-white/78 p-5 shadow-[0_20px_60px_-35px_rgba(17,35,49,0.45)] backdrop-blur-sm">
                      <div
                        style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
                        className="text-4xl uppercase leading-none text-[#112331]"
                      >
                        {stat.value}
                      </div>
                      <div className="mt-2 text-sm leading-6 text-[#112331]/65">{stat.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-5 lg:justify-self-end lg:pl-12">
                <div className="border border-[#112331]/12 bg-[#112331] p-6 text-[#f3efe6] shadow-[0_28px_80px_-50px_rgba(17,35,49,0.95)]">
                  <div className="mb-4 flex items-center gap-3 text-xs uppercase tracking-[0.22em] text-[#f3efe6]/68">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#d84f2b]" />
                    {t.introPanelTitle}
                  </div>
                  <p className="text-base leading-7 text-[#f3efe6]/78">{t.introPanelBody}</p>
                </div>

                <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                  {[
                    { icon: Wrench, label: language === "en" ? "Plumbing" : "Plomberie", color: "#185a7d" },
                    { icon: Zap, label: language === "en" ? "Electrical" : "Électricité", color: "#d84f2b" },
                    { icon: Building2, label: language === "en" ? "Construction" : "Construction", color: "#44685a" },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.label} className="flex items-center gap-4 border border-[#112331]/12 bg-white/78 p-4 backdrop-blur-sm">
                        <span className="inline-flex h-12 w-12 items-center justify-center rounded-none text-white" style={{ backgroundColor: item.color }}>
                          <Icon className="h-5 w-5" />
                        </span>
                        <div>
                          <div className="text-xs uppercase tracking-[0.22em] text-[#112331]/48">Route</div>
                          <div style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="text-2xl uppercase text-[#112331]">
                            {item.label}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="categories" className="border-b border-[#112331]/10 bg-white/55 py-16 sm:py-20">
          <div className="container">
            <div className="grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-start">
              <div className="space-y-5">
                <div className="text-xs font-semibold uppercase tracking-[0.24em] text-[#d84f2b]">
                  {t.categorySection.label}
                </div>
                <h2
                  style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
                  className="text-4xl uppercase leading-[0.95] text-[#112331] sm:text-5xl"
                >
                  {t.categorySection.title}
                </h2>
                <p className="max-w-xl text-base leading-7 text-[#112331]/70">{t.categorySection.body}</p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {categories.map(({ key, image }) => {
                  const meta = categoryMeta[key];
                  const Icon = meta.icon;
                  const label =
                    key === "all"
                      ? t.categorySection.all
                      : key === "plumbing"
                        ? t.categorySection.plumbing
                        : key === "electrical"
                          ? t.categorySection.electrical
                          : t.categorySection.construction;

                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setActiveCategory(key)}
                      className={`group relative overflow-hidden border text-left transition duration-300 ${
                        activeCategory === key
                          ? "border-[#112331] shadow-[0_30px_70px_-45px_rgba(17,35,49,0.75)]"
                          : "border-[#112331]/12 hover:border-[#112331]/30"
                      }`}
                    >
                      <div className="absolute inset-0">
                        <img src={image} alt={label} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#112331] via-[#112331]/55 to-transparent" />
                      </div>
                      <div className="relative flex min-h-[260px] flex-col justify-between p-6 text-white">
                        <div className="flex items-center justify-between">
                          <span className={`inline-flex h-12 w-12 items-center justify-center rounded-none ${meta.accent}`}>
                            <Icon className="h-5 w-5" />
                          </span>
                          <span className="text-xs uppercase tracking-[0.22em] text-white/72">
                            {categoryCounts[key]}
                          </span>
                        </div>
                        <div>
                          <div className="mb-2 h-px w-16 bg-white/50" />
                          <h3 style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="text-3xl uppercase leading-none">
                            {label}
                          </h3>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <section id="directory" className="bg-[#112331] py-16 text-[#f3efe6] sm:py-20">
          <div className="container space-y-10">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-end">
              <div className="space-y-4">
                <div className="text-xs font-semibold uppercase tracking-[0.24em] text-[#d84f2b]">
                  {t.directory.label}
                </div>
                <h2
                  style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
                  className="text-4xl uppercase leading-[0.95] text-[#f3efe6] sm:text-5xl"
                >
                  {t.directory.title}
                </h2>
              </div>
              <p className="max-w-2xl text-base leading-7 text-[#f3efe6]/72">{t.directory.body}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3 border-y border-white/10 py-4">
              {categories.map(({ key }) => {
                const label =
                  key === "all"
                    ? t.categorySection.all
                    : key === "plumbing"
                      ? t.categorySection.plumbing
                      : key === "electrical"
                        ? t.categorySection.electrical
                        : t.categorySection.construction;
                const Icon = categoryMeta[key].icon;

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveCategory(key)}
                    className={`inline-flex items-center gap-2 px-4 py-3 text-sm uppercase tracking-[0.18em] transition ${
                      activeCategory === key
                        ? "bg-[#f3efe6] text-[#112331]"
                        : "border border-white/12 text-[#f3efe6]/78 hover:bg-white/8"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {filteredBusinesses.map((business) => (
                <article
                  key={business.name}
                  className="group overflow-hidden border border-white/10 bg-white/5 shadow-[0_35px_90px_-55px_rgba(0,0,0,0.9)] backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-white/20"
                >
                  <div className="relative h-56 overflow-hidden">
                    <img
                      src={business.image}
                      alt={business.name}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#112331] via-transparent to-transparent" />
                    <div className="absolute left-4 top-4 inline-flex items-center gap-2 bg-[#f3efe6] px-3 py-2 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#112331]">
                      {business.category === "plumbing"
                        ? t.categorySection.plumbing
                        : business.category === "electrical"
                          ? t.categorySection.electrical
                          : t.categorySection.construction}
                    </div>
                  </div>

                  <div className="space-y-5 p-6">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#f3efe6]/52">
                        <MapPinned className="h-4 w-4 text-[#d84f2b]" />
                        {t.directory.neighbourhood}: {business.coverage[language]}
                      </div>
                      <h3
                        style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
                        className="text-3xl uppercase leading-none text-[#f3efe6]"
                      >
                        {business.name}
                      </h3>
                      <p className="text-sm leading-7 text-[#f3efe6]/74">{business.description[language]}</p>
                    </div>

                    <div className="space-y-3">
                      <div className="text-xs uppercase tracking-[0.22em] text-[#f3efe6]/45">
                        {t.directory.serviceTags}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {business.services[language].map((service) => (
                          <span
                            key={service}
                            className="border border-white/12 bg-white/7 px-3 py-2 text-xs uppercase tracking-[0.18em] text-[#f3efe6]/78"
                          >
                            {service}
                          </span>
                        ))}
                      </div>
                    </div>

                    <Button
                      asChild
                      variant="outline"
                      className="h-12 w-full rounded-none border-white/15 bg-transparent text-sm uppercase tracking-[0.18em] text-[#f3efe6] hover:bg-white hover:text-[#112331]"
                    >
                      <a href={business.website} target="_blank" rel="noreferrer">
                        {t.directory.openSite}
                        <ArrowUpRight className="ml-2 h-4 w-4" />
                      </a>
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="coverage" className="border-b border-[#112331]/10 bg-[#e8e0d1] py-16 sm:py-20">
          <div className="container grid gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-center">
            <div className="relative overflow-hidden border border-[#112331]/12 shadow-[0_40px_100px_-60px_rgba(17,35,49,0.75)]">
              <img src={images.neighbourhoods} alt="Montreal neighbourhood route image" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#112331]/65 via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6 text-[#f3efe6]">
                <div className="inline-flex items-center gap-2 bg-[#112331]/70 px-3 py-2 text-[0.68rem] font-semibold uppercase tracking-[0.2em] backdrop-blur-sm">
                  <ShieldCheck className="h-4 w-4 text-[#d84f2b]" />
                  {t.coverage.label}
                </div>
              </div>
            </div>

            <div className="space-y-8">
              <div className="space-y-4">
                <div className="text-xs font-semibold uppercase tracking-[0.24em] text-[#d84f2b]">
                  {t.coverage.label}
                </div>
                <h2
                  style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
                  className="text-4xl uppercase leading-[0.95] text-[#112331] sm:text-5xl"
                >
                  {t.coverage.title}
                </h2>
                <p className="max-w-2xl text-base leading-7 text-[#112331]/72">{t.coverage.body}</p>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div className="border border-[#112331]/12 bg-white/72 p-6">
                  <div className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-[#112331]/48">
                    {t.coverage.areasTitle}
                  </div>
                  <div className="space-y-3">
                    {t.coverage.areas.map((area) => (
                      <div key={area} className="flex items-start gap-3 border-b border-[#112331]/8 pb-3 last:border-b-0 last:pb-0">
                        <span className="mt-2 h-2 w-2 rounded-full bg-[#d84f2b]" />
                        <span className="text-sm leading-6 text-[#112331]/76">{area}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border border-[#112331]/12 bg-[#112331] p-6 text-[#f3efe6]">
                  <div className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-[#f3efe6]/56">
                    {t.coverage.trustTitle}
                  </div>
                  <div className="space-y-4">
                    {t.coverage.trustPoints.map((point) => (
                      <div key={point} className="flex items-start gap-3">
                        <ChevronRight className="mt-1 h-4 w-4 text-[#d84f2b]" />
                        <span className="text-sm leading-7 text-[#f3efe6]/78">{point}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="process" className="bg-[#f3efe6] py-16 sm:py-20">
          <div className="container space-y-8">
            <div className="max-w-3xl space-y-4">
              <div className="text-xs font-semibold uppercase tracking-[0.24em] text-[#d84f2b]">
                {t.process.label}
              </div>
              <h2
                style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
                className="text-4xl uppercase leading-[0.95] text-[#112331] sm:text-5xl"
              >
                {t.process.title}
              </h2>
            </div>

            <div className="grid gap-5 lg:grid-cols-3">
              {t.process.steps.map((step, index) => (
                <div key={step.title} className="relative border border-[#112331]/12 bg-white/78 p-6 shadow-[0_25px_80px_-55px_rgba(17,35,49,0.65)]">
                  <div className="mb-10 flex items-center justify-between">
                    <div className="text-xs uppercase tracking-[0.22em] text-[#112331]/46">0{index + 1}</div>
                    <div className="h-px w-16 bg-[#d84f2b]" />
                  </div>
                  <h3
                    style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
                    className="mb-3 text-3xl uppercase leading-none text-[#112331]"
                  >
                    {step.title}
                  </h3>
                  <p className="text-sm leading-7 text-[#112331]/72">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#112331]/10 bg-[#112331] py-8 text-[#f3efe6]">
        <div className="container grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div className="space-y-2">
            <div style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="text-3xl uppercase">
              {t.footer.title}
            </div>
            <p className="max-w-2xl text-sm leading-7 text-[#f3efe6]/74">{t.footer.body}</p>
            <p className="text-xs uppercase tracking-[0.22em] text-[#f3efe6]/48">{t.footer.note}</p>
          </div>
          <a
            href="#top"
            className="inline-flex items-center gap-2 border border-white/12 px-4 py-3 text-xs uppercase tracking-[0.22em] text-[#f3efe6]/72 transition hover:bg-white hover:text-[#112331]"
          >
            {t.footer.backToTop}
            <ChevronRight className="h-4 w-4" />
          </a>
        </div>
      </footer>
    </div>
  );
}
