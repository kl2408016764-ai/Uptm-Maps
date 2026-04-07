// src/screens/admin/AdminAnnouncements.js
// Global Announcement System — admin publishes to `announcements` collection.
// All active users see new entries in real-time on their HomeScreen & Notifications tab.
import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput,
  Modal, Alert, ActivityIndicator, StatusBar, ScrollView, Switch,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import {
  subscribeAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
} from '../../services/firestoreService';

const CATS = ['General', 'Academic', 'Exam', 'Event', 'Maintenance', 'Emergency', 'Holiday'];
const CAT_COLORS = {
  General: '#1565C0', Academic: '#2E7D32', Exam: '#C62828',
  Event: '#E65100', Maintenance: '#455A64', Emergency: '#B71C1C', Holiday: '#6A1B9A',
};
const PRIORITIES = ['normal', 'high', 'urgent'];
const PRIORITY_COLORS = { normal: Colors.textLight, high: '#E65100', urgent: '#C62828' };
const EMPTY = { title: '', body: '', category: 'General', priority: 'normal', active: true };

const fmtDate = (ts) => {
  if (!ts) return 'Draft';
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  return d.toLocaleDateString('en-MY', { day: 'numeric', month: 'short', year: 'numeric' });
};

export default function AdminAnnouncements({ navigation }) {
  // Use real-time subscription so the list stays live while admin is on this screen
  const [items,   setItems]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving,  setSaving]  = useState(false);
  const [modal,   setModal]   = useState(false);
  const [editing, setEditing] = useState(null);
  const [form,    setForm]    = useState(EMPTY);
  // Show ALL announcements in admin view (active + inactive)
  const [allItems, setAllItems] = useState([]);

  // Subscribe only to active ones via the shared listener; fetch all separately
  useEffect(() => {
    // We need all (including inactive) for admin — so we use getAnnouncements
    // but we still want live updates → re-fetch on each active-state change via snapshot
    const { getAnnouncements } = require('../../services/firestoreService');
    const load = () => getAnnouncements().then(a => { setAllItems(a); setLoading(false); }).catch(() => setLoading(false));
    load();
  }, []);

  // After every save/delete, reload the full list
  const reload = async () => {
    const { getAnnouncements } = require('../../services/firestoreService');
    const a = await getAnnouncements().catch(() => []);
    setAllItems(a);
  };

  const openCreate = () => { setEditing(null); setForm(EMPTY); setModal(true); };
  const openEdit   = (i) => { setEditing(i); setForm({ ...i }); setModal(true); };

  const handleSave = async () => {
    if (!form.title.trim()) return Alert.alert('Error', 'Title is required.');
    if (!form.body.trim())  return Alert.alert('Error', 'Content is required.');
    setSaving(true);
    try {
      if (editing) {
        await updateAnnouncement(editing.id, form);
        Alert.alert('Updated', 'Announcement updated. All users will see the change instantly.');
      } else {
        await createAnnouncement(form);
        Alert.alert('Published! 🎉', 'Announcement is now live. All users can see it on their Home and Notifications screens.');
      }
      setModal(false);
      await reload();
    } catch (e) { Alert.alert('Error', e.message); }
    setSaving(false);
  };

  const handleDelete = (item) => {
    Alert.alert(
      'Delete Announcement',
      `"${item.title}" will be permanently removed and disappear from all user screens immediately.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete', style: 'destructive',
          onPress: async () => {
            try { await deleteAnnouncement(item.id); await reload(); }
            catch (e) { Alert.alert('Error', e.message); }
          },
        },
      ]
    );
  };

  const toggleActive = async (item) => {
    try {
      await updateAnnouncement(item.id, { active: !item.active });
      await reload();
    } catch {}
  };

  const activeCount = allItems.filter(i => i.active).length;

  return (
    <View style={s.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={['#BF360C', '#E64A19']} style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
          <MaterialIcons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={s.title}>Announcements</Text>
          <Text style={s.sub}>{activeCount} active · {allItems.length} total · Live to all users</Text>
        </View>
        <TouchableOpacity style={s.addBtn} onPress={openCreate}>
          <MaterialIcons name="add" size={22} color="#fff" />
        </TouchableOpacity>
      </LinearGradient>

      {/* Live indicator banner */}
      <View style={s.liveBanner}>
        <View style={s.liveDot} />
        <Text style={s.liveTxt}>Changes appear instantly on all user Home & Notification screens</Text>
      </View>

      {loading ? (
        <View style={s.loader}><ActivityIndicator color={Colors.primary} size="large" /></View>
      ) : (
        <FlatList
          data={allItems}
          keyExtractor={i => i.id}
          contentContainerStyle={{ padding: Spacing.md, gap: Spacing.sm, paddingBottom: 40 }}
          renderItem={({ item }) => {
            const cc = CAT_COLORS[item.category] || Colors.primary;
            const pc = PRIORITY_COLORS[item.priority] || Colors.textLight;
            return (
              <View style={[s.annCard, !item.active && { opacity: 0.5 }]}>
                <View style={[s.catBar, { backgroundColor: cc }]} />
                <View style={s.annBody}>
                  <View style={s.annTop}>
                    <View style={[s.catBadge, { backgroundColor: cc + '18' }]}>
                      <Text style={[s.catTxt, { color: cc }]}>{item.category}</Text>
                    </View>
                    {item.priority !== 'normal' && (
                      <View style={[s.priBadge, { backgroundColor: pc + '18' }]}>
                        <MaterialIcons name="priority-high" size={10} color={pc} />
                        <Text style={[s.priTxt, { color: pc }]}>{item.priority.toUpperCase()}</Text>
                      </View>
                    )}
                    <View style={{ flex: 1 }} />
                    <Switch
                      value={item.active}
                      onValueChange={() => toggleActive(item)}
                      trackColor={{ false: Colors.border, true: '#E64A1980' }}
                      thumbColor={item.active ? '#E64A19' : '#ccc'}
                    />
                  </View>
                  <Text style={s.annTitle}>{item.title}</Text>
                  <Text style={s.annPreview} numberOfLines={2}>{item.body}</Text>
                  <View style={s.annFooter}>
                    <View style={s.footerLeft}>
                      <MaterialIcons name={item.active ? 'visibility' : 'visibility-off'} size={13} color={item.active ? '#2E7D32' : Colors.textLight} />
                      <Text style={[s.annDate, { color: item.active ? '#2E7D32' : Colors.textLight }]}>
                        {item.active ? 'Live · ' : 'Hidden · '}{fmtDate(item.createdAt)}
                      </Text>
                    </View>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      <TouchableOpacity style={s.editBtn} onPress={() => openEdit(item)}>
                        <MaterialIcons name="edit" size={15} color={Colors.primary} />
                      </TouchableOpacity>
                      <TouchableOpacity style={s.delBtn} onPress={() => handleDelete(item)}>
                        <MaterialIcons name="delete" size={15} color={Colors.error} />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={{ alignItems: 'center', paddingTop: 60, gap: 10 }}>
              <MaterialIcons name="campaign" size={50} color={Colors.border} />
              <Text style={{ fontSize: 15, color: Colors.textSecondary }}>No announcements yet</Text>
              <Text style={{ fontSize: 13, color: Colors.textLight, textAlign: 'center' }}>
                Tap + to publish your first announcement.{'\n'}It will appear instantly for all users.
              </Text>
            </View>
          }
        />
      )}

      {/* ── Create / Edit Modal ─────────────────────────────────────────── */}
      <Modal visible={modal} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setModal(false)}>
        <View style={ms.container}>
          <View style={ms.header}>
            <TouchableOpacity onPress={() => setModal(false)} style={ms.closeBtn}>
              <MaterialIcons name="close" size={22} color={Colors.text} />
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
              <Text style={ms.title}>{editing ? 'Edit Announcement' : 'New Announcement'}</Text>
              <Text style={ms.subtitle}>{editing ? 'Changes go live immediately' : 'Will be visible to all users instantly'}</Text>
            </View>
            <TouchableOpacity style={[ms.saveBtn, saving && { opacity: 0.6 }]} onPress={handleSave} disabled={saving}>
              {saving
                ? <ActivityIndicator size="small" color="#fff" />
                : <Text style={ms.saveBtnTxt}>{editing ? 'Update' : 'Publish'}</Text>}
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={ms.body} keyboardShouldPersistTaps="handled">
            <Text style={ms.label}>Title *</Text>
            <TextInput
              style={ms.input}
              value={form.title}
              onChangeText={v => setForm(p => ({ ...p, title: v }))}
              placeholder="Announcement title"
              placeholderTextColor={Colors.textLight}
            />

            <Text style={ms.label}>Content *</Text>
            <TextInput
              style={[ms.input, { height: 120, textAlignVertical: 'top', paddingTop: 12 }]}
              value={form.body}
              onChangeText={v => setForm(p => ({ ...p, body: v }))}
              placeholder="Write your announcement content..."
              placeholderTextColor={Colors.textLight}
              multiline
            />

            <Text style={ms.label}>Category</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: Spacing.md }}>
              {CATS.map(c => {
                const cc = CAT_COLORS[c] || Colors.primary;
                return (
                  <TouchableOpacity
                    key={c}
                    style={[ms.option, form.category === c && { backgroundColor: cc, borderColor: cc }]}
                    onPress={() => setForm(p => ({ ...p, category: c }))}>
                    <Text style={[ms.optionTxt, form.category === c && { color: '#fff' }]}>{c}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={ms.label}>Priority</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: Spacing.md }}>
              {PRIORITIES.map(p => {
                const pc = PRIORITY_COLORS[p];
                return (
                  <TouchableOpacity
                    key={p}
                    style={[ms.option, form.priority === p && { backgroundColor: pc, borderColor: pc }]}
                    onPress={() => setForm(prev => ({ ...prev, priority: p }))}>
                    <Text style={[ms.optionTxt, form.priority === p && { color: '#fff' }]}>
                      {p.charAt(0).toUpperCase() + p.slice(1)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={ms.toggleRow}>
              <View>
                <Text style={ms.label}>Publish immediately</Text>
                <Text style={{ fontSize: 12, color: Colors.textSecondary, marginTop: -4 }}>
                  {form.active ? 'Visible to all users right now' : 'Saved as draft, hidden from users'}
                </Text>
              </View>
              <Switch
                value={form.active}
                onValueChange={v => setForm(p => ({ ...p, active: v }))}
                trackColor={{ false: Colors.border, true: '#E64A1980' }}
                thumbColor={form.active ? '#E64A19' : '#ccc'}
              />
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  container:  { flex: 1, backgroundColor: Colors.background },
  header:     { flexDirection: 'row', alignItems: 'center', paddingTop: 54, paddingBottom: Spacing.md, paddingHorizontal: Spacing.md, gap: Spacing.sm },
  backBtn:    { width: 38, height: 38, borderRadius: 11, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  title:      { fontSize: 18, fontWeight: '800', color: '#fff' },
  sub:        { fontSize: 11, color: 'rgba(255,255,255,0.75)' },
  addBtn:     { width: 38, height: 38, borderRadius: 11, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  liveBanner: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#E8F5E9', paddingHorizontal: Spacing.md, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#C8E6C9' },
  liveDot:    { width: 8, height: 8, borderRadius: 4, backgroundColor: '#2E7D32' },
  liveTxt:    { fontSize: 12, color: '#2E7D32', fontWeight: '600' },
  loader:     { flex: 1, alignItems: 'center', justifyContent: 'center' },
  annCard:    { backgroundColor: '#fff', borderRadius: BorderRadius.lg, flexDirection: 'row', overflow: 'hidden', ...Shadow.small },
  catBar:     { width: 5 },
  annBody:    { flex: 1, padding: Spacing.md },
  annTop:     { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  catBadge:   { paddingHorizontal: 8, paddingVertical: 3, borderRadius: BorderRadius.full },
  catTxt:     { fontSize: 10, fontWeight: '700' },
  priBadge:   { flexDirection: 'row', alignItems: 'center', gap: 3, paddingHorizontal: 6, paddingVertical: 3, borderRadius: BorderRadius.full },
  priTxt:     { fontSize: 9, fontWeight: '800' },
  annTitle:   { fontSize: 15, fontWeight: '800', color: Colors.text, marginBottom: 4 },
  annPreview: { fontSize: 13, color: Colors.textSecondary, lineHeight: 18, marginBottom: 8 },
  annFooter:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  footerLeft: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  annDate:    { fontSize: 11 },
  editBtn:    { width: 32, height: 32, borderRadius: 9, backgroundColor: Colors.primaryUltraLight, alignItems: 'center', justifyContent: 'center' },
  delBtn:     { width: 32, height: 32, borderRadius: 9, backgroundColor: '#FFEBEE', alignItems: 'center', justifyContent: 'center' },
});
const ms = StyleSheet.create({
  container:  { flex: 1, backgroundColor: '#fff' },
  header:     { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, padding: Spacing.md, paddingTop: Spacing.lg, borderBottomWidth: 1, borderBottomColor: Colors.border },
  closeBtn:   { width: 36, height: 36, borderRadius: 10, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' },
  title:      { fontSize: 15, fontWeight: '800', color: Colors.text },
  subtitle:   { fontSize: 11, color: Colors.textSecondary, marginTop: 1 },
  saveBtn:    { backgroundColor: '#E64A19', paddingHorizontal: 18, paddingVertical: 9, borderRadius: BorderRadius.md },
  saveBtnTxt: { fontSize: 14, fontWeight: '700', color: '#fff' },
  body:       { padding: Spacing.md, paddingBottom: 80 },
  label:      { fontSize: 13, fontWeight: '700', color: Colors.text, marginBottom: 8, marginTop: 4 },
  input:      { backgroundColor: Colors.background, borderRadius: BorderRadius.md, borderWidth: 1.5, borderColor: Colors.border, paddingHorizontal: Spacing.md, paddingVertical: 12, fontSize: 15, color: Colors.text, marginBottom: Spacing.md },
  option:     { paddingHorizontal: 12, paddingVertical: 7, borderRadius: BorderRadius.full, borderWidth: 1.5, borderColor: Colors.border },
  optionTxt:  { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  toggleRow:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: Colors.background, padding: Spacing.md, borderRadius: BorderRadius.md, gap: Spacing.md },
});
