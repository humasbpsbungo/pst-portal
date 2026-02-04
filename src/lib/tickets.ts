import { supabase } from "./supabase";
import type { Ticket, TicketNote, TicketStatus, IntakeChannel } from "../types";

export type ListTicketsParams = {
  status?: TicketStatus | "All";
  channel?: IntakeChannel | "All";
  q?: string;
  limit?: number;
  offset?: number;
};

export async function listTickets(params: ListTicketsParams) {
  const { status, channel, q, limit = 20, offset = 0 } = params;

  let query = supabase
    .from("pst_tickets")
    .select("*", { count: "exact" });

  if (status && status !== "All") {
    query = query.eq("status", status);
  }

  if (channel && channel !== "All") {
    query = query.eq("channel", channel);
  }

  if (q) {
    query = query.or(`ticket_no.ilike.%${q}%,subject.ilike.%${q}%,requester_name.ilike.%${q}%,requester_contact.ilike.%${q}%`);
  }

  const { data, count, error } = await query
    .order("received_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) throw error;
  return { data: (data as Ticket[]) || [], count: count || 0 };
}

export async function getTicketById(id: string): Promise<Ticket> {
  const { data, error } = await supabase
    .from("pst_tickets")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw error;
  return data as Ticket;
}

export async function updateTicketStatus(id: string, status: TicketStatus) {
  const { error } = await supabase
    .from("pst_tickets")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) throw error;
}

export async function listTicketNotes(ticketId: string): Promise<TicketNote[]> {
  const { data, error } = await supabase
    .from("pst_ticket_notes")
    .select("*")
    .eq("ticket_id", ticketId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  
  // Fetch author info separately for each note
  const notes = await Promise.all(
    (data || []).map(async (n: any) => {
      let author_name = "System";
      
      if (n.created_by) {
        // Try to get user email from public.users first
        const { data: userData } = await supabase
          .from("users")
          .select("email")
          .eq("id", n.created_by)
          .maybeSingle();
        
        if (userData?.email) {
          author_name = userData.email.split("@")[0];
        } else {
          // Fallback: try auth.users (if accessible)
          const { data: authData } = await supabase.auth.admin.getUserById(n.created_by).catch(() => ({ data: null }));
          if (authData?.user?.email) {
            author_name = authData.user.email.split("@")[0];
          }
        }
      }
      
      return {
        ...n,
        author_name
      };
    })
  );
  
  return notes as TicketNote[];
}

export async function addTicketNote(ticketId: string, note: string) {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) throw new Error("Unauthorized");

  const { error } = await supabase
    .from("pst_ticket_notes")
    .insert({
      ticket_id: ticketId,
      note,
      created_by: userData.user.id
    });

  if (error) throw error;
}
