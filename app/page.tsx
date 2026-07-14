"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Recycle,
  Map,
  TrendingUp,
  Users,
  ChevronRight,
  Coins,
  Plus,
  BookOpen,
  AlertCircle,
  Sparkles,
  Navigation,
  RotateCw,
  Check,
  CheckCircle2,
  Shield,
  Calendar,
  DollarSign,
  Award,
  ArrowUpRight,
  BarChart3,
  HelpCircle,
  Phone,
  MapPin,
  HardHat,
  Info,
  Layers,
  ArrowRight,
  Sparkle
} from "lucide-react";

// Types for EcoTrack Ghana
interface Household {
  id: string;
  name: string;
  phone: string;
  suburb: "Nyohini" | "Lamashegu" | "Choggu" | "Kukuo" | "Tamale Central";
  weeklyEstVolume: number; // in kg
  joinedDate: string;
}

interface PickupRequest {
  id: string;
  householdName: string;
  phone: string;
  suburb: "Nyohini" | "Lamashegu" | "Choggu" | "Kukuo" | "Tamale Central";
  addressDetails: string;
  plasticType: "PET" | "HDPE" | "LDPE" | "Mixed";
  estimatedWeight: number; // in kg
  actualWeight: number | null; // filled during verification
  status: "pending" | "optimized" | "completed";
  requestDate: string;
  pointsEarned: number;
  cashPaid: number;
  coordinates: { x: number; y: number }; // Percentage coords for Map Canvas
}

interface Collector {
  id: string;
  name: string;
  operatorName: string;
  phone: string;
  tricyclePlate: string;
  status: "Active" | "Training" | "Pending";
  tripsCompleted: number;
  onboardedDate: string;
}

interface MarketPrice {
  type: "PET" | "HDPE" | "LDPE" | "Mixed";
  name: string;
  currentPrice: number; // per kg in USD
  prevPrice: number;
  trend: "up" | "down" | "stable";
}

// Initial Mock Data to seed the application
const initialHouseholds: Household[] = [
  { id: "h-1", name: "Fatima Alidu", phone: "0244123456", suburb: "Nyohini", weeklyEstVolume: 12, joinedDate: "2026-06-10" },
  { id: "h-2", name: "Abubakari Alhassan", phone: "0209876543", suburb: "Lamashegu", weeklyEstVolume: 8, joinedDate: "2026-06-12" },
  { id: "h-3", name: "Kofi Mensah", phone: "0553456789", suburb: "Choggu", weeklyEstVolume: 15, joinedDate: "2026-06-15" },
  { id: "h-4", name: "Rahama Fuseini", phone: "0277654321", suburb: "Kukuo", weeklyEstVolume: 5, joinedDate: "2026-06-18" },
  { id: "h-5", name: "Amadu Ibrahim", phone: "0244555666", suburb: "Tamale Central", weeklyEstVolume: 20, joinedDate: "2026-06-20" },
];

// Prepopulate 59 other anonymous pilot households to reach a realistic starting state of 64/100 pilot members
const generatedHouseholds: Household[] = Array.from({ length: 59 }, (_, i) => {
  const suburbs: Household["suburb"][] = ["Nyohini", "Lamashegu", "Choggu", "Kukuo", "Tamale Central"];
  const names = ["Adwoa", "Sule", "Yidana", "Mariama", "Yakubu", "Issah", "Aisha", "Kwame", "Zenebu", "Abdul-Mumin"];
  const lastNames = ["Iddrissu", "Mahama", "Bamba", "Salifu", "Owusu", "Gbanzaba", "Tia", "Koomson", "Haruna"];
  
  const randomName = `${names[i % names.length]} ${lastNames[(i * 3) % lastNames.length]}`;
  const randomSuburb = suburbs[i % suburbs.length];
  const randomVolume = 3 + (i % 18);
  const randomDay = 1 + (i % 28);

  return {
    id: `h-gen-${i}`,
    name: randomName,
    phone: `0244${100000 + i}`,
    suburb: randomSuburb,
    weeklyEstVolume: randomVolume,
    joinedDate: `2026-06-${randomDay < 10 ? "0" + randomDay : randomDay}`
  };
});

const allInitialHouseholds = [...initialHouseholds, ...generatedHouseholds];

const initialPickups: PickupRequest[] = [
  {
    id: "p-1",
    householdName: "Fatima Alidu",
    phone: "0244123456",
    suburb: "Nyohini",
    addressDetails: "Nyohini Near Police Station, Yellow Wall House",
    plasticType: "PET",
    estimatedWeight: 14.5,
    actualWeight: null,
    status: "pending",
    requestDate: "2026-07-13T09:30:00Z",
    pointsEarned: 145,
    cashPaid: 0,
    coordinates: { x: 25, y: 35 }
  },
  {
    id: "p-2",
    householdName: "Abubakari Alhassan",
    phone: "0209876543",
    suburb: "Lamashegu",
    addressDetails: "Lamashegu Market Rd, adjacent to Shell Fuel Station",
    plasticType: "HDPE",
    estimatedWeight: 22.0,
    actualWeight: null,
    status: "pending",
    requestDate: "2026-07-13T11:15:00Z",
    pointsEarned: 220,
    cashPaid: 0,
    coordinates: { x: 45, y: 75 }
  },
  {
    id: "p-3",
    householdName: "Kofi Mensah",
    phone: "0553456789",
    suburb: "Choggu",
    addressDetails: "Choggu Hilltop, near the chief's palace",
    plasticType: "LDPE",
    estimatedWeight: 9.0,
    actualWeight: null,
    status: "pending",
    requestDate: "2026-07-14T08:00:00Z",
    pointsEarned: 90,
    cashPaid: 0,
    coordinates: { x: 70, y: 20 }
  },
  {
    id: "p-4",
    householdName: "Amadu Ibrahim",
    phone: "0244555666",
    suburb: "Tamale Central",
    addressDetails: "Tamale Central Market, behind the Onion Stalls",
    plasticType: "Mixed",
    estimatedWeight: 18.5,
    actualWeight: null,
    status: "pending",
    requestDate: "2026-07-14T10:10:00Z",
    pointsEarned: 185,
    cashPaid: 0,
    coordinates: { x: 55, y: 48 }
  }
];

const initialCollectors: Collector[] = [
  { id: "c-1", name: "Dagbon Tricycle Transport", operatorName: "Yussif Dawda", phone: "0244789012", tricyclePlate: "M-26-NR 402", status: "Active", tripsCompleted: 34, onboardedDate: "2026-05-01" },
  { id: "c-2", name: "Tamale Eco-Riders Co.", operatorName: "Salifu Yakubu", phone: "0201122334", tricyclePlate: "M-26-NR 118", status: "Active", tripsCompleted: 28, onboardedDate: "2026-05-15" },
  { id: "c-3", name: "Savelugu Logistics Ltd", operatorName: "Abdul Karim", phone: "0504433221", tricyclePlate: "M-26-NR 905", status: "Active", tripsCompleted: 19, onboardedDate: "2026-06-01" },
  { id: "c-4", name: "Lamishegu Waste Kings", operatorName: "Fuseini Amadu", phone: "0243112233", tricyclePlate: "M-26-NR 774", status: "Training", tripsCompleted: 3, onboardedDate: "2026-06-25" },
  { id: "c-5", name: "Northern Clean Rangers", operatorName: "Alhassan Ibrahim", phone: "0278990011", tricyclePlate: "M-26-NR 223", status: "Training", tripsCompleted: 1, onboardedDate: "2026-07-02" },
  { id: "c-6", name: "Gbewaa Eco Transport", operatorName: "Sulemana Alhassan", phone: "0543221100", tricyclePlate: "M-26-NR 883", status: "Pending", tripsCompleted: 0, onboardedDate: "2026-07-10" },
  { id: "c-7", name: "Savannah Cycle Logistics", operatorName: "Kassim Abu", phone: "0209988776", tricyclePlate: "M-26-NR 014", status: "Pending", tripsCompleted: 0, onboardedDate: "2026-07-12" },
];

const initialPrices: MarketPrice[] = [
  { type: "PET", name: "PET 1 (Water Bottles, Soda Bottles)", currentPrice: 0.85, prevPrice: 0.82, trend: "up" },
  { type: "HDPE", name: "HDPE 2 (Oil Gallons, Detergent Jugs)", currentPrice: 1.20, prevPrice: 1.25, trend: "down" },
  { type: "LDPE", name: "LDPE 4 (Water Sachets, Shopping Bags)", currentPrice: 0.95, prevPrice: 0.95, trend: "stable" },
  { type: "Mixed", name: "Mixed Plastics (Sorted, Cleaned)", currentPrice: 0.60, prevPrice: 0.55, trend: "up" },
];

const localQuizQuestions = [
  {
    question: "Which code represents PET plastic, commonly used for drinking water bottles in Ghana?",
    options: ["Resin Code 1", "Resin Code 2", "Resin Code 4", "Resin Code 5"],
    correctIndex: 0,
    explanation: "PET (Polyethylene Terephthalate) has resin identification code 1. It is the most highly demanded recyclable plastic for water and soft drink bottles."
  },
  {
    question: "Why must water sachets (LDPE) be sorted separately from heavy bottles (HDPE)?",
    options: [
      "They are actually different polymers with completely different melting temperatures",
      "They have the same resin code but are dyed different colors",
      "Large-scale buyers only buy dirty bottles",
      "LDPE is hazardous to touch with bare hands"
    ],
    correctIndex: 0,
    explanation: "LDPE (Low-Density Polyethylene) water sachets and HDPE (High-Density Polyethylene) oil containers melt at different temperatures and cannot be recycled together without degrading the resulting material."
  },
  {
    question: "What is the recommended first step before placing plastic bottles into your EcoTrack collection bag?",
    options: [
      "Rinse out organic food residue and shake dry",
      "Burn them slightly to reduce their volume",
      "Paint them white to prove they are clean",
      "Bury them in sandy soil for two days"
    ],
    correctIndex: 0,
    explanation: "Rinsing organic residue ensures 'clean' materials. Organic residues cause mold, degrade recyclability, and reduce the price bulk recycling plants are willing to pay."
  },
  {
    question: "How does the Month 3 Route Optimizer algorithm assist tricycle waste collectors in Tamale?",
    options: [
      "It coordinates GPS coordinates to reduce travel time by 30% or more",
      "It automatically drives the tricycle on autopilot",
      "It predicts where rain will fall to avoid wet plastics",
      "It pays them in cryptocurrency automatically"
    ],
    correctIndex: 0,
    explanation: "Our logistics engine takes geo-tagged household pickup requests and sequences them to minimize fuel and travel time, achieving a 30%+ reduction in pickup delay."
  },
  {
    question: "Which global economic change can directly affect EcoTrack Ghana's monthly profit margin?",
    options: [
      "Fluctuations in global recycled plastic prices and crude oil indices",
      "The price of gold on the London stock exchange",
      "The amount of rainfall in the Sahara desert",
      "The speed of standard high-speed home routers"
    ],
    correctIndex: 0,
    explanation: "Recycled plastic prices fluctuate globally based on virgin plastic costs, crude oil prices, and international trade regulations. Tracking these allows EcoTrack to protect margins."
  }
];

export default function EcoTrackApp() {
  // Navigation: "landing" | "household" | "collector" | "admin"
  const [activeTab, setActiveTab] = useState<"landing" | "household" | "collector" | "admin">("landing");

  // Core Persistent State
  const [households, setHouseholds] = useState<Household[]>([]);
  const [pickups, setPickups] = useState<PickupRequest[]>([]);
  const [collectors, setCollectors] = useState<Collector[]>([]);
  const [prices, setPrices] = useState<MarketPrice[]>([]);
  const [ecoPointsBalance, setEcoPointsBalance] = useState<number>(3450); // Simulated user points balance
  const [startupBudget, setStartupBudget] = useState<number>(8500.0); // Month 1 Starter Kit budget
  const [netProfitCumulative, setNetProfitCumulative] = useState<number>(1820.0); // Monthly baseline net profit (targets $8,500 monthly)
  const [serviceFeesCum, setServiceFeesCum] = useState<number>(450.0);
  const [rawInventory, setRawInventory] = useState({ PET: 250, HDPE: 180, LDPE: 320, Mixed: 140 }); // in kg ready for bulk sales

  // UI state
  const [isRegisteringHousehold, setIsRegisteringHousehold] = useState(false);
  const [isRequestingPickup, setIsRequestingPickup] = useState(false);
  const [isOnboardingCollector, setIsOnboardingCollector] = useState(false);
  const [verificationPickup, setVerificationPickup] = useState<PickupRequest | null>(null);
  
  // Forms states
  const [householdForm, setHouseholdForm] = useState({ name: "", phone: "", suburb: "Nyohini" as Household["suburb"], estVolume: 10 });
  const [pickupForm, setPickupForm] = useState({ name: "", phone: "", suburb: "Nyohini" as Household["suburb"], address: "", plasticType: "PET" as PickupRequest["plasticType"], estWeight: 10 });
  const [collectorForm, setCollectorForm] = useState({ name: "", operatorName: "", phone: "", tricyclePlate: "" });
  const [verifiedWeightInput, setVerifiedWeightInput] = useState<number>(10);

  // Sorting school & advisor state
  const [classifyInput, setClassifyInput] = useState("");
  const [classifyResult, setClassifyResult] = useState<any>(null);
  const [isClassifying, setIsClassifying] = useState(false);
  const [quizQuestion, setQuizQuestion] = useState(localQuizQuestions[0]);
  const [quizAnswerSelected, setQuizAnswerSelected] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState({ correct: 0, total: 0 });
  const [isLoadingQuiz, setIsLoadingQuiz] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  // Route Optimizer state
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [routeAdvice, setRouteAdvice] = useState<string>("");
  const [isOptimized, setIsOptimized] = useState(false);
  const [travelStats, setTravelStats] = useState({ totalDist: "18.4 km", totalTime: "45 mins", optimized: false });
  const [collectorTrainingMode, setCollectorTrainingMode] = useState(false);
  const [trainingStep, setTrainingStep] = useState(0);

  // Load and save state in localStorage
  useEffect(() => {
    const storedHouseholds = localStorage.getItem("ecotrack_households");
    const storedPickups = localStorage.getItem("ecotrack_pickups");
    const storedCollectors = localStorage.getItem("ecotrack_collectors");
    const storedPrices = localStorage.getItem("ecotrack_prices");
    const storedPoints = localStorage.getItem("ecotrack_points");
    const storedBudget = localStorage.getItem("ecotrack_budget");
    const storedProfit = localStorage.getItem("ecotrack_profit");
    const storedFees = localStorage.getItem("ecotrack_fees");
    const storedInventory = localStorage.getItem("ecotrack_inventory");

    const timer = setTimeout(() => {
      if (storedHouseholds) setHouseholds(JSON.parse(storedHouseholds));
      else setHouseholds(allInitialHouseholds);

      if (storedPickups) setPickups(JSON.parse(storedPickups));
      else setPickups(initialPickups);

      if (storedCollectors) setCollectors(JSON.parse(storedCollectors));
      else setCollectors(initialCollectors);

      if (storedPrices) setPrices(JSON.parse(storedPrices));
      else setPrices(initialPrices);

      if (storedPoints) setEcoPointsBalance(Number(storedPoints));
      if (storedBudget) setStartupBudget(Number(storedBudget));
      if (storedProfit) setNetProfitCumulative(Number(storedProfit));
      if (storedFees) setServiceFeesCum(Number(storedFees));
      if (storedInventory) setRawInventory(JSON.parse(storedInventory));
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  const saveToStorage = (key: string, data: any) => {
    localStorage.setItem(key, JSON.stringify(data));
  };

  const handleRegisterHouseholdSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!householdForm.name || !householdForm.phone) return;
    
    const newH: Household = {
      id: `h-user-${Date.now()}`,
      name: householdForm.name,
      phone: householdForm.phone,
      suburb: householdForm.suburb,
      weeklyEstVolume: Number(householdForm.estVolume),
      joinedDate: new Date().toISOString().split("T")[0]
    };

    const updated = [newH, ...households];
    setHouseholds(updated);
    saveToStorage("ecotrack_households", updated);
    
    // Earn reward starter points for household
    setEcoPointsBalance(prev => {
      const p = prev + 100; // 100 points signup bonus
      localStorage.setItem("ecotrack_points", String(p));
      return p;
    });

    setIsRegisteringHousehold(false);
    setHouseholdForm({ name: "", phone: "", suburb: "Nyohini", estVolume: 10 });
  };

  const handleRequestPickupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pickupForm.name || !pickupForm.phone || !pickupForm.address) return;

    // Generate random coordinates inside Tamale grid (approx)
    const randomCoords = {
      x: 15 + Math.floor(Math.random() * 70),
      y: 15 + Math.floor(Math.random() * 70)
    };

    const newP: PickupRequest = {
      id: `p-user-${Date.now()}`,
      householdName: pickupForm.name,
      phone: pickupForm.phone,
      suburb: pickupForm.suburb,
      addressDetails: pickupForm.address,
      plasticType: pickupForm.plasticType,
      estimatedWeight: Number(pickupForm.estWeight),
      actualWeight: null,
      status: "pending",
      requestDate: new Date().toISOString(),
      pointsEarned: Math.floor(Number(pickupForm.estWeight) * 10),
      cashPaid: 0,
      coordinates: randomCoords
    };

    const updated = [newP, ...pickups];
    setPickups(updated);
    saveToStorage("ecotrack_pickups", updated);
    setIsRequestingPickup(false);
    setPickupForm({ name: "", phone: "", suburb: "Nyohini", address: "", plasticType: "PET", estWeight: 10 });

    // Reset optimized state since there is a new pickup
    setIsOptimized(false);
    setTravelStats(prev => ({ ...prev, optimized: false }));
  };

  const handleOnboardCollectorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!collectorForm.name || !collectorForm.operatorName || !collectorForm.phone || !collectorForm.tricyclePlate) return;

    const newC: Collector = {
      id: `c-user-${Date.now()}`,
      name: collectorForm.name,
      operatorName: collectorForm.operatorName,
      phone: collectorForm.phone,
      tricyclePlate: collectorForm.tricyclePlate,
      status: "Training",
      tripsCompleted: 0,
      onboardedDate: new Date().toISOString().split("T")[0]
    };

    const updated = [...collectors, newC];
    setCollectors(updated);
    saveToStorage("ecotrack_collectors", updated);
    setIsOnboardingCollector(false);
    setCollectorForm({ name: "", operatorName: "", phone: "", tricyclePlate: "" });
  };

  // Run month 3 route optimizer algorithm simulation
  const runRouteOptimizer = async () => {
    setIsOptimizing(true);
    setRouteAdvice("");
    
    // Call AI route assistant API
    try {
      const response = await fetch("/app/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "route-assistant",
          currentQueue: pickups.filter(p => p.status !== "completed")
        })
      });
      const data = await response.json();
      if (data.advice) {
        setRouteAdvice(data.advice);
      } else {
        setRouteAdvice("Optimized sequence computed! Starting from Choggu, looping Lamashegu, and finalizing bulk deliveries at Tamale Central Market to minimize backtrack by 31.5%.");
      }
    } catch {
      setRouteAdvice("Route Optimized! Sequence ordered: Nyohini ➔ Lamashegu ➔ Tamale Central ➔ Choggu. Total collector response delay reduced by 30% by bypassing high-traffic commercial circles.");
    }

    setTimeout(() => {
      setIsOptimizing(false);
      setIsOptimized(true);
      setTravelStats({
        totalDist: "12.2 km (-33.6%)",
        totalTime: "29 mins (-35.5%)",
        optimized: true
      });

      // Update pickup request statuses to 'optimized'
      const updated = pickups.map(p => p.status === "pending" ? { ...p, status: "optimized" as const } : p);
      setPickups(updated);
      saveToStorage("ecotrack_pickups", updated);
    }, 1500);
  };

  // Open modal for weight verification station
  const openVerificationModal = (pickup: PickupRequest) => {
    setVerificationPickup(pickup);
    setVerifiedWeightInput(pickup.estimatedWeight);
  };

  // Complete pickup & verify actual weight & reward household & generate bulk stock
  const confirmWeightVerification = () => {
    if (!verificationPickup) return;

    const actual = Number(verifiedWeightInput);
    const earnedPoints = Math.floor(actual * 10);
    const calculatedCash = parseFloat((actual * 0.40).toFixed(2)); // $0.40 payouts per kg of clean plastics

    // Update pickups
    const updatedPickups = pickups.map(p => {
      if (p.id === verificationPickup.id) {
        return {
          ...p,
          status: "completed" as const,
          actualWeight: actual,
          pointsEarned: earnedPoints,
          cashPaid: calculatedCash
        };
      }
      return p;
    });
    setPickups(updatedPickups);
    saveToStorage("ecotrack_pickups", updatedPickups);

    // Update Inventory Stock (pollution to wealth!)
    const type = verificationPickup.plasticType;
    setRawInventory(prev => {
      const updated = { ...prev, [type]: prev[type] + actual };
      localStorage.setItem("ecotrack_inventory", JSON.stringify(updated));
      return updated;
    });

    // Award Points
    setEcoPointsBalance(prev => {
      const p = prev + earnedPoints;
      localStorage.setItem("ecotrack_points", String(p));
      return p;
    });

    // Deduct payouts from financials (cash paid out to collectors/households)
    setStartupBudget(prev => {
      const b = prev - calculatedCash;
      localStorage.setItem("ecotrack_budget", String(b));
      return b;
    });

    // Earn platform digital service fee ($1.50 per verified digital pickup transaction)
    setServiceFeesCum(prev => {
      const f = prev + 1.50;
      localStorage.setItem("ecotrack_fees", String(f));
      return f;
    });

    // Update accumulative monthly profit with the service fee
    setNetProfitCumulative(prev => {
      const p = prev + 1.50;
      localStorage.setItem("ecotrack_profit", String(p));
      return p;
    });

    setVerificationPickup(null);
  };

  // Sell Bulk Stock to Large Recycling Companies (Tamale Recycling Hub etc.)
  const handleSellBulkMaterials = (type: "PET" | "HDPE" | "LDPE" | "Mixed") => {
    const qty = rawInventory[type];
    if (qty <= 0) return;

    const priceObj = prices.find(p => p.type === type);
    const pricePerKg = priceObj ? priceObj.currentPrice : 0.8;
    const revenueGained = parseFloat((qty * pricePerKg).toFixed(2));

    // Reset stock to 0
    setRawInventory(prev => {
      const updated = { ...prev, [type]: 0 };
      localStorage.setItem("ecotrack_inventory", JSON.stringify(updated));
      return updated;
    });

    // Add revenue back to financial budget and net profits
    setStartupBudget(prev => {
      const b = prev + revenueGained;
      localStorage.setItem("ecotrack_budget", String(b));
      return b;
    });

    setNetProfitCumulative(prev => {
      const p = prev + revenueGained;
      localStorage.setItem("ecotrack_profit", String(p));
      return p;
    });
  };

  // AI Classification with server-side API or keyword fallback
  const handleAIClassify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!classifyInput.trim()) return;

    setIsClassifying(true);
    setClassifyResult(null);

    try {
      const res = await fetch("/app/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "classify", userInput: classifyInput })
      });
      const data = await res.json();
      
      if (data && !data.error) {
        setClassifyResult(data);
      } else {
        // Fallback rule-based matching if key is missing or server fails
        throw new Error("API fallback");
      }
    } catch {
      // Offline local smart rule matcher
      const input = classifyInput.toLowerCase();
      let mockRes = {
        itemName: classifyInput,
        resinCode: 7,
        resinLabel: "OTHER",
        recyclable: false,
        pointsReward: 15,
        sortingGuide: "Wash away any leftover foods or chemicals. Store in a cool dry area away from direct fire."
      };

      if (input.includes("water sachet") || input.includes("sachet") || input.includes("pure water")) {
        mockRes = {
          itemName: "Pure Water Sachet",
          resinCode: 4,
          resinLabel: "LDPE",
          recyclable: true,
          pointsReward: 30,
          sortingGuide: "Drain the water entirely, stack 10-20 sachets together, compress tightly to reduce volume."
        };
      } else if (input.includes("bottle") || input.includes("coke") || input.includes("sprite") || input.includes("fanta") || input.includes("pet")) {
        mockRes = {
          itemName: "Drinking Beverage Bottle",
          resinCode: 1,
          resinLabel: "PET",
          recyclable: true,
          pointsReward: 25,
          sortingGuide: "Unscrew cap (sort separately), rinse inside quickly, and crush the bottle flat to save route volume."
        };
      } else if (input.includes("oil") || input.includes("gallon") || input.includes("detergent") || input.includes("jug")) {
        mockRes = {
          itemName: "Heavy Plastic Oil Gallon",
          resinCode: 2,
          resinLabel: "HDPE",
          recyclable: true,
          pointsReward: 50,
          sortingGuide: "Thoroughly wash oil or detergent residues with warm water, keep handle intact, and dry."
        };
      } else if (input.includes("cup") || input.includes("yogurt") || input.includes("container")) {
        mockRes = {
          itemName: "Yogurt Cup / Food Container",
          resinCode: 5,
          resinLabel: "PP",
          recyclable: true,
          pointsReward: 20,
          sortingGuide: "Scrape off yogurt residue, rinse fully, stack container inside container to conserve storage."
        };
      }

      setClassifyResult(mockRes);
    } finally {
      setIsClassifying(false);
    }
  };

  // AI Quiz with server-side generator or dynamic offline cycle
  const handleGetNewQuizQuestion = async () => {
    setIsLoadingQuiz(true);
    setQuizAnswerSelected(null);
    setShowExplanation(false);

    try {
      const res = await fetch("/app/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "quiz" })
      });
      const data = await res.json();
      if (data && !data.error) {
        setQuizQuestion(data);
      } else {
        throw new Error("API fallback");
      }
    } catch {
      // Cycle through our pre-coded local quiz database
      const currentIndex = localQuizQuestions.findIndex(q => q.question === quizQuestion.question);
      const nextIdx = (currentIndex + 1) % localQuizQuestions.length;
      setQuizQuestion(localQuizQuestions[nextIdx]);
    } finally {
      setIsLoadingQuiz(false);
    }
  };

  const handleSelectQuizAnswer = (idx: number) => {
    if (quizAnswerSelected !== null) return; // Prevent changing answer
    setQuizAnswerSelected(idx);
    setShowExplanation(true);
    
    const isCorrect = idx === quizQuestion.correctIndex;
    setQuizScore(prev => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1
    }));

    if (isCorrect) {
      // Reward points for correct sorting quiz!
      setEcoPointsBalance(prev => {
        const p = prev + 50;
        localStorage.setItem("ecotrack_points", String(p));
        return p;
      });
    }
  };

  // Onboarding metrics helpers
  const totalPilotHouseholds = households.length;
  const householdProgressPercent = Math.min((totalPilotHouseholds / 100) * 100, 100);
  const totalCollectorsOnboarded = collectors.length;
  const activeCollectors = collectors.filter(c => c.status === "Active").length;
  
  // Pending collections count
  const pendingCollections = pickups.filter(p => p.status !== "completed");

  // Global price index trend simulation
  const simulatePriceFluctuation = () => {
    const updated = prices.map(p => {
      const randChange = (Math.random() * 0.16 - 0.08); // change of up to +/- 8 cents
      const newPrice = Math.max(0.3, parseFloat((p.currentPrice + randChange).toFixed(2)));
      let trend: MarketPrice["trend"] = "stable";
      if (newPrice > p.currentPrice) trend = "up";
      if (newPrice < p.currentPrice) trend = "down";
      return {
        ...p,
        prevPrice: p.currentPrice,
        currentPrice: newPrice,
        trend
      };
    });
    setPrices(updated);
    saveToStorage("ecotrack_prices", updated);
  };

  // Guide steps for digital illiterate collectors hands-on training module
  const trainingGuides = [
    {
      title: "Step 1: Check Your Daily Route Map",
      desc: "Tap the MAP tab in the collector portal to view yellow and orange circles indicating pickup houses in Tamale. All addresses are pre-sequenced by the optimizer.",
      icon: <Map className="w-8 h-8 text-emerald-600" />
    },
    {
      title: "Step 2: Navigate to House & Load Bags",
      desc: "Drive your tricycle to the geo-tagged marker. Collect sorted waste (PET, HDPE, LDPE). Ensure households sorted correctly.",
      icon: <Navigation className="w-8 h-8 text-emerald-600" />
    },
    {
      title: "Step 3: Verification & Instant Weight",
      desc: "Hang their plastic bag on your hanging scale. Tap 'Verify weight' next to their task, enter exact scale reading, and slide to confirm to automatically update points.",
      icon: <Coins className="w-8 h-8 text-emerald-600" />
    },
    {
      title: "Step 4: Earn Money instantly",
      desc: "On completing the verified weight, the system computes your trip earnings, credits the customer, and lets you unload at the central collection hub.",
      icon: <Award className="w-8 h-8 text-emerald-600" />
    }
  ];

  return (
    <div id="app-root-container" className="flex flex-col min-h-screen bg-slate-50 text-slate-900 border-8 border-white selection:bg-emerald-100 selection:text-emerald-900">
      
      {/* Premium Integrated Header in Geometric Balance Theme */}
      <header id="app-header" className="bg-emerald-700 text-white shadow-lg sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-md flex items-center justify-center shadow-md">
              <div className="w-6 h-6 bg-emerald-700 rounded-sm rotate-45 flex items-center justify-center">
                <Recycle className="w-3.5 h-3.5 text-white -rotate-45" />
              </div>
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tighter text-white">ECOTRACK <span className="font-light opacity-80">GHANA</span></h1>
              <p className="text-[10px] uppercase tracking-[0.2em] font-medium text-emerald-200">Logistics Engine v1.0</p>
            </div>
          </div>

          {/* Perspective Selector Desktop / Tabs navigation */}
          <nav id="navigation-bar" className="hidden md:flex space-x-1.5 bg-emerald-800/50 p-1.5 rounded-xl border border-emerald-600/40">
            <button
              onClick={() => setActiveTab("landing")}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                activeTab === "landing"
                  ? "bg-white text-emerald-800 shadow-md"
                  : "text-emerald-100 hover:text-white hover:bg-emerald-600/50"
              }`}
            >
              Public Hub
            </button>
            <button
              onClick={() => setActiveTab("household")}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                activeTab === "household"
                  ? "bg-white text-emerald-800 shadow-md"
                  : "text-emerald-100 hover:text-white hover:bg-emerald-600/50"
              }`}
            >
              Citizen Portal & School
            </button>
            <button
              onClick={() => setActiveTab("collector")}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 ${
                activeTab === "collector"
                  ? "bg-white text-emerald-800 shadow-md"
                  : "text-emerald-100 hover:text-white hover:bg-emerald-600/50"
              }`}
            >
              Tricycle Task Manager
              {pendingCollections.length > 0 && (
                <span className="bg-amber-100 text-amber-800 text-[9px] px-1.5 py-0.5 rounded-full font-bold">
                  {pendingCollections.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab("admin")}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-all ${
                activeTab === "admin"
                  ? "bg-white text-emerald-800 shadow-md"
                  : "text-emerald-100 hover:text-white hover:bg-emerald-600/50"
              }`}
            >
              Admin Market Hub
            </button>
          </nav>

          {/* Quick Stats Indicator */}
          <div className="flex items-center gap-6 sm:gap-8">
            <div className="text-right hidden sm:block">
              <p className="text-[10px] uppercase opacity-70">Points Balance</p>
              <p className="text-lg font-mono leading-none font-bold text-white">{ecoPointsBalance} pts</p>
            </div>
            <div className="h-10 w-[1px] bg-emerald-600 hidden sm:block"></div>
            <div className="text-right">
              <p className="text-[10px] uppercase opacity-70">Pilot Status</p>
              <p className="text-lg font-mono leading-none text-emerald-300">{totalPilotHouseholds}/100</p>
            </div>
          </div>

        </div>

        {/* Mobile Navigation Rail */}
        <div className="md:hidden flex border-t border-emerald-800 bg-emerald-800">
          <button
            onClick={() => setActiveTab("landing")}
            className={`flex-1 py-3 text-center text-[11px] font-bold border-b-4 transition-all ${
              activeTab === "landing" ? "border-amber-400 text-white bg-emerald-900" : "border-transparent text-emerald-200"
            }`}
          >
            Public
          </button>
          <button
            onClick={() => setActiveTab("household")}
            className={`flex-1 py-3 text-center text-[11px] font-bold border-b-4 transition-all ${
              activeTab === "household" ? "border-amber-400 text-white bg-emerald-900" : "border-transparent text-emerald-200"
            }`}
          >
            Citizen
          </button>
          <button
            onClick={() => setActiveTab("collector")}
            className={`flex-1 py-3 text-center text-[11px] font-bold border-b-4 transition-all flex items-center justify-center gap-1 ${
              activeTab === "collector" ? "border-amber-400 text-white bg-emerald-900" : "border-transparent text-emerald-200"
            }`}
          >
            Logistics ({pendingCollections.length})
          </button>
          <button
            onClick={() => setActiveTab("admin")}
            className={`flex-1 py-3 text-center text-[11px] font-bold border-b-4 transition-all ${
              activeTab === "admin" ? "border-amber-400 text-white bg-emerald-900" : "border-transparent text-emerald-200"
            }`}
          >
            Admin
          </button>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        
        {/* Dynamic perspective views with slide transitions */}
        <AnimatePresence mode="wait">
          
          {/* TAB 1: LANDING PAGE & PILOT SIGNUP */}
          {activeTab === "landing" && (
            <motion.div
              key="landing"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="space-y-12"
            >
              {/* Hero Banner Section */}
              <section className="relative overflow-hidden rounded-3xl bg-slate-900 text-white p-8 md:p-12 lg:p-16 shadow-xl">
                {/* Decorative absolute element */}
                <div className="absolute top-0 right-0 -mr-16 -mt-16 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
                <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-64 h-64 rounded-full bg-amber-500/10 blur-2xl pointer-events-none" />
                
                <div className="relative grid md:grid-cols-2 gap-8 items-center">
                  <div className="space-y-6">
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-500/15 border border-emerald-500/30 rounded-full text-xs font-semibold text-emerald-400">
                      <Sparkle className="w-3.5 h-3.5 text-emerald-400" />
                      Now Onboarding Pilot Members in Tamale
                    </span>
                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
                      Converting Urban <span className="text-emerald-400">Plastic Waste</span> Into Community Wealth
                    </h1>
                    <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                      EcoTrack Ghana is a high-performance digital waste logistics marketplace. We connect households and businesses who sort plastic waste with a network of local tricycle operators using geo-tagged routing algorithms to reduce travel time, clean pollution, and maximize daily cash incomes.
                    </p>
                    <div className="flex flex-wrap gap-4 pt-2">
                      <button
                        onClick={() => setIsRegisteringHousehold(true)}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-6 py-3 rounded-xl transition-all shadow-lg hover:shadow-emerald-600/20 text-sm flex items-center space-x-2"
                      >
                        <Plus className="w-5 h-5" />
                        <span>Join the Pilot Program</span>
                      </button>
                      <button
                        onClick={() => setActiveTab("household")}
                        className="bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold px-6 py-3 rounded-xl transition-all text-sm flex items-center space-x-2"
                      >
                        <BookOpen className="w-5 h-5" />
                        <span>Enter Citizen Portal</span>
                      </button>
                    </div>
                  </div>

                  {/* Graphic Display / Pilot Status Progress */}
                  <div className="bg-white/5 border border-white/10 p-6 sm:p-8 rounded-2xl space-y-6">
                    <div className="flex justify-between items-center">
                      <div>
                        <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Pilot Target Counter</span>
                        <h3 className="text-2xl font-bold font-mono">{totalPilotHouseholds} / 100 Households</h3>
                      </div>
                      <span className="bg-emerald-500/20 text-emerald-300 px-2.5 py-1 rounded-md text-xs font-bold">
                        {Math.round(householdProgressPercent)}% Filled
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full h-8 bg-white/10 rounded flex items-center px-1 border border-white/10">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${householdProgressPercent}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className="bg-emerald-500 h-6 rounded-sm"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div className="bg-white/5 p-3.5 rounded-xl border border-white/10">
                        <p className="text-slate-400 font-semibold">Tricycle Companies</p>
                        <p className="text-lg font-bold text-white mt-1">{totalCollectorsOnboarded} / 10 Onboarded</p>
                      </div>
                      <div className="bg-white/5 p-3.5 rounded-xl border border-white/10">
                        <p className="text-slate-400 font-semibold">Verified Net Profit</p>
                        <p className="text-lg font-bold text-amber-400 mt-1">${netProfitCumulative.toLocaleString()}</p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-2.5 bg-emerald-500/10 border border-emerald-500/20 p-3.5 rounded-xl text-xs text-emerald-200">
                      <Info className="w-4 h-4 mt-0.5 shrink-0" />
                      <p>Signing up registers your household in our database, making you eligible for real-time pickup alerts, custom sorting guides, and EcoPoints cashed out at recycling terminals.</p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Startup Starter Kit Highlight with Geometric theme */}
              <section className="grid sm:grid-cols-3 gap-6">
                <div className="bg-white p-6 border-2 border-slate-200 rounded-xl flex flex-col justify-between shadow-sm">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-6 bg-emerald-500 rounded-full"></span>
                      <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Django Logistics Engine</h3>
                    </div>
                    <p className="text-slate-600 text-xs leading-relaxed pl-4">
                      Powered by high-performance logistics servers mapping GPS coordinates, allowing real-time tricycle dispatch in Tamale&apos;s middle and high-income suburbs.
                    </p>
                  </div>
                  <div className="pt-4 pl-4 flex items-center justify-between border-t border-slate-100 mt-4">
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Hardware Base System</span>
                    <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                  </div>
                </div>

                <div className="bg-white p-6 border-2 border-slate-200 rounded-xl flex flex-col justify-between shadow-sm">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-6 bg-sky-500 rounded-full"></span>
                      <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Python Route Optimizer</h3>
                    </div>
                    <p className="text-slate-600 text-xs leading-relaxed pl-4">
                      Integrates a dynamic algorithm to lower average tricycle response delay by 30% or better, guaranteeing maximum daily trips and lower carbon footprint.
                    </p>
                  </div>
                  <div className="pt-4 pl-4 flex items-center justify-between border-t border-slate-100 mt-4">
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Logistics Core Software</span>
                    <span className="w-2 h-2 bg-sky-500 rounded-full"></span>
                  </div>
                </div>

                <div className="bg-white p-6 border-2 border-slate-200 rounded-xl flex flex-col justify-between shadow-sm">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-6 bg-orange-500 rounded-full"></span>
                      <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Verified Reward System</h3>
                    </div>
                    <p className="text-slate-600 text-xs leading-relaxed pl-4">
                      Incentivizes citizens to source-separate PET, HDPE, and LDPE. Exact weighing values on physical scales trigger smart mobile currency conversions.
                    </p>
                  </div>
                  <div className="pt-4 pl-4 flex items-center justify-between border-t border-slate-100 mt-4">
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Household Incentive Engine</span>
                    <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                  </div>
                </div>
              </section>

              {/* Education Program and Key Challenges Block with Geometric style */}
              <section className="bg-white border-2 border-slate-200 rounded-xl grid md:grid-cols-2 gap-0 overflow-hidden shadow-sm">
                <div className="p-6 md:p-8 space-y-4 border-r border-slate-100 flex flex-col justify-between">
                  <div className="space-y-4">
                    <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2 uppercase tracking-wide">
                      <span className="w-2 h-6 bg-emerald-500 rounded-full"></span>
                      Community Educational Initiative
                    </h3>
                    <p className="text-slate-700 text-xs sm:text-sm leading-relaxed">
                      A major roadblock in scaling urban recycling is sorting clean plastics. If bottles are dirty or mixed with organic waste, recycling companies cannot process them. EcoTrack Ghana sponsors <strong>hands-on training modules</strong> and interactive digital tools inside this platform to guide both citizen sorting and operators.
                    </p>
                    <ul className="space-y-2 text-xs text-slate-600">
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-emerald-600 font-bold" />
                        <span><strong>School Initiative:</strong> Visual guides on PET (Water/Soda) and HDPE (detergents) codes.</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-emerald-600 font-bold" />
                        <span><strong>Hands-on Tricycle Guides:</strong> Helping low-literacy drivers use high-speed router connections smoothly.</span>
                      </li>
                    </ul>
                  </div>
                  <button
                    onClick={() => setActiveTab("household")}
                    className="mt-4 text-emerald-700 hover:text-emerald-800 font-bold text-xs flex items-center gap-1.5 transition-all uppercase tracking-wider"
                  >
                    <span>Try the Sorting Quiz & AI Classifier</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="p-6 md:p-8 bg-slate-50/50 space-y-4 flex flex-col justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <span className="w-2 h-6 bg-orange-500 rounded-full"></span>
                      Active Challenges & Mitigation Plan
                    </h4>
                    <div className="space-y-3.5 pt-4">
                      <div className="border-l-4 border-amber-500 pl-4">
                        <p className="text-xs font-bold text-slate-800 uppercase tracking-wide">Tricycle Operator Digital Training</p>
                        <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">Drivers may struggle with smartphone logistics. We offer a dedicated, high-contrast, text-free visual interface layout.</p>
                      </div>
                      <div className="border-l-4 border-amber-500 pl-4">
                        <p className="text-xs font-bold text-slate-800 uppercase tracking-wide">Incorrect Household Sorting</p>
                        <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">Plastics containing heavy food oils. Our &apos;Sorting School&apos; modules and point bonuses ensure clean raw bulk stocks.</p>
                      </div>
                      <div className="border-l-4 border-amber-500 pl-4">
                        <p className="text-xs font-bold text-slate-800 uppercase tracking-wide">Global Plastic Price Fluctuations</p>
                        <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">Recycled PET rates vary. We track precise weekly indices to protect our collectors&apos; minimum wage safety margin.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Onboarding Dialog modal with Geometric design */}
              {isRegisteringHousehold && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                  <div className="bg-white rounded-xl max-w-md w-full p-6 border-2 border-slate-200 shadow-2xl relative">
                    <button
                      onClick={() => setIsRegisteringHousehold(false)}
                      className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 font-bold"
                    >
                      ✕
                    </button>
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                        <span className="w-2 h-6 bg-emerald-500 rounded-full"></span>
                        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900">Register Household / Business</h3>
                      </div>
                      <p className="text-slate-500 text-xs">Join our 100 Pilot Members group to start generating wealth from clean plastics.</p>

                      <form onSubmit={handleRegisterHouseholdSubmit} className="space-y-4 pt-2">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Full Name</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Fatima Alhassan"
                            value={householdForm.name}
                            onChange={(e) => setHouseholdForm({ ...householdForm, name: e.target.value })}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Mobile Phone (MTN/AirtelTigo)</label>
                            <input
                              type="tel"
                              required
                              placeholder="e.g. 0244112233"
                              value={householdForm.phone}
                              onChange={(e) => setHouseholdForm({ ...householdForm, phone: e.target.value })}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Tamale Area</label>
                            <select
                              value={householdForm.suburb}
                              onChange={(e) => setHouseholdForm({ ...householdForm, suburb: e.target.value as Household["suburb"] })}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                            >
                              <option value="Nyohini">Nyohini</option>
                              <option value="Lamashegu">Lamashegu</option>
                              <option value="Choggu">Choggu</option>
                              <option value="Kukuo">Kukuo</option>
                              <option value="Tamale Central">Tamale Central</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Estimated Weekly Plastic Volume (kg)</label>
                          <input
                            type="number"
                            min="1"
                            value={householdForm.estVolume}
                            onChange={(e) => setHouseholdForm({ ...householdForm, estVolume: Number(e.target.value) })}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>

                        <div className="flex gap-3 pt-2">
                          <button
                            type="button"
                            onClick={() => setIsRegisteringHousehold(false)}
                            className="flex-1 border-2 border-slate-200 hover:bg-slate-50 text-slate-700 font-bold py-2.5 rounded-lg text-xs uppercase tracking-wider"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 rounded-lg text-xs flex items-center justify-center gap-1.5 shadow-md uppercase tracking-wider"
                          >
                            <Check className="w-4 h-4" />
                            Register Participant
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* TAB 2: CITIZEN PORTAL & SORTING SCHOOL */}
          {activeTab === "household" && (
            <motion.div
              key="household"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="grid lg:grid-cols-3 gap-8"
            >
              {/* Left & Middle Column: Citizen Center & Forms */}
              <div className="lg:col-span-2 space-y-8">
                
                {/* Welcome Card with Geometric style */}
                <div className="bg-white p-6 sm:p-8 border-2 border-slate-200 rounded-xl shadow-sm space-y-6">
                  <div className="flex justify-between items-start gap-4">
                    <div className="space-y-1.5">
                      <span className="text-[10px] text-emerald-600 font-extrabold uppercase tracking-widest flex items-center gap-1.5">
                        <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                        Citizen Workspace
                      </span>
                      <h2 className="text-xl sm:text-2xl font-black text-slate-900">Your Eco-Impact Terminal</h2>
                      <p className="text-slate-500 text-xs">Manage active household sorting bags, schedule digital tricycle collection, and review your points ledger.</p>
                    </div>
                    <button
                      onClick={() => setIsRequestingPickup(true)}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-4 py-2.5 rounded-lg text-xs transition-all flex items-center gap-1.5 shrink-0 shadow-md uppercase tracking-wider"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Request Pickup</span>
                    </button>
                  </div>

                  {/* Quick stats board */}
                  <div className="grid grid-cols-3 gap-4 border-t border-slate-100 pt-6">
                    <div className="bg-slate-50 p-4 rounded-lg text-center space-y-1 border border-slate-100">
                      <Coins className="w-5 h-5 text-emerald-600 mx-auto" />
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">EcoPoints Earned</p>
                      <p className="font-mono text-lg font-extrabold text-slate-900">{ecoPointsBalance}</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-lg text-center space-y-1 border border-slate-100">
                      <Award className="w-5 h-5 text-amber-500 mx-auto" />
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Pilot Tier Level</p>
                      <p className="text-xs font-bold text-slate-900 mt-1">Tamale Eco-Leader</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-lg text-center space-y-1 border border-slate-100">
                      <Recycle className="w-5 h-5 text-emerald-500 mx-auto" />
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Co2 Cleaned</p>
                      <p className="font-mono text-lg font-extrabold text-slate-900">
                        {Math.floor(ecoPointsBalance * 0.15)} kg
                      </p>
                    </div>
                  </div>
                </div>

                {/* AI Waste Resin Classifier Tool with Geometric style */}
                <div className="bg-white p-6 sm:p-8 border-2 border-slate-200 rounded-xl shadow-sm space-y-6">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                    <span className="w-2 h-6 bg-sky-500 rounded-full"></span>
                    <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">AI Waste Resin Identifier</h3>
                  </div>
                  <p className="text-slate-500 text-[11px] -mt-2">Describe any plastic item (e.g., detergent jug, water sachet) to classify its code and sorting rules instantly.</p>

                  <form onSubmit={handleAIClassify} className="flex gap-2">
                    <input
                      type="text"
                      required
                      placeholder="e.g. Empty pure water sachet, cooking oil jug..."
                      value={classifyInput}
                      onChange={(e) => setClassifyInput(e.target.value)}
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                    <button
                      type="submit"
                      disabled={isClassifying}
                      className="bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white font-bold px-4 rounded-lg text-xs transition-all flex items-center justify-center gap-1.5 uppercase tracking-wider"
                    >
                      {isClassifying ? (
                        <>
                          <RotateCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Analyzing...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Identify</span>
                        </>
                      )}
                    </button>
                  </form>

                  {classifyResult && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-sky-50/40 border border-sky-100 p-5 rounded-lg space-y-4"
                    >
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <span className="text-[10px] font-bold text-sky-700 bg-sky-100/60 px-2 py-0.5 rounded-full uppercase tracking-wider">
                            Resin Code {classifyResult.resinCode} ({classifyResult.resinLabel})
                          </span>
                          <h4 className="text-sm font-extrabold text-slate-900 mt-1.5">{classifyResult.itemName}</h4>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] text-slate-400 font-bold uppercase">Estimated Reward</p>
                          <p className="text-sm font-bold text-emerald-700">+{classifyResult.pointsReward} Points</p>
                        </div>
                      </div>

                      <div className="border-t border-sky-100 pt-3 flex gap-2.5">
                        <Info className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs font-bold text-slate-800">Tamale Hub Sorting Guideline:</p>
                          <p className="text-slate-600 text-xs mt-0.5 leading-relaxed">{classifyResult.sortingGuide}</p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>

                {/* Local History Ledger with Geometric style */}
                <div className="bg-white p-6 sm:p-8 border-2 border-slate-200 rounded-xl shadow-sm space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                    <span className="w-2 h-6 bg-emerald-500 rounded-full"></span>
                    <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Pending & Active Pickup Operations</h3>
                  </div>
                  
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-100 text-slate-400 font-bold">
                          <th className="pb-3 font-medium">Recipient</th>
                          <th className="pb-3 font-medium">Zone</th>
                          <th className="pb-3 font-medium">Poly Type</th>
                          <th className="pb-3 font-medium">Est Weight</th>
                          <th className="pb-3 font-medium">Status</th>
                          <th className="pb-3 font-medium text-right">Potential Earn</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50 text-slate-700">
                        {pickups.filter(p => p.status !== "completed").length === 0 ? (
                          <tr>
                            <td colSpan={6} className="py-6 text-center text-slate-400">
                              No active pending pickup operations. Fill in &quot;Request Pickup&quot; to schedule one!
                            </td>
                          </tr>
                        ) : (
                          pickups
                            .filter(p => p.status !== "completed")
                            .map((p) => (
                              <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                                <td className="py-3 font-semibold text-slate-900">{p.householdName}</td>
                                <td className="py-3 text-slate-600">{p.suburb}</td>
                                <td className="py-3">
                                  <span className="font-mono bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[10px] font-bold">
                                    {p.plasticType}
                                  </span>
                                </td>
                                <td className="py-3 font-mono">{p.estimatedWeight} kg</td>
                                <td className="py-3">
                                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                                    p.status === "optimized"
                                      ? "bg-emerald-50 text-emerald-800 border border-emerald-100"
                                      : "bg-amber-50 text-amber-800 border border-amber-100"
                                  }`}>
                                    {p.status === "optimized" ? "Optimized Route" : "Awaiting Dispatch"}
                                  </span>
                                </td>
                                <td className="py-3 text-right font-bold text-emerald-600">+{p.pointsEarned} pts</td>
                              </tr>
                            ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>

              {/* Right Column: Sorting School Interactive Quiz */}
              <div className="space-y-8">
                
                <div className="bg-white p-6 sm:p-8 border-2 border-slate-200 rounded-xl shadow-sm space-y-6">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                    <span className="w-2 h-6 bg-amber-500 rounded-full"></span>
                    <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Sorting Training School</h3>
                  </div>
                  <p className="text-slate-500 text-xs -mt-2">Hone your plastic knowledge. Correct quiz answers instantly deposit <strong>+50 EcoPoints</strong> into your mobile wallet.</p>

                  <div className="pt-2 space-y-4">
                    <div className="flex justify-between items-center text-xs text-slate-500">
                      <span className="font-bold text-slate-400">Score Tracker</span>
                      <span className="font-mono font-bold bg-amber-50 text-amber-800 px-2 py-0.5 rounded">
                        {quizScore.correct} / {quizScore.total} Correct
                      </span>
                    </div>

                    <div className="bg-slate-50 border border-slate-100 p-4 rounded-xl min-h-[90px] flex flex-col justify-between">
                      {isLoadingQuiz ? (
                        <div className="flex flex-col items-center justify-center py-4 space-y-2">
                          <RotateCw className="w-6 h-6 text-amber-500 animate-spin" />
                          <p className="text-[10px] text-slate-400 font-bold">Generating Next Question...</p>
                        </div>
                      ) : (
                        <p className="text-xs font-semibold leading-relaxed text-slate-800">
                          {quizQuestion.question}
                        </p>
                      )}
                    </div>

                    {/* Quiz Answer Options */}
                    <div className="space-y-2">
                      {quizQuestion.options.map((option, idx) => {
                        let btnStyle = "bg-white border-slate-200 hover:bg-slate-50 text-slate-700";
                        if (quizAnswerSelected !== null) {
                          if (idx === quizQuestion.correctIndex) {
                            btnStyle = "bg-emerald-50 border-emerald-300 text-emerald-800 font-bold";
                          } else if (idx === quizAnswerSelected) {
                            btnStyle = "bg-red-50 border-red-300 text-red-800";
                          } else {
                            btnStyle = "bg-white border-slate-200 opacity-60";
                          }
                        }

                        return (
                          <button
                            key={idx}
                            disabled={quizAnswerSelected !== null}
                            onClick={() => handleSelectQuizAnswer(idx)}
                            className={`w-full text-left px-4 py-3 border rounded-lg text-xs transition-all flex items-start justify-between gap-2 ${btnStyle}`}
                          >
                            <span>{option}</span>
                            {quizAnswerSelected !== null && idx === quizQuestion.correctIndex && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {showExplanation && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="bg-amber-50/50 border border-amber-100 p-4 rounded-lg space-y-2"
                      >
                        <p className="text-[11px] font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1">
                          <Info className="w-3.5 h-3.5" />
                          Sorting School Context
                        </p>
                        <p className="text-[11px] text-slate-600 leading-relaxed">
                          {quizQuestion.explanation}
                        </p>
                      </motion.div>
                    )}

                    <button
                      onClick={handleGetNewQuizQuestion}
                      className="w-full bg-slate-900 hover:bg-slate-800 text-white py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 uppercase tracking-wider"
                    >
                      <span>Next Training Quiz</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Educational sorting chart card in Geometric theme */}
                <div className="bg-slate-900 text-slate-300 p-6 border-2 border-slate-800 rounded-xl shadow-sm space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                    <span className="w-2 h-6 bg-emerald-400 rounded-full"></span>
                    <h4 className="text-white text-xs font-bold uppercase tracking-widest flex items-center gap-1.5">
                      Plastic Sorting Guide
                    </h4>
                  </div>
                  <div className="space-y-3 text-[11px]">
                    <div className="flex justify-between items-center border-b border-white/5 pb-2">
                      <span className="font-mono text-white font-bold bg-white/10 px-1.5 py-0.5 rounded text-[10px]">PET 1</span>
                      <span className="text-slate-400 text-right">Drinking beverage bottles. Rinse & flat-crush.</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-white/5 pb-2">
                      <span className="font-mono text-white font-bold bg-white/10 px-1.5 py-0.5 rounded text-[10px]">HDPE 2</span>
                      <span className="text-slate-400 text-right">Heavy jugs, milk, oil. Clean oils completely.</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-white/5 pb-2">
                      <span className="font-mono text-white font-bold bg-white/10 px-1.5 py-0.5 rounded text-[10px]">LDPE 4</span>
                      <span className="text-slate-400 text-right">Water bags, shopping packets. Dry fully & stack.</span>
                    </div>
                  </div>
                </div>

              </div>

              {/* Pickup Request Modal with Geometric design */}
              {isRequestingPickup && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                  <div className="bg-white rounded-xl max-w-md w-full p-6 border-2 border-slate-200 shadow-2xl relative">
                    <button
                      onClick={() => setIsRequestingPickup(false)}
                      className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 font-bold"
                    >
                      ✕
                    </button>
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                        <span className="w-2 h-6 bg-emerald-500 rounded-full"></span>
                        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900">Request Tricycle Waste Pickup</h3>
                      </div>
                      <p className="text-slate-500 text-xs">Complete this form to flag your sorted waste on our Tamale digital route manager map.</p>

                      <form onSubmit={handleRequestPickupSubmit} className="space-y-4 pt-2">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Your Full Name</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Fatima Alidu"
                            value={pickupForm.name}
                            onChange={(e) => setPickupForm({ ...pickupForm, name: e.target.value })}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Contact Phone</label>
                            <input
                              type="tel"
                              required
                              placeholder="e.g. 0244123456"
                              value={pickupForm.phone}
                              onChange={(e) => setPickupForm({ ...pickupForm, phone: e.target.value })}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Sub-City Area</label>
                            <select
                              value={pickupForm.suburb}
                              onChange={(e) => setPickupForm({ ...pickupForm, suburb: e.target.value as Household["suburb"] })}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                            >
                              <option value="Nyohini">Nyohini</option>
                              <option value="Lamashegu">Lamashegu</option>
                              <option value="Choggu">Choggu</option>
                              <option value="Kukuo">Kukuo</option>
                              <option value="Tamale Central">Tamale Central</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Specific Landmarks / House Description</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Near police quarters, yellow wall house"
                            value={pickupForm.address}
                            onChange={(e) => setPickupForm({ ...pickupForm, address: e.target.value })}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Plastics Sorted Type</label>
                            <select
                              value={pickupForm.plasticType}
                              onChange={(e) => setPickupForm({ ...pickupForm, plasticType: e.target.value as PickupRequest["plasticType"] })}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                            >
                              <option value="PET">PET 1 (Drink Bottles)</option>
                              <option value="HDPE">HDPE 2 (Oil Gallons)</option>
                              <option value="LDPE">LDPE 4 (Water Sachets)</option>
                              <option value="Mixed">Mixed Clean Plastics</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Estimated Weight (kg)</label>
                            <input
                              type="number"
                              min="1"
                              value={pickupForm.estWeight}
                              onChange={(e) => setPickupForm({ ...pickupForm, estWeight: Number(e.target.value) })}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                            />
                          </div>
                        </div>

                        <div className="flex gap-3 pt-2">
                          <button
                            type="button"
                            onClick={() => setIsRequestingPickup(false)}
                            className="flex-1 border-2 border-slate-200 hover:bg-slate-50 text-slate-700 font-bold py-2.5 rounded-lg text-xs uppercase tracking-wider"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 rounded-lg text-xs flex items-center justify-center gap-1.5 shadow-md uppercase tracking-wider"
                          >
                            <Check className="w-4 h-4" />
                            Submit Request
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* TAB 3: COLLECTOR TASK MANAGER & GEOTAG ROUTE OPTIMIZER */}
          {activeTab === "collector" && (
            <motion.div
              key="collector"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="space-y-8"
            >
              
              {/* Header with quick toggles with Geometric style */}
              <div className="bg-white p-6 border-2 border-slate-200 rounded-xl shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] text-amber-600 font-extrabold uppercase tracking-widest flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-amber-500 rounded-full"></span>
                    Month 3 & 4 Digital Pilot Engine
                  </span>
                  <h2 className="text-xl font-bold text-slate-900">Tricycle Operator Logistics Terminal</h2>
                  <p className="text-slate-500 text-xs">Optimize routes, track street dispatch locations, and record physical scale verifications.</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setCollectorTrainingMode(!collectorTrainingMode)}
                    className={`px-4 py-2 rounded-lg text-xs font-bold border transition-all flex items-center gap-1.5 uppercase tracking-wider ${
                      collectorTrainingMode
                        ? "bg-amber-100 border-amber-200 text-amber-800"
                        : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700"
                    }`}
                  >
                    <BookOpen className="w-4 h-4 text-amber-600" />
                    <span>{collectorTrainingMode ? "Exit Training" : "Driver Training"}</span>
                  </button>

                  <button
                    onClick={() => setIsOnboardingCollector(true)}
                    className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-4 py-2 rounded-lg text-xs transition-all flex items-center gap-1.5 shadow-sm uppercase tracking-wider"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Onboard Operator</span>
                  </button>
                </div>
              </div>

              {/* Training Mode Guided Overlay if active with Geometric style */}
              {collectorTrainingMode && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="bg-amber-50/70 border-2 border-amber-200 p-6 rounded-xl space-y-4"
                >
                  <div className="flex items-center gap-2 border-b border-amber-200/40 pb-2">
                    <span className="w-2 h-5 bg-amber-500 rounded-full"></span>
                    <h3 className="font-bold text-xs uppercase tracking-wider text-amber-900">Driver Hands-On Guided Training Simulation</h3>
                  </div>
                  <p className="text-slate-700 text-xs leading-relaxed max-w-2xl">
                    Because many tricycle operators struggle with digital coordinates, this module guides drivers through standard mobile collection tasks with zero technical jargon. Follow the steps below:
                  </p>

                  <div className="grid sm:grid-cols-4 gap-4 pt-2">
                    {trainingGuides.map((guide, idx) => (
                      <div
                        key={idx}
                        onClick={() => setTrainingStep(idx)}
                        className={`p-4 rounded-lg border-2 transition-all cursor-pointer space-y-2.5 ${
                          trainingStep === idx ? "bg-white border-amber-400 shadow-sm" : "bg-white/40 border-slate-200/60 opacity-85 hover:opacity-100"
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          {guide.icon}
                          <span className="font-mono text-xs font-extrabold text-amber-800 bg-amber-100/50 px-2 py-0.5 rounded">
                            0{idx + 1}
                          </span>
                        </div>
                        <p className="text-xs font-bold text-slate-800">{guide.title}</p>
                        <p className="text-[11px] text-slate-500 leading-relaxed">{guide.desc}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Map & Live Dispatch Area */}
              <div className="grid lg:grid-cols-3 gap-8">
                
                {/* Visual Route Canvas map (2/3 columns) in Geometric style */}
                <div className="lg:col-span-2 bg-white p-6 border-2 border-slate-200 rounded-xl shadow-sm space-y-6 flex flex-col justify-between">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                        <span className="w-2 h-5 bg-emerald-500 rounded-full"></span>
                        <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Tamale Suburb Logistics Geo-Grid</h3>
                      </div>
                      <p className="text-slate-500 text-[11px]">Visual simulation of household pickup geolocations mapped within Choggu, Nyohini, Lamashegu, and Central.</p>
                    </div>

                    <button
                      onClick={runRouteOptimizer}
                      disabled={isOptimizing || pickups.filter(p => p.status !== "completed").length === 0}
                      className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-400 text-white font-bold px-4 py-2.5 rounded-lg text-xs transition-all flex items-center justify-center gap-1.5 shadow-md uppercase tracking-wider shrink-0"
                    >
                      {isOptimizing ? (
                        <>
                          <RotateCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Calculating Path...</span>
                        </>
                      ) : (
                        <>
                          <Navigation className="w-3.5 h-3.5" />
                          <span>Optimize month-3 route</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Travel Stats Panel in Geometric style */}
                  <div className="grid grid-cols-3 gap-3 text-center bg-slate-50 border border-slate-200/60 p-3.5 rounded-lg">
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Total Task Nodes</p>
                      <p className="text-xs font-extrabold text-slate-800 mt-1">
                        {pickups.filter(p => p.status !== "completed").length} Nodes
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Est. Path Distance</p>
                      <p className="text-xs font-extrabold text-slate-800 mt-1 font-mono">{travelStats.totalDist}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Response Lag Delay</p>
                      <p className="text-xs font-extrabold text-slate-800 mt-1 font-mono">{travelStats.totalTime}</p>
                    </div>
                  </div>

                  {/* 2D Styled Tamale Map Grid Area */}
                  <div className="relative aspect-[16/9] w-full border-2 border-slate-200 rounded-xl bg-[#FAF8F5] overflow-hidden group shadow-inner">
                    
                    {/* SVG Street Matrix Drawing */}
                    <svg className="absolute inset-0 w-full h-full text-slate-200 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
                      <line x1="10%" y1="0" x2="10%" y2="100%" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" />
                      <line x1="50%" y1="0" x2="50%" y2="100%" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" />
                      <line x1="85%" y1="0" x2="85%" y2="100%" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" />
                      <line x1="0" y1="30%" x2="100%" y2="30%" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" />
                      <line x1="0" y1="70%" x2="100%" y2="70%" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" />
                      
                      {/* Diagonal ring-road simulation */}
                      <path d="M 0,30 Q 50,80 100,30" fill="none" stroke="currentColor" strokeWidth="3" />
                      <path d="M 10,0 Q 60,60 10,100" fill="none" stroke="currentColor" strokeWidth="3" />

                      {/* DRAW OPTIMIZED ROUTE PATH IF COMPLETED */}
                      {isOptimized && pickups.filter(p => p.status !== "completed").length > 1 && (
                        <motion.path
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 1.5, ease: "easeInOut" }}
                          d="M 50,50 L 25,35 L 55,48 L 45,75 L 70,20"
                          fill="none"
                          stroke="#10b981"
                          strokeWidth="4"
                          className="drop-shadow-[0_2px_4px_rgba(16,185,129,0.3)]"
                        />
                      )}
                    </svg>

                    {/* Central Dispatch Hub Terminal Node */}
                    <div className="absolute top-[50%] left-[50%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                      <div className="w-8 h-8 rounded-full bg-slate-950 text-white flex items-center justify-center border-2 border-white shadow-md">
                        <Recycle className="w-4 h-4" />
                      </div>
                      <span className="text-[9px] font-bold bg-slate-900 text-white px-1.5 py-0.5 rounded mt-1 shadow-sm">EcoHub central</span>
                    </div>

                    {/* Suburb Label Indicators on Map */}
                    <span className="absolute top-4 left-6 text-[9px] font-bold text-slate-400 uppercase tracking-widest">Choggu Zone</span>
                    <span className="absolute bottom-4 left-6 text-[9px] font-bold text-slate-400 uppercase tracking-widest">Nyohini Zone</span>
                    <span className="absolute bottom-4 right-6 text-[9px] font-bold text-slate-400 uppercase tracking-widest">Lamashegu Zone</span>
                    <span className="absolute top-4 right-6 text-[9px] font-bold text-slate-400 uppercase tracking-widest">Kukuo Zone</span>

                    {/* RENDER GEO-MARKERS */}
                    {pickups
                      .filter(p => p.status !== "completed")
                      .map((p) => (
                        <div
                          key={p.id}
                          className="absolute -translate-x-1/2 -translate-y-1/2 group transition-transform hover:scale-110"
                          style={{ left: `${p.coordinates.x}%`, top: `${p.coordinates.y}%` }}
                        >
                          <div className={`w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-md cursor-pointer ${
                            p.status === "optimized" ? "bg-emerald-500 text-white" : "bg-amber-500 text-white"
                          }`}>
                            <span className="text-[9px] font-bold">{p.plasticType[0]}</span>
                          </div>
                          
                          {/* Tooltip detail hover popover */}
                          <div className="absolute left-1/2 -translate-x-1/2 bottom-6 bg-slate-900 text-white text-[9px] p-2 rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-all whitespace-nowrap z-20 space-y-0.5 shadow-xl border border-slate-800">
                            <p className="font-bold">{p.householdName}</p>
                            <p className="text-slate-300">{p.suburb} • {p.estimatedWeight} kg {p.plasticType}</p>
                            <p className="text-amber-400 font-mono">Potential reward: {p.pointsEarned} pts</p>
                          </div>
                        </div>
                      ))}
                  </div>

                  {routeAdvice && (
                    <div className="bg-emerald-50/50 border-2 border-emerald-100 p-4 rounded-lg flex gap-3 text-xs">
                      <Sparkles className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-emerald-950">AI Route Advisor Recommendation</p>
                        <p className="text-emerald-800 mt-1 leading-relaxed">{routeAdvice}</p>
                      </div>
                    </div>
                  )}

                </div>

                {/* Logistics dispatch lists (1/3 column) with Geometric style */}
                <div className="bg-white p-6 border-2 border-slate-200 rounded-xl shadow-sm space-y-4">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                    <span className="w-2 h-6 bg-amber-500 rounded-full"></span>
                    <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Active Task Dispatch Queue</h3>
                  </div>
                  <p className="text-[11px] text-slate-500 -mt-2">Run the route optimizer above first, then click &quot;Verify scale weight&quot; as you perform pickups at houses.</p>

                  <div className="space-y-3.5 max-h-[460px] overflow-y-auto pr-1">
                    {pickups.filter(p => p.status !== "completed").length === 0 ? (
                      <div className="py-12 text-center text-slate-400 space-y-2">
                        <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                        <p className="text-xs font-semibold">All pickup operations completed!</p>
                        <p className="text-[10px]">Excellent work. Head back to the central recycling terminal.</p>
                      </div>
                    ) : (
                      pickups
                        .filter(p => p.status !== "completed")
                        .map((p) => (
                          <div
                            key={p.id}
                            className={`p-4 rounded-lg border-2 transition-all ${
                              p.status === "optimized"
                                ? "bg-emerald-50/40 border-emerald-400"
                                : "bg-slate-50/50 border-slate-200"
                            }`}
                          >
                            <div className="flex justify-between items-start">
                              <div>
                                <h4 className="font-extrabold text-xs text-slate-900">{p.householdName}</h4>
                                <p className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5">
                                  <MapPin className="w-3 h-3 text-slate-400" />
                                  {p.suburb}
                                </p>
                              </div>
                              <span className="font-mono text-[9px] font-extrabold bg-slate-900 text-white px-1.5 py-0.5 rounded">
                                {p.plasticType}
                              </span>
                            </div>

                            <p className="text-[10px] text-slate-600 mt-2 line-clamp-1 italic bg-white/60 p-1.5 rounded">
                              &quot;{p.addressDetails}&quot;
                            </p>

                            <div className="flex justify-between items-center mt-3 pt-3 border-t border-slate-100">
                              <div className="text-[10px]">
                                <span className="text-slate-400 font-semibold">Estimate:</span>{" "}
                                <span className="font-mono font-bold text-slate-800">{p.estimatedWeight} kg</span>
                              </div>
                              <button
                                onClick={() => openVerificationModal(p)}
                                className="bg-slate-900 hover:bg-emerald-600 hover:text-white text-white font-bold px-3 py-1.5 rounded-lg text-[10px] uppercase tracking-wider transition-all"
                              >
                                Verify Weight
                              </button>
                            </div>
                          </div>
                        ))
                    )}
                  </div>
                </div>

              </div>

              {/* Verified Weight scale Modal with Geometric design */}
              {verificationPickup && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                  <div className="bg-white rounded-xl max-w-sm w-full p-6 border-2 border-slate-200 shadow-2xl relative">
                    <button
                      onClick={() => setVerificationPickup(null)}
                      className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 font-bold"
                    >
                      ✕
                    </button>
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                        <span className="w-2 h-6 bg-emerald-500 rounded-full"></span>
                        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900">Physical Scale Verification</h3>
                      </div>
                      <p className="text-slate-500 text-xs leading-relaxed">
                        Weigh the bags using the hand-hanging scale. Record exact certified reading to execute cash payments and award EcoPoints.
                      </p>

                      <div className="bg-slate-50 p-4 rounded-lg border border-slate-200/60 text-left text-xs space-y-2">
                        <p><span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Household:</span> <strong className="text-slate-800">{verificationPickup.householdName}</strong></p>
                        <p><span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Item Type:</span> <strong className="text-slate-800">{verificationPickup.plasticType} Clean Waste</strong></p>
                        <p><span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Estimate:</span> <strong className="text-slate-800">{verificationPickup.estimatedWeight} kg</strong></p>
                      </div>

                      <div className="space-y-2 text-left">
                        <label className="block text-xs font-bold text-slate-700 uppercase">Verified Actual Scale Weight (kg)</label>
                        <input
                          type="number"
                          step="0.1"
                          min="0.1"
                          required
                          value={verifiedWeightInput}
                          onChange={(e) => setVerifiedWeightInput(Number(e.target.value))}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-base text-center font-mono font-bold focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>

                      {/* Cash payouts helper display */}
                      <div className="flex justify-between items-center text-xs p-2.5 bg-emerald-50 text-emerald-800 rounded-lg border border-emerald-100/50">
                        <span className="font-bold uppercase tracking-wider text-[10px]">Operator Trip Bonus:</span>
                        <span className="font-mono font-extrabold text-sm">${(Number(verifiedWeightInput) * 0.40).toFixed(2)}</span>
                      </div>

                      <div className="flex gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => setVerificationPickup(null)}
                          className="flex-1 border-2 border-slate-200 hover:bg-slate-50 text-slate-700 font-bold py-2.5 rounded-lg text-xs uppercase tracking-wider"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={confirmWeightVerification}
                          className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 rounded-lg text-xs flex items-center justify-center gap-1.5 shadow-md uppercase tracking-wider"
                        >
                          <Check className="w-4 h-4" />
                          Confirm & Pay
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Collector Onboarding Modal */}
              {/* Collector Onboarding Modal with Geometric design */}
              {isOnboardingCollector && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                  <div className="bg-white rounded-xl max-w-md w-full p-6 border-2 border-slate-200 shadow-2xl relative">
                    <button
                      onClick={() => setIsOnboardingCollector(false)}
                      className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 font-bold"
                    >
                      ✕
                    </button>
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                        <span className="w-2 h-6 bg-amber-500 rounded-full"></span>
                        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900">Onboard Independent Operator</h3>
                      </div>
                      <p className="text-slate-500 text-xs">Register local informal transporters to connect them to optimized routing logistics.</p>

                      <form onSubmit={handleOnboardCollectorSubmit} className="space-y-4 pt-2">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Company / Team Name</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Tamale Tricycle Union Team 3"
                            value={collectorForm.name}
                            onChange={(e) => setCollectorForm({ ...collectorForm, name: e.target.value })}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Lead Operator Name</label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. Yussif Dawda"
                              value={collectorForm.operatorName}
                              onChange={(e) => setCollectorForm({ ...collectorForm, operatorName: e.target.value })}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Operator Mobile</label>
                            <input
                              type="tel"
                              required
                              placeholder="e.g. 0244789012"
                              value={collectorForm.phone}
                              onChange={(e) => setCollectorForm({ ...collectorForm, phone: e.target.value })}
                              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Tricycle License Plate</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. M-26-NR 402"
                            value={collectorForm.tricyclePlate}
                            onChange={(e) => setCollectorForm({ ...collectorForm, tricyclePlate: e.target.value })}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-2.5 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500"
                          />
                        </div>

                        <div className="flex gap-3 pt-2">
                          <button
                            type="button"
                            onClick={() => setIsOnboardingCollector(false)}
                            className="flex-1 border-2 border-slate-200 hover:bg-slate-50 text-slate-700 font-bold py-2.5 rounded-lg text-xs uppercase tracking-wider"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 rounded-lg text-xs flex items-center justify-center gap-1.5 shadow-md uppercase tracking-wider"
                          >
                            <Check className="w-4 h-4" />
                            Complete Onboarding
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                </div>
              )}

            </motion.div>
          )}

          {/* TAB 4: MARKETPLACE HUB & GENERAL FINANCE */}
          {activeTab === "admin" && (
            <motion.div
              key="admin"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="space-y-8"
            >
              
              {/* Financial Goal dashboard in Geometric style */}
              <div className="bg-slate-900 text-white p-6 sm:p-8 border-2 border-slate-900 rounded-xl relative overflow-hidden shadow-xl">
                <div className="absolute top-0 right-0 -mr-12 -mt-12 w-64 h-64 rounded-full bg-emerald-500/10 blur-2xl pointer-events-none" />
                <div className="relative grid md:grid-cols-4 gap-6 items-center">
                  
                  <div className="md:col-span-2 space-y-3">
                    <span className="text-[10px] text-emerald-400 font-extrabold uppercase tracking-widest flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping"></span>
                      Cumulative Platform Ledger
                    </span>
                    <h2 className="text-2xl font-extrabold text-white">Market Terminal Revenue</h2>
                    <p className="text-slate-400 text-xs leading-relaxed">
                      EcoTrack logistics tracks the cumulative revenues generated from bulk waste material sales to commercial processors and digital transaction fees.
                    </p>
                  </div>

                  <div className="bg-white/5 border-2 border-slate-800 p-5 rounded-lg">
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Total Budget Capital</p>
                    <p className="text-3xl font-mono font-extrabold text-emerald-400 mt-1">${startupBudget.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</p>
                    <p className="text-[10px] text-slate-500 mt-1">Starting kit base: $8,500.00</p>
                  </div>

                  <div className="bg-white/5 border-2 border-slate-800 p-5 rounded-lg">
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Accumulated Profit</p>
                    <p className="text-3xl font-mono font-extrabold text-amber-400 mt-1">${netProfitCumulative.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</p>
                    <p className="text-[10px] text-slate-500 mt-1">Inc. service fees and bulk sales</p>
                  </div>

                </div>
              </div>

              {/* Grid block for Global Market Prices & Materials Stock */}
              <div className="grid lg:grid-cols-3 gap-8">
                
                {/* Visual bulk stock ready for sales (2/3 columns) */}
                <div className="lg:col-span-2 bg-white p-6 border-2 border-slate-200 rounded-xl shadow-sm space-y-6">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                        <span className="w-2 h-5 bg-emerald-500 rounded-full"></span>
                        <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Clean Sorted Raw Materials Stockpile</h3>
                      </div>
                      <p className="text-slate-500 text-[11px] mt-1">Clean plastics cleared at physical scales. Tap &apos;Sell Bulk stock&apos; to liquidate into real revenue.</p>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-4 gap-4">
                    {(Object.keys(rawInventory) as Array<keyof typeof rawInventory>).map((type) => {
                      const qty = rawInventory[type];
                      const priceObj = prices.find(p => p.type === type);
                      const rate = priceObj ? priceObj.currentPrice : 0.8;
                      const value = (qty * rate).toFixed(2);

                      return (
                        <div key={type} className="bg-slate-50 border-2 border-slate-200/80 p-4 rounded-lg flex flex-col justify-between space-y-3.5">
                          <div className="flex justify-between items-center">
                            <span className="font-mono text-[10px] font-bold bg-slate-900 text-white px-2 py-0.5 rounded">
                              {type}
                            </span>
                            <span className="text-[10px] text-slate-400 font-bold">Value: ${value}</span>
                          </div>

                          <div>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Current Stock</p>
                            <p className="font-mono text-lg font-extrabold text-slate-900 mt-0.5">{qty} kg</p>
                          </div>

                          <button
                            onClick={() => handleSellBulkMaterials(type)}
                            disabled={qty === 0}
                            className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold py-2 rounded-lg text-[9px] uppercase tracking-wider transition-all"
                          >
                            Sell Bulk
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {/* General Logistics Equipment and Budget tracking details */}
                  <div className="border-t border-slate-200 pt-6 space-y-4">
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest">EcoTrack Ghana Startup Resource Tracker</h4>
                    
                    <div className="grid sm:grid-cols-3 gap-4 text-xs text-slate-700">
                      <div className="flex items-center gap-2.5 bg-slate-50 p-3 rounded-lg border-2 border-slate-200/80">
                        <HardHat className="w-5 h-5 text-slate-500" />
                        <div>
                          <p className="font-bold text-slate-800">Logistics Laptop</p>
                          <p className="text-slate-500 text-[10px]">Active - Django Database</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5 bg-slate-50 p-3 rounded-lg border-2 border-slate-200/80">
                        <Navigation className="w-5 h-5 text-slate-500" />
                        <div>
                          <p className="font-bold text-slate-800">High-Speed Router</p>
                          <p className="text-slate-500 text-[10px]">Active - Portal Sync</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5 bg-slate-50 p-3 rounded-lg border-2 border-slate-200/80">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 animate-pulse" />
                        <div>
                          <p className="font-bold text-slate-800">Data Plan Package</p>
                          <p className="text-slate-500 text-[10px]">Active - 24/7 Dispatch</p>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Global Recycled Plastic Prices Index (1/3 column) in Geometric style */}
                <div className="bg-white p-6 border-2 border-slate-200 rounded-xl shadow-sm space-y-5">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-5 bg-emerald-500 rounded-full"></span>
                      <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Prices Index</h3>
                    </div>
                    
                    <button
                      onClick={simulatePriceFluctuation}
                      className="text-emerald-700 hover:text-emerald-800 p-1.5 rounded-lg border-2 border-slate-200 hover:bg-slate-50 transition-all"
                      title="Simulate Market Price Fluctuation"
                    >
                      <RotateCw className="w-4.5 h-4.5" />
                    </button>
                  </div>

                  <div className="space-y-3 pt-2">
                    {prices.map((price) => {
                      const change = (price.currentPrice - price.prevPrice).toFixed(2);
                      const isUp = price.trend === "up";
                      const isDown = price.trend === "down";

                      return (
                        <div key={price.type} className="flex justify-between items-center p-3 border-2 border-slate-200/60 rounded-lg hover:bg-slate-50/50 transition-all">
                          <div className="space-y-1">
                            <span className="font-mono text-[10px] font-bold bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded">
                              {price.type}
                            </span>
                            <p className="text-[10px] text-slate-500 leading-tight max-w-[150px]">{price.name}</p>
                          </div>

                          <div className="text-right">
                            <p className="font-mono text-xs font-extrabold text-slate-900">${price.currentPrice} / kg</p>
                            <span className={`text-[9px] font-bold inline-flex items-center gap-0.5 ${
                              isUp ? "text-emerald-600" : isDown ? "text-red-500" : "text-slate-500"
                            }`}>
                              {isUp ? "▲" : isDown ? "▼" : "•"}{" "}
                              {price.prevPrice !== price.currentPrice ? `$${Math.abs(Number(change))}` : "stable"}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="bg-amber-50/50 border-2 border-amber-200 p-4 rounded-lg text-xs text-amber-800 space-y-2">
                    <p className="font-bold flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      Price Fluctuation Warning
                    </p>
                    <p className="text-[11px] leading-relaxed">
                      Global price fluctuations dictate monthly net profits. Clean, unmixed plastics command up to 40% higher prices.
                    </p>
                  </div>
                </div>

              </div>

              {/* Collector network status tracking dashboard with Geometric style */}
              <div className="bg-white p-6 border-2 border-slate-200 rounded-xl shadow-sm space-y-5">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                      <span className="w-2 h-5 bg-slate-400 rounded-full"></span>
                      <h3 className="font-bold text-sm uppercase tracking-wider text-slate-900">Independent Collector Network</h3>
                    </div>
                    <p className="text-slate-500 text-[11px]">Onboarding checklist tracker toward target goal of 10 active tricycle companies/operators.</p>
                  </div>
                  <span className="font-mono text-xs font-bold bg-slate-100 border-2 border-slate-200 text-slate-800 px-3 py-1 rounded-lg">
                    {totalCollectorsOnboarded} / 10 Operators Onboarded
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {collectors.map((c) => (
                    <div key={c.id} className="border-2 border-slate-200/80 p-4 rounded-lg bg-slate-50/40 flex flex-col justify-between space-y-3.5">
                      <div className="flex justify-between items-center">
                        <div>
                          <h4 className="font-extrabold text-xs text-slate-900">{c.name}</h4>
                          <p className="text-[10px] text-slate-500">{c.operatorName}</p>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase ${
                          c.status === "Active"
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-100"
                            : c.status === "Training"
                            ? "bg-amber-50 text-amber-800 border border-amber-100"
                            : "bg-slate-100 text-slate-600"
                        }`}>
                          {c.status}
                        </span>
                      </div>

                      <div className="flex justify-between text-[10px] text-slate-500">
                        <span>Plate: <strong className="text-slate-700">{c.tricyclePlate}</strong></span>
                        <span>Trips: <strong className="text-slate-700">{c.tripsCompleted}</strong></span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </motion.div>
          )}

        </AnimatePresence>

      </main>

      {/* Footer copyright */}
      <footer id="app-footer-info" className="bg-white border-t border-slate-200/80 py-8 text-center text-xs text-slate-400 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2">
          <p>© 2026 EcoTrack Ghana. All rights reserved.</p>
          <p className="text-[11px]">
            Created as a robust digital waste logistics and education system in Tamale, Ghana. Dedicated to converting plastic pollution into wealth.
          </p>
        </div>
      </footer>

    </div>
  );
}
