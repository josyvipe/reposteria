export const DELIVERY_FEE = 5;

export const DELIVERY_DISTRICTS = ["Abancay", "Tamburco"] as const;

export type DeliveryDistrict = (typeof DELIVERY_DISTRICTS)[number];
export type DeliveryType = "pickup" | "delivery";

export function isDeliveryDistrict(value: unknown): value is DeliveryDistrict {
  return (
    typeof value === "string" &&
    DELIVERY_DISTRICTS.includes(value as DeliveryDistrict)
  );
}

export function getDeliveryDistrictFromProfile(
  storedDistrict: unknown,
  address?: string | null
): DeliveryDistrict | null {
  if (isDeliveryDistrict(storedDistrict)) return storedDistrict;

  const normalizedAddress = address?.trim().toLocaleLowerCase("es") ?? "";
  if (normalizedAddress.includes("tamburco")) return "Tamburco";
  if (normalizedAddress.includes("abancay")) return "Abancay";
  return null;
}
