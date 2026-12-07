export type DeviceStatus = "issued" | "in_stock";

export type Device = {
  id: string;
  name: string;
  serial_number: string;
  employee: string | null;
  status: DeviceStatus;
  created_at: string;
};

export const STATUS_LABELS: Record<DeviceStatus, string> = {
  issued: "Wydany",
  in_stock: "W magazynie",
};
