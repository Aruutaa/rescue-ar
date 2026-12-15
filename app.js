"use strict";
// Koordinat lokal diubah ke satuan miniatur saat ditampilkan.
// Urutan setiap skor mengikuti urutan labels. Nilai awal adalah interpretasi visual.
const areas = [
  {
    name: "Mobil terbalik",
    point: [-5.8, 1.32, 5.7],
    angle: -46,
    photos: [11, 46],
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
    scores: [
      [0, 1, 2, 0, 0, 0],
      [0, 1, 2, 2, 0, 1],
      [2, 1, 1, 1, 1],
    ],
  },
  {
    name: "Sedan di bawah SUV",
    point: [3.65, 1.04, -1.32],
    angle: 146,
    photos: [30, 58],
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
  
  view = 0,
  ready = false,
  xr = false;
const id = (n) => String(n + 1).padStart(2, "0"),
  filename = (n) => "DJI_" + String(n).padStart(4, "0") + ".JPG";
const src = (n) => "assets/" + n + ".jpg",
  point = (coords) => coords.map((n) => n * 0.024 + "m").join(" ");
const scores = areas.map(a=>a.scores);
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
// Setiap pernyataan merujuk pada pasangan foto dalam areas.
const findings=[
{
 tag:'Sisi pintu dan kolong',
 meaning:'Roda menghadap ke atas. Dari samping, garis pintu masih terlihat. Dari atas, kolong terlihat lebih lengkap tetapi pintu menghilang dari pandangan.',
 focus:'Sisi luar yang menjauhi bak merah',
 why:'Dari sisi ini, bandingkan batas pintu dengan permukaan tanah. Jarak bebas untuk membuka pintu belum diketahui.',
 titles:['Samping','Atas'],
 reasons:['Roda menyumbang 15 poin. Sebagian pintu dan kolong masing-masing memberi 10 poin, ujung depan 7,5. Atap dan kaca depan tersembunyi.','Kolong kini terlihat jelas sehingga nilainya naik dari 10 ke 20 poin. Pintu hilang dari pandangan dan kehilangan 10 poin. Totalnya tetap sama.'],
 contrast:'Dua foto sama-sama 42,5%. Foto samping memperlihatkan pintu, sedangkan foto atas melengkapi bentuk kolong.',
 mesh:'Bentuk terbalik dan posisi roda terbaca. Detail tepi pintu di dekat tanah sulit dipisahkan dari permukaan di bawahnya.'
},
{
 tag:'Batas pintu dan bak',
 meaning:'Pintu mobil biru tampak di atas dinding bak. Dari depan, tinggi dinding membuat posisi bagian bawah pintu sulit dinilai.',
 focus:'Tepi bak di sisi pintu yang terbuka',
 why:'Tinjau dari atas untuk melihat letak pintu terhadap bibir bak. Ruang di balik dinding bak masih tersembunyi.',
 titles:['Depan','Atas'],
 reasons:['Kaca depan dan kap masing-masing memberi 15 poin. Pintu hanya terlihat sebagian sehingga memberi 10 poin. Roda, atap dan kolong tidak terlihat jelas dalam bingkai ini.','Sebagian atap masuk ke bingkai dan menambah 7,5 poin. Dinding bak tetap menutupi roda dan kolong.'],
 contrast:'Sudut atas menambah 7,5 poin karena atap mulai terlihat. Celah antara pintu dan dinding bak tetap sulit dinilai.',
 mesh:'Posisi mobil terhadap bak terbaca. Tepi bawah pintu dan bagian dalam bak sulit dibedakan pada model.'
},
{
 tag:'Sisi luar SUV',
 meaning:'Sisi luar SUV memperlihatkan dua roda dan garis pintu. Sedan miring menutupi sebagian atap di sisi seberangnya.',
 focus:'Sisi pintu SUV yang menjauhi sedan',
 why:'Gunakan sisi ini untuk mendokumentasikan batas pintu dan roda. Lihat titik 04 untuk memeriksa bagian atap yang tertutup sedan.',
 titles:['Serong depan','Atas'],
 reasons:['Pintu memberi 20 poin. Roda, kaca depan dan kap masing-masing 15 poin. Atap hanya terlihat sebagian sehingga memberi 7,5 poin. Kolong tertutup.','Roda tidak lagi terlihat sehingga berkurang 15 poin. Pintu hanya tampak sebagian sehingga berkurang 10 poin lagi.'],
 contrast:'Selisih terbesar di antara lima kendaraan, 25 poin. Foto serong memperlihatkan pintu dan roda, foto atas memperjelas posisi sedan.',
 mesh:'Kap dan siluet SUV mudah dikenali. Batas antara atap dan sedan tampak menyatu pada beberapa sudut.'
},
{
 tag:'Pertemuan dua kendaraan',
 meaning:'Sedan melintang di atas SUV putih. Foto samping memperlihatkan kaca belakang sedan. Foto atas memperjelas bagian depan dan arah badan sedan.',
 focus:'Garis pertemuan sedan dan atap SUV',
 why:'Bandingkan titik 03 dan 04. Tampak atas menunjukkan bagian yang bertumpang tindih. Besar beban dan kestabilan kedua kendaraan belum diketahui.',
 titles:['Serong belakang','Atas'],
 reasons:['Atap memberi 15 poin dan sisi pintu 10 poin. Kaca yang tampak jelas adalah kaca belakang. Kaca depan berada di luar bingkai dan mendapat 0 poin.','Kaca depan dapat dikenali dan menambah 15 poin. Sebagian ujung depan memberi 7,5 poin lagi. Roda dan kolong tetap tersembunyi.'],
 contrast:'Foto atas menambah 22,5 poin. Kaca depan dan sebagian kap baru dapat dikenali dari sudut ini.',
 mesh:'Kemiringan badan terlihat. Sisi bawah sedan dan garis pertemuannya dengan SUV tidak terpisah jelas.'
},
{
 tag:'Kabin yang tertutup',
 meaning:'Kap sedan terlihat dari kedua sudut, tetapi SUV perak menutupi atap dan sebagian kabin. Posisi kap saja tidak menunjukkan kondisi ruang penumpang.',
 focus:'Sisi sedan di bawah tepi SUV perak',
 why:'Dari tampak serong, telusuri garis pintu hingga batas yang tertutup SUV. Area kabin yang tersembunyi memerlukan dokumentasi tambahan.',
 titles:['Serong depan','Atas'],
 reasons:['Kap memberi 15 poin. Pintu 10 poin, roda dan kaca depan masing-masing 7,5 poin karena hanya terlihat sebagian. Atap dan kolong tersembunyi.','Roda sedan tidak terlihat dari atas sehingga berkurang 7,5 poin. Roda yang tampak di atas kaca depan merupakan bagian dari SUV.'],
 contrast:'Foto serong menambah informasi roda. Kedua foto tetap tidak memperlihatkan atap sedan.',
 mesh:'Kap depan masih dapat dikenali, tetapi sebagian besar badan sedan tertutup. Bentuk kendaraan secara keseluruhan hanya terbaca sebagian.'
}];
const pair=i=>Math.max(...[total(i,0),total(i,1)]);
const jump=(i,text)=>'<button class="jump" data-index="'+i+'"><span>'+id(i)+'</span>'+text+' <b>›</b></button>';
function home(){
 $('stage').classList.remove('focus');
 selected=-1;photo=0;camera(0);
 pins.forEach(p=>{p.hidden=false;p.classList.remove('selected')});
 panel.innerHTML='<small>LATIHAN EVAKUASI</small><h2>Sisi mana yang terlihat?</h2><p>Bandingkan dua foto dengan model 3D untuk menentukan bagian kendaraan yang masih perlu diperiksa sebelum membahas evakuasi.</p>'+
 areas.map((a,i)=>'<button class="item" data-index="'+i+'"><img alt="" src="'+src(a.photos[0])+'"><span><b>'+id(i)+' · '+a.name+'</b><span class="hint">'+findings[i].tag+'</span></span><em>›</em></button>').join('')+
 '<button class="primary wide" data-act="recap">Kesimpulan lima posisi &nbsp; →</button>';
 panel.scrollTop=0;updateXR()
}
function choose(i){
 $('stage').classList.add('focus');selected=i;photo=0;camera(0);
 pins.forEach((p,j)=>{p.hidden=i!==j;p.classList.toggle('selected',i===j)});
 detail();panel.scrollTop=0
}
function breakdown(i,k){
 const kind=+(k===2),r=scores[i][k];
 return '<table><thead><tr><th>Bagian</th><th>Bobot</th><th>Skor</th><th>Poin</th></tr></thead><tbody>'+
 labels[kind].map((l,j)=>'<tr><td>'+l+'</td><td>'+weights[kind][j]+'%</td><td>'+r[j]+'/2</td><td>'+String(weights[kind][j]*r[j]/2).replace('.',',')+'</td></tr>').join('')+'</tbody></table>'
}
function detail(){
 const i=selected,a=areas[i],f=findings[i],n=a.photos[photo];
 panel.innerHTML=`
 <div class="spread"><small>KENDARAAN ${id(i)} / 05</small><button class="close" data-act="reset" aria-label="Tutup pengamatan">×</button></div>
 <h2>${a.name}</h2><p>${f.meaning}</p>
 <div class="angles">${a.photos.map((num,j)=>`<button data-photo="${j}" aria-pressed="${photo===j}">${f.titles[j]}<strong>${pct(total(i,j))}</strong></button>`).join('')}</div>
 <figure><button data-act="enlarge" aria-label="Perbesar foto ${filename(n)}"><img alt="${a.name}, ${f.titles[photo]}" src="${src(n)}"><span>${filename(n)} &nbsp; ⤢</span></button></figure>
 <div aria-live="polite"><h3>Keterlihatan ${pct(total(i,photo))}</h3><p>${f.reasons[photo]}</p></div>
 <div class="advice"><small>AREA YANG PERLU DIPERIKSA</small><b>${f.focus}</b><p>${f.why}</p></div>
 <details><summary>Asal nilai ${pct(total(i,photo))}</summary>
 <p>Bagian yang terlihat jelas mendapat skor 2, sebagian 1, tertutup atau di luar bingkai 0. Poin tiap bagian dihitung dari bobot × skor ÷ 2.</p>
 ${breakdown(i,photo)}
 <p>Pintu dan kolong masing-masing bernilai 20 poin karena latihan ini menyoroti sisi kabin dan perubahan orientasi kendaraan. Empat bagian lain berbobot sama, masing-masing 15 poin.</p></details>
 <details><summary>Kesesuaian model dengan foto · ${pct(total(i,2))}</summary><p>${f.mesh}</p>
 ${breakdown(i,2)}<p>Lima ciri dibandingkan dengan dua foto. Skor 2 berarti sesuai, 1 sebagian sesuai, 0 tidak sesuai. Persentase ini menyatakan penilaian visual atas bagian yang terlihat. Ketelitian ukuran belum diuji.</p></details>
 ${i===2||i===3?jump(5-i,'Lihat '+areas[5-i].name.toLowerCase()):''}
 <button class="primary wide" data-act="recap">Kesimpulan lima posisi &nbsp; →</button>`;
 updateXR()
}
function updateXR(){
 const i=selected,a=areas[i],f=findings[i];
 $('xr').innerHTML=a?`<div class="spread"><b>${a.name}</b>${button('reset','Tutup')}</div><div class="row"><img width="105" src="${src(a.photos[photo])}"><b>${f.titles[photo]} · ${pct(total(i,photo))}</b></div><p>${f.reasons[photo]}</p><b>${f.focus}</b><p>${f.why}</p>${button('swap','Ganti foto')}`:'Pilih kendaraan untuk meninjau bagian yang tertutup.'
}
function recap(){
 modal(`<small>KESIMPULAN · SIMULASI EVAKUASI</small>
 <h2>Sisi luar SUV putih paling jelas terlihat</h2>
 <p>Dari sepuluh foto, tampak serong SUV putih memperoleh nilai tertinggi, <b>72,5%</b>. Dari atas nilainya turun menjadi <b>47,5%</b>. Roda hilang dari pandangan dan pintu hanya terlihat sebagian.</p>
 <div class="duo">${areas[2].photos.map((n,k)=>`<figure><button data-index="2" data-pick="${k}"><img alt="SUV putih" src="${src(n)}"><span>${findings[2].titles[k]} · ${pct(total(2,k))}</span></button></figure>`).join('')}</div>
 <div class="advice"><small>REKOMENDASI UNTUK LATIHAN</small><b>Mulai pembahasan dari sisi pintu SUV putih.</b><p>Gunakan foto serong untuk mengenali batas pintu. Putar model ke atas untuk melihat bagian atap yang tertutup sedan. Kedua sudut perlu dibaca bersama.</p></div>
 <p class="limit">Angka 72,5% mengukur keterlihatan pada foto. Penentuan jalur evakuasi memerlukan pemeriksaan langsung atas kestabilan kendaraan, kondisi kabin dan ruang gerak oleh tim penyelamat.</p>
 <h3>Bagian yang masih perlu diperiksa</h3>
 ${[2,3,0,1,4].map(i=>`<div class="take">${jump(i,areas[i].name)}<p><b>${findings[i].focus}.</b> ${findings[i].contrast}</p></div>`).join('')}
 <details><summary>Data penilaian</summary><p>Nilai kedua foto dihitung terpisah. Nilai model membandingkan bentuk dan detail pada area yang terlihat. Penilaian dilakukan secara visual dengan rubrik praktikum.</p>${button('csv','Unduh data CSV','primary')}</details>`)
}
function info(){
 modal(`<small>TUJUAN PRAKTIKUM</small><h2>Membaca posisi kendaraan sebelum latihan evakuasi</h2>
 <p>Pada 7 November 2015, penyelenggara Lowcountry Fire & EMS Weekend di South Carolina menata kendaraan untuk latihan penyelamatan. SkyView Aerial Solutions memotret susunan awal agar instruktur dapat meninjaunya kembali setelah kendaraan berpindah.</p>
 <h3>Penerapan fotogrametri non-topografi</h3><p>Agisoft Metashape mencocokkan titik yang sama pada foto dari berbagai arah untuk membentuk model 3D. Objek yang dikaji ialah badan kendaraan, posisi relatifnya, dan bagian yang saling menutupi.</p>
 <p>Model mempertahankan hubungan antarkendaraan saat sudut pandang berubah. Foto sumber membantu memeriksa detail yang sulit dibedakan pada permukaan model. Contohnya, titik 03 dan 04 memperlihatkan dua sisi dari satu tumpukan.</p>
 <h3>Apa arti persentasenya?</h3><p>Setiap foto dinilai dari enam bagian kendaraan. Pintu dan kolong masing-masing berbobot 20%. Roda, atap, kaca depan dan bagian depan masing-masing 15%. Bobot ini dipilih untuk praktikum. Skor tidak menyatakan tingkat kerusakan, keamanan, atau peluang keberhasilan evakuasi.</p>
 <p>Model web terdiri dari 131.596 segitiga. Sepuluh foto pilihan berasal dari contoh Forensic PIX4D.</p>
 <a href="https://www.pix4d.com/blog/an-h-o-t-class-for-vehicle-extrication/" target="_blank" rel="noopener">Dokumentasi latihan ↗</a> · <a href="https://support.pix4d.com/hc/en-us/articles/360000235126" target="_blank" rel="noopener">Sumber foto ↗</a>`)
}
function modal(html, photoMode = false) {
  dlg.className = photoMode ? "photo" : "";
  $("inner").innerHTML = html;
  dlg.showModal();
  dlg.scrollTop = 0;
}
function csv() {
  const lines = [
    "AOI;Objek;Analisis;Foto;Komponen;Bobot (%);Skor;Nilai (%);Total (%)",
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
function arHelp() {
  modal(
    "<h2>Melihat miniatur di meja</h2><p>Buka tautan HTTPS di Chrome Android yang mendukung AR atau Safari iPhone. Izinkan kamera dan arahkan ke permukaan datar yang terang.</p><p>Perangkat ini belum dapat membuka AR. Semua foto, skor dan sudut pandang tetap tersedia dalam mode 3D. Pada penampil AR bawaan ponsel, kembali ke halaman ini untuk analisis lengkap.</p>" +
      button("dismiss", "Kembali", "primary"),
  );
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.index !== undefined) {if(dlg.open)dlg.close(); choose(+b.dataset.index);if(b.dataset.pick){photo=+b.dataset.pick;detail()}return;}
  if (b.dataset.photo !== undefined) {photo=+b.dataset.photo;detail();return;}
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
  $("status").textContent = "Pilih titik untuk melihat sisi yang tertutup.";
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
