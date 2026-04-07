// src/screens/NavigationHistoryScreen.js
import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  StatusBar, Alert, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Shadow } from '../constants/theme';
import { FLOOR_COLOR, TYPE_COLORS } from '../services/roomsData';
import { getHistory, clearHistory } from '../services/firestoreService';
import { useAuth } from '../services/AuthContext';

const TYPE_ICONS = {
  classroom:'class', lecture:'school', lab:'science',
  library:'local-library', faculty:'groups', office:'business',
  medical:'local-hospital', hall:'celebration', lounge:'weekend',
  meeting:'meeting-room', facility:'wc', lift:'elevator', store:'inventory',
};

const fmtTimestamp = (ts) => {
  if (!ts) return '';
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  const now  = new Date();
  const diff = now - d;
  const mins  = Math.floor(diff / 60000);
  const hrs   = Math.floor(mins / 60);
  const days  = Math.floor(hrs  / 24);
  if (mins < 1)   return 'Just now';
  if (mins < 60)  return `${mins} min ago`;
  if (hrs  < 24)  return `${hrs}h ago · ${d.toLocaleTimeString('en-MY', { hour:'2-digit', minute:'2-digit' })}`;
  if (days === 1) return `Yesterday · ${d.toLocaleTimeString('en-MY', { hour:'2-digit', minute:'2-digit' })}`;
  return `${d.toLocaleDateString('en-MY', { day:'numeric', month:'short' })} · ${d.toLocaleTimeString('en-MY', { hour:'2-digit', minute:'2-digit' })}`;
};

export default function NavigationHistoryScreen({ navigation }) {
  const { user } = useAuth();
  const uid = user?.uid;

  const [history, setHistory]   = useState([]);
  const [loading, setLoading]   = useState(true);

  const load = useCallback(async () => {
    if (!uid) { setLoading(false); return; }
    setLoading(true);
    const data = await getHistory(uid, 30);
    setHistory(data);
    setLoading(false);
  }, [uid]);

  useEffect(() => { load(); }, [load]);

  const handleClear = () => {
    Alert.alert('Clear History', 'Remove all recent searches?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear All', style: 'destructive',
        onPress: async () => {
          setHistory([]);
          await clearHistory(uid);
        },
      },
    ]);
  };

  return (
    <View style={s.container}>
      <StatusBar barStyle="light-content"/>
      <LinearGradient colors={['#E65100','#F57C00']} style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
          <MaterialIcons name="arrow-back" size={22} color="#fff"/>
        </TouchableOpacity>
        <View style={{flex:1}}>
          <Text style={s.headerTitle}>Navigation History</Text>
          <Text style={s.headerSub}>
            {loading ? 'Loading…' : `${history.length} recent search${history.length !== 1 ? 'es' : ''}`}
          </Text>
        </View>
        {history.length > 0 && !loading && (
          <TouchableOpacity style={s.clearBtn} onPress={handleClear}>
            <MaterialIcons name="delete-sweep" size={22} color="rgba(255,255,255,0.85)"/>
          </TouchableOpacity>
        )}
      </LinearGradient>

      {loading ? (
        <View style={s.loader}>
          <ActivityIndicator color={Colors.primary} size="large"/>
          <Text style={s.loaderTxt}>Loading history…</Text>
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={item => item.id}
          contentContainerStyle={{ padding: Spacing.md, gap: Spacing.sm, paddingBottom: 50 }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={s.empty}>
              <View style={s.emptyIcon}>
                <MaterialIcons name="history" size={48} color={Colors.border}/>
              </View>
              <Text style={s.emptyTitle}>No History Yet</Text>
              <Text style={s.emptySub}>
                Every time you search for or navigate to a room, it will appear here.
              </Text>
              <TouchableOpacity
                style={s.navBtn}
                onPress={() => navigation.navigate('Maps')}>
                <MaterialIcons name="alt-route" size={16} color="#fff"/>
                <Text style={s.navBtnTxt}>Start Navigating</Text>
              </TouchableOpacity>
            </View>
          }
          renderItem={({ item }) => {
            const color      = TYPE_COLORS[item.type] || Colors.primary;
            const floorColor = FLOOR_COLOR[item.floor] || Colors.primary;
            return (
              <TouchableOpacity
                style={s.card}
                activeOpacity={0.82}
                onPress={() => navigation.navigate('Maps', { roomId: item.roomId })}>
                {/* Floor colour strip */}
                <View style={[s.floorDot, { backgroundColor: floorColor }]}>
                  <Text style={s.floorDotTxt}>
                    {item.floor === 'ground' ? 'G' : (item.floor || '').replace('floor_', '')}
                  </Text>
                </View>

                <View style={[s.typeIcon, { backgroundColor: color + '18' }]}>
                  <MaterialIcons name={TYPE_ICONS[item.type] || 'place'} size={18} color={color}/>
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={s.roomName} numberOfLines={1}>{item.roomName}</Text>
                  <View style={s.metaRow}>
                    <MaterialIcons name="access-time" size={11} color={Colors.textLight}/>
                    <Text style={s.metaTxt}>{fmtTimestamp(item.timestamp)}</Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={s.routeBtn}
                  onPress={() => navigation.navigate('Maps', { roomId: item.roomId, tab: 'route' })}>
                  <MaterialIcons name="alt-route" size={16} color={Colors.primary}/>
                </TouchableOpacity>
              </TouchableOpacity>
            );
          }}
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
  clearBtn:     { width:38, height:38, borderRadius:11, backgroundColor:'rgba(255,255,255,0.18)', alignItems:'center', justifyContent:'center' },
  loader:       { flex:1, alignItems:'center', justifyContent:'center', gap:12 },
  loaderTxt:    { fontSize:14, color:Colors.textSecondary },
  card:         { flexDirection:'row', backgroundColor:'#fff', borderRadius:BorderRadius.lg, padding:Spacing.md, gap:Spacing.sm, alignItems:'center', ...Shadow.small },
  floorDot:     { width:30, height:30, borderRadius:9, alignItems:'center', justifyContent:'center' },
  floorDotTxt:  { fontSize:12, fontWeight:'900', color:'#fff' },
  typeIcon:     { width:36, height:36, borderRadius:10, alignItems:'center', justifyContent:'center' },
  roomName:     { fontSize:14, fontWeight:'700', color:Colors.text },
  metaRow:      { flexDirection:'row', alignItems:'center', gap:4, marginTop:4 },
  metaTxt:      { fontSize:11, color:Colors.textSecondary },
  routeBtn:     { width:36, height:36, borderRadius:10, backgroundColor:Colors.primaryUltraLight, alignItems:'center', justifyContent:'center' },
  empty:        { alignItems:'center', paddingTop:70, gap:Spacing.md, paddingHorizontal:Spacing.lg },
  emptyIcon:    { width:80, height:80, borderRadius:20, backgroundColor:Colors.background, alignItems:'center', justifyContent:'center' },
  emptyTitle:   { fontSize:18, fontWeight:'700', color:Colors.textSecondary },
  emptySub:     { fontSize:14, color:Colors.textLight, textAlign:'center', lineHeight:20 },
  navBtn:       { flexDirection:'row', alignItems:'center', backgroundColor:Colors.primary, paddingHorizontal:Spacing.lg, paddingVertical:12, borderRadius:BorderRadius.full, gap:8, marginTop:Spacing.sm },
  navBtnTxt:    { fontSize:14, fontWeight:'700', color:'#fff' },
});
