import { recordActivity } from "@/lib/activity";
import { validateEnquiry } from "@/lib/enquiries";
import { publicApiResponse, readPublicJson } from "@/lib/public-api";
import { createAdminClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const payload = await readPublicJson(request);

  if (!payload.success) {
    return publicApiResponse({ message: payload.message }, payload.status);
  }

  const result = validateEnquiry(payload.data);

  if (!result.success) {
    return publicApiResponse({ message: result.message }, 400);
  }

  const supabase = createAdminClient();

  if (!supabase) {
    return publicApiResponse({ message: "Online enquiries are temporarily unavailable." }, 503);
  }

  const { data: enquiry, error } = await supabase
    .from("enquiries")
    .insert({
      ...result.data,
      source: "website",
    })
    .select("id")
    .single();

  if (error) {
    console.error("Unable to save enquiry:", error.code);
    return publicApiResponse({ message: "We could not save your enquiry right now." }, 500);
  }

  await recordActivity(supabase, {
    actorType: "customer",
    actorName: result.data.name,
    action: "enquiry.created",
    entityType: "enquiry",
    entityId: enquiry.id,
    summary: `New ${result.data.subject.toLowerCase()} enquiry received.`,
  });

  return publicApiResponse({ success: true }, 201);
}
