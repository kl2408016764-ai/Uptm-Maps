// src/screens/NotificationsScreen.js
import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  StatusBar, RefreshControl, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Shadow } from '../constants/theme';
import {
  subscribeAnnouncements,
  subscribeUserNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from '../services/firestoreService';
import { useAuth } from '../services/AuthContext';

// ── Category config ───────────────────────────────────────────────────────────
const CAT = {
  General:   { color:'#1565C0', bg:'#E3F2FD', icon:'info' },
  Academic:  { color:'#2E7D32', bg:'#E8F5E9', icon:'school' },
  Exam:      { color:'#C62828', bg:'#FFEBEE', icon:'assignment' },
  Event:     { color:'#E65100', bg:'#FFF3E0', icon:'event' },
  Emergency: { color:'#B71C1C', bg:'#FFEBEE', icon:'warning' },
  Holiday:   { color:'#6A1B9A', bg:'#F3E5F5', icon:'celebration' },
  Personal:  { color:'#00695C', bg:'#E0F2F1', icon:'person' },
};
const catCfg = (cat) => CAT[cat] || CAT.General;

const fmtDate = (ts) => {
  if (!ts) return 'Recent';
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  const diff = Date.now() - d.getTime();
  const mins  = Math.floor(diff / 60000);
  if (mins < 1)   return 'Just now';
  if (mins < 60)  return `${mins}m ago`;
  const hrs  = Math.floor(mins / 60);
  if (hrs  < 24)  return `${hrs}h ago`;
  const days = Math.floor(hrs  / 24);
  if (days === 1) return 'Yesterday';
  if (days < 7)   return `${days} days ago`;
  return d.toLocaleDateString('en-MY', { day:'numeric', month:'short', year:'numeric' });
};

// ── Tabs config ───────────────────────────────────────────────────────────────
const TABS = [
  { key:'all',           label:'All' },
  { key:'announcements', label:'Announcements' },
  { key:'personal',      label:'Personal' },
];

export default function NotificationsScreen({ navigation }) {
  const { user } = useAuth();
  const uid = user?.uid;

  const [announcements, setAnnouncements] = useState([]);  // global
  const [personal,      setPersonal]      = useState([]);  // user-specific
  const [activeTab,     setActiveTab]     = useState('all');
  const [refreshing,    setRefreshing]    = useState(false);
  // Local read-state for announcements (persisted only in session)
  const [readAnnIds,    setReadAnnIds]    = useState(new Set());

  // ── Real-time global announcements ────────────────────────────────────────
  useEffect(() => {
    const unsub = subscribeAnnouncements(data => setAnnouncements(data));
    return unsub;
  }, []);

  // ── Real-time personal notifications ─────────────────────────────────────
  useEffect(() => {
    if (!uid) return;
    const unsub = subscribeUserNotifications(uid, data => setPersonal(data));
    return unsub;
  }, [uid]);

  // ── Mark personal notification read in Firestore ──────────────────────────
  const handleTapPersonal = async (item) => {
    if (!item.read) await markNotificationRead(uid, item.id);
  };

  const markAnnRead = (id) => setReadAnnIds(prev => new Set([...prev, id]));

  const handleMarkAllRead = async () => {
    // Announcements: local state
    setReadAnnIds(new Set(announcements.map(a => a.id)));
    // Personal: Firestore
    if (uid) await markAllNotificationsRead(uid);
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  }, []);

  // ── Build display lists ───────────────────────────────────────────────────
  const annList = announcements.map(a => ({
    id:       a.id,
    title:    a.title,
    body:     a.body || a.message || '',
    time:     fmtDate(a.createdAt),
    category: a.category || 'General',
    source:   'announcement',
    read:     readAnnIds.has(a.id),
    ...catCfg(a.category),
  }));

  const personalList = personal.map(p => ({
    id:       p.id,
    title:    p.title,
    body:     p.body || p.message || '',
    time:     fmtDate(p.createdAt),
    category: p.category || 'Personal',
    source:   'personal',
    read:     !!p.read,
    ...catCfg(p.category || 'Personal'),
  }));

  // Combined "All" list: personal first (more urgent), then announcements
  const allList = [
    ...personalList,
    ...annList,
  ].sort((a, b) => {
    // Unread bubbles to top, then by time (already sorted server-side)
    if (!a.read && b.read) return -1;
    if (a.read && !b.read) return 1;
    return 0;
  });

  const displayed =
    activeTab === 'all'           ? allList :
    activeTab === 'announcements' ? annList :
    personalList;

  const unreadCount = allList.filter(n => !n.read).length;

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <View style={s.container}>
      <StatusBar barStyle="light-content"/>
      <LinearGradient colors={['#003c8f','#1565C0']} style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
          <MaterialIcons name="arrow-back" size={22} color="#fff"/>
        </TouchableOpacity>
        <View style={{flex:1}}>
          <Text style={s.headerTitle}>Notifications</Text>
          {unreadCount > 0
            ? <Text style={s.headerSub}>{unreadCount} unread</Text>
            : <Text style={s.headerSub}>All caught up ✓</Text>}
        </View>
        {unreadCount > 0 && (
          <TouchableOpacity style={s.markAllBtn} onPress={handleMarkAllRead}>
            <Text style={s.markAllTxt}>Mark all read</Text>
          </TouchableOpacity>
        )}
      </LinearGradient>

      {/* ── Tabs ─────────────────────────────────────────────────────────── */}
      <View style={s.tabBar}>
        {TABS.map(t => {
          const count =
            t.key === 'all'           ? allList.length :
            t.key === 'announcements' ? annList.length :
            personalList.length;
          const unread =
            t.key === 'all'           ? unreadCount :
            t.key === 'announcements' ? annList.filter(n => !n.read).length :
            personalList.filter(n => !n.read).length;
          const active = activeTab === t.key;
          return (
            <TouchableOpacity
              key={t.key}
              style={[s.tab, active && s.tabActive]}
              onPress={() => setActiveTab(t.key)}>
              <Text style={[s.tabTxt, active && s.tabTxtActive]}>{t.label}</Text>
              {count > 0 && (
                <View style={[s.tabBadge, active && s.tabBadgeActive, unread > 0 && s.tabBadgeUnread]}>
                  <Text style={[s.tabBadgeTxt, active && { color:'#fff' }, unread > 0 && { color:'#fff' }]}>
                    {unread > 0 ? unread : count}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* ── List ─────────────────────────────────────────────────────────── */}
      <FlatList
        data={displayed}
        keyExtractor={item => `${item.source}-${item.id}`}
        contentContainerStyle={{ padding: Spacing.md, gap: Spacing.sm, paddingBottom: 50 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]}/>}
        ListEmptyComponent={
          <View style={s.empty}>
            <MaterialIcons name="notifications-none" size={64} color={Colors.border}/>
            <Text style={s.emptyTitle}>No Notifications</Text>
            <Text style={s.emptySub}>
              {activeTab === 'personal'
                ? 'No personal messages from admin yet.'
                : "You're all caught up!"}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <NotifCard
            item={item}
            onPress={() => {
              if (item.source === 'personal') handleTapPersonal(item);
              else markAnnRead(item.id);
            }}
          />
        )}
      />
    </View>
  );
}

// ── Card component ────────────────────────────────────────────────────────────
function NotifCard({ item, onPress }) {
  return (
    <TouchableOpacity
      style={[s.card, !item.read && s.cardUnread, !item.read && { borderLeftColor: item.color }]}
      onPress={onPress}
      activeOpacity={0.82}>

      {/* Unread dot */}
      {!item.read && <View style={[s.unreadDot, { backgroundColor: item.color }]}/>}

      {/* Icon */}
      <View style={[s.iconWrap, { backgroundColor: item.bg }]}>
        <MaterialIcons name={item.icon} size={22} color={item.color}/>
      </View>

      <View style={{flex:1}}>
        {/* Title row */}
        <View style={s.cardTop}>
          <Text style={[s.cardTitle, !item.read && s.cardTitleBold]} numberOfLines={2}>
            {item.title}
          </Text>
          <View style={[s.catPill, { backgroundColor: item.bg }]}>
            <Text style={[s.catPillTxt, { color: item.color }]}>{item.category}</Text>
          </View>
        </View>

        {/* Source badge */}
        {item.source === 'personal' && (
          <View style={s.personalBadge}>
            <MaterialIcons name="person" size={10} color="#00695C"/>
            <Text style={s.personalBadgeTxt}>Personal message</Text>
          </View>
        )}

        {/* Body */}
        <Text style={s.cardBody} numberOfLines={3}>{item.body}</Text>
        <Text style={s.cardTime}>{item.time}</Text>
      </View>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  container:       { flex:1, backgroundColor:Colors.background },
  header:          { flexDirection:'row', alignItems:'center', paddingTop:54, paddingBottom:Spacing.md, paddingHorizontal:Spacing.md, gap:Spacing.sm },
  backBtn:         { width:38, height:38, borderRadius:11, backgroundColor:'rgba(255,255,255,0.18)', alignItems:'center', justifyContent:'center' },
  headerTitle:     { fontSize:20, fontWeight:'800', color:'#fff' },
  headerSub:       { fontSize:12, color:'rgba(255,255,255,0.75)', marginTop:2 },
  markAllBtn:      { paddingHorizontal:Spacing.sm, paddingVertical:7, borderRadius:BorderRadius.full, backgroundColor:'rgba(255,255,255,0.18)' },
  markAllTxt:      { fontSize:12, color:'#fff', fontWeight:'700' },
  tabBar:          { flexDirection:'row', backgroundColor:'#fff', paddingHorizontal:Spacing.md, paddingVertical:Spacing.sm, gap:Spacing.sm, borderBottomWidth:1, borderBottomColor:Colors.border },
  tab:             { flexDirection:'row', alignItems:'center', paddingHorizontal:Spacing.sm, paddingVertical:7, borderRadius:BorderRadius.full, gap:5 },
  tabActive:       { backgroundColor:Colors.primaryUltraLight },
  tabTxt:          { fontSize:13, fontWeight:'600', color:Colors.textSecondary },
  tabTxtActive:    { color:Colors.primary, fontWeight:'800' },
  tabBadge:        { backgroundColor:Colors.background, borderRadius:BorderRadius.full, paddingHorizontal:7, paddingVertical:2, minWidth:20, alignItems:'center' },
  tabBadgeActive:  { backgroundColor:Colors.primary },
  tabBadgeUnread:  { backgroundColor:'#E53935' },
  tabBadgeTxt:     { fontSize:10, fontWeight:'800', color:Colors.textSecondary },
  // Card
  card:            { flexDirection:'row', backgroundColor:'#fff', borderRadius:BorderRadius.lg, padding:Spacing.md, gap:Spacing.md, alignItems:'flex-start', ...Shadow.small, position:'relative', borderLeftWidth:3, borderLeftColor:'transparent' },
  cardUnread:      { backgroundColor:'#F8FAFF' },
  unreadDot:       { position:'absolute', top:12, right:12, width:9, height:9, borderRadius:4.5 },
  iconWrap:        { width:46, height:46, borderRadius:13, alignItems:'center', justifyContent:'center' },
  cardTop:         { flexDirection:'row', alignItems:'flex-start', gap:Spacing.sm, marginBottom:4, flexWrap:'wrap' },
  cardTitle:       { fontSize:14, fontWeight:'600', color:Colors.text, flex:1, lineHeight:20 },
  cardTitleBold:   { fontWeight:'800' },
  catPill:         { paddingHorizontal:8, paddingVertical:2, borderRadius:BorderRadius.full, alignSelf:'flex-start' },
  catPillTxt:      { fontSize:9, fontWeight:'800' },
  personalBadge:   { flexDirection:'row', alignItems:'center', gap:4, marginBottom:4 },
  personalBadgeTxt:{ fontSize:10, fontWeight:'700', color:'#00695C' },
  cardBody:        { fontSize:13, color:Colors.textSecondary, lineHeight:19, marginBottom:6 },
  cardTime:        { fontSize:11, color:Colors.textLight },
  // Empty
  empty:           { alignItems:'center', paddingTop:80, gap:Spacing.md },
  emptyTitle:      { fontSize:18, fontWeight:'700', color:Colors.textSecondary },
  emptySub:        { fontSize:14, color:Colors.textLight, textAlign:'center' },
});
