"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient, safeNext } from "@/lib/supabase/server";

export type SignInState = { email: string; codeSent: boolean; message: string };

export async function signInWithEmail(state: SignInState, formData: FormData): Promise<SignInState> {
  const supabase = await createClient();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const code = String(formData.get("code") ?? "").trim();

  if (!code) {
    const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
    if (error) {
      console.error("Send code:", error.message);
      return { email, codeSent: false, message: "We couldn't send a code. Please try again in a minute." };
    }
    return { email, codeSent: true, message: `We sent a code to ${email}.` };
  }

  const { error } = await supabase.auth.verifyOtp({ email, token: code, type: "email" });
  if (error) return { ...state, message: "That code is wrong or expired." };
  redirect(safeNext(formData.get("next")));
}

export async function signInWithGoogle(formData: FormData) {
  const supabase = await createClient();
  const siteUrl = process.env.SITE_URL?.replace(/\/$/, "");
  if (!siteUrl) throw new Error("SITE_URL is missing.");
  (await cookies()).set("next", safeNext(formData.get("next")), { httpOnly: true, sameSite: "lax", maxAge: 600 });

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${siteUrl}/auth/callback` },
  });
  if (error) throw error;
  redirect(data.url);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/sign-in");
}
