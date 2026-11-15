import { createMiddleware, createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { isVerifiedAdmin } from "./admin-authorization";

// Reuse this middleware on every future administrative server operation.
export const requireAdmin = createMiddleware({ type: "function" })
  .middleware([requireSupabaseAuth])
  .server(async ({ context, next }) => {
    const { data, error } = await context.supabase.rpc("has_role", {
      _user_id: context.userId, _role: "admin",
    });
    if (!isVerifiedAdmin(data, error)) throw new Error("Forbidden: administrator access required");
    return next();
  });

export const checkAdminAccess = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.rpc("has_role", {
      _user_id: context.userId, _role: "admin",
    });
    return { allowed: isVerifiedAdmin(data, error) };
  });

export const getAdminIdentity = createServerFn({ method: "POST" })
  .middleware([requireAdmin])
  .handler(async ({ context }) => ({ userId: context.userId }));