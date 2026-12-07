import { createClient } from "@/lib/supabase/server";
import { addTransaction, deleteTransaction } from "./actions";
import { logout } from "./auth/actions";
import ThemeToggle from "@/components/theme-toggle";

const rupiah = (n: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);

export default async function Home({
  searchParams,
}: { searchParams: Promise<{ month?: string }> }) {
  const { month = new Date().toISOString().slice(0, 7) } = await searchParams; // "2026-12"
  const [y, m] = month.split("-").map(Number);
  const start = `${month}-01`;
  const end = new Date(y, m, 1).toISOString().slice(0, 10);

  const supabase = await createClient();
  const [{ data: txs }, { data: cats }] = await Promise.all([
    supabase.from("transactions").select("*, categories(name)")
      .gte("date", start).lt("date", end).order("date", { ascending: false }),
    supabase.from("categories").select("*").order("name"),
  ]);

  const income = (txs ?? []).filter(t => t.type === "income").reduce((s, t) => s + Number(t.amount), 0);
  const expense = (txs ?? []).filter(t => t.type === "expense").reduce((s, t) => s + Number(t.amount), 0);

  const box = "border border-black dark:border-white p-4";
  const input = "border border-black dark:border-white bg-transparent p-2";

  return (
    <main className="mx-auto max-w-3xl p-4 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Catatan Keuangan</h1>
        <div className="flex gap-2">
          <ThemeToggle />
          <form action={logout}><button className="border border-black dark:border-white px-3 py-1 text-sm">Keluar</button></form>
        </div>
      </header>

      <form className="flex gap-2 items-center">
        <input type="month" name="month" defaultValue={month} className={input} />
        <button className={input}>Lihat</button>
        <a href={`/api/export?month=${month}`} className={input}>Export Excel</a>
      </form>

      <section className="grid grid-cols-3 gap-2 text-center">
        <div className={box}><p className="text-xs">Pemasukan</p><p className="font-bold">{rupiah(income)}</p></div>
        <div className={box}><p className="text-xs">Pengeluaran</p><p className="font-bold">{rupiah(expense)}</p></div>
        <div className={box}><p className="text-xs">Saldo</p><p className="font-bold">{rupiah(income - expense)}</p></div>
      </section>

      <form action={addTransaction} className={`${box} grid grid-cols-2 gap-2`}>
        <select name="type" className={input}>
          <option value="expense">Pengeluaran</option>
          <option value="income">Pemasukan</option>
        </select>
        <select name="category_id" className={input}>
          <option value="">Tanpa kategori</option>
          {cats?.map(c => <option key={c.id} value={c.id}>{c.name} ({c.type === "income" ? "masuk" : "keluar"})</option>)}
        </select>
        <input name="amount" type="number" min="1" placeholder="Jumlah" required className={input} />
        <input name="date" type="date" defaultValue={new Date().toISOString().slice(0, 10)} required className={input} />
        <input name="note" placeholder="Catatan" className={`${input} col-span-2`} />
        <button className="col-span-2 bg-black text-white dark:bg-white dark:text-black p-2">Tambah</button>
      </form>

      <ul className="divide-y divide-black dark:divide-white border border-black dark:border-white">
        {txs?.map(t => (
          <li key={t.id} className="flex items-center justify-between p-3">
            <div>
              <p className="font-medium">{t.categories?.name ?? "Tanpa kategori"} <span className="text-xs">· {t.date}</span></p>
              <p className="text-sm opacity-70">{t.note}</p>
            </div>
            <div className="flex items-center gap-3">
              <span>{t.type === "income" ? "+" : "-"}{rupiah(Number(t.amount))}</span>
              <form action={deleteTransaction.bind(null, t.id)}><button className="text-xs underline">hapus</button></form>
            </div>
          </li>
        ))}
        {!txs?.length && <li className="p-3 text-sm">Belum ada transaksi bulan ini.</li>}
      </ul>
    </main>
  );
}