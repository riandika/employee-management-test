# Employee Management Backoffice System

Sistem manajemen data karyawan berbasis Angular v22 modern dengan Spartan NG UI, Tailwind CSS v4, dan Vitest.

---

## 💻 Environment & Prerequisites

Sebelum menjalankan aplikasi, pastikan environment komputer Anda memenuhi spesifikasi berikut:

| Tool | Versi Rekomendasi |
| :--- | :--- |
| **Node.js** | `>= 20.13.0` (Direkomendasikan v22 LTS) |
| **NPM** | `>= 10.x` / `11.x` |
| **Angular CLI** | `^22.1.8` |
| **Browser** | Google Chrome / Mozilla Firefox / Safari / Microsoft Edge terbaru |

---

## 🚀 Cara Menjalankan Aplikasi

1. **Clone repository:**
    ```bash
    git clone <url-repository>
    cd employee-management

2. Install dependencies:
npm install

3. Jalankan development server:
npm start
# atau: ng serve
Buka browser dan akses: http://localhost:4200/
──────
🔐 Akun Login Default

Aplikasi dilindungi oleh Auth Guard. Gunakan kredensial berikut untuk masuk:

• Username: riandika.pratama
• Password: admin@2026


──────
🧪 Menjalankan Unit Test

Proyek ini menggunakan Vitest untuk pengujian unit:

npm test
# atau jalankan single-run:
npm test -- --watch=false
──────
📦 Build Production

npm run build

Hasil build akan tersimpan di direktori dist/.
──────
✨ Fitur Utama

• Autentikasi & Guard: Proteksi route dengan session state di LocalStorage.
• Employee List: Multi-parameter search (aturan AND), 3-state sorting (Ascending -> Descending -> Default/Unsorted), pagination dengan selector page size.
• State Preservation: Parameter pencarian, filter, sort, dan pagination tidak hilang saat kembali dari Detail/Add/Edit.
• Add / Edit Employee: Reactive Forms dengan validasi lengkap (wajib isi, email valid, birth date <= hari ini, basic salary positif, searchable group dropdown, distinct status).
• Detail Employee: Tampilan detail terstruktur dengan format mata uang Rupiah (Rp. xx.xxx,xx).