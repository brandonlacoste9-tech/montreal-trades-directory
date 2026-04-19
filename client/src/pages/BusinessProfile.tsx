import { useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, ArrowUpRight, Languages, MapPinned, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getBusinessBySlug, type Language } from "@/data/quebecTrades";

type BusinessProfileProps = {
  params: {
    slug: string;
  };
};

const copy = {
  en: {
    back: "Back to directory",
    website: "Visit website",
    city: "City",
    region: "Region",
    coverage: "Coverage",
    phone: "Phone",
    hours: "Hours",
    services: "Service focus",
    request: "Request a listing update",
    notFound: "This company profile could not be found in Quebec Trades.",
  },
  fr: {
    back: "Retour au répertoire",
    website: "Visiter le site",
    city: "Ville",
    region: "Région",
    coverage: "Couverture",
    phone: "Téléphone",
    hours: "Heures",
    services: "Spécialités",
    request: "Demander une mise à jour",
    notFound: "Ce profil d'entreprise est introuvable dans Quebec Trades.",
  },
} as const;

export default function BusinessProfile({ params }: BusinessProfileProps) {
  const [language, setLanguage] = useState<Language>("en");
  const business = getBusinessBySlug(params.slug);
  const t = copy[language];

  if (!business) {
    return (
      <div className="min-h-screen bg-[#f3efe6] px-6 py-20 text-[#112331]">
        <div className="container space-y-6">
          <Link href="/" className="inline-flex items-center gap-2 text-sm uppercase tracking-[0.18em] text-[#112331]/70">
            <ArrowLeft className="h-4 w-4" />
            {t.back}
          </Link>
          <p>{t.notFound}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f3efe6] text-[#112331]">
      <div className="container py-8 sm:py-12">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#112331]/10 pb-6">
          <Link href="/" className="inline-flex items-center gap-2 text-sm uppercase tracking-[0.18em] text-[#112331]/70">
            <ArrowLeft className="h-4 w-4" />
            {t.back}
          </Link>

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

        <div className="grid gap-10 py-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-start">
          <div className="space-y-8">
            <div className="overflow-hidden border border-[#112331]/12 bg-white shadow-[0_24px_60px_-48px_rgba(17,35,49,0.7)]">
              <img src={business.image} alt={business.name} className="h-[360px] w-full object-cover" />
            </div>

            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 border border-[#112331]/10 bg-white px-4 py-2 text-xs uppercase tracking-[0.18em] text-[#112331]/60">
                <Languages className="h-4 w-4 text-[#d84f2b]" />
                Quebec Trades
              </div>
              <h1 style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="text-5xl uppercase leading-[0.92] sm:text-6xl">
                {business.name}
              </h1>
              <p className="max-w-3xl text-lg leading-8 text-[#112331]/72">{business.description[language]}</p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button asChild className="h-12 rounded-none bg-[#112331] px-6 text-sm uppercase tracking-[0.18em] text-[#f3efe6] hover:bg-[#183546]">
                <a href={business.website} target="_blank" rel="noreferrer">
                  {t.website}
                  <ArrowUpRight className="ml-2 h-4 w-4" />
                </a>
              </Button>
              <Button asChild variant="outline" className="h-12 rounded-none border-[#112331]/18 bg-transparent px-6 text-sm uppercase tracking-[0.18em] text-[#112331] hover:bg-[#112331] hover:text-[#f3efe6]">
                <Link href="/request-listing">{t.request}</Link>
              </Button>
            </div>
          </div>

          <aside className="space-y-6 rounded-[28px] border border-[#112331]/10 bg-white p-7 shadow-[0_20px_60px_-45px_rgba(17,35,49,0.55)]">
            <div className="space-y-4 border-b border-[#112331]/10 pb-5">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#112331]/48">
                <MapPinned className="h-4 w-4 text-[#d84f2b]" />
                {t.coverage}
              </div>
              <div className="text-base leading-7 text-[#112331]/78">{business.coverage[language]}</div>
            </div>

            <div className="grid gap-4 text-sm text-[#112331]/75">
              <div>
                <div className="text-xs uppercase tracking-[0.2em] text-[#112331]/48">{t.city}</div>
                <div className="mt-1 text-base text-[#112331]">{business.city}</div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-[0.2em] text-[#112331]/48">{t.region}</div>
                <div className="mt-1 text-base text-[#112331]">{business.region}</div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-[0.2em] text-[#112331]/48">{t.phone}</div>
                <div className="mt-1 flex items-center gap-2 text-base text-[#112331]">
                  <Phone className="h-4 w-4 text-[#d84f2b]" />
                  {business.phone}
                </div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-[0.2em] text-[#112331]/48">{t.hours}</div>
                <div className="mt-1 text-base text-[#112331]">{business.hours[language]}</div>
              </div>
            </div>

            <div className="space-y-3 border-t border-[#112331]/10 pt-5">
              <div className="text-xs uppercase tracking-[0.2em] text-[#112331]/48">{t.services}</div>
              <div className="flex flex-wrap gap-2">
                {business.services[language].map((serviceItem) => (
                  <span key={serviceItem} className="border border-[#112331]/10 bg-[#f3efe6] px-3 py-2 text-xs uppercase tracking-[0.16em] text-[#112331]/72">
                    {serviceItem}
                  </span>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
