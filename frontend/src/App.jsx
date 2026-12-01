import { useEffect, useState } from "react";

const API_URL = "http://localhost:3000/api/pengeluaran";

const todayISO = () => new Date().toISOString().slice(0, 10);

const formatRupiah = (angka) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(angka) || 0);

const formatTanggal = (iso) => {
  if (!iso) return "-";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function App() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    tanggal: todayISO(),
    deskripsi: "",
    nominal: "",
  });

  const fetchItems = async () => {
    try {
      setError("");
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error(`Gagal memuat data (${res.status})`);
      const json = await res.json();
      setItems(Array.isArray(json) ? json : json.data || []);
    } catch (err) {
      setError(err.message || "Tidak dapat terhubung ke server Express.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setForm({ tanggal: todayISO(), deskripsi: "", nominal: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.deskripsi.trim() || !form.nominal) return;

    setSubmitting(true);
    setError("");

    const url = editingId ? `${API_URL}/${editingId}` : API_URL;
    const method = editingId ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tanggal: form.tanggal,
          deskripsi: form.deskripsi.trim(),
          nominal: Number(form.nominal),
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || `Permintaan gagal (${res.status})`);
      }

      resetForm();
      await fetchItems();
    } catch (err) {
      setError(err.message || "Gagal menyimpan data ke database.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setError("");
    setForm({
      tanggal: item.tanggal ? String(item.tanggal).slice(0, 10) : todayISO(),
      deskripsi: item.deskripsi || "",
      nominal: String(item.nominal ?? ""),
    });
  };

  const handleDelete = async (id) => {
    setError("");
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`Gagal menghapus data (${res.status})`);
      if (editingId === id) resetForm();
      await fetchItems();
    } catch (err) {
      setError(err.message || "Gagal menghapus data.");
    }
  };

  const totalPengeluaran = items.reduce(
    (sum, item) => sum + (Number(item.nominal) || 0),
    0
  );

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 antialiased">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:py-12">
        <header className="mb-8 flex flex-col justify-between gap-4 border-b border-stone-200 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
              Catatan Keuangan Harian
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-stone-900">
              Pengeluaran Anak Kos
            </h1>
          </div>

          <div className="sm:text-right">
            <span className="text-xs text-stone-500">Total Tercatat</span>
            <p className="text-xl font-semibold tabular-nums text-stone-900">
              {formatRupiah(totalPengeluaran)}
            </p>
          </div>
        </header>

        {error && (
          <div
            role="alert"
            className="mb-6 flex items-center justify-between rounded-md border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError("")}
              className="ml-4 text-xs font-medium underline hover:text-rose-950"
            >
              Tutup
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          <section className="rounded-lg border border-stone-200 bg-white p-5 lg:col-span-4">
            <h2 className="text-sm font-semibold text-stone-900">
              {editingId ? `Ubah Pengeluaran #${editingId}` : "Tambah Pengeluaran"}
            </h2>
            <p className="mt-1 text-xs text-stone-500">
              {editingId
                ? "Perbarui detail transaksi lalu simpan perubahan."
                : "Catat transaksi baru ke database Neon."}
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="tanggal"
                  className="block text-xs font-medium text-stone-700"
                >
                  Tanggal
                </label>
                <input
                  id="tanggal"
                  type="date"
                  required
                  value={form.tanggal}
                  onChange={(e) =>
                    setForm({ ...form, tanggal: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm tabular-nums text-stone-900 focus:border-stone-900 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="deskripsi"
                  className="block text-xs font-medium text-stone-700"
                >
                  Deskripsi
                </label>
                <input
                  id="deskripsi"
                  type="text"
                  required
                  placeholder="Contoh: Makan siang warteg"
                  value={form.deskripsi}
                  onChange={(e) =>
                    setForm({ ...form, deskripsi: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="nominal"
                  className="block text-xs font-medium text-stone-700"
                >
                  Nominal (Rp)
                </label>
                <input
                  id="nominal"
                  type="number"
                  min="1"
                  required
                  placeholder="15000"
                  value={form.nominal}
                  onChange={(e) =>
                    setForm({ ...form, nominal: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm tabular-nums text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className={`flex-1 rounded-md px-4 py-2 text-sm font-medium text-white transition-colors disabled:opacity-50 ${
                    editingId
                      ? "bg-emerald-700 hover:bg-emerald-800"
                      : "bg-stone-900 hover:bg-stone-800"
                  }`}
                >
                  {submitting
                    ? "Menyimpan..."
                    : editingId
                    ? "Simpan Perubahan"
                    : "Tambah Data"}
                </button>

                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>
          </section>

          <section className="overflow-hidden rounded-lg border border-stone-200 bg-white lg:col-span-8">
            <div className="flex items-center justify-between border-b border-stone-200 px-5 py-3.5">
              <h2 className="text-sm font-semibold text-stone-900">
                Daftar Transaksi ({items.length})
              </h2>
              <button
                type="button"
                onClick={fetchItems}
                className="text-xs font-medium text-stone-600 hover:text-stone-900"
              >
                Muat ulang
              </button>
            </div>

            {loading ? (
              <div className="px-5 py-12 text-center text-sm text-stone-500">
                Memuat data dari server...
              </div>
            ) : items.length === 0 ? (
              <div className="px-5 py-12 text-center text-sm text-stone-500">
                Belum ada data pengeluaran. Tambahkan lewat form di samping.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-stone-200 bg-stone-50/70 text-xs font-medium uppercase tracking-wider text-stone-500">
                      <th className="px-5 py-3">Tanggal</th>
                      <th className="px-5 py-3">Deskripsi</th>
                      <th className="px-5 py-3 text-right">Nominal</th>
                      <th className="px-5 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200">
                    {items.map((item) => (
                      <tr
                        key={item.id}
                        className={`transition-colors ${
                          editingId === item.id
                            ? "bg-emerald-50/50"
                            : "hover:bg-stone-50"
                        }`}
                      >
                        <td className="whitespace-nowrap px-5 py-3.5 tabular-nums text-stone-600">
                          {formatTanggal(item.tanggal)}
                        </td>
                        <td className="px-5 py-3.5 font-medium text-stone-900">
                          {item.deskripsi}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 text-right tabular-nums text-stone-900">
                          {formatRupiah(item.nominal)}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 text-right">
                          <div className="inline-flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => handleEdit(item)}
                              className="text-xs font-medium text-stone-700 hover:text-stone-950 hover:underline"
                            >
                              Ubah
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(item.id)}
                              className="text-xs font-medium text-rose-600 hover:text-rose-800 hover:underline"
                            >
                              Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}