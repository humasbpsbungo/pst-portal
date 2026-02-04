export type CategoryCode = "pst" | "info_public" | "complaint";
export type ServiceItemKind = "external_link" | "internal_form";

export type ServiceType =
  | "pst_consultation"
  | "pst_data_request"
  | "pst_recommendation"
  | "info_public_site"
  | "info_public_request"
  | "info_consultation"
  | "complaint_pst"
  | "complaint_external"
  | "offline_other";

export type TicketStatus = "received" | "in_progress" | "need_info" | "done" | "rejected";
export type IntakeChannel = "pwa" | "kiosk" | "whatsapp" | "zoom" | "letter" | "wbs" | "sp4n";

export type CmsCategory = {
  id: string;
  name: string;
  slug?: string | null;
  sort_order?: number | null;
  is_active?: boolean | null;
  icon?: string | null;
  description?: string | null;
};

export type CmsItem = {
  id: string;
  category_id: string;
  name?: string | null;
  title?: string | null;
  description?: string | null;
  kind?: ServiceItemKind | string | null;
  url?: string | null;
  open_new_tab?: boolean | null;
  internal_target?: string | null;
  requirements?: string | null;
  processing_time?: string | null;
  note_public?: string | null;
  sort_order?: number | null;
  is_active?: boolean | null;
};

export type HomeNotice = {
  id: string;
  title?: string | null;
  content?: string | null;
  notice_type?: string | null;
  link_url?: string | null;
  link_text?: string | null;
  sort_order?: number | null;
  is_active?: boolean | null;
};

export type PublicTicket = {
  ticket_no: string;
  service: ServiceType;
  channel: IntakeChannel;
  status: TicketStatus;
  subject: string;
  description: string | null;
  received_at: string;
  queue_number?: number | null; // Nomor antrian untuk kiosk
};

export type Ticket = PublicTicket & {
  id: string;
  public_token: string;
  requester_name: string;
  requester_contact: string | null;
  requester_institution: string | null;
  updated_at: string;
  assigned_to: string | null;
  queue_number?: number | null; // Nomor antrian untuk kiosk
};

export type TicketNote = {
  id: string;
  ticket_id: string;
  note: string;
  created_by: string;
  created_at: string;
  author_name?: string; // Optional join field
};

export type UserRole = "admin" | "petugas";

export type User = {
  id: string;
  email: string;
  full_name: string | null;
  name: string | null;
  role: UserRole | null;
  department: string | null;
  is_active: boolean;
  last_login: string | null;
  last_password_change: string | null;
  failed_login_attempts: number | null;
  locked_until: string | null;
  email_verified_at: string | null;
  two_factor_enabled: boolean;
  created_at: string;
  updated_at: string;
};

