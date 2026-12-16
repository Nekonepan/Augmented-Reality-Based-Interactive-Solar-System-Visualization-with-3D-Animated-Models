# AR Tata Surya

Jelajahi Matahari dan delapan planet melalui pengalaman augmented reality berbasis web. Arahkan kamera ke marker, amati model 3D yang mengorbit dan berotasi, lalu pilih planet untuk melihat model interaktif beserta fakta-fakta singkatnya.

Proyek ini dibuat sebagai aplikasi web statis: tidak memerlukan instalasi paket atau proses build. Tampilan halaman, gaya, data planet, dan logika interaksi dipisahkan agar lebih mudah dibaca dan dikembangkan.

## Fitur

- Pelacakan marker gambar menggunakan MindAR.
- Sistem tata surya 3D dengan animasi rotasi planet dan garis orbit.
- Hitbox planet yang dapat dipilih melalui tampilan AR.
- Pintasan planet di bagian bawah layar.
- Panel informasi dengan deskripsi, diameter, jarak, lama rotasi, periode orbit, dan fakta menarik.
- Model planet yang dapat diputar dan diperbesar di panel menggunakan `<model-viewer>`.
- Antarmuka responsif untuk layar kecil dan besar.

> **Catatan:** ukuran dan jarak objek dalam tampilan AR disesuaikan agar mudah dilihat; visualisasinya bukan model berskala astronomis.

## Teknologi

- [A-Frame](https://aframe.io/) 1.4.2 — membangun scene dan objek 3D.
- [MindAR](https://hiukim.github.io/mind-ar-js-doc/) 1.2.5 — pelacakan marker gambar.
- [`<model-viewer>`](https://modelviewer.dev/) 3.5.0 — pratinjau model 3D interaktif.
- HTML, CSS, dan JavaScript ES modules tanpa framework atau bundler.

Library dimuat dari CDN, jadi koneksi internet diperlukan saat membuka aplikasi.

## Menjalankan proyek

Kamera hanya tersedia pada secure context: gunakan `localhost` saat pengembangan atau host aplikasi melalui HTTPS. Jangan membuka `index.html` langsung dengan skema `file://`, karena browser dapat memblokir ES modules dan akses kamera.

1. Pastikan Python 3 tersedia.
2. Dari direktori proyek, jalankan server lokal:

   ```bash
   python3 -m http.server 8000
   ```

3. Buka <http://localhost:8000> di browser.
4. Izinkan akses kamera ketika diminta, lalu arahkan kamera ke `Marker/marker.png` yang dicetak atau ditampilkan pada layar lain.

Untuk mencoba dari ponsel, gunakan alamat HTTPS yang dapat diakses perangkat tersebut. Alamat HTTP biasa pada jaringan lokal umumnya tidak memenuhi persyaratan secure context untuk kamera.

## Cara menggunakan

1. Buka aplikasi dan izinkan penggunaan kamera.
2. Arahkan kamera ke marker sampai sistem tata surya muncul.
3. Ketuk model planet di scene atau pilih nama planet pada bilah pintasan.
4. Baca informasi planet di panel. Putar model dengan menggeser dan perbesar dengan gestur cubit.
5. Tutup panel dengan tombol **Kembali**, mengetuk area di luar panel, atau menekan `Escape`.

## Struktur proyek

```text
.
├── index.html                 # Markup halaman dan scene A-Frame
├── css/
│   └── style.css              # Gaya dan tata letak responsif
├── js/
│   ├── main.js                # Interaksi UI, hitbox, dan event AR
│   └── planet-data.js         # Data planet dan path model
├── Marker/
│   ├── marker.png             # Gambar referensi marker
│   └── targets.mind           # Data target MindAR
├── Models/                     # Model 3D GLB untuk scene dan panel
├── Textures/                   # Tekstur planet dan latar ruang angkasa
├── Blender-Assets/             # Berkas sumber Blender
├── LICENSE
└── README.md
```

Model GLB, tekstur, dan berkas Blender dikelompokkan berdasarkan benda langit. Scene A-Frame tetap berada di `index.html`; data serta logika aplikasi berada di modul JavaScript terpisah.

### Peran berkas utama

- `index.html` memuat struktur UI, aset A-Frame, scene, dan entitas planet.
- `css/style.css` mengatur HUD, bilah planet, panel informasi, dan tampilan seluler.
- `js/planet-data.js` menyimpan nama, deskripsi, fakta, statistik, path model, dan ukuran hitbox setiap benda langit.
- `js/main.js` membangun pintasan dan hitbox, mengisi panel informasi, serta merespons event marker ditemukan atau hilang.
- `Marker/targets.mind` adalah target yang dimuat oleh MindAR. Scene saat ini menggunakan target bernomor indeks `0`.

## Menambahkan atau mengganti planet

1. Simpan model GLB di `Models/<NamaPlanet>/<nama-file>.glb`.
2. Daftarkan model tersebut sebagai `<a-asset-item>` di `<a-assets>` pada `index.html`.
3. Tambahkan entitas planet di dalam scene A-Frame dengan `id` yang sama seperti `id` pada data planet. Atur orbit, posisi, skala, dan animasinya di sana.
4. Tambahkan objek planet ke `PLANETS` di `js/planet-data.js`, termasuk path model, statistik, deskripsi, fakta, dan `hitboxRadius`.
5. Pastikan huruf besar-kecil pada nama folder dan path sama persis. Path di server Linux peka huruf besar-kecil.

Pintasan dan hitbox dibuat dari `PLANETS`, tetapi objek visual dan orbitnya tetap perlu didefinisikan di scene A-Frame.

## Pemecahan masalah

| Masalah | Yang perlu diperiksa |
| --- | --- |
| Kamera tidak muncul | Berikan izin kamera, gunakan `localhost` atau HTTPS, dan tutup aplikasi lain yang sedang memakai kamera. |
| Marker tidak terdeteksi | Pastikan marker terlihat utuh, cukup terang, tidak buram, dan sesuai dengan `Marker/targets.mind`. |
| Model atau tekstur tidak tampil | Periksa path dan kapitalisasi nama berkas/folder; pastikan berkas aset tersedia. |
| Modul JavaScript gagal dimuat | Jalankan aplikasi melalui server HTTP, bukan `file://`, dan periksa path pada tag `<script type="module">`. |
| Library gagal dimuat | Pastikan perangkat memiliki koneksi internet karena library eksternal diambil dari CDN. |

## Sumber aset dan lisensi

Kode proyek menggunakan lisensi MIT; lihat [`LICENSE`](LICENSE). Antarmuka mencantumkan Solar System Scope sebagai sumber tekstur. Lisensi dan ketentuan penggunaan model, tekstur, marker, serta berkas aset pihak ketiga dapat berbeda dari lisensi kode, jadi periksa ketentuannya sebelum mendistribusikan ulang aset tersebut.
