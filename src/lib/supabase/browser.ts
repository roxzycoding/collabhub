// Browser client for live updates, messages and files. Row level security applies here too.
// The URL and publishable key are passed in by a server component, so no NEXT_PUBLIC_ variables are needed.
import { createBrowserClient } from "@supabase/ssr";

export const browserClient = (url: string, key: string) => createBrowserClient(url, key);
