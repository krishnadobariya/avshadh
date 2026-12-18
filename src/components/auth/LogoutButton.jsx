"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut } from "lucide-react";
import { toast } from "sonner";
import { logoutAction } from "@/actions/auth.actions";
import { Button } from "@/components/ui/Button";

export function LogoutButton({ variant = "outline", size = "md" }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    await logoutAction();
    toast.success("Signed out.");
    router.push("/");
    router.refresh();
  }

  return (
    <Button variant={variant} size={size} onClick={handleLogout} disabled={loading}>
      <LogOut className="h-4 w-4" />
      {loading ? "Signing out..." : "Sign Out"}
    </Button>
  );
}
