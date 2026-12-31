import {
  ArrowRight,
  Clock,
  Mail,
  MapPin,
  Phone,
  XCircle,
} from "lucide-react";
import { Container } from "@/components/ui/Container";
import { ContactForm } from "@/components/public/ContactForm";
import { siteConfig } from "@/config/site";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  return buildPageMetadata({
    path: "/contact",
    title: "Contact Us",
    description:
      "Contact AVSHDH ORGANICS for domestic Indian supply, international bulk exports, DDGS cattle feed, and dehydrated powders.",
  });
}

export default function ContactPage() {
  const waDigits = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "917359266934").replace(/\D/g, "");

  return (
    <div className="bg-white">
      {/* Top Botanical Hero with Torn-Edge Transition */}
      <section className="relative overflow-hidden bg-[#183F20] pt-28 pb-24 text-white sm:pt-36 sm:pb-32">
        <img
          src="/images/organic-grass-field.jpg"
          alt="AVSHDH Organics agricultural fields"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#112C16]/85 via-[#183F20]/75 to-[#183F20]/90"
        />

        <Container className="relative z-10 text-center">
          <span className="inline-flex items-center rounded-full border border-white/30 bg-white/10 px-5 py-1.5 text-xs font-semibold tracking-wide text-[#F7F7EF] backdrop-blur-xs">
            Direct Factory &amp; Export Support
          </span>
          <h1 className="mt-4 font-sans text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Contact Us
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#F7F7EF]/85 sm:text-base">
            Have a question about bulk orders, export shipping, or our dehydrated powders?
            Reach out to our team directly.
          </p>
        </Container>

        {/* Organic Torn-Paper Bottom Edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 left-0 overflow-hidden leading-none"
        >
          <svg
            viewBox="0 0 1440 70"
            preserveAspectRatio="none"
            className="h-10 w-full fill-white sm:h-14"
          >
            <path d="M0,45 L60,36 L120,48 L190,30 L260,44 L330,28 L410,46 L490,32 L570,50 L650,34 L730,45 L810,26 L890,46 L970,30 L1050,48 L1130,32 L1210,44 L1290,28 L1370,42 L1440,34 L1440,70 L0,70 Z" />
          </svg>
        </div>
      </section>

      {/* 3 Contact Info Cards */}
      <section className="py-12 sm:py-16">
        <Container>
          <div className="grid gap-8 md:grid-cols-3">
            {/* Card 1: Phone / WhatsApp */}
            <div className="relative rounded-2xl border border-dashed border-[#183F20]/25 bg-[#F2EDE0] px-7 pt-10 pb-7">
              <div className="absolute -top-6 left-7 flex h-12 w-12 items-center justify-center rounded-full bg-[#183F20] text-white shadow-md">
                <Phone className="h-5 w-5" />
              </div>
              <h2 className="font-sans text-lg font-bold tabular-nums text-[#183F20]">
                {siteConfig.contact.phone}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-stone-600 sm:text-sm">
                Call or message us on WhatsApp for quick product pricing and order updates.
              </p>
              <a
                href={`https://wa.me/${waDigits}`}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#183F20] hover:text-[#245C28]"
              >
                <span>Chat on WhatsApp</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>

            {/* Card 2: Featured Green Email Card */}
            <div className="relative rounded-2xl bg-[#183F20] px-7 pt-10 pb-7 text-white shadow-lg">
              <div className="absolute -top-6 left-7 flex h-12 w-12 items-center justify-center rounded-full bg-[#E2B448] text-[#183F20] shadow-md">
                <Mail className="h-5 w-5" />
              </div>
              <h2 className="font-sans text-lg font-bold break-all text-white">
                {siteConfig.contact.exportEmail}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#F7F7EF]/85 sm:text-sm">
                Email our domestic &amp; export desk for bulk rates, samples, and lab reports.
              </p>
              <a
                href={`mailto:${siteConfig.contact.exportEmail}`}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#E2B448] hover:underline"
              >
                <span>Send an Email</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>

            {/* Card 3: Location */}
            <div className="relative rounded-2xl border border-dashed border-[#183F20]/25 bg-[#F2EDE0] px-7 pt-10 pb-7">
              <div className="absolute -top-6 left-7 flex h-12 w-12 items-center justify-center rounded-full bg-[#183F20] text-white shadow-md">
                <MapPin className="h-5 w-5" />
              </div>
              <h2 className="font-sans text-lg font-bold tabular-nums text-[#183F20]">
                Gujarat, India
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-stone-600 sm:text-sm">
                Direct dispatch across India and worldwide container shipping from major ports.
              </p>
              <a
                href="#contact-map"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#183F20] hover:text-[#245C28]"
              >
                <span>View on Map</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </Container>
      </section>

      {/* Bottom 2-Column Section: Working Hours & Map | Get In Touch Form */}
      <section className="pb-20 pt-2">
        <Container>
          <div className="grid items-start gap-10 lg:grid-cols-12">
            {/* Left 5 Cols: Working Time + Map */}
            <div className="space-y-8 lg:col-span-5">
              <div>
                <h2 className="font-sans text-2xl font-bold text-[#183F20]">
                  Our Working Time
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  Our sales and export team is available during business hours to help with orders,
                  samples, and shipping updates.
                </p>

                <div className="mt-5 space-y-2.5 text-sm text-[#183F20]">
                  <p className="flex items-center gap-2.5 font-medium">
                    <Clock className="h-4 w-4 text-[#245C28]" />
                    Monday – Friday : 9:00 AM – 6:30 PM IST
                  </p>
                  <p className="flex items-center gap-2.5 font-medium">
                    <Clock className="h-4 w-4 text-[#245C28]" />
                    Saturday : 9:00 AM – 4:00 PM IST
                  </p>
                  <p className="flex items-center gap-2.5 font-medium text-stone-500">
                    <XCircle className="h-4 w-4 text-stone-400" />
                    Sunday (Closed)
                  </p>
                </div>
              </div>

              <div id="contact-map" className="space-y-3">
                <h3 className="font-sans text-xl font-bold text-[#183F20]">
                  Location :
                </h3>
                <div className="overflow-hidden rounded-2xl border border-stone-200 shadow-sm">
                  <iframe
                    title="AVSHDH Organics Location Map"
                    src="https://www.google.com/maps?q=Gujarat,India&output=embed"
                    className="h-64 w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </div>
            </div>

            {/* Right 7 Cols: Get In Touch Form */}
            <div className="lg:col-span-7">
              <div className="mb-5">
                <span className="inline-flex items-center rounded-full border border-[#183F20]/25 px-4 py-1 text-xs font-semibold text-[#183F20]">
                  Contact Us
                </span>
                <h2 className="mt-3 font-sans text-3xl font-bold tracking-tight text-[#183F20] sm:text-4xl">
                  Get In Touch !
                </h2>
              </div>

              <ContactForm />
            </div>
          </div>
        </Container>
      </section>
    </div>
  );
}
