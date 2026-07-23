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
*** Add File: src/routes/_authenticated/parts.$id.tsx
import { createFileRoute } from "@tanstack/react-router";
import { PartEditor } from "@/components/PartEditor";

export const Route = createFileRoute("/_authenticated/parts/$id")({
  head: () => ({
    meta: [
      { title: "Edit part — PartsPH" },
      { name: "description", content: "Edit a part in your PartsPH inventory." },
      { property: "og:title", content: "Edit part — PartsPH" },
      { property: "og:description", content: "Edit a part in your PartsPH inventory." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: EditPart,
});

function EditPart() {
  const { id } = Route.useParams();
  return <PartEditor mode="edit" id={id} />;
}