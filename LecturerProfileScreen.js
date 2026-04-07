// src/screens/lecturer/LecturerProfileScreen.js
import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { useAuth } from '../../services/AuthContext';
import { doLogout } from '../../services/authService';

export default function LecturerProfileScreen({ navigation }) {
  const { user, logout } = useAuth();
  const firstName = (user?.displayName || user?.name || 'Lecturer').split(' ').slice(-1)[0];

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: () => { doLogout(); logout(); } },
    ]);
  };

  const MENU = [
    {
      section: 'Teaching', items: [
        { icon: 'event',    label: 'My Schedule',         desc: 'View teaching timetable', color: '#2E7D32', onPress: () => navigation.navigate('LecturerSchedule') },
        { icon: 'people',   label: 'My Classes',          desc: 'All assigned groups',     color: '#1565C0', onPress: () => {} },
      ],
    },
    {
      section: 'Campus', items: [
        { icon: 'map',         label: 'Floor Plans',     desc: 'All 6 levels',                    color: '#0277BD', onPress: () => navigation.navigate('FloorPlans') },
        { icon: 'alt-route',   label: 'Navigation',      desc: 'Find rooms on campus',            color: '#E65100', onPress: () => navigation.navigate('Maps') },
        { icon: 'bookmark',    label: 'Saved Locations', desc: 'Your favourite rooms',            color: '#6A1B9A', onPress: () => navigation.navigate('SavedLocations') },
      ],
    },
    {
      section: 'Settings', items: [
        { icon: 'notifications', label: 'Notifications', desc: 'Announcements & alerts', color: '#F57F17', onPress: () => navigation.navigate('Notifications') },
        { icon: 'security',      label: 'Privacy',        desc: 'Password & permissions', color: '#C62828', onPress: () => {} },
        { icon: 'help',          label: 'Help & Support', desc: 'FAQ, contact us',        color: '#546E8A', onPress: () => {} },
      ],
    },
  ];

  return (
    <View style={s.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={['#1B5E20', '#2E7D32']} style={s.header}>
        <View style={s.profileRow}>
          <View style={s.avatar}><Text style={s.avatarTxt}>{firstName[0]}</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={s.name}>{user?.displayName || user?.name || 'Lecturer'}</Text>
            <Text style={s.lecturerId}>{user?.lecturerId || user?.email || '—'}</Text>
            <Text style={s.dept}>{user?.department || 'Faculty Member'}</Text>
          </View>
          <View style={s.rolePill}>
            <MaterialIcons name="person" size={12} color="#fff" />
            <Text style={s.rolePillTxt}>Lecturer</Text>
          </View>
        </View>
        <View style={s.statsRow}>
          {[{ l: 'Classes/Week', v: '5' }, { l: 'Students', v: '120+' }, { l: 'Dept', v: 'CS' }].map((st, i) => (
            <View key={i} style={s.statItem}>
              <Text style={s.statVal}>{st.v}</Text>
              <Text style={s.statLbl}>{st.l}</Text>
            </View>
          ))}
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>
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
        <Text style={s.version}>UPTM Maps v5.0 · Lecturer Portal</Text>
        <View style={{ height: Spacing.xl }} />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  container:      { flex: 1, backgroundColor: Colors.background },
  header:         { paddingTop: 54, paddingBottom: Spacing.lg, paddingHorizontal: Spacing.md },
  profileRow:     { flexDirection: 'row', gap: Spacing.md, alignItems: 'center', marginBottom: Spacing.md },
  avatar:         { width: 70, height: 70, borderRadius: 35, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', borderWidth: 2.5, borderColor: 'rgba(255,255,255,0.4)' },
  avatarTxt:      { fontSize: 30, fontWeight: '800', color: '#fff' },
  name:           { fontSize: 18, fontWeight: '800', color: '#fff' },
  lecturerId:     { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  dept:           { fontSize: 12, color: 'rgba(255,255,255,0.55)', marginTop: 2 },
  rolePill:       { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: BorderRadius.full },
  rolePillTxt:    { fontSize: 11, fontWeight: '700', color: '#fff' },
  statsRow:       { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: BorderRadius.lg, padding: Spacing.md },
  statItem:       { flex: 1, alignItems: 'center' },
  statVal:        { fontSize: 18, fontWeight: '800', color: '#fff' },
  statLbl:        { fontSize: 11, color: 'rgba(255,255,255,0.65)', marginTop: 2 },
  content:        { padding: Spacing.md },
  menuSection:    { marginBottom: Spacing.md },
  menuSectionTitle:{ fontSize: 11, fontWeight: '700', color: Colors.textLight, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: Spacing.sm, paddingHorizontal: 4 },
  menuCard:       { backgroundColor: '#fff', borderRadius: BorderRadius.lg, overflow: 'hidden', ...Shadow.small },
  menuItem:       { flexDirection: 'row', alignItems: 'center', padding: Spacing.md, gap: Spacing.sm },
  menuItemBorder: { borderBottomWidth: 1, borderBottomColor: Colors.border },
  menuIcon:       { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  menuLabel:      { fontSize: 14, fontWeight: '700', color: Colors.text },
  menuDesc:       { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  signOutBtn:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFEBEE', borderRadius: BorderRadius.lg, padding: Spacing.md, gap: Spacing.sm, marginBottom: Spacing.md, borderWidth: 1, borderColor: '#FFCDD2' },
  signOutTxt:     { fontSize: 15, fontWeight: '700', color: Colors.error },
  version:        { textAlign: 'center', fontSize: 12, color: Colors.textLight, marginBottom: Spacing.md },
});
