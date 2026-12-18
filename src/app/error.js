"use client";

import { useEffect } from "react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/StateFeedback";

export default function GlobalError({ error, reset }) {
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <Container className="py-16">
      <ErrorState
        title="Something went wrong"
        description={error?.message || "An unexpected error occurred while rendering this page."}
        action={
          <Button onClick={() => reset()} variant="outline">
            Try again
          </Button>
        }
      />
    </Container>
  );
}
