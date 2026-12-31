import { NavHeader } from "@/components/dashboard/nav-header";
import { Thumbbar } from "@/components/mobile/thumbbar";
import { DeepSearch } from "@/components/dashboard/deep-search";

const hasClerk =
  !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY &&
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY !== "pk_test_your_key_here";

async function AccountSlot() {
  if (!hasClerk) return null;
  const { UserButton } = await import("@clerk/nextjs");
  return (
    <UserButton
      afterSignOutUrl="/"
      appearance={{
        elements: {
          avatarBox: "w-9 h-9 rounded-full ring-1 ring-border-strong",
        },
      }}
    />
  );
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const account = hasClerk ? await AccountSlot() : null;
  return (
    <>
      <NavHeader accountSlot={account} />
      <main className="flex-1">
        <div className="container mx-auto px-4 py-8 pb-28 md:pb-12">{children}</div>
      </main>
      <Thumbbar />
      <DeepSearch />
    </>
  );
}
