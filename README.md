# Rescue Atlas
Fotogrametri non-topografi · Simulasi evakuasi kendaraan, Walterboro, 7 November 2015

## Menayangkan di GitHub Pages
1. Ekstrak ZIP. Buka [github.com/new](https://github.com/new) dan buat repositori rescue-ar. Untuk GitHub Free gunakan repositori publik jika izin publikasi aset sudah sesuai.
2. Pilih **uploading an existing file** atau **Add file → Upload files**. Seret ISI folder rescue-ar, termasuk folder assets. Commit ke main. Pastikan index.html sejajar dengan assets di halaman awal repositori.
3. Masuk ke **Settings → Pages → Build and deployment → Deploy from a branch**. Pilih main dan /(root), lalu Save.
4. Setelah penerbitan selesai, buka **Visit site**. Alamat umumnya https://NAMA-AKUN.github.io/rescue-ar/ . Kirim tautan itu ke HP. Tidak ada kunci API, server backend, npm atau layanan AR tambahan.
5. Buka langsung di Chrome Android atau Safari iPhone yang mendukung AR. Tunggu model muncul. Tekan Buka AR dan izinkan kamera. Arahkan ke meja bertekstur dengan penerangan cukup. Gunakan dua jari untuk menyesuaikan ukuran bila didukung.

Dokumentasi [Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) dan [model-viewer](https://modelviewer.dev/examples/augmentedreality/).

## Uji sebelum presentasi
- Desktop dan HP dapat dipakai untuk analisis 3D. Pilih 01 sampai 05 bergantian. Gunakan Perspektif, Samping, Atas. Tekan × atau ↺ untuk kembali ke tampilan umum dengan horizon datar dan kamera menunduk 25 derajat. Klik foto untuk melihat bingkai lengkap.
- Uji AOI 03 dan 04. Periksa apakah titik berada di kap SUV putih dan atap sedan gelap. Ganti ke foto kedua lalu ubah satu skor. Total harus berubah sesuai bobot. Gunakan Pulihkan skor ini untuk membatalkan perubahan pada tabel aktif.
- Buka Rekap dan unduh CSV. Ada 85 baris data. Total diulang untuk setiap komponen dalam kelompok yang sama. Jangan menjumlahkan kolom total. Pilih pemisah titik koma saat mengimpor ke Excel.
- Perubahan disimpan di localStorage per peramban dan alamat bila tersedia. Ekspor CSV sebelum pindah perangkat. Untuk mengubah nilai awal bagi semua pengunjung, edit areas di app.js lalu terbitkan ulang. Ganti versi key agar data lama tidak menggantikan perubahan.
- Mode WebXR menyediakan panel ringkas pada perangkat yang mendukung overlay HTML. Scene Viewer dan Quick Look membuka miniatur di aplikasi bawaan dan dapat menyembunyikan tombol HTML. Kembali ke halaman utama untuk mengedit nilai. Kamera di AR mengikuti gerak HP. Animasi fokus otomatis dan reset berlaku dalam penampil 3D.
- Uji di HP target sebelum kelas. Apabila AR gagal, buka tautan di peramban utama, cek HTTPS, izin kamera, dukungan AR, dan koneksi. Apabila halaman 404, cek lokasi index.html dan status Pages. Jika model gagal dimuat, pastikan assets/scene.glb dapat diakses dan WebGL aktif. Daftar foto serta tabel masih bisa digunakan.
- Cadangan laptop terpisah Rescue-Atlas-Offline.html dapat dibuka langsung melalui Chrome atau Edge. Untuk menjalankan folder kode di komputer dengan Python, gunakan python -m http.server 8000 dari folder ini lalu buka http://localhost:8000.

## Dasar penilaian
Setiap AOI memuat dua foto dan satu evaluasi rekonstruksi. Angka awal merupakan usulan hasil interpretasi visual terbatas, perlu dicek ulang oleh mahasiswa sebelum dilaporkan. Rubrik dirancang untuk latihan kelas. Tidak ada deteksi kerusakan otomatis, pengukuran akurasi atau inferensi penyebab kecelakaan.

**Keterlihatan** dinilai per foto pada kendaraan yang disebut di panel. Skor 0 bila komponen tak terlihat, 1 bila sebagian, 2 bila komponen jelas dikenali. Pintu dan bagian bawah diberi 20% untuk menekankan pengaruh susunan kendaraan terhadap dua bidang yang sering tertutup. Roda, atap, kaca depan dan bagian depan masing-masing 15%. Bagian depan merujuk pada kap dan fasia. Beda bingkai dan arah foto dapat mengubah skor. Rotasi model tidak mengubah hasil foto.

**Kesesuaian rekonstruksi** dilihat dari kedua foto dan berbagai arah model. Beri 0 bila tidak sesuai, 1 bila sebagian sesuai, 2 bila jelas sesuai. Masing-masing 20% untuk bentuk umum, detail tekstur, keterpisahan batas antarobjek, kontinuitas permukaan tampak, dan ketiadaan distorsi. Periksa bagian yang dapat dilihat pada data acuan saja. Apabila bukti tidak cukup untuk suatu kriteria, tunda pelaporan total dan catat keterbatasannya. Nilai ini tidak menyatakan persentase luas mesh yang utuh.

Kontribusi = bobot × skor / 2. Jumlahkan per tabel sampai maksimum 100%. Contoh AOI 01 foto pertama menghasilkan 42,5% dari 15 + 10 + 0 + 0 + 10 + 7,5. Untuk meningkatkan keterulangan, mintalah dua pengamat menilai foto yang sama secara terpisah dan bandingkan CSV per komponen.

## Susunan berkas dan kredit
- index.html mengatur tampilan, style.css mengatur warna dan ukuran. app.js memuat judul objek, posisi, sudut, bobot, skor, ekspor CSV dan perilaku kamera. viewer.js adalah distribusi lokal Google model-viewer 4.0.0 dari https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js . Pertahankan pemberitahuan lisensi dalam berkas dan LICENSE-viewer.txt.
- assets/scene.glb dibuat dari tingkat detail menengah Tiled_model.tls pengguna. Sebanyak 131.596 segitiga dengan tekstur JPEG tertanam. Sumbu tinggi diubah ke Y, model dipusatkan dan diperkecil menjadi sekitar 60 cm lebar virtual. Ukuran miniatur bukan ukuran lapangan. GLB unggahan awal tidak memuat tekstur. Mengganti model memerlukan kalibrasi ulang posisi dan sudut.
- assets/11.jpg mewakili DJI_0011.JPG dan seterusnya. Sepuluh foto diperkecil dari [contoh PIX4D Forensic](https://data.pix4d.com/misc/example_datasets/example_forensic.zip), dokumentasi SkyView Aerial Solutions. Konteks [A H.O.T. Class for Vehicle Extrication](https://www.pix4d.com/blog/an-h-o-t-class-for-vehicle-extrication/). Hak foto tetap pada pemilik masing-masing. Periksa ketentuan penggunaan dan distribusi publik sebelum memublikasikan ulang.
