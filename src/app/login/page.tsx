import { LoginForm } from "@/components/login-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const nextPath = params.next?.startsWith("/") ? params.next : "/dashboard";

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      {params.error && (
        <p className="mx-auto mb-4 max-w-md rounded-xl bg-blush/30 px-3 py-2 text-center text-sm font-semibold text-blush-deep">
          Sign-in didn’t work. Please try again.
        </p>
      )}
      <LoginForm nextPath={nextPath} />
    </main>
  );
}
