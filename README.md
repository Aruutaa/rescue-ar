# Rescue Atlas
Fotogrametri non-topografi · Simulasi evakuasi kendaraan, Walterboro, 7 November 2015

## Menayangkan di GitHub Pages
1. Ekstrak ZIP. Buka [github.com/new](https://github.com/new) dan buat repositori rescue-ar. Untuk GitHub Free gunakan repositori publik jika izin publikasi aset sudah sesuai.
2. Pilih **uploading an existing file** atau **Add file → Upload files**. Seret ISI folder atlas-v2, termasuk folder assets. Commit ke main. Pastikan index.html sejajar dengan assets di halaman awal repositori.
3. Masuk ke **Settings → Pages → Build and deployment → Deploy from a branch**. Pilih main dan /(root), lalu Save.
4. Setelah penerbitan selesai, buka **Visit site**. Alamat umumnya https://NAMA-AKUN.github.io/rescue-ar/ . Kirim tautan itu ke HP. Tidak ada kunci API, server backend, npm atau layanan AR tambahan.
5. Buka langsung di Chrome Android atau Safari iPhone yang mendukung AR. Tunggu model muncul. Tekan AR dan izinkan kamera. Arahkan ke meja bertekstur dengan penerangan cukup. Gunakan dua jari untuk menyesuaikan ukuran bila didukung.

Dokumentasi [Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) dan [model-viewer](https://modelviewer.dev/examples/augmentedreality/).

## Demonstrasi saat UAS
1. Buka Tujuan untuk memperkenalkan kasus dan metode. Fokusnya adalah hubungan antarkendaraan yang tidak mudah dibaca dari satu foto. 
2. Pilih titik 03. Foto 0017 memperlihatkan dua roda dan pintu SUV. Pada foto 0051, hilangnya informasi roda mengurangi 15 poin dan pintu yang hanya terlihat sebagian mengurangi 10 poin. Nilainya berubah dari 72,5% menjadi 47,5%.
3. Pilih titik 04 untuk membahas pasangan kendaraan tersebut. Dari atas, posisi sedan terhadap atap SUV lebih jelas. Pada revisi ini, kaca belakang di foto 0023 tidak dihitung sebagai kaca depan. Kaca depan di foto 0053 dapat dikenali dengan jelas. Skor keduanya menjadi 25% dan 47,5%.
4. Pilih titik 01 untuk menunjukkan mengapa dua foto dengan skor sama dapat memberi informasi yang berbeda. Foto kolong tidak menggantikan tampak pintu. Titik 02 dan 05 menunjukkan keterbatasan akibat bak dan tumpukan.
5. Buka Kesimpulan dan pilih foto atau nama untuk kembali ke kendaraan. Rekomendasi menyebut area pemeriksaan visual. Penentuan jalur, stabilitas kendaraan dan keamanan akses memerlukan penilaian langsung petugas.
6. Untuk mempertanggungjawabkan nilai, buka Asal nilai atau Kesesuaian model. Tabel lengkap tersedia melalui Kesimpulan → Data penilaian → Unduh data CSV. Pilih pemisah titik koma. Setiap total diulang per kriteria dan tidak dijumlahkan lagi.

## Pengujian
- Jalankan Rescue-Atlas-v2-Offline.html langsung di Chrome atau Edge sebagai cadangan presentasi 3D. Untuk menguji isi folder lewat HTTP, jalankan python -m http.server 8000 di dalam folder dan kunjungi http://localhost:8000.
- Foto di panel dan sudut kamera 3D dapat dipilih secara terpisah. Foto dapat diperbesar. Tutup dengan × atau gunakan ↺ untuk kembali ke tampilan umum. Pastikan model muncul dan nomor 01–05 bisa dipilih.
- AR memerlukan halaman HTTPS dan perangkat kompatibel. WebXR dapat menampilkan panel ringkas. Scene Viewer dan Quick Look dapat menyembunyikan elemen halaman. Kembali ke halaman web untuk analisis lengkap. Kamera AR mengikuti gerak HP. Siapkan versi 3D jika mode kamera tidak tersedia.

## Dasar penilaian
Setiap AOI memuat dua foto dan satu evaluasi rekonstruksi. Nilai tetap pada tampilan presentasi agar teks penjelasan dan skor selalu konsisten. Angka adalah interpretasi visual yang perlu ditinjau sebelum dilaporkan. Perubahan nilai di app.js perlu disertai penyesuaian alasan, kesimpulan, dan dokumentasi. Rubrik dirancang untuk latihan kelas. Tidak ada deteksi kerusakan otomatis, pengukuran akurasi atau inferensi penyebab kecelakaan.

**Keterlihatan** dinilai per foto pada kendaraan yang disebut di panel. Skor 0 bila komponen tak terlihat, 1 bila sebagian, 2 bila komponen jelas dikenali. Pintu dan bagian bawah diberi 20% untuk menekankan pengaruh susunan kendaraan terhadap dua bidang yang sering tertutup. Roda, atap, kaca depan dan bagian depan masing-masing 15%. Bagian depan merujuk pada kap dan fasia. Beda bingkai dan arah foto dapat mengubah skor. Rotasi model tidak mengubah hasil foto.

**Kesesuaian rekonstruksi** dilihat dari kedua foto dan berbagai arah model. Beri 0 bila tidak sesuai, 1 bila sebagian sesuai, 2 bila jelas sesuai. Masing-masing 20% untuk bentuk umum, detail tekstur, keterpisahan batas antarobjek, kontinuitas permukaan tampak, dan ketiadaan distorsi. Periksa bagian yang dapat dilihat pada data acuan saja. Apabila bukti tidak cukup untuk suatu kriteria, tunda pelaporan total dan catat keterbatasannya. Nilai ini tidak menyatakan persentase luas mesh yang utuh.

Kontribusi = bobot × skor / 2. Jumlahkan per tabel sampai maksimum 100%. Contoh titik 01 foto pertama menghasilkan 42,5% dari 15 + 10 + 0 + 0 + 10 + 7,5. Untuk meningkatkan keterulangan, mintalah dua pengamat menilai foto yang sama secara terpisah dan bandingkan CSV per komponen.

## Susunan berkas dan kredit
- index.html mengatur tampilan, style.css mengatur warna dan ukuran. app.js memuat judul objek, posisi, sudut, bobot, skor, ekspor CSV dan perilaku kamera. viewer.js adalah distribusi lokal Google model-viewer 4.0.0 dari https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js . Pertahankan pemberitahuan lisensi dalam berkas dan LICENSE-viewer.txt.
- assets/scene.glb dibuat dari tingkat detail menengah Tiled_model.tls pengguna. Sebanyak 131.596 segitiga dengan tekstur JPEG tertanam. Sumbu tinggi diubah ke Y, model dipusatkan dan diperkecil menjadi sekitar 60 cm lebar virtual. Ukuran miniatur bukan ukuran lapangan. GLB unggahan awal tidak memuat tekstur. Mengganti model memerlukan kalibrasi ulang posisi dan sudut.
- assets/11.jpg mewakili DJI_0011.JPG dan seterusnya. Sepuluh foto diperkecil dari [contoh PIX4D Forensic](https://data.pix4d.com/misc/example_datasets/example_forensic.zip), dokumentasi SkyView Aerial Solutions. Konteks [A H.O.T. Class for Vehicle Extrication](https://www.pix4d.com/blog/an-h-o-t-class-for-vehicle-extrication/). Hak foto tetap pada pemilik masing-masing. Periksa ketentuan penggunaan dan distribusi publik sebelum memublikasikan ulang.
