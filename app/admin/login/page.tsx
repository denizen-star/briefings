import { redirect } from "next/navigation";
import { isAdminSession } from "@/lib/admin-auth";
import LoginForm from "@/components/admin/LoginForm";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const authed = await isAdminSession();
  if (authed) redirect("/admin");

  return (
    <main
      style={{
        minHeight:      "100dvh",
        display:        "flex",
        alignItems:     "center",
        justifyContent: "center",
        background:     "var(--color-surface)",
        padding:        "24px",
      }}
    >
      <LoginForm />
    </main>
  );
}
