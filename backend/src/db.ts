import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';

// Define DB paths
const DATA_DIR = path.join(__dirname, '../data');
const MOCK_DB_PATH = path.join(DATA_DIR, 'db_mock.json');

// Interface for Mock DB state
export interface MockDBState {
  courses: Array<{
    id: number;
    title: string;
    subject: string;
    totalChapters: number;
    completedChapters: number;
    level: 'SSC' | 'HSC';
    free: boolean;
    enrolled: boolean;
    chapters: Array<{
      title: string;
      content: string;
      videoUrl: string;
      completed: boolean;
    }>;
  }>;
  rights: Array<{
    id: number;
    title: string;
    category: 'অধিকার' | 'কোটা' | 'কল্যাণ স্কিম';
    banglaCategory: string;
    description: string;
    details: string[];
    link?: string;
  }>;
  insurancePlans: Array<{
    id: number;
    name: string;
    premium: string;
    coverage: string;
    description: string;
    features: string[];
  }>;
  activePlan: {
    id: number;
    name: string;
    coverage: string;
    status: 'সক্রিয়' | 'পেন্ডিং';
    startDate: string;
    premiumPaid: string;
  } | null;
  claims: Array<{
    id: string;
    planId: number;
    planName: string;
    amount: string;
    reason: string;
    status: 'পেন্ডিং' | 'অনুমোদিত' | 'প্রত্যাখ্যাত';
    date: string;
  }>;
  mentors: Array<{
    id: number;
    name: string;
    role: string;
    organization: string;
    expertise: string;
    avatar: string;
    bio: string;
    available: boolean;
  }>;
  myMentorId: number | null;
  chats: Array<{
    id: string;
    sender: 'user' | 'mentor';
    text: string;
    timestamp: string;
  }>;
  messages: Array<{
    senderId: string;
    senderName: string;
    roomId: string;
    content: string;
    timestamp: string;
  }>;
  notifications: Array<{
    id: string;
    userId: string;
    title: string;
    message: string;
    type: string;
    read: boolean;
    timestamp: string;
  }>;
  users: Array<{
    id: string;
    name: string;
    phone: string;
    passwordHash: string;
    role: 'student' | 'mentor' | 'admin';
  }>;
}

// Initial mock data to seed if db_mock.json doesn't exist
const initialMockData: MockDBState = {
  courses: [
    {
      id: 1,
      title: 'পদার্থবিজ্ঞান — SSC',
      subject: 'Physics',
      level: 'SSC',
      free: true,
      totalChapters: 4,
      completedChapters: 0,
      enrolled: true,
      chapters: [
        {
          title: 'অধ্যায় ১: ভৌত রাশি ও পরিমাপ',
          content: `ভৌত রাশি কী?

যা পরিমাপ করা যায় তাকে ভৌত রাশি বলে। যেমন: দৈর্ঘ্য, ভর, সময়, তাপমাত্রা।

মৌলিক রাশি (Fundamental Quantities):
মৌলিক রাশি হলো সেইসব রাশি যা অন্য কোনো রাশি থেকে তৈরি হয় না।
• দৈর্ঘ্য (Length) — একক: মিটার (m)
• ভর (Mass) — একক: কিলোগ্রাম (kg)
• সময় (Time) — একক: সেকেন্ড (s)
• তাপমাত্রা (Temperature) — একক: কেলভিন (K)
• তড়িৎ প্রবাহ (Electric Current) — একক: অ্যাম্পিয়ার (A)

লব্ধ রাশি (Derived Quantities):
মৌলিক রাশি থেকে যে রাশি তৈরি হয় তাকে লব্ধ রাশি বলে।
উদাহরণ: বেগ = দৈর্ঘ্য ÷ সময় (m/s)

পরিমাপের গুরুত্ব:
সঠিক পরিমাপ ছাড়া বিজ্ঞান অসম্পূর্ণ। একজন কৃষক জমির আয়তন মাপেন, একজন দর্জি কাপড় মাপেন — এসবই পরিমাপের ব্যবহার।

মনে রাখো: প্রতিটি পরিমাপে একটি সংখ্যা ও একটি একক অবশ্যই থাকতে হবে।`,
          videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
          completed: false
        },
        {
          title: 'অধ্যায় ২: গতি',
          content: `গতি কী?

কোনো বস্তু যদি সময়ের সাথে তার অবস্থান পরিবর্তন করে, তাহলে বলা হয় বস্তুটি গতিশীল।

দূরত্ব ও সরণ:
• দূরত্ব (Distance): বস্তু মোট কতটুকু পথ অতিক্রম করেছে — দিক নির্বিশেষে।
• সরণ (Displacement): প্রারম্ভিক ও শেষ অবস্থানের মধ্যে সরলরেখার দূরত্ব ও দিক।

বেগ (Velocity):
বেগ = সরণ ÷ সময়
একক: মিটার/সেকেন্ড (m/s)

ত্বরণ (Acceleration):
ত্বরণ = বেগের পরিবর্তন ÷ সময়
একক: মিটার/সেকেন্ড² (m/s²)

উদাহরণ:
একটি রিকশা ৫ সেকেন্ডে ০ থেকে ১০ m/s বেগে পৌঁছায়।
ত্বরণ = (১০ - ০) ÷ ৫ = ২ m/s²`,
          videoUrl: '',
          completed: false
        },
        {
          title: 'অধ্যায় ৩: বল ও নিউটনের সূত্র',
          content: `বল (Force):
যা কোনো বস্তুর অবস্থা বা গতির পরিবর্তন ঘটায় বা ঘটাতে চায় তাকে বল বলে।
একক: নিউটন (N)

নিউটনের তিনটি সূত্র:

প্রথম সূত্র (জড়তার সূত্র):
কোনো বস্তু স্থির থাকলে স্থির থাকে এবং গতিশীল থাকলে গতিশীল থাকে, যতক্ষণ না বাইরে থেকে কোনো বল প্রয়োগ করা হয়।

দ্বিতীয় সূত্র:
F = ma
বল = ভর × ত্বরণ

তৃতীয় সূত্র (ক্রিয়া-প্রতিক্রিয়া):
প্রতিটি ক্রিয়ার একটি সমান ও বিপরীত প্রতিক্রিয়া আছে।

বাস্তব উদাহরণ:
নৌকায় বসে দাঁড় টানলে নৌকা এগিয়ে যায় — এটি তৃতীয় সূত্রের উদাহরণ।`,
          videoUrl: '',
          completed: false
        },
        {
          title: 'অধ্যায় ৪: কাজ, শক্তি ও ক্ষমতা',
          content: `কাজ (Work):
বল প্রয়োগে বস্তু বলের দিকে সরে গেলে কাজ সম্পন্ন হয়।
W = F × d
একক: জুল (J)

শক্তি (Energy):
কাজ করার সামর্থ্যকে শক্তি বলে।

গতিশক্তি (Kinetic Energy):
KE = ½mv²
m = ভর, v = বেগ

বিভব শক্তি (Potential Energy):
PE = mgh
m = ভর, g = ৯.৮ m/s², h = উচ্চতা

শক্তির রূপান্তর:
বিদ্যুৎ → তাপ (হিটার)
রাসায়নিক → গতি (ইঞ্জিন)
সৌর → বিদ্যুৎ (সোলার প্যানেল)

ক্ষমতা (Power):
ক্ষমতা = কাজ ÷ সময়
একক: ওয়াট (W)`,
          videoUrl: '',
          completed: false
        }
      ]
    },
    {
      id: 2,
      title: 'গণিত — SSC',
      subject: 'Mathematics',
      level: 'SSC',
      free: true,
      totalChapters: 3,
      completedChapters: 0,
      enrolled: true,
      chapters: [
        {
          title: 'অধ্যায় ১: বাস্তব সংখ্যা',
          content: `বাস্তব সংখ্যা (Real Numbers):

স্বাভাবিক সংখ্যা: ১, ২, ৩, ৪ ...
পূর্ণ সংখ্যা: ...-২, -১, ০, ১, ২ ...
মূলদ সংখ্যা: যে সংখ্যাকে p/q আকারে লেখা যায় (q ≠ 0)
অমূলদ সংখ্যা: যেমন √২, π

গুরুত্বপূর্ণ নিয়ম:
• যেকোনো সংখ্যার সাথে ০ যোগ করলে সংখ্যাটি অপরিবর্তিত থাকে।
• যেকোনো সংখ্যাকে ১ দিয়ে গুণ করলে সংখ্যাটি অপরিবর্তিত থাকে।
• ঋণাত্মক × ঋণাত্মক = ধনাত্মক।`,
          videoUrl: '',
          completed: false
        },
        {
          title: 'অধ্যায় ২: বীজগণিতীয় রাশি',
          content: `চলক (Variable): যে প্রতীক বিভিন্ন মান নিতে পারে। যেমন: x, y, a।

রাশি (Expression): সংখ্যা ও চলকের সমন্বয়। যেমন: 3x + 5।

সমীকরণ (Equation): দুটি রাশি সমান। যেমন: 2x + 3 = 11।

সমীকরণ সমাধান:
2x + 3 = 11
2x = 11 - 3
2x = 8
x = 4

সূত্র:
(a + b)² = a² + 2ab + b²
(a - b)² = a² - 2ab + b²
(a + b)(a - b) = a² - b²`,
          videoUrl: '',
          completed: false
        },
        {
          title: 'অধ্যায় ৩: জ্যামিতি',
          content: `ত্রিভুজ:
• তিনটি বাহু ও তিনটি কোণ আছে।
• তিনটি কোণের যোগফল = ১৮০°।
• সমবাহু ত্রিভুজ: তিনটি বাহু সমান।
• সমদ্বিবাহু ত্রিভুজ: দুটি বাহু সমান।

পিথাগোরাসের উপপাদ্য:
সমকোণী ত্রিভুজে অতিভুজ² = লম্ব² + ভূমি²
c² = a² + b²

চতুর্ভুজ:
• আয়তক্ষেত্র: চারটি কোণ সমকোণ। ক্ষেত্রফল = দৈর্ঘ্য × প্রস্থ।
• বর্গক্ষেত্র: চারটি বাহু ও চারটি কোণ সমান। ক্ষেত্রফল = বাহু²।

বৃত্ত:
পরিধি = 2πr
ক্ষেত্রফল = πr²`,
          videoUrl: '',
          completed: false
        }
      ]
    }
  ],
  rights: [
    {
      id: 1,
      title: 'দলিত ও অনগ্রসর জনগোষ্ঠীর জন্য কোটা নীতি',
      category: 'কোটা',
      banglaCategory: 'কোটা সুবিধা',
      description: 'সরকারি চাকরি এবং উচ্চ শিক্ষাপ্রতিষ্ঠানে অনগ্রসর সম্প্রদায়ের কোটা সংরক্ষণ নীতিমালা।',
      details: [
        'সরকারি চাকরিতে অনগ্রসর জনগোষ্ঠীর জন্য বিশেষ কোটা সুবিধা রয়েছে।',
        'বিশ্ববিদ্যালয়ে ভর্তির ক্ষেত্রে অনগ্রসর ও ক্ষুদ্র নৃগোষ্ঠীর জন্য আসন বরাদ্দ থাকে।',
        'আবেদন করার জন্য সমাজসেবা অধিদপ্তরের পরিচয়পত্র প্রয়োজন।'
      ],
      link: 'https://dss.gov.bd/'
    },
    {
      id: 2,
      title: 'সমাজকল্যাণ মন্ত্রণালয়ের বিশেষ ভাতা ও অনুদান',
      category: 'কল্যাণ স্কিম',
      banglaCategory: 'কল্যাণ স্কিম',
      description: 'অনগ্রসর ও হরিজন সম্প্রদায়ের মানুষের জীবনমান উন্নয়নে মাসিক সরকারি অর্থ সহায়তা।',
      details: [
        'বয়স্ক ভাতা, বিধবা ভাতা এবং প্রতিবন্ধী ভাতা কার্যক্রম।',
        'দলিত ও হরিজন সম্প্রদায়ের জন্য জীবনমান উন্নয়ন কর্মসূচির আওতায় শিক্ষা উপবৃত্তি।',
        'সমাজসেবা অফিসের মাধ্যমে সরাসরি আবেদন করতে হবে।'
      ]
    },
    {
      id: 3,
      title: 'সাংবিধানিক মৌলিক অধিকার (অনুচ্ছেদ ২৮)',
      category: 'অধিকার',
      banglaCategory: 'আইনি অধিকার',
      description: 'গণপ্রজাতন্ত্রী বাংলাদেশের সংবিধান অনুযায়ী সকল নাগরিকের সমঅধিকার রক্ষা।',
      details: [
        'কেবল ধর্ম, গোষ্ঠী, বর্ণ, নারী-পুরুষভেদে বা জন্মস্থানের কারণে কোনো নাগরিকের প্রতি রাষ্ট্র বৈষম্য প্রদর্শন করবে না।',
        'আইনের দৃষ্টিতে সকল নাগরিক সমান এবং আইনের সমান আশ্রয় লাভের অধিকারী।'
      ]
    }
  ],
  insurancePlans: [
    {
      id: 1,
      name: 'সুরক্ষা স্বাস্থ্য বিমা (নিরাময়)',
      premium: '৳৫০ / প্রতি মাস',
      coverage: '৳১৫,০০০ পর্যন্ত',
      description: 'সাধারণ অসুস্থতা ও হাসপাতালে ভর্তির জন্য ক্ষুদ্র-স্বাস্থ্য বিমা সুবিধা।',
      features: [
        'হাসপাতালে ভর্তির ক্ষেত্রে দৈনিক ৳৫০০ নগদ সহায়তা (সর্বোচ্চ ১০ দিন)।',
        'ওষুধ ও ডাক্তার ফি বাবদ ৳৫,০০০ পর্যন্ত ওপিডি কভারেজ।',
        'সহজ দাবি প্রক্রিয়া।'
      ]
    },
    {
      id: 2,
      name: 'বন্ধন জীবন বিমা (আস্থা)',
      premium: '৳১০০ / প্রতি মাস',
      coverage: '৳৫০,০০০ পর্যন্ত',
      description: 'পরিবারের একমাত্র উপার্জনক্ষম ব্যক্তির আকস্মিক দুর্ঘটনায় আর্থিক নিরাপত্তা স্কিম।',
      features: [
        'দুর্ঘটনাজনিত মৃত্যুর ক্ষেত্রে ৳৫০,০০০ সম্পূর্ণ কভারেজ।',
        'স্থায়ীভাবে অক্ষমতার ক্ষেত্রে ৳৩০,০০০ কভারেজ।',
        'নমিনিদের জন্য তাৎক্ষণিক অনুদান সহায়তা।'
      ]
    }
  ],
  activePlan: {
    id: 1,
    name: 'সুরক্ষা স্বাস্থ্য বিমা (নিরাময়)',
    coverage: '৳১৫,০০০ পর্যন্ত',
    status: 'সক্রিয়',
    startDate: '২০২৬-০১-০১',
    premiumPaid: '৳৩০০ (৬ মাস)'
  },
  claims: [
    {
      id: 'CLM-78401',
      planId: 1,
      planName: 'সুরক্ষা স্বাস্থ্য বিমা (নিরাময়)',
      amount: '৳৪,৫০০',
      reason: 'জ্বর ও ডেঙ্গু চিকিৎসার জন্য হাসপাতালে ভর্তি',
      status: 'অনুমোদিত',
      date: '২০২৬-০৩-১৫'
    }
  ],
  mentors: [
    {
      id: 1,
      name: 'ড. আনিসুর রহমান',
      role: 'সহযোগী অধ্যাপক',
      organization: 'ঢাকা বিশ্ববিদ্যালয়',
      expertise: 'শিক্ষা ও কর্মজীবন পরামর্শ',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
      bio: 'বিগত ১৫ বছর ধরে অনগ্রসর শিক্ষার্থীদের উচ্চ শিক্ষা ও ক্যারিয়ার গঠনে সহযোগিতা করছেন।',
      available: true
    },
    {
      id: 2,
      name: 'অ্যাডভোকেট সুরাইয়া পারভীন',
      role: 'আইনজীবী ও মানবাধিকার কর্মী',
      organization: 'বাংলাদেশ সুপ্রিম কোর্ট',
      expertise: 'আইনি সহায়তা ও সাংবিধানিক অধিকার',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      bio: 'দলিত ও সংখ্যালঘু জনগোষ্ঠীর আইনি অধিকার ও ন্যায়বিচার নিশ্চিতে মাঠ পর্যায়ে কাজ করছেন।',
      available: true
    },
    {
      id: 3,
      name: 'মো. আসিফ ইকবাল',
      role: 'সিনিয়র সফটওয়্যার ইঞ্জিনিয়ার',
      organization: 'টেক সলিউশন্স বিডি',
      expertise: 'আইটি ক্যারিয়ার ও কারিগরি শিক্ষা',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      bio: 'তরুণদের প্রোগ্রামিং, ওয়েব ডেভেলপমেন্ট ও ফ্রিল্যান্সিং ক্যারিয়ার তৈরিতে মেন্টরিং করেন।',
      available: true
    }
  ],
  myMentorId: 1,
  chats: [
    {
      id: 'msg-1',
      sender: 'mentor',
      text: 'আসসালামু আলাইকুম রাহেলা। তোমার পড়াশোনার খবর কী? পদার্থবিজ্ঞান কোর্সের অগ্রগতি কেমন?',
      timestamp: '2026-06-22T20:00:00.000Z'
    },
    {
      id: 'msg-2',
      sender: 'user',
      text: 'ওয়ালাইকুম আসসালাম স্যার। আমি ৮টি অধ্যায় শেষ করেছি। ৬২% সম্পন্ন হয়েছে।',
      timestamp: '2026-06-22T20:05:00.000Z'
    },
    {
      id: 'msg-3',
      sender: 'mentor',
      text: 'মাশাআল্লাহ! খুব ভালো করছ। কোনো বিষয়ে সমস্যা হলে নির্দ্বিধায় আমাকে জানাবে।',
      timestamp: '2026-06-22T20:06:00.000Z'
    }
  ],
  users: [
    {
      id: "usr-default",
      name: "রাহেলা বেগম",
      phone: "01700000000",
      passwordHash: "$2a$10$lR2kFX5G.065w8clb/D/AefpGXsSqDWX9iMhElODhPB26cKD7TnV6", // password123
      role: "student"
    }
  ],
  messages: [],
  notifications: []
};

// Singleton Mock DB Cache
let dbCache: MockDBState | null = null;

// Ensure Data Directory Exists
function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

// Load Mock Database State
export function loadMockDB(): MockDBState {
  if (dbCache) return dbCache;
  
  ensureDataDir();
  
  if (fs.existsSync(MOCK_DB_PATH)) {
    try {
      const raw = fs.readFileSync(MOCK_DB_PATH, 'utf-8');
      const parsed = JSON.parse(raw);
      // Defensive merge: fill any missing keys from initialMockData to prevent crashes
      dbCache = { ...initialMockData, ...parsed } as MockDBState;
      return dbCache;
    } catch (e) {
      console.error('Failed to read mock db file. Re-initializing...', e);
    }
  }
  
  // Seed database
  dbCache = { ...initialMockData };
  saveMockDB(dbCache);
  return dbCache;
}

// Save Mock Database State
export function saveMockDB(state: MockDBState): void {
  ensureDataDir();
  try {
    fs.writeFileSync(MOCK_DB_PATH, JSON.stringify(state, null, 2), 'utf-8');
    dbCache = state;
  } catch (e) {
    console.error('Failed to save mock DB file:', e);
  }
}

// Flag indicating if we are using MongoDB or local Mock
export let isUsingMongoDB = false;

// Connect to Database
export async function connectDB() {
  const mongoUri = process.env.MONGODB_URI;
  
  if (!mongoUri || mongoUri.trim() === '' || mongoUri.includes('your_mongodb_connection_string_here')) {
    console.log('🌱 MONGODB_URI is empty or invalid. Falling back to local Mock JSON database.');
    loadMockDB();
    isUsingMongoDB = false;
    return;
  }
  
  try {
    console.log('⚡ Attempting to connect to MongoDB Atlas...');
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000 // 5 seconds timeout
    });
    console.log('🎯 Successfully connected to MongoDB Atlas!');
    isUsingMongoDB = true;
  } catch (error) {
    console.error('❌ MongoDB connection failed. Falling back to local Mock JSON database.', error);
    loadMockDB();
    isUsingMongoDB = false;
  }
}
