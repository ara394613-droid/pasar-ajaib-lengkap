import "./style.css";
import "./market3d.css";
import { createMarketScene } from "./market3d.js";
import { playSound, setAudioEnabled, isAudioEnabled, unlockAudio } from "./audio.js";
import { downloadCSV } from "./csv.js";
import { PRODUCTS } from "./market-data.js";
import { auth, db, functions } from "./firebase.js";
import { signInAnonymously, signInWithEmailAndPassword, signOut, onAuthStateChanged } from "firebase/auth";
import { ref, onValue, onDisconnect, set, serverTimestamp } from "firebase/database";
import { httpsCallable } from "firebase/functions";

const $ = (id) => document.getElementById(id);
const avatars = ["🧑‍🌾","👩‍🌾","👨‍🍳","👩‍🍳","🧑‍🎓","👩‍🎓","🧒","👧","🧔","👩","👨","🧑‍🦱"];
let selectedAvatar = avatars[0];
let currentRoom = null;
let roomUnsub = null;
let presenceUnsub = null;
let lastMembers = {};
let lastPresence = {};
let presenceRef = null;
let user = null;
let marketScene = null;
let marketQuality = "medium";

const call = (name, data) => httpsCallable(functions, name)(data).then(r => r.data);
const message = (id, text, error=false) => { $(id).textContent = text; $(id).className = `message ${error ? "error" : "success"}`; };
const showTab = (tab) => {
  document.querySelectorAll(".tab").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
  $("student").classList.toggle("hidden", tab !== "student");
  $("teacher").classList.toggle("hidden", tab !== "teacher");
  $("player-room").classList.add("hidden");
};
document.querySelectorAll(".tab").forEach(b => b.addEventListener("click", () => showTab(b.dataset.tab)));

function renderAvatars() {
  $("avatar-picker").innerHTML = "";
  avatars.forEach((a, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = `avatar-choice ${i===0?"selected":""}`;
    b.textContent = a; b.setAttribute("aria-label", `Avatar ${i+1}`);
    b.addEventListener("click", () => {
      selectedAvatar = a;
      playSound("click");
      document.querySelectorAll(".avatar-choice").forEach(x => x.classList.remove("selected"));
      b.classList.add("selected");
    });
    $("avatar-picker").append(b);
  });
}
renderAvatars();

const dateStamp = () => new Date().toISOString().slice(0, 10);
const presenceLabel = uid => lastPresence[uid]?.online ? "Online" : "Offline";
function exportRoster() {
  const rows = Object.entries(lastMembers).map(([uid, member]) => [member.name || "Siswa", member.avatar || "", presenceLabel(uid), currentRoom || ""]);
  downloadCSV(`pasar-ajaib-siswa-${currentRoom || "kelas"}-${dateStamp()}.csv`, ["Nama", "Avatar", "Status", "Kode ruangan"], rows);
}
function exportProducts() {
  const rows = PRODUCTS.map(item => [item.id, item.name, item.category, item.unit, item.wholesalePack, item.wholesalePrice, item.costPerUnit, item.retailPrice, item.emoji]);
  downloadCSV(`pasar-ajaib-katalog-${dateStamp()}.csv`, ["ID", "Nama barang", "Kategori", "Satuan", "Isi paket", "Harga grosir", "Modal per satuan", "Harga eceran", "Emoji"], rows);
}
$("audio-toggle")?.addEventListener("click", () => {
  const enabled = !isAudioEnabled();
  setAudioEnabled(enabled);
  const button = $("audio-toggle");
  button.textContent = enabled ? "🔊 Suara aktif" : "🔇 Suara mati";
  button.setAttribute("aria-pressed", String(enabled));
  button.setAttribute("aria-label", enabled ? "Matikan efek suara" : "Aktifkan efek suara");
  if (enabled) playSound("success");
});
$("export-roster")?.addEventListener("click", () => { exportRoster(); playSound("success"); });
$("export-products")?.addEventListener("click", () => { exportProducts(); playSound("success"); });

function ensureMarketScene() {
  const host = $("market-stage");
  if (!host || marketScene) return;
  try {
    marketScene = createMarketScene(host, {
      quality: marketQuality,
      reducedMotion: $("reduce-motion")?.checked || window.matchMedia("(prefers-reduced-motion: reduce)").matches
    });
  } catch (err) {
    host.innerHTML = '<div class="market-fallback"><strong>Pasar 3D belum dapat ditampilkan.</strong><p>Periksa dukungan WebGL pada browser atau pilih perangkat lain.</p></div>';
    console.error("Gagal membuat pasar 3D", err);
  }
}

document.querySelectorAll("#market-quality [data-quality]").forEach(button => {
  button.addEventListener("click", () => {
    marketQuality = button.dataset.quality;
    playSound("click");
    document.querySelectorAll("#market-quality [data-quality]").forEach(b => b.classList.toggle("active", b === button));
    marketScene?.setQuality(marketQuality);
  });
});
$("reduce-motion")?.addEventListener("change", e => {
  // Respect system preference and the student's explicit request; remount to apply animation policy.
  if (marketScene) { marketScene.dispose(); marketScene = null; }
  if (!e.target.checked && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) ensureMarketScene();
  else if (e.target.checked) {
    const host = $("market-stage");
    if (host) { host.querySelector("canvas")?.remove(); }
    // Static market remains available in reduced-motion mode after remount with a motion override.
    try { marketScene = createMarketScene(host, { quality: marketQuality, reducedMotion: true }); } catch (err) { console.warn(err); }
  }
});
$("market-greet")?.addEventListener("click", () => { marketScene?.playAction("greet"); playSound("click"); });
$("market-weigh")?.addEventListener("click", () => { marketScene?.playAction("weigh"); playSound("click"); });
$("market-pack")?.addEventListener("click", () => { marketScene?.playAction("pack"); playSound("click"); });

$("room-code").addEventListener("input", e => e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,5));

$("join-form").addEventListener("submit", async e => {
  e.preventDefault();
  unlockAudio();
  const code = $("room-code").value.trim().toUpperCase();
  const name = $("student-name").value.trim();
  if (code.length !== 5 || !name) return message("student-message", "Periksa kode ruangan dan nama.", true);
  try {
    if (!auth.currentUser) await signInAnonymously(auth);
    user = auth.currentUser;
    const result = await call("joinRoom", { code, name, avatar: selectedAvatar });
    currentRoom = code;
    playSound("join");
    $("student").classList.add("hidden");
    $("teacher").classList.add("hidden");
    $("player-room").classList.remove("hidden");
    requestAnimationFrame(() => ensureMarketScene());
    $("player-greeting").textContent = `Halo, ${name}!`;
    $("player-room-code").textContent = code;
    message("student-message", "");
    startPresence(code, user.uid);
    subscribeRoom(code, true);
  } catch (err) {
    playSound("error");
    message("student-message", readableError(err), true);
  }
});

function startPresence(code, uid) {
  presenceRef = ref(db, `presence/${code}/${uid}`);
  set(presenceRef, { online: true, lastSeen: serverTimestamp() });
  onDisconnect(presenceRef).set({ online: false, lastSeen: serverTimestamp() });
}

$("login-form").addEventListener("submit", async e => {
  e.preventDefault();
  unlockAudio();
  try {
    await signInWithEmailAndPassword(auth, $("teacher-email").value, $("teacher-password").value);
  } catch (err) { message("teacher-login", readableError(err), true); }
});

onAuthStateChanged(auth, u => {
  user = u;
  if (u && !u.isAnonymous) {
    $("teacher-login").classList.add("hidden");
    $("teacher-dashboard").classList.remove("hidden");
    $("teacher-email-label").textContent = u.email || "Akun guru";
    loadTeacherRoom();
  } else if (!currentRoom) {
    $("teacher-login").classList.remove("hidden");
    $("teacher-dashboard").classList.add("hidden");
  }
});

async function loadTeacherRoom() {
  // Ruangan aktif milik guru dicari melalui indeks privat yang dikembalikan saat dibuat.
  const saved = sessionStorage.getItem("pasarAjaibTeacherRoom");
  if (saved) {
    try {
      const room = await call("getTeacherRoom", { code: saved });
      if (room?.code) { currentRoom = room.code; showRoomDashboard(); subscribeRoom(room.code, false); return; }
    } catch {}
  }
  $("no-room").classList.remove("hidden");
  $("room-dashboard").classList.add("hidden");
}

$("create-room").addEventListener("click", async () => {
  $("create-room").disabled = true;
  try {
    const r = await call("createRoom", {});
    currentRoom = r.code;
    sessionStorage.setItem("pasarAjaibTeacherRoom", r.code);
    showRoomDashboard();
    subscribeRoom(r.code, false);
  } catch (err) { message("room-message", readableError(err), true); }
  finally { $("create-room").disabled = false; }
});

function showRoomDashboard() {
  $("no-room").classList.add("hidden");
  $("room-dashboard").classList.remove("hidden");
  $("room-code-display").textContent = currentRoom;
}
$("copy-code").addEventListener("click", async () => {
  await navigator.clipboard.writeText(currentRoom);
  $("copy-code").textContent = "Tersalin ✓";
  setTimeout(() => $("copy-code").textContent = "Salin kode", 1500);
});

async function control(action) {
  if (!currentRoom) return;
  try { await call("setRoomControl", { code: currentRoom, action }); playSound(action === "start" ? "start" : "success"); }
  catch (err) { playSound("error"); message("room-message", readableError(err), true); }
}
$("start-button").addEventListener("click", () => control("start"));
$("pause-button").addEventListener("click", () => control("pause"));
$("end-button").addEventListener("click", () => {
  if (confirm("Akhiri permainan untuk semua siswa?")) control("end");
});

$("save-settings").addEventListener("click", async () => {
  const settings = {
    days: Number($("setting-days").value),
    minutesPerDay: Number($("setting-duration").value),
    startingCapital: Number($("setting-capital").value),
    difficulty: $("setting-difficulty").value,
    marketEvents: $("setting-events").checked,
    calculator: $("setting-calculator").checked
  };
  try {
    await call("updateRoomSettings", { code: currentRoom, settings });
    message("settings-message", "Pengaturan berhasil disimpan.");
    playSound("success");
  } catch (err) { playSound("error"); message("settings-message", readableError(err), true); }
});

function subscribeRoom(code, asStudent) {
  if (roomUnsub) roomUnsub();
  if (presenceUnsub) presenceUnsub();
  lastMembers = {}; lastPresence = {};
  presenceUnsub = onValue(ref(db, `presence/${code}`), snap => {
    lastPresence = snap.val() || {};
    renderRoster(lastMembers, asStudent ? "player-roster" : "student-list", lastPresence);
  });
  roomUnsub = onValue(ref(db, `rooms/${code}`), snap => {
    const room = snap.val();
    if (!room) return;
    lastMembers = room.members || {};
    if (asStudent) $("player-status").textContent = ({waiting:"Menunggu guru",running:"Permainan berlangsung",paused:"Permainan dijeda",ended:"Permainan selesai"})[room.status] || "Menunggu guru";
    if (asStudent) renderRoster(lastMembers, `player-roster`, lastPresence);
    else {
      $("room-code-display").textContent = code;
      $("student-count").textContent = `${Object.keys(room.members || {}).length} / 30`;
      renderRoster(lastMembers, "student-list", lastPresence);
      const s = room.settings || {};
      $("setting-days").value = s.days ?? 5;
      $("setting-duration").value = s.minutesPerDay ?? 4;
      $("setting-capital").value = s.startingCapital ?? 100000;
      $("setting-difficulty").value = s.difficulty ?? "mudah";
      $("setting-events").checked = s.marketEvents !== false;
      $("setting-calculator").checked = s.calculator === true;
      $("room-message").textContent = `Status: ${room.status || "waiting"}`;
    }
  });
}

function renderRoster(members, target, presence = {}) {
  const host = $(target);
  const entries = Object.entries(members);
  if (!entries.length) { host.innerHTML = '<p class="muted">Belum ada siswa masuk.</p>'; return; }
  host.innerHTML = "";
  entries.sort((a,b) => (a[1].name||"").localeCompare(b[1].name||"")).forEach(([uid,m]) => {
    const item = document.createElement("div"); item.className = "student-item";
    const avatar = document.createElement("span"); avatar.className = "student-avatar"; avatar.textContent = m.avatar || "🙂";
    const name = document.createElement("strong"); name.textContent = m.name || "Siswa";
    const tag = document.createElement("span"); tag.className = "student-tag"; tag.textContent = presence[uid]?.online ? "Online" : "Offline"; tag.classList.toggle("online", !!presence[uid]?.online);
    item.append(avatar,name,tag); host.append(item);
  });
}

$("logout-button").addEventListener("click", async () => {
  sessionStorage.removeItem("pasarAjaibTeacherRoom");
  currentRoom = null;
  if (roomUnsub) roomUnsub();
  await signOut(auth);
});

function readableError(err) {
  const code = err?.code || "";
  const map = {
    "functions/not-found": "Kode ruangan tidak ditemukan.",
    "functions/resource-exhausted": "Ruangan sudah penuh (maksimal 30 siswa).",
    "functions/failed-precondition": "Ruangan tidak menerima pemain baru.",
    "auth/invalid-credential": "Email atau kata sandi guru salah.",
    "auth/too-many-requests": "Terlalu banyak percobaan. Coba lagi nanti."
  };
  return map[code] || err?.message || "Terjadi kesalahan. Periksa koneksi dan konfigurasi Firebase.";
}
