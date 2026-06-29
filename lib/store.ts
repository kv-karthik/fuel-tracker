import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { FillEntry, MileageCalculation, Vehicle } from './types';

interface FuelStore {
  vehicles: Vehicle[];
  fills: FillEntry[];
  selectedVehicleId: string | null;
  
  // Vehicle actions
  addVehicle: (vehicle: Omit<Vehicle, 'id'>) => void;
  updateVehicle: (id: string, vehicle: Partial<Vehicle>) => void;
  deleteVehicle: (id: string) => void;
  setSelectedVehicle: (id: string) => void;
  
  // Fill actions
  addFill: (fill: Omit<FillEntry, 'id'>) => void;
  updateFill: (id: string, fill: Partial<FillEntry>) => void;
  deleteFill: (id: string) => void;
  
  // Analytics
  getMileageData: (vehicleId?: string) => MileageCalculation[];
  getRecommendations: (vehicleId?: string) => {
    bestFuelType: { type: string; avgMileage: number } | null;
    bestCompany: { company: string; avgMileage: number } | null;
    bestCombination: { company: string; type: string; avgMileage: number } | null;
  };
}

export const useFuelStore = create<FuelStore>()(
  persist(
    (set, get) => ({
      vehicles: [],
      fills: [],
      selectedVehicleId: null,
      
      // Vehicle management
      addVehicle: (vehicle) => {
        const newVehicle: Vehicle = {
          ...vehicle,
          id: Date.now().toString() + Math.random().toString(36),
        };
        set((state) => ({
          vehicles: [...state.vehicles, newVehicle],
          selectedVehicleId: state.selectedVehicleId || newVehicle.id, // Auto-select first vehicle
        }));
      },
      
      updateVehicle: (id, updatedData) => {
        set((state) => ({
          vehicles: state.vehicles.map((vehicle) =>
            vehicle.id === id ? { ...vehicle, ...updatedData } : vehicle
          ),
        }));
      },
      
      deleteVehicle: (id) => {
        set((state) => ({
          vehicles: state.vehicles.filter((vehicle) => vehicle.id !== id),
          fills: state.fills.filter((fill) => fill.vehicleId !== id),
          selectedVehicleId: state.selectedVehicleId === id ? null : state.selectedVehicleId,
        }));
      },
      
      setSelectedVehicle: (id) => {
        set({ selectedVehicleId: id });
      },
      
      addFill: (fill) => {
        const newFill: FillEntry = {
          ...fill,
          id: Date.now().toString() + Math.random().toString(36),
        };
        set((state) => ({
          fills: [...state.fills, newFill].sort((a, b) => 
            new Date(a.date).getTime() - new Date(b.date).getTime()
          ),
        }));
      },
      
      updateFill: (id, updatedData) => {
        set((state) => ({
          fills: state.fills.map((fill) =>
            fill.id === id ? { ...fill, ...updatedData } : fill
          ),
        }));
      },
      
      deleteFill: (id) => {
        set((state) => ({
          fills: state.fills.filter((fill) => fill.id !== id),
        }));
      },
      
      getMileageData: (vehicleId) => {
        const targetVehicleId = vehicleId || get().selectedVehicleId;
        if (!targetVehicleId) return [];
        
        const fills = get().fills.filter((f) => f.vehicleId === targetVehicleId);
        const fullTankFills = fills.filter((f) => f.isFullTank);
        const calculations: MileageCalculation[] = [];
        
        for (let i = 0; i < fullTankFills.length - 1; i++) {
          const startFill = fullTankFills[i];
          const endFill = fullTankFills[i + 1];
          
          // Get all fills between these two full tank fills (inclusive)
          const startIndex = fills.findIndex((f) => f.id === startFill.id);
          const endIndex = fills.findIndex((f) => f.id === endFill.id);
          const fillsInRange = fills.slice(startIndex, endIndex + 1);
          
          // Calculate total liters and check for mixed fuel types
          const totalLiters = fillsInRange.reduce((sum, f) => sum + f.liters, 0);
          const fuelTypes = [...new Set(fillsInRange.map((f) => f.fuelType))];
          const isMixedFuel = fuelTypes.length > 1;
          
          const distance = endFill.odometer - startFill.odometer;
          const mileage = distance / totalLiters;
          
          calculations.push({
            startOdometer: startFill.odometer,
            endOdometer: endFill.odometer,
            totalLiters,
            mileage,
            fuelTypes,
            isMixedFuel,
            useForRecommendation: !isMixedFuel, // Only use single fuel type data
          });
        }
        
        return calculations;
      },
      
      getRecommendations: (vehicleId) => {
        const targetVehicleId = vehicleId || get().selectedVehicleId;
        if (!targetVehicleId) {
          return {
            bestFuelType: null,
            bestCompany: null,
            bestCombination: null,
          };
        }
        
        const fills = get().fills.filter((f) => f.vehicleId === targetVehicleId);
        const mileageData = get().getMileageData(targetVehicleId);
        
        // Only use data that's not mixed fuel
        const validData = mileageData.filter((m) => m.useForRecommendation);
        
        if (validData.length === 0) {
          return {
            bestFuelType: null,
            bestCompany: null,
            bestCombination: null,
          };
        }
        
        // Map mileage to fills to get company and type info
        const fullTankFills = fills.filter((f) => f.isFullTank);
        const mileageWithDetails = validData.map((calc, index) => {
          const startFill = fullTankFills[index];
          return {
            mileage: calc.mileage,
            fuelType: calc.fuelTypes[0],
            company: startFill.fuelCompany,
          };
        });
        
        // Best fuel type
        const typeGroups = mileageWithDetails.reduce((acc, item) => {
          if (!acc[item.fuelType]) acc[item.fuelType] = [];
          acc[item.fuelType].push(item.mileage);
          return acc;
        }, {} as Record<string, number[]>);
        
        const typeAverages = Object.entries(typeGroups).map(([type, mileages]) => ({
          type,
          avgMileage: mileages.reduce((a, b) => a + b, 0) / mileages.length,
        }));
        
        const bestFuelType = typeAverages.length > 0
          ? typeAverages.reduce((best, current) =>
              current.avgMileage > best.avgMileage ? current : best
            )
          : null;
        
        // Best company
        const companyGroups = mileageWithDetails.reduce((acc, item) => {
          if (!acc[item.company]) acc[item.company] = [];
          acc[item.company].push(item.mileage);
          return acc;
        }, {} as Record<string, number[]>);
        
        const companyAverages = Object.entries(companyGroups).map(([company, mileages]) => ({
          company,
          avgMileage: mileages.reduce((a, b) => a + b, 0) / mileages.length,
        }));
        
        const bestCompany = companyAverages.length > 0
          ? companyAverages.reduce((best, current) =>
              current.avgMileage > best.avgMileage ? current : best
            )
          : null;
        
        // Best combination
        const comboGroups = mileageWithDetails.reduce((acc, item) => {
          const key = `${item.company}|${item.fuelType}`;
          if (!acc[key]) acc[key] = [];
          acc[key].push(item.mileage);
          return acc;
        }, {} as Record<string, number[]>);
        
        const comboAverages = Object.entries(comboGroups).map(([key, mileages]) => {
          const [company, type] = key.split('|');
          return {
            company,
            type,
            avgMileage: mileages.reduce((a, b) => a + b, 0) / mileages.length,
          };
        });
        
        const bestCombination = comboAverages.length > 0
          ? comboAverages.reduce((best, current) =>
              current.avgMileage > best.avgMileage ? current : best
            )
          : null;
        
        return {
          bestFuelType,
          bestCompany,
          bestCombination,
        };
      },
    }),
    {
      name: 'fuel-tracker-storage',
    }
  )
);
