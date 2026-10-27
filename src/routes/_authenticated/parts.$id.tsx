import { createFileRoute } from "@tanstack/react-router";
import { PartEditor } from "@/components/PartEditor";
import { requireShopOwner } from "@/lib/route-guards";

export const Route = createFileRoute("/_authenticated/parts/$id")({
  beforeLoad: requireShopOwner,
  head: () => ({
    meta: [
      { title: "Edit part — Meron" },
      { name: "description", content: "Edit a part in your Meron inventory." },
      { property: "og:title", content: "Edit part — Meron" },
      { property: "og:description", content: "Edit a part in your Meron inventory." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: EditPart,
});

function EditPart() {
  const { id } = Route.useParams();
  return <PartEditor mode="edit" id={id} />;
}
