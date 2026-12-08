export const IS_DEMO_MODE = import.meta.env?.VITE_DEMO_MODE === 'true';

export const DEMO_TOKENS = {
  customer: 'demo-preview-token-customer',
  agent: 'demo-preview-token-agent',
};

export function isDemoToken(token) {
  if (!IS_DEMO_MODE || !token) return false;
  return token === DEMO_TOKENS.customer || token === DEMO_TOKENS.agent;
}

export const DEMO_USERS = {
  customer: {
    _id: 'demo-customer-001',
    name: 'Aarav Patel (Demo)',
    email: 'demo.customer@swiftparcel.local',
    phone: '9876543210',
    role: 'customer',
  },
  agent: {
    _id: 'demo-agent-001',
    name: 'Riya Shah (Demo Agent)',
    email: 'demo.agent@swiftparcel.local',
    phone: '9876501234',
    role: 'agent',
  },
};

const INITIAL_DEMO_HUBS = [
  {
    _id: 'demo-hub-1',
    name: 'Vadodara Central Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: true,
  },
  {
    _id: 'demo-hub-2',
    name: 'Ahmedabad West Hub',
    city: 'Ahmedabad',
    pincode: '380015',
    isOperational: true,
  },
  {
    _id: 'demo-hub-3',
    name: 'Surat Ring Road Hub',
    city: 'Surat',
    pincode: '395002',
    isOperational: false,
  },
];

const INITIAL_DEMO_PARCELS = [
  {
    _id: 'demo-parcel-1',
    trackingId: 'SP-DEMO-1042',
    customerId: { _id: 'demo-customer-001', name: 'Aarav Patel (Demo)', email: 'demo.customer@swiftparcel.local' },
    destinationCity: 'Ahmedabad',
    weightKg: 2,
    serviceType: 'express',
    charge: 135,
    status: 'booked',
    originHubId: { _id: 'demo-hub-1', name: 'Vadodara Central Hub', city: 'Vadodara' },
    createdAt: '2026-12-08T08:30:00.000Z',
  },
  {
    _id: 'demo-parcel-2',
    trackingId: 'SP-DEMO-1039',
    customerId: { _id: 'demo-customer-001', name: 'Aarav Patel (Demo)', email: 'demo.customer@swiftparcel.local' },
    destinationCity: 'Rajkot',
    weightKg: 4.5,
    serviceType: 'standard',
    charge: 140,
    status: 'in-transit',
    originHubId: { _id: 'demo-hub-2', name: 'Ahmedabad West Hub', city: 'Ahmedabad' },
    createdAt: '2026-12-08T07:15:00.000Z',
  },
  {
    _id: 'demo-parcel-3',
    trackingId: 'SP-DEMO-1034',
    customerId: { _id: 'demo-customer-001', name: 'Aarav Patel (Demo)', email: 'demo.customer@swiftparcel.local' },
    destinationCity: 'Pune',
    weightKg: 1.5,
    serviceType: 'express',
    charge: 120,
    status: 'out-for-delivery',
    originHubId: { _id: 'demo-hub-1', name: 'Vadodara Central Hub', city: 'Vadodara' },
    createdAt: '2026-12-07T18:45:00.000Z',
  },
  {
    _id: 'demo-parcel-4',
    trackingId: 'SP-DEMO-1028',
    customerId: { _id: 'demo-customer-001', name: 'Aarav Patel (Demo)', email: 'demo.customer@swiftparcel.local' },
    destinationCity: 'Mumbai',
    weightKg: 3,
    serviceType: 'standard',
    charge: 110,
    status: 'delivered',
    originHubId: { _id: 'demo-hub-2', name: 'Ahmedabad West Hub', city: 'Ahmedabad' },
    createdAt: '2026-12-07T11:20:00.000Z',
  },
  {
    _id: 'demo-parcel-5',
    trackingId: 'SP-DEMO-1021',
    customerId: { _id: 'demo-customer-001', name: 'Aarav Patel (Demo)', email: 'demo.customer@swiftparcel.local' },
    destinationCity: 'Jaipur',
    weightKg: 1,
    serviceType: 'standard',
    charge: 70,
    status: 'cancelled',
    originHubId: { _id: 'demo-hub-1', name: 'Vadodara Central Hub', city: 'Vadodara' },
    createdAt: '2026-12-06T14:10:00.000Z',
  },
];

let demoHubsStore = INITIAL_DEMO_HUBS.map((h) => ({ ...h }));
let demoParcelsStore = INITIAL_DEMO_PARCELS.map((p) => ({ ...p }));

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

export function getDemoHubs() {
  return demoHubsStore.map((h) => ({ ...h }));
}

export function toggleDemoHub(hubId) {
  const hub = demoHubsStore.find((h) => h._id === hubId);
  if (!hub) {
    throw new Error('Demo hub not found');
  }
  hub.isOperational = !hub.isOperational;
  return { ...hub };
}

export function getDemoParcels() {
  return demoParcelsStore.map((p) => ({ ...p }));
}

export function createDemoParcel({ originHubId, destinationCity, weightKg, serviceType }) {
  const hub = demoHubsStore.find((h) => h._id === originHubId);
  if (!hub || !hub.isOperational) {
    throw new Error('Selected origin hub is inactive or unavailable.');
  }
  const weight = Number(weightKg);
  if (!Number.isFinite(weight) || weight < 0.1 || weight > 30) {
    throw new Error('Weight must be between 0.1 and 30 kg.');
  }
  const charge = Math.round((50 + 20 * weight) * (serviceType === 'express' ? 1.5 : 1));
  const trackingId = `SP-DEMO-${Math.floor(2000 + Math.random() * 7999)}`;
  const created = {
    _id: `demo-parcel-${Date.now()}`,
    trackingId,
    customerId: { _id: 'demo-customer-001', name: 'Aarav Patel (Demo)', email: 'demo.customer@swiftparcel.local' },
    destinationCity,
    weightKg: weight,
    serviceType,
    charge,
    status: 'booked',
    originHubId: { _id: hub._id, name: hub.name, city: hub.city },
    createdAt: new Date().toISOString(),
  };
  demoParcelsStore = [created, ...demoParcelsStore];
  return { ...created };
}

export function cancelDemoParcel(parcelIdOrTrackingId) {
  const parcel = demoParcelsStore.find(
    (p) => p._id === parcelIdOrTrackingId || p.trackingId === parcelIdOrTrackingId
  );
  if (!parcel) {
    throw new Error('Demo parcel not found.');
  }
  if (parcel.status !== 'booked') {
    throw new Error('Only booked parcels can be cancelled.');
  }
  parcel.status = 'cancelled';
  return { ...parcel };
}

export function advanceDemoParcelStatus(parcelIdOrTrackingId, targetStatus) {
  const parcel = demoParcelsStore.find(
    (p) => p._id === parcelIdOrTrackingId || p.trackingId === parcelIdOrTrackingId
  );
  if (!parcel) {
    throw new Error('Parcel ID not found in demo dataset. Try e.g. demo-parcel-1 or SP-DEMO-1042.');
  }
  const currentIdx = FLOW.indexOf(parcel.status);
  const nextIdx = FLOW.indexOf(targetStatus);
  if (currentIdx === -1 || nextIdx !== currentIdx + 1) {
    throw new Error(
      `Invalid status transition from "${parcel.status}" to "${targetStatus}". Must move strictly forward.`
    );
  }
  parcel.status = targetStatus;
  return { ...parcel };
}
