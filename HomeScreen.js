// src/screens/HomeScreen.js
// Real-time announcements via onSnapshot — displays instantly when admin publishes
import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar, Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Shadow } from '../constants/theme';
import { useAuth } from '../services/AuthContext';
import { subscribeAnnouncements, getRecentSearches } from '../services/firestoreService';
import { FLOOR_COLOR, TYPE_COLORS } from '../services/roomsData';

const QUICK = [
  { id: '1', label: 'Find My Class',  icon: 'class',     color: '#1565C0', bg: '#E3F2FD', nav: 'Maps' },
  { id: '2', label: 'Today Schedule', icon: 'event',     color: '#2E7D32', bg: '#E8F5E9', nav: 'Schedule' },
  { id: '3', label: 'Get Directions', icon: 'alt-route', color: '#E65100', bg: '#FFF3E0', nav: 'Maps' },
  { id: '4', label: 'Explore Campus', icon: 'explore',   color: '#6A1B9A', bg: '#F3E5F5', nav: 'Explore' },
];

const CAT_CFG = {
  General:     { color: '#1565C0', bg: '#E3F2FD', icon: 'info' },
  Academic:    { color: '#2E7D32', bg: '#E8F5E9', icon: 'school' },
  Exam:        { color: '#C62828', bg: '#FFEBEE', icon: 'assignment' },
  Event:       { color: '#E65100', bg: '#FFF3E0', icon: 'event' },
  Maintenance: { color: '#455A64', bg: '#ECEFF1', icon: 'build' },
  Emergency:   { color: '#B71C1C', bg: '#FFEBEE', icon: 'warning' },
  Holiday:     { color: '#6A1B9A', bg: '#F3E5F5', icon: 'celebration' },
};

const TYPE_ICONS = {
  classroom: 'class', lecture: 'school', lab: 'science',
  library: 'local-library', faculty: 'groups', office: 'business',
  medical: 'local-hospital', hall: 'celebration', lounge: 'weekend',
  meeting: 'meeting-room', facility: 'wc', lift: 'elevator', store: 'inventory',
};

const fmtAge = (ts) => {
  if (!ts) return '';
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  const m = Math.floor((Date.now() - d) / 60000);
  if (m < 1)  return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
};

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const uid = user?.uid;

  const [announcements, setAnnouncements] = useState([]);
  const [recent,        setRecent]        = useState([]);
  const [readIds,       setReadIds]       = useState(new Set());

  // Pulse animation for new announcement indicator
  const pulseAnim = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 0.4, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1,   duration: 800, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  // ── Real-time announcements — onSnapshot listener ──────────────────────────
  // subscribeAnnouncements queries: collection('announcements') WHERE active==true
  // ORDER BY createdAt DESC.  This fires instantly when admin publishes.
  useEffect(() => {
    const unsub = subscribeAnnouncements((data) => {
      setAnnouncements(data);
    });
    return () => unsub(); // cleanup on unmount
  }, []);

  // ── Recent searches ────────────────────────────────────────────────────────
  useEffect(() => {
    if (!uid) return;
    getRecentSearches(uid).then(setRecent).catch(() => {});
  }, [uid]);

  const greeting = () => {
    const h = new Date().getHours();
    return h < 12 ? 'Good Morning' : h < 17 ? 'Good Afternoon' : 'Good Evening';
  };
  const firstName = (user?.displayName || user?.name || 'Student').split(' ')[0];
  const unreadCount = announcements.filter(a => !readIds.has(a.id)).length;

  const markRead = (id) => setReadIds(prev => new Set([...prev, id]));

  return (
    <View style={s.container}>
      <StatusBar barStyle="light-content" />

      <LinearGradient colors={['#003c8f', '#1565C0']} style={s.header} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
        <View style={s.c1} /><View style={s.c2} />
        <View style={s.headerTop}>
          <View>
            <Text style={s.greeting}>{greeting()},</Text>
            <Text style={s.name}>{firstName} 👋</Text>
            <Text style={s.sub}>
              {user?.studentId ? `${user.studentId} · ` : ''}{user?.program || 'UPTM Student'}
            </Text>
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
            <TouchableOpacity style={s.avatar} onPress={() => navigation.navigate('Profile')}>
              <Text style={s.avatarTxt}>{firstName[0]}</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity style={s.search} onPress={() => navigation.navigate('Search')} activeOpacity={0.9}>
          <MaterialIcons name="search" size={22} color={Colors.textLight} />
          <Text style={s.searchPh}>Search rooms, labs, offices...</Text>
          <View style={s.searchIcon}>
            <MaterialIcons name="tune" size={18} color={Colors.primary} />
          </View>
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>

        {/* ════════════════════════════════════════════════════════════════
            ANNOUNCEMENTS SECTION
            Powered by onSnapshot — updates in real-time when admin
            publishes via AdminAnnouncements screen.
        ════════════════════════════════════════════════════════════════ */}
        {announcements.length > 0 && (
          <View style={s.section}>
            <View style={s.rowH}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={s.sectionTitle}>Announcements</Text>
                {/* Animated live dot */}
                <View style={s.liveChip}>
                  <Animated.View style={[s.liveDot, { opacity: pulseAnim }]} />
                  <Text style={s.liveTxt}>Live</Text>
                </View>
                {unreadCount > 0 && (
                  <View style={s.unreadBadge}>
                    <Text style={s.unreadBadgeTxt}>{unreadCount} new</Text>
                  </View>
                )}
              </View>
              <TouchableOpacity onPress={() => navigation.navigate('Notifications')}>
                <Text style={s.seeAll}>View All</Text>
              </TouchableOpacity>
            </View>

            {announcements.slice(0, 3).map(ann => {
              const cfg   = CAT_CFG[ann.category] || CAT_CFG.General;
              const isRead = readIds.has(ann.id);
              const isUrgent = ann.priority === 'urgent';
              const isHigh   = ann.priority === 'high';
              return (
                <TouchableOpacity
                  key={ann.id}
                  style={[
                    s.annCard,
                    { borderLeftColor: cfg.color },
                    isUrgent && s.annCardUrgent,
                    !isRead  && s.annCardUnread,
                  ]}
                  onPress={() => { markRead(ann.id); navigation.navigate('Notifications'); }}
                  activeOpacity={0.82}>

                  {!isRead && <View style={[s.unreadDot, { backgroundColor: cfg.color }]} />}

                  <View style={[s.annIcon, { backgroundColor: cfg.bg }]}>
                    <MaterialIcons name={cfg.icon} size={20} color={cfg.color} />
                  </View>

                  <View style={{ flex: 1 }}>
                    <View style={s.annMeta}>
                      <View style={[s.catPill, { backgroundColor: cfg.bg }]}>
                        <Text style={[s.catPillTxt, { color: cfg.color }]}>{ann.category}</Text>
                      </View>
                      {isUrgent && (
                        <View style={s.urgentPill}>
                          <Text style={s.urgentTxt}>⚠ URGENT</Text>
                        </View>
                      )}
                      {isHigh && !isUrgent && (
                        <View style={s.highPill}>
                          <Text style={s.highTxt}>HIGH</Text>
                        </View>
                      )}
                      <Text style={s.annAge}>{fmtAge(ann.createdAt)}</Text>
                    </View>
                    <Text style={[s.annTitle, !isRead && { fontWeight: '800' }]} numberOfLines={1}>
                      {ann.title}
                    </Text>
                    <Text style={s.annBody} numberOfLines={2}>{ann.body}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}

            {announcements.length > 3 && (
              <TouchableOpacity style={s.moreRow} onPress={() => navigation.navigate('Notifications')}>
                <MaterialIcons name="expand-more" size={16} color={Colors.primary} />
                <Text style={s.moreTxt}>
                  {announcements.length - 3} more announcement{announcements.length - 3 !== 1 ? 's' : ''} — tap to view
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Quick Actions */}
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

        {/* Recent Searches */}
        {recent.length > 0 && (
          <View style={s.section}>
            <View style={s.rowH}>
              <Text style={s.sectionTitle}>Recent Searches</Text>
              <TouchableOpacity onPress={() => navigation.navigate('NavHistory')}>
                <Text style={s.seeAll}>See All</Text>
              </TouchableOpacity>
            </View>
            <View style={s.recentList}>
              {recent.map((item, i) => {
                const color      = TYPE_COLORS[item.type] || Colors.primary;
                const floorColor = FLOOR_COLOR[item.floor] || Colors.primary;
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[s.recentRow, i < recent.length - 1 && s.recentBorder]}
                    onPress={() => navigation.navigate('Maps', { roomId: item.roomId })}
                    activeOpacity={0.75}>
                    <View style={[s.recentIcon, { backgroundColor: color + '18' }]}>
                      <MaterialIcons name={TYPE_ICONS[item.type] || 'place'} size={18} color={color} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={s.recentName} numberOfLines={1}>{item.roomName}</Text>
                      <View style={s.recentMeta}>
                        <View style={[s.miniFloor, { backgroundColor: floorColor }]}>
                          <Text style={s.miniFloorTxt}>
                            {item.floor === 'ground' ? 'G' : (item.floor || '').replace('floor_', '')}
                          </Text>
                        </View>
                        <Text style={s.recentSub}>{fmtAge(item.timestamp)}</Text>
                      </View>
                    </View>
                    <TouchableOpacity
                      style={s.navBtn}
                      onPress={() => navigation.navigate('Maps', { roomId: item.roomId, tab: 'route' })}>
                      <MaterialIcons name="alt-route" size={16} color={Colors.primary} />
                    </TouchableOpacity>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {/* Map Preview */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Campus Map</Text>
          <TouchableOpacity style={s.mapPreview} onPress={() => navigation.navigate('Maps')} activeOpacity={0.9}>
            <LinearGradient colors={['#003c8f', '#1565C0', '#29B6F6']} style={s.mapGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
              <View style={s.mapDeco}>
                {[...Array(12)].map((_, i) => <View key={i} style={s.mapBlock} />)}
              </View>
              <MaterialIcons name="place" size={36} color="#fff" style={{ position: 'absolute', left: '42%', top: 20 }} />
              <View>
                <Text style={s.mapTitle}>Interactive Floor Plans</Text>
                <Text style={s.mapSub}>6 Levels · Search · Route Navigation</Text>
                <View style={s.mapBtn}>
                  <Text style={s.mapBtnTxt}>Open Map</Text>
                  <MaterialIcons name="arrow-forward" size={14} color={Colors.primary} />
                </View>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Campus Stats */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Campus Overview</Text>
          <View style={s.statsRow}>
            {[{ l: 'Floors', v: '6', i: 'layers' }, { l: 'Labs', v: '25+', i: 'science' }, { l: 'Rooms', v: '100+', i: 'meeting-room' }].map((st, i) => (
              <View key={i} style={s.statCard}>
                <MaterialIcons name={st.i} size={22} color={Colors.primary} />
                <Text style={s.statVal}>{st.v}</Text>
                <Text style={s.statLbl}>{st.l}</Text>
              </View>
            ))}
          </View>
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
  headerTop:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.md },
  greeting:      { fontSize: 14, color: 'rgba(255,255,255,0.75)', fontWeight: '500' },
  name:          { fontSize: 26, fontWeight: '800', color: '#fff', marginTop: 2 },
  sub:           { fontSize: 12, color: 'rgba(255,255,255,0.6)', marginTop: 3 },
  bellBtn:       { width: 42, height: 42, borderRadius: 13, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center', position: 'relative' },
  bellBadge:     { position: 'absolute', top: 6, right: 6, backgroundColor: '#FF5252', borderRadius: 8, minWidth: 16, height: 16, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3, borderWidth: 1.5, borderColor: '#1565C0' },
  bellBadgeTxt:  { fontSize: 8, fontWeight: '900', color: '#fff' },
  avatar:        { width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.35)' },
  avatarTxt:     { fontSize: 22, fontWeight: '800', color: '#fff' },
  search:        { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: BorderRadius.lg, paddingHorizontal: Spacing.md, height: 50, gap: Spacing.sm, ...Shadow.small },
  searchPh:      { flex: 1, fontSize: 14, color: Colors.textLight },
  searchIcon:    { width: 34, height: 34, borderRadius: 10, backgroundColor: Colors.primaryUltraLight, alignItems: 'center', justifyContent: 'center' },
  content:       { paddingTop: Spacing.md },
  section:       { paddingHorizontal: Spacing.md, marginBottom: Spacing.lg },
  rowH:          { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  sectionTitle:  { fontSize: 17, fontWeight: '800', color: Colors.text },
  seeAll:        { fontSize: 13, fontWeight: '600', color: Colors.primary },
  // Live badge
  liveChip:      { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#E8F5E9', paddingHorizontal: 8, paddingVertical: 3, borderRadius: BorderRadius.full },
  liveDot:       { width: 6, height: 6, borderRadius: 3, backgroundColor: '#2E7D32' },
  liveTxt:       { fontSize: 10, fontWeight: '700', color: '#2E7D32' },
  unreadBadge:   { backgroundColor: '#FF5252', paddingHorizontal: 7, paddingVertical: 2, borderRadius: BorderRadius.full },
  unreadBadgeTxt:{ fontSize: 10, fontWeight: '800', color: '#fff' },
  // Announcement cards
  annCard:       { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: '#fff', borderRadius: BorderRadius.lg, padding: Spacing.md, borderLeftWidth: 4, marginBottom: Spacing.sm, ...Shadow.small, gap: Spacing.sm, position: 'relative' },
  annCardUnread: { backgroundColor: '#F8FAFF' },
  annCardUrgent: { borderWidth: 1.5, borderColor: '#C62828', borderLeftWidth: 5 },
  unreadDot:     { position: 'absolute', top: 10, right: 10, width: 8, height: 8, borderRadius: 4 },
  annIcon:       { width: 40, height: 40, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  annMeta:       { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 4, flexWrap: 'wrap' },
  catPill:       { paddingHorizontal: 7, paddingVertical: 2, borderRadius: BorderRadius.full },
  catPillTxt:    { fontSize: 9, fontWeight: '700' },
  urgentPill:    { paddingHorizontal: 6, paddingVertical: 2, borderRadius: BorderRadius.full, backgroundColor: '#FFEBEE' },
  urgentTxt:     { fontSize: 9, fontWeight: '800', color: '#C62828' },
  highPill:      { paddingHorizontal: 6, paddingVertical: 2, borderRadius: BorderRadius.full, backgroundColor: '#FFF3E0' },
  highTxt:       { fontSize: 9, fontWeight: '800', color: '#E65100' },
  annAge:        { fontSize: 10, color: Colors.textLight, marginLeft: 'auto' },
  annTitle:      { fontSize: 14, fontWeight: '700', color: Colors.text, marginBottom: 2 },
  annBody:       { fontSize: 12, color: Colors.textSecondary, lineHeight: 17 },
  moreRow:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 8 },
  moreTxt:       { fontSize: 13, color: Colors.primary, fontWeight: '600' },
  // Quick actions
  quickGrid:     { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  quickCard:     { width: '47.5%', backgroundColor: '#fff', borderRadius: BorderRadius.lg, padding: Spacing.md, ...Shadow.small },
  quickIcon:     { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.sm },
  quickLabel:    { fontSize: 13, fontWeight: '700', color: Colors.text },
  // Recent searches
  recentList:    { backgroundColor: '#fff', borderRadius: BorderRadius.lg, ...Shadow.small, overflow: 'hidden' },
  recentRow:     { flexDirection: 'row', alignItems: 'center', padding: Spacing.md, gap: Spacing.sm },
  recentBorder:  { borderBottomWidth: 1, borderBottomColor: Colors.border },
  recentIcon:    { width: 40, height: 40, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  recentName:    { fontSize: 14, fontWeight: '600', color: Colors.text },
  recentMeta:    { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 3 },
  miniFloor:     { width: 18, height: 18, borderRadius: 5, alignItems: 'center', justifyContent: 'center' },
  miniFloorTxt:  { fontSize: 9, fontWeight: '900', color: '#fff' },
  recentSub:     { fontSize: 11, color: Colors.textSecondary },
  navBtn:        { width: 36, height: 36, borderRadius: 10, backgroundColor: Colors.primaryUltraLight, alignItems: 'center', justifyContent: 'center' },
  // Map
  mapPreview:    { borderRadius: BorderRadius.xl, overflow: 'hidden', height: 155, ...Shadow.medium },
  mapGrad:       { flex: 1, padding: Spacing.lg, justifyContent: 'flex-end' },
  mapDeco:       { position: 'absolute', top: Spacing.md, right: Spacing.md, flexDirection: 'row', flexWrap: 'wrap', width: 100, gap: 4 },
  mapBlock:      { width: 20, height: 20, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.12)' },
  mapTitle:      { fontSize: 18, fontWeight: '800', color: '#fff' },
  mapSub:        { fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  mapBtn:        { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', alignSelf: 'flex-start', paddingHorizontal: Spacing.md, paddingVertical: 6, borderRadius: BorderRadius.full, marginTop: Spacing.sm, gap: 4 },
  mapBtnTxt:     { fontSize: 12, fontWeight: '700', color: Colors.primary },
  // Stats
  statsRow:      { flexDirection: 'row', gap: Spacing.sm },
  statCard:      { flex: 1, backgroundColor: '#fff', borderRadius: BorderRadius.lg, padding: Spacing.md, alignItems: 'center', gap: 5, ...Shadow.small },
  statVal:       { fontSize: 22, fontWeight: '800', color: Colors.text },
  statLbl:       { fontSize: 11, color: Colors.textSecondary, fontWeight: '500' },
});
