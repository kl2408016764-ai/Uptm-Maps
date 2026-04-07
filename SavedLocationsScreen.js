// src/screens/SavedLocationsScreen.js
import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  StatusBar, Alert, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Shadow } from '../constants/theme';
import { FLOOR_LABELS, FLOOR_COLOR, TYPE_COLORS } from '../services/roomsData';
import { getFavorites, removeFavorite } from '../services/firestoreService';
import { useAuth } from '../services/AuthContext';

const TYPE_ICONS = {
  classroom:'class', lecture:'school', lab:'science',
  library:'local-library', faculty:'groups', office:'business',
  medical:'local-hospital', hall:'celebration', lounge:'weekend',
  meeting:'meeting-room', facility:'wc', lift:'elevator', store:'inventory',
};

const fmtDate = (ts) => {
  if (!ts) return '';
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  const diff = Date.now() - d.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60)   return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs  < 24)   return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7)    return `${days}d ago`;
  return d.toLocaleDateString('en-MY', { day:'numeric', month:'short' });
};

export default function SavedLocationsScreen({ navigation }) {
  const { user } = useAuth();
  const uid = user?.uid;

  const [saved, setSaved]     = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!uid) { setLoading(false); return; }
    setLoading(true);
    const data = await getFavorites(uid);
    setSaved(data);
    setLoading(false);
  }, [uid]);

  useEffect(() => { load(); }, [load]);

  const handleRemove = (room) => {
    Alert.alert(
      'Remove Favourite',
      `Remove "${room.room_name}" from your saved places?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove', style: 'destructive',
          onPress: async () => {
            setSaved(p => p.filter(r => r.id !== room.id)); // optimistic
            await removeFavorite(uid, room.id);
          },
        },
      ],
    );
  };

  const goNavigate = (room) =>
    navigation.navigate('Maps', { roomId: room.roomId, tab: 'route' });

  const goMap = (room) =>
    navigation.navigate('Maps', { roomId: room.roomId });

  if (!uid) {
    return (
      <View style={s.container}>
        <LinearGradient colors={['#6A1B9A','#8E24AA']} style={s.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
            <MaterialIcons name="arrow-back" size={22} color="#fff"/>
          </TouchableOpacity>
          <Text style={s.headerTitle}>Saved Locations</Text>
        </LinearGradient>
        <View style={s.empty}>
          <MaterialIcons name="lock-outline" size={64} color={Colors.border}/>
          <Text style={s.emptyTitle}>Sign in required</Text>
          <Text style={s.emptySub}>Please log in to view saved places.</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={s.container}>
      <StatusBar barStyle="light-content"/>
      <LinearGradient colors={['#6A1B9A','#8E24AA']} style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
          <MaterialIcons name="arrow-back" size={22} color="#fff"/>
        </TouchableOpacity>
        <View style={{flex:1}}>
          <Text style={s.headerTitle}>Saved Locations</Text>
          <Text style={s.headerSub}>
            {loading ? 'Loading…' : `${saved.length} place${saved.length !== 1 ? 's' : ''} saved`}
          </Text>
        </View>
        <TouchableOpacity style={s.refreshBtn} onPress={load}>
          <MaterialIcons name="refresh" size={20} color="#fff"/>
        </TouchableOpacity>
      </LinearGradient>

      {loading ? (
        <View style={s.loader}>
          <ActivityIndicator color={Colors.primary} size="large"/>
          <Text style={s.loaderTxt}>Loading favourites…</Text>
        </View>
      ) : (
        <FlatList
          data={saved}
          keyExtractor={item => item.id}
          contentContainerStyle={{ padding: Spacing.md, gap: Spacing.sm, paddingBottom: 50 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={s.empty}>
              <View style={s.emptyIcon}>
                <MaterialIcons name="favorite-border" size={48} color={Colors.border}/>
              </View>
              <Text style={s.emptyTitle}>No Saved Locations</Text>
              <Text style={s.emptySub}>
                Tap the{' '}
                <MaterialIcons name="favorite-border" size={13} color={Colors.textSecondary}/>
                {' '}heart icon on any room in the Map to save it here.
              </Text>
              <TouchableOpacity style={s.exploreBtn} onPress={() => navigation.navigate('Maps')}>
                <MaterialIcons name="map" size={16} color="#fff"/>
                <Text style={s.exploreBtnTxt}>Browse Map</Text>
              </TouchableOpacity>
            </View>
          }
          renderItem={({ item }) => {
            const color      = TYPE_COLORS[item.type] || Colors.primary;
            const floorColor = FLOOR_COLOR[item.floor] || Colors.primary;
            return (
              <View style={s.card}>
                <View style={[s.cardStrip, { backgroundColor: floorColor }]}/>
                <View style={[s.iconWrap, { backgroundColor: color + '18' }]}>
                  <MaterialIcons name={TYPE_ICONS[item.type] || 'place'} size={22} color={color}/>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.roomName}>{item.room_name}</Text>
                  <View style={s.metaRow}>
                    <View style={[s.floorBadge, { backgroundColor: floorColor }]}>
                      <Text style={s.floorBadgeTxt}>
                        {item.floor === 'ground' ? 'G' : item.floor?.replace('floor_','')}
                      </Text>
                    </View>
                    <Text style={s.floorLbl}>{FLOOR_LABELS[item.floor]}</Text>
                    <View style={[s.typePill, { backgroundColor: color + '18' }]}>
                      <Text style={[s.typePillTxt, { color }]}>{item.type}</Text>
                    </View>
                  </View>
                  <Text style={s.savedAt}>Saved {fmtDate(item.savedAt)}</Text>
                </View>
                <View style={s.actions}>
                  <TouchableOpacity style={s.routeBtn} onPress={() => goNavigate(item)}>
                    <MaterialIcons name="alt-route" size={14} color="#fff"/>
                    <Text style={s.routeBtnTxt}>Route</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={s.iconBtn} onPress={() => goMap(item)}>
                    <MaterialIcons name="place" size={16} color={Colors.primary}/>
                  </TouchableOpacity>
                  <TouchableOpacity style={s.deleteBtn} onPress={() => handleRemove(item)}>
                    <MaterialIcons name="favorite" size={16} color="#E53935"/>
                  </TouchableOpacity>
                </View>
              </View>
            );
          }}
          ListFooterComponent={
            saved.length > 0 ? (
              <View style={s.tip}>
                <MaterialIcons name="lightbulb-outline" size={15} color="#F9A825"/>
                <Text style={s.tipTxt}>Tap Route to get directions straight to a saved place.</Text>
              </View>
            ) : null
          }
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  container:    { flex:1, backgroundColor:Colors.background },
  header:       { flexDirection:'row', alignItems:'center', paddingTop:54, paddingBottom:Spacing.md, paddingHorizontal:Spacing.md, gap:Spacing.sm },
  backBtn:      { width:38, height:38, borderRadius:11, backgroundColor:'rgba(255,255,255,0.18)', alignItems:'center', justifyContent:'center' },
  headerTitle:  { fontSize:20, fontWeight:'800', color:'#fff' },
  headerSub:    { fontSize:12, color:'rgba(255,255,255,0.75)', marginTop:2 },
  refreshBtn:   { width:38, height:38, borderRadius:11, backgroundColor:'rgba(255,255,255,0.18)', alignItems:'center', justifyContent:'center' },
  loader:       { flex:1, alignItems:'center', justifyContent:'center', gap:12 },
  loaderTxt:    { fontSize:14, color:Colors.textSecondary },
  card:         { flexDirection:'row', backgroundColor:'#fff', borderRadius:BorderRadius.lg, overflow:'hidden', alignItems:'center', gap:Spacing.sm, paddingRight:Spacing.sm, ...Shadow.small },
  cardStrip:    { width:5, alignSelf:'stretch' },
  iconWrap:     { width:44, height:44, borderRadius:12, alignItems:'center', justifyContent:'center', margin:Spacing.sm },
  roomName:     { fontSize:14, fontWeight:'800', color:Colors.text },
  metaRow:      { flexDirection:'row', alignItems:'center', gap:6, marginTop:4, flexWrap:'wrap' },
  floorBadge:   { width:22, height:22, borderRadius:6, alignItems:'center', justifyContent:'center' },
  floorBadgeTxt:{ fontSize:10, fontWeight:'900', color:'#fff' },
  floorLbl:     { fontSize:11, color:Colors.textSecondary },
  typePill:     { paddingHorizontal:7, paddingVertical:2, borderRadius:BorderRadius.full },
  typePillTxt:  { fontSize:9, fontWeight:'700' },
  savedAt:      { fontSize:10, color:Colors.textLight, marginTop:4 },
  actions:      { flexDirection:'column', gap:6, alignItems:'center', paddingVertical:Spacing.sm },
  routeBtn:     { flexDirection:'row', alignItems:'center', backgroundColor:Colors.primary, paddingHorizontal:10, paddingVertical:6, borderRadius:BorderRadius.md, gap:4 },
  routeBtnTxt:  { fontSize:11, fontWeight:'700', color:'#fff' },
  iconBtn:      { width:30, height:30, borderRadius:8, backgroundColor:Colors.primaryUltraLight, alignItems:'center', justifyContent:'center' },
  deleteBtn:    { width:30, height:30, borderRadius:8, backgroundColor:'#FFEBEE', alignItems:'center', justifyContent:'center' },
  empty:        { alignItems:'center', paddingTop:70, gap:Spacing.md, paddingHorizontal:Spacing.lg },
  emptyIcon:    { width:80, height:80, borderRadius:20, backgroundColor:Colors.background, alignItems:'center', justifyContent:'center' },
  emptyTitle:   { fontSize:18, fontWeight:'700', color:Colors.textSecondary },
  emptySub:     { fontSize:14, color:Colors.textLight, textAlign:'center', lineHeight:20 },
  exploreBtn:   { flexDirection:'row', alignItems:'center', backgroundColor:Colors.primary, paddingHorizontal:Spacing.lg, paddingVertical:12, borderRadius:BorderRadius.full, gap:8, marginTop:Spacing.sm },
  exploreBtnTxt:{ fontSize:14, fontWeight:'700', color:'#fff' },
  tip:          { flexDirection:'row', alignItems:'flex-start', backgroundColor:'#FFFBF0', borderRadius:BorderRadius.md, padding:Spacing.md, gap:Spacing.sm, borderWidth:1, borderColor:'#FFE082', marginTop:Spacing.sm },
  tipTxt:       { flex:1, fontSize:12, color:'#795548', lineHeight:18 },
});
