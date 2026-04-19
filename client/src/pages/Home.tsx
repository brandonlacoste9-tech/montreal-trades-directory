import { useMemo, useState } from "react";
import { Link } from "wouter";
import { ArrowRight, ArrowUpRight, Building2, Languages, MapPinned, Search, Wrench, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import QuebecTradesMap from "@/components/QuebecTradesMap";
import {
  type Category,
  type Language,
  directoryBusinesses,
  directoryCities,
  directoryRegions,
  images,
} from "@/data/quebecTrades";
import { countBusinessesByCity, filterBusinesses } from "@/lib/directory";

const copy = {
  en: {
    brand: "Quebec Trades",
    nav: {
      directory: "Directory",
      finder: "Location finder",
      request: "Request listing",
      contractors: "For contractors",
    },
    hero: {
      eyebrow: "Bilingual trades discovery across Quebec",
      title: "Find plumbing, electrical, and construction companies across Quebec in one cleaner directory.",
      body: "Quebec Trades expands the original Montreal directory into a broader bilingual experience with searchable filters, profile pages, and location-based browsing for homeowners, property managers, and project teams.",
      primary: "Browse companies",
      secondary: "Open location finder",
      stats: {
        businesses: "companies",
        regions: "regions",
        languages: "languages",
      },
    },
    filters: {
      title: "Search the directory",
      body: "Use the combined search, location, and service filters to narrow the full Quebec directory quickly.",
      search: "Search by company or keyword",
      service: "Filter by service",
      location: "Find by city or area",
      region: "Region",
      city: "City",
      allRegions: "All regions",
      allCities: "All cities",
      allCategories: "All trades",
      results: "matching companies",
      clear: "Clear filters",
      categories: {
        all: "All trades",
        plumbing: "Plumbing",
        electrical: "Electrical",
        construction: "Construction",
      },
    },
    finder: {
      label: "Location finder",
      title: "See where Quebec Trades is active.",
      body: "The map groups directory companies by city so visitors can start from place, then drill down into the businesses that match their trade and service needs.",
      quickCities: "Quick city jumps",
      byCity: "companies in this city",
    },
    cards: {
      openProfile: "View profile",
      openWebsite: "Visit website",
      phone: "Phone",
      hours: "Hours",
      city: "City",
    },
    request: {
      title: "Need your company listed?",
      body: "Quebec trades businesses can submit a listing request through the public form. Requests go to the Quebec Trades review queue and the contact email below.",
      cta: "Open listing request form",
      emailLabel: "Contact email",
    },
    footer: {
      note: "Quebec Trades is a bilingual directory experience with public business links and profile pages for discovery across Quebec.",
    },
  },
  fr: {
    brand: "Quebec Trades",
    nav: {
      directory: "Répertoire",
      finder: "Repérage géographique",
      request: "Demande d'ajout",
      contractors: "Pour les entrepreneurs",
    },
    hero: {
      eyebrow: "Découverte bilingue des métiers partout au Québec",
      title: "Trouvez des entreprises de plomberie, d'électricité et de construction partout au Québec dans un répertoire plus clair.",
      body: "Quebec Trades élargit le répertoire initial de Montréal en une expérience bilingue plus vaste avec des filtres de recherche, des pages de profil et une navigation par emplacement pour les propriétaires, gestionnaires immobiliers et équipes de projet.",
      primary: "Parcourir les entreprises",
      secondary: "Ouvrir le repérage géographique",
      stats: {
        businesses: "entreprises",
        regions: "régions",
        languages: "langues",
      },
    },
    filters: {
      title: "Rechercher dans le répertoire",
      body: "Utilisez les filtres combinés de recherche, de lieu et de service pour cibler rapidement le répertoire québécois complet.",
      search: "Rechercher par entreprise ou mot-clé",
      service: "Filtrer par service",
      location: "Trouver par ville ou secteur",
      region: "Région",
      city: "Ville",
      allRegions: "Toutes les régions",
      allCities: "Toutes les villes",
      allCategories: "Tous les métiers",
      results: "entreprises correspondantes",
      clear: "Effacer les filtres",
      categories: {
        all: "Tous les métiers",
        plumbing: "Plomberie",
        electrical: "Électricité",
        construction: "Construction",
      },
    },
    finder: {
      label: "Repérage géographique",
      title: "Voyez où Quebec Trades est présent.",
      body: "La carte regroupe les entreprises du répertoire par ville afin que les visiteurs puissent commencer par un lieu, puis approfondir les entreprises correspondant à leurs besoins de métier et de service.",
      quickCities: "Accès rapide par ville",
      byCity: "entreprises dans cette ville",
    },
    cards: {
      openProfile: "Voir le profil",
      openWebsite: "Visiter le site",
      phone: "Téléphone",
      hours: "Heures",
      city: "Ville",
    },
    request: {
      title: "Votre entreprise doit être ajoutée?",
      body: "Les entreprises de métiers du Québec peuvent soumettre une demande d'ajout par le formulaire public. Les demandes sont envoyées à la file de révision de Quebec Trades et à l'adresse de contact ci-dessous.",
      cta: "Ouvrir le formulaire d'ajout",
      emailLabel: "Courriel de contact",
    },
    footer: {
      note: "Quebec Trades est une expérience de répertoire bilingue avec liens publics et profils d'entreprises pour la découverte partout au Québec.",
    },
  },
} as const;

const categoryIcons = {
  all: MapPinned,
  plumbing: Wrench,
  electrical: Zap,
  construction: Building2,
} as const;

export default function Home() {
  const [language, setLanguage] = useState<Language>("en");
  const [category, setCategory] = useState<Category>("all");
  const [search, setSearch] = useState("");
  const [service, setService] = useState("");
  const [location, setLocation] = useState("");
  const [region, setRegion] = useState("all");
  const [city, setCity] = useState("all");

  const t = copy[language];

  const filteredBusinesses = useMemo(
    () =>
      filterBusinesses(directoryBusinesses, {
        search,
        category,
        region,
        city,
        service,
        location,
      }),
    [category, city, location, region, search, service],
  );

  const cityCounts = useMemo(
    () => countBusinessesByCity(filteredBusinesses.length > 0 ? filteredBusinesses : directoryBusinesses),
    [filteredBusinesses],
  );

  const featuredCities = Object.entries(cityCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  return (
    <div className="min-h-screen bg-[#f3efe6] text-[#112331]">
      <header className="sticky top-0 z-50 border-b border-[#112331]/10 bg-[#f3efe6]/90 backdrop-blur-xl">
        <div className="container flex items-center justify-between gap-4 py-4">
          <Link href="/" className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center border border-[#112331]/20 bg-[#112331] text-[#f3efe6]">
              <MapPinned className="h-5 w-5" />
            </span>
            <span>
              <span style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="block text-3xl uppercase leading-none">
                {t.brand}
              </span>
              <span className="text-xs uppercase tracking-[0.22em] text-[#112331]/60">
                English / Français
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-5 text-sm text-[#112331]/70 lg:flex">
            <a href="#directory" className="hover:text-[#112331]">{t.nav.directory}</a>
            <a href="#finder" className="hover:text-[#112331]">{t.nav.finder}</a>
            <Link href="/for-contractors" className="hover:text-[#112331]">{t.nav.contractors}</Link>
            <Link href="/request-listing" className="hover:text-[#112331]">{t.nav.request}</Link>
          </nav>

          <div className="flex items-center gap-2 border border-[#112331]/15 bg-white/80 p-1">
            <button
              type="button"
              onClick={() => setLanguage("en")}
              className={`px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] ${language === "en" ? "bg-[#112331] text-[#f3efe6]" : "text-[#112331]/65"}`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage("fr")}
              className={`px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] ${language === "fr" ? "bg-[#112331] text-[#f3efe6]" : "text-[#112331]/65"}`}
            >
              FR
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden border-b border-[#112331]/10">
          <div className="absolute inset-y-0 right-0 hidden w-[55%] lg:block">
            <img src={images.hero} alt="Quebec Trades hero" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-l from-[#112331]/10 via-transparent to-[#f3efe6]" />
          </div>

          <div className="container relative grid gap-8 py-14 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,0.7fr)] lg:items-end lg:py-24">
            <div className="space-y-8">
              <div className="space-y-5 border-l-4 border-[#d84f2b] pl-5">
                <div className="inline-flex items-center gap-2 border border-[#112331]/15 bg-white/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#112331]/72">
                  <Languages className="h-4 w-4 text-[#d84f2b]" />
                  {t.hero.eyebrow}
                </div>
                <h1 style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="max-w-4xl text-5xl uppercase leading-[0.92] sm:text-6xl lg:text-7xl">
                  {t.hero.title}
                </h1>
                <p className="max-w-2xl text-lg leading-8 text-[#112331]/72">{t.hero.body}</p>
              </div>

              <div className="flex flex-wrap gap-4">
                <Button asChild className="h-12 rounded-none bg-[#112331] px-6 text-sm uppercase tracking-[0.18em] text-[#f3efe6] hover:bg-[#183546]">
                  <a href="#directory">{t.hero.primary}</a>
                </Button>
                <Button asChild variant="outline" className="h-12 rounded-none border-[#112331]/20 bg-white/70 px-6 text-sm uppercase tracking-[0.18em] text-[#112331] hover:bg-white">
                  <a href="#finder">{t.hero.secondary}</a>
                </Button>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { value: directoryBusinesses.length, label: t.hero.stats.businesses },
                  { value: directoryRegions.length, label: t.hero.stats.regions },
                  { value: 2, label: t.hero.stats.languages },
                ].map((stat) => (
                  <div key={stat.label} className="border border-[#112331]/12 bg-white/78 p-5 shadow-[0_20px_60px_-35px_rgba(17,35,49,0.45)]">
                    <div style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="text-4xl leading-none">
                      {stat.value}
                    </div>
                    <div className="mt-2 text-sm text-[#112331]/65">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-4 lg:pl-10">
              <div className="border border-[#112331]/12 bg-[#112331] p-6 text-[#f3efe6] shadow-[0_28px_80px_-50px_rgba(17,35,49,0.95)]">
                <div className="mb-3 text-xs uppercase tracking-[0.22em] text-[#f3efe6]/56">Quebec-wide</div>
                <p className="text-base leading-7 text-[#f3efe6]/80">
                  {language === "en"
                    ? "The directory now covers Montreal, the West Island, Quebec City, Laval, Longueuil, Gatineau, Sherbrooke, and Trois-Rivières."
                    : "Le répertoire couvre maintenant Montréal, l'Ouest-de-l'Île, Québec, Laval, Longueuil, Gatineau, Sherbrooke et Trois-Rivières."}
                </p>
              </div>
              <div className="overflow-hidden border border-[#112331]/12 bg-white/80">
                <img src={images.neighbourhoods} alt="Quebec Trades coverage" className="h-52 w-full object-cover" />
              </div>
            </div>
          </div>
        </section>

        <section id="directory" className="border-b border-[#112331]/10 bg-white/60 py-16">
          <div className="container space-y-8">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-end">
              <div className="space-y-3">
                <div className="text-xs font-semibold uppercase tracking-[0.24em] text-[#d84f2b]">{t.filters.title}</div>
                <h2 style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="text-4xl uppercase leading-[0.95] sm:text-5xl">
                  {t.brand}
                </h2>
              </div>
              <p className="max-w-2xl text-base leading-7 text-[#112331]/70">{t.filters.body}</p>
            </div>

            <div className="grid gap-4 rounded-[28px] border border-[#112331]/10 bg-[#112331] p-6 text-[#f3efe6] lg:grid-cols-5">
              <label className="grid gap-2 lg:col-span-2">
                <span className="text-xs uppercase tracking-[0.2em] text-[#f3efe6]/60">{t.filters.search}</span>
                <div className="flex items-center gap-3 border border-white/10 bg-white/8 px-4 py-3">
                  <Search className="h-4 w-4 text-[#d84f2b]" />
                  <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t.filters.search} className="w-full bg-transparent text-sm outline-none placeholder:text-[#f3efe6]/40" />
                </div>
              </label>
              <label className="grid gap-2">
                <span className="text-xs uppercase tracking-[0.2em] text-[#f3efe6]/60">{t.filters.service}</span>
                <input value={service} onChange={(event) => setService(event.target.value)} placeholder={t.filters.service} className="border border-white/10 bg-white/8 px-4 py-3 text-sm outline-none placeholder:text-[#f3efe6]/40" />
              </label>
              <label className="grid gap-2">
                <span className="text-xs uppercase tracking-[0.2em] text-[#f3efe6]/60">{t.filters.location}</span>
                <input value={location} onChange={(event) => setLocation(event.target.value)} placeholder={t.filters.location} className="border border-white/10 bg-white/8 px-4 py-3 text-sm outline-none placeholder:text-[#f3efe6]/40" />
              </label>
              <div className="grid gap-2">
                <span className="text-xs uppercase tracking-[0.2em] text-[#f3efe6]/60">{t.filters.results}</span>
                <div className="flex items-center justify-between border border-white/10 bg-white/8 px-4 py-3">
                  <span style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="text-3xl leading-none">{filteredBusinesses.length}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setCategory("all");
                      setSearch("");
                      setService("");
                      setLocation("");
                      setRegion("all");
                      setCity("all");
                    }}
                    className="text-xs uppercase tracking-[0.2em] text-[#f3efe6]/72"
                  >
                    {t.filters.clear}
                  </button>
                </div>
              </div>

              <label className="grid gap-2">
                <span className="text-xs uppercase tracking-[0.2em] text-[#f3efe6]/60">{t.filters.region}</span>
                <select value={region} onChange={(event) => setRegion(event.target.value)} className="border border-white/10 bg-white/8 px-4 py-3 text-sm outline-none">
                  <option value="all">{t.filters.allRegions}</option>
                  {directoryRegions.map((option) => (
                    <option key={option} value={option} className="text-[#112331]">
                      {option}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-2">
                <span className="text-xs uppercase tracking-[0.2em] text-[#f3efe6]/60">{t.filters.city}</span>
                <select value={city} onChange={(event) => setCity(event.target.value)} className="border border-white/10 bg-white/8 px-4 py-3 text-sm outline-none">
                  <option value="all">{t.filters.allCities}</option>
                  {directoryCities.map((option) => (
                    <option key={option} value={option} className="text-[#112331]">
                      {option}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="flex flex-wrap gap-3">
              {(["all", "plumbing", "electrical", "construction"] as Category[]).map((option) => {
                const Icon = categoryIcons[option];
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setCategory(option)}
                    className={`inline-flex items-center gap-2 px-4 py-3 text-sm uppercase tracking-[0.18em] ${category === option ? "bg-[#112331] text-[#f3efe6]" : "border border-[#112331]/12 bg-white text-[#112331]"}`}
                  >
                    <Icon className="h-4 w-4" />
                    {t.filters.categories[option]}
                  </button>
                );
              })}
            </div>

            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {filteredBusinesses.map((business) => (
                <article key={business.slug} className="overflow-hidden border border-[#112331]/10 bg-white shadow-[0_24px_60px_-48px_rgba(17,35,49,0.7)]">
                  <div className="relative h-52 overflow-hidden">
                    <img src={business.image} alt={business.name} className="h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#112331] via-transparent to-transparent" />
                    <div className="absolute left-4 top-4 bg-[#f3efe6] px-3 py-2 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#112331]">
                      {t.filters.categories[business.category]}
                    </div>
                  </div>
                  <div className="space-y-4 p-6">
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#112331]/48">
                        <MapPinned className="h-4 w-4 text-[#d84f2b]" />
                        {business.coverage[language]}
                      </div>
                      <h3 style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="text-3xl uppercase leading-none">
                        {business.name}
                      </h3>
                      <p className="text-sm leading-7 text-[#112331]/72">{business.description[language]}</p>
                    </div>

                    <div className="grid gap-2 border-y border-[#112331]/8 py-4 text-sm text-[#112331]/70">
                      <div><span className="font-semibold text-[#112331]">{t.cards.city}:</span> {business.city}</div>
                      <div><span className="font-semibold text-[#112331]">{t.cards.phone}:</span> {business.phone}</div>
                      <div><span className="font-semibold text-[#112331]">{t.cards.hours}:</span> {business.hours[language]}</div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {business.services[language].map((serviceItem) => (
                        <span key={serviceItem} className="border border-[#112331]/10 bg-[#f3efe6] px-3 py-2 text-xs uppercase tracking-[0.16em] text-[#112331]/70">
                          {serviceItem}
                        </span>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-3 pt-2">
                      <Button asChild className="h-11 rounded-none bg-[#112331] px-5 text-xs uppercase tracking-[0.18em] text-[#f3efe6] hover:bg-[#183546]">
                        <Link href={`/business/${business.slug}`}>{t.cards.openProfile}</Link>
                      </Button>
                      <Button asChild variant="outline" className="h-11 rounded-none border-[#112331]/18 bg-transparent px-5 text-xs uppercase tracking-[0.18em] text-[#112331] hover:bg-[#112331] hover:text-[#f3efe6]">
                        <a href={business.website} target="_blank" rel="noreferrer">
                          {t.cards.openWebsite}
                          <ArrowUpRight className="ml-2 h-4 w-4" />
                        </a>
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="finder" className="border-b border-[#112331]/10 bg-[#112331] py-16 text-[#f3efe6]">
          <div className="container space-y-8">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-end">
              <div className="space-y-4">
                <div className="text-xs font-semibold uppercase tracking-[0.24em] text-[#d84f2b]">{t.finder.label}</div>
                <h2 style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="text-4xl uppercase leading-[0.95] sm:text-5xl">
                  {t.finder.title}
                </h2>
              </div>
              <p className="max-w-2xl text-base leading-7 text-[#f3efe6]/72">{t.finder.body}</p>
            </div>

            <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
              <QuebecTradesMap businesses={filteredBusinesses} focusLocation={location} language={language} />
              <div className="space-y-4 rounded-[28px] border border-white/10 bg-white/5 p-6">
                <div className="text-xs uppercase tracking-[0.22em] text-[#f3efe6]/56">{t.finder.quickCities}</div>
                <div className="flex flex-wrap gap-3">
                  {featuredCities.map(([cityName, count]) => (
                    <button
                      key={cityName}
                      type="button"
                      onClick={() => {
                        setCity(cityName);
                        setLocation(cityName);
                      }}
                      className="border border-white/12 px-4 py-3 text-left text-sm uppercase tracking-[0.16em] text-[#f3efe6]/82 transition hover:bg-white/10"
                    >
                      <div className="font-semibold text-[#f3efe6]">{cityName}</div>
                      <div className="mt-1 text-[0.7rem] text-[#f3efe6]/55">
                        {count} {t.finder.byCity}
                      </div>
                    </button>
                  ))}
                </div>
                <div className="border-t border-white/10 pt-4 text-sm leading-7 text-[#f3efe6]/72">
                  {language === "en"
                    ? "Tip: combine a city, trade category, and service term such as ‘emergency’, ‘renovation’, or ‘commercial’ to narrow the results quickly."
                    : "Conseil : combinez une ville, une catégorie de métier et un terme de service comme « urgence », « rénovation » ou « commercial » pour cibler rapidement les résultats."}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-[#e8e0d1] py-16">
          <div className="container grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
            <div className="space-y-4">
              <h2 style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="text-4xl uppercase leading-[0.95] text-[#112331] sm:text-5xl">
                {t.request.title}
              </h2>
              <p className="max-w-3xl text-base leading-7 text-[#112331]/72">{t.request.body}</p>
              <p className="text-sm text-[#112331]/78">
                <span className="font-semibold text-[#112331]">{t.request.emailLabel}:</span> quebectrades@gmail.com
              </p>
            </div>
            <Button asChild className="h-12 rounded-none bg-[#112331] px-6 text-sm uppercase tracking-[0.18em] text-[#f3efe6] hover:bg-[#183546]">
              <Link href="/request-listing">
                {t.request.cta}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#112331]/10 bg-[#112331] py-8 text-[#f3efe6]">
        <div className="container flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="text-3xl uppercase">{t.brand}</div>
            <p className="max-w-2xl text-sm leading-7 text-[#f3efe6]/72">{t.footer.note}</p>
          </div>
          <div className="text-sm text-[#f3efe6]/70">quebectrades@gmail.com</div>
        </div>
      </footer>
    </div>
  );
}
