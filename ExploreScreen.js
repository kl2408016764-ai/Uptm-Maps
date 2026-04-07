// src/screens/ExploreScreen.js
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Shadow } from '../constants/theme';
import { LOCAL_ROOMS, FLOOR_ORDER, FLOOR_LABELS, FLOOR_COLOR, TYPE_COLORS } from '../services/roomsData';

const TYPE_ICONS = { classroom:'class',lecture:'school',lab:'science',library:'local-library',faculty:'groups',office:'business',medical:'local-hospital',hall:'celebration',lounge:'weekend',meeting:'meeting-room',facility:'wc',lift:'elevator',store:'inventory' };

const STATS = [
  {icon:'layers',    label:'Floors',     value:'6',    color:'#1565C0'},
  {icon:'class',     label:'Classrooms', value:'60+',  color:'#2E7D32'},
  {icon:'science',   label:'Labs',       value:'25+',  color:'#0277BD'},
  {icon:'elevator',  label:'Lifts',      value:'4',    color:'#6A1B9A'},
];

const KEY_LOCATIONS = [
  {icon:'local-library', name:'Library',          floor:'Tingkat 1', color:'#2E7D32', floorId:'floor_1', roomId:'f1_3'},
  {icon:'celebration',   name:'Dewan Nilam',       floor:'Tingkat 2', color:'#E65100', floorId:'floor_2', roomId:'f2_15'},
  {icon:'local-hospital',name:'Bilik Sakit',       floor:'Tingkat 2', color:'#C62828', floorId:'floor_2', roomId:'f2_6'},
  {icon:'wc',            name:'Prayer Rooms',      floor:'Tingkat 1', color:'#6A1B9A', floorId:'floor_1', roomId:'f1_1'},
  {icon:'science',       name:'Lab CISCO',         floor:'Tingkat 5', color:'#0277BD', floorId:'floor_5', roomId:'f5_8'},
  {icon:'school',        name:'LT5.1 Lecture Hall',floor:'Tingkat 5', color:'#283593', floorId:'floor_5', roomId:'f5_7'},
  {icon:'groups',        name:'FCOM Faculty',      floor:'Tingkat 3', color:'#6A1B9A', floorId:'floor_3', roomId:'f3_1'},
  {icon:'business',      name:'FBASS Faculty',     floor:'Tingkat 5', color:'#C62828', floorId:'floor_5', roomId:'f5_1'},
];

export default function ExploreScreen({ navigation }) {
  const [expandedFloor, setExpandedFloor] = useState(null);

  const TYPE_COUNTS = LOCAL_ROOMS.reduce((acc,r)=>{ acc[r.type]=(acc[r.type]||0)+1; return acc; },{});
  const topTypes = Object.entries(TYPE_COUNTS).sort((a,b)=>b[1]-a[1]).slice(0,8);

  return (
    <View style={s.container}>
      <StatusBar barStyle="light-content"/>
      <LinearGradient colors={['#003c8f','#1565C0']} style={s.header}>
        <Text style={s.headerTitle}>Explore Campus</Text>
        <Text style={s.headerSub}>UPTM Main Building · 6 Levels</Text>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.content}>
        {/* Stats */}
        <View style={s.statsGrid}>
          {STATS.map((st,i)=>(
            <View key={i} style={s.statCard}>
              <View style={[s.statIcon,{backgroundColor:st.color+'18'}]}><MaterialIcons name={st.icon} size={22} color={st.color}/></View>
              <Text style={s.statVal}>{st.value}</Text>
              <Text style={s.statLbl}>{st.label}</Text>
            </View>
          ))}
        </View>

        {/* Address card */}
        <TouchableOpacity style={s.addressCard} onPress={() => navigation.navigate('Maps')} activeOpacity={0.9}>
          <LinearGradient colors={['#003c8f','#1565C0']} style={s.addressGrad} start={{x:0,y:0}} end={{x:1,y:1}}>
            <MaterialIcons name="location-on" size={32} color="rgba(255,255,255,0.85)"/>
            <View style={{flex:1}}>
              <Text style={s.addressTitle}>UPTM Main Building</Text>
              <Text style={s.addressTxt}>Jalan 6/91, Taman Shamelin Perkasa{'\n'}Cheras, 56100 Kuala Lumpur</Text>
            </View>
            <View style={s.openMapBtn}><Text style={s.openMapTxt}>Map</Text><MaterialIcons name="arrow-forward" size={13} color={Colors.primary}/></View>
          </LinearGradient>
        </TouchableOpacity>

        {/* Key Locations */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Key Locations</Text>
          {KEY_LOCATIONS.map((loc,i)=>(
            <TouchableOpacity key={i} style={[s.keyRow, i<KEY_LOCATIONS.length-1 && s.keyRowBorder]}
              onPress={() => navigation.navigate('Navigate',{destId:loc.roomId})} activeOpacity={0.75}>
              <View style={[s.keyIcon,{backgroundColor:loc.color+'18'}]}><MaterialIcons name={loc.icon} size={22} color={loc.color}/></View>
              <View style={{flex:1}}>
                <Text style={s.keyName}>{loc.name}</Text>
                <Text style={s.keyFloor}>{loc.floor}</Text>
              </View>
              <TouchableOpacity style={s.keyRoute} onPress={() => navigation.navigate('Navigate',{destId:loc.roomId})}>
                <MaterialIcons name="alt-route" size={16} color={Colors.primary}/>
              </TouchableOpacity>
              <MaterialIcons name="chevron-right" size={20} color={Colors.textLight}/>
            </TouchableOpacity>
          ))}
        </View>

        {/* Floors accordion */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Floors</Text>
          {FLOOR_ORDER.map(floorId => {
            const floorRooms = LOCAL_ROOMS.filter(r => r.floor===floorId);
            const classrooms = floorRooms.filter(r=>r.type==='classroom'||r.type==='lecture').length;
            const labs = floorRooms.filter(r=>r.type==='lab').length;
            const isOpen = expandedFloor === floorId;
            return (
              <View key={floorId} style={s.floorCard}>
                <TouchableOpacity style={s.floorCardHeader} onPress={()=>setExpandedFloor(isOpen?null:floorId)} activeOpacity={0.8}>
                  <View style={[s.floorBadge,{backgroundColor:FLOOR_COLOR[floorId]}]}>
                    <Text style={s.floorBadgeTxt}>{floorId==='ground'?'G':floorId.replace('floor_','')}</Text>
                  </View>
                  <View style={{flex:1}}>
                    <Text style={s.floorTitle}>{FLOOR_LABELS[floorId]}</Text>
                    <Text style={s.floorSub}>{floorRooms.length} spaces{classrooms>0?` · ${classrooms} classrooms`:''}{labs>0?` · ${labs} labs`:''}</Text>
                  </View>
                  <MaterialIcons name={isOpen?'expand-less':'expand-more'} size={24} color={Colors.textLight}/>
                </TouchableOpacity>
                {isOpen && (
                  <View style={s.floorRooms}>
                    {floorRooms.map(room=>{
                      const color=TYPE_COLORS[room.type]||Colors.primary;
                      return (
                        <TouchableOpacity key={room.id} style={s.roomRow}
                          onPress={()=>navigation.navigate('Navigate',{destId:room.id})} activeOpacity={0.75}>
                          <View style={[s.roomRowIcon,{backgroundColor:color+'18'}]}><MaterialIcons name={TYPE_ICONS[room.type]||'place'} size={16} color={color}/></View>
                          <Text style={s.roomRowName}>{room.room_name}</Text>
                          {room.capacity && <Text style={s.roomRowCap}>{room.capacity}</Text>}
                        </TouchableOpacity>
                      );
                    })}
                    <TouchableOpacity style={[s.viewFloorBtn,{borderColor:FLOOR_COLOR[floorId]}]}
                      onPress={()=>navigation.navigate('Maps',{floorId})}>
                      <MaterialIcons name="map" size={14} color={FLOOR_COLOR[floorId]}/>
                      <Text style={[s.viewFloorTxt,{color:FLOOR_COLOR[floorId]}]}>View Floor Plan</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          })}
        </View>

        {/* Room type summary */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Room Types</Text>
          <View style={s.typeGrid}>
            {topTypes.map(([type,count])=>{
              const color=TYPE_COLORS[type]||Colors.primary;
              return (
                <TouchableOpacity key={type} style={s.typeCard} onPress={()=>navigation.navigate('Search',{query:type})} activeOpacity={0.8}>
                  <View style={[s.typeIcon,{backgroundColor:color+'18'}]}><MaterialIcons name={TYPE_ICONS[type]||'place'} size={20} color={color}/></View>
                  <Text style={s.typeCount}>{count}</Text>
                  <Text style={s.typeLbl}>{type}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={{height:Spacing.xl}}/>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  container:{ flex:1, backgroundColor:Colors.background },
  header:   { paddingTop:54, paddingBottom:Spacing.lg, paddingHorizontal:Spacing.md },
  headerTitle:{ fontSize:26, fontWeight:'800', color:'#fff' },
  headerSub:  { fontSize:13, color:'rgba(255,255,255,0.7)', marginTop:3 },
  content:    { paddingTop:Spacing.md },
  statsGrid:  { flexDirection:'row', flexWrap:'wrap', paddingHorizontal:Spacing.md, gap:Spacing.sm, marginBottom:Spacing.md },
  statCard:   { width:'47.5%', backgroundColor:'#fff', borderRadius:BorderRadius.lg, padding:Spacing.md, alignItems:'center', gap:6, ...Shadow.small },
  statIcon:   { width:46, height:46, borderRadius:13, alignItems:'center', justifyContent:'center' },
  statVal:    { fontSize:22, fontWeight:'800', color:Colors.text },
  statLbl:    { fontSize:12, color:Colors.textSecondary, fontWeight:'500' },
  addressCard:{ marginHorizontal:Spacing.md, marginBottom:Spacing.lg, borderRadius:BorderRadius.lg, overflow:'hidden', ...Shadow.small },
  addressGrad:{ flexDirection:'row', alignItems:'center', padding:Spacing.md, gap:Spacing.sm },
  addressTitle:{ fontSize:14, fontWeight:'800', color:'#fff' },
  addressTxt: { fontSize:11, color:'rgba(255,255,255,0.75)', marginTop:3, lineHeight:17 },
  openMapBtn: { flexDirection:'row', alignItems:'center', backgroundColor:'#fff', paddingHorizontal:10, paddingVertical:6, borderRadius:BorderRadius.full, gap:4 },
  openMapTxt: { fontSize:12, fontWeight:'700', color:Colors.primary },
  section:    { marginBottom:Spacing.lg },
  sectionTitle:{ fontSize:17, fontWeight:'800', color:Colors.text, marginBottom:Spacing.sm, paddingHorizontal:Spacing.md },
  keyRow:     { flexDirection:'row', alignItems:'center', backgroundColor:'#fff', paddingHorizontal:Spacing.md, paddingVertical:Spacing.sm, gap:Spacing.sm },
  keyRowBorder:{ borderBottomWidth:1, borderBottomColor:Colors.border },
  keyIcon:    { width:42, height:42, borderRadius:12, alignItems:'center', justifyContent:'center' },
  keyName:    { fontSize:14, fontWeight:'700', color:Colors.text },
  keyFloor:   { fontSize:12, color:Colors.textSecondary, marginTop:2 },
  keyRoute:   { width:34, height:34, borderRadius:10, backgroundColor:Colors.primaryUltraLight, alignItems:'center', justifyContent:'center' },
  floorCard:  { backgroundColor:'#fff', marginHorizontal:Spacing.md, marginBottom:Spacing.sm, borderRadius:BorderRadius.lg, overflow:'hidden', ...Shadow.small },
  floorCardHeader:{ flexDirection:'row', alignItems:'center', padding:Spacing.md, gap:Spacing.sm },
  floorBadge: { width:38, height:38, borderRadius:10, alignItems:'center', justifyContent:'center' },
  floorBadgeTxt:{ fontSize:18, fontWeight:'800', color:'#fff' },
  floorTitle: { fontSize:14, fontWeight:'800', color:Colors.text },
  floorSub:   { fontSize:11, color:Colors.textSecondary, marginTop:2 },
  floorRooms: { paddingHorizontal:Spacing.md, paddingBottom:Spacing.md, borderTopWidth:1, borderTopColor:Colors.border },
  roomRow:    { flexDirection:'row', alignItems:'center', gap:Spacing.sm, paddingVertical:8, borderBottomWidth:1, borderBottomColor:Colors.border },
  roomRowIcon:{ width:30, height:30, borderRadius:8, alignItems:'center', justifyContent:'center' },
  roomRowName:{ flex:1, fontSize:13, fontWeight:'600', color:Colors.text },
  roomRowCap: { fontSize:11, color:Colors.textLight },
  viewFloorBtn:{ flexDirection:'row', alignItems:'center', justifyContent:'center', gap:6, marginTop:Spacing.sm, borderWidth:1.5, borderRadius:BorderRadius.md, paddingVertical:8 },
  viewFloorTxt:{ fontSize:12, fontWeight:'700' },
  typeGrid:   { flexDirection:'row', flexWrap:'wrap', paddingHorizontal:Spacing.md, gap:Spacing.sm },
  typeCard:   { width:'30%', backgroundColor:'#fff', borderRadius:BorderRadius.lg, padding:Spacing.sm, alignItems:'center', gap:5, ...Shadow.small },
  typeIcon:   { width:42, height:42, borderRadius:12, alignItems:'center', justifyContent:'center' },
  typeCount:  { fontSize:18, fontWeight:'800', color:Colors.text },
  typeLbl:    { fontSize:10, color:Colors.textSecondary, textAlign:'center' },
});
