"use strict";
// Koordinat lokal diubah ke satuan miniatur saat ditampilkan.
// Urutan setiap skor mengikuti urutan labels. Nilai awal adalah interpretasi visual.
const areas = [
  {
    name: "Mobil terbalik",
    point: [-5.8, 1.32, 5.7],
    angle: -46,
    photos: [11, 46],
    text: "Roda menghadap ke atas. Foto kedua memperlihatkan bidang bawah lebih luas. Atap bersentuhan dengan tanah sehingga bentuknya tidak dapat diperiksa.",
    check:
      "Bandingkan batas roda dan lantai kendaraan. Jangan hitung atap yang tersembunyi sebagai lubang mesh.",
    scores: [
      [2, 1, 0, 0, 1, 1],
      [2, 0, 0, 0, 2, 1],
      [2, 1, 1, 1, 1],
    ],
  },
  {
    name: "Mobil biru di bak",
    point: [-4.25, 2.79, 3.1],
    angle: 157,
    photos: [4, 38],
    text: "Bagian depan mobil berada di atas tepi bak. Dinding bak membatasi pandangan ke bagian bawah. Foto kedua membantu mengenali bidang atap.",
    check:
      "Periksa sambungan visual antara kap, kaca depan dan sisi bak. Bagian di dalam bak sulit dipisahkan.",
    scores: [
      [0, 1, 0, 2, 0, 2],
      [0, 1, 1, 2, 0, 2],
      [2, 1, 1, 1, 1],
    ],
  },
  {
    name: "SUV putih",
    point: [3, 1.29, 6.5],
    angle: -8,
    photos: [17, 51],
    text: "Bentuk kap dan bagian depan terlihat dari sisi terbuka. Sedan miring menutupi sebagian atap. Telusuri batas kedua kendaraan lewat sudut atas.",
    check:
      "Periksa kontur kap dan pilar kaca. Tepi bagian depan yang kasar perlu dibandingkan dengan kerusakan yang juga tampak pada foto.",
    scores: [
      [2, 2, 1, 2, 0, 2],
      [0, 1, 1, 2, 0, 2],
      [2, 1, 1, 1, 1],
    ],
  },
  {
    name: "Sedan miring",
    point: [2.25, 2.7, 4.5],
    angle: 57,
    photos: [23, 53],
    text: "Sedan gelap berada melintang di atas SUV putih. Atap dan kaca belakang terlihat dari atas. Kaca belakang dibedakan dari kaca depan pada penilaian.",
    check:
      "Amati garis atap dan batas pintu pada sisi yang terbuka. Kontak dengan SUV menyulitkan penelusuran tepi bawah.",
    scores: [
      [0, 1, 2, 1, 0, 0],
      [0, 1, 2, 1, 0, 1],
      [2, 1, 1, 1, 1],
    ],
  },
  {
    name: "Sedan di bawah SUV",
    point: [3.65, 1.04, -1.32],
    angle: 146,
    photos: [30, 58],
    text: "SUV perak menutupi bagian kabin sedan. Kap depan sedan tetap terlihat dari sisi luar. Gunakan tampak samping untuk memisahkan kedua badan kendaraan.",
    check:
      "Bandingkan bentuk kap dan roda depan. Batas kaca dan atap tertutup kendaraan di atasnya.",
    scores: [
      [1, 1, 0, 1, 0, 2],
      [0, 1, 0, 1, 0, 2],
      [1, 1, 1, 1, 1],
    ],
  },
];
const labels = [
  ["Roda", "Pintu", "Atap", "Kaca depan", "Bagian bawah", "Bagian depan"],
  [
    "Bentuk umum",
    "Detail tekstur",
    "Batas objek",
    "Kontinuitas mesh",
    "Bebas distorsi",
  ],
];
const weights = [
  [15, 20, 15, 15, 20, 15],
  [20, 20, 20, 20, 20],
];
const $ = (id) => document.getElementById(id),
  scene = $("scene"),
  panel = $("panel"),
  dlg = $("dialog");
let selected = -1,
  photo = 0,
  mode = 0,
  view = 0,
  ready = false,
  xr = false;
const id = (n) => String(n + 1).padStart(2, "0"),
  filename = (n) => "DJI_" + String(n).padStart(4, "0") + ".JPG";
const src = (n) => "assets/" + n + ".jpg",
  point = (coords) => coords.map((n) => n * 0.024 + "m").join(" ");
const key = "rescue-atlas-v1",
  original = areas.map((a) => a.scores);
let scores = JSON.parse(JSON.stringify(original));
try {
  const v = JSON.parse(localStorage.getItem(key));
  if (
    v &&
    original.every((a, i) =>
      a.every(
        (r, k) =>
          v[i]?.[k]?.length === r.length &&
          r.every((_, j) => [0, 1, 2].includes(v[i][k][j])),
      ),
    )
  )
    scores = v;
} catch {}
const total = (i, k) =>
  scores[i][k].reduce((sum, v, j) => sum + (v * weights[+(k === 2)][j]) / 2, 0);
const pct = (v) => String(v).replace(".", ",") + "%";
const button = (action, title, cls = "") =>
  '<button class="' +
  cls +
  '" data-act="' +
  action +
  '">' +
  title +
  "</button>";
const pins = areas.map((a, i) => {
  const el = document.createElement("button");
  el.className = "pin";
  el.slot = "hotspot-" + i;
  el.dataset.position = point(a.point);
  el.dataset.index = i;
  el.style.setProperty(
    "--lift",
    ["-25px", "-45px", "-24px", "-39px", "-65px"][i],
  );
  el.textContent = id(i);
  el.setAttribute("aria-label", a.name);
  scene.append(el);
  return el;
});
function camera(k) {
  view = k;
  const a = areas[selected],
    angle = a ? a.angle : 0;
  const target = a
    ? selected === 1
      ? [-4.1, 1.65, 3.6]
      : [a.point[0], Math.max(1, a.point[1] - 0.45), a.point[2]]
    : [0.5, 1.1, 1.5];
  scene.cameraTarget = point(target);
  scene.cameraOrbit =
    [angle, angle + 85, 0][k] +
    "deg " +
    [a ? 63 : 65, 75, 1][k] +
    "deg " +
    (a ? 0.38 : 1.01) +
    "m";
  document
    .querySelectorAll("[data-cam]")
    .forEach((b, j) => b.classList.toggle("active", j === k));
}
function home() {
  $("stage").classList.remove("focus");
  selected = -1;
  photo = mode = 0;
  camera(0);
  pins.forEach((p) => {
    p.hidden = false;
    p.classList.remove("selected");
  });
  panel.innerHTML =
    "<small>INDEKS OBJEK &nbsp; / &nbsp; 05</small><h2>Titik pengamatan</h2><p>Pilih nomor pada model atau kendaraan di bawah untuk membandingkan foto dan hasil rekonstruksi.</p>" +
    areas
      .map(
        (a, i) =>
          '<button class="item" data-index="' +
          i +
          '"><img alt="" src="' +
          src(a.photos[0]) +
          '"><span><small>AOI ' +
          id(i) +
          "</small><b>" +
          a.name +
          "</b></span><em>›</em></button>",
      )
      .join("") +
    '<div class="note"><b>Panduan penilaian</b><br>Skor awal berasal dari pengamatan visual. Pilih foto untuk memeriksa bobot dan mengubah skor. Buka Rekap untuk mengunduh hasil.</div>';
  panel.scrollTop = 0;
  updateXR();
}
function choose(i) {
  $("stage").classList.add("focus");
  selected = i;
  photo = mode = 0;
  camera(0);
  pins.forEach((p, j) => {
    p.hidden = i !== j;
    p.classList.toggle("selected", i === j);
  });
  detail();
  panel.scrollTop = 0;
}
function detail() {
  const a = areas[selected],
    n = a.photos[photo];
  panel.innerHTML =
    '<div class="spread"><small>AOI ' +
    id(selected) +
    ' / 05</small><button class="close" data-act="reset" aria-label="Tutup analisis">×</button></div><h2>' +
    a.name +
    "</h2><p>" +
    a.text +
    "</p>" +
    '<figure><button data-act="enlarge" aria-label="Perbesar foto"><img alt="' +
    a.name +
    '" src="' +
    src(n) +
    '"></button><figcaption><span class="mono">' +
    filename(n) +
    "</span>" +
    button("swap", photo ? "‹ Foto 1" : "Foto 2 ›") +
    "</figcaption></figure>" +
    '<div class="tabs">' +
    button("visible", "Keterlihatan", mode ? "" : "active") +
    button("mesh", "Rekonstruksi", mode ? "active" : "") +
    '</div><div id="assessment"></div>';
  assess();
  updateXR();
}
function assess() {
  const i = selected,
    k = mode ? 2 : photo,
    a = areas[i],
    r = scores[i][k];
  $("assessment").innerHTML =
    '<div class="spread"><b>' +
    (mode ? "Model vs. dua foto" : "Foto " + (photo + 1) + " dari 2") +
    "</b><output>" +
    pct(total(i, k)) +
    '</output></div><meter min="0" max="100" value="' +
    total(i, k) +
    '"></meter><p>' +
    (mode
      ? a.check
      : "Skor mengikuti foto terpilih. Rotasi kamera hanya mengubah sudut inspeksi.") +
    "</p>" +
    "<table><tr><th>Komponen</th><th>Bobot</th><th>Skor</th><th>Nilai</th></tr>" +
    labels[mode]
      .map(
        (label, j) =>
          "<tr><td>" +
          label +
          "</td><td>" +
          weights[mode][j] +
          '%</td><td><select aria-label="' +
          label +
          '" data-score="' +
          j +
          '">' +
          [0, 1, 2]
            .map(
              (v) =>
                "<option " +
                (v === r[j] ? "selected" : "") +
                ">" +
                v +
                "</option>",
            )
            .join("") +
          "</select></td><td>" +
          pct((weights[mode][j] * r[j]) / 2) +
          "</td></tr>",
      )
      .join("") +
    "</table>" +
    '<div class="note">' +
    (mode
      ? "0 = buruk, 1 = sebagian sesuai, 2 = sesuai pada area yang terlihat."
      : "0 = tidak terlihat, 1 = sebagian, 2 = jelas.") +
    "<br>Nilai = bobot × skor / 2. Bobot usulan praktikum. " +
    (String(r) === String(original[i][k])
      ? "Skor awal."
      : "Skor telah diubah.") +
    "</div>" +
    button("restore", "Pulihkan skor ini") +
    button("reset", "Tutup", "primary");
}
function updateXR() {
  const a = areas[selected];
  $("xr").innerHTML = a
    ? '<div class="spread"><b>' +
      a.name +
      "</b>" +
      button("reset", "Tutup") +
      '</div><div class="row"><img width="100" src="' +
      src(a.photos[photo]) +
      '"><span>' +
      filename(a.photos[photo]) +
      "<br>Visual " +
      pct(total(selected, photo)) +
      " · Model " +
      pct(total(selected, 2)) +
      "</span></div><p>" +
      a.text +
      "</p>" +
      button("swap", "Ganti foto")
    : "Pilih nomor objek untuk membuka informasi.";
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(scores));
  } catch {
    $("status").textContent =
      "Penyimpanan dibatasi. Ekspor CSV sebelum keluar.";
  }
  assess();
  updateXR();
}
function modal(html, photoMode = false) {
  dlg.className = photoMode ? "photo" : "";
  $("inner").innerHTML = html;
  dlg.showModal();
  dlg.scrollTop = 0;
}
function recap() {
  modal(
    "<small>RINGKASAN / 05 AOI</small><h2>Hasil pengamatan</h2><p>Keterlihatan setiap foto dan kesesuaian model terhadap pasangan foto dinilai terpisah.</p><table><tr><th>AOI</th><th>Foto 1</th><th>Foto 2</th><th>Model</th></tr>" +
      areas
        .map(
          (a, i) =>
            "<tr><td>" +
            id(i) +
            " · " +
            a.name +
            "</td>" +
            [0, 1, 2].map((k) => "<td>" + pct(total(i, k)) + "</td>").join("") +
            "</tr>",
        )
        .join("") +
      '</table><p class="note">Skor visual bersifat interpretatif. Perbedaan skor foto menunjukkan perubahan keterlihatan komponen dalam bingkai, bukan ukuran akurasi geometrik. Perubahan hanya tersimpan di peramban ini jika diizinkan.</p>' +
      button("csv", "Unduh CSV", "primary"),
  );
}
function csv() {
  const lines = [
    "AOI;Objek;Analisis;Foto;Komponen;Bobot (%);Skor awal;Skor sekarang;Nilai (%);Total (%)",
  ];
  areas.forEach((a, i) =>
    scores[i].forEach((r, k) =>
      r.forEach((v, j) => {
        const m = +(k === 2),
          w = weights[m][j];
        lines.push(
          [
            id(i),
            a.name,
            m ? "Rekonstruksi" : "Keterlihatan",
            m ? a.photos.map(filename).join(" + ") : filename(a.photos[k]),
            labels[m][j],
            w,
            original[i][k][j],
            v,
            String((v * w) / 2).replace(".", ","),
            String(total(i, k)).replace(".", ","),
          ].join(";"),
        );
      }),
    ),
  );
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob(["\ufeff" + lines.join("\r\n")], {
      type: "text/csv;charset=utf-8",
    }),
  );
  link.download = "Rescue-Atlas.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}
function info() {
  modal(
    '<small>LATAR KASUS</small><h2>Latihan evakuasi kendaraan</h2><p>Lowcountry Fire & EMS Weekend · South Carolina, 7 November 2015</p><p>Kendaraan ditata untuk pelatihan penyelamatan. SkyView Aerial Solutions mendokumentasikan susunan awal sebelum latihan agar instruktur dapat meninjaunya kembali. Lima titik di sini mewakili objek pilihan. Data ini tidak menentukan penyebab kecelakaan.</p><h3>Data dan metode</h3><p>Model miniatur berasal dari tiled model Agisoft Metashape, 131.596 segitiga. Sepuluh foto DJI dari contoh Forensic PIX4D diperkecil untuk web. Sudut kamera merupakan pendekatan visual.</p><p>Bobot visual memberi porsi lebih besar pada pintu dan bagian bawah untuk menyoroti oklusi dalam latihan ini. Lima kriteria model berbobot sama. Skor awal merupakan interpretasi yang bisa disunting, bukan standar forensik. Area tersembunyi tidak otomatis dianggap cacat model.</p><a href="https://www.pix4d.com/blog/an-h-o-t-class-for-vehicle-extrication/" target="_blank" rel="noopener">Artikel PIX4D ↗</a> · <a href="https://support.pix4d.com/hc/en-us/articles/360000235126" target="_blank" rel="noopener">Dataset ↗</a>',
  );
}
function arHelp() {
  modal(
    "<h2>Melihat miniatur di meja</h2><p>Buka tautan HTTPS di Chrome Android yang mendukung AR atau Safari iPhone. Izinkan kamera dan arahkan ke permukaan datar yang terang.</p><p>Perangkat ini belum dapat membuka AR. Semua foto, skor dan sudut pandang tetap tersedia dalam mode 3D. Pada penampil AR bawaan ponsel, kembali ke halaman ini untuk analisis lengkap.</p>" +
      button("dismiss", "Kembali", "primary"),
  );
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.index !== undefined) return choose(+b.dataset.index);
  if (b.dataset.cam !== undefined) return camera(+b.dataset.cam);
  switch (b.dataset.act) {
    case "reset":
      home();
      break;
    case "swap":
      photo = 1 - photo;
      detail();
      break;
    case "mesh":
    case "visible":
      mode = +(b.dataset.act === "mesh");
      detail();
      break;
    case "restore": {
      const k = mode ? 2 : photo;
      scores[selected][k] = original[selected][k].slice();
      save();
      break;
    }
    case "dismiss":
      dlg.close();
      break;
    case "info":
      info();
      break;
    case "recap":
      recap();
      break;
    case "csv":
      csv();
      break;
    case "enlarge": {
      const n = areas[selected].photos[photo];
      modal(
        "<small>" +
          filename(n) +
          ' · PIX4D / SKYVIEW</small><img alt="Foto acuan penuh" src="' +
          src(n) +
          '">',
        true,
      );
      break;
    }
    case "ar":
      if (!ready || !scene.canActivateAR || location.protocol === "file:")
        arHelp();
      else
        try {
          await scene.activateAR();
        } catch {
          arHelp();
        }
      break;
  }
});
document.addEventListener("change", (e) => {
  if (e.target.dataset.score !== undefined) {
    const j = +e.target.dataset.score;
    scores[selected][mode ? 2 : photo][j] = +e.target.value;
    save();
    document
      .querySelector('[data-score="' + j + '"]')
      .focus({ preventScroll: true });
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !dlg.open && !xr) home();
});
scene.addEventListener("ar-status", (e) => {
  xr = ["session-started", "object-placed"].includes(e.detail.status);
  if (e.detail.status === "failed") arHelp();
  if (!xr) camera(view);
});
scene.addEventListener("load", () => {
  ready = true;
  $("stage").classList.remove("failed");
  $("status").textContent = "Geser untuk memutar · Cubit atau gulir untuk zoom";
  camera(view);
});
function fallback() {
  if (!ready) {
    $("stage").classList.add("failed");
    $("status").textContent =
      "3D belum termuat. Pilih foto di indeks atau muat ulang.";
  }
}
scene.addEventListener("error", fallback);
setTimeout(fallback, 30000);
home();
