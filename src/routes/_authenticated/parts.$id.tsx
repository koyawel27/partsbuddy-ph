import { createFileRoute } from "@tanstack/react-router";
import { PartEditor } from "@/components/PartEditor";
import { requireShopOwner } from "@/lib/route-guards";

export const Route = createFileRoute("/_authenticated/parts/$id")({
  beforeLoad: requireShopOwner,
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