document.addEventListener("DOMContentLoaded", () => {
  /* Fallback Otomatis Jika Foto Gagal Dimuat (Offline) */
  document.querySelectorAll("img").forEach((img) => {
    img.addEventListener("error", () => {
      const label = encodeURIComponent(img.alt || "Aksara & Seduh");
      img.src = `data:image/svg+xml;charset=UTF-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='400'%3E%3Crect width='100%25' height='100%25' fill='%23efe9dd'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%239a5829' font-family='Georgia, serif' font-size='22'%3E${label}%3C/text%3E%3C/svg%3E`;
    }, { once: true });
  });

  /* Toast Notification */
  const toastEl = document.getElementById("toast");
  let toastTimer;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  /* Dark / Light Mode Toggle */
  const themeToggleBtn = document.getElementById("themeToggle");
  const iconMoon = document.querySelector(".icon-moon");
  const iconSun = document.querySelector(".icon-sun");

  function syncThemeIcons(isDark) {
    if (iconMoon && iconSun) {
      iconMoon.classList.toggle("hidden", isDark);
      iconSun.classList.toggle("hidden", !isDark);
    }
  }

  if (localStorage.getItem("aksara-seduh-theme") === "dark") {
    document.body.classList.add("dark-mode");
    syncThemeIcons(true);
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      document.body.classList.toggle("dark-mode");
      const isDark = document.body.classList.contains("dark-mode");
      syncThemeIcons(isDark);
      localStorage.setItem("aksara-seduh-theme", isDark ? "dark" : "light");
      showToast(isDark ? "Mode Lampu Baca Malam aktif" : "Mode Siang aktif");
    });
  }

  /* Mobile Nav & Scroll Progress */
  const menuToggleBtn = document.getElementById("menuToggle");
  const mainNav = document.getElementById("mainNav");
  if (menuToggleBtn && mainNav) {
    menuToggleBtn.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("open");
      menuToggleBtn.setAttribute("aria-expanded", String(isOpen));
    });
  }

  const scrollProgressEl = document.getElementById("scrollProgress");
  window.addEventListener("scroll", () => {
    if (!scrollProgressEl) return;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
    scrollProgressEl.style.width = `${pct}%`;
  });

  /* Pemilih Opsi Cold / Hot pada Kartu Menu */
  document.querySelectorAll(".temp-selector").forEach((group) => {
    group.addEventListener("click", (e) => {
      const btn = e.target.closest(".temp-btn");
      if (!btn) return;
      group.querySelectorAll(".temp-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
    });
  });

  /* Global Slide-Over Keranjang Pesanan */
  const openCartBtn = document.getElementById("openCartBtn");
  const closeCartBtn = document.getElementById("closeCartBtn");
  const cartDrawer = document.getElementById("cartDrawer");
  const cartBackdrop = document.getElementById("cartBackdrop");
  const navCartCount = document.getElementById("navCartCount");
  const drawerCartList = document.getElementById("drawerCartList");
  const drawerTotalPrice = document.getElementById("drawerTotalPrice");
  const drawerPromoInput = document.getElementById("drawerPromoInput");
  const drawerPromoBtn = document.getElementById("drawerPromoBtn");
  const drawerDiscountText = document.getElementById("drawerDiscountText");
  const drawerCheckoutForm = document.getElementById("drawerCheckoutForm");
  const drawerReceipt = document.getElementById("drawerReceipt");
  const addCartBtns = document.querySelectorAll(".add-cart-btn");

  let cart = JSON.parse(localStorage.getItem("aksara-seduh-cart") || "[]");
  let discountRate = 0;

  function formatRupiah(num) {
    return "Rp " + Math.round(num).toLocaleString("id-ID");
  }

  function openCart() {
    if (cartDrawer && cartBackdrop) {
      cartDrawer.classList.add("open");
      cartBackdrop.classList.remove("hidden");
    }
  }

  function closeCart() {
    if (cartDrawer && cartBackdrop) {
      cartDrawer.classList.remove("open");
      cartBackdrop.classList.add("hidden");
    }
  }

  function renderGlobalCart() {
    localStorage.setItem("aksara-seduh-cart", JSON.stringify(cart));
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const finalTotal = subtotal * (1 - discountRate);

    if (navCartCount) navCartCount.textContent = String(totalQty);
    if (drawerTotalPrice) drawerTotalPrice.textContent = formatRupiah(finalTotal);
    if (drawerDiscountText) drawerDiscountText.classList.toggle("hidden", discountRate === 0);

    if (!drawerCartList) return;
    if (cart.length === 0) {
      drawerCartList.innerHTML = `<p class="body-muted">Keranjang pesanan masih kosong. Tambahkan minuman, hidangan, atau buku dari halaman Beranda maupun Menu &amp; Buku.</p>`;
      return;
    }

    drawerCartList.innerHTML = "";
    cart.forEach((item, idx) => {
      const row = document.createElement("div");
      row.className = "cart-row";
      row.innerHTML = `
        <div>
          <strong>${item.name}</strong>
          <div class="mono-label">${formatRupiah(item.price)} x ${item.qty}</div>
        </div>
        <div class="qty-group">
          <button type="button" class="qty-btn" data-act="dec" data-i="${idx}">−</button>
          <span>${item.qty}</span>
          <button type="button" class="qty-btn" data-act="inc" data-i="${idx}">+</button>
        </div>
      `;
      drawerCartList.appendChild(row);
    });
  }

  renderGlobalCart();

  if (openCartBtn) openCartBtn.addEventListener("click", openCart);
  if (closeCartBtn) closeCartBtn.addEventListener("click", closeCart);
  if (cartBackdrop) cartBackdrop.addEventListener("click", closeCart);

  addCartBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const baseName = btn.getAttribute("data-name");
      const price = Number(btn.getAttribute("data-price"));
      const parentCard = btn.closest(".card");
      const activeTempBtn = parentCard ? parentCard.querySelector(".temp-btn.active") : null;
      const finalName = activeTempBtn ? `${baseName} (${activeTempBtn.getAttribute("data-temp")})` : baseName;

      const existing = cart.find((item) => item.name === finalName);
      if (existing) existing.qty += 1;
      else cart.push({ name: finalName, price, qty: 1 });

      renderGlobalCart();
      showToast(`${finalName} masuk ke keranjang`);
    });
  });

  if (drawerCartList) {
    drawerCartList.addEventListener("click", (e) => {
      const target = e.target;
      if (!target.classList.contains("qty-btn")) return;
      const idx = Number(target.getAttribute("data-i"));
      const act = target.getAttribute("data-act");
      if (act === "inc") cart[idx].qty += 1;
      else if (act === "dec") {
        cart[idx].qty -= 1;
        if (cart[idx].qty <= 0) cart.splice(idx, 1);
      }
      renderGlobalCart();
    });
  }

  if (drawerPromoBtn && drawerPromoInput) {
    drawerPromoBtn.addEventListener("click", () => {
      const code = drawerPromoInput.value.trim().toUpperCase();
      if (code === "VETERAN10" || code === "UPNVJ10") {
        discountRate = 0.1;
        renderGlobalCart();
        showToast("Diskon 10% berhasil diterapkan!");
      } else {
        discountRate = 0;
        renderGlobalCart();
        showToast("Kode tidak valid. Coba kode: VETERAN10");
      }
    });
  }

  if (drawerCheckoutForm && drawerReceipt) {
    drawerCheckoutForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const custName = document.getElementById("drawerCustName").value.trim();
      const tableInfo = document.getElementById("drawerTableInfo").value.trim();

      if (cart.length === 0) {
        showToast("Pilih minimal 1 menu atau buku terlebih dahulu.");
        return;
      }
      if (!custName || !tableInfo) {
        showToast("Isi nama pemesan dan nomor meja atau takeaway.");
        return;
      }

      const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
      const total = subtotal * (1 - discountRate);

      drawerReceipt.innerHTML = `
        <strong>Pesanan Diterima!</strong><br/>
        Pemesan: ${custName} (${tableInfo})<br/>
        Total: <strong>${formatRupiah(total)}</strong><br/>
        Silakan konfirmasi di kasir saat pesanan siap.
      `;
      drawerReceipt.classList.remove("hidden");
      cart = [];
      discountRate = 0;
      renderGlobalCart();
      drawerCheckoutForm.reset();
      showToast("Pesanan berhasil dikirim!");
    });
  }

  /* FAQ Accordion */
  document.querySelectorAll(".accordion-header").forEach((header) => {
    header.addEventListener("click", () => {
      const item = header.parentElement;
      const isOpen = item.classList.contains("active");

      document.querySelectorAll(".accordion-item").forEach((el) => {
        el.classList.remove("active");
        el.querySelector(".accordion-header").setAttribute("aria-expanded", "false");
        el.querySelector(".acc-icon").textContent = "+";
      });

      if (!isOpen) {
        item.classList.add("active");
        header.setAttribute("aria-expanded", "true");
        header.querySelector(".acc-icon").textContent = "−";
      }
    });
  });

  /* Salin Alamat & Denah 12 Meja */
  const copyAddressBtn = document.getElementById("copyAddressBtn");
  if (copyAddressBtn) {
    copyAddressBtn.addEventListener("click", () => {
      const addr = copyAddressBtn.getAttribute("data-copy");
      if (navigator.clipboard && addr) {
        navigator.clipboard.writeText(addr);
        showToast("Alamat kedai berhasil disalin!");
      }
    });
  }

  const tableButtons = document.querySelectorAll(".table-item.free");
  const selectedTableHeading = document.getElementById("selectedTableHeading");
  const selectedTableDesc = document.getElementById("selectedTableDesc");
  const selectedMetaBox = document.getElementById("selectedMetaBox");
  const metaFloor = document.getElementById("metaFloor");
  const metaSeats = document.getElementById("metaSeats");
  const metaNote = document.getElementById("metaNote");
  const submitBookingBtn = document.getElementById("submitBookingBtn");
  const seatBookingForm = document.getElementById("seatBookingForm");
  const bookingConfirmation = document.getElementById("bookingConfirmation");
  let activeTableBtn = null;

  if (tableButtons.length > 0 && seatBookingForm) {
    tableButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.classList.contains("busy")) return;
        tableButtons.forEach((t) => t.classList.remove("selected"));
        btn.classList.add("selected");
        activeTableBtn = btn;

        selectedTableHeading.textContent = `Meja ${btn.getAttribute("data-code")}`;
        selectedTableDesc.textContent = "Meja tersedia untuk reservasi hari ini.";
        selectedMetaBox.classList.remove("hidden");
        metaFloor.textContent = btn.getAttribute("data-floor");
        metaSeats.textContent = btn.getAttribute("data-seats");
        metaNote.textContent = btn.getAttribute("data-note");
        submitBookingBtn.disabled = false;
      });
    });

    seatBookingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!activeTableBtn) return;

      const name = document.getElementById("bookerName").value.trim();
      const time = document.getElementById("bookerTime").value;
      if (!name || !time) {
        showToast("Lengkapi nama dan jam kedatangan.");
        return;
      }

      const code = activeTableBtn.getAttribute("data-code");
      activeTableBtn.classList.remove("selected", "free");
      activeTableBtn.classList.add("busy");
      activeTableBtn.disabled = true;
      activeTableBtn.querySelector("span").textContent = "Dipesan";

      bookingConfirmation.innerHTML = `
        <strong>Reservasi Berhasil!</strong><br/>
        Meja <strong>${code}</strong> tercatat atas nama <strong>${name}</strong> pukul <strong>${time} WIB</strong>.
      `;
      bookingConfirmation.classList.remove("hidden");
      submitBookingBtn.disabled = true;
      activeTableBtn = null;
      seatBookingForm.reset();
      showToast(`Meja ${code} berhasil direservasi!`);
    });
  }

  /* Filter Katalog, Search, Favorit & Modal */
  const filterBtns = document.querySelectorAll(".filter-btn");
  const catalogCards = document.querySelectorAll(".catalog-card");
  const searchInput = document.getElementById("catalogSearch");
  const catalogCounter = document.getElementById("catalogCounter");
  const emptyCatalog = document.getElementById("emptyCatalog");
  const favBtns = document.querySelectorAll(".fav-btn");
  const favCountEl = document.getElementById("favCount");

  let favorites = JSON.parse(localStorage.getItem("aksara-seduh-favs") || "[]");
  let selectedCat = "all";
  let queryText = "";

  function updateFavUI() {
    if (favCountEl) favCountEl.textContent = String(favorites.length);
    favBtns.forEach((btn) => {
      const id = btn.getAttribute("data-fav");
      btn.classList.toggle("active", favorites.includes(id));
    });
  }

  function filterCatalog() {
    if (catalogCards.length === 0) return;
    let visible = 0;

    catalogCards.forEach((card) => {
      const cat = card.getAttribute("data-category");
      const id = card.getAttribute("data-item-id");
      const text = card.textContent.toLowerCase();

      const matchCat =
        selectedCat === "all" ||
        (selectedCat === "favorites" ? favorites.includes(id) : cat === selectedCat);
      const matchSearch = text.includes(queryText);

      if (matchCat && matchSearch) {
        card.classList.remove("hidden");
        visible++;
      } else {
        card.classList.add("hidden");
      }
    });

    if (catalogCounter) catalogCounter.textContent = `Menampilkan ${visible} dari ${catalogCards.length} item`;
    if (emptyCatalog) emptyCatalog.classList.toggle("hidden", visible > 0);
  }

  if (favBtns.length > 0) {
    updateFavUI();
    favBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-fav");
        if (favorites.includes(id)) {
          favorites = favorites.filter((item) => item !== id);
          showToast("Dihapus dari favorit.");
        } else {
          favorites.push(id);
          showToast("Ditambahkan ke favorit!");
        }
        localStorage.setItem("aksara-seduh-favs", JSON.stringify(favorites));
        updateFavUI();
        filterCatalog();
      });
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      selectedCat = btn.getAttribute("data-filter");
      filterCatalog();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      queryText = e.target.value.trim().toLowerCase();
      filterCatalog();
    });
  }

  const itemDetails = {
    aren: { category: "Kopi", title: "Es Kopi Susu Gula Aren", meta: "Best Seller", desc: "Racikan espresso house blend dengan susu segar dan gula aren organik. Seimbang antara gurih susu, manis karamel aren, dan aroma kopi.", pairing: "Pas dinikmati bersama French Butter Croissant atau saat membaca novel di Lantai 1." },
    latte: { category: "Kopi", title: "Caffè Latte", meta: "Cold / Hot", desc: "Satu shot espresso yang dituang ke dalam susu lembut bertekstur halus. Gula cair disediakan terpisah sesuai selera.", pairing: "Teman klasik untuk bacaan pagi dan diskusi santai." },
    americano: { category: "Kopi", title: "Americano", meta: "Cold / Hot • Tanpa Gula", desc: "Kombinasi espresso dan air mineral yang menghasilkan cita rasa kopi bersih tanpa susu.", pairing: "Cocok untuk menjaga fokus belajar atau bekerja di Lantai 2." },
    caramel: { category: "Kopi", title: "Caramel Macchiato", meta: "Cold / Hot", desc: "Perpaduan susu segar, sirup vanila ringan, espresso, dan lapisan saus karamel di atasnya.", pairing: "Pilihan tepat untuk pencinta kopi dengan sentuhan rasa manis." },
    lychee: { category: "Teh", title: "Lychee Iced Tea", meta: "Best Seller", desc: "Seduhan teh hitam aromatik dengan manis segar buah leci utuh yang menyegarkan.", pairing: "Cocok dipadukan dengan Nasi Ayam Sambal Matah." },
    chamomile: { category: "Teh", title: "Chamomile Honey Tea", meta: "Hot • Bebas Kafein", desc: "Bunga kamomil kering yang diseduh hangat dengan tambahan madu hutan murni.", pairing: "Membantu tubuh lebih rileks saat membaca buku sebelum pulang." },
    earlgrey: { category: "Teh", title: "Earl Grey Milk Tea", meta: "Cold / Hot", desc: "Seduhan teh hitam bergamot klasik dengan susu segar lembut dan tingkat manis pas.", pairing: "Pas dinikmati bersama Cinnamon Churros." },
    matcha: { category: "Non-Kopi", title: "Kyoto Matcha Latte", meta: "Cold / Hot", desc: "Teh hijau Jepang yang dikocok hingga halus dan disajikan bersama susu segar dingin maupun hangat.", pairing: "Alternatif lembut bagi pengunjung yang menghindari kopi." },
    chocolate: { category: "Non-Kopi", title: "Signature Dark Chocolate", meta: "Cold / Hot", desc: "Minuman cokelat pekat dengan tekstur lembut dan tingkat kemanisan yang tidak bikin enek.", pairing: "Sangat nikmat dinikmati saat hujan atau malam hari." },
    taro: { category: "Non-Kopi", title: "Ube Taro Velvet Latte", meta: "Cold", desc: "Racikan talas ungu lembut berpadu susu segar creamy dingin dengan cita rasa manis gurih yang menenangkan.", pairing: "Favorit untuk menemani sesi baca santai di sofa Lantai 1." },
    tiramisu: { category: "Non-Kopi", title: "Creamy Tiramisu Latte", meta: "Cold", desc: "Minuman dingin non-kopi beraroma tiramisu dengan lapisan krim keju lembut dan taburan kakao.", pairing: "Cocok dipadukan dengan French Butter Croissant." },
    katsu: { category: "Makanan Berat", title: "Chicken Katsu Curry Rice", meta: "Best Seller", desc: "Nasi pulen hangat dengan dada ayam katsu renyah dan saus kari Jepang kental berisi potongan wortel serta kentang.", pairing: "Paling pas dipesan bersama Cold Americano atau Lychee Iced Tea." },
    matah: { category: "Makanan Berat", title: "Nasi Ayam Sambal Matah", meta: "Favorit", desc: "Ayam goreng renyah di atas nasi hangat dengan sambal matah iris segar, daun jeruk, dan telur mata sapi.", pairing: "Segar disantap bersama Es Kopi Susu Gula Aren." },
    carbonara: { category: "Makanan Berat", title: "Beef Creamy Carbonara", meta: "Rekomendasi", desc: "Pasta spaghetti dengan saus krim keju parmesan, potongan daging sapi asap, dan taburan peterseli.", pairing: "Cocok dipadukan dengan Earl Grey Milk Tea." },
    croissant: { category: "Makanan Ringan", title: "French Butter Croissant", meta: "Best Seller", desc: "Croissant mentega renyah di luar dan lembut berlapis di dalam, disajikan hangat.", pairing: "Pasangan klasik untuk Caffè Latte atau Signature Dark Chocolate." },
    fries: { category: "Makanan Ringan", title: "Crispy French Fries", meta: "Favorit", desc: "Kentang goreng renyah dan gurih yang disajikan hangat lengkap dengan cocolan saus sambal serta mayones.", pairing: "Camilan praktis untuk berbagi di meja kelompok." },
    churros: { category: "Makanan Ringan", title: "Cinnamon Churros & Dip", meta: "Manis", desc: "Churros renyah bertabur gula kayu manis yang disajikan hangat dengan saus dark chocolate.", pairing: "Nikmat disantap bersama Hot Americano atau Kyoto Matcha Latte." },
    laut: { category: "Buku • Fiksi Sejarah", title: "Laut Bercerita — Leila S. Chudori", meta: "Penerbit KPG • 379 Halaman", desc: "Novel yang mengikuti kisah Biru Laut dan kawan-kawannya di tahun 1998 serta perjuangan keluarga mencari kejelasan nasib orang-orang terkasih.", pairing: "Tersedia salinan baca gratis di rak Lantai 1 maupun edisi baru tersegel." },
    teras: { category: "Buku • Pengembangan Diri", title: "Filosofi Teras — Henry Manampiring", meta: "Penerbit Kompas • 346 Halaman", desc: "Membahas filsafat Stoisisme dengan bahasa ringan dan relevan untuk menghadapi kecemasan serta tekanan hidup modern.", pairing: "Salah satu buku non-fiksi yang paling sering dibaca pengunjung." },
    atomic: { category: "Buku • Produktivitas", title: "Atomic Habits — James Clear", meta: "Penerbit GPU • 356 Halaman", desc: "Menjelaskan bagaimana perubahan kecil sebesar 1% setiap hari mampu membentuk sistem kebiasaan yang bertahan lama.", pairing: "Cocok dibaca di zona tenang Lantai 2." },
    bumi: { category: "Buku • Sastra Klasik", title: "Bumi Manusia — Pramoedya Ananta Toer", meta: "Lentera Dipantara • 535 Halaman", desc: "Kisah Minke, pemuda pribumi terpelajar di masa kolonial Hindia Belanda, yang belajar tentang keadilan, cinta, dan harga diri.", pairing: "Bacaan wajib bagi pencinta sastra klasik Indonesia." },
    cantik: { category: "Buku • Fiksi Sastra", title: "Cantik Itu Luka — Eka Kurniawan", meta: "Penerbit GPU • 482 Halaman", desc: "Kisah epik Dewi Ayu dan keluarganya yang memadukan sejarah Indonesia dengan gaya penceritaan sastra dunia.", pairing: "Tersedia di rak sastra Indonesia." },
    design: { category: "Buku • Desain & Kreatif", title: "The Design of Everyday Things — Don Norman", meta: "Basic Books • Edisi Impor • 368 Halaman", desc: "Mengupas prinsip psikologi di balik benda-benda di sekitar kita dan bagaimana antarmuka dirancang agar mudah dipahami pengguna.", pairing: "Favorit pengunjung dari bidang desain dan teknologi." }
  };

  const detailModal = document.getElementById("detailModal");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const detailBtns = document.querySelectorAll(".detail-btn");

  if (detailModal && detailBtns.length > 0) {
    detailBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const info = itemDetails[btn.getAttribute("data-id")];
        if (!info) return;

        document.getElementById("modalCategory").textContent = info.category;
        document.getElementById("modalTitle").textContent = info.title;
        document.getElementById("modalMeta").textContent = info.meta;
        document.getElementById("modalDesc").textContent = info.desc;
        document.getElementById("modalPairing").textContent = info.pairing;
        detailModal.classList.remove("hidden");
      });
    });

    if (closeModalBtn) closeModalBtn.addEventListener("click", () => detailModal.classList.add("hidden"));
    detailModal.addEventListener("click", (e) => {
      if (e.target === detailModal) detailModal.classList.add("hidden");
    });
  }
});