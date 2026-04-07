// src/services/firestoreService.js
import {
  collection, doc, getDocs, getDoc, addDoc, setDoc,
  updateDoc, deleteDoc, query, orderBy, where, limit,
  serverTimestamp, onSnapshot,
} from 'firebase/firestore';
import { db } from './firebase';
import { LOCAL_ROOMS } from './roomsData';

// ─────────────────────────────────────────────────────────────────────────────
// ROOMS
// ─────────────────────────────────────────────────────────────────────────────
export const getRooms = async () => {
  try {
    const snap = await getDocs(query(collection(db, 'rooms'), orderBy('floor'), orderBy('room_name')));
    const rooms = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    return rooms.length > 0 ? rooms : LOCAL_ROOMS;
  } catch { return LOCAL_ROOMS; }
};
export const createRoom = async (data) => addDoc(collection(db, 'rooms'), { ...data, createdAt: serverTimestamp() });
export const updateRoom = async (id, data) => updateDoc(doc(db, 'rooms', id), { ...data, updatedAt: serverTimestamp() });
export const deleteRoom = async (id) => deleteDoc(doc(db, 'rooms', id));

// ─────────────────────────────────────────────────────────────────────────────
// USERS
// ─────────────────────────────────────────────────────────────────────────────
export const getUsers = async () => {
  try {
    const s = await getDocs(query(collection(db, 'users'), orderBy('createdAt', 'desc')));
    return s.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch { return []; }
};
export const updateUser = async (uid, data) =>
  updateDoc(doc(db, 'users', uid), { ...data, updatedAt: serverTimestamp() });
export const deleteUser = async (uid) => deleteDoc(doc(db, 'users', uid));

export const updateUserSchedulePhoto = async (userDocId, url) =>
  updateDoc(doc(db, 'users', userDocId), { schedulePhotoUrl: url, updatedAt: serverTimestamp() });

export const getUserSchedulePhoto = async (uid) => {
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? (snap.data().schedulePhotoUrl || '') : '';
  } catch { return ''; }
};

// ─────────────────────────────────────────────────────────────────────────────
// FAVORITES  →  users/{uid}/favorites/{roomId}
// ─────────────────────────────────────────────────────────────────────────────
const favRef  = (uid, roomId) => doc(db, 'users', uid, 'favorites', roomId);
const favsCol = (uid)         => collection(db, 'users', uid, 'favorites');

export const addFavorite = async (uid, room) => {
  await setDoc(favRef(uid, room.id), {
    roomId: room.id, room_name: room.room_name, floor: room.floor,
    type: room.type || 'room', x_coordinate: room.x_coordinate,
    y_coordinate: room.y_coordinate, capacity: room.capacity || null,
    savedAt: serverTimestamp(),
  });
};
export const removeFavorite = async (uid, roomId) => deleteDoc(favRef(uid, roomId));
export const getFavoriteIds = async (uid) => {
  try { const s = await getDocs(favsCol(uid)); return new Set(s.docs.map(d => d.id)); }
  catch { return new Set(); }
};
export const getFavorites = async (uid) => {
  try {
    const s = await getDocs(query(favsCol(uid), orderBy('savedAt', 'desc')));
    return s.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch { return []; }
};
export const subscribeFavoriteIds = (uid, cb) =>
  onSnapshot(favsCol(uid), snap => cb(new Set(snap.docs.map(d => d.id))), () => cb(new Set()));

// ─────────────────────────────────────────────────────────────────────────────
// NAVIGATION HISTORY  →  users/{uid}/history
// ─────────────────────────────────────────────────────────────────────────────
const histCol = (uid) => collection(db, 'users', uid, 'history');

export const logHistory = async (uid, room) => {
  if (!uid || !room?.id) return;
  try {
    await addDoc(histCol(uid), {
      roomId: room.id, roomName: room.room_name, floor: room.floor,
      type: room.type || 'room', timestamp: serverTimestamp(),
    });
  } catch {}
};
export const getHistory = async (uid, n = 20) => {
  try {
    const s = await getDocs(query(histCol(uid), orderBy('timestamp', 'desc'), limit(n)));
    return s.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch { return []; }
};
export const getRecentSearches = (uid) => getHistory(uid, 5);
export const clearHistory = async (uid) => {
  try { const s = await getDocs(histCol(uid)); await Promise.all(s.docs.map(d => deleteDoc(d.ref))); } catch {}
};

// ─────────────────────────────────────────────────────────────────────────────
// ANNOUNCEMENTS  (global — all active users see these)
// Collection: announcements
// Each doc: { title, body, category, priority, active, createdAt }
// ─────────────────────────────────────────────────────────────────────────────
export const getAnnouncements = async () => {
  try {
    const s = await getDocs(query(collection(db, 'announcements'), orderBy('createdAt', 'desc')));
    return s.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch { return []; }
};
export const getActiveAnnouncements = async () => {
  try {
    const s = await getDocs(
      query(collection(db, 'announcements'), where('active', '==', true), orderBy('createdAt', 'desc'))
    );
    return s.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch { return []; }
};
export const createAnnouncement = async (data) =>
  addDoc(collection(db, 'announcements'), { ...data, active: true, createdAt: serverTimestamp() });
export const updateAnnouncement = async (id, data) =>
  updateDoc(doc(db, 'announcements', id), { ...data, updatedAt: serverTimestamp() });
export const deleteAnnouncement = async (id) => deleteDoc(doc(db, 'announcements', id));

// Real-time listener — used by HomeScreen & NotificationsScreen
export const subscribeAnnouncements = (cb) =>
  onSnapshot(
    query(collection(db, 'announcements'), where('active', '==', true), orderBy('createdAt', 'desc')),
    snap => cb(snap.docs.map(d => ({ id: d.id, ...d.data() }))),
    () => cb([]),
  );

// ─────────────────────────────────────────────────────────────────────────────
// USER NOTIFICATIONS  →  users/{uid}/notifications
// ─────────────────────────────────────────────────────────────────────────────
const notifCol = (uid) => collection(db, 'users', uid, 'notifications');

export const subscribeUserNotifications = (uid, cb) =>
  onSnapshot(
    query(notifCol(uid), orderBy('createdAt', 'desc')),
    snap => cb(snap.docs.map(d => ({ id: d.id, ...d.data() }))),
    () => cb([]),
  );
export const markNotificationRead = async (uid, notifId) => {
  try { await updateDoc(doc(db, 'users', uid, 'notifications', notifId), { read: true }); } catch {}
};
export const markAllNotificationsRead = async (uid) => {
  try {
    const s = await getDocs(query(notifCol(uid), where('read', '==', false)));
    await Promise.all(s.docs.map(d => updateDoc(d.ref, { read: true })));
  } catch {}
};

// ─────────────────────────────────────────────────────────────────────────────
// SCHEDULES  (global pool — used by legacy AdminSchedules browse)
// ─────────────────────────────────────────────────────────────────────────────
export const getSchedules = async () => {
  try {
    const s = await getDocs(query(collection(db, 'schedules'), orderBy('createdAt', 'desc')));
    return s.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch { return []; }
};
export const getLecturerSchedules = async (lecturerName) => {
  if (!lecturerName) return [];
  try {
    const s = await getDocs(query(collection(db, 'schedules'), where('lecturer', '==', lecturerName)));
    return s.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch { return []; }
};
export const createSchedule = async (data) =>
  addDoc(collection(db, 'schedules'), { ...data, createdAt: serverTimestamp() });
export const updateSchedule = async (id, data) =>
  updateDoc(doc(db, 'schedules', id), { ...data, updatedAt: serverTimestamp() });
export const deleteSchedule = async (id) => deleteDoc(doc(db, 'schedules', id));

// ─────────────────────────────────────────────────────────────────────────────
// TARGETED TIMETABLE  →  userTimetables/{uid}
//
// One document per user, keyed by that user's Firestore UID.
// Shape:
//   {
//     uid, displayName, role,
//     studentId?,        (for students)
//     lecturerName?,     (for lecturers)
//     schedulePhotoUrl,  (direct image link pasted by admin)
//     classes: [
//       { id, subject, code, day, startTime, endTime, room, lecturer, type, semester }
//     ],
//     updatedAt
//   }
//
// Admin writes → students/lecturers read their own doc.
// ─────────────────────────────────────────────────────────────────────────────

/** Admin: save (merge) an entire timetable doc for one user */
export const setUserTimetable = async (targetUid, data) => {
  await setDoc(doc(db, 'userTimetables', targetUid), {
    ...data,
    uid: targetUid,
    updatedAt: serverTimestamp(),
  }, { merge: true });
};

/** Admin: append one class entry to a user's classes array */
export const addClassToUserTimetable = async (targetUid, classEntry) => {
  const ref  = doc(db, 'userTimetables', targetUid);
  const snap = await getDoc(ref);
  const existing = snap.exists() ? (snap.data().classes || []) : [];
  const newClass  = { ...classEntry, id: Date.now().toString() };
  await setDoc(ref, { classes: [...existing, newClass], updatedAt: serverTimestamp() }, { merge: true });
  return newClass;
};

/** Admin: remove one class entry by its id */
export const removeClassFromUserTimetable = async (targetUid, classId) => {
  const ref  = doc(db, 'userTimetables', targetUid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return;
  const classes = (snap.data().classes || []).filter(c => c.id !== classId);
  await updateDoc(ref, { classes, updatedAt: serverTimestamp() });
};

/** Admin: patch one class entry inside the array */
export const updateClassInUserTimetable = async (targetUid, classId, updates) => {
  const ref  = doc(db, 'userTimetables', targetUid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return;
  const classes = (snap.data().classes || []).map(c => c.id === classId ? { ...c, ...updates } : c);
  await updateDoc(ref, { classes, updatedAt: serverTimestamp() });
};

/** User: fetch own timetable once */
export const getUserTimetable = async (uid) => {
  try {
    const snap = await getDoc(doc(db, 'userTimetables', uid));
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
  } catch { return null; }
};

/** User: real-time listener for own timetable */
export const subscribeUserTimetable = (uid, cb) =>
  onSnapshot(
    doc(db, 'userTimetables', uid),
    snap => cb(snap.exists() ? { id: snap.id, ...snap.data() } : null),
    () => cb(null),
  );

// ─────────────────────────────────────────────────────────────────────────────
// SEED
// ─────────────────────────────────────────────────────────────────────────────
export const seedRooms = async () => {
  try {
    for (const room of LOCAL_ROOMS) {
      await setDoc(doc(db, 'rooms', room.id), {
        room_name: room.room_name, floor: room.floor,
        x_coordinate: room.x_coordinate, y_coordinate: room.y_coordinate,
        type: room.type, capacity: room.capacity || null, createdAt: serverTimestamp(),
      });
    }
    return { success: true };
  } catch (e) { return { success: false, error: e.message }; }
};
