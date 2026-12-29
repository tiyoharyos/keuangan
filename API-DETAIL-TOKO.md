# API Detail Toko

`GET /api/Content/toko_detail?slug=purwakarta&limit=50` (header `GC-KEY` seperti endpoint lain)

- Sukses: `200` `{ "status": true, "data": { ... } }`
- Slug tidak ada: `404` `{ "status": false, "message": "Toko tidak ditemukan" }`
- Contoh respons lengkap: `storeDetail.json`

| Field | Tipe | Wajib | Keterangan |
|---|---|---|---|
| id_store | int | ya | |
| slug | string | ya | unik, huruf kecil, dipakai di URL |
| name_store | string | ya | |
| kota | string | tidak | disiapkan; FE saat ini mengambil nama kota dari slug |
| alamat_store | string | ya | |
| lat, lng | number | ya | tanpa keduanya peta tidak tampil |
| link | string (URL) | tidak | Google Maps, tombol petunjuk arah |
| link_review | string (URL) | tidak | tulis ulasan Google |
| image | string | ya | nama file logo, di `upload/toko/icon/` |
| banner | string | tidak | `upload/toko/banner/`; kosong = pakai logo |
| gallery | string[] | tidak | `upload/toko/gallery/` |
| deskripsi | string | tidak | teks biasa, paragraf dipisah `\n` |
| whatsapp | string | ya | contoh `81958081778` (tanpa 0/62) |
| telepon, email, website | string | tidak | |
| jam_buka | string | tidak | `09:00 - 21:00`; SEO menganggap buka Senin-Minggu |
| instagram_url, facebook_url, tiktok_url | string | tidak | URL penuh |
| layanan | string[] | tidak | kosong = FE menampilkan daftar bawaan |
| fasilitas | string[] | tidak | kosong = FE menampilkan daftar bawaan |
| seo_title, seo_description | string | tidak | kosong = dibuat otomatis oleh FE |
| gtm_id, ga4_id, meta_pixel_id | string/null | tidak | disiapkan, belum dipasang di FE |
| rating.average | number | ya | dari **semua** ulasan toko ini; 0 kalau belum ada |
| rating.total | int | ya | |
| rating.breakdown | object | ya | jumlah per bintang, key "5" sampai "1" |
| reviews[] | array | ya | hanya ulasan toko ini, terbaru dulu, maks. `limit`; boleh `[]` |
| reviews[].id, customer_name, rating, created_at | | ya | rating 1-5, tanggal ISO 8601 |
| reviews[].comment, service_name | string | tidak | |
| toko_lain[] | array | tidak | maks. 8: id_store, slug, name_store, alamat_store, image |
