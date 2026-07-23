import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Sparkles, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/customer")({
  head: () => ({
    meta: [
      { title: "Home — PartsPH" },
      { name: "description", content: "Customer features coming soon." },
      { property: "og:title", content: "PartsPH" },
      { property: "og:description", content: "Customer features coming soon." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CustomerHome,
});

function CustomerHome() {
  const navigate = useNavigate();
  return (
    <div className="app-container flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <div className="grid h-20 w-20 place-items-center rounded-3xl bg-accent text-accent-foreground shadow-md">
        <Sparkles className="h-9 w-9" />
      </div>
      <h1 className="mt-6 text-2xl font-bold">Customer features coming soon!</h1>
      <p className="mt-2 max-w-xs text-sm text-muted-foreground">
        We're building something awesome — search parts, browse shops nearby, and more.
      </p>
      <Button
        variant="outline"
        className="mt-8 gap-2"
        onClick={async () => {
          await supabase.auth.signOut();
          navigate({ to: "/", replace: true });
        }}
      >
        <LogOut className="h-4 w-4" /> Sign out
      </Button>
    </div>
  );
}