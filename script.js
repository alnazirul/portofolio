document.addEventListener("DOMContentLoaded", () => {
  // 1. Scroll reveal untuk kontainer section utama
  const targets = document.querySelectorAll("section > .wrap");
  targets.forEach((el) => el.classList.add("reveal"));

  // 2. Intersection Observer (efek muncul sekali)
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("active");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.05, rootMargin: "0px 0px 40px 0px" }
  );
  targets.forEach((el) => observer.observe(el));

  // 3. Kontrol Jeda/Putar Simulasi Diagram SVG (R-39)
  const diagramSvg = document.getElementById("replicationDiagram");
  const diagramToggle = document.getElementById("diagramToggle");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (diagramSvg && diagramToggle) {
    const setSimulationPaused = (paused) => {
      if (paused) {
        if (typeof diagramSvg.pauseAnimations === "function") diagramSvg.pauseAnimations();
        diagramToggle.setAttribute("aria-pressed", "true");
        diagramToggle.textContent = "Putar Simulasi";
      } else {
        if (typeof diagramSvg.unpauseAnimations === "function") diagramSvg.unpauseAnimations();
        diagramToggle.setAttribute("aria-pressed", "false");
        diagramToggle.textContent = "Jeda Simulasi";
      }
    };

    if (prefersReducedMotion) {
      setSimulationPaused(true);
    }

    diagramToggle.addEventListener("click", () => {
      const isPaused = diagramToggle.getAttribute("aria-pressed") === "true";
      setSimulationPaused(!isPaused);
    });
  }

  // 4. Sticky Header, Back to Top, & Scrollspy (Tunggal & Throttled via requestAnimationFrame)
  const header = document.querySelector("header.top");
  const backToTopBtn = document.getElementById("backToTop");
  const sections = document.querySelectorAll("section[id]");
  const navLinks = document.querySelectorAll('nav a[href^="#"]');

  const onScrollUpdate = () => {
    const y = window.scrollY;

    // Sticky Navbar
    if (header) {
      header.classList.toggle("scrolled", y > 24);
    }

    // Tombol Back to Top
    if (backToTopBtn) {
      backToTopBtn.classList.toggle("show", y > 300);
    }

    // Scrollspy
    const scrollPos = y + 140;
    let currentId = "";

    if (window.innerHeight + y >= document.documentElement.scrollHeight - 20) {
      currentId = "kontak";
    } else {
      sections.forEach((sec) => {
        const top = sec.offsetTop;
        const height = sec.offsetHeight;
        if (scrollPos >= top && scrollPos < top + height) {
          currentId = sec.getAttribute("id");
        }
      });
    }

    navLinks.forEach((link) => {
      link.classList.toggle("active", Boolean(currentId && link.getAttribute("href") === `#${currentId}`));
    });
  };

  let ticking = false;
  window.addEventListener("scroll", () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        onScrollUpdate();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  onScrollUpdate();

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // 5. Salin Email ke Clipboard
  const copyEmailBtn = document.getElementById("copyEmailBtn");
  const copyToast = document.getElementById("copyToast");
  const emailAddress = "alnazirul.work@gmail.com";
  let toastTimeout;

  if (copyEmailBtn && copyToast) {
    copyEmailBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(emailAddress);
      } catch {
        const temp = document.createElement("input");
        temp.value = emailAddress;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
      }

      const originalHTML = copyEmailBtn.innerHTML;
      copyEmailBtn.classList.add("copied");
      copyEmailBtn.innerHTML = `
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          `;

      copyToast.classList.add("show");
      clearTimeout(toastTimeout);
      toastTimeout = setTimeout(() => {
        copyToast.classList.remove("show");
        copyEmailBtn.classList.remove("copied");
        copyEmailBtn.innerHTML = originalHTML;
      }, 2200);
    });
  }

  // 6. Mobile Hamburger Menu
  const menuToggle = document.getElementById("menuToggle");
  const primaryNav = document.getElementById("primaryNav");

  if (menuToggle && primaryNav) {
    const closeMenu = () => {
      primaryNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Buka menu navigasi");
    };

    menuToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = primaryNav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Tutup menu navigasi" : "Buka menu navigasi");
    });

    primaryNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest("header.top")) {
        closeMenu();
      }
    });
  }

  // Modal Detail Proyek & Dokumentasi
  const projectDetails = {
    "smpit-bunayya": {
      year: "2026",
      title: "Revitalisasi Infrastruktur Jaringan SMPIT Bunayya Lhokseumawe",
      description:
        "Berkontribusi sebagai bagian dari tim CerdasWeb yang dipimpin Bapak Suhaili Sahibul Muna, M.Kom. dalam membangun ulang jaringan lokal SMPIT Bunayya Lhokseumawe. Infrastruktur yang diperbarui berhasil mendukung konektivitas sekitar 150 pengguna selama ujian akhir semester.",
      tasks: [
        "Mengonfigurasi ulang router MikroTik secara langsung melalui WinBox.",
        "Menerapkan manajemen bandwidth menggunakan Simple Queue dan PCQ.",
        "Memetakan ulang visual topologi jaringan menggunakan Cisco Packet Tracer.",
        "Mengonfigurasi tiga access point Ruijie RG-RAP2260(G)."
      ],
      tags: [
        "MikroTik",
        "Simple Queue & PCQ",
        "Cisco Packet Tracer",
        "Wireless Access Point",
        "Network Topology"
      ],
      // Foto dokumentasi:
      images: [
        { src: "projects/1/smpit-topologi.png", caption: "Visualisasi Topologi Jaringan SMPIT Bunayya Lhokseumawe" },
        { src: "projects/1/konfigurasi-simplequeue-pcq.png", caption: "Konfigurasi Simple Queue & PCQ" },
      ]
    },
    "ai-exam-cheat": {
      year: "2025 – 2026",
      title: "Sistem AI Deteksi Kecurangan Ujian",
      description:
        "Berkontribusi dalam tim yang dipimpin Bapak Muhammad Kahfi Aulia, M.Cs. dalam mengembangkan aplikasi pengawasan berbasis AI untuk mendeteksi indikasi kecurangan saat ujian secara real-time menggunakan computer vision.",
      tasks: [
        "Melatih dan mengintegrasikan model deteksi objek/pose untuk mengenali aktivitas mencurigakan.",
        "Mengembangkan alur pemrosesan video real-time dengan pencatatan log otomatis.",
        "Melakukan pengujian akurasi dan performa sistem pada skenario simulasi ujian."
      ],
      tags: [
        "Artificial Intelligence",
        "Computer Vision",
        "Real-Time Detection"
      ],
      images: [
        { src: "projects/2/antarmuka-dashboard-1.png", caption: "Tampilan Antarmuka Pengawasan Real-Time" },
        { src: "projects/2/antarmuka-dashboard-2.png", caption: "Tampilan Antarmuka Pengawasan Real-Time" },
        { src: "projects/2/antarmuka-dashboard-3.png", caption: "Tampilan Antarmuka Pengawasan Real-Time" },
      ]
    },
    "retinopati-diabetik": {
      year: "2025 – 2026",
      title: "Deteksi Dini Retinopati Diabetik",
      description:
        "Mengembangkan model AI terapan untuk menganalisis dan mendeteksi kondisi retinopati diabetik secara dini dari citra fundus retina, dengan dipimpin langsung oleh Bapak Muhammad Kahfi Aulia, M.Cs. sebagai kepala proyek.",
      tasks: [
        "Melakukan pra-pemrosesan dan augmentasi dataset citra fundus retina.",
        "Melatih serta mengevaluasi model klasifikasi berbasis deep learning.",
        "Menguji akurasi prediksi untuk membantu skrining dini tingkat keparahan retinopati diabetik."
      ],
      tags: [
        "AI Medis",
        "Image Processing",
        "Deep Learning"
      ],
      images: [
        { src: "projects/3/antarmuka-dashboard.png", caption: "Tampilan Antarmuka Aplikasi" },
        { src: "projects/3/result-deteksi-retinopati.png", caption: "Hasil Prediksi dari Citra Retina" },
        { src: "projects/3/foto-presentasi.jpeg", caption: "Presentasi Hasil Akhir" },
      ]
    },
    "iot-maggot": {
      year: "2024",
      title: "IoT Monitoring & Kontrol Suhu Rumah Maggot",
      description:
        "Sistem monitoring dan otomatisasi kendali suhu berbasis mikrokontroler WeMos D1 (ESP8266) yang terhubung ke aplikasi Blynk untuk menjaga kestabilan suhu dan kelembapan lingkungan budidaya maggot.",
      tasks: [
        "Merancang skema rangkaian dan menghubungkan sensor suhu & kelembapan DHT22 ke board WeMos D1.",
        "Mengintegrasikan dua modul relay 1-channel untuk mengendalikan kipas pendingin dan lampu pemanas secara otomatis.",
        "Menghubungkan perangkat ke platform IoT Blynk untuk pemantauan data sensor dan kontrol jarak jauh."
      ],
      tags: [
        "IoT",
        "WeMos D1",
        "DHT22",
        "Relay Module",
        "Blynk"
      ],
      images: [
        { src: "projects/4/wiring-diagram.jpg", caption: "Wiring Diagram Sistem" }
      ]
    },
    "unbp-lan": {
      year: "2025 – 2026",
      title: "Instalasi Jaringan Lokal (LAN) Gedung Universitas",
      description:
        "Merancang, memasang, dan mengonfigurasi infrastruktur jaringan lokal (LAN) berbasis MikroTik untuk tiga gedung perkuliahan di Universitas Bumi Persada, yaitu Gedung D, Gedung E, dan Gedung F.",
      tasks: [
        "Melakukan instalasi dan penataan jaringan lokal (LAN) untuk mencakup area Gedung D, Gedung E, dan Gedung F.",
        "Mengonfigurasi router MikroTik melalui WinBox termasuk routing dan pembagian subnetting tiap gedung.",
        "Melakukan penarikan kabel, terminasi konektor, serta pengujian konektivitas antar-ruangan di ketiga gedung."
      ],
      tags: [
        "MikroTik",
        "WinBox",
        "LAN Routing",
        "Subnetting"
      ],
      images: [
        { src: "projects/5/instalasi-dan-manajemen-switch.jpg", caption: "Instalasi kabel UTP dan Manajemen Switch" },
        { src: "projects/5/pengujian-dan-pengecekan-perangkat.jpg", caption: "Pengujian dan Pengujian Perangkat" },
        { src: "projects/5/proses-pemasangan-dan-pengecekan-ap.jpg", caption: "Proses Pemasangan dan Pengecekan Access Point" },
      ]
    }
  };

  const modal = document.getElementById("projectModal");
  const modalClose = document.getElementById("modalClose");
  const modalYear = document.getElementById("modalYear");
  const modalTitle = document.getElementById("modalTitle");
  const modalDesc = document.getElementById("modalDesc");
  const modalListWrap = document.getElementById("modalListWrap");
  const modalList = document.getElementById("modalList");
  const modalGalleryWrap = document.getElementById("modalGalleryWrap");
  const modalGallery = document.getElementById("modalGallery");
  const modalTags = document.getElementById("modalTags");
  let lastTriggerBtn = null;
  const lightbox = document.getElementById("imageLightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");
  let lastImgTrigger = null;

  const openLightbox = (src, caption, triggerEl) => {
    if (!lightbox || !lightboxImg) return;
    lastImgTrigger = triggerEl || null;
    lightboxImg.src = src;
    lightboxImg.alt = caption || "Dokumentasi proyek";
    lightboxCaption.textContent = caption || "";
    lightbox.hidden = false;
    requestAnimationFrame(() => lightbox.classList.add("open"));
    lightboxClose.focus();
  };

  const closeLightbox = () => {
    if (!lightbox || lightbox.hidden) return;
    lightbox.classList.remove("open");
    setTimeout(() => {
      lightbox.hidden = true;
      lightboxImg.src = "";
      lightboxCaption.textContent = "";
      if (lastImgTrigger) {
        lastImgTrigger.focus();
        lastImgTrigger = null;
      }
    }, 200);
  };

  const openProjectModal = (key, triggerBtn) => {
    const data = projectDetails[key];
    if (!data || !modal) return;

    lastTriggerBtn = triggerBtn;
    modalYear.textContent = data.year;
    modalTitle.textContent = data.title;
    modalDesc.textContent = data.description;

    modalList.replaceChildren();
    if (data.tasks && data.tasks.length > 0) {
      data.tasks.forEach((item) => {
        const li = document.createElement("li");
        li.textContent = item;
        modalList.appendChild(li);
      });
      modalListWrap.hidden = false;
    } else {
      modalListWrap.hidden = true;
    }

    modalGallery.replaceChildren();
    if (data.images && data.images.length > 0) {
      data.images.forEach((imgData) => {
        const fig = document.createElement("figure");
        fig.className = "modal-figure";

        const img = document.createElement("img");
        img.src = imgData.src;
        img.alt = imgData.caption || data.title;
        img.loading = "lazy";
        img.tabIndex = 0;
        img.setAttribute("role", "button");
        img.setAttribute("aria-label", `Perbesar gambar: ${imgData.caption || data.title}`);
        img.addEventListener("click", () => openLightbox(imgData.src, imgData.caption || "", img));
        img.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openLightbox(imgData.src, imgData.caption || "", img);
          }
        });
        img.addEventListener("error", () => {
          const errBox = document.createElement("div");
          errBox.className = "modal-img-error";
          errBox.textContent = "Gambar dokumentasi gagal dimuat.";
          img.replaceWith(errBox);
        });
        fig.appendChild(img);

        if (imgData.caption) {
          const cap = document.createElement("figcaption");
          cap.textContent = imgData.caption;
          fig.appendChild(cap);
        }

        modalGallery.appendChild(fig);
      });
      modalGalleryWrap.hidden = false;
    } else {
      modalGalleryWrap.hidden = true;
    }

    modalTags.replaceChildren();
    if (data.tags) {
      data.tags.forEach((tag) => {
        const span = document.createElement("span");
        span.className = "tag";
        span.textContent = tag;
        modalTags.appendChild(span);
      });
    }

    modal.hidden = false;
    document.body.classList.add("modal-open");
    requestAnimationFrame(() => modal.classList.add("open"));
    modalClose.focus();
  };

  const closeProjectModal = () => {
    if (!modal || modal.hidden) return;
    modal.classList.remove("open");
    document.body.classList.remove("modal-open");
    setTimeout(() => {
      modal.hidden = true;
      if (lastTriggerBtn) {
        lastTriggerBtn.focus();
        lastTriggerBtn = null;
      }
    }, 200);
  };

  document.querySelectorAll(".detail-btn[data-project]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openProjectModal(btn.getAttribute("data-project"), btn);
    });
  });

  if (lightbox && lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) {
        closeLightbox();
      }
    });
  }

  if (modal && modalClose) {
    modalClose.addEventListener("click", closeProjectModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        closeProjectModal();
      }
    });
    document.addEventListener("keydown", (e) => {
      // Prioritaskan tutup lightbox dulu jika sedang terbuka
      if (lightbox && !lightbox.hidden) {
        if (e.key === "Escape") {
          closeLightbox();
        }
        return;
      }

      if (modal.hidden) return;
      if (e.key === "Escape") {
        closeProjectModal();
        return;
      }
      if (e.key === "Tab") {
        const focusables = modal.querySelectorAll(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }
});
