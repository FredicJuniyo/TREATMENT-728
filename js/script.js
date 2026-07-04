/* =========================================================
   Sistem Layanan — Loket Digital
   Logika: simpan, ambil, render data (pakai localStorage)
   ========================================================= */

const STORAGE_KEY = "loket_tiket_layanan";

/* ---------- Data helpers ---------- */

function getTickets() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("Gagal membaca data:", e);
    return [];
  }
}

function saveTickets(tickets) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets));
}

function generateTicketNumber() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `LYN-${y}${m}${d}-${rand}`;
}

function addTicket(data) {
  const tickets = getTickets();
  const ticket = {
    id: generateTicketNumber(),
    nama: data.nama,
    nim: data.nim,
    jenisLayanan: data.jenisLayanan,
    keterangan: data.keterangan,
    createdAt: new Date().toISOString(),
  };
  tickets.unshift(ticket);
  saveTickets(tickets);
  return ticket;
}

function deleteTicket(id) {
  const tickets = getTickets().filter((t) => t.id !== id);
  saveTickets(tickets);
}

function formatTanggal(isoString) {
  const dt = new Date(isoString);
  return dt.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

/* ---------- Toast ---------- */

function showToast(message) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove("show"), 2600);
}

/* ---------- Halaman Form (index.html) ---------- */

function initFormPage() {
  const form = document.getElementById("ticket-form");
  if (!form) return;

  const fields = {
    nama: form.querySelector("#nama"),
    nim: form.querySelector("#nim"),
    jenisLayanan: form.querySelector("#jenisLayanan"),
    keterangan: form.querySelector("#keterangan"),
  };

  // Live preview tiket
  function updatePreview() {
    document.getElementById("preview-nama").textContent = fields.nama.value || "—";
    document.getElementById("preview-nim").textContent = fields.nim.value || "—";
    document.getElementById("preview-jenis").textContent =
      fields.jenisLayanan.value || "—";
    document.getElementById("preview-keterangan").textContent =
      fields.keterangan.value || "—";
  }

  Object.values(fields).forEach((el) => {
    el.addEventListener("input", updatePreview);
    el.addEventListener("change", updatePreview);
  });
  updatePreview();

  function setError(fieldEl, message) {
    const wrapper = fieldEl.closest(".field");
    wrapper.classList.add("error");
    wrapper.querySelector(".error-msg").textContent = message;
  }

  function clearError(fieldEl) {
    const wrapper = fieldEl.closest(".field");
    wrapper.classList.remove("error");
  }

  function validate() {
    let valid = true;
    Object.values(fields).forEach(clearError);

    if (!fields.nama.value.trim()) {
      setError(fields.nama, "Nama wajib diisi.");
      valid = false;
    }
    if (!fields.nim.value.trim()) {
      setError(fields.nim, "NIM wajib diisi.");
      valid = false;
    } else if (!/^[0-9]+$/.test(fields.nim.value.trim())) {
      setError(fields.nim, "NIM hanya boleh berisi angka.");
      valid = false;
    }
    if (!fields.jenisLayanan.value) {
      setError(fields.jenisLayanan, "Pilih jenis layanan.");
      valid = false;
    }
    if (!fields.keterangan.value.trim()) {
      setError(fields.keterangan, "Keterangan wajib diisi.");
      valid = false;
    }
    return valid;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validate()) return;

    const ticket = addTicket({
      nama: fields.nama.value.trim(),
      nim: fields.nim.value.trim(),
      jenisLayanan: fields.jenisLayanan.value,
      keterangan: fields.keterangan.value.trim(),
    });

    showToast(`Tiket ${ticket.id} berhasil dibuat.`);
    form.reset();
    updatePreview();
  });
}

/* ---------- Halaman Tabel (tabel.html) ---------- */

function initTablePage() {
  const tbody = document.getElementById("table-body");
  if (!tbody) return;

  const countBadge = document.getElementById("count-badge");
  const emptyState = document.getElementById("empty-state");
  const tableScroll = document.querySelector(".table-scroll");

  function render() {
    const tickets = getTickets();
    countBadge.innerHTML = `<strong>${tickets.length}</strong> tiket tercatat`;

    if (tickets.length === 0) {
      tableScroll.style.display = "none";
      emptyState.style.display = "block";
      return;
    }

    tableScroll.style.display = "block";
    emptyState.style.display = "none";

    tbody.innerHTML = tickets
      .map(
        (t, idx) => `
        <tr data-id="${escapeHtml(t.id)}">
          <td class="col-no">${idx + 1}</td>
          <td class="col-nim">${escapeHtml(t.id)}</td>
          <td>${escapeHtml(t.nama)}</td>
          <td class="col-nim">${escapeHtml(t.nim)}</td>
          <td><span class="pill">${escapeHtml(t.jenisLayanan)}</span></td>
          <td>${escapeHtml(t.keterangan)}</td>
          <td class="col-nim">${formatTanggal(t.createdAt)}</td>
          <td><button class="btn-danger-ghost" data-action="delete">Hapus</button></td>
        </tr>`
      )
      .join("");
  }

  tbody.addEventListener("click", (e) => {
    const btn = e.target.closest('[data-action="delete"]');
    if (!btn) return;
    const row = btn.closest("tr");
    const id = row.dataset.id;
    if (confirm(`Hapus tiket ${id}?`)) {
      deleteTicket(id);
      showToast(`Tiket ${id} dihapus.`);
      render();
    }
  });

  render();
}

document.addEventListener("DOMContentLoaded", () => {
  initFormPage();
  initTablePage();
});

const nim = document.getElementById('nim').value.trim();

if (!/^\d{9}$/.test(nim)) {
  // tampilkan error, misalnya:
  // "NIM harus terdiri dari 9 angka"
}