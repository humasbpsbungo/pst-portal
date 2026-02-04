import { supabase } from "./supabase";
import type { Ticket, HomeNotice } from "../types";

export async function fetchActiveNotices(): Promise<HomeNotice[]> {
  const { data, error } = await supabase
    .from("pst_home_notice")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error) throw error;
  return (data || []) as HomeNotice[];
}

export async function fetchTodayTickets(limit = 12): Promise<Ticket[]> {
  // Get start of today in WIB (UTC+7)
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  startOfDay.setHours(0, 0, 0, 0);

  const { data, error } = await supabase
    .from("pst_tickets")
    .select("*")
    .gte("received_at", startOfDay.toISOString())
    .order("received_at", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return (data || []) as Ticket[];
}

export function formatTime(): string {
  return new Date().toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    timeZone: "Asia/Jakarta",
  });
}

export function formatDate(): string {
  return new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Asia/Jakarta",
  });
}
