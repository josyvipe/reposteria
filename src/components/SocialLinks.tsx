"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function SocialLinks() {
  const [facebookUrl, setFacebookUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const { data, error } = await supabase
        .from("site_settings")
        .select("value")
        .eq("key", "facebook_url")
        .maybeSingle();
      if (!cancelled && !error && data && data.value) {
        setFacebookUrl(data.value);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!facebookUrl) return null;

  return (
    <ul className="mt-3 space-y-2">
      <li>
        <a
          href={facebookUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
            className="size-4"
          >
            <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.88h2.78l-.45 2.91h-2.33V22c4.78-.76 8.43-4.92 8.43-9.94Z" />
          </svg>
          Facebook
        </a>
      </li>
    </ul>
  );
}