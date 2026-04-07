// src/screens/admin/AdminRooms.js
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Modal, Alert, ActivityIndicator, StatusBar, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Shadow } from '../../constants/theme';
import { getRooms, createRoom, updateRoom, deleteRoom } from '../../services/firestoreService';
import { LOCAL_ROOMS, FLOOR_ORDER, FLOOR_LABELS, FLOOR_COLOR, TYPE_COLORS } from '../../services/roomsData';

const TYPES = ['classroom','lecture','lab','library','faculty','office','medical','hall','lounge','meeting','facility','store'];
const EMPTY = {room_name:'',floor:'floor_1',x_coordinate:'',y_coordinate:'',type:'classroom',capacity:''};

export default function AdminRooms({ navigation }) {
  const [rooms, setRooms]       = useState(LOCAL_ROOMS);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [search, setSearch]     = useState('');
  const [filterFloor, setFilterFloor] = useState('all');
  const [modal, setModal]       = useState(false);
  const [editing, setEditing]   = useState(null);
  const [form, setForm]         = useState(EMPTY);

  useEffect(()=>{ getRooms().then(r=>{ if(r?.length) setRooms(r); setLoading(false); }).catch(()=>setLoading(false)); },[]);

  const filtered = rooms.filter(r => {
    const mF = filterFloor==='all'||r.floor===filterFloor;
    const mS = !search.trim()||r.room_name.toLowerCase().includes(search.toLowerCase());
    return mF&&mS;
  });

  const openCreate = () => { setEditing(null); setForm(EMPTY); setModal(true); };
  const openEdit   = (r) => { setEditing(r); setForm({...r,capacity:String(r.capacity||''),x_coordinate:String(r.x_coordinate||''),y_coordinate:String(r.y_coordinate||'')}); setModal(true); };

  const handleSave = async () => {
    if (!form.room_name.trim()) return Alert.alert('Error','Room name is required.');
    if (!form.floor)            return Alert.alert('Error','Please select a floor.');
    setSaving(true);
    try {
      const data = {...form, capacity:parseInt(form.capacity)||0, x_coordinate:parseFloat(form.x_coordinate)||0, y_coordinate:parseFloat(form.y_coordinate)||0};
      if (editing) { await updateRoom(editing.id,data); setRooms(p=>p.map(r=>r.id===editing.id?{...r,...data}:r)); }
      else { const ref = await createRoom(data); setRooms(p=>[{id:ref.id,...data},...p]); }
      setModal(false);
    } catch(e){ Alert.alert('Error',e.message); }
    setSaving(false);
  };

  const handleDelete = (room) => {
    Alert.alert('Delete',`Delete "${room.room_name}"?`,[{text:'Cancel',style:'cancel'},{text:'Delete',style:'destructive',onPress:async()=>{ try{ await deleteRoom(room.id); setRooms(p=>p.filter(r=>r.id!==room.id)); }catch(e){Alert.alert('Error',e.message);} }}]);
  };

  return (
    <View style={s.container}>
      <StatusBar barStyle="light-content"/>
      <LinearGradient colors={['#003c8f','#1565C0']} style={s.header}>
        <TouchableOpacity onPress={()=>navigation.goBack()} style={s.backBtn}><MaterialIcons name="arrow-back" size={22} color="#fff"/></TouchableOpacity>
        <View style={{flex:1}}><Text style={s.headerTitle}>Manage Rooms</Text><Text style={s.headerSub}>{rooms.length} total rooms</Text></View>
        <TouchableOpacity style={s.addBtn} onPress={openCreate}><MaterialIcons name="add" size={22} color="#fff"/></TouchableOpacity>
      </LinearGradient>

      <View style={s.filterBar}>
        <View style={s.searchWrap}><MaterialIcons name="search" size={18} color={Colors.textLight}/><TextInput style={s.searchInput} placeholder="Search rooms..." value={search} onChangeText={setSearch} placeholderTextColor={Colors.textLight}/></View>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.floorScroll} contentContainerStyle={s.floorScrollC}>
        {[{id:'all',label:'All',color:Colors.primary},...FLOOR_ORDER.map(f=>({id:f,label:FLOOR_LABELS[f],color:FLOOR_COLOR[f]}))].map(f=>(
          <TouchableOpacity key={f.id} style={[s.floorChip, filterFloor===f.id&&{backgroundColor:f.color,borderColor:f.color}]} onPress={()=>setFilterFloor(f.id)}>
            <Text style={[s.floorChipTxt, filterFloor===f.id&&{color:'#fff'}]}>{f.id==='all'?'All':f.id==='ground'?'G':f.id.replace('floor_','')} {f.id!=='all'&&'·'} {f.id!=='all'&&f.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <Text style={s.resultCount}>{filtered.length} rooms</Text>

      {loading ? <View style={s.loader}><ActivityIndicator color={Colors.primary} size="large"/></View>
        : (
        <FlatList data={filtered} keyExtractor={i=>i.id||i.room_name}
          contentContainerStyle={{padding:Spacing.md,gap:Spacing.sm,paddingBottom:40}}
          showsVerticalScrollIndicator={false}
          renderItem={({item})=>{
            const color=TYPE_COLORS[item.type]||Colors.primary;
            return (
              <View style={s.roomCard}>
                <View style={[s.cardAccent,{backgroundColor:FLOOR_COLOR[item.floor]||Colors.primary}]}/>
                <View style={s.cardBody}>
                  <View style={{flex:1}}>
                    <Text style={s.cardName}>{item.room_name}</Text>
                    <View style={s.cardMeta}>
                      <View style={[s.floorBadge,{backgroundColor:FLOOR_COLOR[item.floor]||Colors.primary}]}><Text style={s.floorBadgeTxt}>{item.floor==='ground'?'G':item.floor?.replace('floor_','')}</Text></View>
                      <Text style={s.cardFloor}>{FLOOR_LABELS[item.floor]}</Text>
                      <View style={[s.typeBadge,{backgroundColor:color+'18'}]}><Text style={[s.typeT,{color}]}>{item.type}</Text></View>
                    </View>
                    <Text style={s.coordsTxt}>x:{item.x_coordinate}% y:{item.y_coordinate}% {item.capacity?`· Cap:${item.capacity}`:''}</Text>
                  </View>
                  <View style={s.cardActions}>
                    <TouchableOpacity style={s.editBtn} onPress={()=>openEdit(item)}><MaterialIcons name="edit" size={16} color={Colors.primary}/></TouchableOpacity>
                    <TouchableOpacity style={s.deleteBtn} onPress={()=>handleDelete(item)}><MaterialIcons name="delete" size={16} color={Colors.error}/></TouchableOpacity>
                  </View>
                </View>
              </View>
            );
          }}
          ListEmptyComponent={<View style={{alignItems:'center',paddingTop:60,gap:10}}><MaterialIcons name="meeting-room" size={50} color={Colors.border}/><Text style={{fontSize:15,color:Colors.textSecondary}}>No rooms found</Text></View>}
        />
      )}

      <Modal visible={modal} animationType="slide" presentationStyle="pageSheet" onRequestClose={()=>setModal(false)}>
        <View style={ms.container}>
          <View style={ms.header}>
            <TouchableOpacity onPress={()=>setModal(false)} style={ms.closeBtn}><MaterialIcons name="close" size={22} color={Colors.text}/></TouchableOpacity>
            <Text style={ms.title}>{editing?'Edit Room':'Add Room'}</Text>
            <TouchableOpacity style={[ms.saveBtn,saving&&{opacity:0.6}]} onPress={handleSave} disabled={saving}>
              {saving?<ActivityIndicator size="small" color="#fff"/>:<Text style={ms.saveBtnTxt}>Save</Text>}
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={ms.body} keyboardShouldPersistTaps="handled">
            {[{l:'Room Name *',k:'room_name',ph:'e.g. CR5.10'},{l:'Capacity',k:'capacity',ph:'e.g. 40',num:true},{l:'X Coordinate (%)',k:'x_coordinate',ph:'0–100',num:true},{l:'Y Coordinate (%)',k:'y_coordinate',ph:'0–100',num:true}].map(f=>(
              <View key={f.k} style={{marginBottom:Spacing.md}}>
                <Text style={ms.label}>{f.l}</Text>
                <TextInput style={ms.input} value={form[f.k]} onChangeText={v=>setForm(p=>({...p,[f.k]:v}))} placeholder={f.ph} placeholderTextColor={Colors.textLight} keyboardType={f.num?'numeric':'default'}/>
              </View>
            ))}
            <Text style={ms.label}>Floor *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginBottom:Spacing.md}}>
              {FLOOR_ORDER.map(f=>(
                <TouchableOpacity key={f} style={[ms.option, form.floor===f&&{backgroundColor:FLOOR_COLOR[f],borderColor:FLOOR_COLOR[f]}]} onPress={()=>setForm(p=>({...p,floor:f}))}>
                  <Text style={[ms.optionTxt, form.floor===f&&{color:'#fff'}]}>{f==='ground'?'G':f.replace('floor_','')} · {FLOOR_LABELS[f]}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <Text style={ms.label}>Type *</Text>
            <View style={ms.typeGrid}>
              {TYPES.map(t=>{const color=TYPE_COLORS[t]||Colors.primary; return(
                <TouchableOpacity key={t} style={[ms.typeOption, form.type===t&&{backgroundColor:color,borderColor:color}]} onPress={()=>setForm(p=>({...p,type:t}))}>
                  <Text style={[ms.typeOptionTxt, form.type===t&&{color:'#fff'}]}>{t}</Text>
                </TouchableOpacity>
              );})}
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  container:{ flex:1, backgroundColor:Colors.background },
  header:   { flexDirection:'row', alignItems:'center', paddingTop:54, paddingBottom:Spacing.md, paddingHorizontal:Spacing.md, gap:Spacing.sm },
  backBtn:  { width:38, height:38, borderRadius:11, backgroundColor:'rgba(255,255,255,0.18)', alignItems:'center', justifyContent:'center' },
  headerTitle:{ fontSize:18, fontWeight:'800', color:'#fff' },
  headerSub:  { fontSize:12, color:'rgba(255,255,255,0.7)' },
  addBtn:   { width:38, height:38, borderRadius:11, backgroundColor:'rgba(255,255,255,0.18)', alignItems:'center', justifyContent:'center' },
  filterBar:{ padding:Spacing.md, paddingBottom:Spacing.sm, backgroundColor:'#fff', borderBottomWidth:1, borderBottomColor:Colors.border },
  searchWrap:{ flexDirection:'row', alignItems:'center', backgroundColor:Colors.background, borderRadius:BorderRadius.md, paddingHorizontal:Spacing.md, height:42, gap:8 },
  searchInput:{ flex:1, fontSize:14, color:Colors.text },
  floorScroll:{ backgroundColor:'#fff', maxHeight:46, borderBottomWidth:1, borderBottomColor:Colors.border },
  floorScrollC:{ paddingHorizontal:Spacing.md, paddingBottom:8, gap:6, paddingTop:6 },
  floorChip:{ paddingHorizontal:12, paddingVertical:6, borderRadius:BorderRadius.full, borderWidth:1.5, borderColor:Colors.border, backgroundColor:'#fff' },
  floorChipTxt:{ fontSize:10, fontWeight:'700', color:Colors.text },
  resultCount:{ fontSize:12, color:Colors.textSecondary, paddingHorizontal:Spacing.md, paddingVertical:6 },
  loader:   { flex:1, alignItems:'center', justifyContent:'center' },
  roomCard: { backgroundColor:'#fff', borderRadius:BorderRadius.lg, flexDirection:'row', overflow:'hidden', ...Shadow.small },
  cardAccent:{ width:4 },
  cardBody: { flex:1, flexDirection:'row', padding:Spacing.md, gap:Spacing.sm, alignItems:'center' },
  cardName: { fontSize:14, fontWeight:'700', color:Colors.text, marginBottom:4 },
  cardMeta: { flexDirection:'row', alignItems:'center', gap:6, marginBottom:3 },
  floorBadge:{ width:20, height:20, borderRadius:5, alignItems:'center', justifyContent:'center' },
  floorBadgeTxt:{ fontSize:9, fontWeight:'900', color:'#fff' },
  cardFloor:{ fontSize:11, color:Colors.textSecondary },
  typeBadge:{ paddingHorizontal:6, paddingVertical:2, borderRadius:BorderRadius.full },
  typeT:    { fontSize:9, fontWeight:'700' },
  coordsTxt:{ fontSize:10, color:Colors.textLight },
  cardActions:{ gap:6 },
  editBtn:  { width:32, height:32, borderRadius:9, backgroundColor:Colors.primaryUltraLight, alignItems:'center', justifyContent:'center' },
  deleteBtn:{ width:32, height:32, borderRadius:9, backgroundColor:'#FFEBEE', alignItems:'center', justifyContent:'center' },
});
const ms = StyleSheet.create({
  container:{ flex:1, backgroundColor:'#fff' },
  header:   { flexDirection:'row', alignItems:'center', justifyContent:'space-between', padding:Spacing.md, paddingTop:Spacing.lg, borderBottomWidth:1, borderBottomColor:Colors.border },
  closeBtn: { width:36, height:36, borderRadius:10, backgroundColor:Colors.background, alignItems:'center', justifyContent:'center' },
  title:    { fontSize:18, fontWeight:'800', color:Colors.text },
  saveBtn:  { backgroundColor:Colors.primary, paddingHorizontal:18, paddingVertical:9, borderRadius:BorderRadius.md },
  saveBtnTxt:{ fontSize:14, fontWeight:'700', color:'#fff' },
  body:     { padding:Spacing.md, paddingBottom:60 },
  label:    { fontSize:13, fontWeight:'700', color:Colors.text, marginBottom:8 },
  input:    { backgroundColor:Colors.background, borderRadius:BorderRadius.md, borderWidth:1.5, borderColor:Colors.border, paddingHorizontal:Spacing.md, height:48, fontSize:15, color:Colors.text, marginBottom:Spacing.md },
  option:   { paddingHorizontal:14, paddingVertical:8, borderRadius:BorderRadius.full, borderWidth:1.5, borderColor:Colors.border, marginRight:8 },
  optionTxt:{ fontSize:12, fontWeight:'700', color:Colors.text },
  typeGrid: { flexDirection:'row', flexWrap:'wrap', gap:8, marginBottom:Spacing.md },
  typeOption:{ paddingHorizontal:12, paddingVertical:7, borderRadius:BorderRadius.full, borderWidth:1.5, borderColor:Colors.border },
  typeOptionTxt:{ fontSize:12, fontWeight:'600', color:Colors.textSecondary },
});
