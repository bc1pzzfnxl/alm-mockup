import Image from "next/image";

export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center bg-background px-6 py-16">
      <section className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-card-foreground shadow-sm">
        <div className="flex items-center gap-2.5">
          <Image src="/logo.svg" alt="" width={32} height={25} priority />
          <span className="text-lg font-semibold tracking-tight">ALM</span>
        </div>
        <h1 className="mt-6 text-2xl font-semibold tracking-tight text-balance">
          Foundation ready
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          The ALM workspace shell and screens for the Mistral project are built in Phase 2.
        </p>
      </section>
    </main>
  );
}
