import { useMemo, useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, CheckCircle2, Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { trpc } from "@/lib/trpc";

const languageCopy = {
  en: {
    back: "Back to directory",
    title: "Request to be listed on Quebec Trades",
    body: "Use this public form if your Quebec trade company would like to be reviewed for inclusion in the Quebec Trades directory.",
    submit: "Send listing request",
    success: "Your request has been submitted.",
    contact: "Review contact",
    categories: {
      plumbing: "Plumbing",
      electrical: "Electrical",
      construction: "Construction",
      other: "Other",
    },
  },
  fr: {
    back: "Retour au répertoire",
    title: "Demander un ajout à Quebec Trades",
    body: "Utilisez ce formulaire public si votre entreprise de métiers du Québec souhaite être évaluée pour une inclusion dans le répertoire Quebec Trades.",
    submit: "Envoyer la demande",
    success: "Votre demande a été envoyée.",
    contact: "Contact de révision",
    categories: {
      plumbing: "Plomberie",
      electrical: "Électricité",
      construction: "Construction",
      other: "Autre",
    },
  },
} as const;

const formSchema = z.object({
  companyName: z.string().trim().min(2, "Company name is required."),
  contactName: z.string().trim().min(2, "Contact name is required."),
  email: z.string().trim().email("Enter a valid email address."),
  phone: z.string().trim().min(7, "Phone number is required."),
  tradeCategory: z.enum(["plumbing", "electrical", "construction", "other"]),
  city: z.string().trim().min(2, "City is required."),
  serviceArea: z.string().trim().optional(),
  website: z.union([z.string().trim().url("Enter a valid website URL."), z.literal("")]),
  message: z.string().trim().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function RequestListing() {
  const [language, setLanguage] = useState<"en" | "fr">("en");
  const t = languageCopy[language];
  const submitRequest = trpc.listingRequests.submit.useMutation({
    onSuccess: () => {
      toast.success(t.success);
      form.reset();
    },
    onError: (error) => {
      toast.error(error.message || "Submission failed.");
    },
  });

  const defaultValues = useMemo<FormValues>(
    () => ({
      companyName: "",
      contactName: "",
      email: "",
      phone: "",
      tradeCategory: "plumbing",
      city: "",
      serviceArea: "",
      website: "",
      message: "",
    }),
    [],
  );

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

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

        <div className="grid gap-10 py-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,0.85fr)] lg:items-start">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 border border-[#112331]/10 bg-white px-4 py-2 text-xs uppercase tracking-[0.18em] text-[#112331]/60">
              <CheckCircle2 className="h-4 w-4 text-[#d84f2b]" />
              Quebec Trades
            </div>
            <h1 style={{ fontFamily: "'Barlow Condensed', sans-serif" }} className="text-5xl uppercase leading-[0.92] sm:text-6xl">
              {t.title}
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-[#112331]/72">{t.body}</p>

            <div className="rounded-[28px] border border-[#112331]/10 bg-white p-6 shadow-[0_20px_60px_-45px_rgba(17,35,49,0.55)]">
              <div className="mb-2 text-xs uppercase tracking-[0.22em] text-[#112331]/48">{t.contact}</div>
              <div className="flex items-center gap-3 text-base text-[#112331]">
                <Mail className="h-4 w-4 text-[#d84f2b]" />
                quebectrades@gmail.com
              </div>
            </div>
          </div>

          <div className="rounded-[28px] border border-[#112331]/10 bg-white p-7 shadow-[0_20px_60px_-45px_rgba(17,35,49,0.55)]">
            <Form {...form}>
              <form
                className="grid gap-5"
                onSubmit={form.handleSubmit(async (values) => {
                  await submitRequest.mutateAsync(values);
                })}
              >
                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="companyName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Company name</FormLabel>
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
                        <FormLabel>Contact name</FormLabel>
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
                        <FormLabel>Email</FormLabel>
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
                        <FormLabel>Phone</FormLabel>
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
                    name="tradeCategory"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Trade category</FormLabel>
                        <FormControl>
                          <select {...field} className="border border-[#112331]/12 bg-[#f3efe6] px-4 py-3 text-sm outline-none">
                            <option value="plumbing">{t.categories.plumbing}</option>
                            <option value="electrical">{t.categories.electrical}</option>
                            <option value="construction">{t.categories.construction}</option>
                            <option value="other">{t.categories.other}</option>
                          </select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>City</FormLabel>
                        <FormControl>
                          <input {...field} className="border border-[#112331]/12 bg-[#f3efe6] px-4 py-3 text-sm outline-none" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="website"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Website</FormLabel>
                      <FormControl>
                        <input {...field} placeholder="https://example.com" className="border border-[#112331]/12 bg-[#f3efe6] px-4 py-3 text-sm outline-none" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="serviceArea"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Service area</FormLabel>
                      <FormControl>
                        <input {...field} className="border border-[#112331]/12 bg-[#f3efe6] px-4 py-3 text-sm outline-none" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Message</FormLabel>
                      <FormControl>
                        <textarea {...field} rows={5} className="border border-[#112331]/12 bg-[#f3efe6] px-4 py-3 text-sm outline-none" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit" disabled={submitRequest.isPending} className="h-12 rounded-none bg-[#112331] text-sm uppercase tracking-[0.18em] text-[#f3efe6] hover:bg-[#183546]">
                  {submitRequest.isPending ? "Sending..." : t.submit}
                </Button>
              </form>
            </Form>
          </div>
        </div>
      </div>
    </div>
  );
}
