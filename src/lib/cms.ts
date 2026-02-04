import { supabase } from "./supabase";
import type { CmsCategory, CmsItem, HomeNotice } from "../types";

// --- Categories ---

export async function listCategories(): Promise<CmsCategory[]> {
  const { data, error } = await supabase
    .from("pst_service_categories")
    .select("*")
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function createCategory(cat: Partial<CmsCategory>) {
  const { data, error } = await supabase
    .from("pst_service_categories")
    .insert(cat)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateCategory(id: string, cat: Partial<CmsCategory>) {
  const { data, error } = await supabase
    .from("pst_service_categories")
    .update(cat)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteCategory(id: string) {
  const { error } = await supabase
    .from("pst_service_categories")
    .delete()
    .eq("id", id);
  if (error) throw error;
}

// --- Items ---

export async function listItems(): Promise<(CmsItem & { category_name?: string })[]> {
  const { data, error } = await supabase
    .from("pst_service_items")
    .select("*, pst_service_categories(name)")
    .order("sort_order", { ascending: true });
  
  if (error) throw error;
  
  return (data || []).map(item => ({
    ...item,
    category_name: item.pst_service_categories?.name
  }));
}

export async function createItem(item: Partial<CmsItem>) {
  const { data, error } = await supabase
    .from("pst_service_items")
    .insert(item)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateItem(id: string, item: Partial<CmsItem>) {
  const { data, error } = await supabase
    .from("pst_service_items")
    .update(item)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteItem(id: string) {
  const { error } = await supabase
    .from("pst_service_items")
    .delete()
    .eq("id", id);
  if (error) throw error;
}

// --- Notices ---

export async function listNotices(): Promise<HomeNotice[]> {
  const { data, error } = await supabase
    .from("pst_home_notice")
    .select("*")
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function createNotice(notice: Partial<HomeNotice>) {
  const { data, error } = await supabase
    .from("pst_home_notice")
    .insert(notice)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateNotice(id: string, notice: Partial<HomeNotice>) {
  const { data, error } = await supabase
    .from("pst_home_notice")
    .update(notice)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteNotice(id: string) {
  const { error } = await supabase
    .from("pst_home_notice")
    .delete()
    .eq("id", id);
  if (error) throw error;
}

// --- Info Blocks ---

export interface InfoBlock {
  id: string;
  key: string;
  title: string;
  icon: string;
  content: Record<string, any>;
  sort_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export async function listInfoBlocks(): Promise<InfoBlock[]> {
  const { data, error } = await supabase
    .from("pst_info_blocks")
    .select("*")
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function getActiveInfoBlocks(): Promise<InfoBlock[]> {
  const { data, error } = await supabase
    .from("pst_info_blocks")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function createInfoBlock(block: Partial<InfoBlock>) {
  const { data, error } = await supabase
    .from("pst_info_blocks")
    .insert(block)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateInfoBlock(id: string, block: Partial<InfoBlock>) {
  const { data, error } = await supabase
    .from("pst_info_blocks")
    .update({ ...block, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteInfoBlock(id: string) {
  const { error } = await supabase
    .from("pst_info_blocks")
    .delete()
    .eq("id", id);
  if (error) throw error;
}
