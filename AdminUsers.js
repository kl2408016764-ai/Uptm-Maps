// src/screens/admin/AdminUsers.js — supports student, lecturer, admin, guest roles
import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, Modal, Alert, ActivityIndicator, StatusBar, ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { getUsers, updateUser, deleteUser } from '../../services/firestoreService';
import { registerStudent } from '../../services/authService';

const PROGRAMS = [
  'Bachelor of Computer Science','Bachelor of IT','Bachelor of Business',
  'Bachelor of Accounting','Bachelor of Engineering','Diploma in IT','Foundation',
];
const YEARS = ['1st Year','2nd Year','3rd Year','4th Year','Foundation'];
const ROLES = ['student','lecturer','admin'];

const ROLE_COLORS = {
  student:  { color: '#1565C0', bg: '#E3F2FD' },
  lecturer: { color: '#2E7D32', bg: '#E8F5E9' },
  admin:    { color: '#6A1B9A', bg: '#F3E5F5' },
  guest:    { color: '#546E7A', bg: '#ECEFF1' },
};

const DEPARTMENTS = [
  'Faculty of Computer Science & Information Technology',
  'Faculty of Business & Accounting',
  'Faculty of Engineering',
  'Faculty of Education',
  'General Studies',
];

const EMPTY = {
  name: '', studentId: '', program: PROGRAMS[0], year: YEARS[0],
  role: 'student', password: '', department: DEPARTMENTS[0],
  lecturerId: '', schedulePhotoUrl: '',
};

export default function AdminUsers({ navigation }) {
  const [users,   setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving,  setSaving]  = useState(false);
  const [search,  setSearch]  = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [modal,   setModal]   = useState(false);
  const [editing, setEditing] = useState(null);
  const [form,    setForm]    = useState(EMPTY);

  useEffect(() => {
    getUsers().then(u => { setUsers(u); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const filtered = users.filter(u => {
    const mR = filterRole === 'all' || u.role === filterRole;
    const mS = !search.trim() ||
      (u.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (u.studentId || '').toLowerCase().includes(search.toLowerCase()) ||
      (u.email || '').toLowerCase().includes(search.toLowerCase());
    return mR && mS;
  });

  const openCreate = () => { setEditing(null); setForm(EMPTY); setModal(true); };
  const openEdit   = (u) => { setEditing(u); setForm({ ...u, password: '' }); setModal(true); };

  const handleSave = async () => {
    if (!form.name.trim()) return Alert.alert('Error', 'Name is required.');
    if (!editing && !form.studentId.trim()) return Alert.alert('Error', 'ID is required.');
    setSaving(true);
    try {
      if (editing) {
        const { password, ...data } = form;
        await updateUser(editing.id, data);
        setUsers(p => p.map(u => u.id === editing.id ? { ...u, ...data } : u));
      } else {
        if (!form.password || form.password.length < 6) {
          setSaving(false);
          return Alert.alert('Error', 'Password must be 6+ characters.');
        }
        const res = await registerStudent({ ...form, role: form.role });
        if (!res.success) throw new Error(res.error);
        const fresh = await getUsers();
        setUsers(fresh);
      }
      setModal(false);
    } catch (e) { Alert.alert('Error', e.message); }
    setSaving(false);
  };

  const handleDelete = (u) => {
    Alert.alert('Delete', `Delete "${u.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try { await deleteUser(u.id); setUsers(p => p.filter(x => x.id !== u.id)); }
        catch (e) { Alert.alert('Error', e.message); }
      }},
    ]);
  };

  const getInit = (name) => name ? name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) : '?';
  const rc = (role) => ROLE_COLORS[role] || ROLE_COLORS.guest;

  const roleCounts = ROLES.reduce((acc, r) => {
    acc[r] = users.filter(u => u.role === r).length;
    return acc;
  }, {});

  return (
    <View style={s.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={['#1B5E20', '#2E7D32']} style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
          <MaterialIcons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={s.title}>Manage Users</Text>
          <Text style={s.sub}>{users.length} total · {roleCounts.student || 0} students · {roleCounts.lecturer || 0} lecturers</Text>
        </View>
        <TouchableOpacity style={s.addBtn} onPress={openCreate}>
          <MaterialIcons name="person-add" size={22} color="#fff" />
        </TouchableOpacity>
      </LinearGradient>

      {/* Search + Role filter */}
      <View style={s.filterWrap}>
        <View style={s.searchRow}>
          <MaterialIcons name="search" size={18} color={Colors.textLight} />
          <TextInput style={s.searchInput} placeholder="Search by name, ID or email..."
            value={search} onChangeText={setSearch} placeholderTextColor={Colors.textLight} />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <MaterialIcons name="close" size={16} color={Colors.textLight} />
            </TouchableOpacity>
          )}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.roleFilters}>
          {['all', ...ROLES].map(r => (
            <TouchableOpacity key={r}
              style={[s.roleChip, filterRole === r && { backgroundColor: rc(r === 'all' ? 'student' : r).color, borderColor: rc(r === 'all' ? 'student' : r).color }]}
              onPress={() => setFilterRole(r)}>
              <Text style={[s.roleChipTxt, filterRole === r && { color: '#fff' }]}>
                {r === 'all' ? `All (${users.length})` : `${r} (${roleCounts[r] || 0})`}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <View style={s.loader}><ActivityIndicator color={Colors.primary} size="large" /></View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={i => i.id || i.studentId}
          contentContainerStyle={{ padding: Spacing.md, gap: Spacing.sm, paddingBottom: 40 }}
          renderItem={({ item }) => (
            <View style={s.userCard}>
              <View style={[s.avatar, { backgroundColor: rc(item.role).color }]}>
                <Text style={s.avatarTxt}>{getInit(item.name)}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.userName}>{item.name || '—'}</Text>
                <Text style={s.userSub} numberOfLines={1}>
                  {item.studentId || item.lecturerId || item.email || '—'} · {item.program || item.department || '—'}
                </Text>
                <View style={s.userMeta}>
                  <View style={[s.roleBadge, { backgroundColor: rc(item.role).bg }]}>
                    <Text style={[s.roleTxt, { color: rc(item.role).color }]}>{item.role}</Text>
                  </View>
                  <Text style={s.yearTxt}>{item.year || item.department?.split(' ')[0] || ''}</Text>
                  {item.schedulePhotoUrl ? (
                    <View style={s.photoBadge}>
                      <MaterialIcons name="image" size={10} color="#2E7D32" />
                      <Text style={s.photoTxt}>Photo</Text>
                    </View>
                  ) : null}
                </View>
              </View>
              <View style={s.actions}>
                <TouchableOpacity style={s.editBtn} onPress={() => openEdit(item)}>
                  <MaterialIcons name="edit" size={16} color={Colors.primary} />
                </TouchableOpacity>
                <TouchableOpacity style={s.delBtn} onPress={() => handleDelete(item)}>
                  <MaterialIcons name="delete" size={16} color={Colors.error} />
                </TouchableOpacity>
              </View>
            </View>
          )}
          ListEmptyComponent={
            <View style={{ alignItems: 'center', paddingTop: 60, gap: 10 }}>
              <MaterialIcons name="people" size={50} color={Colors.border} />
              <Text style={{ fontSize: 15, color: Colors.textSecondary }}>No users found</Text>
            </View>
          }
        />
      )}

      {/* Edit / Create Modal */}
      <Modal visible={modal} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setModal(false)}>
        <View style={ms.container}>
          <View style={ms.header}>
            <TouchableOpacity onPress={() => setModal(false)} style={ms.closeBtn}>
              <MaterialIcons name="close" size={22} color={Colors.text} />
            </TouchableOpacity>
            <Text style={ms.title}>{editing ? 'Edit User' : 'Add User'}</Text>
            <TouchableOpacity style={[ms.saveBtn, saving && { opacity: 0.6 }]} onPress={handleSave} disabled={saving}>
              {saving ? <ActivityIndicator size="small" color="#fff" /> : <Text style={ms.saveBtnTxt}>Save</Text>}
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={ms.body} keyboardShouldPersistTaps="handled">

            {/* Role selector — shown first so other fields adapt */}
            <Text style={ms.label}>Role *</Text>
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginBottom: Spacing.lg }}>
              {ROLES.map(r => (
                <TouchableOpacity key={r}
                  style={[ms.option, form.role === r && { backgroundColor: rc(r).color, borderColor: rc(r).color }]}
                  onPress={() => setForm(p => ({ ...p, role: r }))}>
                  <Text style={[ms.optionTxt, form.role === r && { color: '#fff' }]}>{r}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Full Name */}
            <Text style={ms.label}>Full Name *</Text>
            <TextInput style={ms.input} value={form.name} onChangeText={v => setForm(p => ({ ...p, name: v }))}
              placeholder="e.g. Ahmad Farid bin Abdullah" placeholderTextColor={Colors.textLight} autoCapitalize="words" />

            {/* ID field — label adapts to role */}
            {!editing && (
              <>
                <Text style={ms.label}>{form.role === 'lecturer' ? 'Lecturer ID / Email prefix *' : 'Student ID *'}</Text>
                <TextInput style={ms.input} value={form.studentId}
                  onChangeText={v => setForm(p => ({ ...p, studentId: v }))}
                  placeholder={form.role === 'lecturer' ? 'e.g. L001 or azman.ahmed' : 'e.g. 24CS1234'}
                  placeholderTextColor={Colors.textLight}
                  autoCapitalize={form.role === 'lecturer' ? 'none' : 'characters'} />

                <Text style={ms.label}>Password *</Text>
                <TextInput style={ms.input} value={form.password}
                  onChangeText={v => setForm(p => ({ ...p, password: v }))}
                  placeholder="Min 6 characters" placeholderTextColor={Colors.textLight}
                  secureTextEntry />
              </>
            )}

            {/* ── STUDENT fields ── */}
            {form.role === 'student' && (
              <>
                <Text style={ms.label}>Program</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: Spacing.md }}>
                  {PROGRAMS.map(p => (
                    <TouchableOpacity key={p}
                      style={[ms.option, form.program === p && ms.optionActive, { marginRight: 6 }]}
                      onPress={() => setForm(prev => ({ ...prev, program: p }))}>
                      <Text style={[ms.optionTxt, form.program === p && { color: '#fff' }]}>{p}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                <Text style={ms.label}>Year</Text>
                <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginBottom: Spacing.md }}>
                  {YEARS.map(y => (
                    <TouchableOpacity key={y}
                      style={[ms.option, form.year === y && ms.optionActive]}
                      onPress={() => setForm(p => ({ ...p, year: y }))}>
                      <Text style={[ms.optionTxt, form.year === y && { color: '#fff' }]}>{y}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}

            {/* ── LECTURER fields ── */}
            {form.role === 'lecturer' && (
              <>
                <Text style={ms.label}>Lecturer ID</Text>
                <TextInput style={ms.input} value={form.lecturerId}
                  onChangeText={v => setForm(p => ({ ...p, lecturerId: v }))}
                  placeholder="e.g. L001" placeholderTextColor={Colors.textLight} />

                <Text style={ms.label}>Department</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: Spacing.md }}>
                  {DEPARTMENTS.map(d => (
                    <TouchableOpacity key={d}
                      style={[ms.option, form.department === d && { backgroundColor: '#2E7D32', borderColor: '#2E7D32' }, { marginRight: 6 }]}
                      onPress={() => setForm(prev => ({ ...prev, department: d }))}>
                      <Text style={[ms.optionTxt, form.department === d && { color: '#fff' }]}>{d.split(' ').slice(0, 3).join(' ')}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </>
            )}

            {/* ── Schedule Photo URL (all roles) ── */}
            <Text style={ms.label}>Schedule Photo URL</Text>
            <Text style={ms.fieldHint}>Paste a direct image URL (e.g. from Imgur, Google Drive). This replaces the white-background schedule photo.</Text>
            <TextInput
              style={[ms.input, { height: 70, textAlignVertical: 'top', paddingTop: 10 }]}
              value={form.schedulePhotoUrl}
              onChangeText={v => setForm(p => ({ ...p, schedulePhotoUrl: v }))}
              placeholder="https://i.imgur.com/yourimage.png"
              placeholderTextColor={Colors.textLight}
              multiline
              autoCapitalize="none"
              keyboardType="url"
            />
            {form.schedulePhotoUrl ? (
              <View style={ms.urlPreview}>
                <MaterialIcons name="check-circle" size={14} color="#2E7D32" />
                <Text style={ms.urlPreviewTxt} numberOfLines={1}>{form.schedulePhotoUrl}</Text>
              </View>
            ) : null}

          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  container:   { flex: 1, backgroundColor: Colors.background },
  header:      { flexDirection: 'row', alignItems: 'center', paddingTop: 54, paddingBottom: Spacing.md, paddingHorizontal: Spacing.md, gap: Spacing.sm },
  backBtn:     { width: 38, height: 38, borderRadius: 11, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  title:       { fontSize: 18, fontWeight: '800', color: '#fff' },
  sub:         { fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  addBtn:      { width: 38, height: 38, borderRadius: 11, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  filterWrap:  { backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: Colors.border },
  searchRow:   { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, gap: 8, borderBottomWidth: 1, borderBottomColor: Colors.border },
  searchInput: { flex: 1, fontSize: 14, color: Colors.text, paddingVertical: 6 },
  roleFilters: { paddingHorizontal: Spacing.md, paddingVertical: 8, gap: 8 },
  roleChip:    { paddingHorizontal: 12, paddingVertical: 6, borderRadius: BorderRadius.full, borderWidth: 1.5, borderColor: Colors.border },
  roleChipTxt: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary, textTransform: 'capitalize' },
  loader:      { flex: 1, alignItems: 'center', justifyContent: 'center' },
  userCard:    { backgroundColor: '#fff', borderRadius: BorderRadius.lg, padding: Spacing.md, flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, ...Shadow.small },
  avatar:      { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  avatarTxt:   { fontSize: 16, fontWeight: '800', color: '#fff' },
  userName:    { fontSize: 14, fontWeight: '700', color: Colors.text },
  userSub:     { fontSize: 11, color: Colors.textSecondary, marginTop: 2 },
  userMeta:    { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4, flexWrap: 'wrap' },
  roleBadge:   { paddingHorizontal: 8, paddingVertical: 2, borderRadius: BorderRadius.full },
  roleTxt:     { fontSize: 10, fontWeight: '700', textTransform: 'capitalize' },
  yearTxt:     { fontSize: 11, color: Colors.textLight },
  photoBadge:  { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: '#E8F5E9', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  photoTxt:    { fontSize: 9, fontWeight: '700', color: '#2E7D32' },
  actions:     { gap: 6 },
  editBtn:     { width: 32, height: 32, borderRadius: 9, backgroundColor: Colors.primaryUltraLight, alignItems: 'center', justifyContent: 'center' },
  delBtn:      { width: 32, height: 32, borderRadius: 9, backgroundColor: '#FFEBEE', alignItems: 'center', justifyContent: 'center' },
});
const ms = StyleSheet.create({
  container:   { flex: 1, backgroundColor: '#fff' },
  header:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.md, paddingTop: Spacing.lg, borderBottomWidth: 1, borderBottomColor: Colors.border },
  closeBtn:    { width: 36, height: 36, borderRadius: 10, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' },
  title:       { fontSize: 18, fontWeight: '800', color: Colors.text },
  saveBtn:     { backgroundColor: '#2E7D32', paddingHorizontal: 18, paddingVertical: 9, borderRadius: BorderRadius.md },
  saveBtnTxt:  { fontSize: 14, fontWeight: '700', color: '#fff' },
  body:        { padding: Spacing.md, paddingBottom: 80 },
  label:       { fontSize: 13, fontWeight: '700', color: Colors.text, marginBottom: 8 },
  fieldHint:   { fontSize: 11, color: Colors.textSecondary, marginBottom: 8, lineHeight: 16 },
  input:       { backgroundColor: Colors.background, borderRadius: BorderRadius.md, borderWidth: 1.5, borderColor: Colors.border, paddingHorizontal: Spacing.md, height: 48, fontSize: 14, color: Colors.text, marginBottom: Spacing.md },
  option:      { paddingHorizontal: 14, paddingVertical: 8, borderRadius: BorderRadius.full, borderWidth: 1.5, borderColor: Colors.border, marginBottom: 4 },
  optionActive:{ backgroundColor: Colors.primary, borderColor: Colors.primary },
  optionTxt:   { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  urlPreview:  { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#E8F5E9', borderRadius: BorderRadius.sm, padding: Spacing.sm, marginBottom: Spacing.md },
  urlPreviewTxt:{ flex: 1, fontSize: 11, color: '#2E7D32', fontWeight: '500' },
});
