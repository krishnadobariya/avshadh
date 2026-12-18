import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";

export function PageHeader({ badge, title, description }) {
  return (
    <section className="border-b border-stone-200 bg-stone-50 py-10">
      <Container className="space-y-3">
        {badge ? <Badge tone="emerald">{badge}</Badge> : null}
        <h1 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
          {title}
        </h1>
        {description ? (
          <p className="max-w-2xl text-base text-stone-600">{description}</p>
        ) : null}
      </Container>
    </section>
  );
}
