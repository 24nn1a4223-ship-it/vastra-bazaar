export type DressSize = "S" | "M" | "L" | "XL" | "XXL" | "Free Size";

export type Category =
  | "Women Ethnic"
  | "Kurtis & Sets"
  | "Sarees"
  | "Western Dresses"
  | "Men's Wear"
  | "Kids Wear";

export type PaymentMethod = "COD" | "ONLINE";

export type PaymentStatus = "PENDING" | "PAID" | "REFUND_INITIATED" | "REFUNDED";

export type OrderStatus =
  | "PLACED"
  | "PACKED"
  | "SHIPPED"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED";

export interface Product {
  id: string;
  title: string;
  description: string;
  category: Category;
  fabric: string;
  color: string;
  price: number;
  mrp: number;
  rating: number;
  reviewsCount: number;
  image: string;
  sizes: Partial<Record<DressSize, number>>;
  freeDelivery: boolean;
  codAvailable: boolean;
  returnDays: number;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  title: string;
  image: string;
  price: number;
  mrp: number;
  size: DressSize;
  quantity: number;
}

export interface DeliveryAddress {
  fullName: string;
  phone: string;
  pincode: string;
  city: string;
  state: string;
  addressLine: string;
}

export interface OrderItem {
  productId: string;
  title: string;
  image: string;
  size: DressSize;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  items: OrderItem[];
  totalAmount: number;
  totalSavings: number;
  address: DeliveryAddress;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentId?: string;
  orderStatus: OrderStatus;
  cancelReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ShopDatabase {
  products: Product[];
  orders: Order[];
}
