export interface Report {
  id: string;
  name: string;
  description: string;
  photo?: string;
  location: string;
  coordinates: Record<string, any>;
  email: string;
  status: Status;
  created_at?: string;
  feedback?: Feedback[];
}

export interface Coordinates {
  latitude: number;
  longitude: number;
  speed?: number;
  accuracy: number;
}

export interface Setting {
  key: string;
  value: any;
  id: number;
  description: string;
}

export interface StatusCounts {
  pending: number;
  inProgress: number;
  resolved: number;
}

export interface ReportCount {
  date: string; // Format: MM-DD
  count: number;
}

export type Status = "PENDING" | "IN PROGRESS" | "RESOLVED";
export type Role = "ADMIN" | "STAFF" | "DRIVER" | "RESIDENT";

export interface ReportStatusData {
  status: Status;
  count: number;
  fill: string;
}

export interface Feedback {
  message: string;
  timestamp: string;
  sender: {
    username: string;
    id: string;
  };
}
