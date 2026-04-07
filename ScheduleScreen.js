// src/screens/ScheduleScreen.js
// Fetches ONLY the timetable the admin assigned to this user (userTimetables/{uid}).
// No demo fallback — shows an empty state with a helpful message if nothing assigned.
import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  StatusBar, ActivityIndicator, Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Shadow } from '../constants/theme';
import { useAuth } from '../services/AuthContext';
import { subscribeUserTimetable } from '../services/firestoreService';

const DAYS     = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const DAY_FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

const TYPE_CFG = {
  Lecture:    { color: '#1565C0', bg: '#E3F2FD', icon: 'school' },
  Lab:        { color: '#283593', bg: '#E8EAF6', icon: 'science' },
  Tutorial:   { color: '#6A1B9A', bg: '#F3E5F5', icon: 'groups' },
  Assessment: { color: '#C62828', bg: '#FFEBEE', icon: 'assignment' },
};

const groupByDay = (classes = []) => {
  const g = {};
  DAY_FULL.forEach(d => {
    g[d] = (classes || []).filter(c => c.day === d).sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''));
  });
  return g;
};

export default function ScheduleScreen({ navigation }) {
  const { user } = useAuth();
  const todayIdx = Math.max(0, Math.min((new Date().getDay() - 1), 4));
  const [selDay,        setSelDay]        = useState(todayIdx);
  const [loading,       setLoading]       = useState(true);
  const [timetable,     setTimetable]     = useState({});
  const [schedulePhoto, setSchedulePhoto] = useState('');
  const [isAssigned,    setIsAssigned]    = useState(false);

  useEffect(() => {
    if (!user?.uid) { setLoading(false); return; }
    const unsub = subscribeUserTimetable(user.uid, (docData) => {
      if (docData && (docData.classes?.length > 0 || docData.schedulePhotoUrl)) {
        setTimetable(groupByDay(docData.classes || []));
        setSchedulePhoto(docData.schedulePhotoUrl || '');
        setIsAssigned(true);
      } else {
        setTimetable({});
        setSchedulePhoto('');
        setIsAssigned(false);
      }
      setLoading(false);
    });
    return unsub;
  }, [user?.uid]);

  const classes = timetable[DAY_FULL[selDay]] || [];
  const totalClasses = DAY_FULL.reduce((acc, d) => acc + (timetable[d]?.length || 0), 0);

  const isNow = (cls) => {
    const now = new Date();
    const [sh, sm] = (cls.startTime || '00:00').split(':').map(Number);
    const [eh, em] = (cls.endTime   || '00:00').split(':').map(Number);
    const cur = now.getHours() * 60 + now.getMinutes();
    return cur >= sh * 60 + sm && cur <= eh * 60 + em && selDay === todayIdx;
  };

  return (
    <View style={s.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={['#003c8f', '#1565C0']} style={s.header}>
        <Text style={s.headerTitle}>My Schedule</Text>
        <Text style={s.headerSub}>{user?.program || 'UPTM Student'} · {totalClasses} classes/week</Text>
        <View style={s.dayRow}>
          {DAYS.map((d, i) => (
            <TouchableOpacity key={d} style={[s.dayBtn, selDay === i && s.dayBtnActive]} onPress={() => setSelDay(i)}>
              <Text style={[s.dayTxt, selDay === i && s.dayTxtActive]}>{d}</Text>
              {i === todayIdx && <View style={[s.todayDot, selDay === i && { backgroundColor: '#fff' }]} />}
            </TouchableOpacity>
          ))}
        </View>
      </LinearGradient>

      {loading ? (
        <View style={s.loader}>
          <ActivityIndicator color={Colors.primary} size="large" />
          <Text style={s.loaderTxt}>Loading your schedule...</Text>
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>

          {/* Assignment status */}
          {isAssigned ? (
            <View style={s.assignedBanner}>
              <MaterialIcons name="verified" size={14} color="#2E7D32" />
              <Text style={s.assignedTxt}>Your timetable has been assigned by admin</Text>
            </View>
          ) : (
            <View style={s.pendingBanner}>
              <MaterialIcons name="schedule" size={14} color={Colors.primary} />
              <Text style={s.pendingTxt}>Your timetable has not been assigned yet. Please contact your admin.</Text>
            </View>
          )}

          <View style={s.dayHeader}>
            <Text style={s.dayHeaderTxt}>{selDay === todayIdx ? "Today's Classes" : `${DAY_FULL[selDay]} Classes`}</Text>
            <Text style={s.classCount}>{classes.length} class{classes.length !== 1 ? 'es' : ''}</Text>
          </View>

          {/* Class list */}
          {classes.length > 0 ? (
            <View style={s.classList}>
              {classes.map((cls, idx) => {
                const now = isNow(cls);
                const tc  = TYPE_CFG[cls.type] || TYPE_CFG.Lecture;
                return (
                  <View key={cls.id || idx} style={s.classRow}>
                    <View style={s.timeline}>
                      <View style={[s.dot, now && s.dotActive]} />
                      {idx < classes.length - 1 && <View style={s.line} />}
                    </View>
                    <TouchableOpacity style={[s.classCard, now && s.classCardNow]} activeOpacity={0.85}>
                      {now && (
                        <View style={s.nowBadge}><View style={s.nowDot} /><Text style={s.nowTxt}>NOW</Text></View>
                      )}
                      <View style={s.classTop}>
                        <View style={[s.typeBadge, { backgroundColor: tc.bg }]}>
                          <MaterialIcons name={tc.icon} size={12} color={tc.color} />
                          <Text style={[s.typeTxt, { color: tc.color }]}>{cls.type}</Text>
                        </View>
                        <Text style={s.classCode}>{cls.code}</Text>
                      </View>
                      <Text style={s.classSubject}>{cls.subject}</Text>
                      <View style={s.classMeta}>
                        {[
                          { icon: 'access-time',  txt: `${cls.startTime} – ${cls.endTime}` },
                          { icon: 'meeting-room', txt: cls.room },
                          { icon: 'person',       txt: cls.lecturer || '—' },
                        ].map((m, i) => (
                          <View key={i} style={s.metaRow}>
                            <MaterialIcons name={m.icon} size={12} color={Colors.textLight} />
                            <Text style={s.metaTxt}>{m.txt}</Text>
                          </View>
                        ))}
                      </View>
                      <TouchableOpacity
                        style={s.findRoomBtn}
                        onPress={() => navigation.navigate('Navigate', { destRoom: cls.room })}>
                        <MaterialIcons name="alt-route" size={13} color={Colors.primary} />
                        <Text style={s.findRoomTxt}>Find Room</Text>
                      </TouchableOpacity>
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>
          ) : (
            <View style={s.empty}>
              <MaterialIcons name="event-available" size={64} color={Colors.border} />
              <Text style={s.emptyTitle}>{isAssigned ? 'No Classes' : 'No Schedule Yet'}</Text>
              <Text style={s.emptySub}>{isAssigned ? 'Enjoy your free day!' : 'Your admin has not assigned any classes yet'}</Text>
            </View>
          )}

          {/* ── Schedule Photo ─────────────────────────────────────────────── */}
          {schedulePhoto ? (
            <View style={s.photoCard}>
              <View style={s.photoHeader}>
                <MaterialIcons name="image" size={18} color={Colors.primary} />
                <Text style={s.photoTitle}>Schedule Image</Text>
                <View style={s.photoAdminBadge}>
                  <MaterialIcons name="verified" size={11} color="#2E7D32" />
                  <Text style={s.photoAdminTxt}>From admin</Text>
                </View>
              </View>
              <Text style={s.photoSub}>Your official timetable image uploaded by admin</Text>
              <Image
                source={{ uri: schedulePhoto }}
                style={s.photoImg}
                resizeMode="contain"
                onError={() => {}}
              />
            </View>
          ) : null}

          {/* Week Overview */}
          {isAssigned && totalClasses > 0 && (
            <View style={s.weekCard}>
              <Text style={s.weekTitle}>Week Overview</Text>
              {DAYS.map((d, i) => {
                const cnt = (timetable[DAY_FULL[i]] || []).length;
                return (
                  <TouchableOpacity key={d} style={s.weekRow} onPress={() => setSelDay(i)}>
                    <Text style={[s.weekDay, i === todayIdx && { color: Colors.primary, fontWeight: '800' }]}>{d}</Text>
                    <View style={s.weekDots}>
                      {(timetable[DAY_FULL[i]] || []).map((c, j) => {
                        const tc = TYPE_CFG[c.type] || TYPE_CFG.Lecture;
                        return <View key={j} style={[s.weekDot, { backgroundColor: tc.color }]} />;
                      })}
                    </View>
                    <Text style={s.weekCnt}>{cnt} {cnt === 1 ? 'class' : 'classes'}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          <View style={{ height: Spacing.xl }} />
        </ScrollView>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  container:     { flex: 1, backgroundColor: Colors.background },
  header:        { paddingTop: 54, paddingBottom: Spacing.lg, paddingHorizontal: Spacing.md },
  headerTitle:   { fontSize: 26, fontWeight: '800', color: '#fff' },
  headerSub:     { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 3, marginBottom: Spacing.md },
  dayRow:        { flexDirection: 'row', gap: Spacing.xs },
  dayBtn:        { flex: 1, alignItems: 'center', paddingVertical: Spacing.sm, borderRadius: BorderRadius.md },
  dayBtnActive:  { backgroundColor: 'rgba(255,255,255,0.2)' },
  dayTxt:        { fontSize: 13, fontWeight: '600', color: 'rgba(255,255,255,0.7)' },
  dayTxtActive:  { color: '#fff', fontWeight: '800' },
  todayDot:      { width: 4, height: 4, borderRadius: 2, backgroundColor: Colors.accent, marginTop: 3 },
  loader:        { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  loaderTxt:     { fontSize: 14, color: Colors.textSecondary },
  content:       { padding: Spacing.md },
  assignedBanner:{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#E8F5E9', padding: 10, borderRadius: BorderRadius.md, marginBottom: Spacing.sm },
  assignedTxt:   { fontSize: 12, fontWeight: '600', color: '#2E7D32', flex: 1 },
  pendingBanner: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, backgroundColor: Colors.primaryUltraLight, padding: 10, borderRadius: BorderRadius.md, marginBottom: Spacing.sm },
  pendingTxt:    { fontSize: 12, color: Colors.primary, flex: 1, lineHeight: 17 },
  dayHeader:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  dayHeaderTxt:  { fontSize: 17, fontWeight: '800', color: Colors.text },
  classCount:    { fontSize: 13, color: Colors.textSecondary },
  classList:     { gap: 0 },
  classRow:      { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.sm },
  timeline:      { alignItems: 'center', paddingTop: Spacing.md, width: 20 },
  dot:           { width: 12, height: 12, borderRadius: 6, backgroundColor: Colors.border, borderWidth: 2, borderColor: '#fff' },
  dotActive:     { backgroundColor: Colors.primary, borderColor: Colors.primaryLight },
  line:          { width: 2, flex: 1, backgroundColor: Colors.border, marginTop: 4 },
  classCard:     { flex: 1, backgroundColor: '#fff', borderRadius: BorderRadius.lg, padding: Spacing.md, ...Shadow.small, position: 'relative', overflow: 'hidden' },
  classCardNow:  { borderWidth: 1.5, borderColor: Colors.primary },
  nowBadge:      { position: 'absolute', top: Spacing.sm, right: Spacing.sm, flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.primary, paddingHorizontal: 8, paddingVertical: 3, borderRadius: BorderRadius.full, gap: 4 },
  nowDot:        { width: 5, height: 5, borderRadius: 2.5, backgroundColor: Colors.accent },
  nowTxt:        { fontSize: 9, fontWeight: '800', color: '#fff', letterSpacing: 0.5 },
  classTop:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  typeBadge:     { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 3, borderRadius: BorderRadius.full, gap: 4 },
  typeTxt:       { fontSize: 10, fontWeight: '700' },
  classCode:     { fontSize: 11, fontWeight: '700', color: Colors.textLight },
  classSubject:  { fontSize: 15, fontWeight: '800', color: Colors.text, marginBottom: Spacing.sm },
  classMeta:     { gap: 4 },
  metaRow:       { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaTxt:       { fontSize: 12, color: Colors.textSecondary },
  findRoomBtn:   { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', backgroundColor: Colors.primaryUltraLight, paddingHorizontal: Spacing.sm, paddingVertical: 5, borderRadius: BorderRadius.full, gap: 4, marginTop: Spacing.sm },
  findRoomTxt:   { fontSize: 11, fontWeight: '700', color: Colors.primary },
  empty:         { alignItems: 'center', paddingVertical: 60, gap: Spacing.sm },
  emptyTitle:    { fontSize: 18, fontWeight: '700', color: Colors.textSecondary },
  emptySub:      { fontSize: 14, color: Colors.textLight, textAlign: 'center' },
  // Photo card
  photoCard:     { backgroundColor: '#fff', borderRadius: BorderRadius.lg, padding: Spacing.md, marginTop: Spacing.md, ...Shadow.small },
  photoHeader:   { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  photoTitle:    { fontSize: 15, fontWeight: '800', color: Colors.text, flex: 1 },
  photoAdminBadge:{ flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: '#E8F5E9', paddingHorizontal: 8, paddingVertical: 3, borderRadius: BorderRadius.full },
  photoAdminTxt: { fontSize: 10, fontWeight: '700', color: '#2E7D32' },
  photoSub:      { fontSize: 12, color: Colors.textSecondary, marginBottom: Spacing.sm },
  photoImg:      { width: '100%', height: 240, borderRadius: BorderRadius.md, backgroundColor: Colors.background },
  // Week
  weekCard:      { backgroundColor: '#fff', borderRadius: BorderRadius.lg, padding: Spacing.md, marginTop: Spacing.md, ...Shadow.small },
  weekTitle:     { fontSize: 14, fontWeight: '800', color: Colors.text, marginBottom: Spacing.md },
  weekRow:       { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.border },
  weekDay:       { width: 35, fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
  weekDots:      { flex: 1, flexDirection: 'row', gap: 4 },
  weekDot:       { width: 8, height: 8, borderRadius: 4 },
  weekCnt:       { fontSize: 11, color: Colors.textLight },
});
