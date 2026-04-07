# UPTM Maps v5 — 4-Role Ecosystem

## What's New in v5

### 4 User Roles
| Role | Access | Bottom Tabs |
|------|--------|-------------|
| **Student** | Full access | Home · Map · Explore · Schedule · Profile (5 tabs) |
| **Lecturer** | Teaching-focused | Home · Map · Schedule · Profile (4 tabs, green theme) |
| **Admin** | Management panel | Full CRUD dashboard |
| **Guest** | View-only | Map · Explore · Profile (3 tabs, Profile shows login prompt) |

### Login Screen
- **"User Portal" tab** (replaces "Student") — accepts both Student ID and Lecturer email
- **Auto-detects role** from Firestore `users/{uid}.role` field after login
- **"Continue as Guest"** link at the bottom — no login required
- Admin tab unchanged

### Lecturer Portal
- `LecturerHomeScreen` — green theme, teaching quick actions
- `LecturerScheduleScreen` — queries `schedules` collection where `lecturer == user.name`
- `LecturerProfileScreen` — lecturer-specific menu (My Schedule, My Classes, Floor Plans)

### Admin: Manage Users (upgraded)
- Shows all 4 roles with colour-coded badges
- Filter by role: `all | student | lecturer | admin`
- **Lecturer-specific fields**: Lecturer ID, Department
- **`schedulePhotoUrl` field** — Admin pastes a direct image URL; this replaces the old white-background schedule image
- Stats split: Students vs Lecturers separately

### Firestore Schema Changes

**`users` collection** — new fields for lecturer:
```
{ role: 'lecturer', lecturerId: 'L001', department: 'Faculty of CS', schedulePhotoUrl: 'https://...' }
```

**`schedules` collection** — new fields:
```
{ ..., lecturer: 'Dr. Ahmad Azman', year: '1st Year', semester: '1', targetRole: 'student' }
```

---

## Install & Run

```bash
cd UPTMMaps_v5
rm -rf node_modules package-lock.json .expo
npm install --legacy-peer-deps
npx expo start --clear --no-dev
```

---

## Demo Credentials

| Role     | Login                          | Password      |
|----------|-------------------------------|---------------|
| Student  | Student ID: `24CS1234`         | `password123` |
| Lecturer | ID: `lecturer` or `lecturer@uptm.edu.my` | `password123` |
| Admin    | `admin@uptm.edu.my`            | `admin123`    |
| Guest    | Tap "Continue as Guest"        | —             |

---

## Firestore Setup

1. Create project `uptm-maps` at https://console.firebase.google.com
2. Enable Authentication → Email/Password
3. Create Firestore Database
4. Paste config into `src/services/firebase.js`
5. Admin → Seed Firestore (rooms)
6. In `users` collection, set `role` field to: `student` | `lecturer` | `admin`

### Lecturer query
Schedules are fetched where `lecturer == user.name`. Make sure the lecturer's `name` field in their user document matches exactly the `lecturer` field in the schedule documents.
