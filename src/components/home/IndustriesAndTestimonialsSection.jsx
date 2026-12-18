import Link from "next/link";
import { ArrowRight, Factory, Quote, UtensilsCrossed, Wheat } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";

const INDUSTRIES = [
  {
    icon: UtensilsCrossed,
    title: "Food & Seasoning Brands",
    text: "Snack seasonings, spice blends, instant mixes, sauces, and ready-to-eat meals.",
  },
  {
    icon: Wheat,
    title: "Animal Feed & Nutrition",
    text: "High-protein DDGS ingredients for dairy, poultry, and aquaculture feed mills.",
  },
  {
    icon: Factory,
    title: "HoReCa & Importers",
    text: "Foodservice kitchens, bulk wholesalers, and international ingredient distributors.",
  },
];

const FEEDBACK_ITEMS = [
  {
    role: "Food Processing Buyer",
    quote:
      "Consistent aroma and fine mesh texture in our dehydrated onion and garlic powder shipments.",
  },
  {
    role: "Feed Formulation Partner",
    quote:
      "Responsive communication and reliable bulk DDGS coordination for our domestic mill.",
  },
  {
    role: "Retail Customer",
    quote:
      "Clean, convenient vegetable powders that save prep time without losing natural flavor.",
  },
];

export function IndustriesAndTestimonialsSection() {
  return (
    <div>
      {/* Industries Served */}
      <section className="py-16">
        <Container className="space-y-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#C6A64B]">
              Applications
            </p>
            <h2 className="mt-1 text-3xl font-bold text-[#183F20]">
              Industries Served
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {INDUSTRIES.map((ind) => {
              const Icon = ind.icon;
              return (
                <div
                  key={ind.title}
                  className="rounded-xl border border-stone-200 bg-white p-6 shadow-xs"
                >
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-[#245C28]/10 text-[#245C28]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-semibold text-[#183F20]">{ind.title}</h3>
                  <p className="mt-2 text-sm text-stone-600">{ind.text}</p>
                </div>
              );
            })}
          </div>
        </Container>
      </section>

      {/* Testimonials */}
      <section className="border-t border-stone-200 bg-[#F7F7EF] py-16">
        <Container className="space-y-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#245C28]">
              Buyer Perspectives
            </p>
            <h2 className="mt-1 text-3xl font-bold text-[#183F20]">
              Trusted Across Trade &amp; Retail
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {FEEDBACK_ITEMS.map((item) => (
              <div
                key={item.role}
                className="flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-6 shadow-xs"
              >
                <Quote className="h-6 w-6 text-[#C6A64B]" />
                <p className="my-4 text-sm leading-relaxed text-stone-700">
                  &ldquo;{item.quote}&rdquo;
                </p>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#245C28]">
                  {item.role}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Contact CTA */}
      <section className="bg-[#245C28] py-14 text-white">
        <Container className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold sm:text-3xl">
              Ready to Source from AVSHDH ORGANICS?
            </h2>
            <p className="max-w-2xl text-sm text-[#F7F7EF]/85">
              Request a bulk B2B or export quotation, or shop our retail packs online.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/wholesale#quote-form">
              <Button size="lg" variant="secondary">
                Request a Quote
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/contact">
              <Button size="lg" variant="cream">
                Contact Us
              </Button>
            </Link>
          </div>
        </Container>
      </section>
    </div>
  );
}
