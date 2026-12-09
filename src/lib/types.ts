export type DeviceStatus = "issued" | "in_stock";

// A row of the devices_with_employee view: a device with its employee's name.
export type Device = {
  id: string;
  name: string;
  serial_number: string;
  employee_id: string | null;
  employee: string | null;
  status: DeviceStatus;
  created_at: string;
};

export type Employee = {
  id: string;
  full_name: string;
};

export const STATUS_LABELS: Record<DeviceStatus, string> = {
  issued: "Wydany",
  in_stock: "W magazynie",
};
