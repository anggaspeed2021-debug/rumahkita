
// ==========================================
// RUMAHKITA - DATA RUMAH
// ==========================================

const dataRumahAwal = [
    {
        nama: "Rumah Minimalis Modern",
        lokasi: "Jakarta Selatan",
        harga: 450000000,
        kamar: 3,
        foto: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800"
    },
    {
        nama: "Rumah Mewah 2 Lantai",
        lokasi: "Tangerang Selatan",
        harga: 850000000,
        kamar: 4,
        foto: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800"
    },
    {
        nama: "Rumah Keluarga",
        lokasi: "Depok",
        harga: 350000000,
        kamar: 2,
        foto: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=800"
    },
    {
        nama: "Rumah Modern Elegan",
        lokasi: "Bekasi",
        harga: 1200000000,
        kamar: 5,
        foto: "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=800"
    },
    {
        nama: "Rumah Asri dan Nyaman",
        lokasi: "Bogor",
        harga: 550000000,
        kamar: 3,
        foto: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=800"
    },
    {
        nama: "Rumah Minimalis 1 Lantai",
        lokasi: "Bandung",
        harga: 400000000,
        kamar: 2,
        foto: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800"
    }
];

const UANG_BOOKING = 500000;

function ambilData(kunci, nilaiAwal) {
    try {
        const data = localStorage.getItem(kunci);
        return data ? JSON.parse(data) : nilaiAwal;
    } catch (error) {
        return nilaiAwal;
    }
}

function simpanData(kunci, data) {
    localStorage.setItem(kunci, JSON.stringify(data));
}

let dataRumah = ambilData("rk_rumah", dataRumahAwal);
let dataBooking = ambilData("rk_booking", []);
let dataAkun = ambilData("rk_akun", []);
let dataFavorit = ambilData("rk_favorit", []);
let penggunaAktif = ambilData("rk_pengguna", null);

let rumahDipilih = null;
let bookingAktif = null;
let hanyaFavorit = false;
let urutanHarga = "normal";

// Memberikan ID pada setiap rumah
dataRumah.forEach((rumah) => {
    if (!rumah.id) {
        rumah.id = "RM" + Date.now() + Math.random().toString(16).slice(2);
    }
});

simpanData("rk_rumah", dataRumah);

// ==========================================
// FUNGSI DASAR
// ==========================================

function formatHarga(harga) {
    return "Rp " + Number(harga).toLocaleString("id-ID");
}

function aman(teks) {
    return String(teks).replace(/[&<>"']/g, function(huruf) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[huruf];
    });
}

// ==========================================
// MEMBUAT FITUR TAMBAHAN OTOMATIS
// ==========================================

function buatFiturTambahan() {
    const daftar = document.getElementById("daftarRumah");

    if (!daftar) {
        console.error("Elemen daftarRumah tidak ditemukan.");
        return;
    }

    const panel = document.createElement("div");
    panel.className = "col-12 mb-4";
    panel.innerHTML = `
        <div class="card p-3 shadow-sm">
            <h5>Pengaturan Daftar Rumah</h5>

            <div class="d-flex flex-wrap gap-2 mt-2">
                <select id="urutkanHarga" class="form-select"
                    style="max-width:220px">
                    <option value="normal">Urutan Normal</option>
                    <option value="termurah">Harga Termurah</option>
                    <option value="termahal">Harga Termahal</option>
                </select>

                <button id="tombolFavorit"
                    class="btn btn-outline-danger">
                    ❤️ Lihat Favorit
                </button>

                <button id="tombolSemuaRumah"
                    class="btn btn-outline-success">
                    Semua Rumah
                </button>
            </div>
        </div>
    `;

    daftar.parentElement.insertBefore(panel, daftar);

    document.getElementById("urutkanHarga")
        .addEventListener("change", function() {
            urutanHarga = this.value;
            cariRumah();
        });

    document.getElementById("tombolFavorit")
        .addEventListener("click", function() {
            hanyaFavorit = true;
            cariRumah();
        });

    document.getElementById("tombolSemuaRumah")
        .addEventListener("click", function() {
            hanyaFavorit = false;
            cariRumah();
        });

    buatModalAkun();
    buatModalRiwayat();
    buatTombolAkun();
}

// ==========================================
// FITUR LOGIN DAN REGISTER
// ==========================================

function buatTombolAkun() {
    const navbar = document.querySelector(".navbar .container, .navbar .container-fluid");

    if (!navbar || document.getElementById("areaAkun")) return;

    const area = document.createElement("div");
    area.id = "areaAkun";
    area.className = "d-flex flex-wrap gap-2 ms-auto";

    navbar.appendChild(area);
    perbaruiTombolAkun();
}

function perbaruiTombolAkun() {
    const area = document.getElementById("areaAkun");
    if (!area) return;

    if (penggunaAktif) {
        area.innerHTML = `
            <span class="text-white align-self-center">
                Halo, ${aman(penggunaAktif.nama)}
            </span>
            <button class="btn btn-light btn-sm"
                onclick="lihatRiwayat()">
                Riwayat Booking
            </button>
            <button class="btn btn-warning btn-sm"
                onclick="logout()">
                Keluar
            </button>
        `;
    } else {
        area.innerHTML = `
            <button class="btn btn-outline-light btn-sm"
                onclick="bukaAkun('login')">
                Login
            </button>
            <button class="btn btn-light btn-sm"
                onclick="bukaAkun('register')">
                Register
            </button>
        `;
    }
}

function buatModalAkun() {
    if (document.getElementById("modalAkun")) return;

    document.body.insertAdjacentHTML("beforeend", `
        <div class="modal fade" id="modalAkun" tabindex="-1">
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 id="judulAkun" class="modal-title">
                            Login RumahKita
                        </h5>
                        <button type="button" class="btn-close"
                            data-bs-dismiss="modal"></button>
                    </div>

                    <div class="modal-body">
                        <form id="formAkun">
                            <label class="form-label">Nama</label>
                            <input id="akunNama" class="form-control mb-3"
                                placeholder="Masukkan nama">

                            <label class="form-label">Email</label>
                            <input id="akunEmail" type="email"
                                class="form-control mb-3" required
                                placeholder="Masukkan email">

                            <label class="form-label">Password</label>
                            <input id="akunPassword" type="password"
                                class="form-control mb-3" required
                                placeholder="Masukkan password">

                            <button class="btn btn-success w-100"
                                type="submit">
                                Lanjutkan
                            </button>
                        </form>

                        <button id="gantiModeAkun"
                            class="btn btn-link w-100 mt-2">
                            Belum punya akun? Register
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `);

    document.getElementById("gantiModeAkun")
        .addEventListener("click", function() {
            bukaAkun(modeAkun === "login" ? "register" : "login");
        });

    document.getElementById("formAkun")
        .addEventListener("submit", prosesAkun);
}

let modeAkun = "login";

function bukaAkun(mode) {
    modeAkun = mode;

    document.getElementById("judulAkun").textContent =
        mode === "login" ? "Login RumahKita" : "Register RumahKita";

    document.getElementById("akunNama").style.display =
        mode === "login" ? "none" : "block";

    document.getElementById("akunNama").required =
        mode === "register";

    document.getElementById("gantiModeAkun").textContent =
        mode === "login"
            ? "Belum punya akun? Register"
            : "Sudah punya akun? Login";

    document.getElementById("formAkun").reset();

    new bootstrap.Modal(
        document.getElementById("modalAkun")
    ).show();
}

function prosesAkun(event) {
    event.preventDefault();

    const nama = document.getElementById("akunNama").value.trim();
    const email = document.getElementById("akunEmail").value.trim().toLowerCase();
    const password = document.getElementById("akunPassword").value;

    if (modeAkun === "register") {
        if (!nama) {
            alert("Nama harus diisi.");
            return;
        }

        if (dataAkun.some(akun => akun.email === email)) {
            alert("Email sudah terdaftar.");
            return;
        }

        dataAkun.push({ nama, email, password });
        simpanData("rk_akun", dataAkun);

        alert("Pendaftaran berhasil. Silakan login.");
        bukaAkun("login");
        return;
    }

    const akun = dataAkun.find(
        item => item.email === email && item.password === password
    );

    if (!akun) {
        alert("Email atau password salah.");
        return;
    }

    penggunaAktif = {
        nama: akun.nama,
        email: akun.email
    };

    simpanData("rk_pengguna", penggunaAktif);

    bootstrap.Modal.getInstance(
        document.getElementById("modalAkun")
    ).hide();

    perbaruiTombolAkun();
    alert("Login berhasil. Selamat datang di RumahKita!");
}

function logout() {
    if (!confirm("Apakah kamu yakin ingin keluar?")) return;

    penggunaAktif = null;
    localStorage.removeItem("rk_pengguna");
    perbaruiTombolAkun();

    alert("Kamu berhasil logout.");
}

// ==========================================
// FITUR RIWAYAT BOOKING
// ==========================================

function buatModalRiwayat() {
    if (document.getElementById("modalRiwayat")) return;

    document.body.insertAdjacentHTML("beforeend", `
        <div class="modal fade" id="modalRiwayat" tabindex="-1">
            <div class="modal-dialog modal-lg modal-dialog-scrollable">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Riwayat Booking</h5>
                        <button type="button" class="btn-close"
                            data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body" id="isiRiwayat"></div>
                </div>
            </div>
        </div>
    `);
}

function lihatRiwayat() {
    if (!penggunaAktif) {
        alert("Silakan login terlebih dahulu.");
        bukaAkun("login");
        return;
    }

    const riwayat = dataBooking.filter(
        booking => booking.email === penggunaAktif.email
    );

    const isi = document.getElementById("isiRiwayat");

    if (riwayat.length === 0) {
        isi.innerHTML = "<p>Belum ada riwayat booking.</p>";
    } else {
        isi.innerHTML = riwayat.map(booking => `
            <div class="border rounded p-3 mb-3">
                <h6>${aman(booking.rumah)}</h6>

                <p class="mb-1">
                    Nama Pemesan: ${aman(booking.nama)}
                </p>

                <p class="mb-1">
                    Nomor Telepon: ${aman(booking.nomor)}
                </p>

                <p class="mb-1">
                    Lokasi Rumah: ${aman(booking.lokasi)}
                </p>

                <p class="mb-1">
                    Kode Booking: ${aman(booking.id)}
                </p>

                <p class="mb-1">
                    Tanggal Booking: ${aman(booking.tanggal)}
                </p>

                <p class="mb-1">
                    Biaya Booking: ${formatHarga(booking.nominal)}
                </p>

                <strong>
                    Status: ${aman(booking.status)}
                </strong>
            </div>
        `).join("");
    }

    new bootstrap.Modal(
        document.getElementById("modalRiwayat")
    ).show();
}


// ==========================================
// FITUR FAVORIT, EDIT, DAN HAPUS
// ==========================================

function ubahFavorit(id) {
    if (dataFavorit.includes(id)) {
        dataFavorit = dataFavorit.filter(item => item !== id);
    } else {
        dataFavorit.push(id);
    }

    simpanData("rk_favorit", dataFavorit);
    cariRumah();
}

function editRumah(index) {
    const rumah = dataRumah[index];
    if (!rumah) return;

    const nama = prompt("Nama rumah:", rumah.nama);
    if (nama === null) return;

    const lokasi = prompt("Lokasi rumah:", rumah.lokasi);
    if (lokasi === null) return;

    const harga = prompt("Harga rumah:", rumah.harga);
    if (harga === null) return;

    const kamar = prompt("Jumlah kamar:", rumah.kamar);
    if (kamar === null) return;

    const foto = prompt("URL foto rumah:", rumah.foto);
    if (foto === null) return;

    if (
        !nama.trim() ||
        !lokasi.trim() ||
        Number(harga) <= 0 ||
        Number(kamar) <= 0
    ) {
        alert("Data rumah tidak valid.");
        return;
    }

    dataRumah[index] = {
        ...rumah,
        nama: nama.trim(),
        lokasi: lokasi.trim(),
        harga: Number(harga),
        kamar: Number(kamar),
        foto: foto.trim()
    };

    simpanData("rk_rumah", dataRumah);
    cariRumah();

    alert("Data rumah berhasil diperbarui.");
}

function hapusRumah(index) {
    const rumah = dataRumah[index];
    if (!rumah) return;

    if (!confirm("Hapus " + rumah.nama + " dari daftar rumah?")) {
        return;
    }

    dataRumah.splice(index, 1);
    dataFavorit = dataFavorit.filter(id => id !== rumah.id);

    simpanData("rk_rumah", dataRumah);
    simpanData("rk_favorit", dataFavorit);

    cariRumah();
    alert("Rumah berhasil dihapus.");
}

// ==========================================
// MENAMPILKAN DAFTAR RUMAH
// ==========================================

function tampilkanRumah(data) {
    const daftar = document.getElementById("daftarRumah");
    daftar.innerHTML = "";

    if (data.length === 0) {
        daftar.innerHTML = `
            <div class="col-12 text-center">
                <h5>Rumah tidak ditemukan.</h5>
                <p>Silakan coba pencarian atau filter lainnya.</p>
            </div>
        `;
        return;
    }

    data.forEach(rumah => {
        const index = dataRumah.findIndex(item => item.id === rumah.id);
        const favorit = dataFavorit.includes(rumah.id);

        daftar.innerHTML += `
            <div class="col-md-6 col-lg-4">
                <div class="house-card">
                    <img src="${aman(rumah.foto)}"
                        alt="${aman(rumah.nama)}"
                        onerror="this.src='https://placehold.co/600x400?text=Foto+Rumah'">

                    <div class="house-info">
                        <h5>${aman(rumah.nama)}</h5>
                        <p>📍 ${aman(rumah.lokasi)}</p>
                        <p>🛏 ${rumah.kamar} Kamar Tidur</p>

                        <div class="house-price">
                            ${formatHarga(rumah.harga)}
                        </div>

                        <button class="btn btn-success w-100 mb-2"
                            onclick="detailRumah(${index})">
                            Lihat Detail
                        </button>

                        <button class="btn btn-warning w-100 mb-2"
                            onclick="bookingRumah(${index})">
                            Booking Rumah
                        </button>

                        <button class="btn btn-outline-danger w-100 mb-2"
                            onclick="ubahFavorit('${rumah.id}')">
                            ${favorit ? "❤️ Hapus Favorit" : "♡ Tambah Favorit"}
                        </button>

                        <div class="d-flex gap-2">
                            <button class="btn btn-primary btn-sm w-50"
                                onclick="editRumah(${index})">
                                Edit
                            </button>

                            <button class="btn btn-danger btn-sm w-50"
                                onclick="hapusRumah(${index})">
                                Hapus
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
}

// ==========================================
// PENCARIAN DAN FILTER HARGA
// ==========================================

function cariRumah() {
    const keyword = document.getElementById("keyword").value.toLowerCase();
    const filter = document.getElementById("filterHarga").value;

    let hasil = dataRumah.filter(rumah => {
        const cocokKeyword =
            rumah.nama.toLowerCase().includes(keyword) ||
            rumah.lokasi.toLowerCase().includes(keyword);

        let cocokHarga = true;

        if (filter === "500") {
            cocokHarga = rumah.harga < 500000000;
        } else if (filter === "1000") {
            cocokHarga =
                rumah.harga >= 500000000 &&
                rumah.harga <= 1000000000;
        } else if (filter === "lebih") {
            cocokHarga = rumah.harga > 1000000000;
        }

        const cocokFavorit =
            !hanyaFavorit || dataFavorit.includes(rumah.id);

        return cocokKeyword && cocokHarga && cocokFavorit;
    });

    if (urutanHarga === "termurah") {
        hasil.sort((a, b) => a.harga - b.harga);
    } else if (urutanHarga === "termahal") {
        hasil.sort((a, b) => b.harga - a.harga);
    }

    tampilkanRumah(hasil);
}

// ==========================================
// DETAIL RUMAH
// ==========================================

function detailRumah(index) {
    const rumah = dataRumah[index];
    if (!rumah) return;

    document.getElementById("isiDetail").innerHTML = `
        <img src="${aman(rumah.foto)}"
            class="img-fluid rounded mb-3"
            alt="${aman(rumah.nama)}">

        <h3>${aman(rumah.nama)}</h3>
        <p>Lokasi: ${aman(rumah.lokasi)}</p>
        <p>Harga: <strong>${formatHarga(rumah.harga)}</strong></p>
        <p>Kamar Tidur: ${rumah.kamar}</p>

        <a href="https://wa.me/6281234567890"
            target="_blank" class="btn btn-success">
            Hubungi Penjual
        </a>

        <button class="btn btn-warning ms-2"
            onclick="bookingRumah(${index})">
            Booking Rumah
        </button>
    `;

    new bootstrap.Modal(
        document.getElementById("modalDetail")
    ).show();
}

// ==========================================
// BOOKING RUMAH
// ==========================================

function bookingRumah(index) {
    rumahDipilih = dataRumah[index];
    if (!rumahDipilih) return;

    document.getElementById("bookingNamaRumah").textContent =
        rumahDipilih.nama;

    document.getElementById("bookingHargaRumah").textContent =
        "Harga rumah: " + formatHarga(rumahDipilih.harga);

    const tanggal = document.getElementById("tanggalBooking");
    tanggal.min = new Date().toISOString().split("T")[0];

    document.getElementById("formBooking").reset();

    const detailElement = document.getElementById("modalDetail");
    const detailModal = bootstrap.Modal.getInstance(detailElement);

    if (detailModal) detailModal.hide();

    new bootstrap.Modal(
        document.getElementById("modalBooking")
    ).show();
}

// ==========================================
// QR PEMBAYARAN SIMULASI
// ==========================================

function muatLibraryQR() {
    return new Promise((resolve, reject) => {
        if (window.QRCode) {
            resolve();
            return;
        }

        const script = document.createElement("script");
        script.src =
            "https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js";

        script.onload = resolve;
        script.onerror = reject;

        document.head.appendChild(script);
    });
}

document.getElementById("formBooking")
    .addEventListener("submit", async function(event) {
        event.preventDefault();

        if (!rumahDipilih) {
            alert("Silakan pilih rumah terlebih dahulu.");
            return;
        }

        const nama = document.getElementById("namaPemesan").value.trim();
        const nomor = document.getElementById("nomorPemesan").value.trim();
        const tanggal = document.getElementById("tanggalBooking").value;

        if (!nama || !nomor || !tanggal) {
            alert("Lengkapi semua data booking.");
            return;
        }

        const booking = {
            id: "RK" + Date.now(),
            nama: nama,
            nomor: nomor,
            email: penggunaAktif ? penggunaAktif.email : "",
            tanggal: tanggal,
            rumah: rumahDipilih.nama,
            lokasi: rumahDipilih.lokasi,
            nominal: UANG_BOOKING,
            status: "Menunggu Pembayaran"
        };

        dataBooking.push(booking);
        simpanData("rk_booking", dataBooking);
        bookingAktif = booking;

        const modalBooking = bootstrap.Modal.getInstance(
            document.getElementById("modalBooking")
        );

        if (modalBooking) modalBooking.hide();

        await tampilkanPembayaran(booking);
    });

async function tampilkanPembayaran(booking) {
    const tombol = document.getElementById("tombolBayar");
    const status = document.getElementById("statusPembayaran");

    tombol.disabled = false;
    tombol.textContent = "Simulasikan Pembayaran Berhasil";
    status.textContent = "";

    document.getElementById("kodeBooking").textContent =
        "Kode Booking: " + booking.id;

    document.getElementById("kodeQR").innerHTML = "";

    new bootstrap.Modal(
        document.getElementById("modalPembayaran")
    ).show();

    try {
        await muatLibraryQR();

        new QRCode(document.getElementById("kodeQR"), {
            text: "RUMAHKITA|BOOKING:" + booking.id +
                "|NOMINAL:" + booking.nominal,
            width: 200,
            height: 200
        });
    } catch (error) {
        document.getElementById("kodeQR").textContent =
            "Kode QR gagal dimuat. Periksa koneksi internet.";
    }
}

document.getElementById("tombolBayar")
    .addEventListener("click", function() {
        if (!bookingAktif) return;

        bookingAktif.status = "Berhasil (Simulasi)";
        simpanData("rk_booking", dataBooking);

        document.getElementById("statusPembayaran").textContent =
            "Booking Berhasil! Status: " + bookingAktif.status;

        this.disabled = true;
        this.textContent = "Pembayaran Simulasi Selesai";

        alert(
            "Booking berhasil dibuat!\n" +
            "Kode Booking: " + bookingAktif.id +
            "\nRumah: " + bookingAktif.rumah
        );
    });

// ==========================================
// MENAMBAHKAN RUMAH BARU
// ==========================================

document.getElementById("formRumah")
    .addEventListener("submit", function(event) {
        event.preventDefault();

        const rumahBaru = {
            id: "RM" + Date.now(),
            nama: document.getElementById("namaRumah").value.trim(),
            lokasi: document.getElementById("lokasiRumah").value.trim(),
            harga: Number(document.getElementById("hargaRumah").value),
            kamar: Number(document.getElementById("kamarRumah").value),
            foto: document.getElementById("fotoRumah").value.trim()
        };

        if (
            !rumahBaru.nama ||
            !rumahBaru.lokasi ||
            rumahBaru.harga <= 0 ||
            rumahBaru.kamar <= 0
        ) {
            alert("Silakan isi data rumah dengan benar.");
            return;
        }

        dataRumah.push(rumahBaru);
        simpanData("rk_rumah", dataRumah);

        this.reset();
        cariRumah();

        alert("Rumah berhasil ditambahkan!");

        document.getElementById("rumah").scrollIntoView({
            behavior: "smooth"
        });
    });

// ==========================================
// EVENT PENCARIAN
// ==========================================

document.getElementById("keyword")
    .addEventListener("input", cariRumah);

document.getElementById("filterHarga")
    .addEventListener("change", cariRumah);

// ==========================================
// MENJALANKAN WEBSITE
// ==========================================

buatFiturTambahan();
perbaruiTombolAkun();
cariRumah();
