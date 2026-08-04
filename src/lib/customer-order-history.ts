export interface CustomerOrder {
  id: string;
  preference_id: string;
  status: string;
  total: number;
  items: { name: string; quantity: number; unit_price: number }[];
  created_at: string;
  delivery_type: "pickup" | "delivery";
  delivery_district: string | null;
  delivery_address: string | null;
  delivery_cost: number;
}

export const CUSTOMER_ORDER_HISTORY: Record<string, CustomerOrder[]> = {
  "cliente.abancay@example.com": [
    {
      id: "a1000001-0000-4000-8000-000000000001",
      preference_id: "customer-abancay-001",
      status: "pending",
      total: 28,
      items: [
        { name: "Wafles", quantity: 2, unit_price: 9 },
        { name: "Limonada hierba luisa", quantity: 1, unit_price: 5 },
      ],
      created_at: "2026-07-27T17:20:00-05:00",
      delivery_type: "delivery",
      delivery_district: "Abancay",
      delivery_address: "Av. Núñez 245, Abancay",
      delivery_cost: 5,
    },
    {
      id: "a1000002-0000-4000-8000-000000000002",
      preference_id: "customer-abancay-002",
      status: "delivered",
      total: 20.5,
      items: [
        { name: "Panqueques", quantity: 1, unit_price: 8.5 },
        { name: "Té Verde", quantity: 2, unit_price: 3.5 },
      ],
      created_at: "2026-07-11T11:45:00-05:00",
      delivery_type: "delivery",
      delivery_district: "Abancay",
      delivery_address: "Av. Núñez 245, Abancay",
      delivery_cost: 5,
    },
    {
      id: "a1000003-0000-4000-8000-000000000003",
      preference_id: "customer-abancay-003",
      status: "delivered",
      total: 30,
      items: [
        { name: "Cheese cake", quantity: 2, unit_price: 7.5 },
        { name: "Maracuya", quantity: 2, unit_price: 5 },
      ],
      created_at: "2026-06-17T16:10:00-05:00",
      delivery_type: "delivery",
      delivery_district: "Abancay",
      delivery_address: "Av. Núñez 245, Abancay",
      delivery_cost: 5,
    },
  ],
  "cliente.tamburco@example.com": [
    {
      id: "b2000001-0000-4000-8000-000000000001",
      preference_id: "customer-tamburco-001",
      status: "approved",
      total: 24,
      items: [
        { name: "Power smoothie", quantity: 2, unit_price: 9 },
        { name: "Ensalada fruta", quantity: 1, unit_price: 6 },
      ],
      created_at: "2026-07-25T10:30:00-05:00",
      delivery_type: "pickup",
      delivery_district: null,
      delivery_address: null,
      delivery_cost: 0,
    },
    {
      id: "b2000002-0000-4000-8000-000000000002",
      preference_id: "customer-tamburco-002",
      status: "delivered",
      total: 27.5,
      items: [
        { name: "Maracumango", quantity: 2, unit_price: 7.5 },
        { name: "Frutos rojos", quantity: 1, unit_price: 7.5 },
      ],
      created_at: "2026-07-06T18:40:00-05:00",
      delivery_type: "delivery",
      delivery_district: "Tamburco",
      delivery_address: "Av. Túpac Amaru 318, Tamburco",
      delivery_cost: 5,
    },
    {
      id: "b2000003-0000-4000-8000-000000000003",
      preference_id: "customer-tamburco-003",
      status: "delivered",
      total: 24,
      items: [
        { name: "Chía Pudding", quantity: 2, unit_price: 6.5 },
        { name: "Manzanilla", quantity: 2, unit_price: 3 },
      ],
      created_at: "2026-05-29T09:15:00-05:00",
      delivery_type: "delivery",
      delivery_district: "Tamburco",
      delivery_address: "Av. Túpac Amaru 318, Tamburco",
      delivery_cost: 5,
    },
  ],
};
