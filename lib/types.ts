export interface Vehicle {
  id: string;
  nickname: string; // User-friendly name like "My Daily Ride", "Office Bike"
  manufacturer?: string; // Optional - not required for calculations
  model?: string; // Optional - not required for calculations
  registrationNumber?: string; // optional
  yearOfPurchase?: string;
  notes?: string;
}

export interface FillEntry {
  id: string;
  vehicleId: string; // Link to vehicle
  date: string;
  odometer: number;
  fuelCompany: string;
  fuelType: string;
  liters: number;
  cost: number;
  isFullTank: boolean; // Filled after warning sign
  notes?: string;
}

export interface MileageCalculation {
  startOdometer: number;
  endOdometer: number;
  totalLiters: number;
  mileage: number;
  fuelTypes: string[]; // Track if mixed fuels were used
  isMixedFuel: boolean;
  useForRecommendation: boolean; // False if mixed fuel
}

export const FUEL_COMPANIES = [
  "HP (Hindustan Petroleum)",
  "BPCL (Bharat Petroleum)",
  "IOCL (Indian Oil)",
  "Shell",
  "Nayara Energy",
  "Reliance",
] as const;

export const FUEL_TYPES = ["Regular", "E10", "E20", "Premium"] as const;

// Bike manufacturers and their popular models
export const BIKE_DATA = {
  Honda: [
    "Shine 125",
    "CB350",
    "Hornet 2.0",
    "Unicorn",
    "SP 125",
    "Activa 6G",
    "Dio",
    "CB300R",
    "Other",
  ],
  Hero: [
    "Splendor Plus",
    "HF Deluxe",
    "Passion Pro",
    "Glamour",
    "Xtreme 160R",
    "Xpulse 200",
    "Destini 125",
    "Pleasure Plus",
    "Other",
  ],
  "Royal Enfield": [
    "Classic 350",
    "Meteor 350",
    "Himalayan",
    "Bullet 350",
    "Hunter 350",
    "Continental GT 650",
    "Interceptor 650",
    "Other",
  ],
  TVS: [
    "Apache RTR 160",
    "Apache RTR 200",
    "Jupiter",
    "Ntorq 125",
    "Raider 125",
    "Sport",
    "Ronin",
    "iQube",
    "Other",
  ],
  Bajaj: [
    "Pulsar 150",
    "Pulsar NS200",
    "Pulsar 220F",
    "Avenger Cruise 220",
    "Platina 110",
    "CT 110",
    "Dominar 400",
    "Chetak",
    "Other",
  ],
  Yamaha: [
    "FZ-S",
    "FZ-X",
    "MT-15",
    "R15 V4",
    "Aerox 155",
    "Ray ZR",
    "Fascino 125",
    "FZ 25",
    "Other",
  ],
  Suzuki: [
    "Access 125",
    "Gixxer SF",
    "Gixxer 250",
    "Avenis 125",
    "Burgman Street",
    "Intruder",
    "V-Strom SX",
    "Other",
  ],
  KTM: [
    "Duke 200",
    "Duke 250",
    "Duke 390",
    "RC 200",
    "RC 390",
    "Adventure 390",
    "Other",
  ],
  Other: ["Other"],
} as const;

export const MANUFACTURERS = Object.keys(BIKE_DATA) as Array<keyof typeof BIKE_DATA>;
