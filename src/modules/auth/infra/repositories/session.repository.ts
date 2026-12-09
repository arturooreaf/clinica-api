import { pool } from "../../../../database/pool";
import type { Session } from "../../types/session.types";

const SESSION_COLUMNS =
  "id, user_id, refresh_token_hash, expires_at, revoked_at";

interface SessionRow {
  id: string;
  user_id: number;
  refresh_token_hash: string;
  expires_at: Date;
  revoked_at: Date | null;
}

function toSession(row: SessionRow): Session {
  return {
    id: row.id,
    userId: row.user_id,
    refreshTokenHash: row.refresh_token_hash,
    expiresAt: row.expires_at,
    revokedAt: row.revoked_at,
  };
}

export async function create(
  userId: number,
  refreshTokenHash: string,
  expiresAt: Date,
): Promise<Session> {
  const result = await pool.query(
    `INSERT INTO sessions (user_id, refresh_token_hash, expires_at)
     VALUES ($1, $2, $3)
     RETURNING ${SESSION_COLUMNS}`,
    [userId, refreshTokenHash, expiresAt],
  );
  return toSession(result.rows[0]);
}

export async function findById(id: string): Promise<Session | undefined> {
  const result = await pool.query(
    `SELECT ${SESSION_COLUMNS} FROM sessions WHERE id = $1`,
    [id],
  );
  const row = result.rows[0] as SessionRow | undefined;
  return row ? toSession(row) : undefined;
}

// Replaces the refresh token, but only if it is still the one the caller
// checked: if two requests refresh with the same token at once, only one wins.
export async function rotate(
  id: string,
  currentHash: string,
  newHash: string,
  expiresAt: Date,
): Promise<boolean> {
  const result = await pool.query(
    `UPDATE sessions
     SET refresh_token_hash = $3, expires_at = $4,
         last_used_at = now(), updated_at = now()
     WHERE id = $1 AND refresh_token_hash = $2 AND revoked_at IS NULL`,
    [id, currentHash, newHash, expiresAt],
  );
  return result.rowCount === 1;
}

export async function revoke(id: string): Promise<void> {
  await pool.query(
    `UPDATE sessions SET revoked_at = now(), updated_at = now()
     WHERE id = $1 AND revoked_at IS NULL`,
    [id],
  );
}
