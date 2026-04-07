// src/navigation/AppNavigator.js — 4-role navigation: student | lecturer | admin | guest
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Shadow } from '../constants/theme';
import { useAuth } from '../services/AuthContext';

// ── Shared screens ────────────────────────────────────────────────────────────
import LoginScreen             from '../screens/LoginScreen';
import MapsScreen              from '../screens/MapsScreen';
import SearchScreen            from '../screens/SearchScreen';
import ExploreScreen           from '../screens/ExploreScreen';
import FloorPlansScreen        from '../screens/FloorPlansScreen';
import NotificationsScreen     from '../screens/NotificationsScreen';
import SavedLocationsScreen    from '../screens/SavedLocationsScreen';
import NavigationHistoryScreen from '../screens/NavigationHistoryScreen';

// ── Student screens ───────────────────────────────────────────────────────────
import HomeScreen              from '../screens/HomeScreen';
import ScheduleScreen          from '../screens/ScheduleScreen';
import ProfileScreen           from '../screens/ProfileScreen';

// ── Lecturer screens ──────────────────────────────────────────────────────────
import LecturerHomeScreen      from '../screens/lecturer/LecturerHomeScreen';
import LecturerScheduleScreen  from '../screens/lecturer/LecturerScheduleScreen';
import LecturerProfileScreen   from '../screens/lecturer/LecturerProfileScreen';

// ── Admin screens ─────────────────────────────────────────────────────────────
import AdminDashboard          from '../screens/admin/AdminDashboard';
import AdminRooms              from '../screens/admin/AdminRooms';
import AdminUsers              from '../screens/admin/AdminUsers';
import AdminAnnouncements      from '../screens/admin/AdminAnnouncements';
import AdminSchedules          from '../screens/admin/AdminSchedules';
import AdminSeed               from '../screens/admin/AdminSeed';

const Tab   = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// ─────────────────────────────────────────────────────────────────────────────
// Shared sub-stacks (used by student, lecturer, guest)
// ─────────────────────────────────────────────────────────────────────────────
function MapsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MapsMain"  component={MapsScreen} />
    </Stack.Navigator>
  );
}

function ExploreStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ExploreMain" component={ExploreScreen} />
      <Stack.Screen name="Maps"        component={MapsScreen} />
    </Stack.Navigator>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// STUDENT TABS  (Home · Map · Explore · Schedule · Profile)  — 5 tabs
// ─────────────────────────────────────────────────────────────────────────────
function StudentHomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HomeDash"      component={HomeScreen} />
      <Stack.Screen name="Search"        component={SearchScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen name="NavHistory"    component={NavigationHistoryScreen} />
      <Stack.Screen name="Maps"          component={MapsScreen} />
    </Stack.Navigator>
  );
}

function StudentScheduleStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ScheduleMain" component={ScheduleScreen} />
      <Stack.Screen name="Maps"         component={MapsScreen} />
    </Stack.Navigator>
  );
}

function StudentProfileStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ProfileMain"      component={ProfileScreen} />
      <Stack.Screen name="Notifications"    component={NotificationsScreen} />
      <Stack.Screen name="SavedLocations"   component={SavedLocationsScreen} />
      <Stack.Screen name="NavHistory"       component={NavigationHistoryScreen} />
      <Stack.Screen name="FloorPlans"       component={FloorPlansScreen} />
      <Stack.Screen name="Maps"             component={MapsScreen} />
      <Stack.Screen name="Navigate"         component={MapsScreen} />
      <Stack.Screen name="Schedule"         component={ScheduleScreen} />
    </Stack.Navigator>
  );
}

function StudentTabs() {
  return (
    <Tab.Navigator screenOptions={({ route }) => ({
      headerShown: false,
      tabBarStyle: st.tabBar,
      tabBarActiveTintColor:   Colors.primary,
      tabBarInactiveTintColor: Colors.textLight,
      tabBarLabelStyle: st.tabLabel,
      tabBarItemStyle:  st.tabItem,
      tabBarIcon: ({ focused, color }) => {
        const icons = { Home:'home', Maps:'map', Explore:'explore', Schedule:'event', Profile:'person' };
        return (
          <View style={[st.tabIconWrap, focused && st.tabIconActive]}>
            <MaterialIcons name={icons[route.name] || 'circle'} size={22} color={color} />
          </View>
        );
      },
    })}>
      <Tab.Screen name="Home"     component={StudentHomeStack}     options={{ tabBarLabel: 'Home' }} />
      <Tab.Screen name="Maps"     component={MapsStack}            options={{ tabBarLabel: 'Map' }} />
      <Tab.Screen name="Explore"  component={ExploreStack}         options={{ tabBarLabel: 'Explore' }} />
      <Tab.Screen name="Schedule" component={StudentScheduleStack}  options={{ tabBarLabel: 'Schedule' }} />
      <Tab.Screen name="Profile"  component={StudentProfileStack}   options={{ tabBarLabel: 'Profile' }} />
    </Tab.Navigator>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// LECTURER TABS  (Home · Map · Schedule · Profile)  — 4 tabs
// ─────────────────────────────────────────────────────────────────────────────
function LecturerHomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="LecturerHomeDash"   component={LecturerHomeScreen} />
      <Stack.Screen name="Notifications"      component={NotificationsScreen} />
      <Stack.Screen name="LecturerSchedule"   component={LecturerScheduleScreen} />
      <Stack.Screen name="Maps"               component={MapsScreen} />
    </Stack.Navigator>
  );
}

function LecturerScheduleStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="LecturerScheduleMain" component={LecturerScheduleScreen} />
      <Stack.Screen name="Maps"                 component={MapsScreen} />
    </Stack.Navigator>
  );
}

function LecturerProfileStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="LecturerProfileMain" component={LecturerProfileScreen} />
      <Stack.Screen name="LecturerSchedule"    component={LecturerScheduleScreen} />
      <Stack.Screen name="Notifications"       component={NotificationsScreen} />
      <Stack.Screen name="SavedLocations"      component={SavedLocationsScreen} />
      <Stack.Screen name="FloorPlans"          component={FloorPlansScreen} />
      <Stack.Screen name="Maps"                component={MapsScreen} />
      <Stack.Screen name="Navigate"            component={MapsScreen} />
    </Stack.Navigator>
  );
}

function LecturerTabs() {
  return (
    <Tab.Navigator screenOptions={({ route }) => ({
      headerShown: false,
      tabBarStyle: [st.tabBar, { borderTopColor: '#2E7D32' }],
      tabBarActiveTintColor:   '#2E7D32',
      tabBarInactiveTintColor: Colors.textLight,
      tabBarLabelStyle: st.tabLabel,
      tabBarItemStyle:  st.tabItem,
      tabBarIcon: ({ focused, color }) => {
        const icons = { LHome:'home', LMaps:'map', LSchedule:'event', LProfile:'person' };
        return (
          <View style={[st.tabIconWrap, focused && { backgroundColor: '#E8F5E9' }]}>
            <MaterialIcons name={icons[route.name] || 'circle'} size={22} color={color} />
          </View>
        );
      },
    })}>
      <Tab.Screen name="LHome"     component={LecturerHomeStack}     options={{ tabBarLabel: 'Home' }} />
      <Tab.Screen name="LMaps"     component={MapsStack}             options={{ tabBarLabel: 'Map' }} />
      <Tab.Screen name="LSchedule" component={LecturerScheduleStack} options={{ tabBarLabel: 'Schedule' }} />
      <Tab.Screen name="LProfile"  component={LecturerProfileStack}  options={{ tabBarLabel: 'Profile' }} />
    </Tab.Navigator>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// GUEST TABS  (Map · Explore) — 2 tabs + Profile shows login prompt
// Schedule tab is hidden. Profile shows a "Please login" message.
// ─────────────────────────────────────────────────────────────────────────────
function GuestProfileScreen({ navigation }) {
  const { logout } = useAuth();
  return (
    <View style={st.guestMsg}>
      <View style={st.guestIconWrap}>
        <MaterialIcons name="lock" size={48} color={Colors.primary} />
      </View>
      <Text style={st.guestTitle}>Login Required</Text>
      <Text style={st.guestSub}>Please login to view your profile,{'\n'}saved locations, and navigation history.</Text>
      <TouchableOpacity style={st.guestLoginBtn} onPress={() => logout()}>
        <MaterialIcons name="login" size={18} color="#fff" />
        <Text style={st.guestLoginTxt}>Sign In / Register</Text>
      </TouchableOpacity>
      <Text style={st.guestNote}>You can still browse the map and explore campus as a guest.</Text>
    </View>
  );
}

function GuestTabs() {
  return (
    <Tab.Navigator screenOptions={({ route }) => ({
      headerShown: false,
      tabBarStyle: st.tabBar,
      tabBarActiveTintColor:   Colors.primary,
      tabBarInactiveTintColor: Colors.textLight,
      tabBarLabelStyle: st.tabLabel,
      tabBarItemStyle:  st.tabItem,
      tabBarIcon: ({ focused, color }) => {
        const icons = { GMaps:'map', GExplore:'explore', GProfile:'person' };
        return (
          <View style={[st.tabIconWrap, focused && st.tabIconActive]}>
            <MaterialIcons name={icons[route.name] || 'circle'} size={22} color={color} />
          </View>
        );
      },
    })}>
      <Tab.Screen name="GMaps"    component={MapsStack}        options={{ tabBarLabel: 'Map' }} />
      <Tab.Screen name="GExplore" component={ExploreStack}     options={{ tabBarLabel: 'Explore' }} />
      <Tab.Screen name="GProfile" component={GuestProfileScreen} options={{ tabBarLabel: 'Profile' }} />
    </Tab.Navigator>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ADMIN STACK
// ─────────────────────────────────────────────────────────────────────────────
function AdminStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AdminDashboard"      component={AdminDashboard} />
      <Stack.Screen name="AdminRooms"          component={AdminRooms} />
      <Stack.Screen name="AdminUsers"          component={AdminUsers} />
      <Stack.Screen name="AdminAnnouncements"  component={AdminAnnouncements} />
      <Stack.Screen name="AdminSchedules"      component={AdminSchedules} />
      <Stack.Screen name="AdminSeed"           component={AdminSeed} />
    </Stack.Navigator>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ROOT — dispatches to correct navigator based on user.role
// ─────────────────────────────────────────────────────────────────────────────
export default function AppNavigator() {
  const { user, loading } = useAuth();
  if (loading) return <SplashLoader />;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          // Not logged in → Login screen
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : user.role === 'admin' ? (
          <Stack.Screen name="AdminRoot"    component={AdminStack} />
        ) : user.role === 'lecturer' ? (
          <Stack.Screen name="LecturerRoot" component={LecturerTabs} />
        ) : user.role === 'guest' ? (
          <Stack.Screen name="GuestRoot"    component={GuestTabs} />
        ) : (
          // Default: student
          <Stack.Screen name="StudentRoot"  component={StudentTabs} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

function SplashLoader() {
  return (
    <View style={st.splash}>
      <View style={st.splashIcon}><MaterialIcons name="map" size={40} color="#fff" /></View>
      <Text style={st.splashTitle}>UPTM Maps</Text>
      <Text style={st.splashSub}>Loading...</Text>
    </View>
  );
}

const st = StyleSheet.create({
  tabBar:       { height: 70, paddingBottom: 10, paddingTop: 6, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: Colors.border, ...Shadow.medium },
  tabLabel:     { fontSize: 9, fontWeight: '600', marginTop: 2 },
  tabItem:      { paddingVertical: 4 },
  tabIconWrap:  { width: 36, height: 30, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
  tabIconActive:{ backgroundColor: Colors.primaryUltraLight },
  splash:       { flex: 1, backgroundColor: '#1565C0', alignItems: 'center', justifyContent: 'center', gap: 12 },
  splashIcon:   { width: 80, height: 80, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)' },
  splashTitle:  { fontSize: 28, fontWeight: '800', color: '#fff' },
  splashSub:    { fontSize: 14, color: 'rgba(255,255,255,0.7)' },
  // Guest "please login" screen
  guestMsg:     { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40, backgroundColor: Colors.background, gap: 16 },
  guestTitle:   { fontSize: 24, fontWeight: '800', color: Colors.text },
  guestSub:     { fontSize: 15, color: Colors.textSecondary, textAlign: 'center', lineHeight: 24 },
  guestLoginBtn:{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: Colors.primary, paddingHorizontal: 28, paddingVertical: 14, borderRadius: 14, marginTop: 8 },
  guestLoginTxt:{ fontSize: 15, fontWeight: '700', color: '#fff' },
  guestIconWrap:{ width: 100, height: 100, borderRadius: 50, backgroundColor: Colors.primaryUltraLight, alignItems: 'center', justifyContent: 'center' },
  guestNote:    { fontSize: 13, color: Colors.textLight, textAlign: 'center', marginTop: 8 },
});
