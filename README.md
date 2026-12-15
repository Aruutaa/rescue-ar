# Rescue Atlas · Identifikasi Area Pemeriksaan Kendaraan untuk Evakuasi Kecelakaan
Fotogrametri non-topografi · Simulasi evakuasi kendaraan, Walterboro, 7 November 2015

## Menayangkan di GitHub Pages
1. Ekstrak ZIP. Buka [github.com/new](https://github.com/new) dan buat repositori rescue-ar. Untuk GitHub Free gunakan repositori publik jika izin publikasi aset sudah sesuai.
2. Pilih **uploading an existing file** atau **Add file → Upload files**. Seret ISI folder atlas-v4, termasuk folder assets. Commit ke main. Pastikan index.html sejajar dengan assets di halaman awal repositori.
3. Masuk ke **Settings → Pages → Build and deployment → Deploy from a branch**. Pilih main dan /(root), lalu Save.
4. Setelah penerbitan selesai, buka **Visit site**. Alamat umumnya https://NAMA-AKUN.github.io/rescue-ar/ . Kirim tautan itu ke HP. Tidak ada kunci API, server backend, npm atau layanan AR tambahan.
5. Buka langsung di Chrome Android atau Safari iPhone yang mendukung AR. Tunggu model muncul. Tekan AR dan izinkan kamera. Arahkan ke meja bertekstur dengan penerangan cukup. Gunakan dua jari untuk menyesuaikan ukuran bila didukung.

Dokumentasi [Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) dan [model-viewer](https://modelviewer.dev/examples/augmentedreality/).

## Alur pembuatan AR
Foto dari berbagai arah → Align Photos di Agisoft → peta kedalaman → model bertekstur → konversi tingkat detail terpilih dari TLS ke GLB → lima titik interaktif dengan JavaScript dan model-viewer → halaman HTTPS → AR pada perangkat kompatibel.

## Keterlihatan foto
Foto yang dipilih menentukan nilai. Menggeser model tidak mengubah penilaian foto. Nilai per komponen berasal dari interpretasi visual pada foto utuh. Klik Perbesar untuk memeriksa foto. Pintu dan kolong masing-masing berbobot 20%, empat komponen lainnya 15%. Nilai penuh untuk jelas, setengah untuk sebagian dan nol untuk tidak tampak. Rubrik ini usulan praktikum. Kesesuaian foto dengan lapangan memiliki lembar tersendiri.

Pada sedan miring, foto samping menunjukkan atap dan sebagian pintu sehingga mendapat 15 + 10 = 25%. Foto atas juga menampilkan kaca depan dan sebagian kap sehingga mendapat 25 + 15 + 7,5 = 47,5%. Kolong tetap tertutup pada keduanya. Peningkatan skor tidak mengonfirmasi kestabilan kendaraan.

## Alur demonstrasi
1. Buka Kasus. Jelaskan bahwa kendaraan sengaja ditata untuk latihan. Lokasi awal direkonstruksi di Agisoft Metashape agar dapat diperiksa kembali setelah susunannya berubah.
2. Pilih SUV putih. Penanda kuning berada di dekat pilar depan. Foto serong memperlihatkan sisi pintu. Foto atas memperjelas hubungan atap dengan sedan. Klik foto untuk melihat bingkai utuh.
3. Pilih sedan miring dari panel SUV. Keduanya menggambarkan satu susunan. Pemeriksaan SUV berfokus pada ruang kepala, sedangkan pemeriksaan sedan berfokus pada kestabilan tumpukan.
4. Bandingkan dengan mobil terbalik, pintu mobil biru di dalam bak dan sedan di bawah SUV perak. Setiap penghalang mengubah area yang perlu diperiksa. Nomor pada model hanya penanda kendaraan.
5. Buka Kesimpulan. Data tidak mencakup korban, kekuatan struktur, beban pada tumpuan, atau pengukuran celah. Penanda berupa proyeksi lokasi pada model, bukan titik kontak terukur. Sudut kamera 3D mendekati arah pengamatan, tanpa kalibrasi terhadap kamera asli. Titik dapat berada di balik permukaan lain saat model diputar.

## Verifikasi terpisah
Buka verifikasi.html dari folder yang sama dengan assets. Lembar ini hanya untuk pencocokan dengan catatan lapangan independen dari waktu dan susunan yang sama. Tanpa bukti tersebut, biarkan status belum terverifikasi. Tiga ciri berbobot sama per kendaraan. Ini rubrik usulan praktikum. Nilai tidak menentukan keamanan, jalur masuk, prioritas korban, atau akurasi geometri. Simpan PDF sebelum menutup halaman. Jangan unggah catatan lapangan pribadi ke repositori.

## Penggunaan
- Buka Rescue-Atlas-v4-Offline.html sebagai cadangan 3D di laptop. Berkas ini tersedia terpisah. Untuk menguji folder kode, gunakan python -m http.server 8000 dari dalam folder dan buka http://localhost:8000.
- Mode AR memerlukan HTTPS serta perangkat kompatibel. Panel ringkas tersedia pada WebXR dengan overlay HTML. Penampil asli Scene Viewer atau Quick Look dapat hanya menampilkan miniatur. Kembali ke web untuk informasi pemeriksaan. Kamera ponsel menentukan sudut AR. Animasi kamera dan tombol kembali berlaku untuk penampil 3D.
- Jika versi lama masih muncul sesudah penggantian file di GitHub, pastikan publikasi selesai dan muat ulang tanpa cache.

## Rujukan
- [Pedoman operasi pemadam, bagian 2.8 tentang kestabilan kendaraan](https://apps.usfa.fema.gov/pdf/efop/efo44503.pdf#page=161)
- [Konsensus klinis tentang penanganan korban terjebak](https://doi.org/10.1186/s13049-025-01449-5)

## Susunan berkas dan kredit
- index.html mengatur tampilan, style.css mengatur warna dan ukuran. app.js memuat judul objek, posisi, sudut, uraian area pemeriksaan, perhitungan keterlihatan dan perilaku kamera. viewer.js adalah distribusi lokal Google model-viewer 4.0.0 dari https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js . Pertahankan pemberitahuan lisensi dalam berkas dan LICENSE-viewer.txt.
- assets/scene.glb dibuat dari tingkat detail menengah Tiled_model.tls pengguna. Sebanyak 131.596 segitiga dengan tekstur JPEG tertanam. Sumbu tinggi diubah ke Y, model dipusatkan dan diperkecil menjadi sekitar 60 cm lebar virtual. Ukuran miniatur bukan ukuran lapangan. GLB unggahan awal tidak memuat tekstur. Mengganti model memerlukan kalibrasi ulang posisi dan sudut.
- assets/11.jpg mewakili DJI_0011.JPG dan seterusnya. Sepuluh foto diperkecil dari [contoh PIX4D Forensic](https://data.pix4d.com/misc/example_datasets/example_forensic.zip), dokumentasi SkyView Aerial Solutions. Konteks [A H.O.T. Class for Vehicle Extrication](https://www.pix4d.com/blog/an-h-o-t-class-for-vehicle-extrication/). Hak foto tetap pada pemilik masing-masing. Periksa ketentuan penggunaan dan distribusi publik sebelum memublikasikan ulang.
