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

import { PartroveLogo } from "@/components/brand/Partrove";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/hooks/useAuth";
import { isRiderDetailPath } from "@/lib/rider-paths";
import { ownerBottomBar } from "@/lib/owner-paths";
import { registerServiceWorker } from "@/lib/service-worker";
import { OfflineBanner } from "@/components/OfflineBanner";

function NotFoundComponent() {
  const router = useRouter();
  const canGoBack = useCanGoBack();

  return (
    <StatePageShell>
      <div className="mx-auto max-w-md text-center">
        <SearchX className="mx-auto h-8 w-8 text-primary" aria-hidden />

        <p className="mt-4 text-label text-muted-foreground">Error 404</p>

        <h1 className="mt-1 text-title font-title text-foreground">Page not found</h1>

        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
          The page you were looking for may have moved, been removed, or never existed.
        </p>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button asChild>
            <Link to="/">
              <Home aria-hidden />
              Go home
            </Link>
          </Button>

          {canGoBack && (
            <Button type="button" variant="subtle" onClick={() => router.history.back()}>
              <ArrowLeft aria-hidden />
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
        <TriangleAlert className="mx-auto h-8 w-8 text-destructive" aria-hidden />

        <p className="mt-4 text-label text-muted-foreground">Something went wrong</p>

        <h1 className="mt-1 text-title font-title text-foreground">This page didn't load</h1>

        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
          Your data has not been changed. Try loading the page again, or return home.
        </p>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button
            type="button"
            onClick={() => {
              router.invalidate();
              reset();
            }}
          >
            <RefreshCw aria-hidden />
            Try again
          </Button>

          <Button asChild variant="subtle">
            <a href="/">
              <Home aria-hidden />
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
        <header className="flex h-16 items-center">
          <Link
            to="/"
            className="rounded-tag font-title text-[15px] tracking-tight text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <PartroveLogo className="h-7 w-auto" title="Partrove" />
          </Link>
        </header>

        <div className="flex flex-1 items-center justify-center py-12">
          <section className="mx-auto w-full max-w-[760px] rounded-card bg-card px-5 py-10 shadow-rest sm:px-8 sm:py-12">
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
        content: "#FFFFFF",
      },
      {
        name: "apple-mobile-web-app-capable",
        content: "yes",
      },
      {
        name: "apple-mobile-web-app-title",
        content: "Partrove",
      },
      {
        name: "mobile-web-app-capable",
        content: "yes",
      },
      {
        title: "Partrove — Find the part. Find the shop.",
      },
      {
        name: "description",
        content: "Find motorcycle and car parts at physical shops nearby.",
      },
      {
        property: "og:title",
        content: "Partrove",
      },
      {
        property: "og:description",
        content: "Find motorcycle and car parts at physical shops nearby.",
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
        href: "/apple-touch-icon.png",
        sizes: "180x180",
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
        href: "/favicon.svg",
        type: "image/svg+xml",
      },
      {
        rel: "icon",
        href: "/favicon-32.png",
        type: "image/png",
        sizes: "32x32",
      },
      {
        rel: "icon",
        href: "/favicon-16.png",
        type: "image/png",
        sizes: "16x16",
      },
      {
        rel: "shortcut icon",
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

  useEffect(() => {
    return registerServiceWorker();
  }, []);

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
      <OfflineBanner />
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
