import React, { createContext, useContext, useState, useEffect } from 'react';
import { TransportRouteCalculation, VehicleType, VehicleConfig } from '../types.js';
import { calculateTransport, fetchVehicleConfigs } from '../services/api.js';

interface FreightContextType {
  originName: string;
  setOriginName: (name: string) => void;
  originCoords: { lat: number; lng: number };
  setOriginCoords: (coords: { lat: number; lng: number }) => void;
  destinationName: string;
  setDestinationName: (name: string) => void;
  destinationCoords: { lat: number; lng: number };
  setDestinationCoords: (coords: { lat: number; lng: number }) => void;
  vehicleType: VehicleType;
  setVehicleType: (type: VehicleType) => void;
  vehicles: VehicleConfig[];
  calculation: TransportRouteCalculation | null;
  loading: boolean;
  recomputeFreight: () => Promise<void>;
  applyPresetRoute: (preset: {
    label: string;
    origin: { name: string; coords: { lat: number; lng: number } };
    dest: { name: string; coords: { lat: number; lng: number } };
  }) => void;
  isBackgroundDockVisible: boolean;
  setIsBackgroundDockVisible: (visible: boolean) => void;
}

const defaultPresets = [
  {
    label: 'Dindori Farmgate → Vashi APMC (194 km)',
    origin: { name: 'Dindori Farmgate (Nashik)', coords: { lat: 20.2012, lng: 73.8322 } },
    dest: { name: 'Vashi APMC Agri Terminal (Navi Mumbai)', coords: { lat: 19.076, lng: 72.9982 } },
  },
  {
    label: 'Dindori Farmgate → Lasalgaon APMC (48 km)',
    origin: { name: 'Dindori Farmgate (Nashik)', coords: { lat: 20.2012, lng: 73.8322 } },
    dest: { name: 'Lasalgaon Onion Mandi (Nashik)', coords: { lat: 20.1477, lng: 74.2259 } },
  },
  {
    label: 'Dindori Farmgate → Pune Gultekdi APMC (218 km)',
    origin: { name: 'Dindori Farmgate (Nashik)', coords: { lat: 20.2012, lng: 73.8322 } },
    dest: { name: 'Pune Gultekdi APMC Market Yard', coords: { lat: 18.4984, lng: 73.8647 } },
  },
  {
    label: 'Latur Soybean Cluster → Jalna Processing Hub (165 km)',
    origin: { name: 'Latur Farmgate Cluster', coords: { lat: 18.4088, lng: 76.5604 } },
    dest: { name: 'Jalna Agro Processing Terminal', coords: { lat: 19.8410, lng: 75.8864 } },
  },
];

const FreightContext = createContext<FreightContextType | undefined>(undefined);

export const FreightProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [originName, setOriginName] = useState('Farmgate Dindori (Nashik)');
  const [originCoords, setOriginCoords] = useState({ lat: 20.2012, lng: 73.8322 });
  const [destinationName, setDestinationName] = useState('Lasalgaon APMC Onion Mandi');
  const [destinationCoords, setDestinationCoords] = useState({ lat: 20.1477, lng: 74.2259 });
  const [vehicleType, setVehicleType] = useState<VehicleType>('PICKUP');
  const [vehicles, setVehicles] = useState<VehicleConfig[]>([]);
  const [calculation, setCalculation] = useState<TransportRouteCalculation | null>(null);
  const [loading, setLoading] = useState(false);
  const [isBackgroundDockVisible, setIsBackgroundDockVisible] = useState(true);

  const recomputeFreight = async () => {
    setLoading(true);
    try {
      const res = await calculateTransport(
        { name: originName, coordinates: originCoords },
        { name: destinationName, coordinates: destinationCoords },
        vehicleType
      );
      setCalculation(res);
      // Cache calculation in localStorage so it works continuously in background
      try {
        localStorage.setItem('kisansetu_active_freight', JSON.stringify(res));
      } catch {}
    } catch (err) {
      console.warn('Background freight computation error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicleConfigs()
      .then(setVehicles)
      .catch(() => {});

    // Try loading cached calculation
    try {
      const cached = localStorage.getItem('kisansetu_active_freight');
      if (cached) {
        setCalculation(JSON.parse(cached));
      }
    } catch {}

    recomputeFreight();
  }, []);

  // When vehicle type changes, recompute in background automatically
  useEffect(() => {
    recomputeFreight();
  }, [vehicleType]);

  const applyPresetRoute = (preset: (typeof defaultPresets)[0]) => {
    setOriginName(preset.origin.name);
    setOriginCoords(preset.origin.coords);
    setDestinationName(preset.dest.name);
    setDestinationCoords(preset.dest.coords);
    calculateTransport(
      { name: preset.origin.name, coordinates: preset.origin.coords },
      { name: preset.dest.name, coordinates: preset.dest.coords },
      vehicleType
    ).then((res) => {
      setCalculation(res);
      try {
        localStorage.setItem('kisansetu_active_freight', JSON.stringify(res));
      } catch {}
    });
  };

  return (
    <FreightContext.Provider
      value={{
        originName,
        setOriginName,
        originCoords,
        setOriginCoords,
        destinationName,
        setDestinationName,
        destinationCoords,
        setDestinationCoords,
        vehicleType,
        setVehicleType,
        vehicles,
        calculation,
        loading,
        recomputeFreight,
        applyPresetRoute,
        isBackgroundDockVisible,
        setIsBackgroundDockVisible,
      }}
    >
      {children}
    </FreightContext.Provider>
  );
};

export const useFreight = () => {
  const ctx = useContext(FreightContext);
  if (!ctx) {
    throw new Error('useFreight must be used within a FreightProvider');
  }
  return ctx;
};
