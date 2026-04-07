// src/screens/admin/AdminSchedules.js
// Targeted Timetable Management
// Admin searches for a specific student/lecturer, views their current timetable
// stored in userTimetables/{uid}, then adds/edits/deletes individual class entries
// and sets the schedule photo URL for that user.
import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput,
  Modal, Alert, ActivityIndicator, StatusBar, ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import {
  getUsers,
  getUserTimetable,
  setUserTimetable,
  addClassToUserTimetable,
  removeClassFromUserTimetable,
  updateClassInUserTimetable,
} from '../../services/firestoreService';

// ── Constants ─────────────────────────────────────────────────────────────────
const DAYS       = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const TYPES      = ['Lecture', 'Lab', 'Tutorial', 'Assessment'];
const TYPE_COLORS = { Lecture: '#1565C0', Lab: '#283593', Tutorial: '#6A1B9A', Assessment: '#C62828' };
const DAY_FILTER = ['All', ...DAYS];
const EMPTY_CLASS = {
  subject: '', code: '', day: 'Monday', startTime: '08:00',
  endTime: '10:00', room: '', lecturer: '', type: 'Lecture', semester: '1',
};

// ── Helpers ───────────────────────────────────────────────────────────────────
const roleBadgeColor = (role) =>
  ({ student: '#1565C0', lecturer: '#2E7D32', admin: '#6A1B9A' }[role] || Colors.textLight);

const fmtUpdated = (ts) => {
  if (!ts) return '';
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return d.toLocaleDateString('en-MY', { day: 'numeric', month: 'short', year: 'numeric' });
};

// ─────────────────────────────────────────────────────────────────────────────
export default function AdminSchedules({ navigation }) {
  // Step 1: user search
  const [allUsers,     setAllUsers]     = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [searchQ,      setSearchQ]      = useState('');

  // Step 2: selected user + their timetable
  const [selectedUser, setSelectedUser] = useState(null);
  const [timetable,    setTimetable]    = useState(null);  // full doc or null
  const [ttLoading,    setTtLoading]    = useState(false);
  const [photoUrl,     setPhotoUrl]     = useState('');
  const [savingPhoto,  setSavingPhoto]  = useState(false);

  // Step 3: class list view
  const [filterDay,    setFilterDay]    = useState('All');

  // Step 4: class add/edit modal
  const [classModal,   setClassModal]   = useState(false);
  const [editingClass, setEditingClass] = useState(null);
  const [classForm,    setClassForm]    = useState(EMPTY_CLASS);
  const [savingClass,  setSavingClass]  = useState(false);

  // ── Load all users once ────────────────────────────────────────────────────
  useEffect(() => {
    getUsers()
      .then(u => { setAllUsers(u.filter(u => u.role !== 'admin')); setUsersLoading(false); })
      .catch(() => setUsersLoading(false));
  }, []);

  // ── Filter users by search query ───────────────────────────────────────────
  const filteredUsers = allUsers.filter(u => {
    if (!searchQ.trim()) return true;
    const q = searchQ.toLowerCase();
    return (
      (u.name || '').toLowerCase().includes(q) ||
      (u.displayName || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q) ||
      (u.studentId || '').toLowerCase().includes(q) ||
      (u.role || '').toLowerCase().includes(q)
    );
  });

  // ── Select a user → load their timetable ──────────────────────────────────
  const selectUser = useCallback(async (user) => {
    setSelectedUser(user);
    setTtLoading(true);
    setFilterDay('All');
    const tt = await getUserTimetable(user.id).catch(() => null);
    setTimetable(tt);
    setPhotoUrl(tt?.schedulePhotoUrl || '');
    setTtLoading(false);
  }, []);

  const clearUser = () => { setSelectedUser(null); setTimetable(null); setPhotoUrl(''); setSearchQ(''); };

  // ── Save schedule photo URL ────────────────────────────────────────────────
  const savePhoto = async () => {
    if (!selectedUser) return;
    setSavingPhoto(true);
    try {
      await setUserTimetable(selectedUser.id, { schedulePhotoUrl: photoUrl.trim() });
      setTimetable(p => ({ ...p, schedulePhotoUrl: photoUrl.trim() }));
      Alert.alert('Saved', 'Schedule photo URL updated for this user.');
    } catch (e) { Alert.alert('Error', e.message); }
    setSavingPhoto(false);
  };

  // ── Open class modal ───────────────────────────────────────────────────────
  const openAddClass = () => { setEditingClass(null); setClassForm(EMPTY_CLASS); setClassModal(true); };
  const openEditClass = (cls) => { setEditingClass(cls); setClassForm({ ...cls }); setClassModal(true); };

  // ── Save class (add or update) ─────────────────────────────────────────────
  const handleSaveClass = async () => {
    if (!classForm.subject.trim()) return Alert.alert('Error', 'Subject name is required.');
    if (!classForm.room.trim())    return Alert.alert('Error', 'Room is required.');
    setSavingClass(true);
    try {
      if (editingClass) {
        await updateClassInUserTimetable(selectedUser.id, editingClass.id, classForm);
        setTimetable(p => ({
          ...p,
          classes: (p?.classes || []).map(c => c.id === editingClass.id ? { ...c, ...classForm } : c),
        }));
      } else {
        const newCls = await addClassToUserTimetable(selectedUser.id, classForm);
        setTimetable(p => ({ ...p, classes: [...(p?.classes || []), newCls] }));
      }
      setClassModal(false);
    } catch (e) { Alert.alert('Error', e.message); }
    setSavingClass(false);
  };

  // ── Delete class ───────────────────────────────────────────────────────────
  const handleDeleteClass = (cls) => {
    Alert.alert(
      'Remove Class',
      `Remove "${cls.subject}" from ${selectedUser?.name || 'this user'}'s timetable?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove', style: 'destructive',
          onPress: async () => {
            try {
              await removeClassFromUserTimetable(selectedUser.id, cls.id);
              setTimetable(p => ({ ...p, classes: (p?.classes || []).filter(c => c.id !== cls.id) }));
            } catch (e) { Alert.alert('Error', e.message); }
          },
        },
      ]
    );
  };

  // ── Ensure the userTimetables doc exists before adding first class ──────────
  const ensureTimetableDoc = async () => {
    if (timetable) return; // already exists
    const data = {
      displayName: selectedUser.name || selectedUser.displayName || '',
      role:        selectedUser.role,
      studentId:   selectedUser.studentId || '',
      lecturerName: selectedUser.lecturerName || selectedUser.name || '',
      schedulePhotoUrl: '',
      classes: [],
    };
    await setUserTimetable(selectedUser.id, data);
    setTimetable({ ...data, classes: [] });
  };

  const openAddClassSafe = async () => {
    await ensureTimetableDoc();
    openAddClass();
  };

  // ── Filtered classes ───────────────────────────────────────────────────────
  const allClasses   = timetable?.classes || [];
  const displayClasses = filterDay === 'All'
    ? [...allClasses].sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day) || a.startTime?.localeCompare(b.startTime))
    : allClasses.filter(c => c.day === filterDay).sort((a, b) => a.startTime?.localeCompare(b.startTime));

  // ────────────────────────────────────────────────────────────────────────────
  // ── RENDER: Step 1 — User search ────────────────────────────────────────────
  // ────────────────────────────────────────────────────────────────────────────
  if (!selectedUser) {
    return (
      <View style={s.container}>
        <StatusBar barStyle="light-content" />
        <LinearGradient colors={['#4A148C', '#7B1FA2']} style={s.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
            <MaterialIcons name="arrow-back" size={22} color="#fff" />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={s.title}>Timetable Management</Text>
            <Text style={s.sub}>Search a user to manage their schedule</Text>
          </View>
        </LinearGradient>

        {/* Search bar */}
        <View style={s.searchBar}>
          <MaterialIcons name="search" size={20} color={Colors.textLight} />
          <TextInput
            style={s.searchInput}
            value={searchQ}
            onChangeText={setSearchQ}
            placeholder="Search by name, student ID, email, role..."
            placeholderTextColor={Colors.textLight}
            autoFocus
          />
          {searchQ.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQ('')}>
              <MaterialIcons name="close" size={18} color={Colors.textLight} />
            </TouchableOpacity>
          )}
        </View>

        {usersLoading ? (
          <View style={s.loader}><ActivityIndicator color={Colors.primary} size="large" /></View>
        ) : (
          <FlatList
            data={filteredUsers}
            keyExtractor={u => u.id}
            contentContainerStyle={{ padding: Spacing.md, gap: Spacing.sm, paddingBottom: 40 }}
            renderItem={({ item }) => {
              const rc = roleBadgeColor(item.role);
              const name = item.name || item.displayName || item.email || 'Unknown';
              const initial = name[0]?.toUpperCase() || '?';
              return (
                <TouchableOpacity style={s.userCard} onPress={() => selectUser(item)} activeOpacity={0.8}>
                  <View style={[s.userAvatar, { backgroundColor: rc + '20' }]}>
                    <Text style={[s.userAvatarTxt, { color: rc }]}>{initial}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.userName}>{name}</Text>
                    <View style={s.userMeta}>
                      <View style={[s.roleBadge, { backgroundColor: rc + '18' }]}>
                        <Text style={[s.roleTxt, { color: rc }]}>{item.role}</Text>
                      </View>
                      {item.studentId && <Text style={s.userSub}>{item.studentId}</Text>}
                      {item.email && <Text style={s.userSub} numberOfLines={1}>{item.email}</Text>}
                    </View>
                  </View>
                  <MaterialIcons name="chevron-right" size={22} color={Colors.textLight} />
                </TouchableOpacity>
              );
            }}
            ListEmptyComponent={
              <View style={{ alignItems: 'center', paddingTop: 60, gap: 10 }}>
                <MaterialIcons name="person-search" size={50} color={Colors.border} />
                <Text style={{ fontSize: 15, color: Colors.textSecondary }}>
                  {searchQ ? 'No users match your search' : 'No users found'}
                </Text>
              </View>
            }
          />
        )}
      </View>
    );
  }

  // ────────────────────────────────────────────────────────────────────────────
  // ── RENDER: Step 2 — Selected user's timetable ──────────────────────────────
  // ────────────────────────────────────────────────────────────────────────────
  const userName = selectedUser.name || selectedUser.displayName || selectedUser.email || 'User';
  const rc       = roleBadgeColor(selectedUser.role);

  return (
    <View style={s.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={['#4A148C', '#7B1FA2']} style={s.header}>
        <TouchableOpacity onPress={clearUser} style={s.backBtn}>
          <MaterialIcons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={s.title} numberOfLines={1}>{userName}</Text>
          <Text style={s.sub}>{selectedUser.role} · {allClasses.length} classes assigned</Text>
        </View>
        <TouchableOpacity style={s.addBtn} onPress={openAddClassSafe}>
          <MaterialIcons name="add" size={22} color="#fff" />
        </TouchableOpacity>
      </LinearGradient>

      {ttLoading ? (
        <View style={s.loader}><ActivityIndicator color={Colors.primary} size="large" /></View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* ── User info card ─────────────────────────────────────────────── */}
          <View style={s.userInfoCard}>
            <View style={[s.userAvatar, { backgroundColor: rc + '20' }]}>
              <Text style={[s.userAvatarTxt, { color: rc }]}>{userName[0]?.toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.userName}>{userName}</Text>
              <View style={s.userMeta}>
                <View style={[s.roleBadge, { backgroundColor: rc + '18' }]}>
                  <Text style={[s.roleTxt, { color: rc }]}>{selectedUser.role}</Text>
                </View>
                {selectedUser.studentId && <Text style={s.userSub}>{selectedUser.studentId}</Text>}
                {selectedUser.email && <Text style={s.userSub}>{selectedUser.email}</Text>}
              </View>
              {timetable?.updatedAt && (
                <Text style={[s.userSub, { marginTop: 4 }]}>
                  Last updated: {fmtUpdated(timetable.updatedAt)}
                </Text>
              )}
            </View>
          </View>

          {/* ── Schedule Photo URL ─────────────────────────────────────────── */}
          <View style={s.section}>
            <Text style={s.sectionTitle}>Schedule Photo URL</Text>
            <Text style={s.sectionSub}>Paste a direct image link (Google Drive, Imgur, etc.) for this user's timetable image</Text>
            <TextInput
              style={s.photoInput}
              value={photoUrl}
              onChangeText={setPhotoUrl}
              placeholder="https://drive.google.com/uc?id=..."
              placeholderTextColor={Colors.textLight}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity
              style={[s.savePhotoBtn, savingPhoto && { opacity: 0.6 }]}
              onPress={savePhoto}
              disabled={savingPhoto}>
              {savingPhoto
                ? <ActivityIndicator size="small" color="#fff" />
                : <>
                    <MaterialIcons name="save" size={16} color="#fff" />
                    <Text style={s.savePhotoBtnTxt}>Save Photo URL</Text>
                  </>}
            </TouchableOpacity>
          </View>

          {/* ── Day filter ────────────────────────────────────────────────── */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.dayScroll} contentContainerStyle={s.dayScrollC}>
            {DAY_FILTER.map(d => (
              <TouchableOpacity
                key={d}
                style={[s.dayChip, filterDay === d && { backgroundColor: '#7B1FA2', borderColor: '#7B1FA2' }]}
                onPress={() => setFilterDay(d)}>
                <Text style={[s.dayChipTxt, filterDay === d && { color: '#fff' }]}>
                  {d === 'All' ? 'All Days' : d.slice(0, 3)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* ── Class list ────────────────────────────────────────────────── */}
          <View style={{ padding: Spacing.md, gap: Spacing.sm }}>
            {displayClasses.length === 0 ? (
              <View style={{ alignItems: 'center', paddingVertical: 40, gap: 10 }}>
                <MaterialIcons name="event-note" size={48} color={Colors.border} />
                <Text style={{ fontSize: 15, color: Colors.textSecondary }}>No classes assigned yet</Text>
                <TouchableOpacity style={s.emptyAddBtn} onPress={openAddClassSafe}>
                  <MaterialIcons name="add" size={16} color="#7B1FA2" />
                  <Text style={s.emptyAddTxt}>Add First Class</Text>
                </TouchableOpacity>
              </View>
            ) : (
              displayClasses.map(cls => {
                const tc = TYPE_COLORS[cls.type] || '#1565C0';
                return (
                  <View key={cls.id} style={s.clsCard}>
                    <View style={[s.clsLeft, { backgroundColor: tc }]}>
                      <Text style={s.clsDay}>{cls.day?.slice(0, 3)}</Text>
                      <Text style={s.clsTime}>{cls.startTime}</Text>
                    </View>
                    <View style={s.clsBody}>
                      <View style={s.clsTop}>
                        <View style={[s.typeBadge, { backgroundColor: tc + '18' }]}>
                          <Text style={[s.typeT, { color: tc }]}>{cls.type}</Text>
                        </View>
                        <Text style={s.clsCode}>{cls.code}</Text>
                      </View>
                      <Text style={s.clsSubject}>{cls.subject}</Text>
                      <Text style={s.clsMeta}>{cls.room} · {cls.startTime}–{cls.endTime}</Text>
                      {cls.lecturer ? <Text style={s.clsMeta}>{cls.lecturer}</Text> : null}
                    </View>
                    <View style={s.clsActions}>
                      <TouchableOpacity style={s.editBtn} onPress={() => openEditClass(cls)}>
                        <MaterialIcons name="edit" size={15} color={Colors.primary} />
                      </TouchableOpacity>
                      <TouchableOpacity style={s.delBtn} onPress={() => handleDeleteClass(cls)}>
                        <MaterialIcons name="delete" size={15} color={Colors.error} />
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })
            )}
          </View>
          <View style={{ height: 40 }} />
        </ScrollView>
      )}

      {/* ── Add / Edit Class Modal ─────────────────────────────────────────── */}
      <Modal visible={classModal} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setClassModal(false)}>
        <View style={ms.container}>
          <View style={ms.header}>
            <TouchableOpacity onPress={() => setClassModal(false)} style={ms.closeBtn}>
              <MaterialIcons name="close" size={22} color={Colors.text} />
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
              <Text style={ms.title}>{editingClass ? 'Edit Class' : 'Add Class'}</Text>
              <Text style={ms.subtitle}>for {userName}</Text>
            </View>
            <TouchableOpacity style={[ms.saveBtn, savingClass && { opacity: 0.6 }]} onPress={handleSaveClass} disabled={savingClass}>
              {savingClass
                ? <ActivityIndicator size="small" color="#fff" />
                : <Text style={ms.saveBtnTxt}>Save</Text>}
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={ms.body} keyboardShouldPersistTaps="handled">
            {[
              { l: 'Subject Name *', k: 'subject', ph: 'e.g. Data Structures' },
              { l: 'Subject Code',   k: 'code',    ph: 'e.g. CS2103' },
              { l: 'Room *',         k: 'room',    ph: 'e.g. CR5.10, Tingkat 5' },
              { l: 'Lecturer',       k: 'lecturer', ph: 'e.g. Dr. Ahmad' },
              { l: 'Start Time',     k: 'startTime', ph: '08:00' },
              { l: 'End Time',       k: 'endTime',   ph: '10:00' },
              { l: 'Semester',       k: 'semester',  ph: '1', num: true },
            ].map(f => (
              <View key={f.k} style={{ marginBottom: Spacing.md }}>
                <Text style={ms.label}>{f.l}</Text>
                <TextInput
                  style={ms.input}
                  value={String(classForm[f.k] || '')}
                  onChangeText={v => setClassForm(p => ({ ...p, [f.k]: v }))}
                  placeholder={f.ph}
                  placeholderTextColor={Colors.textLight}
                  keyboardType={f.num ? 'numeric' : 'default'}
                />
              </View>
            ))}

            <Text style={ms.label}>Day *</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: Spacing.md }}>
              {DAYS.map(d => (
                <TouchableOpacity
                  key={d}
                  style={[ms.option, classForm.day === d && { backgroundColor: '#7B1FA2', borderColor: '#7B1FA2' }]}
                  onPress={() => setClassForm(p => ({ ...p, day: d }))}>
                  <Text style={[ms.optionTxt, classForm.day === d && { color: '#fff' }]}>{d.slice(0, 3)}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={ms.label}>Type</Text>
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginBottom: Spacing.md }}>
              {TYPES.map(t => {
                const tc = TYPE_COLORS[t];
                return (
                  <TouchableOpacity
                    key={t}
                    style={[ms.option, classForm.type === t && { backgroundColor: tc, borderColor: tc }]}
                    onPress={() => setClassForm(p => ({ ...p, type: t }))}>
                    <Text style={[ms.optionTxt, classForm.type === t && { color: '#fff' }]}>{t}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  container:    { flex: 1, backgroundColor: Colors.background },
  header:       { flexDirection: 'row', alignItems: 'center', paddingTop: 54, paddingBottom: Spacing.md, paddingHorizontal: Spacing.md, gap: Spacing.sm },
  backBtn:      { width: 38, height: 38, borderRadius: 11, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  title:        { fontSize: 18, fontWeight: '800', color: '#fff' },
  sub:          { fontSize: 12, color: 'rgba(255,255,255,0.75)' },
  addBtn:       { width: 38, height: 38, borderRadius: 11, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  loader:       { flex: 1, alignItems: 'center', justifyContent: 'center' },
  // User search list
  searchBar:    { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', margin: Spacing.md, borderRadius: BorderRadius.lg, paddingHorizontal: Spacing.md, height: 48, gap: Spacing.sm, ...Shadow.small, borderWidth: 1.5, borderColor: Colors.border },
  searchInput:  { flex: 1, fontSize: 15, color: Colors.text },
  userCard:     { backgroundColor: '#fff', borderRadius: BorderRadius.lg, flexDirection: 'row', alignItems: 'center', padding: Spacing.md, gap: Spacing.md, ...Shadow.small },
  userInfoCard: { backgroundColor: '#fff', margin: Spacing.md, borderRadius: BorderRadius.lg, flexDirection: 'row', alignItems: 'center', padding: Spacing.md, gap: Spacing.md, ...Shadow.small },
  userAvatar:   { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  userAvatarTxt:{ fontSize: 20, fontWeight: '800' },
  userName:     { fontSize: 15, fontWeight: '800', color: Colors.text },
  userMeta:     { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4, flexWrap: 'wrap' },
  roleBadge:    { paddingHorizontal: 8, paddingVertical: 2, borderRadius: BorderRadius.full },
  roleTxt:      { fontSize: 10, fontWeight: '700' },
  userSub:      { fontSize: 11, color: Colors.textSecondary },
  // Photo section
  section:      { margin: Spacing.md, marginTop: 0, backgroundColor: '#fff', borderRadius: BorderRadius.lg, padding: Spacing.md, ...Shadow.small },
  sectionTitle: { fontSize: 14, fontWeight: '800', color: Colors.text, marginBottom: 4 },
  sectionSub:   { fontSize: 12, color: Colors.textSecondary, marginBottom: 10, lineHeight: 18 },
  photoInput:   { backgroundColor: Colors.background, borderRadius: BorderRadius.md, borderWidth: 1.5, borderColor: Colors.border, paddingHorizontal: Spacing.md, paddingVertical: 12, fontSize: 13, color: Colors.text, marginBottom: Spacing.sm },
  savePhotoBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: '#7B1FA2', borderRadius: BorderRadius.md, paddingVertical: 12 },
  savePhotoBtnTxt: { fontSize: 14, fontWeight: '700', color: '#fff' },
  // Day filter
  dayScroll:    { backgroundColor: '#fff', maxHeight: 48, borderTopWidth: 1, borderBottomWidth: 1, borderColor: Colors.border },
  dayScrollC:   { paddingHorizontal: Spacing.md, paddingVertical: 8, gap: 6 },
  dayChip:      { paddingHorizontal: 14, paddingVertical: 7, borderRadius: BorderRadius.full, borderWidth: 1.5, borderColor: Colors.border },
  dayChipTxt:   { fontSize: 12, fontWeight: '700', color: Colors.textSecondary },
  // Class cards
  clsCard:      { backgroundColor: '#fff', borderRadius: BorderRadius.lg, flexDirection: 'row', overflow: 'hidden', ...Shadow.small },
  clsLeft:      { width: 60, alignItems: 'center', justifyContent: 'center', padding: 8 },
  clsDay:       { fontSize: 11, fontWeight: '800', color: 'rgba(255,255,255,0.85)', textTransform: 'uppercase' },
  clsTime:      { fontSize: 13, fontWeight: '800', color: '#fff', marginTop: 4 },
  clsBody:      { flex: 1, padding: Spacing.md },
  clsTop:       { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 5 },
  typeBadge:    { paddingHorizontal: 8, paddingVertical: 3, borderRadius: BorderRadius.full },
  typeT:        { fontSize: 10, fontWeight: '700' },
  clsCode:      { fontSize: 11, color: Colors.textLight, fontWeight: '600' },
  clsSubject:   { fontSize: 14, fontWeight: '800', color: Colors.text, marginBottom: 3 },
  clsMeta:      { fontSize: 11, color: Colors.textSecondary },
  clsActions:   { justifyContent: 'center', padding: Spacing.sm, gap: 6 },
  editBtn:      { width: 32, height: 32, borderRadius: 9, backgroundColor: Colors.primaryUltraLight, alignItems: 'center', justifyContent: 'center' },
  delBtn:       { width: 32, height: 32, borderRadius: 9, backgroundColor: '#FFEBEE', alignItems: 'center', justifyContent: 'center' },
  emptyAddBtn:  { flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1.5, borderColor: '#7B1FA2', borderRadius: BorderRadius.full, paddingHorizontal: 16, paddingVertical: 8 },
  emptyAddTxt:  { fontSize: 13, fontWeight: '700', color: '#7B1FA2' },
});
const ms = StyleSheet.create({
  container:  { flex: 1, backgroundColor: '#fff' },
  header:     { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, padding: Spacing.md, paddingTop: Spacing.lg, borderBottomWidth: 1, borderBottomColor: Colors.border },
  closeBtn:   { width: 36, height: 36, borderRadius: 10, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' },
  title:      { fontSize: 15, fontWeight: '800', color: Colors.text },
  subtitle:   { fontSize: 11, color: Colors.textSecondary, marginTop: 1 },
  saveBtn:    { backgroundColor: '#7B1FA2', paddingHorizontal: 18, paddingVertical: 9, borderRadius: BorderRadius.md },
  saveBtnTxt: { fontSize: 14, fontWeight: '700', color: '#fff' },
  body:       { padding: Spacing.md, paddingBottom: 80 },
  label:      { fontSize: 13, fontWeight: '700', color: Colors.text, marginBottom: 8 },
  input:      { backgroundColor: Colors.background, borderRadius: BorderRadius.md, borderWidth: 1.5, borderColor: Colors.border, paddingHorizontal: Spacing.md, height: 48, fontSize: 15, color: Colors.text },
  option:     { paddingHorizontal: 12, paddingVertical: 7, borderRadius: BorderRadius.full, borderWidth: 1.5, borderColor: Colors.border },
  optionTxt:  { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
});
