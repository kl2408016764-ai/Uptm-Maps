// src/screens/SearchScreen.js
import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, TextInput, FlatList, TouchableOpacity, StatusBar } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Shadow } from '../constants/theme';
import { LOCAL_ROOMS, FLOOR_LABELS, FLOOR_COLOR, TYPE_COLORS, FLOOR_ORDER } from '../services/roomsData';
import { logHistory } from '../services/firestoreService';
import { useAuth } from '../services/AuthContext';

const TYPE_ICONS = { classroom:'class',lecture:'school',lab:'science',library:'local-library',faculty:'groups',office:'business',medical:'local-hospital',hall:'celebration',lounge:'weekend',meeting:'meeting-room',facility:'wc',lift:'elevator',store:'inventory' };

const BUILDING_INFO = {
  'Library':             { openingHours:'Mon–Fri 8AM–10PM, Sat 9AM–5PM', zone:'Tingkat 1', description:'Main university library with 50,000+ books, digital resources, and study rooms.' },
  'Dewan Nilam':         { openingHours:'Mon–Fri 8AM–10PM', zone:'Tingkat 2', description:'Large hall for events, convocations, and examinations. Capacity 200 persons.' },
  'Lab CISCO':           { openingHours:'Mon–Fri 8AM–9PM', zone:'Tingkat 5', description:'Advanced networking lab with Cisco equipment for IT students.' },
  'LT5.1':               { openingHours:'Mon–Fri 7:30AM–9PM', zone:'Tingkat 5', description:'Large lecture theatre with 120 capacity, equipped with audio-visual systems.' },
  'LT3.7':               { openingHours:'Mon–Fri 7:30AM–9PM', zone:'Tingkat 3', description:'Lecture theatre for 100 students with modern presentation facilities.' },
  'Kaunselor':           { openingHours:'Mon–Fri 8AM–5PM', zone:'Tingkat 2', description:'Student counselling centre for academic and personal guidance.' },
  'Bilik Sakit':         { openingHours:'Mon–Fri 8AM–5PM', zone:'Tingkat 2', description:'Student health centre. For emergencies call campus security.' },
  'Prayer Room (Male)':  { openingHours:'Open Daily', zone:'Tingkat 1', description:'Surau for male students and staff.' },
  'Prayer Room (Female)':{ openingHours:'Open Daily', zone:'Tingkat 1', description:'Surau for female students and staff.' },
};

export default function SearchScreen({ navigation, route }) {
  const { user } = useAuth();
  const uid = user?.uid;
  const [query, setQuery]           = useState(route.params?.query || '');
  const [activeType, setActiveType] = useState('All');
  const [activeFloor, setActiveFloor] = useState('all');
  const [selectedRoom, setSelectedRoom] = useState(null);

  const TYPES = ['All','classroom','lecture','lab','library','office','faculty','medical','hall','facility'];

  const filtered = useMemo(() => {
    let r = LOCAL_ROOMS;
    if (activeFloor !== 'all') r = r.filter(rm => rm.floor === activeFloor);
    if (activeType  !== 'All') r = r.filter(rm => rm.type  === activeType);
    if (query.trim()) {
      const q = query.toLowerCase();
      r = r.filter(rm => rm.room_name.toLowerCase().includes(q) || (FLOOR_LABELS[rm.floor]||'').toLowerCase().includes(q) || (rm.type||'').toLowerCase().includes(q));
    }
    return r;
  }, [query, activeType, activeFloor]);

  const info = selectedRoom ? (BUILDING_INFO[selectedRoom.room_name] || {}) : {};

  return (
    <View style={s.container}>
      <StatusBar barStyle="dark-content"/>
      {/* Search bar */}
      <View style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color={Colors.text}/>
        </TouchableOpacity>
        <View style={s.searchBar}>
          <MaterialIcons name="search" size={20} color={Colors.textLight}/>
          <TextInput style={s.searchInput} placeholder="Search rooms, labs, offices..." value={query}
            onChangeText={setQuery} autoFocus placeholderTextColor={Colors.textLight} returnKeyType="search"/>
          {query.length>0 && <TouchableOpacity onPress={()=>setQuery('')}><MaterialIcons name="close" size={18} color={Colors.textLight}/></TouchableOpacity>}
        </View>
      </View>

      {/* Floor filter */}
      <View style={s.filterSection}>
        <Text style={s.filterLbl}>Floor</Text>
        <FlatList horizontal showsHorizontalScrollIndicator={false}
          data={[{id:'all',label:'All',color:Colors.primary},...FLOOR_ORDER.map(f=>({id:f,label:FLOOR_LABELS[f],color:FLOOR_COLOR[f]}))]}
          keyExtractor={i=>i.id} contentContainerStyle={{gap:8,paddingRight:Spacing.md}}
          renderItem={({item}) => (
            <TouchableOpacity style={[s.chip, activeFloor===item.id&&{backgroundColor:item.color,borderColor:item.color}]}
              onPress={()=>setActiveFloor(item.id)}>
              <Text style={[s.chipTxt, activeFloor===item.id&&{color:'#fff'}]}>
                {item.id==='all'?'All':item.id==='ground'?'G':item.id.replace('floor_','')} {item.id!=='all'&&'·'} {item.id!=='all'&&item.label}
              </Text>
            </TouchableOpacity>
          )}/>
      </View>
      {/* Type filter */}
      <View style={[s.filterSection,{paddingTop:4}]}>
        <Text style={s.filterLbl}>Type</Text>
        <FlatList horizontal showsHorizontalScrollIndicator={false} data={TYPES} keyExtractor={i=>i}
          contentContainerStyle={{gap:8,paddingRight:Spacing.md}}
          renderItem={({item})=>(
            <TouchableOpacity style={[s.chip,activeType===item&&s.chipActive]} onPress={()=>setActiveType(item)}>
              <Text style={[s.chipTxt,activeType===item&&s.chipActiveTxt]}>{item}</Text>
            </TouchableOpacity>
          )}/>
      </View>

      <Text style={s.resultCount}>{filtered.length} results</Text>

      <FlatList data={filtered} keyExtractor={i=>i.id}
        contentContainerStyle={{padding:Spacing.md,gap:Spacing.sm,paddingBottom:40}}
        showsVerticalScrollIndicator={false}
        renderItem={({item}) => {
          const color = TYPE_COLORS[item.type]||Colors.primary;
          const icon  = TYPE_ICONS[item.type]||'place';
          const isSelected = selectedRoom?.id === item.id;
          return (
            <TouchableOpacity style={[s.roomCard, isSelected&&s.roomCardSelected]} onPress={()=>setSelectedRoom(isSelected?null:item)} activeOpacity={0.85}>
              <View style={[s.cardAccent,{backgroundColor:FLOOR_COLOR[item.floor]||Colors.primary}]}/>
              <View style={s.cardBody}>
                <View style={[s.cardIcon,{backgroundColor:color+'18'}]}><MaterialIcons name={icon} size={24} color={color}/></View>
                <View style={{flex:1}}>
                  <Text style={s.cardName}>{item.room_name}</Text>
                  <View style={s.cardMeta}>
                    <View style={[s.floorBadge,{backgroundColor:FLOOR_COLOR[item.floor]||Colors.primary}]}>
                      <Text style={s.floorBadgeTxt}>{item.floor==='ground'?'G':item.floor.replace('floor_','')}</Text>
                    </View>
                    <Text style={s.cardFloor}>{FLOOR_LABELS[item.floor]}</Text>
                    <View style={[s.typeBadge,{backgroundColor:color+'18'}]}><Text style={[s.typeT,{color}]}>{item.type}</Text></View>
                  </View>
                  {item.capacity && <Text style={s.capTxt}>Capacity: {item.capacity} persons</Text>}
                </View>
                <View style={s.cardActions}>
                  <TouchableOpacity style={s.mapBtn} onPress={()=>navigation.navigate('Maps',{roomId:item.id})}>
                    <MaterialIcons name="map" size={16} color={Colors.primary}/>
                  </TouchableOpacity>
                  <TouchableOpacity style={s.routeBtn2} onPress={()=>{ if(uid) logHistory(uid, item); navigation.navigate('Navigate',{destId:item.id}); }}>
                    <MaterialIcons name="alt-route" size={16} color="#fff"/>
                  </TouchableOpacity>
                </View>
              </View>
              {/* Expanded info */}
              {isSelected && (
                <View style={s.expandedInfo}>
                  {info.openingHours && <View style={s.infoRow}><MaterialIcons name="access-time" size={14} color={Colors.primary}/><Text style={s.infoTxt}>{info.openingHours}</Text></View>}
                  {info.zone && <View style={s.infoRow}><MaterialIcons name="location-on" size={14} color={Colors.primary}/><Text style={s.infoTxt}>{info.zone}</Text></View>}
                  {info.description && <Text style={s.infoDesc}>{info.description}</Text>}
                  <TouchableOpacity style={s.getDirectionsBtn} onPress={()=>{ if(uid) logHistory(uid, item); navigation.navigate('Navigate',{destId:item.id}); }}>
                    <MaterialIcons name="alt-route" size={16} color="#fff"/>
                    <Text style={s.getDirectionsTxt}>Get Directions</Text>
                  </TouchableOpacity>
                </View>
              )}
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={<View style={{alignItems:'center',paddingTop:60,gap:10}}><MaterialIcons name="search-off" size={64} color={Colors.border}/><Text style={{fontSize:17,fontWeight:'700',color:Colors.textSecondary}}>No results found</Text><Text style={{fontSize:13,color:Colors.textLight}}>Try a different keyword or filter</Text></View>}
      />
    </View>
  );
}

const s = StyleSheet.create({
  container:{ flex:1, backgroundColor:Colors.background },
  header:   { flexDirection:'row', alignItems:'center', paddingTop:54, paddingBottom:Spacing.md, paddingHorizontal:Spacing.md, backgroundColor:'#fff', gap:Spacing.sm, borderBottomWidth:1, borderBottomColor:Colors.border },
  backBtn:  { width:40, height:40, borderRadius:12, backgroundColor:Colors.background, alignItems:'center', justifyContent:'center' },
  searchBar:{ flex:1, flexDirection:'row', alignItems:'center', backgroundColor:Colors.background, borderRadius:BorderRadius.md, paddingHorizontal:Spacing.md, height:46, gap:8 },
  searchInput:{ flex:1, fontSize:15, color:Colors.text },
  filterSection:{ backgroundColor:'#fff', paddingTop:8, paddingBottom:8, paddingLeft:Spacing.md, borderBottomWidth:1, borderBottomColor:Colors.border },
  filterLbl:{ fontSize:10, fontWeight:'700', color:Colors.textLight, textTransform:'uppercase', letterSpacing:0.6, marginBottom:6 },
  chip:     { paddingHorizontal:12, paddingVertical:7, borderRadius:BorderRadius.full, backgroundColor:Colors.background, borderWidth:1.5, borderColor:Colors.border },
  chipTxt:  { fontSize:11, fontWeight:'700', color:Colors.text },
  chipActive:{ backgroundColor:Colors.primary, borderColor:Colors.primary },
  chipActiveTxt:{ color:'#fff' },
  resultCount:{ fontSize:12, color:Colors.textSecondary, paddingHorizontal:Spacing.md, paddingVertical:8 },
  roomCard: { backgroundColor:'#fff', borderRadius:BorderRadius.lg, flexDirection:'column', overflow:'hidden', ...Shadow.small },
  roomCardSelected:{ borderWidth:1.5, borderColor:Colors.primary },
  cardAccent:{ height:3 },
  cardBody: { flexDirection:'row', padding:Spacing.md, gap:Spacing.sm, alignItems:'center' },
  cardIcon: { width:48, height:48, borderRadius:13, alignItems:'center', justifyContent:'center' },
  cardName: { fontSize:14, fontWeight:'700', color:Colors.text, marginBottom:5 },
  cardMeta: { flexDirection:'row', alignItems:'center', gap:6 },
  floorBadge:{ width:22, height:22, borderRadius:6, alignItems:'center', justifyContent:'center' },
  floorBadgeTxt:{ fontSize:10, fontWeight:'900', color:'#fff' },
  cardFloor:{ fontSize:11, color:Colors.textSecondary },
  typeBadge:{ paddingHorizontal:7, paddingVertical:2, borderRadius:BorderRadius.full },
  typeT:    { fontSize:9, fontWeight:'700' },
  capTxt:   { fontSize:11, color:Colors.textLight, marginTop:4 },
  cardActions:{ gap:6 },
  mapBtn:   { width:34, height:34, borderRadius:9, backgroundColor:Colors.primaryUltraLight, alignItems:'center', justifyContent:'center' },
  routeBtn2:{ width:34, height:34, borderRadius:9, backgroundColor:Colors.primary, alignItems:'center', justifyContent:'center' },
  expandedInfo:{ padding:Spacing.md, paddingTop:0, borderTopWidth:1, borderTopColor:Colors.border },
  infoRow:  { flexDirection:'row', alignItems:'center', gap:8, marginBottom:6 },
  infoTxt:  { fontSize:13, color:Colors.textSecondary },
  infoDesc: { fontSize:13, color:Colors.textSecondary, lineHeight:20, marginBottom:Spacing.sm },
  getDirectionsBtn:{ flexDirection:'row', alignItems:'center', justifyContent:'center', backgroundColor:Colors.primary, borderRadius:BorderRadius.md, paddingVertical:10, gap:8 },
  getDirectionsTxt:{ fontSize:14, fontWeight:'700', color:'#fff' },
});
