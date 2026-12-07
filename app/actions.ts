"use server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function addTransaction(formData: FormData) {
  const supabase = await createClient();
  await supabase.from("transactions").insert({
    type: formData.get("type"),
    amount: Number(formData.get("amount")),
    category_id: formData.get("category_id") || null,
    note: formData.get("note"),
    date: formData.get("date"),
  });
  revalidatePath("/");
}

export async function deleteTransaction(id: string) {
  const supabase = await createClient();
  await supabase.from("transactions").delete().eq("id", id);
  revalidatePath("/");
}