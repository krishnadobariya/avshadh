import { Container } from "@/components/ui/Container";
import { LoadingState } from "@/components/ui/StateFeedback";

export default function GlobalLoading() {
  return (
    <Container className="py-12">
      <LoadingState label="Loading AVSHDH ORGANICS..." />
    </Container>
  );
}
