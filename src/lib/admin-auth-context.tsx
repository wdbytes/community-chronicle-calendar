import { createContext, useContext } from "react";
import type { User } from "@supabase/supabase-js";

export const AdminAuthContext = createContext<User | null>(null);
export function useAdminIdentity() { return useContext(AdminAuthContext); }