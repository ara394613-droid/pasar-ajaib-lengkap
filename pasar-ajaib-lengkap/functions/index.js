const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { initializeApp } = require("firebase-admin/app");
const { getDatabase } = require("firebase-admin/database");
const { randomInt } = require("crypto");

initializeApp();
const db = getDatabase();
const REGION = "asia-southeast1";
const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const defaultSettings = {
  days: 5, minutesPerDay: 4, startingCapital: 100000,
  difficulty: "mudah", marketEvents: true, calculator: false
};
const code5 = () => Array.from({length:5}, () => alphabet[randomInt(alphabet.length)]).join("");
function requireAuth(req) {
  if (!req.auth) throw new HttpsError("unauthenticated", "Silakan masuk terlebih dahulu.");
  return req.auth.uid;
}
async function ownedRoom(code, uid) {
  if (!/^[A-Z0-9]{5}$/.test(code || "")) throw new HttpsError("invalid-argument", "Kode ruangan tidak valid.");
  const snap = await db.ref(`rooms/${code}`).get();
  if (!snap.exists()) throw new HttpsError("not-found", "Ruangan tidak ditemukan.");
  const room = snap.val();
  if (room.ownerUid !== uid) throw new HttpsError("permission-denied", "Hanya guru pemilik ruangan yang dapat melakukan ini.");
  return room;
}

exports.createRoom = onCall({ region: REGION }, async req => {
  const uid = requireAuth(req);
  if (req.auth.token.firebase?.sign_in_provider === "anonymous")
    throw new HttpsError("permission-denied", "Guru harus masuk menggunakan akun email dan kata sandi.");
  for (let i=0;i<10;i++) {
    const code = code5();
    const roomRef = db.ref(`rooms/${code}`);
    const result = await roomRef.transaction(current => current || {
      ownerUid: uid, status: "waiting", createdAt: Date.now(),
      settings: defaultSettings, members: {}, day: 1
    }, undefined, false);
    if (result.committed) return { code };
  }
  throw new HttpsError("unavailable", "Tidak berhasil membuat kode. Coba lagi.");
});

exports.joinRoom = onCall({ region: REGION }, async req => {
  const uid = requireAuth(req);
  const { code, name, avatar } = req.data || {};
  if (!/^[A-Z0-9]{5}$/.test(code || "")) throw new HttpsError("invalid-argument", "Kode harus terdiri dari 5 karakter.");
  if (typeof name !== "string" || name.trim().length < 1 || name.trim().length > 20)
    throw new HttpsError("invalid-argument", "Nama harus 1–20 karakter.");
  const validAvatars = ["🧑‍🌾","👩‍🌾","👨‍🍳","👩‍🍳","🧑‍🎓","👩‍🎓","🧒","👧","🧔","👩","👨","🧑‍🦱"];
  if (!validAvatars.includes(avatar)) throw new HttpsError("invalid-argument", "Avatar tidak dikenal.");
  const roomRef = db.ref(`rooms/${code}`);
  let error = null;
  const result = await roomRef.transaction(room => {
    if (!room) { error = "not-found"; return; }
    if (room.status === "ended") { error = "failed-precondition"; return; }
    room.members ||= {};
    const existing = room.members[uid];
    if (!existing && Object.keys(room.members).length >= 30) { error = "resource-exhausted"; return; }
    room.members[uid] = {
      name: name.trim(), avatar,
      joinedAt: existing?.joinedAt || Date.now(),
      progress: existing?.progress || { day: 1, phase: "waiting" }
    };
    return room;
  }, undefined, false);
  if (error) throw new HttpsError(error, error === "not-found" ? "Kode ruangan tidak ditemukan." : error === "resource-exhausted" ? "Ruangan sudah penuh." : "Permainan telah berakhir.");
  if (!result.committed) throw new HttpsError("aborted", "Gagal bergabung. Silakan coba lagi.");
  return { code, status: result.snapshot.val().status };
});

exports.getTeacherRoom = onCall({ region: REGION }, async req => {
  const uid = requireAuth(req);
  const room = await ownedRoom(req.data?.code, uid);
  return { code: req.data.code, status: room.status };
});

exports.setRoomControl = onCall({ region: REGION }, async req => {
  const uid = requireAuth(req);
  const { code, action } = req.data || {};
  await ownedRoom(code, uid);
  const statusMap = { start: "running", pause: "paused", end: "ended" };
  if (!statusMap[action]) throw new HttpsError("invalid-argument", "Perintah tidak dikenal.");
  const updates = { status: statusMap[action], updatedAt: Date.now() };
  if (action === "start") updates.startedAt = Date.now();
  if (action === "end") updates.endedAt = Date.now();
  await db.ref(`rooms/${code}`).update(updates);
  return { status: statusMap[action] };
});

exports.updateRoomSettings = onCall({ region: REGION }, async req => {
  const uid = requireAuth(req);
  const { code, settings } = req.data || {};
  const room = await ownedRoom(code, uid);
  if (room.status !== "waiting") throw new HttpsError("failed-precondition", "Pengaturan hanya dapat diubah sebelum permainan dimulai.");
  const s = settings || {};
  const valid = Number.isInteger(s.days) && s.days >= 1 && s.days <= 10
    && Number.isInteger(s.minutesPerDay) && s.minutesPerDay >= 1 && s.minutesPerDay <= 15
    && Number.isInteger(s.startingCapital) && s.startingCapital >= 10000 && s.startingCapital <= 1000000
    && ["mudah","sedang","sulit"].includes(s.difficulty)
    && typeof s.marketEvents === "boolean" && typeof s.calculator === "boolean";
  if (!valid) throw new HttpsError("invalid-argument", "Pengaturan tidak valid.");
  await db.ref(`rooms/${code}/settings`).set(s);
  return { settings: s };
});
