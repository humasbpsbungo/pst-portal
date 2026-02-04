import { supabase } from "./supabase";
import type { CmsCategory, CmsItem, HomeNotice, PublicTicket, CategoryCode } from "../types";

export async function fetchHomeNotice(): Promise<HomeNotice | null> {
  const { data, error } = await supabase
    .from("pst_home_notice")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .limit(1);
  if (error) throw error;
  return data?.[0] ?? null;
}

export async function fetchCategories(): Promise<CmsCategory[]> {
  const { data, error } = await supabase
    .from("pst_service_categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return (data ?? []) as CmsCategory[];
}

export async function fetchItemsByCategory(categoryId: string): Promise<CmsItem[]> {
  const { data, error } = await supabase
    .from("pst_service_items")
    .select("*")
    .eq("category_id", categoryId)
    .eq("is_active", true)
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return (data ?? []) as CmsItem[];
}
export async function fetchAllItems(): Promise<CmsItem[]> {
  const { data, error } = await supabase
    .from("pst_service_items")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return (data ?? []) as CmsItem[];
}

export function guessCategoryCode(cat: CmsCategory): CategoryCode | null {
  const slug = (cat.slug ?? "").toLowerCase().trim();
  const name = (cat.name ?? "").toLowerCase().trim();

  if (slug === "pst" || name.includes("pelayanan statistik") || name.includes("pst")) return "pst";
  if (slug === "info_public" || slug === "informasi-publik" || name.includes("informasi publik") || name.includes("ppid")) return "info_public";
  if (slug === "complaint" || slug === "pengaduan" || name.includes("pengaduan") || name.includes("wbs") || name.includes("sp4n")) return "complaint";
  return null;
}

export async function rpcCreateTicket(args: {
  p_service: string;
  p_channel: string;
  p_subject: string;
  p_description: string;
  p_requester_name: string;
  p_requester_contact: string | null;
  p_requester_institution: string | null;
}): Promise<{ ticket_id: string; ticket_no: string; public_token: string; queue_number: number }[]> {
  const { data, error } = await supabase.rpc("pst_create_ticket", args);
  if (error) throw error;
  return (data ?? []) as any;
}

export async function rpcGetTicketPublic(ticketNo: string, token: string): Promise<PublicTicket | null> {
  const { data, error } = await supabase.rpc("pst_get_ticket_public", {
    p_ticket_no: ticketNo,
    p_token: token
  });
  if (error) throw error;
  const row = (data as any[])?.[0];
  return row ?? null;
}

// New function: Track ticket using phone number instead of token
export async function rpcGetTicketByPhone(ticketNo: string, phone: string): Promise<PublicTicket | null> {
  const { data, error } = await supabase.rpc("pst_get_ticket_by_phone", {
    p_ticket_no: ticketNo,
    p_phone: phone
  });
  if (error) throw error;
  const row = (data as any[])?.[0];
  return row ?? null;
}

export async function fetchCurrentUserRole(): Promise<"admin" | "petugas" | null> {
  const { data: authData } = await supabase.auth.getUser();
  const uid = authData.user?.id;
  if (!uid) return null;

  const { data, error } = await supabase.from("users").select("role").eq("id", uid).maybeSingle();
  if (error) throw error;
  return (data?.role as any) ?? null;
}
