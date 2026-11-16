import { notFound } from "next/navigation";

/**
 * Any localized URL that matches no page lands here, so the visitor gets the
 * branded 404 with a real 404 status instead of the framework's default page.
 * Static segments always win over this catch-all, so genuine routes are
 * untouched.
 */
export default function CatchAllPage() {
  notFound();
}
