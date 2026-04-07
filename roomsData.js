// src/services/roomsData.js
// x_coordinate & y_coordinate = percentage (0-100) of floor plan image dimensions
// Image sizes: all approx 960x650 px

export const FLOOR_IMAGES = {
  ground:  require('../../assets/floor_ground.png'),
  floor_1: require('../../assets/floor_1.png'),
  floor_2: require('../../assets/floor_2.png'),
  floor_3: require('../../assets/floor_3.png'),
  floor_4: require('../../assets/floor_4.png'),
  floor_5: require('../../assets/floor_5.png'),
};

export const FLOOR_LABELS = {
  ground:  'Aras Bawah (Ground)',
  floor_1: 'Tingkat 1',
  floor_2: 'Tingkat 2',
  floor_3: 'Tingkat 3',
  floor_4: 'Tingkat 4',
  floor_5: 'Tingkat 5',
};

export const FLOOR_LEVEL = {
  ground:0, floor_1:1, floor_2:2, floor_3:3, floor_4:4, floor_5:5,
};

export const FLOOR_ORDER = ['ground','floor_1','floor_2','floor_3','floor_4','floor_5'];

export const FLOOR_COLOR = {
  ground:'#37474F', floor_1:'#1565C0', floor_2:'#0277BD',
  floor_3:'#283593', floor_4:'#6A1B9A', floor_5:'#C62828',
};

// Lift positions per floor (percentage coordinates)
export const LIFT_POSITIONS = {
  ground:  { left:{x:20,y:63}, right:{x:80,y:63} },
  floor_1: { left:{x:23,y:55}, right:{x:74,y:55} },
  floor_2: { left:{x:18,y:52}, right:{x:74,y:52} },
  floor_3: { left:{x:18,y:50}, right:{x:77,y:47} },
  floor_4: { left:{x:19,y:48}, right:{x:77,y:48} },
  floor_5: { left:{x:20,y:55}, right:{x:76,y:55} },
};

export const TYPE_COLORS = {
  classroom:'#1565C0', lecture:'#283593', lab:'#0277BD',
  library:'#2E7D32', faculty:'#6A1B9A', office:'#455A64',
  medical:'#C62828', hall:'#E65100', lounge:'#558B2F',
  meeting:'#AD1457', facility:'#F9A825', lift:'#9E9E9E', store:'#795548',
};

// All rooms — x/y are % of floor plan image
export const LOCAL_ROOMS = [
  // ── ARAS BAWAH ──────────────────────────────────────────────────────────────
  {id:'g1', room_name:'Lab i-MAC',   floor:'ground', x_coordinate:31,y_coordinate:82,type:'lab',      capacity:40},
  {id:'g2', room_name:'LAB 1',       floor:'ground', x_coordinate:44,y_coordinate:82,type:'lab',      capacity:40},
  {id:'g3', room_name:'LAB 2',       floor:'ground', x_coordinate:54,y_coordinate:82,type:'lab',      capacity:40},
  {id:'g4', room_name:'LAB 3',       floor:'ground', x_coordinate:63,y_coordinate:82,type:'lab',      capacity:40},
  {id:'g5', room_name:'LAB 4',       floor:'ground', x_coordinate:76,y_coordinate:82,type:'lab',      capacity:40},
  {id:'g6', room_name:'Makmal Umum', floor:'ground', x_coordinate:53,y_coordinate:72,type:'lab',      capacity:80},
  {id:'g7', room_name:'Toilet (G)',  floor:'ground', x_coordinate:7, y_coordinate:78,type:'facility', capacity:null},
  {id:'g9', room_name:'Lift 1 & 2', floor:'ground', x_coordinate:20,y_coordinate:63,type:'lift',     capacity:null},
  {id:'g10',room_name:'Lift 3 & 4', floor:'ground', x_coordinate:80,y_coordinate:63,type:'lift',     capacity:null},

  // ── TINGKAT 1 ───────────────────────────────────────────────────────────────
  {id:'f1_1', room_name:'Prayer Room (Male)',      floor:'floor_1',x_coordinate:11,y_coordinate:18,type:'facility',capacity:50},
  {id:'f1_2', room_name:'Lab CBE',                 floor:'floor_1',x_coordinate:34,y_coordinate:18,type:'lab',     capacity:40},
  {id:'f1_3', room_name:'Library',                 floor:'floor_1',x_coordinate:60,y_coordinate:35,type:'library', capacity:200},
  {id:'f1_4', room_name:'Library (Extension)',     floor:'floor_1',x_coordinate:84,y_coordinate:25,type:'library', capacity:150},
  {id:'f1_5', room_name:'CSR1',                    floor:'floor_1',x_coordinate:51,y_coordinate:76,type:'classroom',capacity:40},
  {id:'f1_6', room_name:'CSR2',                    floor:'floor_1',x_coordinate:51,y_coordinate:64,type:'classroom',capacity:40},
  {id:'f1_7', room_name:'CSR3',                    floor:'floor_1',x_coordinate:41,y_coordinate:76,type:'classroom',capacity:40},
  {id:'f1_8', room_name:'CSR4',                    floor:'floor_1',x_coordinate:41,y_coordinate:64,type:'classroom',capacity:40},
  {id:'f1_9', room_name:'Bilik Mesyuarat Mutiara', floor:'floor_1',x_coordinate:12,y_coordinate:75,type:'meeting', capacity:30},
  {id:'f1_10',room_name:'Prayer Room (Female)',    floor:'floor_1',x_coordinate:86,y_coordinate:75,type:'facility',capacity:50},
  {id:'f1_13',room_name:'Lift 1 & 2',             floor:'floor_1',x_coordinate:23,y_coordinate:55,type:'lift',    capacity:null},
  {id:'f1_14',room_name:'Lift 3 & 4',             floor:'floor_1',x_coordinate:74,y_coordinate:55,type:'lift',    capacity:null},

  // ── TINGKAT 2 ───────────────────────────────────────────────────────────────
  {id:'f2_1', room_name:'Kualiti',         floor:'floor_2',x_coordinate:7, y_coordinate:35,type:'office',  capacity:20},
  {id:'f2_2', room_name:'IGS',             floor:'floor_2',x_coordinate:16,y_coordinate:22,type:'office',  capacity:20},
  {id:'f2_3', room_name:'IGS Lounge',     floor:'floor_2',x_coordinate:16,y_coordinate:42,type:'lounge',  capacity:30},
  {id:'f2_4', room_name:'Simulasi Taska', floor:'floor_2',x_coordinate:29,y_coordinate:22,type:'classroom',capacity:30},
  {id:'f2_5', room_name:'Kaunselor',      floor:'floor_2',x_coordinate:42,y_coordinate:22,type:'office',  capacity:10},
  {id:'f2_6', room_name:'Bilik Sakit',    floor:'floor_2',x_coordinate:55,y_coordinate:22,type:'medical', capacity:5},
  {id:'f2_7', room_name:'BKR',            floor:'floor_2',x_coordinate:72,y_coordinate:22,type:'office',  capacity:20},
  {id:'f2_9', room_name:'HEP',            floor:'floor_2',x_coordinate:29,y_coordinate:42,type:'office',  capacity:20},
  {id:'f2_10',room_name:'MPP',            floor:'floor_2',x_coordinate:41,y_coordinate:42,type:'office',  capacity:15},
  {id:'f2_11',room_name:'STD Square',     floor:'floor_2',x_coordinate:51,y_coordinate:42,type:'lounge',  capacity:50},
  {id:'f2_12',room_name:'LAB 12',         floor:'floor_2',x_coordinate:60,y_coordinate:42,type:'lab',     capacity:40},
  {id:'f2_15',room_name:'Dewan Nilam',    floor:'floor_2',x_coordinate:33,y_coordinate:63,type:'hall',    capacity:200},
  {id:'f2_16',room_name:'LAB 13',         floor:'floor_2',x_coordinate:52,y_coordinate:63,type:'lab',     capacity:40},
  {id:'f2_17',room_name:'LAB 14',         floor:'floor_2',x_coordinate:60,y_coordinate:63,type:'lab',     capacity:40},
  {id:'f2_18',room_name:'Smart Classroom',floor:'floor_2',x_coordinate:68,y_coordinate:63,type:'classroom',capacity:50},
  {id:'f2_19',room_name:'Lab Bahasa-LG',  floor:'floor_2',x_coordinate:78,y_coordinate:63,type:'lab',     capacity:40},
  {id:'f2_20',room_name:'Bilik Muzik',    floor:'floor_2',x_coordinate:88,y_coordinate:50,type:'facility',capacity:20},
  {id:'f2_21',room_name:'FEHA',           floor:'floor_2',x_coordinate:10,y_coordinate:82,type:'faculty', capacity:30},
  {id:'f2_23',room_name:'LAB 11',         floor:'floor_2',x_coordinate:46,y_coordinate:82,type:'lab',     capacity:40},
  {id:'f2_25',room_name:'LAB 10',         floor:'floor_2',x_coordinate:65,y_coordinate:82,type:'lab',     capacity:40},
  {id:'f2_26',room_name:'LAB 15 BKR',     floor:'floor_2',x_coordinate:76,y_coordinate:82,type:'lab',     capacity:40},
  {id:'f2_27',room_name:'Studio',         floor:'floor_2',x_coordinate:88,y_coordinate:82,type:'lab',     capacity:20},

  // ── TINGKAT 3 ───────────────────────────────────────────────────────────────
  {id:'f3_1', room_name:'FCOM',                   floor:'floor_3',x_coordinate:9, y_coordinate:22,type:'faculty',  capacity:30},
  {id:'f3_2', room_name:'Mock Teaching Room',     floor:'floor_3',x_coordinate:20,y_coordinate:20,type:'classroom',capacity:30},
  {id:'f3_3', room_name:'CR3.5',                  floor:'floor_3',x_coordinate:20,y_coordinate:36,type:'classroom',capacity:40},
  {id:'f3_4', room_name:'LT3.7',                  floor:'floor_3',x_coordinate:84,y_coordinate:22,type:'lecture',  capacity:100},
  {id:'f3_5', room_name:'Work Station Pensyarah', floor:'floor_3',x_coordinate:55,y_coordinate:22,type:'office',   capacity:60},
  {id:'f3_6', room_name:'CR3.11',                 floor:'floor_3',x_coordinate:64,y_coordinate:50,type:'classroom',capacity:40},
  {id:'f3_7', room_name:'Ruang Rehat Pensyarah',  floor:'floor_3',x_coordinate:40,y_coordinate:64,type:'lounge',   capacity:30},
  {id:'f3_8', room_name:'CR3.8',                  floor:'floor_3',x_coordinate:69,y_coordinate:72,type:'classroom',capacity:40},
  {id:'f3_9', room_name:'CR3.9',                  floor:'floor_3',x_coordinate:78,y_coordinate:72,type:'classroom',capacity:40},
  {id:'f3_10',room_name:'CR3.10',                 floor:'floor_3',x_coordinate:87,y_coordinate:72,type:'classroom',capacity:40},

  // ── TINGKAT 4 ───────────────────────────────────────────────────────────────
  {id:'f4_1', room_name:'CR4.1',  floor:'floor_4',x_coordinate:5, y_coordinate:36,type:'classroom',capacity:40},
  {id:'f4_2', room_name:'CR4.2',  floor:'floor_4',x_coordinate:5, y_coordinate:15,type:'classroom',capacity:40},
  {id:'f4_3', room_name:'CR4.3',  floor:'floor_4',x_coordinate:14,y_coordinate:15,type:'classroom',capacity:40},
  {id:'f4_4', room_name:'CR4.4',  floor:'floor_4',x_coordinate:22,y_coordinate:15,type:'classroom',capacity:40},
  {id:'f4_5', room_name:'CR4.5',  floor:'floor_4',x_coordinate:32,y_coordinate:15,type:'classroom',capacity:40},
  {id:'f4_6', room_name:'CR4.6',  floor:'floor_4',x_coordinate:40,y_coordinate:15,type:'classroom',capacity:40},
  {id:'f4_7', room_name:'CR4.7',  floor:'floor_4',x_coordinate:49,y_coordinate:15,type:'classroom',capacity:40},
  {id:'f4_8', room_name:'CR4.8',  floor:'floor_4',x_coordinate:57,y_coordinate:15,type:'classroom',capacity:40},
  {id:'f4_9', room_name:'CR4.9',  floor:'floor_4',x_coordinate:65,y_coordinate:15,type:'classroom',capacity:40},
  {id:'f4_10',room_name:'CR4.10', floor:'floor_4',x_coordinate:74,y_coordinate:15,type:'classroom',capacity:40},
  {id:'f4_11',room_name:'CR4.11', floor:'floor_4',x_coordinate:81,y_coordinate:15,type:'classroom',capacity:40},
  {id:'f4_12',room_name:'CR4.12', floor:'floor_4',x_coordinate:87,y_coordinate:15,type:'classroom',capacity:40},
  {id:'f4_13',room_name:'CR4.13', floor:'floor_4',x_coordinate:93,y_coordinate:15,type:'classroom',capacity:40},
  {id:'f4_27',room_name:'CR4.27', floor:'floor_4',x_coordinate:14,y_coordinate:52,type:'classroom',capacity:40},
  {id:'f4_26',room_name:'CR4.26', floor:'floor_4',x_coordinate:5, y_coordinate:82,type:'classroom',capacity:40},
  {id:'f4_25',room_name:'CR4.25', floor:'floor_4',x_coordinate:15,y_coordinate:82,type:'classroom',capacity:40},
  {id:'f4_24',room_name:'CR4.24', floor:'floor_4',x_coordinate:23,y_coordinate:82,type:'classroom',capacity:40},
  {id:'f4_23',room_name:'CR4.23', floor:'floor_4',x_coordinate:32,y_coordinate:82,type:'classroom',capacity:40},
  {id:'f4_22',room_name:'CR4.22', floor:'floor_4',x_coordinate:40,y_coordinate:82,type:'classroom',capacity:40},
  {id:'f4_41',room_name:'COOP',   floor:'floor_4',x_coordinate:52,y_coordinate:82,type:'office',   capacity:20},
  {id:'f4_19',room_name:'CR4.19', floor:'floor_4',x_coordinate:63,y_coordinate:82,type:'classroom',capacity:40},
  {id:'f4_18',room_name:'CR4.18', floor:'floor_4',x_coordinate:72,y_coordinate:82,type:'classroom',capacity:40},
  {id:'f4_15',room_name:'CR4.15', floor:'floor_4',x_coordinate:95,y_coordinate:82,type:'classroom',capacity:40},
  {id:'f4_28',room_name:'CR4.28', floor:'floor_4',x_coordinate:79,y_coordinate:36,type:'classroom',capacity:40},
  {id:'f4_29',room_name:'LR4.1 Drawing',floor:'floor_4',x_coordinate:22,y_coordinate:36,type:'lab',capacity:40},
  {id:'f4_30',room_name:'LR4.2',  floor:'floor_4',x_coordinate:32,y_coordinate:36,type:'lab',capacity:40},
  {id:'f4_31',room_name:'LR4.3',  floor:'floor_4',x_coordinate:40,y_coordinate:36,type:'lab',capacity:40},
  {id:'f4_32',room_name:'LR4.4',  floor:'floor_4',x_coordinate:49,y_coordinate:36,type:'lab',capacity:40},
  {id:'f4_33',room_name:'LR4.5',  floor:'floor_4',x_coordinate:60,y_coordinate:36,type:'lab',capacity:40},
  {id:'f4_34',room_name:'LR4.6',  floor:'floor_4',x_coordinate:68,y_coordinate:36,type:'lab',capacity:40},
  {id:'f4_36',room_name:'LR4.10', floor:'floor_4',x_coordinate:49,y_coordinate:52,type:'lab',capacity:40},
  {id:'f4_37',room_name:'LR4.11', floor:'floor_4',x_coordinate:40,y_coordinate:52,type:'lab',capacity:40},
  {id:'f4_38',room_name:'LR4.12', floor:'floor_4',x_coordinate:31,y_coordinate:52,type:'lab',capacity:40},

  // ── TINGKAT 5 ───────────────────────────────────────────────────────────────
  {id:'f5_1', room_name:'FBASS',     floor:'floor_5',x_coordinate:13,y_coordinate:22,type:'faculty',  capacity:30},
  {id:'f5_2', room_name:'IPS',       floor:'floor_5',x_coordinate:20,y_coordinate:50,type:'office',   capacity:20},
  {id:'f5_3', room_name:'TAHFIZ',    floor:'floor_5',x_coordinate:35,y_coordinate:22,type:'classroom',capacity:30},
  {id:'f5_4', room_name:'CR5.6',     floor:'floor_5',x_coordinate:43,y_coordinate:22,type:'classroom',capacity:40},
  {id:'f5_5', room_name:'CR5.7',     floor:'floor_5',x_coordinate:51,y_coordinate:22,type:'classroom',capacity:40},
  {id:'f5_6', room_name:'CR5.8',     floor:'floor_5',x_coordinate:58,y_coordinate:22,type:'classroom',capacity:40},
  {id:'f5_7', room_name:'LT5.1',     floor:'floor_5',x_coordinate:68,y_coordinate:30,type:'lecture',  capacity:120},
  {id:'f5_8', room_name:'Lab CISCO', floor:'floor_5',x_coordinate:81,y_coordinate:22,type:'lab',      capacity:30},
  {id:'f5_9', room_name:'CR5.25',    floor:'floor_5',x_coordinate:93,y_coordinate:22,type:'classroom',capacity:40},
  {id:'f5_10',room_name:'CR5.9',     floor:'floor_5',x_coordinate:35,y_coordinate:48,type:'classroom',capacity:40},
  {id:'f5_11',room_name:'CR5.10',    floor:'floor_5',x_coordinate:43,y_coordinate:48,type:'classroom',capacity:40},
  {id:'f5_12',room_name:'CR5.11',    floor:'floor_5',x_coordinate:51,y_coordinate:48,type:'classroom',capacity:40},
  {id:'f5_13',room_name:'CR5.12',    floor:'floor_5',x_coordinate:58,y_coordinate:48,type:'classroom',capacity:40},
  {id:'f5_14',room_name:'CR5.19',    floor:'floor_5',x_coordinate:67,y_coordinate:63,type:'classroom',capacity:40},
  {id:'f5_15',room_name:'CR5.20',    floor:'floor_5',x_coordinate:58,y_coordinate:63,type:'classroom',capacity:40},
  {id:'f5_16',room_name:'CR5.21',    floor:'floor_5',x_coordinate:50,y_coordinate:63,type:'classroom',capacity:40},
  {id:'f5_17',room_name:'CR5.22',    floor:'floor_5',x_coordinate:42,y_coordinate:63,type:'classroom',capacity:40},
  {id:'f5_18',room_name:'CR5.23',    floor:'floor_5',x_coordinate:34,y_coordinate:63,type:'classroom',capacity:40},
  {id:'f5_19',room_name:'CR5.24',    floor:'floor_5',x_coordinate:26,y_coordinate:63,type:'classroom',capacity:40},
  {id:'f5_20',room_name:'LR5.2',     floor:'floor_5',x_coordinate:17,y_coordinate:82,type:'lab',      capacity:40},
  {id:'f5_21',room_name:'CR5.13',    floor:'floor_5',x_coordinate:33,y_coordinate:82,type:'classroom',capacity:40},
  {id:'f5_22',room_name:'CR5.14',    floor:'floor_5',x_coordinate:41,y_coordinate:82,type:'classroom',capacity:40},
  {id:'f5_23',room_name:'CR5.15',    floor:'floor_5',x_coordinate:49,y_coordinate:82,type:'classroom',capacity:40},
  {id:'f5_24',room_name:'CR5.16',    floor:'floor_5',x_coordinate:57,y_coordinate:82,type:'classroom',capacity:40},
  {id:'f5_25',room_name:'CR5.17',    floor:'floor_5',x_coordinate:65,y_coordinate:82,type:'classroom',capacity:40},
  {id:'f5_26',room_name:'CR5.18',    floor:'floor_5',x_coordinate:73,y_coordinate:82,type:'classroom',capacity:40},
  {id:'f5_27',room_name:'LR5.4',     floor:'floor_5',x_coordinate:79,y_coordinate:73,type:'lab',      capacity:40},
  {id:'f5_28',room_name:'LR5.3',     floor:'floor_5',x_coordinate:90,y_coordinate:78,type:'lab',      capacity:40},
];
