// src/screens/admin/AdminSeed.js
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, StatusBar } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { LOCAL_ROOMS, FLOOR_ORDER, FLOOR_LABELS, FLOOR_COLOR } from '../../services/roomsData';
import { seedRooms } from '../../services/firestoreService';

export default function AdminSeed({ navigation }) {
  const [seeding, setSeeding] = useState(false);
  const [done, setDone]       = useState(false);
  const [log, setLog]         = useState([]);

  const addLog = (msg) => setLog(p=>[{id:Date.now()+Math.random(),msg},...p]);

  const handleSeed = async () => {
    setSeeding(true); setDone(false); setLog([]);
    addLog('Starting seed...');
    addLog(`Preparing ${LOCAL_ROOMS.length} rooms with x/y coordinates...`);
    const res = await seedRooms();
    if (res.success){
      addLog('✅ Rooms written to Firestore!');
      addLog('🎉 Seed complete! All rooms now in database.');
      setDone(true);
    } else {
      addLog(`❌ Error: ${res.error}`);
      addLog('ℹ️ Configure src/services/firebase.js first.');
    }
    setSeeding(false);
  };

  const byFloor = FLOOR_ORDER.map(f => ({ floorId:f, rooms:LOCAL_ROOMS.filter(r=>r.floor===f) }));

  return (
    <View style={s.container}>
      <StatusBar barStyle="light-content"/>
      <LinearGradient colors={['#01579B','#0277BD']} style={s.header}>
        <TouchableOpacity onPress={()=>navigation.goBack()} style={s.backBtn}><MaterialIcons name="arrow-back" size={22} color="#fff"/></TouchableOpacity>
        <View style={{flex:1}}><Text style={s.title}>Seed Firestore</Text><Text style={s.sub}>Upload room coordinates to database</Text></View>
      </LinearGradient>
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <View style={s.infoCard}>
          <MaterialIcons name="cloud-upload" size={42} color="#0277BD"/>
          <Text style={s.infoTitle}>Firestore Room Seeder</Text>
          <Text style={s.infoTxt}>Uploads all {LOCAL_ROOMS.length} UPTM rooms with their x/y map coordinates to Firestore. Run this once after configuring Firebase.</Text>
        </View>
        <Text style={s.sectionTitle}>What will be seeded</Text>
        <View style={s.dataList}>
          {byFloor.map(({floorId,rooms})=>(
            <View key={floorId} style={s.dataRow}>
              <View style={[s.floorBadge,{backgroundColor:FLOOR_COLOR[floorId]}]}><Text style={s.floorBadgeTxt}>{floorId==='ground'?'G':floorId.replace('floor_','')}</Text></View>
              <Text style={s.dataFloor}>{FLOOR_LABELS[floorId]}</Text>
              <Text style={s.dataCnt}>{rooms.length} rooms</Text>
            </View>
          ))}
          <View style={[s.dataRow,{backgroundColor:Colors.primaryUltraLight}]}>
            <MaterialIcons name="gps-fixed" size={20} color={Colors.primary}/>
            <Text style={[s.dataFloor,{color:Colors.primary,fontWeight:'700'}]}>Total with x/y coordinates</Text>
            <Text style={[s.dataCnt,{color:Colors.primary}]}>{LOCAL_ROOMS.length}</Text>
          </View>
        </View>
        <View style={s.warningCard}>
          <MaterialIcons name="warning" size={18} color="#E65100"/>
          <Text style={s.warningTxt}>This overwrites existing room documents. Run only once.</Text>
        </View>
        <TouchableOpacity style={[s.seedBtn,(seeding||done)&&{opacity:0.7}]} onPress={handleSeed} disabled={seeding||done} activeOpacity={0.85}>
          <LinearGradient colors={done?['#2E7D32','#388E3C']:['#0277BD','#01579B']} style={s.seedBtnGrad} start={{x:0,y:0}} end={{x:1,y:0}}>
            {seeding?<><ActivityIndicator color="#fff" size="small"/><Text style={s.seedBtnTxt}>Seeding...</Text></>
              :done?<><MaterialIcons name="check-circle" size={20} color="#fff"/><Text style={s.seedBtnTxt}>Done!</Text></>
              :<><MaterialIcons name="cloud-upload" size={20} color="#fff"/><Text style={s.seedBtnTxt}>Seed Firestore Now</Text></>}
          </LinearGradient>
        </TouchableOpacity>
        {log.length>0 && (
          <View style={s.logBox}>
            <Text style={s.logTitle}>Output</Text>
            {log.map(l=><Text key={l.id} style={s.logLine}>{l.msg}</Text>)}
          </View>
        )}
        <View style={{height:40}}/>
      </ScrollView>
    </View>
  );
}
const s = StyleSheet.create({
  container:{ flex:1, backgroundColor:Colors.background },
  header:   { flexDirection:'row', alignItems:'center', paddingTop:54, paddingBottom:Spacing.md, paddingHorizontal:Spacing.md, gap:Spacing.sm },
  backBtn:  { width:38, height:38, borderRadius:11, backgroundColor:'rgba(255,255,255,0.18)', alignItems:'center', justifyContent:'center' },
  title:    { fontSize:18, fontWeight:'800', color:'#fff' },
  sub:      { fontSize:12, color:'rgba(255,255,255,0.7)' },
  content:  { padding:Spacing.md },
  infoCard: { backgroundColor:'#fff', borderRadius:BorderRadius.xl, padding:Spacing.xl, alignItems:'center', gap:10, marginBottom:Spacing.lg, ...Shadow.medium },
  infoTitle:{ fontSize:20, fontWeight:'800', color:Colors.text, textAlign:'center' },
  infoTxt:  { fontSize:14, color:Colors.textSecondary, textAlign:'center', lineHeight:22 },
  sectionTitle:{ fontSize:15, fontWeight:'800', color:Colors.text, marginBottom:Spacing.sm },
  dataList: { backgroundColor:'#fff', borderRadius:BorderRadius.lg, overflow:'hidden', marginBottom:Spacing.md, ...Shadow.small },
  dataRow:  { flexDirection:'row', alignItems:'center', padding:Spacing.md, gap:Spacing.sm, borderBottomWidth:1, borderBottomColor:Colors.border },
  floorBadge:{ width:30, height:30, borderRadius:8, alignItems:'center', justifyContent:'center' },
  floorBadgeTxt:{ fontSize:12, fontWeight:'800', color:'#fff' },
  dataFloor:{ flex:1, fontSize:13, fontWeight:'600', color:Colors.text },
  dataCnt:  { fontSize:12, color:Colors.textSecondary },
  warningCard:{ flexDirection:'row', alignItems:'flex-start', gap:8, backgroundColor:'#FFF3E0', borderRadius:BorderRadius.md, padding:Spacing.md, marginBottom:Spacing.lg, borderWidth:1, borderColor:'#FFE0B2' },
  warningTxt:{ flex:1, fontSize:13, color:'#E65100', lineHeight:20 },
  seedBtn:  { borderRadius:BorderRadius.lg, overflow:'hidden', marginBottom:Spacing.lg, ...Shadow.medium },
  seedBtnGrad:{ flexDirection:'row', alignItems:'center', justifyContent:'center', height:56, gap:10 },
  seedBtnTxt:{ fontSize:16, fontWeight:'800', color:'#fff' },
  logBox:   { backgroundColor:'#1A2340', borderRadius:BorderRadius.lg, padding:Spacing.md, gap:4 },
  logTitle: { fontSize:11, fontWeight:'700', color:'rgba(255,255,255,0.5)', marginBottom:6, textTransform:'uppercase', letterSpacing:1 },
  logLine:  { fontSize:12, color:'#A8D8A8', lineHeight:18 },
});
