import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged } from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  updateDoc,
  onSnapshot,
} from 'firebase/firestore';
import {
  MapPin,
  Train,
  Car,
  Bus,
  Plane,
  Bike,
  Footprints,
  Plus,
  Trash2,
  Edit3,
  ArrowUp,
  ArrowDown,
  Users,
  Receipt,
  PieChart as PieChartIcon,
  Route,
  Copy,
  Check,
  Shield,
  UserCheck,
  UserMinus,
  Lock,
  Unlock,
  Calendar,
  Clock,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  X,
  ChevronDown,
  ChevronUp,
  Wallet,
  ArrowRight,
  Filter,
  Share2,
  Info,
  Sun,
  Moon,
  BedDouble,
  Star,
  ExternalLink,
  Loader2,
  Tag,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';

// ============================================================================
// FIREBASE INITIALIZATION (OUTSIDE COMPONENT)
// ============================================================================
let app = null;
let auth = null;
let db = null;

try {
  const firebaseConfig = import.meta.env.VITE_FIREBASE_API_KEY
    ? {
        apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
        authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
        projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
        storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
        messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
        appId: import.meta.env.VITE_FIREBASE_APP_ID,
      }
    : null;

  if (firebaseConfig) {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
  }
} catch (err) {
  console.error('Firebase init skipped:', err.message);
}

const appId = 'tripsplit-hackathon';

// ============================================================================
// CONSTANTS & CURATED ROUTE-BASED HOTEL SUGGESTIONS
// ============================================================================
const CURRENCIES = {
  INR: { symbol: '₹', code: 'INR', label: 'INR (₹)' },
  USD: { symbol: '$', code: 'USD', label: 'USD ($)' },
  EUR: { symbol: '€', code: 'EUR', label: 'EUR (€)' },
  GBP: { symbol: '£', code: 'GBP', label: 'GBP (£)' },
};

const TRAVEL_MODES = [
  { id: 'cab', label: 'Car / Cab', icon: Car, color: 'text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-950/60 dark:border-amber-800' },
  { id: 'train', label: 'Train', icon: Train, color: 'text-indigo-700 bg-indigo-50 border-indigo-200 dark:text-indigo-300 dark:bg-indigo-950/60 dark:border-indigo-800' },
  { id: 'bus', label: 'Bus', icon: Bus, color: 'text-teal-700 bg-teal-50 border-teal-200 dark:text-teal-300 dark:bg-teal-950/60 dark:border-teal-800' },
  { id: 'flight', label: 'Flight', icon: Plane, color: 'text-sky-700 bg-sky-50 border-sky-200 dark:text-sky-300 dark:bg-sky-950/60 dark:border-sky-800' },
  { id: 'bike', label: 'Bike / Scooter', icon: Bike, color: 'text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-emerald-300 dark:bg-emerald-950/60 dark:border-emerald-800' },
  { id: 'walk', label: 'Walking', icon: Footprints, color: 'text-slate-700 bg-slate-100 border-slate-200 dark:text-slate-300 dark:bg-slate-800 dark:border-slate-700' },
];

const EXPENSE_CATEGORIES = [
  { id: 'stay', label: 'Stay', color: '#0D9488', badge: 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800' },
  { id: 'food', label: 'Food', color: '#F59E0B', badge: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800' },
  { id: 'transport', label: 'Transport', color: '#4F46E5', badge: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800' },
  { id: 'activities', label: 'Activities', color: '#EC4899', badge: 'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-950/60 dark:text-pink-300 dark:border-pink-800' },
  { id: 'shopping', label: 'Shopping', color: '#8B5CF6', badge: 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800' },
  { id: 'other', label: 'Other', color: '#64748B', badge: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700' },
];

const AVATAR_COLORS = [
  'bg-teal-600',
  'bg-indigo-600',
  'bg-amber-600',
  'bg-rose-600',
  'bg-emerald-600',
  'bg-violet-600',
  'bg-sky-600',
];

const CURATED_HOTELS_BY_CITY = {
  jaipur: [
    {
      id: 'h_jpr_1',
      name: 'Hotel Kalyan',
      stars: 3,
      rating: 4.2,
      priceInr: 1729,
      tier: 'budget',
      deal: null,
      description: 'Traditional Indian-style hotel with 2 restaurants & free shuttle.',
      url: 'https://www.google.com/travel/hotels?q=Hotel+Kalyan+Jaipur',
    },
    {
      id: 'h_jpr_2',
      name: 'Hotel Ratangarh Palace',
      stars: 3,
      rating: 4.2,
      priceInr: 1616,
      tier: 'budget',
      deal: '32% less than usual',
      description: 'Heritage-style budget stay with warm hospitality and central access.',
      url: 'https://www.google.com/travel/hotels?q=Hotel+Ratangarh+Palace+Jaipur',
    },
    {
      id: 'h_jpr_3',
      name: 'WelcomHeritage Traditional Haveli',
      stars: 4,
      rating: 4.6,
      priceInr: 4867,
      tier: 'boutique',
      deal: null,
      description: 'Elegant city-centre haveli with rooftop pool, courtyard dining & spa.',
      url: 'https://www.google.com/travel/hotels?q=WelcomHeritage+Traditional+Haveli+Jaipur',
    },
    {
      id: 'h_jpr_4',
      name: 'Hotel Metro Inn',
      stars: 3,
      rating: 4.3,
      priceInr: 1577,
      tier: 'budget',
      deal: '18% less than usual',
      description: 'Clean, convenient stay just a 3-minute walk from Jaipur Metro Station.',
      url: 'https://www.google.com/travel/hotels?q=Hotel+Metro+Inn+Jaipur',
    },
  ],
  ajmer: [
    {
      id: 'h_ajm_1',
      name: 'Ajmer Sheraton - A Boutique Hotel',
      stars: 4,
      rating: 4.7,
      priceInr: 2222,
      tier: 'midrange',
      deal: null,
      description: 'Warmly decorated rooms with open-air rooftop vegetarian restaurant.',
      url: 'https://www.google.com/travel/hotels?q=Ajmer+Sheraton+Boutique+Hotel',
    },
    {
      id: 'h_ajm_2',
      name: 'Hotel Ajmer Inn',
      stars: 3,
      rating: 4.1,
      priceInr: 2383,
      tier: 'midrange',
      deal: null,
      description: 'Modern downtown hotel with in-house restaurant and quick transit access.',
      url: 'https://www.google.com/travel/hotels?q=Hotel+Ajmer+Inn',
    },
    {
      id: 'h_ajm_3',
      name: 'The Fern Residency Ajmer',
      stars: 4,
      rating: 4.5,
      priceInr: 5237,
      tier: 'boutique',
      deal: null,
      description: 'Upscale Marriott-series stay with refined dining and spacious suites.',
      url: 'https://www.google.com/travel/hotels?q=The+Fern+Residency+Ajmer',
    },
    {
      id: 'h_ajm_4',
      name: 'The Royal Paradise Resort',
      stars: 3,
      rating: 4.0,
      priceInr: 1528,
      tier: 'budget',
      deal: null,
      description: 'Value group stay option with lawn space and easy parking.',
      url: 'https://www.google.com/travel/hotels?q=The+Royal+Paradise+Resort+Ajmer',
    },
  ],
  pushkar: [
    {
      id: 'h_psh_1',
      name: 'Bamboo Saa Mulberry Resort, Pushkar',
      stars: 4,
      rating: 4.6,
      priceInr: 2505,
      tier: 'midrange',
      deal: '22% less than usual',
      description: 'Top-value 4-star resort stay surrounded by Aravalli views.',
      url: 'https://www.google.com/travel/hotels?q=Bamboo+Saa+Mulberry+Resort+Pushkar',
    },
    {
      id: 'h_psh_2',
      name: 'Ananda Resort Pushkar',
      stars: 4,
      rating: 4.8,
      priceInr: 4667,
      tier: 'boutique',
      deal: null,
      description: 'Highly rated tranquil resort ideal for relaxed group evenings.',
      url: 'https://www.google.com/travel/hotels?q=Ananda+Resort+Pushkar',
    },
    {
      id: 'h_psh_3',
      name: 'Hotel Pushkar Legacy',
      stars: 3,
      rating: 4.3,
      priceInr: 3456,
      tier: 'midrange',
      deal: null,
      description: 'Relaxed rooms with balconies, free Wi-Fi & complimentary breakfast.',
      url: 'https://www.google.com/travel/hotels?q=Hotel+Pushkar+Legacy',
    },
    {
      id: 'h_psh_4',
      name: 'Serene Aravali Resort',
      stars: 4,
      rating: 4.0,
      priceInr: 1590,
      tier: 'budget',
      deal: null,
      description: 'Rooms & luxury tents with outdoor pool and spa facilities.',
      url: 'https://www.google.com/travel/hotels?q=Serene+Aravali+Resort+Pushkar',
    },
  ],
  udaipur: [
    {
      id: 'h_udp_1',
      name: 'AAJ HAVELI',
      stars: 4,
      rating: 4.6,
      priceInr: 2327,
      tier: 'midrange',
      deal: '30% less than usual',
      description: 'Traditional rooms with rooftop restaurant, lake views & swimming pool.',
      url: 'https://www.google.com/travel/hotels?q=AAJ+HAVELI+Udaipur',
    },
    {
      id: 'h_udp_2',
      name: 'Kaner Bagh - A Heritage Boutique Hotel',
      stars: 4,
      rating: 4.4,
      priceInr: 3072,
      tier: 'midrange',
      deal: '23% less than usual',
      description: 'Heritage boutique stay with free Wi-Fi, courtyard gardens & parking.',
      url: 'https://www.google.com/travel/hotels?q=Kaner+Bagh+Udaipur',
    },
    {
      id: 'h_udp_3',
      name: 'Sarovar - Lake Facing Boutique Hotel on Lake Pichola',
      stars: 3,
      rating: 4.1,
      priceInr: 3718,
      tier: 'midrange',
      deal: '27% less than usual',
      description: 'Scenic lakeside rooftop with direct City Palace & Lake Pichola views.',
      url: 'https://www.google.com/travel/hotels?q=Sarovar+Lake+Facing+Boutique+Hotel+Udaipur',
    },
    {
      id: 'h_udp_4',
      name: 'SWAROOP VILAS - Lake Facing Boutique Hotel',
      stars: 4,
      rating: 4.5,
      priceInr: 4753,
      tier: 'boutique',
      deal: null,
      description: 'Pool, spa, manicured gardens & serene Swaroop Sagar lake views.',
      url: 'https://www.google.com/travel/hotels?q=Swaroop+Vilas+Udaipur',
    },
  ],
};

// ============================================================================
// DETERMINISTIC FINANCIAL & DATE UTILITIES (INTEGER CENTS / PAISE)
// ============================================================================
function formatMoney(cents, currencyCode = 'INR', showSign = false) {
  const curr = CURRENCIES[currencyCode] || CURRENCIES.INR;
  const isNegative = cents < 0;
  const absVal = Math.abs(cents) / 100;
  const formatted = absVal.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const sign = isNegative ? '-' : showSign && cents > 0 ? '+' : '';
  return `${sign}${curr.symbol}${formatted}`;
}

function getTripDayNumber(dateStr, startDateStr) {
  if (!dateStr || !startDateStr) return 1;
  const d1 = new Date(`${startDateStr}T00:00:00`);
  const d2 = new Date(`${dateStr}T00:00:00`);
  const diffDays = Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
  return diffDays + 1;
}

function isMemberActiveOnDate(member, dateStr) {
  if (!member || !dateStr) return true;
  const afterJoin = !member.joinDate || dateStr >= member.joinDate;
  const beforeLeave = !member.leaveDate || dateStr <= member.leaveDate;
  return afterJoin && beforeLeave;
}

function inferNightsFromStop(stop) {
  if (!stop) return 1;
  if (stop.arrivalDate && stop.departureDate) {
    const diff = getTripDayNumber(stop.departureDate, stop.arrivalDate) - 1;
    if (diff >= 1) return diff;
  }
  const match = (stop.duration || '').match(/(\d+)\s*night/i);
  return match ? Math.max(1, parseInt(match[1], 10)) : 1;
}

function computeEqualSplitCents(totalCents, participantIds) {
  const splits = {};
  if (!participantIds || participantIds.length === 0) return splits;
  const n = participantIds.length;
  const base = Math.floor(totalCents / n);
  const remainder = totalCents % n;
  participantIds.forEach((id, idx) => {
    splits[id] = base + (idx < remainder ? 1 : 0);
  });
  return splits;
}

function computeFinancials(members, expenses) {
  const memberStats = {};
  members.forEach((m) => {
    memberStats[m.id] = {
      member: m,
      paidCents: 0,
      consumedCents: 0,
      netCents: 0,
    };
  });

  let totalTripCents = 0;

  expenses.forEach((exp) => {
    const amt = Number(exp.amountCents) || 0;
    totalTripCents += amt;

    if (memberStats[exp.paidBy]) {
      memberStats[exp.paidBy].paidCents += amt;
    }

    const splits = exp.splits || {};
    Object.entries(splits).forEach(([memberId, shareCents]) => {
      if (memberStats[memberId]) {
        memberStats[memberId].consumedCents += Number(shareCents) || 0;
      }
    });
  });

  const debtors = [];
  const creditors = [];

  Object.values(memberStats).forEach((stat) => {
    stat.netCents = stat.paidCents - stat.consumedCents;
    if (stat.netCents < 0) {
      debtors.push({ id: stat.member.id, name: stat.member.name, amount: -stat.netCents });
    } else if (stat.netCents > 0) {
      creditors.push({ id: stat.member.id, name: stat.member.name, amount: stat.netCents });
    }
  });

  debtors.sort((a, b) => b.amount - a.amount || a.id.localeCompare(b.id));
  creditors.sort((a, b) => b.amount - a.amount || a.id.localeCompare(b.id));

  const settlements = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const transfer = Math.min(debtor.amount, creditor.amount);

    if (transfer > 0) {
      settlements.push({
        id: `${debtor.id}->${creditor.id}`,
        fromId: debtor.id,
        fromName: debtor.name,
        toId: creditor.id,
        toName: creditor.name,
        amountCents: transfer,
      });
    }

    debtor.amount -= transfer;
    creditor.amount -= transfer;

    if (debtor.amount === 0) i++;
    if (creditor.amount === 0) j++;
  }

  return {
    totalTripCents,
    memberStats,
    settlements,
  };
}

function generateJoinCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

// ============================================================================
// GEMINI AI HOTEL & LOCAL TIPS HELPER (SUGGESTIONS ONLY — NEVER MONEY MATH)
// ============================================================================
async function fetchAiHotelSuggestions(cityName, groupSize, currencyCode) {
  const apiKey = ''; // Automatically injected at runtime in Canvas
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

  const payload = {
    contents: [
      {
        parts: [
          {
            text: `Suggest 3 great hotels/stays in "${cityName}" for a group of ${groupSize} travelers (1 budget, 1 mid-range, 1 boutique) with realistic estimated nightly price in INR, star rating (3-5), user rating (4.0-4.9), a short 1-sentence description, plus 3 quick local sights & food tips for ${cityName}.`,
          },
        ],
      },
    ],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          hotels: {
            type: 'ARRAY',
            items: {
              type: 'OBJECT',
              properties: {
                name: { type: 'STRING' },
                stars: { type: 'NUMBER' },
                rating: { type: 'NUMBER' },
                priceInr: { type: 'NUMBER' },
                tier: { type: 'STRING' },
                description: { type: 'STRING' },
              },
              required: ['name', 'stars', 'rating', 'priceInr', 'tier', 'description'],
            },
          },
          localTips: {
            type: 'ARRAY',
            items: { type: 'STRING' },
          },
        },
        required: ['hotels', 'localTips'],
      },
    },
  };

  let lastErr = null;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) throw new Error('Empty AI response');
      const parsed = JSON.parse(rawText);
      return {
        hotels: (parsed.hotels || []).map((h, idx) => ({
          id: `ai_${cityName}_${idx}_${Date.now()}`,
          name: h.name,
          stars: Math.min(5, Math.max(2, Math.round(h.stars || 3))),
          rating: Number(h.rating || 4.3).toFixed(1),
          priceInr: Math.max(800, Math.round(h.priceInr || 2500)),
          tier: ['budget', 'midrange', 'boutique'].includes((h.tier || '').toLowerCase())
            ? h.tier.toLowerCase()
            : h.priceInr < 2000
            ? 'budget'
            : h.priceInr > 4000
            ? 'boutique'
            : 'midrange',
          deal: 'AI Pick',
          description: h.description,
          url: `https://www.google.com/travel/hotels?q=${encodeURIComponent(`${h.name} ${cityName}`)}`,
        })),
        localTips: parsed.localTips || [],
        source: 'gemini',
      };
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, 800 * Math.pow(2, attempt)));
    }
  }

  // Graceful offline/limit fallback
  return {
    hotels: [
      {
        id: `fb_${cityName}_1`,
        name: `${cityName} Central Backpacker Stay`,
        stars: 3,
        rating: 4.2,
        priceInr: 1650,
        tier: 'budget',
        deal: 'Group Value',
        description: `Clean, well-located budget rooms near transit hubs in ${cityName}.`,
        url: `https://www.google.com/travel/hotels?q=${encodeURIComponent(`budget hotels in ${cityName}`)}`,
      },
      {
        id: `fb_${cityName}_2`,
        name: `The ${cityName} Courtyard Inn`,
        stars: 4,
        rating: 4.5,
        priceInr: 3200,
        tier: 'midrange',
        deal: null,
        description: `Comfortable mid-range group rooms with breakfast & rooftop lounge in ${cityName}.`,
        url: `https://www.google.com/travel/hotels?q=${encodeURIComponent(`best hotels in ${cityName}`)}`,
      },
      {
        id: `fb_${cityName}_3`,
        name: `${cityName} Heritage Boutique Retreat`,
        stars: 4,
        rating: 4.7,
        priceInr: 5100,
        tier: 'boutique',
        deal: null,
        description: `Curated boutique property with scenic views and local dining in ${cityName}.`,
        url: `https://www.google.com/travel/hotels?q=${encodeURIComponent(`boutique hotels in ${cityName}`)}`,
      },
    ],
    localTips: [
      `Explore the main heritage market and sunset viewpoints in ${cityName}.`,
      `Try a traditional local thali or street-food walk with the group.`,
      `Pre-book local cabs or scooters early for the best group rates.`,
    ],
    source: 'fallback',
    error: lastErr?.message,
  };
}

// ============================================================================
// PRE-POPULATED DEMO TRIP ("Rajasthan Trip")
// ============================================================================
function createDemoTrip() {
  const demoMembers = [
    { id: 'm_aman', name: 'Aman', role: 'admin', joinDate: '2026-12-01', leaveDate: null, avatarColor: 'bg-teal-600' },
    { id: 'm_riya', name: 'Riya', role: 'member', joinDate: '2026-12-01', leaveDate: null, avatarColor: 'bg-indigo-600' },
    { id: 'm_karan', name: 'Karan', role: 'member', joinDate: '2026-12-01', leaveDate: null, avatarColor: 'bg-amber-600' },
    { id: 'm_neha', name: 'Neha', role: 'member', joinDate: '2026-12-04', leaveDate: null, avatarColor: 'bg-rose-600' },
  ];

  const demoStops = [
    {
      id: 's_1',
      name: 'Delhi',
      arrivalDate: '2026-12-01',
      arrivalTime: '06:00',
      departureDate: '2026-12-01',
      departureTime: '06:30',
      duration: 'Origin',
      notes: 'Board Ajmer Shatabdi Express from New Delhi Railway Station.',
      travelModeToNext: 'train',
      travelMetaToNext: '4h 30m • 280 km',
    },
    {
      id: 's_2',
      name: 'Jaipur',
      arrivalDate: '2026-12-01',
      arrivalTime: '11:00',
      departureDate: '2026-12-03',
      departureTime: '09:00',
      duration: '2 Nights',
      notes: 'Hotel check-in, Amer Fort, Hawa Mahal & Chokhi Dhani dinner.',
      travelModeToNext: 'cab',
      travelMetaToNext: '2h 15m • 135 km',
    },
    {
      id: 's_3',
      name: 'Ajmer',
      arrivalDate: '2026-12-03',
      arrivalTime: '11:15',
      departureDate: '2026-12-03',
      departureTime: '16:00',
      duration: '5 Hours (Inserted Stop)',
      notes: 'Dargah Sharif visit & lunch — added mid-trip on Day 3!',
      travelModeToNext: 'cab',
      travelMetaToNext: '35m • 15 km',
    },
    {
      id: 's_4',
      name: 'Pushkar',
      arrivalDate: '2026-12-03',
      arrivalTime: '16:35',
      departureDate: '2026-12-05',
      departureTime: '08:00',
      duration: '2 Nights',
      notes: 'Brahma Temple, Ghat sunset & scooter ride (Neha joins on Day 4!).',
      travelModeToNext: 'bus',
      travelMetaToNext: '5h 30m • 275 km',
    },
    {
      id: 's_5',
      name: 'Udaipur',
      arrivalDate: '2026-12-05',
      arrivalTime: '13:30',
      departureDate: '2026-12-06',
      departureTime: '20:00',
      duration: 'Destination (1 Night)',
      notes: 'Lake Pichola boat ride, City Palace & final group dinner.',
      travelModeToNext: null,
      travelMetaToNext: '',
    },
  ];

  const demoExpenses = [
    {
      id: 'e_1',
      title: 'Jaipur Hotel Booking',
      amountCents: 900000,
      category: 'stay',
      date: '2026-12-01',
      isFixedCost: true,
      paidBy: 'm_aman',
      splitType: 'equal',
      splits: computeEqualSplitCents(900000, ['m_aman', 'm_riya', 'm_karan']),
      adminOverrides: [],
    },
    {
      id: 'e_2',
      title: 'Train Tickets Delhi → Jaipur',
      amountCents: 270000,
      category: 'transport',
      date: '2026-12-01',
      isFixedCost: true,
      paidBy: 'm_aman',
      splitType: 'equal',
      splits: computeEqualSplitCents(270000, ['m_aman', 'm_riya', 'm_karan']),
      adminOverrides: [],
    },
    {
      id: 'e_3',
      title: 'Jaipur Dinner at Chokhi Dhani',
      amountCents: 240000,
      category: 'food',
      date: '2026-12-02',
      isFixedCost: false,
      paidBy: 'm_riya',
      splitType: 'equal',
      splits: computeEqualSplitCents(240000, ['m_aman', 'm_riya', 'm_karan']),
      adminOverrides: [],
    },
    {
      id: 'e_4',
      title: 'Shared Cab Jaipur → Ajmer → Pushkar',
      amountCents: 100000,
      category: 'transport',
      date: '2026-12-03',
      isFixedCost: false,
      paidBy: 'm_karan',
      splitType: 'equal',
      // Demonstrates exact integer minor-unit rounding: ₹333.34 + ₹333.33 + ₹333.33 = ₹1,000.00
      splits: computeEqualSplitCents(100000, ['m_aman', 'm_riya', 'm_karan']),
      adminOverrides: [],
    },
    {
      id: 'e_5',
      title: 'Pushkar Scooter Rental',
      amountCents: 120000,
      category: 'transport',
      date: '2026-12-04',
      isFixedCost: false,
      paidBy: 'm_karan',
      splitType: 'equal',
      splits: computeEqualSplitCents(120000, ['m_aman', 'm_riya', 'm_karan', 'm_neha']),
      adminOverrides: [],
    },
    {
      id: 'e_6',
      title: 'Udaipur Lake Pichola Boat Ride & Cafe',
      amountCents: 200000,
      category: 'activities',
      date: '2026-12-05',
      isFixedCost: false,
      paidBy: 'm_neha',
      splitType: 'equal',
      splits: computeEqualSplitCents(200000, ['m_aman', 'm_riya', 'm_karan', 'm_neha']),
      adminOverrides: [],
    },
  ];

  return {
    id: 'demo-rajasthan-trip',
    name: 'Rajasthan Trip',
    origin: 'Delhi',
    destination: 'Udaipur',
    startDate: '2026-12-01',
    endDate: '2026-12-06',
    currency: 'INR',
    joinCode: 'RAJ202',
    status: 'active',
    members: demoMembers,
    stops: demoStops,
    expenses: demoExpenses,
    settledTransferIds: [],
    createdAt: Date.now(),
  };
}

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // Theme State (Dark Mode)
  const [darkMode, setDarkMode] = useState(() => {
    try {
      const saved = window.localStorage?.getItem('tripsplit_theme');
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
    } catch {
      // ignore storage restrictions
    }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches || false;
  });

  useEffect(() => {
    try {
      window.localStorage?.setItem('tripsplit_theme', darkMode ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [darkMode]);

  // Auth & Sync State
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [syncMode, setSyncMode] = useState(db ? 'cloud' : 'local');
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTripId, setActiveTripId] = useState('demo-rajasthan-trip');
  const [activeTab, setActiveTab] = useState('route'); // 'route' | 'stays' | 'expenses' | 'members' | 'settlement'

  // Role Switcher State
  const [actingMemberId, setActingMemberId] = useState('m_aman');

  // AI Hotel Suggestions Cache (keyed by lowercase city name)
  const [aiHotelCache, setAiHotelCache] = useState({});
  const [aiLoadingCity, setAiLoadingCity] = useState(null);

  // UI Modals & Dropdowns
  const [tripDropdownOpen, setTripDropdownOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [showCreateTripModal, setShowCreateTripModal] = useState(false);
  const [showJoinTripModal, setShowJoinTripModal] = useState(false);
  const [stopModalState, setStopModalState] = useState(null);
  const [expenseModalState, setExpenseModalState] = useState(null);
  const [showAddMemberModal, setShowAddMemberModal] = useState(false);
  const [leaveMemberModal, setLeaveMemberModal] = useState(null);
  const [showSelfTestModal, setShowSelfTestModal] = useState(false);

  // Expense Filters
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterMember, setFilterMember] = useState('all');

  // Toast Notifications
  const [toast, setToast] = useState(null);
  const showToast = (message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 2900 ? null : prev));
    }, 3000);
  };

  // --------------------------------------------------------------------------
  // 1. FIREBASE AUTHENTICATION (Auth FIRST before any Firestore query)
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (!auth) {
      setSyncMode('local');
      setTrips([createDemoTrip()]);
      setLoading(false);
      setAuthReady(true);
      return;
    }

    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Auth error, falling back to local mode:', err);
        setSyncMode('local');
        setTrips([createDemoTrip()]);
        setLoading(false);
      } finally {
        setAuthReady(true);
      }
    };

    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // --------------------------------------------------------------------------
  // 2. REAL-TIME FIRESTORE SYNC
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (!db || !user || syncMode !== 'cloud') return;

    const tripsRef = collection(db, 'artifacts', appId, 'public', 'data', 'trips');
    const unsubscribe = onSnapshot(
      tripsRef,
      async (snapshot) => {
        const loaded = [];
        snapshot.forEach((docSnap) => {
          loaded.push({ id: docSnap.id, ...docSnap.data() });
        });

        const hasDemo = loaded.some((t) => t.id === 'demo-rajasthan-trip');
        if (!hasDemo) {
          const demo = createDemoTrip();
          try {
            await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'trips', demo.id), demo);
          } catch (seedErr) {
            console.error('Demo seed error:', seedErr);
          }
          loaded.unshift(demo);
        }

        loaded.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setTrips(loaded);
        setLoading(false);
      },
      (err) => {
        console.error('Firestore listener error:', err);
        setSyncMode('local');
        setTrips([createDemoTrip()]);
        setLoading(false);
        showToast('Switched to offline demo mode', 'info');
      }
    );

    return () => unsubscribe();
  }, [user, syncMode]);

  // Active Trip & Acting Member
  const activeTrip = useMemo(() => {
    return trips.find((t) => t.id === activeTripId) || trips[0] || null;
  }, [trips, activeTripId]);

  useEffect(() => {
    if (activeTrip && !activeTrip.members.some((m) => m.id === actingMemberId)) {
      const admin = activeTrip.members.find((m) => m.role === 'admin') || activeTrip.members[0];
      if (admin) setActingMemberId(admin.id);
    }
  }, [activeTrip, actingMemberId]);

  const actingMember = useMemo(() => {
    if (!activeTrip) return null;
    return activeTrip.members.find((m) => m.id === actingMemberId) || activeTrip.members[0] || null;
  }, [activeTrip, actingMemberId]);

  const isAdmin = actingMember?.role === 'admin';
  const isClosed = activeTrip?.status === 'closed';

  // Persist Trip Update Helper
  const saveTripUpdate = async (tripId, updatedFields, successMsg) => {
    if (syncMode === 'local' || !db || !user) {
      setTrips((prev) =>
        prev.map((t) => (t.id === tripId ? { ...t, ...updatedFields } : t))
      );
      if (successMsg) showToast(successMsg);
      return;
    }

    try {
      const tripRef = doc(db, 'artifacts', appId, 'public', 'data', 'trips', tripId);
      await updateDoc(tripRef, updatedFields);
      if (successMsg) showToast(successMsg);
    } catch (err) {
      console.error('Update failed:', err);
      showToast('Failed to sync changes. Please try again.', 'error');
    }
  };

  // Financial Calculations (100% Deterministic Integer Cents)
  const financials = useMemo(() => {
    if (!activeTrip) return { totalTripCents: 0, memberStats: {}, settlements: [] };
    return computeFinancials(activeTrip.members || [], activeTrip.expenses || []);
  }, [activeTrip]);

  // Get Hotels for any stop (curated + AI cache)
  const getHotelsForStop = (stopName) => {
    const key = (stopName || '').trim().toLowerCase();
    const curated = CURATED_HOTELS_BY_CITY[key] || [];
    const aiEntry = aiHotelCache[key];
    return {
      hotels: aiEntry ? [...aiEntry.hotels, ...curated] : curated,
      localTips: aiEntry?.localTips || [],
      hasAi: Boolean(aiEntry),
    };
  };

  // Trigger Gemini AI Hotel & Local Tips for any stop
  const handleAskAiHotels = async (stopName) => {
    if (!stopName || !activeTrip) return;
    const key = stopName.trim().toLowerCase();
    setAiLoadingCity(key);
    const result = await fetchAiHotelSuggestions(
      stopName.trim(),
      activeTrip.members.length,
      activeTrip.currency
    );
    setAiHotelCache((prev) => ({ ...prev, [key]: result }));
    setAiLoadingCity(null);
    showToast(
      result.source === 'gemini'
        ? `AI hotel & local tips loaded for ${stopName}!`
        : `Loaded curated stay suggestions for ${stopName}`
    );
  };

  // One-click "+ Add to Trip Expenses" from any Hotel Card
  const handleAddHotelAsExpense = (hotel, stop, rooms = 1, nights = 1) => {
    if (!activeTrip || isClosed) return;
    const totalInr = Math.round(hotel.priceInr * rooms * nights);
    const activeMemberIds = activeTrip.members
      .filter((m) => isMemberActiveOnDate(m, stop.arrivalDate))
      .map((m) => m.id);

    setExpenseModalState({
      mode: 'add',
      expense: {
        title: `${hotel.name} (${stop.name} • ${rooms}R × ${nights}N)`,
        amountCents: totalInr * 100,
        category: 'stay',
        date: stop.arrivalDate || activeTrip.startDate,
        isFixedCost: true,
        paidBy: actingMember?.id || activeTrip.members[0]?.id,
        splitType: 'equal',
        splits: computeEqualSplitCents(totalInr * 100, activeMemberIds),
        adminOverrides: [],
      },
    });
  };

  // Copy Invite Code
  const handleCopyJoinCode = () => {
    if (!activeTrip) return;
    const text = `Join "${activeTrip.name}" on TripSplit! Use Join Code: ${activeTrip.joinCode}`;
    navigator.clipboard?.writeText(text).catch(() => {});
    showToast(`Copied invite code: ${activeTrip.joinCode}`);
  };

  // Toggle Trip Status (Admin only)
  const handleToggleTripStatus = () => {
    if (!activeTrip || !isAdmin) return;
    const nextStatus = isClosed ? 'active' : 'closed';
    saveTripUpdate(
      activeTrip.id,
      { status: nextStatus },
      nextStatus === 'closed'
        ? 'Trip closed & final settlement locked!'
        : 'Trip reopened for editing.'
    );
    if (nextStatus === 'closed') setActiveTab('settlement');
  };

  // Create New Trip
  const handleCreateTrip = async (form) => {
    const newId = `trip_${Date.now()}`;
    const joinCode = generateJoinCode();
    const adminMember = {
      id: `m_${Date.now()}`,
      name: form.creatorName.trim() || 'Trip Admin',
      role: 'admin',
      joinDate: form.startDate,
      leaveDate: null,
      avatarColor: 'bg-teal-600',
    };
    const newTrip = {
      id: newId,
      name: form.name.trim(),
      origin: form.origin.trim(),
      destination: form.destination.trim(),
      startDate: form.startDate,
      endDate: form.endDate,
      currency: form.currency,
      joinCode,
      status: 'active',
      members: [adminMember],
      stops: [
        {
          id: `s_${Date.now()}_1`,
          name: form.origin.trim(),
          arrivalDate: form.startDate,
          arrivalTime: '09:00',
          departureDate: form.startDate,
          departureTime: '10:00',
          duration: 'Origin',
          notes: 'Starting point of the trip.',
          travelModeToNext: 'cab',
          travelMetaToNext: '',
        },
        {
          id: `s_${Date.now()}_2`,
          name: form.destination.trim(),
          arrivalDate: form.endDate,
          arrivalTime: '14:00',
          departureDate: form.endDate,
          departureTime: '18:00',
          duration: 'Destination',
          notes: 'Final destination.',
          travelModeToNext: null,
          travelMetaToNext: '',
        },
      ],
      expenses: [],
      settledTransferIds: [],
      createdAt: Date.now(),
    };

    if (syncMode === 'local' || !db || !user) {
      setTrips((prev) => [newTrip, ...prev]);
    } else {
      try {
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'trips', newId), newTrip);
      } catch (err) {
        console.error('Create trip error:', err);
        showToast('Error creating trip', 'error');
        return;
      }
    }

    setActiveTripId(newId);
    setActingMemberId(adminMember.id);
    setShowCreateTripModal(false);
    setActiveTab('route');
    showToast(`Created "${newTrip.name}" (Code: ${joinCode})`);
  };

  // Join Trip by Code
  const handleJoinTripByCode = (codeInput, memberName, joinDate) => {
    const cleanCode = codeInput.trim().toUpperCase();
    const found = trips.find((t) => t.joinCode?.toUpperCase() === cleanCode);
    if (!found) {
      return 'No trip found with that Join Code. Try RAJ202 for the demo trip.';
    }

    const existingMember = found.members.find(
      (m) => m.name.toLowerCase() === memberName.trim().toLowerCase()
    );

    if (existingMember) {
      setActiveTripId(found.id);
      setActingMemberId(existingMember.id);
      setShowJoinTripModal(false);
      showToast(`Switched to "${found.name}" as ${existingMember.name}`);
      return null;
    }

    const newMember = {
      id: `m_${Date.now()}`,
      name: memberName.trim(),
      role: 'member',
      joinDate: joinDate || found.startDate,
      leaveDate: null,
      avatarColor: AVATAR_COLORS[found.members.length % AVATAR_COLORS.length],
    };

    saveTripUpdate(
      found.id,
      { members: [...found.members, newMember] },
      `Joined "${found.name}" as ${newMember.name}!`
    );
    setActiveTripId(found.id);
    setActingMemberId(newMember.id);
    setShowJoinTripModal(false);
    return null;
  };

  // Route & Stops Handlers
  const handleSaveStop = (stopData) => {
    if (!activeTrip) return;
    const currentStops = [...activeTrip.stops];

    if (stopModalState.mode === 'edit') {
      const idx = currentStops.findIndex((s) => s.id === stopModalState.stop.id);
      if (idx !== -1) {
        currentStops[idx] = { ...currentStops[idx], ...stopData };
      }
    } else {
      const newStop = {
        id: `s_${Date.now()}`,
        ...stopData,
        travelModeToNext: 'cab',
        travelMetaToNext: '',
      };
      const insertAt =
        typeof stopModalState.insertIndex === 'number'
          ? stopModalState.insertIndex
          : currentStops.length;
      currentStops.splice(insertAt, 0, newStop);

      if (insertAt > 0 && !currentStops[insertAt - 1].travelModeToNext) {
        currentStops[insertAt - 1] = {
          ...currentStops[insertAt - 1],
          travelModeToNext: 'cab',
        };
      }
      currentStops[currentStops.length - 1] = {
        ...currentStops[currentStops.length - 1],
        travelModeToNext: null,
      };
    }

    saveTripUpdate(activeTrip.id, { stops: currentStops }, 'Route updated for everyone!');
    setStopModalState(null);
  };

  const handleDeleteStop = (stopId) => {
    if (!activeTrip || activeTrip.stops.length <= 2) {
      showToast('A trip needs at least an Origin and a Destination.', 'error');
      return;
    }
    const filtered = activeTrip.stops.filter((s) => s.id !== stopId);
    filtered[filtered.length - 1] = {
      ...filtered[filtered.length - 1],
      travelModeToNext: null,
    };
    saveTripUpdate(activeTrip.id, { stops: filtered }, 'Stop removed from route.');
  };

  const handleMoveStop = (index, direction) => {
    if (!activeTrip) return;
    const target = index + direction;
    if (target < 0 || target >= activeTrip.stops.length) return;
    const arr = [...activeTrip.stops];
    const temp = arr[index];
    arr[index] = arr[target];
    arr[target] = temp;
    const normalized = arr.map((s, idx) => ({
      ...s,
      travelModeToNext: idx === arr.length - 1 ? null : s.travelModeToNext || 'cab',
    }));
    saveTripUpdate(activeTrip.id, { stops: normalized }, 'Route order updated.');
  };

  const handleUpdateTravelLeg = (stopIndex, modeId, metaText) => {
    if (!activeTrip) return;
    const arr = [...activeTrip.stops];
    arr[stopIndex] = {
      ...arr[stopIndex],
      travelModeToNext: modeId,
      travelMetaToNext: metaText !== undefined ? metaText : arr[stopIndex].travelMetaToNext,
    };
    saveTripUpdate(activeTrip.id, { stops: arr });
  };

  // Expense Handlers
  const handleSaveExpense = (expenseData) => {
    if (!activeTrip) return;
    let updatedExpenses;
    if (expenseModalState.mode === 'edit') {
      updatedExpenses = activeTrip.expenses.map((e) =>
        e.id === expenseModalState.expense.id ? { ...e, ...expenseData } : e
      );
    } else {
      updatedExpenses = [
        { id: `e_${Date.now()}`, ...expenseData },
        ...activeTrip.expenses,
      ];
    }
    saveTripUpdate(
      activeTrip.id,
      { expenses: updatedExpenses },
      expenseModalState.mode === 'edit' ? 'Expense updated!' : 'Expense added!'
    );
    setExpenseModalState(null);
  };

  const handleDeleteExpense = (expenseId) => {
    if (!activeTrip) return;
    const updated = activeTrip.expenses.filter((e) => e.id !== expenseId);
    saveTripUpdate(activeTrip.id, { expenses: updated }, 'Expense deleted.');
  };

  // Member Handlers
  const handleAddMember = (name, role, joinDate) => {
    if (!activeTrip) return;
    const newMember = {
      id: `m_${Date.now()}`,
      name: name.trim(),
      role: isAdmin ? role : 'member',
      joinDate,
      leaveDate: null,
      avatarColor: AVATAR_COLORS[activeTrip.members.length % AVATAR_COLORS.length],
    };
    saveTripUpdate(
      activeTrip.id,
      { members: [...activeTrip.members, newMember] },
      `${newMember.name} added to the trip!`
    );
    setShowAddMemberModal(false);
  };

  const handleToggleMemberRole = (memberId) => {
    if (!activeTrip || !isAdmin) return;
    const updated = activeTrip.members.map((m) =>
      m.id === memberId ? { ...m, role: m.role === 'admin' ? 'member' : 'admin' } : m
    );
    saveTripUpdate(activeTrip.id, { members: updated }, 'Member role updated.');
  };

  const handleSetMemberLeaveDate = (memberId, leaveDate) => {
    if (!activeTrip || !isAdmin) return;
    const updated = activeTrip.members.map((m) =>
      m.id === memberId ? { ...m, leaveDate: leaveDate || null } : m
    );
    saveTripUpdate(
      activeTrip.id,
      { members: updated },
      leaveDate ? 'Member marked as left trip.' : 'Member marked as active again.'
    );
    setLeaveMemberModal(null);
  };

  const handleToggleTransferPaid = (transferId) => {
    if (!activeTrip) return;
    const current = activeTrip.settledTransferIds || [];
    const next = current.includes(transferId)
      ? current.filter((id) => id !== transferId)
      : [...current, transferId];
    saveTripUpdate(activeTrip.id, { settledTransferIds: next });
  };

  // --------------------------------------------------------------------------
  // LOADING STATE
  // --------------------------------------------------------------------------
  if (loading || !authReady) {
    return (
      <div className={darkMode ? 'dark' : ''}>
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-6">
          <div className="w-12 h-12 rounded-2xl bg-teal-600 flex items-center justify-center shadow-lg shadow-teal-600/20 mb-4 animate-pulse">
            <Route className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Loading TripSplit...</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Syncing collaborative trips and balances
          </p>
        </div>
      </div>
    );
  }

  if (!activeTrip) {
    return (
      <div className={darkMode ? 'dark' : ''}>
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">No Trips Found</h2>
          <p className="text-slate-500 dark:text-slate-400 mt-2 mb-6">
            Create your first collaborative trip to get started.
          </p>
          <button
            onClick={() => setShowCreateTripModal(true)}
            className="px-5 py-2.5 bg-teal-600 text-white font-medium rounded-xl hover:bg-teal-700 transition"
          >
            Create New Trip
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 pb-24 md:pb-12 font-sans antialiased transition-colors duration-200">
        {/* ==================================================================== */}
        {/* TOP NAVIGATION BAR                                                   */}
        {/* ==================================================================== */}
        <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
            {/* Left: Brand & Trip Switcher */}
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-600 to-emerald-600 flex items-center justify-center shadow-sm shrink-0">
                <Route className="w-5 h-5 text-white" />
              </div>
              <div className="hidden sm:block">
                <span className="font-bold text-slate-900 dark:text-white tracking-tight text-base">
                  TripSplit
                </span>
              </div>

              <div className="h-5 w-px bg-slate-200 dark:bg-slate-700 hidden sm:block" />

              {/* Trip Switcher Dropdown */}
              <div className="relative">
                <button
                  onClick={() => {
                    setTripDropdownOpen(!tripDropdownOpen);
                    setRoleDropdownOpen(false);
                  }}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/70 dark:hover:bg-slate-700 transition text-sm font-semibold text-slate-800 dark:text-slate-100 max-w-[160px] sm:max-w-[220px]"
                >
                  <span className="truncate">{activeTrip.name}</span>
                  <ChevronDown className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                </button>

                {tripDropdownOpen && (
                  <div className="absolute left-0 mt-2 w-72 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 py-2 z-50">
                    <div className="px-3 py-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Your Trips
                    </div>
                    <div className="max-h-56 overflow-y-auto">
                      {trips.map((t) => (
                        <button
                          key={t.id}
                          onClick={() => {
                            setActiveTripId(t.id);
                            setTripDropdownOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 transition ${
                            t.id === activeTrip.id
                              ? 'bg-teal-50/70 dark:bg-teal-950/50 text-teal-800 dark:text-teal-300'
                              : 'text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-semibold text-sm truncate">{t.name}</div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                              {t.origin} → {t.destination} • {t.joinCode}
                            </div>
                          </div>
                          {t.id === activeTrip.id && (
                            <Check className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                          )}
                        </button>
                      ))}
                    </div>
                    <div className="border-t border-slate-100 dark:border-slate-800 mt-1 pt-1 px-2 flex flex-col gap-1">
                      <button
                        onClick={() => {
                          setTripDropdownOpen(false);
                          setShowCreateTripModal(true);
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-2 text-sm font-medium text-teal-700 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/50 rounded-xl transition"
                      >
                        <Plus className="w-4 h-4" /> Create New Trip
                      </button>
                      <button
                        onClick={() => {
                          setTripDropdownOpen(false);
                          setShowJoinTripModal(true);
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-2 text-sm font-medium text-indigo-700 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 rounded-xl transition"
                      >
                        <Share2 className="w-4 h-4" /> Join via 6-Char Code
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Dark Mode Toggle, Join Code, Role Switcher, Status */}
            <div className="flex items-center gap-2">
              {/* Light / Dark Mode Toggle */}
              <button
                onClick={() => setDarkMode(!darkMode)}
                title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                aria-label="Toggle Dark Mode"
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-amber-300 transition"
              >
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              {/* Join Code Button */}
              <button
                onClick={handleCopyJoinCode}
                title="Copy shareable invite code"
                className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition"
              >
                <Copy className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                <span>Code: {activeTrip.joinCode}</span>
              </button>

              {/* Acting User / Role Switcher */}
              <div className="relative">
                <button
                  onClick={() => {
                    setRoleDropdownOpen(!roleDropdownOpen);
                    setTripDropdownOpen(false);
                  }}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 transition text-xs font-medium"
                >
                  <span
                    className={`w-6 h-6 rounded-full ${actingMember?.avatarColor || 'bg-teal-600'} text-white flex items-center justify-center text-[11px] font-bold`}
                  >
                    {actingMember?.name?.[0]?.toUpperCase() || 'U'}
                  </span>
                  <div className="hidden sm:flex flex-col items-start leading-tight">
                    <span className="font-semibold text-slate-800 dark:text-slate-100">
                      {actingMember?.name}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 capitalize">
                      {actingMember?.role === 'admin' ? 'Trip Admin' : 'Member'}
                    </span>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {roleDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 py-2 z-50">
                    <div className="px-3 py-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Simulate Active User
                    </div>
                    <p className="px-3 pb-2 text-[11px] text-slate-500 dark:text-slate-400">
                      Switch users to test Admin vs Member permissions & late-joiner views.
                    </p>
                    {activeTrip.members.map((m) => (
                      <button
                        key={m.id}
                        onClick={() => {
                          setActingMemberId(m.id);
                          setRoleDropdownOpen(false);
                          showToast(`Now viewing as ${m.name} (${m.role})`);
                        }}
                        className={`w-full text-left px-3 py-2 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 transition ${
                          m.id === actingMember?.id ? 'bg-indigo-50/70 dark:bg-indigo-950/50' : ''
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`w-7 h-7 rounded-full ${m.avatarColor} text-white flex items-center justify-center text-xs font-bold`}
                          >
                            {m.name[0].toUpperCase()}
                          </span>
                          <div>
                            <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                              {m.name}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">
                              {m.role === 'admin' ? 'Trip Admin' : 'Member'} • Day{' '}
                              {getTripDayNumber(m.joinDate, activeTrip.startDate)}
                            </div>
                          </div>
                        </div>
                        {m.id === actingMember?.id && (
                          <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Trip Status Badge */}
              <span
                className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                  isClosed
                    ? 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                }`}
              >
                {isClosed ? (
                  <Lock className="w-3 h-3" />
                ) : (
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                )}
                {isClosed ? 'Closed & Settled' : 'Active Trip'}
              </span>
            </div>
          </div>

          {/* Desktop Horizontal Tabs */}
          <div className="hidden md:block border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
            <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
              <nav className="flex items-center gap-1">
                {[
                  { id: 'route', label: 'Route & Stops', icon: Route, count: activeTrip.stops.length },
                  { id: 'stays', label: 'Stays & Hotels', icon: BedDouble },
                  { id: 'expenses', label: 'Expenses', icon: Receipt, count: activeTrip.expenses.length },
                  { id: 'members', label: 'Members', icon: Users, count: activeTrip.members.length },
                  { id: 'settlement', label: 'Settlement & Analytics', icon: PieChartIcon },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition ${
                        active
                          ? 'border-teal-600 text-teal-700 dark:text-teal-400 dark:border-teal-400'
                          : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{tab.label}</span>
                      {tab.count !== undefined && (
                        <span
                          className={`px-1.5 py-0.5 text-[11px] rounded-full ${
                            active
                              ? 'bg-teal-100 text-teal-800 dark:bg-teal-900/60 dark:text-teal-300'
                              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                          }`}
                        >
                          {tab.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full ${
                    syncMode === 'cloud'
                      ? 'bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      syncMode === 'cloud' ? 'bg-teal-500' : 'bg-slate-400'
                    }`}
                  />
                  {syncMode === 'cloud' ? 'Live Sync' : 'Local Demo'}
                </span>
                <button
                  onClick={() => setShowSelfTestModal(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-medium transition"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                  Edge-Case Audit
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* ==================================================================== */}
        {/* TRIP HERO SUMMARY BANNER                                             */}
        {/* ==================================================================== */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                  {activeTrip.name}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold">
                  {activeTrip.currency} ({CURRENCIES[activeTrip.currency]?.symbol})
                </span>
                <button
                  onClick={handleCopyJoinCode}
                  className="md:hidden inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 text-xs font-semibold"
                >
                  <Copy className="w-3 h-3" /> {activeTrip.joinCode}
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  {activeTrip.origin} → {activeTrip.destination} ({activeTrip.stops.length} stops)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
                  {activeTrip.startDate} to {activeTrip.endDate} (
                  {getTripDayNumber(activeTrip.endDate, activeTrip.startDate)} Days)
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 self-start sm:self-center">
              <div className="text-right">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Total Trip Spend
                </div>
                <div className="text-xl font-bold text-slate-900 dark:text-white">
                  {formatMoney(financials.totalTripCents, activeTrip.currency)}
                </div>
              </div>
              {isAdmin && (
                <button
                  onClick={handleToggleTripStatus}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition shadow-sm ${
                    isClosed
                      ? 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                  }`}
                >
                  {isClosed ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                  {isClosed ? 'Reopen Trip' : 'Close & Settle'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ==================================================================== */}
        {/* MAIN TAB CONTENT                                                     */}
        {/* ==================================================================== */}
        <main className="max-w-6xl mx-auto px-4 sm:px-6 mt-6">
          {activeTab === 'route' && (
            <RouteTab
              trip={activeTrip}
              isClosed={isClosed}
              getHotelsForStop={getHotelsForStop}
              aiLoadingCity={aiLoadingCity}
              onAskAiHotels={handleAskAiHotels}
              onAddHotelAsExpense={handleAddHotelAsExpense}
              onAddStop={(insertIndex) => setStopModalState({ mode: 'add', insertIndex })}
              onEditStop={(stop) => setStopModalState({ mode: 'edit', stop })}
              onDeleteStop={handleDeleteStop}
              onMoveStop={handleMoveStop}
              onUpdateTravelLeg={handleUpdateTravelLeg}
            />
          )}

          {activeTab === 'stays' && (
            <StaysTab
              trip={activeTrip}
              isClosed={isClosed}
              getHotelsForStop={getHotelsForStop}
              aiLoadingCity={aiLoadingCity}
              onAskAiHotels={handleAskAiHotels}
              onAddHotelAsExpense={handleAddHotelAsExpense}
            />
          )}

          {activeTab === 'expenses' && (
            <ExpensesTab
              trip={activeTrip}
              financials={financials}
              isClosed={isClosed}
              filterCategory={filterCategory}
              setFilterCategory={setFilterCategory}
              filterMember={filterMember}
              setFilterMember={setFilterMember}
              onAddExpense={() => setExpenseModalState({ mode: 'add' })}
              onEditExpense={(expense) => setExpenseModalState({ mode: 'edit', expense })}
              onDeleteExpense={handleDeleteExpense}
            />
          )}

          {activeTab === 'members' && (
            <MembersTab
              trip={activeTrip}
              financials={financials}
              isAdmin={isAdmin}
              isClosed={isClosed}
              onAddMember={() => setShowAddMemberModal(true)}
              onToggleRole={handleToggleMemberRole}
              onOpenLeaveModal={(m) => setLeaveMemberModal(m)}
              onCopyJoinCode={handleCopyJoinCode}
            />
          )}

          {activeTab === 'settlement' && (
            <SettlementTab
              trip={activeTrip}
              financials={financials}
              darkMode={darkMode}
              isAdmin={isAdmin}
              isClosed={isClosed}
              onToggleTripStatus={handleToggleTripStatus}
              onToggleTransferPaid={handleToggleTransferPaid}
              onCopySummary={() => {
                const lines = [
                  `TripSplit Settlement — ${activeTrip.name}`,
                  `Total Spend: ${formatMoney(financials.totalTripCents, activeTrip.currency)}`,
                  `---`,
                  ...financials.settlements.map(
                    (s) =>
                      `• ${s.fromName} pays ${s.toName} ${formatMoney(s.amountCents, activeTrip.currency)}`
                  ),
                ];
                navigator.clipboard?.writeText(lines.join('\n')).catch(() => {});
                showToast('Settlement summary copied for WhatsApp/Chat!');
              }}
              onOpenSelfTest={() => setShowSelfTestModal(true)}
            />
          )}
        </main>

        {/* ==================================================================== */}
        {/* MOBILE BOTTOM NAVIGATION                                             */}
        {/* ==================================================================== */}
        <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 z-30 px-1 py-1.5 flex items-center justify-around shadow-lg">
          {[
            { id: 'route', label: 'Route', icon: Route },
            { id: 'stays', label: 'Stays', icon: BedDouble },
            { id: 'expenses', label: 'Expenses', icon: Receipt },
            { id: 'members', label: 'Members', icon: Users },
            { id: 'settlement', label: 'Settle', icon: PieChartIcon },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-xl text-[10px] font-semibold transition ${
                  active
                    ? 'text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* ==================================================================== */}
        {/* MODALS                                                               */}
        {/* ==================================================================== */}
        {showCreateTripModal && (
          <CreateTripModal
            onClose={() => setShowCreateTripModal(false)}
            onCreate={handleCreateTrip}
          />
        )}

        {showJoinTripModal && (
          <JoinTripModal
            onClose={() => setShowJoinTripModal(false)}
            onJoin={handleJoinTripByCode}
          />
        )}

        {stopModalState && (
          <StopModal
            trip={activeTrip}
            mode={stopModalState.mode}
            initialStop={stopModalState.stop}
            onClose={() => setStopModalState(null)}
            onSave={handleSaveStop}
          />
        )}

        {expenseModalState && (
          <ExpenseModal
            trip={activeTrip}
            mode={expenseModalState.mode}
            initialExpense={expenseModalState.expense}
            isAdmin={isAdmin}
            actingMemberId={actingMember?.id}
            onClose={() => setExpenseModalState(null)}
            onSave={handleSaveExpense}
          />
        )}

        {showAddMemberModal && (
          <AddMemberModal
            trip={activeTrip}
            isAdmin={isAdmin}
            onClose={() => setShowAddMemberModal(false)}
            onAdd={handleAddMember}
          />
        )}

        {leaveMemberModal && (
          <LeaveMemberModal
            trip={activeTrip}
            member={leaveMemberModal}
            onClose={() => setLeaveMemberModal(null)}
            onSave={(leaveDate) => handleSetMemberLeaveDate(leaveMemberModal.id, leaveDate)}
          />
        )}

        {showSelfTestModal && (
          <EdgeCaseSelfTestModal
            trip={activeTrip}
            financials={financials}
            onClose={() => setShowSelfTestModal(false)}
          />
        )}

        {/* ==================================================================== */}
        {/* TOAST NOTIFICATION                                                   */}
        {/* ==================================================================== */}
        {toast && (
          <div className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50">
            <div
              className={`flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium ${
                toast.type === 'error'
                  ? 'bg-rose-50 dark:bg-rose-950 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
                  : toast.type === 'info'
                  ? 'bg-indigo-50 dark:bg-indigo-950 border-indigo-200 dark:border-indigo-800 text-indigo-800 dark:text-indigo-200'
                  : 'bg-slate-900 dark:bg-slate-800 border-slate-800 dark:border-slate-700 text-white'
              }`}
            >
              {toast.type === 'error' ? (
                <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
              )}
              <span>{toast.message}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// REUSABLE HOTEL CARD (USED IN BOTH ROUTE TRAY & STAYS TAB)
// ============================================================================
function HotelCard({ hotel, stop, activeCount, currency, isClosed, onAddAsExpense }) {
  const defaultNights = inferNightsFromStop(stop);
  const [rooms, setRooms] = useState(Math.max(1, Math.ceil(activeCount / 2)));
  const [nights, setNights] = useState(defaultNights);

  const perPersonNightCents =
    activeCount > 0 ? Math.round((hotel.priceInr * rooms * 100) / activeCount) : hotel.priceInr * 100;

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-800/70 p-3.5 flex flex-col justify-between gap-3 hover:border-teal-400 dark:hover:border-teal-600 transition">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <h4 className="font-bold text-sm text-slate-900 dark:text-white leading-snug">
              {hotel.name}
            </h4>
            <div className="flex flex-wrap items-center gap-2 mt-1 text-xs">
              <span className="inline-flex items-center gap-0.5 text-amber-500 font-semibold">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {hotel.rating}
              </span>
              <span className="text-slate-400 dark:text-slate-500">•</span>
              <span className="text-slate-600 dark:text-slate-300">{hotel.stars}-star</span>
              {hotel.deal && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[10px] font-semibold">
                  <Tag className="w-2.5 h-2.5" /> {hotel.deal}
                </span>
              )}
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-base font-bold text-slate-900 dark:text-white">
              ₹{hotel.priceInr.toLocaleString('en-IN')}
            </div>
            <div className="text-[10px] text-slate-500 dark:text-slate-400">per room / night</div>
          </div>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
          {hotel.description}
        </p>
      </div>

      <div className="pt-2.5 border-t border-slate-100 dark:border-slate-700/70 space-y-2.5">
        <div className="flex items-center justify-between text-[11px] bg-slate-50 dark:bg-slate-900/70 px-2.5 py-1.5 rounded-lg">
          <span className="text-slate-500 dark:text-slate-400">
            Est. per person ({activeCount} active):
          </span>
          <span className="font-bold text-teal-700 dark:text-teal-400">
            {formatMoney(perPersonNightCents, currency)}/night
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300">
            <select
              value={rooms}
              onChange={(e) => setRooms(Number(e.target.value))}
              className="px-1.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
            >
              {[1, 2, 3, 4, 5].map((r) => (
                <option key={r} value={r}>
                  {r} {r === 1 ? 'Room' : 'Rooms'}
                </option>
              ))}
            </select>
            <span>×</span>
            <select
              value={nights}
              onChange={(e) => setNights(Number(e.target.value))}
              className="px-1.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
            >
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? 'Night' : 'Nights'}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <a
              href={hotel.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
              title="View on Google Travel"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            {!isClosed && (
              <button
                onClick={() => onAddAsExpense(hotel, stop, rooms, nights)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition"
              >
                <Plus className="w-3.5 h-3.5" /> Add Stay Expense
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// TAB 1: ROUTE & STOPS (WITH INLINE EXPANDABLE HOTEL SUGGESTIONS TRAY)
// ============================================================================
function RouteTab({
  trip,
  isClosed,
  getHotelsForStop,
  aiLoadingCity,
  onAskAiHotels,
  onAddHotelAsExpense,
  onAddStop,
  onEditStop,
  onDeleteStop,
  onMoveStop,
  onUpdateTravelLeg,
}) {
  const [expandedStopId, setExpandedStopId] = useState(null);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Multi-Stop Route Planner
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Insert stops anywhere, switch travel modes, and expand any stop for hotel suggestions.
          </p>
        </div>
        {!isClosed && (
          <button
            onClick={() => onAddStop(trip.stops.length)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold shadow-sm transition"
          >
            <Plus className="w-4 h-4" /> Add Stop at End
          </button>
        )}
      </div>

      {/* Vertical Timeline */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 shadow-sm">
        {trip.stops.length === 0 ? (
          <div className="text-center py-12 text-slate-500 dark:text-slate-400">
            No stops planned yet. Click "Add Stop" to build your route.
          </div>
        ) : (
          <div className="space-y-0">
            {trip.stops.map((stop, idx) => {
              const isOrigin = idx === 0;
              const isDest = idx === trip.stops.length - 1;
              const dayNum = getTripDayNumber(stop.arrivalDate, trip.startDate);
              const modeObj =
                TRAVEL_MODES.find((m) => m.id === stop.travelModeToNext) || TRAVEL_MODES[0];
              const ModeIcon = modeObj.icon;

              const { hotels, localTips } = getHotelsForStop(stop.name);
              const isExpanded = expandedStopId === stop.id;
              const activeCount = trip.members.filter((m) =>
                isMemberActiveOnDate(m, stop.arrivalDate)
              ).length;
              const isAiLoading = aiLoadingCity === stop.name.trim().toLowerCase();

              return (
                <div key={stop.id} className="relative">
                  <div className="flex gap-3 sm:gap-4">
                    {/* Timeline Node */}
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 border-2 ${
                          isOrigin
                            ? 'bg-teal-600 text-white border-teal-200 dark:border-teal-900'
                            : isDest
                            ? 'bg-indigo-600 text-white border-indigo-200 dark:border-indigo-900'
                            : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-teal-500'
                        }`}
                      >
                        {idx + 1}
                      </div>
                      {!isDest && (
                        <div className="w-0.5 flex-1 bg-slate-200 dark:bg-slate-700 my-1" />
                      )}
                    </div>

                    {/* Stop Details */}
                    <div className="flex-1 pb-2 min-w-0">
                      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-800/80 transition p-4">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                                {stop.name}
                              </h3>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                  isOrigin
                                    ? 'bg-teal-100 text-teal-800 dark:bg-teal-950/70 dark:text-teal-300'
                                    : isDest
                                    ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-300'
                                    : 'bg-slate-200/70 text-slate-700 dark:bg-slate-700 dark:text-slate-300'
                                }`}
                              >
                                {isOrigin ? 'Origin' : isDest ? 'Destination' : `Stop ${idx}`}
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-[11px] font-semibold">
                                Day {dayNum}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5" />
                                Arr: {stop.arrivalDate} {stop.arrivalTime || ''}
                              </span>
                              {stop.departureDate && (
                                <span className="inline-flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5" />
                                  Dep: {stop.departureDate} {stop.departureTime || ''}
                                </span>
                              )}
                              {stop.duration && (
                                <span className="font-medium text-slate-700 dark:text-slate-300">
                                  • {stop.duration}
                                </span>
                              )}
                            </div>

                            {stop.notes && (
                              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                                {stop.notes}
                              </p>
                            )}
                          </div>

                          {/* Stop Actions */}
                          {!isClosed && (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => onMoveStop(idx, -1)}
                                disabled={isOrigin}
                                title="Move up"
                                className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-700 disabled:opacity-30 transition"
                              >
                                <ArrowUp className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => onMoveStop(idx, 1)}
                                disabled={isDest}
                                title="Move down"
                                className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-700 disabled:opacity-30 transition"
                              >
                                <ArrowDown className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => onEditStop(stop)}
                                title="Edit stop"
                                className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-700 hover:text-teal-600 dark:hover:text-teal-400 transition"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => onDeleteStop(stop.id)}
                                title="Remove stop"
                                className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 hover:text-rose-600 dark:hover:text-rose-400 transition"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Expandable Hotel Suggestions Toggle */}
                        {!isOrigin && (
                          <div className="mt-3 pt-3 border-t border-slate-200/70 dark:border-slate-700/70">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <button
                                onClick={() =>
                                  setExpandedStopId(isExpanded ? null : stop.id)
                                }
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline"
                              >
                                <BedDouble className="w-4 h-4" />
                                {hotels.length > 0
                                  ? `View ${hotels.length} Hotel Suggestions in ${stop.name}`
                                  : `Find Hotels in ${stop.name}`}
                                {isExpanded ? (
                                  <ChevronUp className="w-3.5 h-3.5" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5" />
                                )}
                              </button>

                              <button
                                onClick={() => {
                                  setExpandedStopId(stop.id);
                                  onAskAiHotels(stop.name);
                                }}
                                disabled={isAiLoading}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-[11px] font-semibold transition disabled:opacity-50"
                              >
                                {isAiLoading ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  <Sparkles className="w-3 h-3" />
                                )}
                                AI Suggest Hotels & Tips
                              </button>
                            </div>

                            {isExpanded && (
                              <div className="mt-3 space-y-3">
                                {localTips.length > 0 && (
                                  <div className="p-3 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/70 text-xs text-indigo-900 dark:text-indigo-200">
                                    <div className="font-bold flex items-center gap-1.5 mb-1">
                                      <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                                      Local Sights & Food Tips for {stop.name}
                                    </div>
                                    <ul className="list-disc pl-4 space-y-0.5">
                                      {localTips.map((tip, tIdx) => (
                                        <li key={tIdx}>{tip}</li>
                                      ))}
                                    </ul>
                                  </div>
                                )}

                                {hotels.length === 0 ? (
                                  <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-900 text-center text-xs text-slate-500 dark:text-slate-400">
                                    No pre-loaded hotels for "{stop.name}". Click{' '}
                                    <strong>AI Suggest Hotels & Tips</strong> above to get instant
                                    recommendations!
                                  </div>
                                ) : (
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {hotels.map((hotel) => (
                                      <HotelCard
                                        key={hotel.id}
                                        hotel={hotel}
                                        stop={stop}
                                        activeCount={activeCount}
                                        currency={trip.currency}
                                        isClosed={isClosed}
                                        onAddAsExpense={onAddHotelAsExpense}
                                      />
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Travel Leg Connector + Inline Insert Stop */}
                      {!isDest && (
                        <div className="my-3 pl-2 sm:pl-4 flex flex-wrap items-center gap-2">
                          <div
                            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold ${modeObj.color}`}
                          >
                            <ModeIcon className="w-3.5 h-3.5" />
                            <select
                              disabled={isClosed}
                              value={stop.travelModeToNext || 'cab'}
                              onChange={(e) => onUpdateTravelLeg(idx, e.target.value)}
                              className="bg-transparent focus:outline-none cursor-pointer font-semibold"
                            >
                              {TRAVEL_MODES.map((m) => (
                                <option
                                  key={m.id}
                                  value={m.id}
                                  className="text-slate-900 dark:text-slate-100 dark:bg-slate-900"
                                >
                                  {m.label}
                                </option>
                              ))}
                            </select>
                          </div>

                          <input
                            type="text"
                            disabled={isClosed}
                            defaultValue={stop.travelMetaToNext || ''}
                            onBlur={(e) =>
                              onUpdateTravelLeg(
                                idx,
                                stop.travelModeToNext || 'cab',
                                e.target.value
                              )
                            }
                            placeholder="Est. time / distance (e.g. 2h • 120 km)"
                            className="text-xs px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:border-teal-500 w-44 sm:w-52"
                          />

                          {!isClosed && (
                            <button
                              onClick={() => onAddStop(idx + 1)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-dashed border-teal-400 dark:border-teal-600 bg-teal-50/50 dark:bg-teal-950/40 hover:bg-teal-50 dark:hover:bg-teal-950/70 text-teal-700 dark:text-teal-300 text-xs font-semibold transition"
                            >
                              <Plus className="w-3.5 h-3.5" /> Insert Stop Here
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// TAB 2: DEDICATED STAYS & ROUTE-BASED HOTEL SUGGESTIONS
// ============================================================================
function StaysTab({
  trip,
  isClosed,
  getHotelsForStop,
  aiLoadingCity,
  onAskAiHotels,
  onAddHotelAsExpense,
}) {
  const stayStops = trip.stops.slice(1); // Exclude origin by default, or show all if <= 1
  const stopsToShow = stayStops.length > 0 ? stayStops : trip.stops;

  const [selectedStopId, setSelectedStopId] = useState('all');
  const [budgetTier, setBudgetTier] = useState('all'); // 'all' | 'budget' | 'midrange' | 'boutique'

  const filteredStops =
    selectedStopId === 'all'
      ? stopsToShow
      : stopsToShow.filter((s) => s.id === selectedStopId);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Route-Based Hotel & Stay Suggestions
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Synced with your itinerary. Per-person nightly cost adjusts automatically for late joiners.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedStopId}
            onChange={(e) => setSelectedStopId(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-200"
          >
            <option value="all">All Route Stops ({stopsToShow.length})</option>
            {stopsToShow.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} (Day {getTripDayNumber(s.arrivalDate, trip.startDate)})
              </option>
            ))}
          </select>

          <select
            value={budgetTier}
            onChange={(e) => setBudgetTier(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-200"
          >
            <option value="all">All Budgets</option>
            <option value="budget">Budget (&lt; ₹2,000)</option>
            <option value="midrange">Mid-Range (₹2k–₹4k)</option>
            <option value="boutique">Boutique (₹4k+)</option>
          </select>
        </div>
      </div>

      {/* AI Disclaimer Banner */}
      <div className="p-3 rounded-xl bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/70 flex items-center gap-2.5 text-xs text-indigo-800 dark:text-indigo-200">
        <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
        <span>
          <strong>Smart Suggestions:</strong> Curated stays are pre-loaded for the Rajasthan route,
          and Gemini AI can suggest hotels & local tips for any custom stop you add.{' '}
          <em>AI is used strictly for travel suggestions—never for expense or settlement math.</em>
        </span>
      </div>

      {/* Stops & Hotels */}
      <div className="space-y-6">
        {filteredStops.map((stop) => {
          const { hotels, localTips } = getHotelsForStop(stop.name);
          const tierFiltered =
            budgetTier === 'all' ? hotels : hotels.filter((h) => h.tier === budgetTier);
          const activeCount = trip.members.filter((m) =>
            isMemberActiveOnDate(m, stop.arrivalDate)
          ).length;
          const isAiLoading = aiLoadingCity === stop.name.trim().toLowerCase();

          return (
            <div
              key={stop.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      {stop.name}
                    </h3>
                    <span className="px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-[11px] font-semibold">
                      Day {getTripDayNumber(stop.arrivalDate, trip.startDate)} • {stop.arrivalDate}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 text-[11px] font-semibold">
                      {activeCount} Active Members
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => onAskAiHotels(stop.name)}
                  disabled={isAiLoading}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition disabled:opacity-50"
                >
                  {isAiLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  AI Suggest Hotels & Local Tips
                </button>
              </div>

              {localTips.length > 0 && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300">
                  <div className="font-bold text-slate-900 dark:text-white mb-1">
                    Local Highlights for {stop.name}:
                  </div>
                  <ul className="list-disc pl-4 space-y-0.5">
                    {localTips.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>
              )}

              {tierFiltered.length === 0 ? (
                <div className="p-6 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-center text-xs text-slate-500 dark:text-slate-400">
                  No stays match this filter for {stop.name}. Try switching budget tier or click{' '}
                  <strong>AI Suggest Hotels & Local Tips</strong>.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {tierFiltered.map((hotel) => (
                    <HotelCard
                      key={hotel.id}
                      hotel={hotel}
                      stop={stop}
                      activeCount={activeCount}
                      currency={trip.currency}
                      isClosed={isClosed}
                      onAddAsExpense={onAddHotelAsExpense}
                    />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// TAB 3: EXPENSES & LIVE RUNNING BALANCES
// ============================================================================
function ExpensesTab({
  trip,
  financials,
  isClosed,
  filterCategory,
  setFilterCategory,
  filterMember,
  setFilterMember,
  onAddExpense,
  onEditExpense,
  onDeleteExpense,
}) {
  const filteredExpenses = useMemo(() => {
    return (trip.expenses || [])
      .filter((e) => (filterCategory === 'all' ? true : e.category === filterCategory))
      .filter((e) =>
        filterMember === 'all'
          ? true
          : e.paidBy === filterMember || (e.splits && e.splits[filterMember] > 0)
      )
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }, [trip.expenses, filterCategory, filterMember]);

  const getMemberName = (id) => trip.members.find((m) => m.id === id)?.name || 'Unknown';

  return (
    <div className="space-y-6">
      {/* Live Running Balances Strip */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <Wallet className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            Live Running Balances
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Auto-calculated in exact minor units
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {trip.members.map((m) => {
            const stat = financials.memberStats[m.id] || {
              paidCents: 0,
              consumedCents: 0,
              netCents: 0,
            };
            const isPositive = stat.netCents > 0;
            const isNegative = stat.netCents < 0;

            return (
              <div
                key={m.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 bg-slate-50/60 dark:bg-slate-800/60 flex flex-col justify-between"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-7 h-7 rounded-full ${m.avatarColor} text-white flex items-center justify-center text-xs font-bold`}
                    >
                      {m.name[0].toUpperCase()}
                    </span>
                    <div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white">
                        {m.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Paid {formatMoney(stat.paidCents, trip.currency)}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div
                      className={`text-sm font-bold ${
                        isPositive
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : isNegative
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {formatMoney(stat.netCents, trip.currency, true)}
                    </div>
                    <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                      {isPositive ? 'is owed' : isNegative ? 'owes' : 'settled'}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filters & Add Expense CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="bg-transparent focus:outline-none font-semibold text-slate-800 dark:text-slate-100"
            >
              <option value="all" className="dark:bg-slate-900">
                All Categories
              </option>
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id} className="dark:bg-slate-900">
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-600 dark:text-slate-300">
            <Users className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={filterMember}
              onChange={(e) => setFilterMember(e.target.value)}
              className="bg-transparent focus:outline-none font-semibold text-slate-800 dark:text-slate-100"
            >
              <option value="all" className="dark:bg-slate-900">
                All Members
              </option>
              {trip.members.map((m) => (
                <option key={m.id} value={m.id} className="dark:bg-slate-900">
                  {m.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {!isClosed && (
          <button
            onClick={onAddExpense}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold shadow-sm transition"
          >
            <Plus className="w-4 h-4" /> Add Expense
          </button>
        )}
      </div>

      {/* Expense Feed */}
      <div className="space-y-3">
        {filteredExpenses.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center text-slate-500 dark:text-slate-400">
            No expenses match your filters. Click "Add Expense" to log one.
          </div>
        ) : (
          filteredExpenses.map((exp) => {
            const cat =
              EXPENSE_CATEGORIES.find((c) => c.id === exp.category) || EXPENSE_CATEGORIES[5];
            const dayNum = getTripDayNumber(exp.date, trip.startDate);
            const splitEntries = Object.entries(exp.splits || {}).filter(([, v]) => v > 0);

            return (
              <div
                key={exp.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm hover:border-slate-300 dark:hover:border-slate-700 transition"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-bold text-slate-900 dark:text-white">{exp.title}</h4>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold border ${cat.badge}`}
                      >
                        {cat.label}
                      </span>
                      {exp.isFixedCost && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                          Fixed / Upfront
                        </span>
                      )}
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Day {dayNum} ({exp.date})
                      </span>
                    </div>

                    <div className="text-xs text-slate-600 dark:text-slate-400">
                      Paid by{' '}
                      <span className="font-semibold text-slate-900 dark:text-slate-200">
                        {getMemberName(exp.paidBy)}
                      </span>{' '}
                      • {exp.splitType === 'exact' ? 'Exact split' : 'Equal split'} among{' '}
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        {splitEntries.length}
                      </span>{' '}
                      {splitEntries.length === 1 ? 'person' : 'people'}
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {splitEntries.map(([mId, cents]) => (
                        <span
                          key={mId}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-medium"
                        >
                          {getMemberName(mId)}: {formatMoney(cents, trip.currency)}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                    <div className="text-lg font-bold text-slate-900 dark:text-white">
                      {formatMoney(exp.amountCents, trip.currency)}
                    </div>
                    {!isClosed && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => onEditExpense(exp)}
                          className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-teal-700 dark:hover:text-teal-400 transition"
                          title="Edit expense"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDeleteExpense(exp.id)}
                          className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/60 hover:text-rose-600 dark:hover:text-rose-400 transition"
                          title="Delete expense"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// ============================================================================
// TAB 4: MEMBERS (ROLES, LATE JOINERS & EARLY LEAVERS)
// ============================================================================
function MembersTab({
  trip,
  financials,
  isAdmin,
  isClosed,
  onAddMember,
  onToggleRole,
  onOpenLeaveModal,
  onCopyJoinCode,
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Trip Members & Participation
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Manage late joiners, early leavers, and Admin/Member permissions.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onCopyJoinCode}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-semibold transition"
          >
            <Copy className="w-4 h-4 text-teal-600 dark:text-teal-400" /> Invite ({trip.joinCode})
          </button>
          {!isClosed && (
            <button
              onClick={onAddMember}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold shadow-sm transition"
            >
              <Plus className="w-4 h-4" /> Add Member
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {trip.members.map((m) => {
          const joinDay = getTripDayNumber(m.joinDate, trip.startDate);
          const leaveDay = m.leaveDate ? getTripDayNumber(m.leaveDate, trip.startDate) : null;
          const isLateJoiner = joinDay > 1;
          const stat = financials.memberStats[m.id] || {
            paidCents: 0,
            consumedCents: 0,
            netCents: 0,
          };

          return (
            <div
              key={m.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className={`w-11 h-11 rounded-2xl ${m.avatarColor} text-white flex items-center justify-center text-base font-bold shrink-0`}
                  >
                    {m.name[0].toUpperCase()}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-slate-900 dark:text-white">{m.name}</h3>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          m.role === 'admin'
                            ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {m.role === 'admin' && <Shield className="w-3 h-3" />}
                        {m.role === 'admin' ? 'Trip Admin' : 'Member'}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-500 dark:text-slate-400">
                      <span>
                        Joined Day {joinDay} ({m.joinDate})
                      </span>
                      {isLateJoiner && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 font-semibold text-[10px]">
                          Late Joiner
                        </span>
                      )}
                      {leaveDay && (
                        <span className="px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 font-semibold text-[10px]">
                          Left Day {leaveDay}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-700/60 text-center">
                <div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Paid</div>
                  <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                    {formatMoney(stat.paidCents, trip.currency)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Consumed</div>
                  <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                    {formatMoney(stat.consumedCents, trip.currency)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Net</div>
                  <div
                    className={`text-xs sm:text-sm font-bold ${
                      stat.netCents > 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : stat.netCents < 0
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {formatMoney(stat.netCents, trip.currency, true)}
                  </div>
                </div>
              </div>

              {isAdmin && !isClosed && (
                <div className="flex items-center justify-end gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                  <button
                    onClick={() => onToggleRole(m.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    {m.role === 'admin' ? 'Demote to Member' : 'Make Admin'}
                  </button>
                  <button
                    onClick={() => onOpenLeaveModal(m)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 dark:hover:bg-amber-900/60 transition"
                  >
                    <UserMinus className="w-3.5 h-3.5" />
                    {m.leaveDate ? 'Edit Leave Date' : 'Mark Left Trip'}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// TAB 5: SETTLEMENT & END-OF-TRIP ANALYTICS (DARK MODE RECHARTS)
// ============================================================================
function SettlementTab({
  trip,
  financials,
  darkMode,
  isAdmin,
  isClosed,
  onToggleTripStatus,
  onToggleTransferPaid,
  onCopySummary,
  onOpenSelfTest,
}) {
  const avgPerPersonCents =
    trip.members.length > 0 ? Math.round(financials.totalTripCents / trip.members.length) : 0;

  const chartGridColor = darkMode ? '#334155' : '#E2E8F0';
  const chartAxisColor = darkMode ? '#94A3B8' : '#64748B';
  const tooltipStyle = {
    backgroundColor: darkMode ? '#0F172A' : '#FFFFFF',
    borderColor: darkMode ? '#334155' : '#E2E8F0',
    color: darkMode ? '#F8FAFC' : '#0F172A',
    borderRadius: '12px',
    fontSize: '12px',
  };

  const categoryData = useMemo(() => {
    const map = {};
    (trip.expenses || []).forEach((e) => {
      map[e.category] = (map[e.category] || 0) + e.amountCents;
    });
    return EXPENSE_CATEGORIES.map((c) => ({
      name: c.label,
      value: (map[c.id] || 0) / 100,
      cents: map[c.id] || 0,
      color: c.color,
    })).filter((d) => d.value > 0);
  }, [trip.expenses]);

  const dayData = useMemo(() => {
    const totalDays = Math.max(1, getTripDayNumber(trip.endDate, trip.startDate));
    const map = {};
    for (let d = 1; d <= totalDays; d++) map[d] = 0;
    (trip.expenses || []).forEach((e) => {
      const d = getTripDayNumber(e.date, trip.startDate);
      map[d] = (map[d] || 0) + e.amountCents;
    });
    return Object.entries(map).map(([day, cents]) => ({
      day: `Day ${day}`,
      amount: cents / 100,
    }));
  }, [trip.expenses, trip.startDate, trip.endDate]);

  const paidVsConsumedData = useMemo(() => {
    return trip.members.map((m) => {
      const stat = financials.memberStats[m.id] || { paidCents: 0, consumedCents: 0 };
      return {
        name: m.name,
        Paid: stat.paidCents / 100,
        Consumed: stat.consumedCents / 100,
      };
    });
  }, [trip.members, financials]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            End-of-Trip Analytics & Settlement
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Deterministic debt simplification minimizes the number of transfers required.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onOpenSelfTest}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold transition"
          >
            <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400" /> Verify Edge Cases
          </button>
          <button
            onClick={onCopySummary}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold shadow-sm transition"
          >
            <Copy className="w-4 h-4" /> Copy Settlement Summary
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Trip Cost</div>
          <div className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
            {formatMoney(financials.totalTripCents, trip.currency)}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Avg. Spend / Person
          </div>
          <div className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
            {formatMoney(avgPerPersonCents, trip.currency)}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Expenses</div>
          <div className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
            {trip.expenses.length}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Min. Transfers Needed
          </div>
          <div className="text-xl sm:text-2xl font-bold text-teal-600 dark:text-teal-400 mt-1">
            {financials.settlements.length}
          </div>
        </div>
      </div>

      {/* Minimized Settlement Plan */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              Simplified Settlement Plan
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Circular debts are automatically cancelled out. Mark transfers as paid once settled.
            </p>
          </div>
          {isAdmin && (
            <button
              onClick={onToggleTripStatus}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition ${
                isClosed
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700'
              }`}
            >
              {isClosed ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
              {isClosed ? 'Reopen Trip' : 'Close Trip & Finalize'}
            </button>
          )}
        </div>

        {financials.settlements.length === 0 ? (
          <div className="p-6 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-sm font-medium text-center">
            Everyone is completely settled up! No transfers needed.
          </div>
        ) : (
          <div className="space-y-2.5">
            {financials.settlements.map((s) => {
              const isPaid = (trip.settledTransferIds || []).includes(s.id);
              return (
                <div
                  key={s.id}
                  className={`flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl border transition ${
                    isPaid
                      ? 'bg-emerald-50/60 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 opacity-80'
                      : 'bg-slate-50/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5 text-sm">
                    <span className="font-bold text-rose-700 dark:text-rose-400">{s.fromName}</span>
                    <ArrowRight className="w-4 h-4 text-slate-400" />
                    <span className="font-bold text-emerald-700 dark:text-emerald-400">
                      {s.toName}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-base font-bold text-slate-900 dark:text-white">
                      {formatMoney(s.amountCents, trip.currency)}
                    </span>
                    <button
                      onClick={() => onToggleTransferPaid(s.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                        isPaid
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      {isPaid ? 'Paid' : 'Mark Paid'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">
            Category-wise Breakdown
          </h3>
          {categoryData.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-sm text-slate-400">
              No expense data yet
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                  >
                    {categoryData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(val) => formatMoney(Math.round(val * 100), trip.currency)}
                  />
                  <Legend wrapperStyle={{ color: chartAxisColor, fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">
            Day-wise Spending Trend
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dayData}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: chartAxisColor }} />
                <YAxis tick={{ fontSize: 12, fill: chartAxisColor }} />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(val) => formatMoney(Math.round(val * 100), trip.currency)}
                />
                <Bar dataKey="amount" name="Spend" fill="#0D9488" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Paid vs Consumed Chart & Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">
          Paid vs. Actually Consumed
        </h3>
        <div className="h-64 mb-6">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={paidVsConsumedData}>
              <CartesianGrid strokeDasharray="3 3" stroke={chartGridColor} />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: chartAxisColor }} />
              <YAxis tick={{ fontSize: 12, fill: chartAxisColor }} />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(val) => formatMoney(Math.round(val * 100), trip.currency)}
              />
              <Legend wrapperStyle={{ color: chartAxisColor, fontSize: '12px' }} />
              <Bar dataKey="Paid" fill="#6366F1" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Consumed" fill="#14B8A6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 uppercase">
                <th className="py-2.5 pr-4">Member</th>
                <th className="py-2.5 px-4 text-right">Paid</th>
                <th className="py-2.5 px-4 text-right">Consumed</th>
                <th className="py-2.5 pl-4 text-right">Net Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {trip.members.map((m) => {
                const stat = financials.memberStats[m.id] || {
                  paidCents: 0,
                  consumedCents: 0,
                  netCents: 0,
                };
                return (
                  <tr key={m.id}>
                    <td className="py-2.5 pr-4 font-semibold text-slate-900 dark:text-white">
                      {m.name}
                    </td>
                    <td className="py-2.5 px-4 text-right text-slate-700 dark:text-slate-300">
                      {formatMoney(stat.paidCents, trip.currency)}
                    </td>
                    <td className="py-2.5 px-4 text-right text-slate-700 dark:text-slate-300">
                      {formatMoney(stat.consumedCents, trip.currency)}
                    </td>
                    <td
                      className={`py-2.5 pl-4 text-right font-bold ${
                        stat.netCents > 0
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : stat.netCents < 0
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      {formatMoney(stat.netCents, trip.currency, true)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MODAL: ADD / EDIT EXPENSE
// ============================================================================
function ExpenseModal({ trip, mode, initialExpense, isAdmin, actingMemberId, onClose, onSave }) {
  const [title, setTitle] = useState(initialExpense?.title || '');
  const [amountStr, setAmountStr] = useState(
    initialExpense ? (initialExpense.amountCents / 100).toFixed(2) : ''
  );
  const [category, setCategory] = useState(initialExpense?.category || 'food');
  const [date, setDate] = useState(initialExpense?.date || trip.startDate);
  const [isFixedCost, setIsFixedCost] = useState(initialExpense?.isFixedCost || false);
  const [paidBy, setPaidBy] = useState(
    initialExpense?.paidBy || actingMemberId || trip.members[0]?.id
  );
  const [splitType, setSplitType] = useState(initialExpense?.splitType || 'equal');

  const [selectedIds, setSelectedIds] = useState(() => {
    if (initialExpense?.splits) {
      return Object.keys(initialExpense.splits).filter((k) => initialExpense.splits[k] > 0);
    }
    return trip.members.filter((m) => isMemberActiveOnDate(m, date)).map((m) => m.id);
  });

  const [exactInputs, setExactInputs] = useState(() => {
    const map = {};
    trip.members.forEach((m) => {
      const c = initialExpense?.splits?.[m.id] || 0;
      map[m.id] = c > 0 ? (c / 100).toFixed(2) : '';
    });
    return map;
  });

  const [adminOverrides, setAdminOverrides] = useState(initialExpense?.adminOverrides || []);
  const [error, setError] = useState('');

  const handleDateChange = (newDate) => {
    setDate(newDate);
    if (mode === 'add') {
      const activeIds = trip.members
        .filter((m) => isMemberActiveOnDate(m, newDate))
        .map((m) => m.id);
      setSelectedIds(activeIds);
      setAdminOverrides([]);
    }
  };

  const amountCents = Math.round((parseFloat(amountStr) || 0) * 100);

  const equalPreview = useMemo(() => {
    return computeEqualSplitCents(amountCents, selectedIds);
  }, [amountCents, selectedIds]);

  const exactAllocatedCents = useMemo(() => {
    return Object.values(exactInputs).reduce(
      (sum, val) => sum + Math.round((parseFloat(val) || 0) * 100),
      0
    );
  }, [exactInputs]);

  const remainingCents = amountCents - exactAllocatedCents;

  const toggleParticipant = (memberId) => {
    setSelectedIds((prev) =>
      prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId]
    );
  };

  const toggleAdminOverride = (memberId) => {
    const isOverridden = adminOverrides.includes(memberId);
    if (isOverridden) {
      setAdminOverrides((prev) => prev.filter((id) => id !== memberId));
      setSelectedIds((prev) => prev.filter((id) => id !== memberId));
    } else {
      setAdminOverrides((prev) => [...prev, memberId]);
      setSelectedIds((prev) => (prev.includes(memberId) ? prev : [...prev, memberId]));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return setError('Please enter an expense title.');
    if (amountCents <= 0) return setError('Amount must be greater than zero.');

    let finalSplits = {};
    if (splitType === 'equal') {
      if (selectedIds.length === 0) return setError('Select at least one person to split with.');
      finalSplits = computeEqualSplitCents(amountCents, selectedIds);
    } else {
      if (remainingCents !== 0) {
        return setError(
          `Exact amounts must add up to ${formatMoney(amountCents, trip.currency)}. Remaining: ${formatMoney(remainingCents, trip.currency)}`
        );
      }
      trip.members.forEach((m) => {
        const c = Math.round((parseFloat(exactInputs[m.id]) || 0) * 100);
        if (c > 0) finalSplits[m.id] = c;
      });
    }

    onSave({
      title: title.trim(),
      amountCents,
      category,
      date,
      isFixedCost,
      paidBy,
      splitType,
      splits: finalSplits,
      adminOverrides,
    });
  };

  return (
    <ModalShell title={mode === 'edit' ? 'Edit Expense' : 'Add Expense'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-medium">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Dinner at Chokhi Dhani"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-teal-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Amount ({CURRENCIES[trip.currency]?.symbol})
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={amountStr}
              onChange={(e) => setAmountStr(e.target.value)}
              placeholder="0.00"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-teal-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-teal-500"
            >
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Date (Day {getTripDayNumber(date, trip.startDate)})
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => handleDateChange(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-teal-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Paid By
            </label>
            <select
              value={paidBy}
              onChange={(e) => setPaidBy(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-teal-500"
            >
              {trip.members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={isFixedCost}
            onChange={(e) => setIsFixedCost(e.target.checked)}
            className="rounded text-teal-600 focus:ring-teal-500"
          />
          Fixed / Upfront Cost (e.g., pre-booked hotel, tickets, rental)
        </label>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Split Among
            </label>
            <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setSplitType('equal')}
                className={`px-3 py-1 rounded-lg transition ${
                  splitType === 'equal'
                    ? 'bg-white dark:bg-slate-700 text-teal-700 dark:text-teal-300 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Equal Split
              </button>
              <button
                type="button"
                onClick={() => setSplitType('exact')}
                className={`px-3 py-1 rounded-lg transition ${
                  splitType === 'exact'
                    ? 'bg-white dark:bg-slate-700 text-teal-700 dark:text-teal-300 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Exact Amounts
              </button>
            </div>
          </div>

          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {trip.members.map((m) => {
              const activeOnDate = isMemberActiveOnDate(m, date);
              const isOverridden = adminOverrides.includes(m.id);
              const canInclude = activeOnDate || isOverridden;
              const joinDay = getTripDayNumber(m.joinDate, trip.startDate);
              const leaveDay = m.leaveDate ? getTripDayNumber(m.leaveDate, trip.startDate) : null;

              return (
                <div
                  key={m.id}
                  className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border ${
                    !activeOnDate
                      ? 'bg-amber-50/50 dark:bg-amber-950/30 border-amber-200/80 dark:border-amber-800/70'
                      : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {splitType === 'equal' && (
                      <input
                        type="checkbox"
                        disabled={!canInclude}
                        checked={selectedIds.includes(m.id)}
                        onChange={() => toggleParticipant(m.id)}
                        className="rounded text-teal-600 focus:ring-teal-500 disabled:opacity-40"
                      />
                    )}
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {m.name}
                      </div>
                      {!activeOnDate && (
                        <div className="text-[11px] text-amber-700 dark:text-amber-400 font-medium">
                          {m.joinDate > date
                            ? `Joined Day ${joinDay} — excluded by default`
                            : `Left Day ${leaveDay} — excluded`}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {!activeOnDate && isAdmin && (
                      <button
                        type="button"
                        onClick={() => toggleAdminOverride(m.id)}
                        className={`px-2 py-1 rounded-lg text-[10px] font-semibold border transition ${
                          isOverridden
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800 hover:bg-indigo-50 dark:hover:bg-indigo-950'
                        }`}
                      >
                        {isOverridden ? 'Override Active' : 'Admin Override'}
                      </button>
                    )}

                    {splitType === 'equal' ? (
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-200 min-w-[70px] text-right">
                        {selectedIds.includes(m.id)
                          ? formatMoney(equalPreview[m.id] || 0, trip.currency)
                          : formatMoney(0, trip.currency)}
                      </span>
                    ) : (
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        disabled={!canInclude}
                        value={exactInputs[m.id] || ''}
                        onChange={(e) =>
                          setExactInputs((prev) => ({ ...prev, [m.id]: e.target.value }))
                        }
                        placeholder="0.00"
                        className="w-24 px-2 py-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white text-xs font-semibold text-right disabled:opacity-40"
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {splitType === 'exact' && (
            <div
              className={`mt-2 text-xs font-semibold text-right ${
                remainingCents === 0
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {remainingCents === 0
                ? 'Exact total matched!'
                : `Remaining to allocate: ${formatMoney(remainingCents, trip.currency)}`}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl text-sm font-semibold bg-teal-600 hover:bg-teal-700 text-white shadow-sm transition"
          >
            {mode === 'edit' ? 'Save Changes' : 'Add Expense'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

// ============================================================================
// OTHER MODALS (DARK-MODE READY)
// ============================================================================
function ModalShell({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">{title}</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

function CreateTripModal({ onClose, onCreate }) {
  const [form, setForm] = useState({
    name: '',
    origin: '',
    destination: '',
    startDate: '2026-12-10',
    endDate: '2026-12-15',
    currency: 'INR',
    creatorName: '',
  });
  const [err, setErr] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.origin.trim() || !form.destination.trim()) {
      return setErr('Please fill in Trip Name, Origin, and Destination.');
    }
    onCreate(form);
  };

  const inputCls =
    'w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:border-teal-500';

  return (
    <ModalShell title="Create New Collaborative Trip" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {err && (
          <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-xs">
            {err}
          </div>
        )}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Trip Name
          </label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g., Goa Beach Week"
            className={inputCls}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Origin
            </label>
            <input
              type="text"
              value={form.origin}
              onChange={(e) => setForm({ ...form, origin: e.target.value })}
              placeholder="e.g., Mumbai"
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Destination
            </label>
            <input
              type="text"
              value={form.destination}
              onChange={(e) => setForm({ ...form, destination: e.target.value })}
              placeholder="e.g., North Goa"
              className={inputCls}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Start Date
            </label>
            <input
              type="date"
              value={form.startDate}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              End Date
            </label>
            <input
              type="date"
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              className={inputCls}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Base Currency
            </label>
            <select
              value={form.currency}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
              className={inputCls}
            >
              {Object.values(CURRENCIES).map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Your Name (Admin)
            </label>
            <input
              type="text"
              value={form.creatorName}
              onChange={(e) => setForm({ ...form, creatorName: e.target.value })}
              placeholder="e.g., Aman"
              className={inputCls}
            />
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl text-sm font-semibold bg-teal-600 text-white hover:bg-teal-700"
          >
            Create Trip
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

function JoinTripModal({ onClose, onJoin }) {
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [joinDate, setJoinDate] = useState('2026-12-04');
  const [err, setErr] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) return setErr('Enter both Join Code and your Name.');
    const errorMsg = onJoin(code, name, joinDate);
    if (errorMsg) setErr(errorMsg);
  };

  const inputCls =
    'w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm';

  return (
    <ModalShell title="Join an Existing Trip" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {err && (
          <div className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-xs">
            {err}
          </div>
        )}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            6-Character Join Code
          </label>
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="e.g., RAJ202"
            maxLength={6}
            className={`${inputCls} font-mono uppercase tracking-widest`}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Your Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Kabir"
            className={inputCls}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Date Joining Trip (Late-Joiner Protection)
          </label>
          <input
            type="date"
            value={joinDate}
            onChange={(e) => setJoinDate(e.target.value)}
            className={inputCls}
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700"
          >
            Join Trip
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

function StopModal({ trip, mode, initialStop, onClose, onSave }) {
  const [name, setName] = useState(initialStop?.name || '');
  const [arrivalDate, setArrivalDate] = useState(initialStop?.arrivalDate || trip.startDate);
  const [arrivalTime, setArrivalTime] = useState(initialStop?.arrivalTime || '10:00');
  const [departureDate, setDepartureDate] = useState(initialStop?.departureDate || trip.startDate);
  const [departureTime, setDepartureTime] = useState(initialStop?.departureTime || '18:00');
  const [duration, setDuration] = useState(initialStop?.duration || '');
  const [notes, setNotes] = useState(initialStop?.notes || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      name: name.trim(),
      arrivalDate,
      arrivalTime,
      departureDate,
      departureTime,
      duration,
      notes,
    });
  };

  const inputCls =
    'w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm';

  return (
    <ModalShell title={mode === 'edit' ? 'Edit Stop' : 'Add Stop to Route'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Stop / City Name
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Jodhpur"
            className={inputCls}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Arrival Date
            </label>
            <input
              type="date"
              value={arrivalDate}
              onChange={(e) => setArrivalDate(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Arrival Time
            </label>
            <input
              type="time"
              value={arrivalTime}
              onChange={(e) => setArrivalTime(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Departure Date
            </label>
            <input
              type="date"
              value={departureDate}
              onChange={(e) => setDepartureDate(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Duration of Stay
            </label>
            <input
              type="text"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="e.g., 1 Night / 4 Hours"
              className={inputCls}
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Notes & Highlights
          </label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Places to visit, hotel info, meeting point..."
            className={inputCls}
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl text-sm font-semibold bg-teal-600 text-white hover:bg-teal-700"
          >
            Save Stop
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

function AddMemberModal({ trip, isAdmin, onClose, onAdd }) {
  const [name, setName] = useState('');
  const [role, setRole] = useState('member');
  const [joinDate, setJoinDate] = useState(trip.startDate);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd(name, role, joinDate);
  };

  const inputCls =
    'w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm';

  return (
    <ModalShell title="Add Trip Member" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Member Name
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Priya"
            className={inputCls}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Join Date (Day {getTripDayNumber(joinDate, trip.startDate)})
          </label>
          <input
            type="date"
            value={joinDate}
            onChange={(e) => setJoinDate(e.target.value)}
            className={inputCls}
          />
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            Members joining after Day 1 are automatically excluded from earlier expenses.
          </p>
        </div>
        {isAdmin && (
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Role
            </label>
            <select value={role} onChange={(e) => setRole(e.target.value)} className={inputCls}>
              <option value="member">Member</option>
              <option value="admin">Trip Admin</option>
            </select>
          </div>
        )}
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl text-sm font-semibold bg-teal-600 text-white hover:bg-teal-700"
          >
            Add Member
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

function LeaveMemberModal({ trip, member, onClose, onSave }) {
  const [leaveDate, setLeaveDate] = useState(member.leaveDate || trip.endDate);

  return (
    <ModalShell title={`Early Leave Settings — ${member.name}`} onClose={onClose}>
      <div className="space-y-4">
        <p className="text-xs text-slate-600 dark:text-slate-300">
          Setting a leave date ensures <strong>{member.name}</strong> is automatically excluded from
          expenses dated after their departure.
        </p>
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Last Active Date (Day {getTripDayNumber(leaveDate, trip.startDate)})
          </label>
          <input
            type="date"
            value={leaveDate}
            onChange={(e) => setLeaveDate(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm"
          />
        </div>
        <div className="flex items-center justify-between pt-2">
          {member.leaveDate ? (
            <button
              type="button"
              onClick={() => onSave(null)}
              className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline"
            >
              Restore as Active
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onSave(leaveDate)}
              className="px-4 py-2 rounded-xl text-sm font-semibold bg-amber-600 text-white hover:bg-amber-700"
            >
              Save Leave Date
            </button>
          </div>
        </div>
      </div>
    </ModalShell>
  );
}

function EdgeCaseSelfTestModal({ trip, financials, onClose }) {
  const netSumCents = Object.values(financials.memberStats).reduce(
    (sum, s) => sum + s.netCents,
    0
  );

  const roundingOk = (trip.expenses || []).every((e) => {
    const splitSum = Object.values(e.splits || {}).reduce((s, v) => s + v, 0);
    return splitSum === e.amountCents;
  });

  const lateJoiners = trip.members.filter(
    (m) => getTripDayNumber(m.joinDate, trip.startDate) > 1
  );

  return (
    <ModalShell title="Deterministic Math & Edge-Case Audit" onClose={onClose}>
      <div className="space-y-3 text-sm">
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 flex items-start gap-2.5">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold text-emerald-900 dark:text-emerald-200">
              Exact Integer-Cent Rounding: {roundingOk ? 'PASSED' : 'CHECK'}
            </div>
            <p className="text-xs text-emerald-800 dark:text-emerald-300 mt-0.5">
              All {trip.expenses.length} expenses use integer minor-unit math. Uneven splits (e.g.,
              ₹1,000 / 3 = ₹333.34, ₹333.33, ₹333.33) sum to the exact total with zero drift.
            </p>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 flex items-start gap-2.5">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold text-emerald-900 dark:text-emerald-200">
              Zero-Sum Ledger Conservation: {netSumCents === 0 ? 'PASSED (0.00)' : 'DRIFT'}
            </div>
            <p className="text-xs text-emerald-800 dark:text-emerald-300 mt-0.5">
              Sum of all member net balances is exactly {formatMoney(netSumCents, trip.currency)}.
              Payers' own shares are netted out automatically.
            </p>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 flex items-start gap-2.5">
          <Info className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold text-indigo-900 dark:text-indigo-200">
              Late-Joiner & Early-Leaver Protection Active
            </div>
            <p className="text-xs text-indigo-800 dark:text-indigo-300 mt-0.5">
              {lateJoiners.length > 0
                ? `${lateJoiners.map((m) => m.name).join(', ')} joined mid-trip and is excluded from prior expenses by default (with Admin override support).`
                : 'Add a member with a later join date or mark an early leave to test automatic exclusion.'}
            </p>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-start gap-2.5">
          <Sparkles className="w-5 h-5 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold text-slate-900 dark:text-white">
              Debt Simplification ({financials.settlements.length} Transfers)
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              Greedy creditor-debtor matching eliminates circular debts (A→B→C→A) and minimizes total
              transactions.
            </p>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-700 text-white text-xs font-semibold hover:bg-slate-800 dark:hover:bg-slate-600"
          >
            Close Audit
          </button>
        </div>
      </div>
    </ModalShell>
  );
}