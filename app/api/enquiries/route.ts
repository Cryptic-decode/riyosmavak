import { recordActivity } from "@/lib/activity";
import { validateEnquiry } from "@/lib/enquiries";
import { createAdminClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  let input: unknown;

  try {
    input = await request.json();
  } catch {
    return Response.json({ message: "Invalid enquiry data." }, { status: 400 });
  }

  const result = validateEnquiry(input);

  if (!result.success) {
    return Response.json({ message: result.message }, { status: 400 });
  }

  const supabase = createAdminClient();

  if (!supabase) {
    return Response.json(
      { message: "Online enquiries are temporarily unavailable." },
      { status: 503 },
    );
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
    return Response.json(
      { message: "We could not save your enquiry right now." },
      { status: 500 },
    );
  }

  await recordActivity(supabase, {
    actorType: "customer",
    actorName: result.data.name,
    action: "enquiry.created",
    entityType: "enquiry",
    entityId: enquiry.id,
    summary: `New ${result.data.subject.toLowerCase()} enquiry received.`,
  });

  return Response.json({ success: true }, { status: 201 });
}
