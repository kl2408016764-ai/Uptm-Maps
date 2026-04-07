// src/screens/FloorPlansScreen.js
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Image, ScrollView, Dimensions, StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Shadow } from '../constants/theme';
import { FLOOR_IMAGES, FLOOR_LABELS, FLOOR_ORDER, FLOOR_COLOR, LOCAL_ROOMS } from '../services/roomsData';

const { width: SW } = Dimensions.get('window');
const IMG_W = SW - Spacing.md * 2;
const IMG_H = IMG_W / (960 / 580);

export default function FloorPlansScreen({ navigation }) {
  const [activeFloor, setActiveFloor] = useState('ground');

  const roomCount = LOCAL_ROOMS.filter(r => r.floor === activeFloor).length;

  return (
    <View style={s.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={['#0277BD', '#0288D1']} style={s.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
          <MaterialIcons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={s.headerTitle}>Floor Plans</Text>
          <Text style={s.headerSub}>UPTM Main Building — All 6 Levels</Text>
        </View>
        <TouchableOpacity style={s.mapBtn} onPress={() => navigation.navigate('Maps')}>
          <MaterialIcons name="map" size={18} color="#fff" />
          <Text style={s.mapBtnTxt}>Interactive Map</Text>
        </TouchableOpacity>
      </LinearGradient>

      {/* Floor Selector */}
      <View style={s.selectorWrap}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.selectorContent}>
          {FLOOR_ORDER.map(f => {
            const active = activeFloor === f;
            const fc = FLOOR_COLOR[f] || Colors.primary;
            return (
              <TouchableOpacity key={f}
                style={[s.floorBtn, active && { backgroundColor: fc, borderColor: fc }]}
                onPress={() => setActiveFloor(f)}>
                <Text style={[s.floorBtnNum, active && { color: '#fff' }]}>
                  {f === 'ground' ? 'G' : f.replace('floor_', '')}
                </Text>
                <Text style={[s.floorBtnLbl, active && { color: 'rgba(255,255,255,0.85)' }]}>
                  {f === 'ground' ? 'Ground' : `Tkt ${f.replace('floor_', '')}`}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: Spacing.md }}>
        {/* Floor info bar */}
        <View style={s.infoBar}>
          <View style={[s.floorBadge, { backgroundColor: FLOOR_COLOR[activeFloor] || Colors.primary }]}>
            <Text style={s.floorBadgeTxt}>
              {activeFloor === 'ground' ? 'G' : activeFloor.replace('floor_', '')}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.floorName}>{FLOOR_LABELS[activeFloor]}</Text>
            <Text style={s.floorRoomCount}>{roomCount} rooms on this floor</Text>
          </View>
          <TouchableOpacity style={s.navigateBtn}
            onPress={() => navigation.navigate('Maps', { floor: activeFloor })}>
            <MaterialIcons name="alt-route" size={14} color={Colors.primary} />
            <Text style={s.navigateBtnTxt}>Navigate</Text>
          </TouchableOpacity>
        </View>

        {/* Zoomable floor plan */}
        <View style={s.mapCard}>
          <ScrollView
            style={{ height: IMG_H + Spacing.md * 2 }}
            contentContainerStyle={s.mapScrollContent}
            maximumZoomScale={5}
            minimumZoomScale={1}
            bouncesZoom
            showsHorizontalScrollIndicator={false}
            showsVerticalScrollIndicator={false}
            centerContent>
            <Image
              source={FLOOR_IMAGES[activeFloor]}
              style={{ width: IMG_W, height: IMG_H }}
              resizeMode="contain"
            />
          </ScrollView>
          <View style={s.zoomHint}>
            <MaterialIcons name="zoom-in" size={12} color="rgba(255,255,255,0.5)" />
            <Text style={s.zoomHintTxt}>Pinch to zoom · Drag to pan</Text>
          </View>
        </View>

        {/* Room list for this floor */}
        <Text style={s.sectionTitle}>Rooms on this floor</Text>
        <View style={s.roomList}>
          {LOCAL_ROOMS.filter(r => r.floor === activeFloor).map((room, i, arr) => (
            <TouchableOpacity key={room.id}
              style={[s.roomRow, i < arr.length - 1 && s.roomRowBorder]}
              onPress={() => navigation.navigate('Maps', { roomId: room.id })}
              activeOpacity={0.75}>
              <View style={[s.roomTypeIcon, { backgroundColor: (Colors.primary) + '18' }]}>
                <MaterialIcons name="place" size={16} color={Colors.primary} />
              </View>
              <Text style={s.roomName}>{room.room_name}</Text>
              <View style={s.roomTypeBadge}>
                <Text style={s.roomTypeTxt}>{room.type}</Text>
              </View>
              <MaterialIcons name="chevron-right" size={16} color={Colors.textLight} />
            </TouchableOpacity>
          ))}
        </View>
        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  container:       { flex: 1, backgroundColor: Colors.background },
  header:          { flexDirection: 'row', alignItems: 'center', paddingTop: 54, paddingBottom: Spacing.md, paddingHorizontal: Spacing.md, gap: Spacing.sm },
  backBtn:         { width: 38, height: 38, borderRadius: 11, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  headerTitle:     { fontSize: 20, fontWeight: '800', color: '#fff' },
  headerSub:       { fontSize: 11, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  mapBtn:          { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: Spacing.sm, paddingVertical: 7, borderRadius: BorderRadius.full },
  mapBtnTxt:       { fontSize: 11, fontWeight: '700', color: '#fff' },
  selectorWrap:    { backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: Colors.border },
  selectorContent: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm, gap: Spacing.sm },
  floorBtn:        { alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: BorderRadius.md, backgroundColor: Colors.background, borderWidth: 1.5, borderColor: Colors.border, minWidth: 56 },
  floorBtnNum:     { fontSize: 18, fontWeight: '900', color: Colors.textSecondary },
  floorBtnLbl:     { fontSize: 9, color: Colors.textLight, marginTop: 1 },
  infoBar:         { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: BorderRadius.lg, padding: Spacing.md, gap: Spacing.sm, marginBottom: Spacing.md, ...Shadow.small },
  floorBadge:      { width: 40, height: 40, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  floorBadgeTxt:   { fontSize: 18, fontWeight: '900', color: '#fff' },
  floorName:       { fontSize: 15, fontWeight: '800', color: Colors.text },
  floorRoomCount:  { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  navigateBtn:     { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: Colors.primaryUltraLight, paddingHorizontal: Spacing.md, paddingVertical: 8, borderRadius: BorderRadius.full },
  navigateBtnTxt:  { fontSize: 12, fontWeight: '700', color: Colors.primary },
  mapCard:         { backgroundColor: '#1A2340', borderRadius: BorderRadius.xl, overflow: 'hidden', marginBottom: Spacing.md, ...Shadow.medium, position: 'relative' },
  mapScrollContent:{ alignItems: 'center', justifyContent: 'center', padding: Spacing.sm },
  zoomHint:        { position: 'absolute', bottom: 8, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
  zoomHintTxt:     { fontSize: 9, color: 'rgba(255,255,255,0.4)' },
  sectionTitle:    { fontSize: 15, fontWeight: '800', color: Colors.text, marginBottom: Spacing.sm },
  roomList:        { backgroundColor: '#fff', borderRadius: BorderRadius.lg, overflow: 'hidden', ...Shadow.small },
  roomRow:         { flexDirection: 'row', alignItems: 'center', padding: Spacing.md, gap: Spacing.sm },
  roomRowBorder:   { borderBottomWidth: 1, borderBottomColor: Colors.border },
  roomTypeIcon:    { width: 32, height: 32, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  roomName:        { flex: 1, fontSize: 14, fontWeight: '600', color: Colors.text },
  roomTypeBadge:   { backgroundColor: Colors.primaryUltraLight, paddingHorizontal: 8, paddingVertical: 3, borderRadius: BorderRadius.full },
  roomTypeTxt:     { fontSize: 9, fontWeight: '700', color: Colors.primary },
});
