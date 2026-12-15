"use strict";
// Lokasi diukur pada permukaan model web. Titik awal memilih kendaraan.
// Titik fokus menunjukkan area pemeriksaan dari sudut serong.
const areas = [
  {
    name: "Mobil terbalik", point: [-5.8,1.32,5.7], mark: [-6.424,.537,6.003], angle: -46,
    photos: [11,46], titles: ["Sisi pintu","Kolong"],
    focus: "Tepi atap dan bingkai pintu",
    finding: "Atap berada di bawah, dekat tanah. Pada sisi yang membelakangi bak merah, bagian atas bingkai pintu hampir sejajar dengan tanah.",
    risk: "Jika atap tertekan ke dalam, ruang di sekitar kepala penghuni bisa menyempit. Foto kolong tidak memperlihatkan ruang tersebut.",
    access: "Sisi luar lebih terbuka daripada sisi yang bersebelahan dengan bak. Petugas perlu memastikan masih ada ruang di antara bingkai pintu, tanah dan penghuni.",
    summary: "Nilai ruang kepala di dekat atap yang menghadap tanah. Sisi tanpa bak memberi pandangan lebih terbuka ke bingkai pintu."
  },
  {
    name: "Mobil biru di dalam bak",point:[-4.25,2.79,3.1],mark:[-4.223,1.82,1.977],angle:157,
    photos:[4,38],titles:["Depan","Atas"],
    focus:"Ambang pintu dan bibir bak",
    finding:"Satu pintu tampak terbuka. Dinding bak menjulang di samping bodi dan menutupi bagian bawah bukaan pintu.",
    risk:"Penghuni mungkin dapat membuka pintu tetapi tetap terhalang saat keluar. Tinggi bibir bak terhadap lantai kabin menentukan ruang yang tersisa.",
    access:"Periksa celah antara pintu dan bak serta posisi mobil di dalam bak. Lebar bukaan yang bisa dilalui belum terlihat utuh.",
    summary:"Pintu yang terbuka belum menjamin ada ruang untuk keluar. Periksa selisih tinggi antara lantai kabin dan bibir bak."
  },
  {
    name:"SUV putih",point:[3,1.29,6.5],mark:[1.834,1.669,5.49],angle:-8,
    photos:[17,51],titles:["Sisi luar","Atas"],
    focus:"Pilar depan dan tepi atap SUV",
    finding:"Sedan melintang di atas SUV, dekat bagian atas kaca depan. Di sisi luar SUV, bingkai pintu depan terlihat lebih jelas.",
    risk:"Jika pilar atau atap bergeser ke dalam, ruang kepala penghuni kursi depan dapat berkurang. Kerusakan kap saja tidak menunjukkan kondisi kabin.",
    access:"Sisi pintu yang menjauhi sedan menjadi calon akses untuk dinilai petugas. Kelayakannya bergantung pada kestabilan kedua kendaraan dan kondisi bingkai pintu.",
    summary:"Periksa ruang di atas kursi depan dan bentuk pilar. Sisi pintu yang menjauhi sedan lebih terbuka untuk dinilai.",pair:3
  },
  {
    name:"Sedan miring",point:[2.25,2.7,4.5],mark:[2.553,1.978,5.385],angle:57,
    photos:[23,53],titles:["Sisi sedan","Atas"],
    focus:"Bagian bawah sedan di atas SUV",
    finding:"Ujung depan sedan berada lebih tinggi daripada belakangnya. Sebagian bodi bawah tampak bertumpu di dekat atap SUV putih.",
    risk:"Jika sedan bergeser, posisi penghuni di dalamnya dapat berubah dan ruang kabin SUV di bawahnya bisa ikut menyempit.",
    access:"Tim penyelamat perlu menilai kestabilan kedua kendaraan sebagai satu susunan. Foto tidak menunjukkan bagian mana yang benar-benar menahan beban.",
    summary:"Tinjau titik tumpu bersama SUV putih. Pergeseran satu kendaraan dapat memengaruhi penghuni keduanya.",pair:2
  },
  {
    name:"Sedan di bawah SUV",point:[3.65,1.04,-1.32],mark:[2.593,1.319,-.548],angle:146,
    photos:[30,58],titles:["Sisi kabin","Atas"],
    focus:"Atap kabin di bawah SUV perak",
    finding:"Kap sedan masih terlihat. SUV perak menutupi bagian atas kabin, tepat di belakang kaca depan.",
    risk:"Bentuk kap bisa tampak utuh meskipun ruang di atas kursi menyempit. Kedua foto tidak memperlihatkan jarak antara atap dan kepala penghuni.",
    access:"Periksa batas kaca depan, pilar dan bingkai pintu samping. Sebelum memilih akses, petugas perlu memastikan posisi SUV dan ruang yang tersisa di kabin.",
    summary:"Kap yang terlihat utuh bisa menutupi masalah di kabin. Periksa garis atap dan pilar di bawah SUV perak."
  }
];
const $ = (id) => document.getElementById(id),
  scene = $("scene"),
  panel = $("panel"),
  dlg = $("dialog");
let selected = -1,
  photo = 0,
  
  view = 0,
  ready = false,
  xr = false;
const id = (n) => String(n + 1).padStart(2, "0"),
  filename = (n) => "DJI_" + String(n).padStart(4, "0") + ".JPG";
const src = (n) => "assets/" + n + ".jpg",
  point = (coords) => coords.map((n) => n * 0.024 + "m").join(" ");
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
  el.setAttribute("aria-label", a.name);el.title=a.name;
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
    (a ? 0.34 : 1.01) +
    "m";
  document
    .querySelectorAll("[data-cam]")
    .forEach((b, j) => b.classList.toggle("active", j === k));
}
// Penanda fokus terpisah dari nomor indeks agar tidak menutupi area kabin.
const marks=areas.map((a,i)=>{
  const mark=document.createElement('span');
  mark.slot='hotspot-check-'+i;
  mark.className='target';
  mark.dataset.position=point(a.mark);
  mark.hidden=true;
  mark.title=a.focus;
  scene.append(mark);
  return mark;
});
function showMarkers(i){
  pins.forEach(p=>p.hidden=i!==-1);
  marks.forEach((p,j)=>p.hidden=i!==j);
}
function home(){
  $('stage').classList.remove('focus');
  selected=-1;photo=0;camera(0);showMarkers(-1);
  panel.innerHTML=`
    <small>SIMULASI EVAKUASI</small>
    <h2>Area pemeriksaan kendaraan</h2>
    <p>Di mana ruang penumpang mungkin menyempit? Sisi mana yang terhalang? Pilih kendaraan untuk melihat letaknya.</p>
    ${areas.map((a,i)=>`<button class="item" data-index="${i}">
      <img src="${src(a.photos[0])}" alt="">
      <span><b>${a.name}</b><span class="hint">${a.focus}</span></span><em>›</em>
    </button>`).join('')}
    <button class="primary wide" data-act="recap">Kesimpulan</button>`;
  panel.scrollTop=0;updateXR();
}
function choose(i){
  $('stage').classList.add('focus');
  selected=i;photo=0;camera(0);showMarkers(i);detail();panel.scrollTop=0;
}
function detail(){
  const a=areas[selected],n=a.photos[photo];
  panel.innerHTML=`
    <div class="spread"><small>${a.name.toUpperCase()}</small><button class="close" data-act="reset" aria-label="Kembali ke semua kendaraan">×</button></div>
    <h2 class="focus-title">${a.focus}</h2>
    <p>${a.finding}</p>
    <figure><button data-act="enlarge" aria-label="Perbesar foto ${filename(n)}"><img alt="${a.name}, ${a.titles[photo]}" src="${src(n)}"><span>Perbesar &nbsp; ⤢</span></button></figure>
    <div class="angles">${a.titles.map((v,j)=>`<button data-photo="${j}" aria-pressed="${photo===j}">${v}</button>`).join('')}</div>
    <h3>Risiko bagi penghuni</h3><p>${a.risk}</p>
    <h3>${selected===3?'Kestabilan tumpukan':'Akses ke kabin'}</h3><p>${a.access}</p>
    ${a.pair!==undefined?`<button class="pair" data-index="${a.pair}">Lihat dari sisi ${areas[a.pair].name.toLowerCase()} →</button>`:''}
    <button class="back" data-act="reset">← Semua kendaraan</button>`;
  updateXR();
}
function updateXR(){
  const a=areas[selected];
  $('xr').innerHTML=a?`<div class="spread"><small>${a.name.toUpperCase()}</small>${button('reset','Tutup')}</div>
    <h2>${a.focus}</h2><p>${a.finding}</p>
    <div class="row"><img alt="" width="110" src="${src(a.photos[photo])}">${button('swap','Ganti foto')}</div>
    <h3>Risiko bagi penghuni</h3><p>${a.risk}</p><p>${a.access}</p>`:'Pilih kendaraan pada model.';
}
function recap(){
  modal(`<small>KESIMPULAN</small>
    <h2>Apa yang perlu diperiksa lebih dulu?</h2>
    <p>Posisi kendaraan menentukan bagian kabin yang perlu diperiksa. Pada mobil terbalik, persoalannya ada di dekat tanah. Pada kendaraan bertumpuk, bagian yang paling sulit dilihat justru berada di atas kepala penghuni.</p>
    ${[0,1,2,3,4].map(i=>`<button class="result" data-index="${i}"><b>${areas[i].name} <em>›</em></b><span>${areas[i].summary}</span></button>`).join('')}
    <h3>Siapa yang dievakuasi lebih dulu?</h3>
    <p>Tim penyelamat menentukan prioritas dari bahaya di lokasi dan kondisi setiap korban. Dalam simulasi ini tidak ada data korban atau pengukuran kestabilan kendaraan. Model hanya menunjukkan lokasi yang perlu diperiksa.</p>`);
}
function info(){
  modal(`<small>WALTERBORO · CAROLINA SELATAN</small><h2>Identifikasi Area Pemeriksaan Kendaraan untuk Evakuasi Kecelakaan</h2>
    <p>Dalam latihan Lowcountry Fire & EMS Weekend pada 7 November 2015, kendaraan sengaja disusun terbalik, terhalang dan bertumpuk. SkyView Aerial Solutions memotret lokasi sebelum latihan dimulai.</p>
    <h3>Peran fotogrametri</h3><p>Agisoft Metashape merekonstruksi susunan kendaraan dari foto berbagai arah. Model 3D memperlihatkan hubungan antara atap, pintu dan penghalang di sekitarnya. Lingkaran kuning menandai area pemeriksaan, bukan petunjuk memasuki kendaraan.</p>
    <h3>Batas pengamatan</h3><p>Foto tidak memperlihatkan seluruh kabin, kondisi penghuni atau gaya yang bekerja pada titik tumpu. Belum ada catatan lapangan independen untuk memverifikasi kecocokan foto. Penilaian keselamatan dan urutan evakuasi memerlukan pemeriksaan langsung oleh petugas.</p>
    <h3>Sumber</h3>
    <a target="_blank" rel="noopener" href="https://www.pix4d.com/blog/an-h-o-t-class-for-vehicle-extrication/">PIX4D · Dokumentasi simulasi</a><br>
    <a target="_blank" rel="noopener" href="https://apps.usfa.fema.gov/pdf/efop/efo44503.pdf#page=161">Pedoman operasi pemadam · Kestabilan kendaraan</a><br>
    <a target="_blank" rel="noopener" href="https://doi.org/10.1186/s13049-025-01449-5">Konsensus penanganan korban terjebak</a>`);
}
function modal(html, photoMode = false) {
  dlg.className = photoMode ? "photo" : "";
  $("inner").innerHTML = html;
  dlg.showModal();
  dlg.scrollTop = 0;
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
  if (b.dataset.index !== undefined) {if(dlg.open)dlg.close(); choose(+b.dataset.index);return;}
  if (b.dataset.photo !== undefined) {photo=+b.dataset.photo;detail();camera(photo?2:0);return;}
  if (b.dataset.cam !== undefined) return camera(+b.dataset.cam);
  switch (b.dataset.act) {
    case "reset":
      home();
      break;
    case "swap":
      photo = 1 - photo;
      detail();
      break;
    case "dismiss":
      dlg.close();
      break;
    case "info":
      info();
      break;
    case "recap":
      recap();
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
  $("status").textContent = "Pilih kendaraan untuk melihat area pemeriksaan.";
  camera(view);
});
function fallback() {
  if (!ready) {
    $("stage").classList.add("failed");
    $("status").textContent =
      "Model belum termuat. Foto tersedia di daftar kendaraan.";
  }
}
scene.addEventListener("error", fallback);
setTimeout(fallback, 30000);
home();
