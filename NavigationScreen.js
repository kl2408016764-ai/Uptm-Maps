// src/screens/NavigationScreen.js
// Point-to-Point Navigation — uses ScrollView zoom (no reanimated/gesture-handler)
import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Image,
  ScrollView, Animated, Dimensions, Modal, FlatList,
  StatusBar, ActivityIndicator, TextInput,
} from 'react-native';
import Svg, { Line, Circle, Polygon, G, Defs, Marker } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Shadow } from '../constants/theme';
import {
  LOCAL_ROOMS, FLOOR_IMAGES, FLOOR_LABELS,
  FLOOR_ORDER, FLOOR_COLOR, TYPE_COLORS,
} from '../services/roomsData';
import { buildRoute, estimateTime, FLOOR_NAMES, FLOOR_SHORT } from '../services/navigationService';
import { getRooms } from '../services/firestoreService';

const { width: SW } = Dimensions.get('window');
const IMG_W = SW;
const IMG_H = SW / (968 / 653);

const TYPE_ICONS = {
  classroom:'class', lecture:'school', lab:'science',
  library:'local-library', faculty:'groups', office:'business',
  medical:'local-hospital', hall:'celebration', lounge:'weekend',
  meeting:'meeting-room', facility:'wc', lift:'elevator', store:'inventory',
};

export default function NavigationScreen({ navigation, route }) {
  const [rooms, setRooms]     = useState(LOCAL_ROOMS);
  const [startRoom, setStart] = useState(null);
  const [destRoom,  setDest]  = useState(null);
  const [navRoute,  setRoute] = useState(null);
  const [activeStep, setStep] = useState(0);
  const [pickerFor, setPicker]= useState(null);
  const [pickerQ, setPickerQ] = useState('');
  const blinkAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    getRooms().then(r => { if (r?.length) setRooms(r); }).catch(() => {});
  }, []);

  useEffect(() => {
    if (route.params?.destId && rooms.length) {
      const r = rooms.find(rm => rm.id === route.params.destId);
      if (r) setDest(r);
    }
  }, [route.params, rooms]);

  const findRoute = () => {
    if (!startRoom || !destRoom) return;
    if (startRoom.id === destRoom.id) { alert('Start and destination are the same room!'); return; }
    const r = buildRoute(startRoom, destRoom);
    setRoute(r); setStep(0); startBlink();
  };

  const startBlink = () => {
    blinkAnim.setValue(1);
    Animated.loop(
      Animated.sequence([
        Animated.timing(blinkAnim, { toValue: 0.2, duration: 500, useNativeDriver: true }),
        Animated.timing(blinkAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      ]),
      { iterations: 8 }
    ).start();
  };

  const swap = () => {
    const s = startRoom; setStart(destRoom); setDest(s); setRoute(null);
  };

  const curStep  = navRoute?.steps?.[activeStep];
  const totSteps = navRoute?.steps?.length ?? 0;

  const pickerRooms = rooms.filter(r => {
    if (!pickerQ.trim()) return true;
    const q = pickerQ.toLowerCase();
    return r.room_name.toLowerCase().includes(q) ||
      (FLOOR_LABELS[r.floor] || '').toLowerCase().includes(q) ||
      (r.type || '').toLowerCase().includes(q);
  });

  const selectPicker = (room) => {
    if (pickerFor === 'start') setStart(room); else setDest(room);
    setPicker(null); setPickerQ(''); setRoute(null);
  };

  return (
    <View style={s.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={['#003c8f', '#1565C0']} style={s.header} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
        <View style={s.hc1} /><View style={s.hc2} />
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
          <MaterialIcons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={s.headerTitle}>Point-to-Point Navigation</Text>
          <Text style={s.headerSub}>UPTM Campus Indoor Routing</Text>
        </View>
        {navRoute && (
          <TouchableOpacity style={s.resetBtn} onPress={() => { setRoute(null); setStep(0); }}>
            <MaterialIcons name="refresh" size={20} color="#fff" />
          </TouchableOpacity>
        )}
      </LinearGradient>

      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled" nestedScrollEnabled>

        {/* ── SELECTOR CARD ── */}
        <View style={s.selectorCard}>
          <Text style={s.selectorLbl}>
            <MaterialIcons name="radio-button-checked" size={13} color="#1565C0" /> Start Point
          </Text>
          <TouchableOpacity style={[s.dropdown, startRoom && s.dropdownFilled]}
            onPress={() => { setPicker('start'); setPickerQ(''); }}>
            <MaterialIcons name="location-on" size={18} color={startRoom ? '#1565C0' : Colors.textLight} />
            <Text style={[s.dropdownTxt, startRoom && s.dropdownTxtFilled]} numberOfLines={1}>
              {startRoom ? startRoom.room_name : 'Select start room...'}
            </Text>
            {startRoom
              ? <View style={[s.ftag, { backgroundColor: '#1565C0' }]}>
                  <Text style={s.ftagTxt}>
                    {startRoom.floor === 'ground' ? 'G' : startRoom.floor.replace('floor_', '')}
                  </Text>
                </View>
              : <MaterialIcons name="expand-more" size={20} color={Colors.textLight} />}
          </TouchableOpacity>

          <TouchableOpacity style={s.swapRow} onPress={swap} disabled={!startRoom && !destRoom}>
            <View style={s.swapLine} />
            <View style={[s.swapIcon, (!startRoom && !destRoom) && { opacity: 0.3 }]}>
              <MaterialIcons name="swap-vert" size={20} color="#fff" />
            </View>
            <View style={s.swapLine} />
          </TouchableOpacity>

          <Text style={s.selectorLbl}>
            <MaterialIcons name="place" size={13} color="#E53935" /> Destination
          </Text>
          <TouchableOpacity style={[s.dropdown, destRoom && s.dropdownFilledRed]}
            onPress={() => { setPicker('dest'); setPickerQ(''); }}>
            <MaterialIcons name="flag" size={18} color={destRoom ? '#E53935' : Colors.textLight} />
            <Text style={[s.dropdownTxt, destRoom && s.dropdownTxtRed]} numberOfLines={1}>
              {destRoom ? destRoom.room_name : 'Select destination...'}
            </Text>
            {destRoom
              ? <View style={[s.ftag, { backgroundColor: '#E53935' }]}>
                  <Text style={s.ftagTxt}>
                    {destRoom.floor === 'ground' ? 'G' : destRoom.floor.replace('floor_', '')}
                  </Text>
                </View>
              : <MaterialIcons name="expand-more" size={20} color={Colors.textLight} />}
          </TouchableOpacity>

          <TouchableOpacity
            style={[s.findBtn, (!startRoom || !destRoom) && s.findBtnOff]}
            onPress={findRoute} disabled={!startRoom || !destRoom} activeOpacity={0.85}>
            <LinearGradient
              colors={(!startRoom || !destRoom) ? ['#BDBDBD', '#9E9E9E'] : ['#1565C0', '#003c8f']}
              style={s.findBtnGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
              <MaterialIcons name="alt-route" size={20} color="#fff" />
              <Text style={s.findBtnTxt}>Find Route</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* ── ROUTE RESULT ── */}
        {navRoute && (
          <>
            {/* Summary */}
            <View style={s.summaryBar}>
              <LinearGradient
                colors={navRoute.type === 'cross_floor' ? ['#E65100', '#F57F17'] : ['#1565C0', '#1976D2']}
                style={s.summaryGrad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
                {[
                  { icon: navRoute.type === 'cross_floor' ? 'elevator' : 'straighten', label: navRoute.type === 'cross_floor' ? 'Multi-Floor' : 'Same Floor' },
                  { icon: 'schedule', label: `~${estimateTime(navRoute)} min` },
                  { icon: 'directions-walk', label: `${totSteps} steps` },
                ].map((it, i) => (
                  <React.Fragment key={i}>
                    {i > 0 && <View style={s.summaryDiv} />}
                    <View style={s.summaryItem}>
                      <MaterialIcons name={it.icon} size={16} color="#fff" />
                      <Text style={s.summaryTxt}>{it.label}</Text>
                    </View>
                  </React.Fragment>
                ))}
              </LinearGradient>
            </View>

            {/* Step dots */}
            <View style={s.stepsRow}>
              {navRoute.steps.map((st, i) => {
                const active = i === activeStep;
                const isLift = st.type === 'lift';
                const color  = isLift ? '#F9A825' : i === 0 ? '#1565C0' : '#E53935';
                return (
                  <React.Fragment key={i}>
                    <TouchableOpacity
                      style={[s.stepDot, active && { backgroundColor: color, borderColor: color }]}
                      onPress={() => setStep(i)}>
                      {isLift
                        ? <MaterialIcons name="elevator" size={12} color={active ? '#fff' : '#F9A825'} />
                        : <Text style={[s.stepDotTxt, active && { color: '#fff' }]}>{i + 1}</Text>}
                    </TouchableOpacity>
                    {i < totSteps - 1 && (
                      <View style={[s.stepConn, i < activeStep && { backgroundColor: '#1565C0' }]} />
                    )}
                  </React.Fragment>
                );
              })}
            </View>

            {/* LIFT instruction */}
            {curStep?.type === 'lift' && (
              <View style={s.liftCard}>
                <LinearGradient colors={['#E65100', '#FF6D00']} style={s.liftIcon}
                  start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }}>
                  <MaterialIcons name="elevator" size={34} color="#fff" />
                  <Text style={s.liftArrow}>{curStep.direction === 'up' ? '▲' : '▼'}</Text>
                </LinearGradient>
                <View style={{ flex: 1 }}>
                  <Text style={s.liftTitle}>{curStep.liftName}</Text>
                  <Text style={s.liftMsg}>{curStep.instruction}</Text>
                  <View style={s.liftFloors}>
                    <View style={s.liftChip}>
                      <Text style={s.liftChipTxt}>{FLOOR_SHORT[curStep.fromFloor]}</Text>
                    </View>
                    <MaterialIcons
                      name={curStep.direction === 'up' ? 'arrow-upward' : 'arrow-downward'}
                      size={16} color="#E65100" />
                    <View style={[s.liftChip, { backgroundColor: '#E65100' }]}>
                      <Text style={[s.liftChipTxt, { color: '#fff' }]}>{FLOOR_SHORT[curStep.toFloor]}</Text>
                    </View>
                  </View>
                </View>
              </View>
            )}

            {/* Floor plan with SVG route — ScrollView zoom */}
            {curStep?.floor && (
              <View style={s.mapSection}>
                <View style={s.mapHeader}>
                  <View style={[s.mapFloorBadge, { backgroundColor: FLOOR_COLOR[curStep.floor] || Colors.primary }]}>
                    <Text style={s.mapFloorBadgeT}>
                      {curStep.floor === 'ground' ? 'G' : curStep.floor.replace('floor_', '')}
                    </Text>
                  </View>
                  <Text style={s.mapFloorLabel}>{FLOOR_NAMES[curStep.floor]}</Text>
                </View>

                <View style={s.mapOuter}>
                  <ScrollView
                    style={{ flex: 1 }}
                    contentContainerStyle={{ alignItems: 'center' }}
                    maximumZoomScale={4}
                    minimumZoomScale={1}
                    bouncesZoom={true}
                    showsHorizontalScrollIndicator={false}
                    showsVerticalScrollIndicator={false}
                    centerContent={true}>
                    <View style={{ width: IMG_W, height: IMG_H }}>
                      {/* Floor image */}
                      <Image source={FLOOR_IMAGES[curStep.floor]}
                        style={{ width: IMG_W, height: IMG_H }} resizeMode="contain" />

                      {/* SVG route overlay */}
                      <Svg width={IMG_W} height={IMG_H} style={StyleSheet.absoluteFill} pointerEvents="none">
                        <Defs>
                          <Marker id="arrowBlue"   markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
                            <Polygon points="0,0 0,6 9,3" fill="#1565C0" opacity="0.9" />
                          </Marker>
                          <Marker id="arrowOrange" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
                            <Polygon points="0,0 0,6 9,3" fill="#F9A825" opacity="0.9" />
                          </Marker>
                        </Defs>

                        {curStep.segments.map((seg, i) => {
                          const x1 = (seg.x1 / 100) * IMG_W, y1 = (seg.y1 / 100) * IMG_H;
                          const x2 = (seg.x2 / 100) * IMG_W, y2 = (seg.y2 / 100) * IMG_H;
                          const isLift = curStep.type === 'walk_to_lift';
                          const clr   = isLift ? '#F9A825' : '#1565C0';
                          const arrow = isLift ? 'url(#arrowOrange)' : 'url(#arrowBlue)';
                          return (
                            <G key={i}>
                              <Line x1={x1} y1={y1} x2={x2} y2={y2}
                                stroke={clr} strokeWidth="9" strokeOpacity="0.12" strokeLinecap="round" />
                              <Line x1={x1} y1={y1} x2={x2} y2={y2}
                                stroke={clr} strokeWidth="3.5" strokeDasharray="12,7"
                                strokeLinecap="round" markerEnd={arrow} />
                            </G>
                          );
                        })}

                        {/* Start pin */}
                        {curStep.pinStart && (() => {
                          const cx = (curStep.pinStart.x / 100) * IMG_W;
                          const cy = (curStep.pinStart.y / 100) * IMG_H;
                          const c  = curStep.pinStart.color;
                          return (
                            <G>
                              <Circle cx={cx} cy={cy} r="16" fill={c} fillOpacity="0.18" />
                              <Circle cx={cx} cy={cy} r="8"  fill={c} stroke="white" strokeWidth="2.5" />
                              <Polygon points={`${cx},${cy - 22} ${cx - 6},${cy - 9} ${cx + 6},${cy - 9}`} fill={c} />
                            </G>
                          );
                        })()}

                        {/* Dest pin */}
                        {curStep.pinEnd && (() => {
                          const cx = (curStep.pinEnd.x / 100) * IMG_W;
                          const cy = (curStep.pinEnd.y / 100) * IMG_H;
                          const c  = curStep.pinEnd.color;
                          return (
                            <G>
                              <Circle cx={cx} cy={cy} r="22" fill={c} fillOpacity="0.12" />
                              <Circle cx={cx} cy={cy} r="14" fill={c} fillOpacity="0.22" />
                              <Circle cx={cx} cy={cy} r="8"  fill={c} stroke="white" strokeWidth="2.5" />
                              <Polygon points={`${cx},${cy - 26} ${cx - 7},${cy - 10} ${cx + 7},${cy - 10}`} fill={c} />
                            </G>
                          );
                        })()}
                      </Svg>

                      {/* Blinking label */}
                      {curStep.pinEnd && (
                        <Animated.View
                          style={[s.destLabel, {
                            left: (curStep.pinEnd.x / 100) * IMG_W - 55,
                            top:  (curStep.pinEnd.y / 100) * IMG_H + 16,
                            opacity: blinkAnim,
                          }]}
                          pointerEvents="none">
                          <View style={[s.destLabelBubble, { borderColor: curStep.pinEnd.color }]}>
                            <Text style={[s.destLabelTxt, { color: curStep.pinEnd.color }]} numberOfLines={2}>
                              {curStep.pinEnd.label}
                            </Text>
                          </View>
                        </Animated.View>
                      )}
                    </View>
                  </ScrollView>
                  <View style={s.zoomHint}>
                    <MaterialIcons name="zoom-in" size={12} color="rgba(255,255,255,0.4)" />
                    <Text style={s.zoomHintTxt}>Pinch to zoom · Drag to pan</Text>
                  </View>
                </View>

                {/* Instruction */}
                <View style={s.instrBar}>
                  <MaterialIcons name="directions-walk" size={18}
                    color={curStep.type === 'walk_to_lift' ? '#F9A825' : '#1565C0'} />
                  <Text style={s.instrTxt}>{curStep.instruction}</Text>
                </View>
              </View>
            )}

            {/* Prev / Next */}
            <View style={s.navRow}>
              <TouchableOpacity
                style={[s.navBtn, activeStep === 0 && s.navBtnOff]}
                onPress={() => { if (activeStep > 0) setStep(s => s - 1); }}
                disabled={activeStep === 0}>
                <MaterialIcons name="arrow-back" size={18}
                  color={activeStep > 0 ? Colors.primary : Colors.textLight} />
                <Text style={[s.navBtnTxt, activeStep === 0 && { color: Colors.textLight }]}>Previous</Text>
              </TouchableOpacity>
              <Text style={s.navCount}>{activeStep + 1} / {totSteps}</Text>
              <TouchableOpacity
                style={[s.navBtn, activeStep === totSteps - 1 && s.navBtnOff]}
                onPress={() => { if (activeStep < totSteps - 1) setStep(s => s + 1); }}
                disabled={activeStep === totSteps - 1}>
                <Text style={[s.navBtnTxt, activeStep === totSteps - 1 && { color: Colors.textLight }]}>Next</Text>
                <MaterialIcons name="arrow-forward" size={18}
                  color={activeStep < totSteps - 1 ? Colors.primary : Colors.textLight} />
              </TouchableOpacity>
            </View>

            {/* Full steps summary */}
            <View style={s.allSteps}>
              <Text style={s.allStepsTitle}>Route Summary</Text>
              {navRoute.steps.map((st, i) => {
                const isLift = st.type === 'lift';
                const color  = isLift ? '#F9A825' : i === 0 ? '#1565C0' : '#E53935';
                return (
                  <TouchableOpacity key={i} style={s.allStep} onPress={() => setStep(i)}>
                    <View style={[s.allStepCircle, { backgroundColor: color + '22', borderColor: color }]}>
                      <Text style={[s.allStepN, { color }]}>{i + 1}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={s.allStepTxt}>{st.instruction}</Text>
                      {st.floor && <Text style={s.allStepFloor}>{FLOOR_NAMES[st.floor]}</Text>}
                    </View>
                    <MaterialIcons name={isLift ? 'elevator' : 'directions-walk'} size={16} color={color} />
                  </TouchableOpacity>
                );
              })}
            </View>
          </>
        )}

        {/* Empty state */}
        {!navRoute && (
          <View style={s.empty}>
            <View style={s.emptyIcon}>
              <MaterialIcons name="alt-route" size={48} color={Colors.primary} />
            </View>
            <Text style={s.emptyTitle}>Find Your Way</Text>
            <Text style={s.emptySub}>
              Select a start point and destination above,{'\n'}then tap Find Route.
            </Text>
            <View style={s.features}>
              {[
                { icon: 'layers',    t: 'Multi-floor' },
                { icon: 'elevator',  t: 'Lift guide' },
                { icon: 'zoom-in',   t: 'Zoomable' },
              ].map((f, i) => (
                <View key={i} style={s.feature}>
                  <View style={s.featureI}>
                    <MaterialIcons name={f.icon} size={18} color={Colors.primary} />
                  </View>
                  <Text style={s.featureT}>{f.t}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
        <View style={{ height: 60 }} />
      </ScrollView>

      {/* Room Picker Modal */}
      <Modal visible={!!pickerFor} animationType="slide" presentationStyle="pageSheet"
        onRequestClose={() => setPicker(null)}>
        <View style={pm.container}>
          <LinearGradient
            colors={pickerFor === 'start' ? ['#1565C0', '#1976D2'] : ['#C62828', '#E53935']}
            style={pm.header} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}>
            <TouchableOpacity onPress={() => setPicker(null)} style={pm.closeBtn}>
              <MaterialIcons name="close" size={22} color="#fff" />
            </TouchableOpacity>
            <Text style={pm.title}>{pickerFor === 'start' ? 'Select Start Point' : 'Select Destination'}</Text>
            <Text style={pm.sub}>{pickerRooms.length} rooms</Text>
          </LinearGradient>

          <View style={pm.searchWrap}>
            <MaterialIcons name="search" size={20} color={Colors.textLight} />
            <TextInput style={pm.searchInput} placeholder="Search room name, type, floor..."
              value={pickerQ} onChangeText={setPickerQ} autoFocus
              placeholderTextColor={Colors.textLight} />
            {pickerQ.length > 0 && (
              <TouchableOpacity onPress={() => setPickerQ('')}>
                <MaterialIcons name="close" size={16} color={Colors.textLight} />
              </TouchableOpacity>
            )}
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {FLOOR_ORDER.map(floorId => {
              const floorRooms = pickerRooms.filter(r =>
                r.floor === floorId &&
                (pickerFor === 'start' ? r.id !== destRoom?.id : r.id !== startRoom?.id));
              if (!floorRooms.length) return null;
              return (
                <View key={floorId}>
                  <View style={pm.secHeader}>
                    <View style={[pm.secBadge, { backgroundColor: FLOOR_COLOR[floorId] || Colors.primary }]}>
                      <Text style={pm.secBadgeTxt}>
                        {floorId === 'ground' ? 'G' : floorId.replace('floor_', '')}
                      </Text>
                    </View>
                    <Text style={pm.secTitle}>{FLOOR_LABELS[floorId]}</Text>
                    <Text style={pm.secCount}>{floorRooms.length}</Text>
                  </View>
                  {floorRooms.map(room => {
                    const color = TYPE_COLORS[room.type] || Colors.primary;
                    return (
                      <TouchableOpacity key={room.id} style={pm.row}
                        onPress={() => selectPicker(room)} activeOpacity={0.75}>
                        <View style={[pm.rowIcon, { backgroundColor: color + '18' }]}>
                          <MaterialIcons name={TYPE_ICONS[room.type] || 'place'} size={20} color={color} />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={pm.rowName}>{room.room_name}</Text>
                          <Text style={pm.rowFloor}>{FLOOR_LABELS[room.floor]}</Text>
                        </View>
                        <View style={[pm.typeTag, { backgroundColor: color + '18' }]}>
                          <Text style={[pm.typeTagTxt, { color }]}>{room.type}</Text>
                        </View>
                        <MaterialIcons name="chevron-right" size={18} color={Colors.textLight} />
                      </TouchableOpacity>
                    );
                  })}
                </View>
              );
            })}
            {pickerRooms.length === 0 && (
              <View style={{ alignItems: 'center', paddingTop: 60, gap: 10 }}>
                <MaterialIcons name="search-off" size={50} color={Colors.border} />
                <Text style={{ fontSize: 14, color: Colors.textSecondary }}>No rooms found</Text>
              </View>
            )}
            <View style={{ height: 40 }} />
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  container:    { flex: 1, backgroundColor: Colors.background },
  header:       { flexDirection: 'row', alignItems: 'center', paddingTop: 54, paddingBottom: Spacing.md, paddingHorizontal: Spacing.md, gap: Spacing.sm, overflow: 'hidden' },
  hc1: { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(255,255,255,0.05)', top: -80, right: -60 },
  hc2: { position: 'absolute', width: 130, height: 130, borderRadius: 65,  backgroundColor: 'rgba(255,255,255,0.05)', bottom: -50, left: -30 },
  backBtn:      { width: 38, height: 38, borderRadius: 11, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  headerTitle:  { fontSize: 16, fontWeight: '800', color: '#fff' },
  headerSub:    { fontSize: 11, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  resetBtn:     { width: 36, height: 36, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
  selectorCard: { backgroundColor: '#fff', margin: Spacing.md, borderRadius: BorderRadius.xl, padding: Spacing.md, ...Shadow.medium },
  selectorLbl:  { fontSize: 11, fontWeight: '700', color: Colors.textSecondary, marginBottom: 7, textTransform: 'uppercase', letterSpacing: 0.5 },
  dropdown:     { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.background, borderRadius: BorderRadius.md, borderWidth: 1.5, borderColor: Colors.border, paddingHorizontal: Spacing.md, height: 52, gap: Spacing.sm },
  dropdownFilled:    { borderColor: '#1565C0', backgroundColor: '#E3F2FD' },
  dropdownFilledRed: { borderColor: '#E53935', backgroundColor: '#FFEBEE' },
  dropdownTxt:       { flex: 1, fontSize: 14, color: Colors.textLight },
  dropdownTxtFilled: { color: '#1565C0', fontWeight: '700' },
  dropdownTxtRed:    { color: '#E53935', fontWeight: '700' },
  ftag:    { width: 26, height: 26, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
  ftagTxt: { fontSize: 11, fontWeight: '900', color: '#fff' },
  swapRow: { flexDirection: 'row', alignItems: 'center', marginVertical: Spacing.sm, gap: 8 },
  swapLine:{ flex: 1, height: 1, backgroundColor: Colors.border },
  swapIcon:{ width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center', ...Shadow.small },
  findBtn: { borderRadius: BorderRadius.lg, overflow: 'hidden', marginTop: Spacing.md },
  findBtnOff: {},
  findBtnGrad: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 54, gap: 10 },
  findBtnTxt:  { fontSize: 16, fontWeight: '800', color: '#fff' },
  summaryBar:  { marginHorizontal: Spacing.md, marginBottom: Spacing.sm, borderRadius: BorderRadius.lg, overflow: 'hidden', ...Shadow.small },
  summaryGrad: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: Spacing.md },
  summaryItem: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  summaryTxt:  { fontSize: 12, fontWeight: '700', color: '#fff' },
  summaryDiv:  { width: 1, height: 20, backgroundColor: 'rgba(255,255,255,0.3)' },
  stepsRow:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: Spacing.md, marginBottom: Spacing.sm },
  stepDot:     { width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: Colors.border, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  stepDotTxt:  { fontSize: 12, fontWeight: '800', color: Colors.textSecondary },
  stepConn:    { flex: 1, height: 2, backgroundColor: Colors.border, maxWidth: 40 },
  liftCard:    { flexDirection: 'row', backgroundColor: '#FFF3E0', borderRadius: BorderRadius.xl, margin: Spacing.md, marginTop: 0, padding: Spacing.md, gap: Spacing.md, borderWidth: 1.5, borderColor: '#FFE0B2', ...Shadow.small },
  liftIcon:    { width: 70, borderRadius: BorderRadius.lg, alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 8 },
  liftArrow:   { fontSize: 18, fontWeight: '900', color: '#fff' },
  liftTitle:   { fontSize: 14, fontWeight: '800', color: '#E65100', marginBottom: 4 },
  liftMsg:     { fontSize: 13, color: '#BF360C', lineHeight: 20, marginBottom: 8 },
  liftFloors:  { flexDirection: 'row', alignItems: 'center', gap: 8 },
  liftChip:    { paddingHorizontal: 10, paddingVertical: 4, borderRadius: BorderRadius.full, backgroundColor: '#FFE0B2' },
  liftChipTxt: { fontSize: 11, fontWeight: '700', color: '#E65100' },
  mapSection:  { marginHorizontal: Spacing.md, marginBottom: Spacing.sm, borderRadius: BorderRadius.xl, overflow: 'hidden', ...Shadow.medium },
  mapHeader:   { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', paddingHorizontal: Spacing.md, paddingVertical: 10, gap: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.border },
  mapFloorBadge:{ width: 34, height: 34, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  mapFloorBadgeT:{ fontSize: 17, fontWeight: '900', color: '#fff' },
  mapFloorLabel: { flex: 1, fontSize: 13, fontWeight: '700', color: Colors.text },
  mapOuter:    { height: IMG_H, overflow: 'hidden', backgroundColor: '#1A2340' },
  destLabel:   { position: 'absolute', alignItems: 'center', width: 110 },
  destLabelBubble: { backgroundColor: 'rgba(255,255,255,0.95)', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, borderWidth: 1.5, maxWidth: 110, ...Shadow.small },
  destLabelTxt:{ fontSize: 9, fontWeight: '800', textAlign: 'center', lineHeight: 12 },
  zoomHint:    { position: 'absolute', bottom: 6, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
  zoomHintTxt: { fontSize: 9, color: 'rgba(255,255,255,0.4)' },
  instrBar:    { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', paddingHorizontal: Spacing.md, paddingVertical: 12, gap: Spacing.sm, borderTopWidth: 1, borderTopColor: Colors.border },
  instrTxt:    { flex: 1, fontSize: 13, fontWeight: '600', color: Colors.text, lineHeight: 18 },
  navRow:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginHorizontal: Spacing.md, marginBottom: Spacing.sm, backgroundColor: '#fff', borderRadius: BorderRadius.lg, paddingHorizontal: Spacing.md, paddingVertical: 12, ...Shadow.small },
  navBtn:      { flexDirection: 'row', alignItems: 'center', gap: 4 },
  navBtnOff:   { opacity: 0.35 },
  navBtnTxt:   { fontSize: 14, fontWeight: '700', color: Colors.primary },
  navCount:    { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
  allSteps:    { backgroundColor: '#fff', borderRadius: BorderRadius.xl, margin: Spacing.md, marginTop: 0, padding: Spacing.md, ...Shadow.small },
  allStepsTitle:{ fontSize: 14, fontWeight: '800', color: Colors.text, marginBottom: Spacing.md },
  allStep:     { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: Colors.border },
  allStepCircle:{ width: 28, height: 28, borderRadius: 14, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  allStepN:    { fontSize: 11, fontWeight: '800' },
  allStepTxt:  { fontSize: 13, fontWeight: '600', color: Colors.text, lineHeight: 18 },
  allStepFloor:{ fontSize: 11, color: Colors.textSecondary, marginTop: 2 },
  empty:       { alignItems: 'center', paddingHorizontal: Spacing.xl, paddingTop: Spacing.xl },
  emptyIcon:   { width: 100, height: 100, borderRadius: 50, backgroundColor: Colors.primaryUltraLight, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.md },
  emptyTitle:  { fontSize: 22, fontWeight: '800', color: Colors.text, marginBottom: 8 },
  emptySub:    { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', lineHeight: 22, marginBottom: Spacing.xl },
  features:    { flexDirection: 'row', gap: Spacing.md, justifyContent: 'center' },
  feature:     { alignItems: 'center', gap: 6 },
  featureI:    { width: 44, height: 44, borderRadius: 12, backgroundColor: Colors.primaryUltraLight, alignItems: 'center', justifyContent: 'center' },
  featureT:    { fontSize: 10, color: Colors.textSecondary, fontWeight: '600', textAlign: 'center' },
});

const pm = StyleSheet.create({
  container:   { flex: 1, backgroundColor: Colors.background },
  header:      { paddingTop: Spacing.lg, paddingBottom: Spacing.md, paddingHorizontal: Spacing.md },
  closeBtn:    { width: 36, height: 36, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.sm },
  title:       { fontSize: 22, fontWeight: '800', color: '#fff' },
  sub:         { fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 3 },
  searchWrap:  { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', margin: Spacing.md, marginTop: 0, borderRadius: BorderRadius.lg, paddingHorizontal: Spacing.md, height: 50, gap: 8, ...Shadow.small },
  searchInput: { flex: 1, fontSize: 15, color: Colors.text },
  secHeader:   { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.md, paddingVertical: 8, backgroundColor: Colors.background, gap: Spacing.sm },
  secBadge:    { width: 28, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  secBadgeTxt: { fontSize: 12, fontWeight: '900', color: '#fff' },
  secTitle:    { flex: 1, fontSize: 13, fontWeight: '800', color: Colors.text },
  secCount:    { fontSize: 11, color: Colors.textLight },
  row:         { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', paddingHorizontal: Spacing.md, paddingVertical: Spacing.md, gap: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.border },
  rowIcon:     { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  rowName:     { fontSize: 14, fontWeight: '700', color: Colors.text },
  rowFloor:    { fontSize: 11, color: Colors.textSecondary, marginTop: 2 },
  typeTag:     { paddingHorizontal: 8, paddingVertical: 3, borderRadius: BorderRadius.full },
  typeTagTxt:  { fontSize: 9, fontWeight: '700' },
});
