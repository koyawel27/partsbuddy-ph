import { createFileRoute } from "@tanstack/react-router";
import { PartEditor } from "@/components/PartEditor";

export const Route = createFileRoute("/_authenticated/parts/new")({
  head: () => ({
    meta: [
      { title: "Add part — PartsPH" },
      { name: "description", content: "Add a new part to your PartsPH inventory." },
      { property: "og:title", content: "Add part — PartsPH" },
      { property: "og:description", content: "Add a new part to your PartsPH inventory." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => <PartEditor mode="create" />,
});