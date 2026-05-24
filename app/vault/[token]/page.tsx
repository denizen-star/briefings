// Stub — implementation in Agent 03 (client-viewer)
export default async function VaultPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  return (
    <main className="flex items-center justify-center min-h-dvh">
      <p className="text-[0.8125rem]" style={{ color: "var(--color-text-muted)" }}>
        Vault viewer — token: {token}
      </p>
    </main>
  );
}
