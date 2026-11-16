import NotFoundContent from "@/components/NotFoundContent";

/** Admin 404: rendered inside the panel shell, so the sidebar stays usable. */
export default function AdminNotFound() {
  return <NotFoundContent variant="admin" />;
}
