"use strict";
// Lokasi diukur pada permukaan model web. Titik awal memilih kendaraan.
// Titik fokus menunjukkan area pemeriksaan dari sudut serong.
const areas = [
  {
    name: "Mobil terbalik", point: [-5.8,1.32,5.7], mark: [-6.424,.537,6.003], angle: -46,
    photos: [11,46], titles: ["Sisi pintu","Kolong"],
    focus: "Tepi atap dan bingkai pintu",
    finding:"Atap menghadap tanah. Di sisi luar, tepi atas pintu berada dekat permukaan tanah.",
    risk:"Atap yang tertekan ke dalam dapat mengurangi ruang di sekitar kepala pengendara. Foto kolong tidak memperlihatkan celah itu.",
    access:"Bagian yang perlu diperiksa ialah celah antara bingkai pintu dan tanah di sisi yang menjauhi bak merah.",
    summary: "Nilai ruang kepala di dekat atap yang menghadap tanah. Sisi tanpa bak memberi pandangan lebih terbuka ke bingkai pintu."
  },
  {
    name: "Mobil biru di dalam bak",point:[-4.25,2.79,3.1],mark:[-4.223,1.82,1.977],angle:157,
    photos:[4,38],titles:["Depan","Atas"],
    focus:"Ambang pintu dan bibir bak",
    finding:"Pintu tampak terbuka, tetapi dinding bak menutupi ambang pintu.",
    risk:"Pengendara bisa terhalang bibir bak meskipun pintu dapat dibuka.",
    access:"Periksa tinggi bibir bak terhadap lantai kabin dan lebar celah di samping pintu. Foto atas hanya memperlihatkan celah itu dari satu arah.",
    summary:"Pintu yang terbuka belum menjamin ada ruang untuk keluar. Periksa selisih tinggi antara lantai kabin dan bibir bak."
  },
  {
    name:"SUV putih",point:[3,1.29,6.5],mark:[1.834,1.669,5.49],angle:-8,
    photos:[17,51],titles:["Sisi luar","Atas"],
    focus:"Pilar depan dan tepi atap SUV",
    finding:"Sedan melintang di atas SUV dekat kaca depan. Pintu di sisi luar masih terlihat.",
    risk:"Jika pilar depan melengkung ke dalam, ruang di atas kursi pengendara bisa berkurang.",
    access:"Periksa sambungan pilar dan bingkai pintu di sisi yang menjauhi sedan. Garis pintu terlihat, tetapi foto tidak menunjukkan apakah pintu masih bisa dibuka.",
    summary:"Periksa ruang di atas kursi depan dan bentuk pilar. Sisi pintu yang menjauhi sedan lebih terbuka untuk dinilai.",pair:3
  },
  {
    name:"Sedan miring",point:[2.25,2.7,4.5],mark:[2.553,1.978,5.385],angle:57,
    photos:[23,53],titles:["Sisi sedan","Atas"],
    focus:"Kolong sedan dan atap SUV",
    finding:"Bagian depan sedan berada di atas SUV putih. Bagian belakangnya lebih dekat ke tanah.",
    risk:"Jika sedan bergeser, celah di sisi pintu bisa menyempit. Pengendara SUV juga berisiko jika atap di atas kursinya tertekan.",
    access:"Periksa pertemuan kolong depan sedan dengan atap SUV dan posisi roda belakang terhadap tanah. Foto tidak menunjukkan bagian mana yang menahan beban.",
    summary:"Periksa posisi roda belakang dan bagian depan yang berada di atas SUV. Beban pada atap SUV belum diketahui.",pair:2
  },
  {
    name:"Sedan di bawah SUV",point:[3.65,1.04,-1.32],mark:[2.593,1.319,-.548],angle:146,
    photos:[30,58],titles:["Sisi kabin","Atas"],
    focus:"Atap kabin di bawah SUV perak",
    finding:"SUV perak menutupi atap sedan tepat di belakang kaca depan.",
    risk:"Kap depan tampak utuh, tetapi ruang di atas kepala pengendara bisa menyempit bila atap tertekan.",
    access:"Bagian yang perlu diperiksa ialah sudut atas kaca depan, pilar dan bingkai pintu. Foto tidak memperlihatkan seluruh sambungan tersebut.",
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
    <p>Pilih kendaraan untuk melihat bagian kabin yang mungkin tertekan atau terhalang saat evakuasi.</p>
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
// Skor per foto, mengikuti urutan komponen. Bobot hanya untuk interpretasi citra.
const components = ['Roda','Pintu','Atap','Kaca depan','Kolong','Bagian depan'];
const weights = [15,20,15,15,20,15];
const observations = {
  11: [[2,1,0,0,1,1], 'Roda terlihat jelas. Pintu, kolong dan bagian depan hanya tampak sebagian.'],
  46: [[2,0,0,0,2,1], 'Dari atas, kolong terlihat utuh tetapi pintu tersembunyi. Tambahan 10 poin pada kolong mengimbangi hilangnya 10 poin pada pintu.'],
  4: [[0,1,0,2,0,2], 'Kaca depan dan kap terlihat jelas. Pintu terlihat sebagian, sementara bak menutupi roda dan kolong.'],
  38: [[0,1,1,2,0,2], 'Sebagian atap masuk ke bingkai sehingga nilainya bertambah 7,5 poin. Roda dan kolong masih tertutup bak.'],
  17: [[2,2,1,2,0,2], 'Roda, pintu, kaca depan dan kap terlihat jelas. Sedan menutupi sebagian atap. Kolong tidak terlihat.'],
  51: [[0,1,1,2,0,2], 'Dari atas, roda tidak terlihat dan pintu hanya tampak sebagian. Nilainya turun 15 poin untuk roda dan 10 poin untuk pintu.'],
  23: [[0,1,2,0,0,0], 'Atap terlihat jelas (15 poin) dan pintu terlihat sebagian (10 poin). Kaca yang tampak di dekat bagasi adalah kaca belakang.'],
  53: [[0,1,2,2,0,1], 'Dari atas, kaca depan terlihat jelas dan sebagian kap masuk ke bingkai. Keduanya menambah 15 dan 7,5 poin.'],
  30: [[1,1,0,1,0,2], 'Kap terlihat jelas. Roda, pintu dan kaca depan tampak sebagian. SUV menutupi atap sedan.'],
  58: [[0,1,0,1,0,2], 'Roda sedan hilang dari pandangan sehingga nilainya berkurang 7,5 poin. Roda di atas kaca depan milik SUV.']
};
const fmt = x=>x.toLocaleString('id-ID',{maximumFractionDigits:1});
function score(n) {
  const marks = observations[n][0];
  return weights.reduce((sum,w,i)=>sum+w*marks[i]/2,0);
}
function visibility(n,compact=false) {
  const [marks,reason]=observations[n];
  const line='<div class="reading" aria-live="polite"><b>Keterlihatan pada foto</b><strong>'+fmt(score(n))+'%</strong></div><p>'+reason+'</p>';
  if(compact)return line;
  return line+`<details class="rubric"><summary>Rincian bobot</summary>
    <p>Bagian yang jelas mendapat bobot penuh, yang terlihat sebagian mendapat setengahnya. Bagian yang tertutup atau di luar bingkai mendapat nol.</p>
    <table><thead><tr><th>Bagian</th><th>Bobot</th><th>Terlihat</th><th>Poin</th></tr></thead><tbody>
    ${components.map((c,j)=>`<tr><td>${c}</td><td>${weights[j]}%</td><td>${['Tidak','Sebagian','Jelas'][marks[j]]}</td><td>${fmt(marks[j]*weights[j]/2)}</td></tr>`).join('')}
    </tbody></table>
    <p>Pintu dan kolong masing-masing mendapat 20% karena keduanya membantu mengenali hambatan akses dan posisi kendaraan. Empat bagian lain masing-masing mendapat 15%.</p>
    <p>Rubrik praktikum ini menilai bagian yang terlihat dalam foto asli. Skor tidak mengukur keamanan pengendara atau kecocokan dengan lapangan.</p></details>`;
}
function flow() {
  const steps = [
    ['Foto dari berbagai arah','Agisoft Metashape menyelaraskan 69 berkas foto. Dua berkas merupakan salinan sehingga ada 67 foto unik.'],
    ['Rekonstruksi di Agisoft','Titik yang sama pada beberapa foto menentukan posisi kamera. Peta kedalaman kemudian digunakan untuk membentuk permukaan 3D kendaraan.'],
    ['Model bertekstur untuk web','Dari Tiled_model.tls, satu tingkat detail dipilih dan dikemas bersama teksturnya menjadi scene.glb berukuran sekitar 6 MB.'],
    ['Penanda interaktif','JavaScript menghubungkan lima titik pada model dengan foto asli, sudut kamera, nilai keterlihatan dan area pemeriksaan.'],
    ['Miniatur di kamera ponsel','Halaman web memuat model melalui Google model-viewer. Setelah dipublikasikan lewat HTTPS, tombol AR membuka tampilan kamera pada ponsel yang mendukungnya.']
  ];
  modal(`<small>ALUR PEMBUATAN AR</small><h2>Dari foto ke miniatur 3D</h2><ol class="process">${steps.map(([title,body])=>`<li><b>${title}</b><p>${body}</p></li>`).join('')}</ol>
    <p class="foot">Versi luring menampilkan model 3D. Untuk AR, buka situs HTTPS di ponsel, pilih AR, lalu arahkan kamera ke permukaan datar.</p>`);
}

function detail(){
  const a=areas[selected],n=a.photos[photo];
  panel.innerHTML=`
    <div class="spread"><small>${a.name.toUpperCase()}</small><button class="close" data-act="reset" aria-label="Kembali ke semua kendaraan">×</button></div>
    <h2 class="focus-title">${a.focus}</h2>
    <p>${a.finding}</p>
    <figure><button data-act="enlarge" aria-label="Perbesar foto ${filename(n)}"><img alt="${a.name}, ${a.titles[photo]}" src="${src(n)}"><span>Perbesar &nbsp; ⤢</span></button></figure>
    <div class="angles">${a.titles.map((v,j)=>`<button data-photo="${j}" aria-pressed="${photo===j}">${v} · ${fmt(score(a.photos[j]))}%</button>`).join('')}</div>
    ${visibility(n)}
    <h3>Risiko bagi pengendara</h3><p>${a.risk}</p>
    <h3>${selected===3?'Titik tumpu yang perlu diperiksa':'Akses ke kabin'}</h3><p>${a.access}</p>
    ${a.pair!==undefined?`<button class="pair" data-index="${a.pair}">Lihat dari sisi ${areas[a.pair].name.toLowerCase()} →</button>`:''}
    <button class="back" data-act="reset">← Semua kendaraan</button>`;
  updateXR();
}
function updateXR(){
  const a=areas[selected];
  $('xr').innerHTML=a?`<div class="spread"><small>${a.name.toUpperCase()}</small>${button('reset','Tutup')}</div>
    <h2>${a.focus}</h2><p>${a.finding}</p>
    <div class="row"><img alt="" width="110" src="${src(a.photos[photo])}">${button('swap','Ganti foto')}</div>
    ${visibility(a.photos[photo],true)}
    <h3>Risiko bagi pengendara</h3><p>${a.risk}</p><p>${a.access}</p>`:'Pilih kendaraan pada model.';
}
function recap(){
  modal(`<small>KESIMPULAN</small>
    <h2>Apa yang perlu diperiksa lebih dulu?</h2>
    <p>Posisi kendaraan menentukan bagian kabin yang perlu diperiksa. Pada mobil terbalik, persoalannya ada di dekat tanah. Pada kendaraan bertumpuk, bagian yang paling sulit dilihat justru berada di atas kepala pengendara.</p>
    ${[0,1,2,3,4].map(i=>`<button class="result" data-index="${i}"><b>${areas[i].name} <em>›</em></b><span>${areas[i].summary}</span></button>`).join('')}
    <h3>Siapa yang dievakuasi lebih dulu?</h3>
    <p>Tim penyelamat menentukan prioritas dari bahaya di lokasi dan kondisi setiap korban. Dalam simulasi ini tidak ada data korban atau pengukuran kestabilan kendaraan. Model hanya menunjukkan lokasi yang perlu diperiksa.</p>`);
}
function info(){
  modal(`<small>WALTERBORO · CAROLINA SELATAN</small><h2>Identifikasi Area Pemeriksaan Kendaraan untuk Evakuasi Kecelakaan</h2>
    <p>Dalam latihan Lowcountry Fire & EMS Weekend pada 7 November 2015, kendaraan sengaja disusun terbalik, terhalang dan bertumpuk. SkyView Aerial Solutions memotret lokasi sebelum latihan dimulai.</p>
    <h3>Peran fotogrametri</h3><p>Agisoft Metashape merekonstruksi susunan kendaraan dari foto berbagai arah. Model 3D memperlihatkan hubungan antara atap, pintu dan penghalang di sekitarnya. Lingkaran kuning menandai area yang perlu diperiksa.</p>
    <h3>Batas pengamatan</h3><p>Foto tidak memperlihatkan seluruh kabin, kondisi pengendara atau gaya yang bekerja pada titik tumpu. Belum ada catatan lapangan independen untuk memverifikasi kecocokan foto. Penilaian keselamatan dan urutan evakuasi memerlukan pemeriksaan langsung oleh petugas.</p>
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
    case "flow": flow(); break;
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
  $("status").textContent = "Pilih nomor untuk meninjau kendaraan.";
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
