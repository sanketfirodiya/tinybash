import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/actions/events";
import { BrandMark } from "@/components/brand-mark";

export async function SiteHeader() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-5 sm:px-6">
      <Link href={user ? "/dashboard" : "/"} className="group flex items-center gap-2">
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#3d342c] bg-paper shadow-[2px_2px_0_#3d342c]">
          <BrandMark className="h-7 w-7" />
        </span>
        <span className="font-display text-2xl font-semibold tracking-tight text-ink group-hover:text-blush-deep">
          TinyBash
        </span>
      </Link>
      <nav className="flex items-center gap-2 sm:gap-3">
        {user ? (
          <>
            {user.email && (
              <span
                className="max-w-[9rem] truncate text-xs font-semibold text-ink-soft sm:max-w-[16rem] sm:text-sm"
                title={user.email}
              >
                {user.email}
              </span>
            )}
            <Link href="/dashboard" className="btn-secondary text-sm px-4 py-2">
              Dashboard
            </Link>
            <form action={signOut}>
              <button type="submit" className="text-sm font-bold text-ink-soft hover:text-ink">
                Sign out
              </button>
            </form>
          </>
        ) : (
          <Link href="/login" className="btn-primary text-sm">
            Host sign in
          </Link>
        )}
      </nav>
    </header>
  );
}
