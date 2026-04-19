import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, BadgeCheck, BriefcaseBusiness, CheckCircle2, CircleAlert, ExternalLink } from "lucide-react";
import { useForm } from "react-hook-form";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { trpc } from "@/lib/trpc";
import {
  contractorCheckoutInputSchema,
  contractorPlans,
  formatPlanPrice,
  type ContractorCheckoutInput,
  type ContractorPlanId,
} from "@shared/contractorPlans";
import { toast } from "sonner";

const languageCopy = {
  en: {
    back: "Back to directory",
    badge: "Contractor growth plans",
    title: "Choose a Quebec Trades package that helps serious contractors win better local visibility.",
    body:
      "These bilingual upgrade packages are designed for Quebec trades businesses that want stronger placement, clearer trust signals, and a more polished profile presence across the directory.",
    plansTitle: "Packages",
    formTitle: "Start your contractor checkout",
    formBody:
      "Tell us who you are and select a package. Checkout opens in a new tab so you can complete payment without losing your place on the site.",
    contactNote: "Questions before you buy? Email quebectrades@gmail.com.",
    submit: "Open secure checkout",
    processing: "Preparing checkout...",
    checkoutToast: "Opening Stripe checkout in a new tab.",
    successToast: "Your payment was completed. Quebec Trades will review your package details shortly.",
    cancelToast: "Checkout was cancelled. You can update your information and try again when ready.",
    successBannerTitle: "Payment received",
    successBannerBody: "Thank you. Your contractor package was paid successfully, and the Quebec Trades team can now review your submitted details.",
    cancelBannerTitle: "Checkout cancelled",
    cancelBannerBody: "No charge was completed. You can adjust your selections below and restart checkout whenever you are ready.",
    fields: {
      companyName: "Company name",
      contactName: "Contact name",
      email: "Email",
      phone: "Phone",
      city: "City",
      website: "Website",
      notes: "Notes",
    },
    placeholders: {
      website: "https://example.com",
      notes: "Tell us about your trade category, service area, or preferred launch timing.",
    },
    selectedPlan: "Selected package",
    planPriceSuffixMonthly: "/month",
    planPriceSuffixOneTime: "one-time",
    openExternal: "Secure payment",
  },
  fr: {
    back: "Retour au répertoire",
    badge: "Forfaits de croissance pour entrepreneurs",
    title: "Choisissez une offre Quebec Trades qui aide les entrepreneurs sérieux à gagner une meilleure visibilité locale.",
    body:
      "Ces forfaits bilingues sont conçus pour les entreprises de métiers du Québec qui veulent un meilleur placement, davantage de signaux de confiance et une présence de profil plus soignée dans le répertoire.",
    plansTitle: "Forfaits",
    formTitle: "Commencer votre paiement entrepreneur",
    formBody:
      "Présentez votre entreprise et choisissez un forfait. Le paiement s'ouvre dans un nouvel onglet afin que vous puissiez terminer l'achat sans perdre votre place sur le site.",
    contactNote: "Des questions avant l'achat? Écrivez à quebectrades@gmail.com.",
    submit: "Ouvrir le paiement sécurisé",
    processing: "Préparation du paiement...",
    checkoutToast: "Le paiement Stripe s'ouvre dans un nouvel onglet.",
    successToast: "Votre paiement a été reçu. Quebec Trades examinera bientôt les détails de votre forfait.",
    cancelToast: "Le paiement a été annulé. Vous pouvez ajuster vos renseignements et réessayer quand vous le souhaitez.",
    successBannerTitle: "Paiement reçu",
    successBannerBody: "Merci. Votre forfait entrepreneur a été payé avec succès, et l'équipe Quebec Trades peut maintenant examiner les détails transmis.",
    cancelBannerTitle: "Paiement annulé",
    cancelBannerBody: "Aucun paiement n'a été finalisé. Vous pouvez ajuster vos choix ci-dessous et relancer le paiement lorsque vous serez prêt.",
    fields: {
      companyName: "Nom de l'entreprise",
      contactName: "Nom du contact",
      email: "Courriel",
      phone: "Téléphone",
      city: "Ville",
      website: "Site web",
      notes: "Notes",
    },
    placeholders: {
      website: "https://exemple.com",
      notes: "Indiquez votre catégorie de métier, votre zone de service ou le moment souhaité pour le lancement.",
    },
    selectedPlan: "Forfait sélectionné",
    planPriceSuffixMonthly: "/mois",
    planPriceSuffixOneTime: "ponctuel",
    openExternal: "Paiement sécurisé",
  },
} as const;

export default function ForContractors() {
  const [language, setLanguage] = useState<"en" | "fr">("en");
  const [bannerState, setBannerState] = useState<"success" | "cancelled" | null>(null);
  const t = languageCopy[language];

  const defaultValues = useMemo<ContractorCheckoutInput>(
    () => ({
      planId: "featured-monthly",
      companyName: "",
      contactName: "",
      email: "",
      phone: "",
      city: "",
      website: "",
      notes: "",
    }),
    [],
  );

  const form = useForm<ContractorCheckoutInput>({
    resolver: zodResolver(contractorCheckoutInputSchema),
    defaultValues,
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const checkoutState = params.get("checkout");

    if (checkoutState === "success") {
      setBannerState("success");
      toast.success(languageCopy[language].successToast);
    } else if (checkoutState === "cancelled") {
      setBannerState("cancelled");
      toast.error(languageCopy[language].cancelToast);
    } else {
      setBannerState(null);
    }
  }, [language]);

  const selectedPlanId = form.watch("planId");
  const selectedPlan = contractorPlans.find(plan => plan.id === selectedPlanId) ?? contractorPlans[0];

  const checkoutMutation = trpc.contractorSales.createCheckoutSession.useMutation({
    onSuccess: ({ checkoutUrl }) => {
      if (!checkoutUrl) {
        toast.error("Checkout could not be started.");
        return;
      }

      toast.success(t.checkoutToast);
      const popup = window.open(checkoutUrl, "_blank", "noopener,noreferrer");

      if (!popup) {
        window.location.href = checkoutUrl;
      }
    },
    onError: (error) => {
      toast.error(error.message || "Checkout could not be started.");
    },
  });

  const renderPrice = (planId: ContractorPlanId, amountCents: number, billingMode: "subscription" | "one_time") => {
    const price = formatPlanPrice(amountCents, language === "en" ? "en-CA" : "fr-CA");

    if (billingMode === "subscription") {
      return `${price}${t.planPriceSuffixMonthly}`;
    }

    return `${price} ${t.planPriceSuffixOneTime}`;
  };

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

        <div className="grid gap-10 py-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 border border-[#112331]/10 bg-white px-4 py-2 text-xs uppercase tracking-[0.18em] text-[#112331]/60">
              <BriefcaseBusiness className="h-4 w-4 text-[#d84f2b]" />
              {t.badge}
            </div>

            <div className="space-y-5">
              <h1 style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="text-5xl uppercase leading-[0.92] sm:text-6xl">
                {t.title}
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-[#112331]/72">{t.body}</p>
            </div>

            {bannerState ? (
              <div
                className={`rounded-[28px] border p-6 shadow-[0_20px_60px_-45px_rgba(17,35,49,0.55)] ${
                  bannerState === "success"
                    ? "border-[#112331]/10 bg-white"
                    : "border-[#d84f2b]/20 bg-[#fff7f3]"
                }`}
              >
                <div className="flex items-start gap-3">
                  {bannerState === "success" ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 text-[#d84f2b]" />
                  ) : (
                    <CircleAlert className="mt-0.5 h-5 w-5 text-[#d84f2b]" />
                  )}
                  <div className="space-y-2">
                    <h2 className="text-base font-semibold uppercase tracking-[0.16em]">
                      {bannerState === "success" ? t.successBannerTitle : t.cancelBannerTitle}
                    </h2>
                    <p className="text-sm leading-7 text-[#112331]/72">
                      {bannerState === "success" ? t.successBannerBody : t.cancelBannerBody}
                    </p>
                  </div>
                </div>
              </div>
            ) : null}

            <div className="space-y-4">
              <div className="text-xs uppercase tracking-[0.22em] text-[#112331]/48">{t.plansTitle}</div>
              <div className="grid gap-5">
                {contractorPlans.map(plan => {
                  const isSelected = selectedPlanId === plan.id;
                  const accentClasses = isSelected
                    ? "border-[#d84f2b] bg-white shadow-[0_20px_60px_-45px_rgba(216,79,43,0.6)]"
                    : "border-[#112331]/10 bg-white/70";

                  return (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => form.setValue("planId", plan.id, { shouldDirty: true, shouldTouch: true, shouldValidate: true })}
                      className={`w-full rounded-[28px] border p-6 text-left transition ${accentClasses}`}
                    >
                      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                        <div className="space-y-3">
                          <div className="inline-flex items-center gap-2 border border-[#112331]/10 px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-[#112331]/60">
                            <BadgeCheck className="h-3.5 w-3.5 text-[#d84f2b]" />
                            {plan.badge[language]}
                          </div>
                          <div>
                            <h2 style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="text-3xl uppercase leading-none">
                              {plan.name[language]}
                            </h2>
                            <p className="mt-2 max-w-2xl text-sm leading-7 text-[#112331]/72">{plan.summary[language]}</p>
                          </div>
                        </div>

                        <div className="text-left md:text-right">
                          <div className="text-xs uppercase tracking-[0.18em] text-[#112331]/45">{t.selectedPlan}</div>
                          <div style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="mt-1 text-4xl uppercase leading-none text-[#d84f2b]">
                            {renderPrice(plan.id, plan.amountCents, plan.billingMode)}
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 grid gap-3 sm:grid-cols-2">
                        {plan.features[language].map(feature => (
                          <div key={feature} className="flex items-start gap-2 text-sm leading-6 text-[#112331]/72">
                            <CheckCircle2 className="mt-1 h-4 w-4 flex-none text-[#d84f2b]" />
                            <span>{feature}</span>
                          </div>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="rounded-[28px] border border-[#112331]/10 bg-white p-7 shadow-[0_20px_60px_-45px_rgba(17,35,49,0.55)]">
            <div className="mb-6 space-y-3">
              <div className="inline-flex items-center gap-2 border border-[#112331]/10 bg-[#f3efe6] px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-[#112331]/60">
                <ExternalLink className="h-3.5 w-3.5 text-[#d84f2b]" />
                {t.openExternal}
              </div>
              <h2 style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="text-4xl uppercase leading-none">
                {t.formTitle}
              </h2>
              <p className="text-sm leading-7 text-[#112331]/72">{t.formBody}</p>
              <p className="text-sm leading-7 text-[#112331]/62">{t.contactNote}</p>
            </div>

            <div className="mb-6 rounded-[22px] border border-[#112331]/10 bg-[#f3efe6] p-5">
              <div className="text-xs uppercase tracking-[0.2em] text-[#112331]/48">{t.selectedPlan}</div>
              <div style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="mt-2 text-3xl uppercase leading-none text-[#112331]">
                {selectedPlan.name[language]}
              </div>
              <div className="mt-2 text-base text-[#d84f2b]">{renderPrice(selectedPlan.id, selectedPlan.amountCents, selectedPlan.billingMode)}</div>
            </div>

            <Form {...form}>
              <form
                className="grid gap-5"
                onSubmit={form.handleSubmit(async values => {
                  await checkoutMutation.mutateAsync(values);
                })}
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="companyName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t.fields.companyName}</FormLabel>
                        <FormControl>
                          <input {...field} className="border border-[#112331]/12 bg-[#f3efe6] px-4 py-3 text-sm outline-none" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="contactName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t.fields.contactName}</FormLabel>
                        <FormControl>
                          <input {...field} className="border border-[#112331]/12 bg-[#f3efe6] px-4 py-3 text-sm outline-none" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t.fields.email}</FormLabel>
                        <FormControl>
                          <input type="email" {...field} className="border border-[#112331]/12 bg-[#f3efe6] px-4 py-3 text-sm outline-none" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t.fields.phone}</FormLabel>
                        <FormControl>
                          <input {...field} className="border border-[#112331]/12 bg-[#f3efe6] px-4 py-3 text-sm outline-none" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t.fields.city}</FormLabel>
                        <FormControl>
                          <input {...field} className="border border-[#112331]/12 bg-[#f3efe6] px-4 py-3 text-sm outline-none" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="website"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t.fields.website}</FormLabel>
                        <FormControl>
                          <input {...field} placeholder={t.placeholders.website} className="border border-[#112331]/12 bg-[#f3efe6] px-4 py-3 text-sm outline-none" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t.fields.notes}</FormLabel>
                      <FormControl>
                        <textarea
                          {...field}
                          rows={5}
                          placeholder={t.placeholders.notes}
                          className="border border-[#112331]/12 bg-[#f3efe6] px-4 py-3 text-sm outline-none"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  disabled={checkoutMutation.isPending}
                  className="h-12 rounded-none bg-[#112331] px-6 text-sm uppercase tracking-[0.18em] text-[#f3efe6] hover:bg-[#183546]"
                >
                  {checkoutMutation.isPending ? t.processing : t.submit}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </form>
            </Form>
          </div>
        </div>
      </div>
    </div>
  );
}
