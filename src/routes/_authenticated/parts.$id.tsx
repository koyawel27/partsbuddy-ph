import { createFileRoute } from "@tanstack/react-router";
import { PartEditor } from "@/components/PartEditor";
import { requireShopOwner } from "@/lib/route-guards";

export const Route = createFileRoute("/_authenticated/parts/$id")({
  beforeLoad: requireShopOwner,
  head: () => ({
    meta: [
      { title: "Edit part — Partrove" },
      { name: "description", content: "Edit a part in your Partrove inventory." },
      { property: "og:title", content: "Edit part — Partrove" },
      { property: "og:description", content: "Edit a part in your Partrove inventory." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: EditPart,
});

function EditPart() {
  const { id } = Route.useParams();
  return <PartEditor mode="edit" id={id} />;
}
