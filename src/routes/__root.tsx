import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ArrowLeft, Home, RefreshCw, SearchX, TriangleAlert } from "lucide-react";
import {
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRouteWithContext,
  useCanGoBack,
  useRouter,
  useRouterState,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/hooks/useAuth";
import { isRiderDetailPath } from "@/lib/rider-paths";
import { ownerBottomBar } from "@/lib/owner-paths";

function NotFoundComponent() {
  const router = useRouter();
  const canGoBack = useCanGoBack();

  return (
    <StatePageShell>
      <div className="mx-auto max-w-md text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary-soft text-primary">
          <SearchX className="h-6 w-6" />
        </div>

        <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
          Error 404
        </p>

        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Page not found
        </h1>

        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
          The page you were looking for may have moved, been removed, or never existed.
        </p>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button asChild className="h-11 gap-2">
            <Link to="/">
              <Home className="h-4 w-4" />
              Go home
            </Link>
          </Button>

          {canGoBack && (
            <Button
              type="button"
              variant="outline"
              className="h-11 gap-2"
              onClick={() => router.history.back()}
            >
              <ArrowLeft className="h-4 w-4" />
              Go back
            </Button>
          )}
        </div>
      </div>
    </StatePageShell>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);

  const router = useRouter();

  useEffect(() => {
    reportLovableError(error, {
      boundary: "tanstack_root_error_component",
    });
  }, [error]);

  return (
    <StatePageShell>
      <div className="mx-auto max-w-md text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-destructive-soft text-destructive">
          <TriangleAlert className="h-6 w-6" />
        </div>

        <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.18em] text-destructive">
          Something went wrong
        </p>

        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          This page didn't load
        </h1>

        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
          Your data has not been changed. Try loading the page again, or return home.
        </p>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button
            type="button"
            className="h-11 gap-2"
            onClick={() => {
              router.invalidate();
              reset();
            }}
          >
            <RefreshCw className="h-4 w-4" />
            Try again
          </Button>

          <Button asChild variant="outline" className="h-11 gap-2">
            <a href="/">
              <Home className="h-4 w-4" />
              Go home
            </a>
          </Button>
        </div>
      </div>
    </StatePageShell>
  );
}

function StatePageShell({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-[100dvh] bg-background">
      <div className="mx-auto flex w-full max-w-[1180px] flex-col px-4 sm:px-6">
        <header className="flex h-16 items-center border-b border-border">
          <Link to="/" className="text-sm font-extrabold tracking-tight text-primary">
            PartsPH
          </Link>
        </header>

        <div className="flex flex-1 items-center justify-center py-12">
          <section className="mx-auto w-full max-w-[760px] rounded-3xl border border-border bg-card px-5 py-10 shadow-sm sm:px-8 sm:py-12">
            {children}
          </section>
        </div>
      </div>
    </main>
  );
}

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient;
}>()({
  head: () => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1, viewport-fit=cover",
      },
      {
        name: "theme-color",
        content: "#0E5266",
      },
      {
        name: "apple-mobile-web-app-capable",
        content: "yes",
      },
      {
        name: "apple-mobile-web-app-title",
        content: "PartsPH",
      },
      {
        name: "mobile-web-app-capable",
        content: "yes",
      },
      {
        title: "PartsPH — Motorcycle Parts, Philippines",
      },
      {
        name: "description",
        content: "Find and manage motorcycle parts across the Philippines.",
      },
      {
        property: "og:title",
        content: "PartsPH",
      },
      {
        property: "og:description",
        content: "Find and manage motorcycle parts across the Philippines.",
      },
      {
        property: "og:type",
        content: "website",
      },
      {
        name: "twitter:card",
        content: "summary",
      },
    ],

    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      {
        rel: "manifest",
        href: "/manifest.webmanifest",
      },
      {
        rel: "apple-touch-icon",
        href: "/icon-512.png",
      },
      {
        rel: "preconnect",
        href: "https://fonts.googleapis.com",
      },
      {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
      },
      {
        // Variable weight range: the type scale uses 650 for titles.
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400..700&display=swap",
      },
      {
        rel: "icon",
        href: "/favicon.ico",
        type: "image/x-icon",
      },
    ],
  }),

  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>

      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  const pathname = useRouterState({
    select: (state) => state.location.pathname,
  });

  const isCustomerRoute = pathname === "/customer" || pathname.startsWith("/customer/");

  // Detail pages show the contact bar instead of the tab bar.
  const isRiderDetail = isRiderDetailPath(pathname);

  // Owner pages carry the tab bar, or the part editor's save bar, at the bottom.
  const ownerBar = ownerBottomBar(pathname);

  const toastBottomOffset = isRiderDetail
    ? "calc(var(--rider-contact-bar-height) + env(safe-area-inset-bottom) + 0.75rem)"
    : isCustomerRoute || ownerBar === "tab"
      ? "calc(var(--rider-bottom-nav-height) + env(safe-area-inset-bottom) + 0.75rem)"
      : ownerBar === "save"
        ? "calc(var(--owner-save-bar-height) + env(safe-area-inset-bottom) + 0.75rem)"
        : "calc(env(safe-area-inset-bottom) + 1rem)";

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Outlet />
      </AuthProvider>

      <Toaster
        position="bottom-center"
        offset={{
          bottom: toastBottomOffset,
        }}
        mobileOffset={{
          bottom: toastBottomOffset,
          left: "16px",
          right: "16px",
        }}
      />
    </QueryClientProvider>
  );
}
