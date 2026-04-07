// src/screens/LoginScreen.js
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  StatusBar, KeyboardAvoidingView, Platform, ScrollView,
  ActivityIndicator, Alert, Image, Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, Shadow } from '../constants/theme';
import {
  firebaseUserPortalLogin,
  firebaseAdminLogin,
  sendResetEmail,
} from '../services/authService';
import { useAuth } from '../services/AuthContext';

const ROLE_COLORS = {
  student:  { gradient: ['#1565C0', '#003c8f'], badge: '#E3F2FD', text: '#1565C0' },
  lecturer: { gradient: ['#2E7D32', '#1B5E20'], badge: '#E8F5E9', text: '#2E7D32' },
  admin:    { gradient: ['#6A1B9A', '#4A148C'], badge: '#F3E5F5', text: '#6A1B9A' },
};

// ─────────────────────────────────────────────────────────────────────────────
// Field component is defined OUTSIDE LoginScreen so React never treats it as
// a new component type on re-render. This is the fix for the keyboard-dismiss
// / focus-loss bug that occurs when a component is defined inside another.
// ─────────────────────────────────────────────────────────────────────────────
function Field({
  label, icon, value, onChange,
  secure, fieldKey, keyboard, placeholder,
  focused, setFocused, showPass, setShowPass,
}) {
  return (
    <View style={s.field}>
      <Text style={s.label}>{label}</Text>
      <View style={[s.inputWrap, focused === fieldKey && s.inputFocused]}>
        <MaterialIcons
          name={icon}
          size={20}
          color={focused === fieldKey ? Colors.primary : Colors.textLight}
          style={{ marginRight: 8 }}
        />
        <TextInput
          style={s.input}
          value={value}
          onChangeText={onChange}
          secureTextEntry={secure && !showPass}
          autoCapitalize="none"
          keyboardType={keyboard || 'default'}
          placeholder={placeholder || label}
          placeholderTextColor={Colors.textLight}
          onFocus={() => setFocused(fieldKey)}
          onBlur={() => setFocused(null)}
        />
        {secure && (
          <TouchableOpacity onPress={() => setShowPass(p => !p)}>
            <Ionicons name={showPass ? 'eye' : 'eye-off'} size={20} color={Colors.textLight} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
export default function LoginScreen() {
  const { login } = useAuth();

  // Login form state
  const [tab,        setTab]        = useState('portal');
  const [idOrEmail,  setIdOrEmail]  = useState('');
  const [password,   setPassword]   = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPass,  setAdminPass]  = useState('');
  const [showPass,   setShowPass]   = useState(false);
  const [loading,    setLoading]    = useState(false);
  const [focused,    setFocused]    = useState(null);

  // Forgot password modal state
  const [forgotModal,  setForgotModal]  = useState(false);
  const [resetEmail,   setResetEmail]   = useState('');
  const [resetLoading, setResetLoading] = useState(false);
  const [resetFocused, setResetFocused] = useState(false);
  const [resetSent,    setResetSent]    = useState(false);

  // ── User Portal login ──────────────────────────────────────────────────
  const handlePortalLogin = async () => {
    if (!idOrEmail.trim())   return Alert.alert('Error', 'Please enter your Student ID or email.');
    if (password.length < 6) return Alert.alert('Error', 'Password must be at least 6 characters.');
    setLoading(true);
    const res = await firebaseUserPortalLogin(idOrEmail.trim(), password);
    setLoading(false);
    if (res.success) login(res.user);
    else Alert.alert('Login Failed', res.error);
  };

  // ── Admin login ────────────────────────────────────────────────────────
  const handleAdminLogin = async () => {
    if (!adminEmail.trim())   return Alert.alert('Error', 'Please enter your admin email.');
    if (adminPass.length < 6) return Alert.alert('Error', 'Password must be at least 6 characters.');
    setLoading(true);
    const res = await firebaseAdminLogin(adminEmail.trim(), adminPass);
    setLoading(false);
    if (res.success) login(res.user);
    else Alert.alert('Access Denied', res.error);
  };

  // ── Guest ──────────────────────────────────────────────────────────────
  const continueAsGuest = () => {
    login({
      uid: 'guest-' + Date.now(),
      displayName: 'Guest', name: 'Guest',
      role: 'guest', isGuest: true,
    });
  };

  // ── Forgot password ────────────────────────────────────────────────────
  const openForgot = () => {
    if (idOrEmail.includes('@')) setResetEmail(idOrEmail.trim());
    else setResetEmail('');
    setResetSent(false);
    setForgotModal(true);
  };

  const openForgotAdmin = () => {
    setResetEmail(adminEmail);
    setResetSent(false);
    setForgotModal(true);
  };

  const handleSendReset = async () => {
    if (!resetEmail.trim())        return Alert.alert('Error', 'Please enter your email address.');
    if (!resetEmail.includes('@')) return Alert.alert('Error', 'Please enter a valid email address.');
    setResetLoading(true);
    const res = await sendResetEmail(resetEmail.trim());
    setResetLoading(false);
    if (res.success) setResetSent(true);
    else Alert.alert('Failed', res.error);
  };

  // Shared props passed down to every <Field /> so it can read/write focus
  // and show/hide password without being re-defined on each render.
  const fieldProps = { focused, setFocused, showPass, setShowPass };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <StatusBar barStyle="light-content" />
      <LinearGradient
        colors={['#003c8f', '#1565C0', '#1976D2']}
        style={s.bg}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}>
        <View style={s.c1} /><View style={s.c2} /><View style={s.c3} />

        <ScrollView
          contentContainerStyle={s.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>

          {/* ── Logo ──────────────────────────────────────────────────── */}
          <View style={s.logoWrap}>
            <Image
              source={require('../../assets/uptm_logo.png')}
              style={s.logo}
              resizeMode="contain"
            />
          </View>
          <Text style={s.appName}>UPTM Maps</Text>
          <Text style={s.appSub}>Campus Navigation System</Text>

          {/* ── Role badges ───────────────────────────────────────────── */}
          <View style={s.roleBadges}>
            {[
              { icon: 'school',               label: 'Student',  color: ROLE_COLORS.student.text,  bg: ROLE_COLORS.student.badge },
              { icon: 'person',               label: 'Lecturer', color: ROLE_COLORS.lecturer.text, bg: ROLE_COLORS.lecturer.badge },
              { icon: 'admin-panel-settings', label: 'Admin',    color: ROLE_COLORS.admin.text,    bg: ROLE_COLORS.admin.badge },
              { icon: 'visibility',           label: 'Guest',    color: '#546E7A',                  bg: '#ECEFF1' },
            ].map(r => (
              <View key={r.label} style={[s.roleBadge, { backgroundColor: r.bg }]}>
                <MaterialIcons name={r.icon} size={13} color={r.color} />
                <Text style={[s.roleBadgeTxt, { color: r.color }]}>{r.label}</Text>
              </View>
            ))}
          </View>

          {/* ── Login Card ────────────────────────────────────────────── */}
          <View style={s.card}>
            {/* Tabs */}
            <View style={s.tabs}>
              {[
                { key: 'portal', icon: 'people',               label: 'User Portal' },
                { key: 'admin',  icon: 'admin-panel-settings', label: 'Admin' },
              ].map(t => (
                <TouchableOpacity
                  key={t.key}
                  style={[s.tab, tab === t.key && s.tabActive]}
                  onPress={() => setTab(t.key)}>
                  <MaterialIcons
                    name={t.icon}
                    size={15}
                    color={tab === t.key ? '#fff' : Colors.textSecondary}
                  />
                  <Text style={[s.tabTxt, tab === t.key && s.tabTxtActive]}>{t.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* ── USER PORTAL ─────────────────────────────────────────── */}
            {tab === 'portal' && (
              <>
                <Text style={s.cardTitle}>User Portal</Text>
                <Text style={s.cardSub}>Sign in as Student or Lecturer</Text>

                <View style={s.infoChips}>
                  <View style={[s.infoChip, { backgroundColor: '#E3F2FD' }]}>
                    <MaterialIcons name="school" size={12} color="#1565C0" />
                    <Text style={[s.infoChipTxt, { color: '#1565C0' }]}>Student ID</Text>
                  </View>
                  <Text style={s.chipSepTxt}>or</Text>
                  <View style={[s.infoChip, { backgroundColor: '#E8F5E9' }]}>
                    <MaterialIcons name="person" size={12} color="#2E7D32" />
                    <Text style={[s.infoChipTxt, { color: '#2E7D32' }]}>Lecturer Email</Text>
                  </View>
                </View>

                <Field
                  label="Student ID / Email"
                  icon="badge"
                  value={idOrEmail}
                  onChange={setIdOrEmail}
                  fieldKey="id"
                  placeholder="e.g. 24CS1234 or lecturer@uptm.edu.my"
                  {...fieldProps}
                />
                <Field
                  label="Password"
                  icon="lock"
                  value={password}
                  onChange={setPassword}
                  secure
                  fieldKey="pass"
                  {...fieldProps}
                />

                <TouchableOpacity style={s.forgot} onPress={openForgot} activeOpacity={0.7}>
                  <MaterialIcons name="lock-reset" size={14} color={Colors.primary} />
                  <Text style={s.forgotTxt}>Forgot Password?</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[s.btn, loading && { opacity: 0.7 }]}
                  onPress={handlePortalLogin}
                  disabled={loading}
                  activeOpacity={0.85}>
                  <LinearGradient colors={['#1565C0', '#003c8f']} style={s.btnGrad}>
                    {loading
                      ? <ActivityIndicator color="#fff" size="small" />
                      : <><MaterialIcons name="login" size={18} color="#fff" /><Text style={s.btnTxt}>Sign In</Text></>}
                  </LinearGradient>
                </TouchableOpacity>

                {/* ── Hint: selectable User Manual link ─────────────── */}
                <View style={s.hint}>
                  <MaterialIcons name="info-outline" size={12} color={Colors.textLight} style={{ marginTop: 1 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={s.hintTxt}>Open this link for User Manual:</Text>
                    <Text
                      selectable
                      style={s.hintUrl}>
                      https://drive.google.com/file/d/1oY-_BPK6UflyB_qU1T2Qrj66zUyEAN1N/view?usp=drivesdk
                    </Text>
                  </View>
                </View>
              </>
            )}

            {/* ── ADMIN ─────────────────────────────────────────────── */}
            {tab === 'admin' && (
              <>
                <Text style={s.cardTitle}>Admin Login</Text>
                <Text style={s.cardSub}>UPTM Staff & Administrator Access</Text>

                <View style={s.adminBanner}>
                  <MaterialIcons name="security" size={16} color="#6A1B9A" />
                  <Text style={s.adminBannerTxt}>Restricted to authorised personnel only</Text>
                </View>

                <Field
                  label="Admin Email"
                  icon="email"
                  value={adminEmail}
                  onChange={setAdminEmail}
                  fieldKey="email"
                  keyboard="email-address"
                  {...fieldProps}
                />
                <Field
                  label="Password"
                  icon="lock"
                  value={adminPass}
                  onChange={setAdminPass}
                  secure
                  fieldKey="apass"
                  {...fieldProps}
                />

                <TouchableOpacity style={s.forgot} onPress={openForgotAdmin} activeOpacity={0.7}>
                  <MaterialIcons name="lock-reset" size={14} color="#6A1B9A" />
                  <Text style={[s.forgotTxt, { color: '#6A1B9A' }]}>Forgot Password?</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[s.btn, loading && { opacity: 0.7 }, { marginTop: Spacing.sm }]}
                  onPress={handleAdminLogin}
                  disabled={loading}
                  activeOpacity={0.85}>
                  <LinearGradient colors={['#6A1B9A', '#4A148C']} style={s.btnGrad}>
                    {loading
                      ? <ActivityIndicator color="#fff" size="small" />
                      : <><MaterialIcons name="admin-panel-settings" size={18} color="#fff" /><Text style={s.btnTxt}>Admin Sign In</Text></>}
                  </LinearGradient>
                </TouchableOpacity>
              </>
            )}
          </View>

          {/* ── Guest link ────────────────────────────────────────────── */}
          <TouchableOpacity style={s.guestBtn} onPress={continueAsGuest} activeOpacity={0.75}>
            <MaterialIcons name="visibility" size={16} color="rgba(255,255,255,0.75)" />
            <Text style={s.guestTxt}>Continue as Guest (View Only)</Text>
            <MaterialIcons name="chevron-right" size={16} color="rgba(255,255,255,0.75)" />
          </TouchableOpacity>

          <Text style={s.footer}>© 2024 Universiti Poly-Tech Malaysia</Text>
        </ScrollView>
      </LinearGradient>

      {/* ═══════════════════════════════════════════════════════════════════
          FORGOT PASSWORD MODAL
      ═══════════════════════════════════════════════════════════════════ */}
      <Modal
        visible={forgotModal}
        animationType="slide"
        transparent
        onRequestClose={() => { setForgotModal(false); setResetSent(false); }}>
        <View style={fm.overlay}>
          <View style={fm.sheet}>
            <View style={fm.handle} />

            {/* ── Success state ─────────────────────────────────────── */}
            {resetSent ? (
              <View style={fm.successWrap}>
                <LinearGradient colors={['#1565C0', '#003c8f']} style={fm.successIcon}>
                  <MaterialIcons name="mark-email-read" size={36} color="#fff" />
                </LinearGradient>
                <Text style={fm.successTitle}>Reset Link Sent!</Text>
                <Text style={fm.successSub}>A password reset link has been sent to:</Text>
                <View style={fm.emailChip}>
                  <MaterialIcons name="email" size={14} color={Colors.primary} />
                  <Text style={fm.emailChipTxt}>{resetEmail}</Text>
                </View>
                <Text style={fm.successNote}>
                  Please check your inbox and spam/junk folder.{'\n'}
                  The link will expire after 1 hour.
                </Text>
                <TouchableOpacity
                  style={fm.backBtn}
                  onPress={() => { setForgotModal(false); setResetSent(false); }}>
                  <MaterialIcons name="arrow-back" size={16} color="#fff" />
                  <Text style={fm.backBtnTxt}>Back to Login</Text>
                </TouchableOpacity>
              </View>
            ) : (
              /* ── Form state ──────────────────────────────────────── */
              <>
                <LinearGradient
                  colors={['#003c8f', '#1565C0']}
                  style={fm.header}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}>
                  <View style={fm.headerIcon}>
                    <MaterialIcons name="lock-reset" size={28} color="#fff" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={fm.headerTitle}>Forgot Password?</Text>
                    <Text style={fm.headerSub}>We'll send a reset link to your email</Text>
                  </View>
                  <TouchableOpacity style={fm.closeBtn} onPress={() => setForgotModal(false)}>
                    <MaterialIcons name="close" size={20} color="rgba(255,255,255,0.8)" />
                  </TouchableOpacity>
                </LinearGradient>

                <View style={fm.body}>
                  <Text style={fm.bodyDesc}>
                    Enter the email address linked to your UPTM account. We'll send you a secure link to reset your password.
                  </Text>

                  <Text style={fm.fmLabel}>Email Address</Text>
                  <View style={[fm.inputWrap, resetFocused && fm.inputFocused]}>
                    <MaterialIcons
                      name="email"
                      size={20}
                      color={resetFocused ? Colors.primary : Colors.textLight}
                      style={{ marginRight: 8 }}
                    />
                    <TextInput
                      style={fm.input}
                      value={resetEmail}
                      onChangeText={setResetEmail}
                      placeholder="your-email@student.uptm.edu.my"
                      placeholderTextColor={Colors.textLight}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      onFocus={() => setResetFocused(true)}
                      onBlur={() => setResetFocused(false)}
                    />
                    {resetEmail.length > 0 && (
                      <TouchableOpacity onPress={() => setResetEmail('')}>
                        <MaterialIcons name="close" size={18} color={Colors.textLight} />
                      </TouchableOpacity>
                    )}
                  </View>

                  <View style={fm.noteRow}>
                    <MaterialIcons name="info-outline" size={13} color={Colors.textLight} />
                    <Text style={fm.noteText}>
                      Students: use your student email (e.g. 24cs1234@student.uptm.edu.my){'\n'}
                      Lecturers: use your lecturer email
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={[fm.sendBtn, resetLoading && { opacity: 0.65 }]}
                    onPress={handleSendReset}
                    disabled={resetLoading}
                    activeOpacity={0.85}>
                    <LinearGradient colors={['#1565C0', '#003c8f']} style={fm.sendBtnGrad}>
                      {resetLoading
                        ? <ActivityIndicator color="#fff" size="small" />
                        : <>
                            <MaterialIcons name="send" size={18} color="#fff" />
                            <Text style={fm.sendBtnTxt}>Send Reset Link</Text>
                          </>}
                    </LinearGradient>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={fm.backTextBtn}
                    onPress={() => setForgotModal(false)}
                    activeOpacity={0.7}>
                    <MaterialIcons name="arrow-back" size={16} color={Colors.textSecondary} />
                    <Text style={fm.backTextBtnTxt}>Back to Login</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

// ── Main login styles ─────────────────────────────────────────────────────────
const s = StyleSheet.create({
  bg:            { flex: 1 },
  c1:            { position: 'absolute', width: 300, height: 300, borderRadius: 150, backgroundColor: 'rgba(255,255,255,0.05)', top: -80, right: -80 },
  c2:            { position: 'absolute', width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(255,255,255,0.05)', top: 120, left: -60 },
  c3:            { position: 'absolute', width: 150, height: 150, borderRadius: 75,  backgroundColor: 'rgba(255,255,255,0.04)', bottom: 100, right: -40 },
  scroll:        { flexGrow: 1, paddingHorizontal: Spacing.lg, paddingTop: 52, paddingBottom: Spacing.xl },
  logoWrap:      { alignItems: 'center', marginBottom: Spacing.sm },
  logo:          { width: 200, height: 70, backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 14, padding: 8 },
  appName:       { textAlign: 'center', fontSize: 30, fontWeight: '800', color: '#fff', marginTop: 8 },
  appSub:        { textAlign: 'center', fontSize: 13, color: 'rgba(255,255,255,0.7)', marginBottom: Spacing.md },
  roleBadges:    { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: Spacing.lg, flexWrap: 'wrap' },
  roleBadge:     { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 5, borderRadius: BorderRadius.full },
  roleBadgeTxt:  { fontSize: 11, fontWeight: '700' },
  card:          { backgroundColor: '#fff', borderRadius: BorderRadius.xl, padding: Spacing.xl, ...Shadow.large },
  tabs:          { flexDirection: 'row', backgroundColor: Colors.background, borderRadius: BorderRadius.md, padding: 4, marginBottom: Spacing.lg },
  tab:           { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: BorderRadius.sm, gap: 6 },
  tabActive:     { backgroundColor: Colors.primary },
  tabTxt:        { fontSize: 13, fontWeight: '700', color: Colors.textSecondary },
  tabTxtActive:  { color: '#fff' },
  cardTitle:     { fontSize: 22, fontWeight: '800', color: Colors.text, marginBottom: 4 },
  cardSub:       { fontSize: 13, color: Colors.textSecondary, marginBottom: Spacing.md },
  infoChips:     { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: Spacing.md },
  infoChip:      { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 6, borderRadius: BorderRadius.full },
  infoChipTxt:   { fontSize: 11, fontWeight: '700' },
  chipSepTxt:    { fontSize: 11, color: Colors.textLight, fontWeight: '500' },
  adminBanner:   { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#F3E5F5', borderRadius: BorderRadius.sm, padding: Spacing.sm, marginBottom: Spacing.md },
  adminBannerTxt:{ fontSize: 12, color: '#6A1B9A', fontWeight: '600' },
  field:         { marginBottom: Spacing.md },
  label:         { fontSize: 13, fontWeight: '600', color: Colors.text, marginBottom: 7 },
  inputWrap:     { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.background, borderRadius: BorderRadius.md, borderWidth: 1.5, borderColor: Colors.border, paddingHorizontal: Spacing.md, height: 52 },
  inputFocused:  { borderColor: Colors.primary, backgroundColor: Colors.primaryUltraLight },
  input:         { flex: 1, fontSize: 15, color: Colors.text },
  forgot:        { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-end', marginBottom: Spacing.lg, marginTop: -6 },
  forgotTxt:     { fontSize: 13, color: Colors.primary, fontWeight: '600' },
  btn:           { borderRadius: BorderRadius.md, overflow: 'hidden', marginBottom: Spacing.md },
  btnGrad:       { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 54, gap: 8 },
  btnTxt:        { fontSize: 16, fontWeight: '700', color: '#fff' },
  // ── Updated hint styles ────────────────────────────────────────────────
  hint:          { flexDirection: 'row', alignItems: 'flex-start', gap: 6, backgroundColor: Colors.background, padding: Spacing.sm, borderRadius: BorderRadius.sm, marginTop: 4 },
  hintTxt:       { fontSize: 11, color: Colors.textLight },
  hintUrl:       { fontSize: 11, color: Colors.primary, marginTop: 2 },  // blue, wraps naturally, long-press to copy
  // ──────────────────────────────────────────────────────────────────────
  guestBtn:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: Spacing.md, marginTop: Spacing.md },
  guestTxt:      { fontSize: 14, color: 'rgba(255,255,255,0.85)', fontWeight: '600' },
  footer:        { textAlign: 'center', color: 'rgba(255,255,255,0.45)', fontSize: 11, marginTop: Spacing.md },
});

// ── Forgot Password Modal styles ──────────────────────────────────────────────
const fm = StyleSheet.create({
  overlay:       { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  sheet:         { backgroundColor: '#fff', borderTopLeftRadius: 28, borderTopRightRadius: 28, overflow: 'hidden', paddingBottom: 40 },
  handle:        { width: 40, height: 4, borderRadius: 2, backgroundColor: Colors.border, alignSelf: 'center', marginTop: 12, marginBottom: 4 },
  header:        { flexDirection: 'row', alignItems: 'center', padding: Spacing.lg, gap: Spacing.md },
  headerIcon:    { width: 52, height: 52, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  headerTitle:   { fontSize: 20, fontWeight: '800', color: '#fff' },
  headerSub:     { fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
  closeBtn:      { width: 36, height: 36, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  body:          { padding: Spacing.lg },
  bodyDesc:      { fontSize: 14, color: Colors.textSecondary, lineHeight: 21, marginBottom: Spacing.lg },
  fmLabel:       { fontSize: 13, fontWeight: '600', color: Colors.text, marginBottom: 8 },
  inputWrap:     { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.background, borderRadius: BorderRadius.md, borderWidth: 1.5, borderColor: Colors.border, paddingHorizontal: Spacing.md, height: 52, marginBottom: Spacing.sm },
  inputFocused:  { borderColor: Colors.primary, backgroundColor: Colors.primaryUltraLight },
  input:         { flex: 1, fontSize: 15, color: Colors.text },
  noteRow:       { flexDirection: 'row', gap: 6, backgroundColor: Colors.primaryUltraLight, padding: Spacing.sm, borderRadius: BorderRadius.sm, marginBottom: Spacing.lg },
  noteText:      { fontSize: 11, color: Colors.textSecondary, flex: 1, lineHeight: 17 },
  sendBtn:       { borderRadius: BorderRadius.md, overflow: 'hidden', marginBottom: Spacing.md },
  sendBtnGrad:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 54, gap: 8 },
  sendBtnTxt:    { fontSize: 16, fontWeight: '700', color: '#fff' },
  backTextBtn:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12 },
  backTextBtnTxt:{ fontSize: 14, color: Colors.textSecondary, fontWeight: '600' },
  successWrap:   { alignItems: 'center', padding: Spacing.xl, gap: Spacing.md },
  successIcon:   { width: 80, height: 80, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  successTitle:  { fontSize: 24, fontWeight: '800', color: Colors.text },
  successSub:    { fontSize: 14, color: Colors.textSecondary },
  emailChip:     { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: Colors.primaryUltraLight, paddingHorizontal: Spacing.md, paddingVertical: 8, borderRadius: BorderRadius.full },
  emailChipTxt:  { fontSize: 14, fontWeight: '700', color: Colors.primary },
  successNote:   { fontSize: 13, color: Colors.textSecondary, textAlign: 'center', lineHeight: 20 },
  backBtn:       { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: Colors.primary, paddingHorizontal: Spacing.xl, paddingVertical: 14, borderRadius: BorderRadius.lg, marginTop: Spacing.sm },
  backBtnTxt:    { fontSize: 15, fontWeight: '700', color: '#fff' },
});