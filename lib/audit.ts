import { query } from './db';

export interface AuditEvent {
  actorId?: string | null;
  actorEmail?: string | null;
  /** Dotted, stable name, e.g. `admin.login` or `consultation.status.changed`. */
  action: string;
  entity: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
  ip?: string | null;
  userAgent?: string | null;
}

/**
 * Appends an audit event.
 *
 * Deliberately swallows errors: an unavailable audit table must never break a
 * login or a lead update. If auditing becomes compliance-critical, replace this
 * with a durable queue instead of making it transactional.
 */
export async function recordAudit(event: AuditEvent): Promise<void> {
  try {
    await query(
      `INSERT INTO audit_log
         (actor_id, actor_email, action, entity, entity_id, metadata, ip, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb, $7::inet, $8)`,
      [
        event.actorId ?? null,
        event.actorEmail ?? null,
        event.action,
        event.entity,
        event.entityId ?? null,
        JSON.stringify(event.metadata ?? {}),
        event.ip ?? null,
        event.userAgent?.slice(0, 500) ?? null,
      ]
    );
  } catch {
    // Intentionally ignored, see doc comment.
  }
}
