// src/screens/admin/AdminDashboard.js
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { useAuth } from '../../services/AuthContext';
import { getUsers, getAnnouncements, getSchedules } from '../../services/firestoreService';

export default function AdminDashboard({ navigation }) {
  const { user, logout } = useAuth();
  const [stats, setStats]   = useState({students:0,lecturers:0,announcements:0,schedules:0});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [users,anns,scheds] = await Promise.all([getUsers(),getAnnouncements(),getSchedules()]);
        const students = users.filter(u=>u.role==='student').length;
        const lecturers = users.filter(u=>u.role==='lecturer').length;
        setStats({students, lecturers, announcements:anns.length, schedules:scheds.length});
      } catch {}
      setLoading(false);
    };
    load();
  }, []);

  const MENU = [
    {label:'Manage Rooms',      icon:'meeting-room',    color:'#1565C0',bg:'#E3F2FD',screen:'AdminRooms'},
    {label:'Manage Users',      icon:'people',          color:'#2E7D32',bg:'#E8F5E9',screen:'AdminUsers'},
    {label:'Announcements',     icon:'campaign',        color:'#E65100',bg:'#FFF3E0',screen:'AdminAnnouncements'},
    {label:'Timetable',         icon:'event',           color:'#6A1B9A',bg:'#F3E5F5',screen:'AdminSchedules'},
    {label:'Seed Firestore',    icon:'cloud-upload',    color:'#0277BD',bg:'#E1F5FE',screen:'AdminSeed'},
  ];

  const STAT_CARDS = [
    {label:'Students',      value:stats.students,      icon:'school',    color:'#1565C0'},
    {label:'Lecturers',     value:stats.lecturers,     icon:'person',    color:'#2E7D32'},
    {label:'Announcements', value:stats.announcements, icon:'campaign',  color:'#E65100'},
    {label:'Schedules',     value:stats.schedules,     icon:'event',     color:'#6A1B9A'},
  ];

  return (
    <View style={s.container}>
      <StatusBar barStyle="light-content"/>
      <LinearGradient colors={['#4A148C','#6A1B9A','#7B1FA2']} style={s.header} start={{x:0,y:0}} end={{x:1,y:1}}>
        <View style={s.hc1}/><View style={s.hc2}/>
        <View style={s.headerRow}>
          <View>
            <Text style={s.adminLbl}>Admin Panel</Text>
            <Text style={s.adminName}>{user?.displayName||'Administrator'}</Text>
            <Text style={s.adminEmail}>{user?.email}</Text>
          </View>
          <TouchableOpacity style={s.avatarBtn} onPress={logout}>
            <View style={s.avatar}><Text style={s.avatarTxt}>A</Text></View>
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>
        {loading ? (
          <View style={s.loader}><ActivityIndicator color={Colors.primary}/><Text style={s.loaderTxt}>Loading stats...</Text></View>
        ) : (
          <View style={s.statsGrid}>
            {STAT_CARDS.map((st,i)=>(
              <View key={i} style={s.statCard}>
                <View style={[s.statIcon,{backgroundColor:st.color+'18'}]}><MaterialIcons name={st.icon} size={22} color={st.color}/></View>
                <Text style={s.statVal}>{st.value}</Text>
                <Text style={s.statLbl}>{st.label}</Text>
              </View>
            ))}
          </View>
        )}

        <Text style={s.sectionTitle}>Management</Text>
        <View style={s.menuGrid}>
          {MENU.map((item,i)=>(
            <TouchableOpacity key={i} style={s.menuCard} onPress={()=>navigation.navigate(item.screen)} activeOpacity={0.8}>
              <View style={[s.menuIcon,{backgroundColor:item.bg}]}><MaterialIcons name={item.icon} size={28} color={item.color}/></View>
              <Text style={s.menuLabel}>{item.label}</Text>
              <MaterialIcons name="chevron-right" size={18} color={Colors.textLight} style={{alignSelf:'flex-end'}}/>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={s.signOutBtn} onPress={logout}>
          <MaterialIcons name="logout" size={18} color={Colors.error}/>
          <Text style={s.signOutTxt}>Sign Out</Text>
        </TouchableOpacity>
        <View style={{height:30}}/>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  container:{ flex:1, backgroundColor:Colors.background },
  header:   { paddingTop:54, paddingBottom:Spacing.xl, paddingHorizontal:Spacing.md, overflow:'hidden' },
  hc1:{ position:'absolute', width:250, height:250, borderRadius:125, backgroundColor:'rgba(255,255,255,0.06)', top:-80, right:-60 },
  hc2:{ position:'absolute', width:160, height:160, borderRadius:80,  backgroundColor:'rgba(255,255,255,0.05)', bottom:-40, left:-30 },
  headerRow:{ flexDirection:'row', justifyContent:'space-between', alignItems:'flex-start' },
  adminLbl: { fontSize:11, color:'rgba(255,255,255,0.7)', fontWeight:'600', textTransform:'uppercase', letterSpacing:1 },
  adminName:{ fontSize:24, fontWeight:'800', color:'#fff', marginTop:4 },
  adminEmail:{ fontSize:12, color:'rgba(255,255,255,0.65)', marginTop:3 },
  avatarBtn:{ marginTop:4 },
  avatar:   { width:44, height:44, borderRadius:22, backgroundColor:'rgba(255,255,255,0.2)', alignItems:'center', justifyContent:'center', borderWidth:2, borderColor:'rgba(255,255,255,0.4)' },
  avatarTxt:{ fontSize:20, fontWeight:'800', color:'#fff' },
  content:  { padding:Spacing.md },
  loader:   { flexDirection:'row', alignItems:'center', justifyContent:'center', gap:10, padding:Spacing.lg },
  loaderTxt:{ fontSize:14, color:Colors.textSecondary },
  statsGrid:{ flexDirection:'row', flexWrap:'wrap', gap:Spacing.sm, marginBottom:Spacing.lg },
  statCard: { width:'47.5%', backgroundColor:'#fff', borderRadius:BorderRadius.lg, padding:Spacing.md, alignItems:'center', gap:6, ...Shadow.small },
  statIcon: { width:46, height:46, borderRadius:13, alignItems:'center', justifyContent:'center' },
  statVal:  { fontSize:26, fontWeight:'800', color:Colors.text },
  statLbl:  { fontSize:12, color:Colors.textSecondary },
  sectionTitle:{ fontSize:17, fontWeight:'800', color:Colors.text, marginBottom:Spacing.sm },
  menuGrid: { flexDirection:'row', flexWrap:'wrap', gap:Spacing.sm, marginBottom:Spacing.lg },
  menuCard: { width:'47.5%', backgroundColor:'#fff', borderRadius:BorderRadius.lg, padding:Spacing.md, ...Shadow.small },
  menuIcon: { width:52, height:52, borderRadius:14, alignItems:'center', justifyContent:'center', marginBottom:Spacing.sm },
  menuLabel:{ fontSize:13, fontWeight:'700', color:Colors.text, flex:1 },
  signOutBtn:{ flexDirection:'row', alignItems:'center', justifyContent:'center', backgroundColor:'#FFEBEE', borderRadius:BorderRadius.lg, padding:Spacing.md, gap:Spacing.sm, borderWidth:1, borderColor:'#FFCDD2' },
  signOutTxt:{ fontSize:14, fontWeight:'700', color:Colors.error },
});
