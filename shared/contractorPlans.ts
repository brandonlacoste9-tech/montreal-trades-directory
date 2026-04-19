import { z } from "zod";

export type BilingualText = {
  en: string;
  fr: string;
};

export const contractorPlans = [
  {
    id: "featured-monthly",
    billingMode: "subscription",
    interval: "month",
    amountCents: 7900,
    badge: {
      en: "Most visible",
      fr: "Plus visible",
    },
    name: {
      en: "Featured Listing",
      fr: "Annonce en vedette",
    },
    summary: {
      en: "Priority placement in city, category, and homepage promotion zones.",
      fr: "Placement prioritaire dans les zones de ville, de catégorie et de promotion de la page d'accueil.",
    },
    cta: {
      en: "Get featured",
      fr: "Devenir en vedette",
    },
    features: {
      en: [
        "Priority placement in selected service sections",
        "Homepage spotlight rotation",
        "Prominent call-to-action buttons",
        "Monthly visibility package for lead generation",
      ],
      fr: [
        "Placement prioritaire dans les sections de services sélectionnées",
        "Rotation dans la zone vedette de la page d'accueil",
        "Boutons d'appel à l'action plus visibles",
        "Forfait mensuel de visibilité pour générer des prospects",
      ],
    },
  },
  {
    id: "verified-monthly",
    billingMode: "subscription",
    interval: "month",
    amountCents: 4900,
    badge: {
      en: "Trust builder",
      fr: "Confiance accrue",
    },
    name: {
      en: "Verified Contractor",
      fr: "Entrepreneur vérifié",
    },
    summary: {
      en: "Adds trust signals, verification messaging, and a stronger business profile presentation.",
      fr: "Ajoute des signaux de confiance, un message de vérification et une présentation de profil plus forte.",
    },
    cta: {
      en: "Become verified",
      fr: "Devenir vérifié",
    },
    features: {
      en: [
        "Verified badge on your profile",
        "Trust-focused profile styling",
        "Manual review of business details before publishing badge",
        "Priority contact card on profile pages",
      ],
      fr: [
        "Badge vérifié sur votre profil",
        "Présentation de profil axée sur la confiance",
        "Révision manuelle des détails de l'entreprise avant publication du badge",
        "Carte de contact prioritaire sur les pages de profil",
      ],
    },
  },
  {
    id: "premium-profile",
    billingMode: "one_time",
    interval: null,
    amountCents: 29900,
    badge: {
      en: "Done for you",
      fr: "Clé en main",
    },
    name: {
      en: "Premium Profile Setup",
      fr: "Mise en place d'un profil premium",
    },
    summary: {
      en: "A one-time profile upgrade with stronger copy, more media, and a polished contractor presentation.",
      fr: "Une amélioration ponctuelle du profil avec un meilleur texte, plus de médias et une présentation plus soignée de l'entreprise.",
    },
    cta: {
      en: "Upgrade my profile",
      fr: "Améliorer mon profil",
    },
    features: {
      en: [
        "Enhanced company description and positioning",
        "Expanded photo and service-area presentation",
        "Priority consultation and launch support",
        "One-time setup fee with no recurring charge",
      ],
      fr: [
        "Description d'entreprise améliorée et meilleur positionnement",
        "Présentation enrichie des photos et des zones desservies",
        "Consultation prioritaire et soutien au lancement",
        "Frais de mise en place uniques sans frais récurrents",
      ],
    },
  },
] as const;

export type ContractorPlan = (typeof contractorPlans)[number];
export type ContractorPlanId = ContractorPlan["id"];

export const contractorPlanIds = contractorPlans.map(plan => plan.id) as [ContractorPlanId, ...ContractorPlanId[]];

export const contractorCheckoutInputSchema = z.object({
  planId: z.enum(contractorPlanIds),
  companyName: z.string().trim().min(2, "Company name is required."),
  contactName: z.string().trim().min(2, "Contact name is required."),
  email: z.string().trim().email("Enter a valid email address."),
  phone: z.string().trim().min(7, "Phone number is required."),
  city: z.string().trim().min(2, "City is required."),
  website: z.union([z.string().trim().url("Enter a valid website URL."), z.literal("")]).optional(),
  notes: z.string().trim().max(1000, "Please keep the notes under 1000 characters.").optional(),
});

export type ContractorCheckoutInput = z.infer<typeof contractorCheckoutInputSchema>;

export function getContractorPlan(planId: ContractorPlanId) {
  return contractorPlans.find(plan => plan.id === planId);
}

export function formatPlanPrice(amountCents: number, locale: "en-CA" | "fr-CA" = "en-CA") {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "CAD",
    maximumFractionDigits: 0,
  }).format(amountCents / 100);
}
