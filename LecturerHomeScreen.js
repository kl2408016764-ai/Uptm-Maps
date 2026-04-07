// src/screens/lecturer/LecturerHomeScreen.js
import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar, Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { useAuth } from '../../services/AuthContext';
import { subscribeAnnouncements } from '../../services/firestoreService';

const CAT_CFG = {
  General:     { color: '#1565C0', bg: '#E3F2FD', icon: 'info' },
  Academic:    { color: '#2E7D32', bg: '#E8F5E9', icon: 'school' },
  Exam:        { color: '#C62828', bg: '#FFEBEE', icon: 'assignment' },
  Event:       { color: '#E65100', bg: '#FFF3E0', icon: 'event' },
  Maintenance: { color: '#455A64', bg: '#ECEFF1', icon: 'build' },
  Emergency:   { color: '#B71C1C', bg: '#FFEBEE', icon: 'warning' },
  Holiday:     { color: '#6A1B9A', bg: '#F3E5F5', icon: 'celebration' },
};

const QUICK = [
  { id: '1', label: 'My Schedule',    icon: 'event',     color: '#2E7D32', bg: '#E8F5E9', nav: 'LecturerSchedule' },
  { id: '2', label: 'Campus Map',     icon: 'map',       color: '#1565C0', bg: '#E3F2FD', nav: 'Maps' },
  { id: '3', label: 'Find Room',      icon: 'alt-route', color: '#E65100', bg: '#FFF3E0', nav: 'Maps' },
  { id: '4', label: 'Explore Campus', icon: 'explore',   color: '#6A1B9A', bg: '#F3E5F5', nav: 'Explore' },
];

const fmtAge = (ts) => {
  if (!ts) return '';
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  const m = Math.floor((Date.now() - d) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
};

export default function LecturerHomeScreen({ navigation }) {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [readIds, setReadIds] = useState(new Set());

  const firstName = (user?.displayName || user?.name || 'Lecturer').split(' ').slice(-1)[0];
  const unreadCount = announcements.filter(a => !readIds.has(a.id)).length;

  // Animated live dot
  const pulseAnim = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 0.3, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1,   duration: 800, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  // Real-time announcements
  useEffect(() => {
    const unsub = subscribeAnnouncements((data) => setAnnouncements(data));
    return () => unsub();
  }, []);

  const greeting = () => {
    const h = new Date().getHours();
    return h < 12 ? 'Good Morning' : h < 17 ? 'Good Afternoon' : 'Good Evening';
  };

  const markRead = (id) => setReadIds(prev => new Set([...prev, id]));

  return (
    <View style={s.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={['#1B5E20', '#2E7D32']} style={s.header} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
        <View style={s.c1} /><View style={s.c2} />
        <View style={s.headerTop}>
          <View>
            <Text style={s.greeting}>{greeting()},</Text>
            <Text style={s.name}>{user?.name || user?.displayName || 'Lecturer'} 👋</Text>
            <Text style={s.sub}>{user?.department || 'UPTM Lecturer'}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <TouchableOpacity style={s.bellBtn} onPress={() => navigation.navigate('Notifications')}>
              <MaterialIcons name="notifications" size={20} color="#fff" />
              {unreadCount > 0 && (
                <View style={s.bellBadge}>
                  <Text style={s.bellBadgeTxt}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity style={s.avatar} onPress={() => navigation.navigate('LecturerProfile')}>
              <Text style={s.avatarTxt}>{firstName[0]}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>

        {/* ── Announcements ─────────────────────────────────────────────────── */}
        {announcements.length > 0 && (
          <View style={s.section}>
            <View style={s.rowH}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={s.sectionTitle}>Announcements</Text>
                <View style={s.liveChip}>
                  <Animated.View style={[s.liveDot, { opacity: pulseAnim }]} />
                  <Text style={s.liveTxt}>Live</Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => navigation.navigate('Notifications')}>
                <Text style={s.seeAll}>View All</Text>
              </TouchableOpacity>
            </View>

            {announcements.slice(0, 3).map(ann => {
              const cfg    = CAT_CFG[ann.category] || CAT_CFG.General;
              const isRead = readIds.has(ann.id);
              return (
                <TouchableOpacity
                  key={ann.id}
                  style={[s.annCard, { borderLeftColor: cfg.color }, !isRead && s.annCardUnread]}
                  onPress={() => { markRead(ann.id); navigation.navigate('Notifications'); }}
                  activeOpacity={0.82}>
                  {!isRead && <View style={[s.unreadDot, { backgroundColor: cfg.color }]} />}
                  <View style={[s.annIcon, { backgroundColor: cfg.bg }]}>
                    <MaterialIcons name={cfg.icon} size={18} color={cfg.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                      <View style={[s.catPill, { backgroundColor: cfg.bg }]}>
                        <Text style={[s.catPillTxt, { color: cfg.color }]}>{ann.category}</Text>
                      </View>
                      <Text style={s.annAge}>{fmtAge(ann.createdAt)}</Text>
                    </View>
                    <Text style={[s.annTitle, !isRead && { fontWeight: '800' }]} numberOfLines={1}>{ann.title}</Text>
                    <Text style={s.annBody} numberOfLines={2}>{ann.body}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}

            {announcements.length > 3 && (
              <TouchableOpacity style={s.moreRow} onPress={() => navigation.navigate('Notifications')}>
                <MaterialIcons name="expand-more" size={16} color="#2E7D32" />
                <Text style={[s.moreTxt, { color: '#2E7D32' }]}>{announcements.length - 3} more — tap to view</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* ── Quick Actions ─────────────────────────────────────────────────── */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Quick Actions</Text>
          <View style={s.quickGrid}>
            {QUICK.map(q => (
              <TouchableOpacity key={q.id} style={s.quickCard} onPress={() => navigation.navigate(q.nav)} activeOpacity={0.8}>
                <View style={[s.quickIcon, { backgroundColor: q.bg }]}>
                  <MaterialIcons name={q.icon} size={28} color={q.color} />
                </View>
                <Text style={s.quickLabel}>{q.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ── Campus Map Card ───────────────────────────────────────────────── */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Campus Map</Text>
          <TouchableOpacity style={s.mapPreview} onPress={() => navigation.navigate('LMaps')} activeOpacity={0.9}>
            <LinearGradient colors={['#1B5E20', '#2E7D32', '#66BB6A']} style={s.mapGrad}>
              <View style={s.mapDeco}>
                {[...Array(12)].map((_, i) => <View key={i} style={s.mapBlock} />)}
              </View>
              <MaterialIcons name="place" size={36} color="#fff" style={{ position: 'absolute', left: '42%', top: 20 }} />
              <View>
                <Text style={s.mapTitle}>Interactive Floor Plans</Text>
                <Text style={s.mapSub}>6 Levels · Find Rooms · Navigation</Text>
                <View style={[s.mapBtn, { backgroundColor: '#fff' }]}>
                  <Text style={[s.mapBtnTxt, { color: '#2E7D32' }]}>Open Map</Text>
                  <MaterialIcons name="arrow-forward" size={14} color="#2E7D32" />
                </View>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <View style={{ height: Spacing.xl }} />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  container:     { flex: 1, backgroundColor: Colors.background },
  header:        { paddingTop: 54, paddingBottom: Spacing.lg, paddingHorizontal: Spacing.md, overflow: 'hidden' },
  c1:            { position: 'absolute', width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(255,255,255,0.06)', top: -70, right: -60 },
  c2:            { position: 'absolute', width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(255,255,255,0.05)', bottom: -50, left: -30 },
  headerTop:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  greeting:      { fontSize: 14, color: 'rgba(255,255,255,0.75)', fontWeight: '500' },
  name:          { fontSize: 24, fontWeight: '800', color: '#fff', marginTop: 2 },
  sub:           { fontSize: 12, color: 'rgba(255,255,255,0.65)', marginTop: 3 },
  bellBtn:       { width: 42, height: 42, borderRadius: 13, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center', position: 'relative' },
  bellBadge:     { position: 'absolute', top: 6, right: 6, backgroundColor: '#FF5252', borderRadius: 8, minWidth: 16, height: 16, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  bellBadgeTxt:  { fontSize: 8, fontWeight: '900', color: '#fff' },
  avatar:        { width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.35)' },
  avatarTxt:     { fontSize: 22, fontWeight: '800', color: '#fff' },
  content:       { paddingTop: Spacing.md },
  section:       { paddingHorizontal: Spacing.md, marginBottom: Spacing.lg },
  rowH:          { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  sectionTitle:  { fontSize: 17, fontWeight: '800', color: Colors.text },
  seeAll:        { fontSize: 13, fontWeight: '600', color: '#2E7D32' },
  liveChip:      { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#E8F5E9', paddingHorizontal: 8, paddingVertical: 3, borderRadius: BorderRadius.full },
  liveDot:       { width: 6, height: 6, borderRadius: 3, backgroundColor: '#2E7D32' },
  liveTxt:       { fontSize: 10, fontWeight: '700', color: '#2E7D32' },
  annCard:       { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: '#fff', borderRadius: BorderRadius.lg, padding: Spacing.md, borderLeftWidth: 4, marginBottom: Spacing.sm, ...Shadow.small, gap: Spacing.sm, position: 'relative' },
  annCardUnread: { backgroundColor: '#F8FAFF' },
  unreadDot:     { position: 'absolute', top: 10, right: 10, width: 8, height: 8, borderRadius: 4 },
  annIcon:       { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  catPill:       { paddingHorizontal: 7, paddingVertical: 2, borderRadius: BorderRadius.full },
  catPillTxt:    { fontSize: 9, fontWeight: '700' },
  annAge:        { fontSize: 10, color: Colors.textLight, marginLeft: 'auto' },
  annTitle:      { fontSize: 14, fontWeight: '700', color: Colors.text, marginBottom: 2 },
  annBody:       { fontSize: 12, color: Colors.textSecondary, lineHeight: 17 },
  moreRow:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 8 },
  moreTxt:       { fontSize: 13, fontWeight: '600' },
  quickGrid:     { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  quickCard:     { width: '47.5%', backgroundColor: '#fff', borderRadius: BorderRadius.lg, padding: Spacing.md, ...Shadow.small },
  quickIcon:     { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.sm },
  quickLabel:    { fontSize: 13, fontWeight: '700', color: Colors.text },
  mapPreview:    { borderRadius: BorderRadius.xl, overflow: 'hidden', height: 145, ...Shadow.medium },
  mapGrad:       { flex: 1, padding: Spacing.lg, justifyContent: 'flex-end' },
  mapDeco:       { position: 'absolute', top: Spacing.md, right: Spacing.md, flexDirection: 'row', flexWrap: 'wrap', width: 100, gap: 4 },
  mapBlock:      { width: 20, height: 20, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.12)' },
  mapTitle:      { fontSize: 18, fontWeight: '800', color: '#fff' },
  mapSub:        { fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  mapBtn:        { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingHorizontal: Spacing.md, paddingVertical: 6, borderRadius: BorderRadius.full, marginTop: Spacing.sm, gap: 4 },
  mapBtnTxt:     { fontSize: 12, fontWeight: '700' },
});
