import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

export const activityEntityTypes = ["enquiry", "order_request", "inventory"] as const;

export type ActivityEntityType = (typeof activityEntityTypes)[number];
export type ActivityActorType = "admin" | "customer" | "system";

export type ActivityLog = {
  id: string;
  actor_type: ActivityActorType;
  actor_name: string;
  action: string;
  entity_type: ActivityEntityType;
  entity_id: string | null;
  summary: string;
  metadata: Record<string, unknown>;
  created_at: string;
};

type ActivityInput = {
  actorType: ActivityActorType;
  actorName: string;
  actorId?: string;
  action: string;
  entityType: ActivityEntityType;
  entityId?: string;
  summary: string;
  metadata?: Record<string, unknown>;
};

export async function recordActivity(supabase: SupabaseClient, input: ActivityInput) {
  const { error } = await supabase.from("activity_logs").insert({
    actor_type: input.actorType,
    actor_name: input.actorName,
    actor_id: input.actorId ?? null,
    action: input.action,
    entity_type: input.entityType,
    entity_id: input.entityId ?? null,
    summary: input.summary,
    metadata: input.metadata ?? {},
  });

  if (error) {
    console.error("Unable to record activity:", error.code);
  }
}
