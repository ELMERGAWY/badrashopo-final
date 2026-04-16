export interface Zone {
  id: string;
  name: string;
  nameEn: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  count: number;
}

export interface Store {
  id: string;
  name: string;
  category: string;
  rating: number;
  reviewCount: number;
  image: string;
  deliveryTime: string;
  deliveryFee: number;
  isOpen: boolean;
  isFeatured: boolean;
  zone: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  storeId: string;
  storeName: string;
  category: string;
}

export interface RealEstateItem {
  id: string;
  title: string;
  type: "sale" | "rent";
  price: number;
  area: number;
  rooms: number;
  location: string;
  image: string;
  zone: string;
  isPremium: boolean;
}

export const zones: Zone[] = [
  { id: "badrashin", name: "البدرشين", nameEn: "El Badrashin" },
  { id: "hawamdia", name: "الحوامدية", nameEn: "El Hawamdia" },
];

export const categories: Category[] = [
  { id: "grocery", name: "بقالة", icon: "🛒", count: 45 },
  { id: "restaurant", name: "مطاعم", icon: "🍔", count: 32 },
  { id: "pharmacy", name: "صيدليات", icon: "💊", count: 12 },
  { id: "electronics", name: "إلكترونيات", icon: "📱", count: 8 },
  { id: "clothing", name: "ملابس", icon: "👕", count: 21 },
  { id: "bakery", name: "مخابز", icon: "🍞", count: 15 },
  { id: "butcher", name: "جزارة", icon: "🥩", count: 9 },
  { id: "vegetables", name: "خضار وفاكهة", icon: "🥬", count: 18 },
];

export const featuredStores: Store[] = [
  {
    id: "1",
    name: "سوبر ماركت الأمل",
    category: "بقالة",
    rating: 4.8,
    reviewCount: 234,
    image: "",
    deliveryTime: "20-30 دقيقة",
    deliveryFee: 10,
    isOpen: true,
    isFeatured: true,
    zone: "badrashin",
  },
  {
    id: "2",
    name: "مطعم الشيف",
    category: "مطاعم",
    rating: 4.6,
    reviewCount: 189,
    image: "",
    deliveryTime: "30-45 دقيقة",
    deliveryFee: 15,
    isOpen: true,
    isFeatured: true,
    zone: "badrashin",
  },
  {
    id: "3",
    name: "صيدلية النور",
    category: "صيدليات",
    rating: 4.9,
    reviewCount: 312,
    image: "",
    deliveryTime: "15-25 دقيقة",
    deliveryFee: 8,
    isOpen: true,
    isFeatured: false,
    zone: "hawamdia",
  },
  {
    id: "4",
    name: "مخبز الفرن الذهبي",
    category: "مخابز",
    rating: 4.7,
    reviewCount: 156,
    image: "",
    deliveryTime: "15-20 دقيقة",
    deliveryFee: 5,
    isOpen: false,
    isFeatured: true,
    zone: "badrashin",
  },
  {
    id: "5",
    name: "فاشون ستور",
    category: "ملابس",
    rating: 4.3,
    reviewCount: 78,
    image: "",
    deliveryTime: "45-60 دقيقة",
    deliveryFee: 20,
    isOpen: true,
    isFeatured: false,
    zone: "hawamdia",
  },
  {
    id: "6",
    name: "الجزار أبو علي",
    category: "جزارة",
    rating: 4.5,
    reviewCount: 201,
    image: "",
    deliveryTime: "20-30 دقيقة",
    deliveryFee: 10,
    isOpen: true,
    isFeatured: true,
    zone: "badrashin",
  },
];

export const trendingProducts: Product[] = [
  { id: "p1", name: "أرز مصري 5 كيلو", price: 85, originalPrice: 95, image: "", storeId: "1", storeName: "سوبر ماركت الأمل", category: "بقالة" },
  { id: "p2", name: "وجبة شاورما عائلية", price: 120, image: "", storeId: "2", storeName: "مطعم الشيف", category: "مطاعم" },
  { id: "p3", name: "باراسيتامول 20 قرص", price: 15, image: "", storeId: "3", storeName: "صيدلية النور", category: "صيدليات" },
  { id: "p4", name: "خبز بلدي (10 أرغفة)", price: 10, image: "", storeId: "4", storeName: "مخبز الفرن الذهبي", category: "مخابز" },
  { id: "p5", name: "كيلو لحمة بلدي", price: 350, originalPrice: 380, image: "", storeId: "6", storeName: "الجزار أبو علي", category: "جزارة" },
  { id: "p6", name: "تيشيرت قطن", price: 150, originalPrice: 200, image: "", storeId: "5", storeName: "فاشون ستور", category: "ملابس" },
];

export const realEstateItems: RealEstateItem[] = [
  { id: "r1", title: "شقة 120 متر - البدرشين", type: "sale", price: 850000, area: 120, rooms: 3, location: "شارع الجمهورية", image: "", zone: "badrashin", isPremium: true },
  { id: "r2", title: "محل تجاري 50 متر", type: "rent", price: 5000, area: 50, rooms: 1, location: "السوق القديم", image: "", zone: "badrashin", isPremium: false },
  { id: "r3", title: "شقة 90 متر - الحوامدية", type: "rent", price: 3500, area: 90, rooms: 2, location: "شارع النيل", image: "", zone: "hawamdia", isPremium: true },
];
