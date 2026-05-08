export type FoodType =
  | "veg"
  | "non-veg"
  | "both"
  | "packaged"
  | "beverages"
  | "desserts"
  | "raw-ingredients";

export type QuantityUnit = "servings" | "kg" | "litres" | "boxes" | "packets";

export type DonationStatus =
  | "available"
  | "reserved"
  | "picked_up"
  | "delivered"
  | "expired"
  | "cancelled";

export interface PickupLocation {
  type?: "Point";
  coordinates: number[];
  address: string;
  city?: string;
  state?: string;
  landmark?: string;
}

export interface UserSummary {
  _id?: string;
  name: string;
  avatar?: string;
  phone?: string;
  impactScore?: number;
  orgName?: string;
  vehicleType?: string;
  availability?: boolean;
  location?: {
    address?: string;
    coordinates?: number[];
  };
}

export interface DeliveryTimelineEntry {
  status: string;
  timestamp: string;
  note?: string;
  location?: {
    lat?: number;
    lng?: number;
  };
}

export interface DeliveryInfo {
  _id: string;
  status:
    | "pending"
    | "accepted"
    | "en_route_pickup"
    | "picked_up"
    | "en_route_delivery"
    | "delivered"
    | "failed";
  volunteerLocation?: {
    coordinates?: number[];
    updatedAt?: string;
  };
  estimatedArrival?: string;
  distance?: number;
  timeline?: DeliveryTimelineEntry[];
  receiverName?: string;
  deliveryNotes?: string;
  completedAt?: string;
}

export interface Donation {
  _id: string;
  title: string;
  description?: string;
  foodType: FoodType;
  quantity: number;
  quantityUnit: QuantityUnit;
  images: string[];
  cookedAt: string;
  expiresAt: string;
  status: DonationStatus;
  urgencyScore: number;
  freshnessScore: number;
  pickupLocation: PickupLocation;
  contactName?: string;
  contactPhone?: string;
  specialInstructions?: string;
  donor?: UserSummary;
  assignedNGO?: UserSummary | null;
  assignedVolunteer?: UserSummary | null;
  delivery?: DeliveryInfo | string | null;
  views?: number;
  createdAt: string;
  updatedAt: string;
}

export interface DonationsResponse {
  success: boolean;
  donations: Donation[];
}

export interface DonationResponse {
  success: boolean;
  donation: Donation;
}

export interface TrackResponse {
  success: boolean;
  donation: Donation & {
    delivery?: DeliveryInfo | null;
  };
}
