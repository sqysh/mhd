import { listTestimonials } from "@/app/lib/actions/testimonial/listTestimonials";
import { requireAdmin } from "@/app/lib/utils/dashboard.utils";
import { redirect } from "next/navigation";
import TestimonialsClient from "./TestimonialsClient";

export default async function TestimonialsPage() {
  // Own check, not just the layout's: layouts don't re-run on every
  // navigation, and this reads hidden testimonials.
  const actor = await requireAdmin();
  if (!actor) redirect("/login");

  const res = await listTestimonials({ includeHidden: true });

  if (!res.success) {
    return (
      <main className="min-h-svh bg-admin-bg">
        <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
          <p className="border border-danger/30 bg-danger-surface px-4 py-3 font-sans text-sm text-danger">
            {res.error}
          </p>
        </div>
      </main>
    );
  }

  return <TestimonialsClient initial={res.data} />;
}
