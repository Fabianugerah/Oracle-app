import ExcelJS from "exceljs";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const month = req.nextUrl.searchParams.get("month") ?? new Date().toISOString().slice(0, 7);
  const [y, m] = month.split("-").map(Number);
  const start = `${month}-01`;
  const end = new Date(y, m, 1).toISOString().slice(0, 10);

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return new NextResponse("Unauthorized", { status: 401 });

  const { data: txs } = await supabase
    .from("transactions").select("*, categories(name)")
    .gte("date", start).lt("date", end).order("date");

  const wb = new ExcelJS.Workbook();

  // Sheet 1: daftar transaksi
  const ws = wb.addWorksheet("Transaksi");
  ws.columns = [
    { header: "Tanggal", key: "date", width: 14 },
    { header: "Tipe", key: "type", width: 14 },
    { header: "Kategori", key: "cat", width: 18 },
    { header: "Catatan", key: "note", width: 30 },
    { header: "Jumlah", key: "amount", width: 16, style: { numFmt: '"Rp" #,##0' } },
  ];
  ws.getRow(1).font = { bold: true };
  (txs ?? []).forEach(t =>
    ws.addRow({
      date: t.date,
      type: t.type === "income" ? "Pemasukan" : "Pengeluaran",
      cat: t.categories?.name ?? "-",
      note: t.note ?? "",
      amount: Number(t.amount),
    })
  );

  // Sheet 2: ringkasan (pakai formula agar tetap hidup di Excel)
  const sum = wb.addWorksheet("Ringkasan");
  sum.addRow(["Pemasukan", { formula: 'SUMIF(Transaksi!B:B,"Pemasukan",Transaksi!E:E)' }]);
  sum.addRow(["Pengeluaran", { formula: 'SUMIF(Transaksi!B:B,"Pengeluaran",Transaksi!E:E)' }]);
  sum.addRow(["Saldo", { formula: "B1-B2" }]);
  sum.getColumn(1).width = 16;
  sum.getColumn(2).width = 18;
  sum.getColumn(2).numFmt = '"Rp" #,##0';
  sum.getColumn(1).font = { bold: true };

  const buffer = await wb.xlsx.writeBuffer();
  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="laporan-${month}.xlsx"`,
    },
  });
}