import "dotenv/config";
import express from "express";
import cors from "cors";
import { PrismaClient } from "@prisma/client";

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get("/api/pengeluaran", async (req, res) => {
  try {
    const data = await prisma.pengeluaran.findMany({
      orderBy: [{ tanggal: "desc" }, { id: "desc" }],
    });
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: "Gagal mengambil data pengeluaran", error: error.message });
  }
});

app.post("/api/pengeluaran", async (req, res) => {
  try {
    const { tanggal, deskripsi, nominal } = req.body;
    const parsedNominal = Number(nominal);

    if (!deskripsi || !String(deskripsi).trim() || !Number.isFinite(parsedNominal) || parsedNominal <= 0) {
      return res.status(400).json({ message: "Deskripsi dan nominal (> 0) wajib diisi." });
    }

    const created = await prisma.pengeluaran.create({
      data: {
        tanggal: tanggal ? new Date(tanggal) : new Date(),
        deskripsi: String(deskripsi).trim(),
        nominal: Math.round(parsedNominal),
      },
    });
    res.status(201).json(created);
  } catch (error) {
    res.status(500).json({ message: "Gagal menambah data pengeluaran", error: error.message });
  }
});

app.put("/api/pengeluaran/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { tanggal, deskripsi, nominal } = req.body;
    const parsedNominal = Number(nominal);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "ID tidak valid." });
    }
    if (!deskripsi || !String(deskripsi).trim() || !Number.isFinite(parsedNominal) || parsedNominal <= 0) {
      return res.status(400).json({ message: "Deskripsi dan nominal (> 0) wajib diisi." });
    }

    const updated = await prisma.pengeluaran.update({
      where: { id },
      data: {
        ...(tanggal ? { tanggal: new Date(tanggal) } : {}),
        deskripsi: String(deskripsi).trim(),
        nominal: Math.round(parsedNominal),
      },
    });
    res.json(updated);
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({ message: "Data pengeluaran tidak ditemukan." });
    }
    res.status(500).json({ message: "Gagal mengubah data pengeluaran", error: error.message });
  }
});

app.delete("/api/pengeluaran/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: "ID tidak valid." });
    }

    await prisma.pengeluaran.delete({ where: { id } });
    res.json({ message: "Data pengeluaran berhasil dihapus." });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({ message: "Data pengeluaran tidak ditemukan." });
    }
    res.status(500).json({ message: "Gagal menghapus data pengeluaran", error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});
