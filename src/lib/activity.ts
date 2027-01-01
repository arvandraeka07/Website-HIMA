import type { SupabaseClient } from "@supabase/supabase-js";

export interface ActivityInput {
  actorId: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
}

/**
 * Catat aktivitas staf. Kegagalan logging tidak boleh menggagalkan aksi utama.
 * RLS activity_logs: insert hanya untuk staf dengan actor_id = profil sendiri.
 */
export async function logActivity(supabase: SupabaseClient, input: ActivityInput): Promise<void> {
  try {
    const { error } = await supabase.from("activity_logs").insert({
      actor_id: input.actorId,
      action: input.action,
      entity_type: input.entityType,
      entity_id: input.entityId ?? null,
      metadata: input.metadata ?? null,
    });
    if (error) console.error("[activity_logs]", error.message);
  } catch (error) {
    console.error("[activity_logs]", error);
  }
}
