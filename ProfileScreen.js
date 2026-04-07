// src/screens/ProfileScreen.js
import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Shadow } from '../constants/theme';
import { useAuth } from '../services/AuthContext';
import { doLogout } from '../services/authService';

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: () => { doLogout(); logout(); } },
    ]);
  };

  const firstName = (user?.displayName || user?.name || 'Student').split(' ')[0];

  // Menu — Language removed, all Campus items navigate to real screens
  const MENU = [
    {
      section: 'Academic', items: [
        { icon: 'event', label: 'Timetable / Schedule', desc: 'View your full class schedule', color: '#1565C0', onPress: () => navigation.navigate('Schedule') },
        { icon: 'grade', label: 'Academic Results', desc: 'GPA: 3.45', color: '#2E7D32', onPress: () => {} },
      ],
    },
    {
      section: 'Campus', items: [
        { icon: 'alt-route', label: 'Navigation History', desc: 'Recent routes', color: '#E65100', onPress: () => navigation.navigate('NavHistory') },
        { icon: 'bookmark',  label: 'Saved Locations',   desc: 'Your favourite places', color: '#6A1B9A', onPress: () => navigation.navigate('SavedLocations') },
        { icon: 'map',       label: 'Floor Plans',        desc: 'All 6 levels — zoom & explore', color: '#0277BD', onPress: () => navigation.navigate('FloorPlans') },
      ],
    },
    {
      section: 'Settings', items: [
        { icon: 'notifications', label: 'Notifications', desc: 'Announcements & reminders', color: '#F57F17', onPress: () => navigation.navigate('Notifications') },
        { icon: 'security', label: 'Privacy & Security', desc: 'Password & permissions', color: '#C62828', onPress: () => {} },
        { icon: 'help',     label: 'Help & Support',     desc: 'FAQ, contact us', color: '#546E8A', onPress: () => {} },
      ],
    },
  ];

  return (
    <View style={s.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={['#003c8f', '#1565C0']} style={s.header}>
        <View style={s.profileRow}>
          <View style={s.avatar}><Text style={s.avatarTxt}>{firstName[0]}</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={s.name}>{user?.displayName || user?.name || 'Student'}</Text>
            <Text style={s.studentId}>{user?.studentId || '—'}</Text>
            <Text style={s.program}>{user?.program || 'Bachelor of Computer Science'}</Text>
          </View>
          {/* Notifications bell */}
          <TouchableOpacity style={s.bellBtn} onPress={() => navigation.navigate('Notifications')}>
            <MaterialIcons name="notifications" size={22} color="#fff" />
            <View style={s.bellDot} />
          </TouchableOpacity>
        </View>
        <View style={s.statsRow}>
          {[{ l: 'Year', v: user?.year || '2nd' }, { l: 'Semester', v: '4' }, { l: 'Credits', v: '78' }, { l: 'GPA', v: '3.45' }].map((st, i) => (
            <View key={i} style={s.statItem}>
              <Text style={s.statVal}>{st.v}</Text>
              <Text style={s.statLbl}>{st.l}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>
        {/* Digital ID Card */}
        <View style={s.idCard}>
          <LinearGradient colors={['#1565C0', '#003c8f']} style={s.idGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
            <View style={s.idHeader}>
              <MaterialIcons name="badge" size={16} color="rgba(255,255,255,0.8)" />
              <Text style={s.idHeaderTxt}>Digital Student ID</Text>
            </View>
            <View style={s.idBody}>
              <View style={s.idAvatar}><Text style={s.idAvatarTxt}>{firstName[0]}</Text></View>
              <View>
                <Text style={s.idName}>{user?.displayName || user?.name || 'Student'}</Text>
                <Text style={s.idNum}>{user?.studentId || '24CS0001'}</Text>
                <Text style={s.idEmail}>{user?.email || 'student@student.uptm.edu.my'}</Text>
              </View>
            </View>
            <View style={s.idFooter}>
              <Text style={s.idUni}>Universiti Poly-Tech Malaysia</Text>
              <View style={s.barcode}>
                {[...Array(22)].map((_, i) => <View key={i} style={[s.bar, { height: i % 3 === 0 ? 20 : 14 }]} />)}
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* Menu sections */}
        {MENU.map(section => (
          <View key={section.section} style={s.menuSection}>
            <Text style={s.menuSectionTitle}>{section.section}</Text>
            <View style={s.menuCard}>
              {section.items.map((item, i) => (
                <TouchableOpacity key={item.label}
                  style={[s.menuItem, i < section.items.length - 1 && s.menuItemBorder]}
                  onPress={item.onPress} activeOpacity={0.7}>
                  <View style={[s.menuIcon, { backgroundColor: item.color + '18' }]}>
                    <MaterialIcons name={item.icon} size={20} color={item.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.menuLabel}>{item.label}</Text>
                    <Text style={s.menuDesc}>{item.desc}</Text>
                  </View>
                  <MaterialIcons name="chevron-right" size={20} color={Colors.textLight} />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        <TouchableOpacity style={s.signOutBtn} onPress={handleLogout} activeOpacity={0.85}>
          <MaterialIcons name="logout" size={20} color={Colors.error} />
          <Text style={s.signOutTxt}>Sign Out</Text>
        </TouchableOpacity>
        <Text style={s.version}>UPTM Maps v4.0 · Made for UPTM Students</Text>
        <View style={{ height: Spacing.xl }} />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  container:   { flex: 1, backgroundColor: Colors.background },
  header:      { paddingTop: 54, paddingBottom: Spacing.lg, paddingHorizontal: Spacing.md },
  profileRow:  { flexDirection: 'row', gap: Spacing.md, alignItems: 'center', marginBottom: Spacing.md },
  avatar:      { width: 70, height: 70, borderRadius: 35, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', borderWidth: 2.5, borderColor: 'rgba(255,255,255,0.4)' },
  avatarTxt:   { fontSize: 30, fontWeight: '800', color: '#fff' },
  name:        { fontSize: 20, fontWeight: '800', color: '#fff' },
  studentId:   { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  program:     { fontSize: 12, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
  bellBtn:     { width: 42, height: 42, borderRadius: 13, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center', position: 'relative' },
  bellDot:     { position: 'absolute', top: 8, right: 8, width: 9, height: 9, borderRadius: 4.5, backgroundColor: '#FF5252', borderWidth: 1.5, borderColor: Colors.primary },
  statsRow:    { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: BorderRadius.lg, padding: Spacing.md },
  statItem:    { flex: 1, alignItems: 'center' },
  statVal:     { fontSize: 18, fontWeight: '800', color: '#fff' },
  statLbl:     { fontSize: 11, color: 'rgba(255,255,255,0.65)', marginTop: 2 },
  content:     { padding: Spacing.md },
  idCard:      { borderRadius: BorderRadius.xl, overflow: 'hidden', marginBottom: Spacing.lg, ...Shadow.medium },
  idGrad:      { padding: Spacing.md, gap: Spacing.sm },
  idHeader:    { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  idHeaderTxt: { fontSize: 12, color: 'rgba(255,255,255,0.8)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1 },
  idBody:      { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  idAvatar:    { width: 54, height: 54, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.3)' },
  idAvatarTxt: { fontSize: 24, fontWeight: '800', color: '#fff' },
  idName:      { fontSize: 17, fontWeight: '800', color: '#fff' },
  idNum:       { fontSize: 14, color: 'rgba(255,255,255,0.8)', fontWeight: '600', marginTop: 2 },
  idEmail:     { fontSize: 11, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
  idFooter:    { borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.15)', paddingTop: Spacing.sm, gap: 6 },
  idUni:       { fontSize: 11, color: 'rgba(255,255,255,0.7)', fontWeight: '600' },
  barcode:     { flexDirection: 'row', gap: 2, alignItems: 'flex-end' },
  bar:         { width: 2, backgroundColor: 'rgba(255,255,255,0.5)', borderRadius: 1 },
  menuSection: { marginBottom: Spacing.md },
  menuSectionTitle: { fontSize: 11, fontWeight: '700', color: Colors.textLight, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: Spacing.sm, paddingHorizontal: 4 },
  menuCard:    { backgroundColor: '#fff', borderRadius: BorderRadius.lg, overflow: 'hidden', ...Shadow.small },
  menuItem:    { flexDirection: 'row', alignItems: 'center', padding: Spacing.md, gap: Spacing.sm },
  menuItemBorder: { borderBottomWidth: 1, borderBottomColor: Colors.border },
  menuIcon:    { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  menuLabel:   { fontSize: 14, fontWeight: '700', color: Colors.text },
  menuDesc:    { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  signOutBtn:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFEBEE', borderRadius: BorderRadius.lg, padding: Spacing.md, gap: Spacing.sm, marginBottom: Spacing.md, borderWidth: 1, borderColor: '#FFCDD2' },
  signOutTxt:  { fontSize: 15, fontWeight: '700', color: Colors.error },
  version:     { textAlign: 'center', fontSize: 12, color: Colors.textLight, marginBottom: Spacing.md },
});
