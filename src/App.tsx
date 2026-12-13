import { FormEvent, ReactNode, useEffect, useMemo, useState } from "react";

type Role = "Manager" | "Farmer" | "Collection Officer" | "Buyer";
type Page =
  | "dashboard"
  | "accounts"
  | "farmers"
  | "planting"
  | "harvest"
  | "collection"
  | "marketplace"
  | "cooperatives"
  | "cart"
  | "orders"
  | "analytics"
  | "notifications"
  | "settings";
type RecordItem = Record<string, string | number | boolean>;
type ModalState = { entity: Entity; mode: "add" | "edit" | "view"; item?: RecordItem } | null;
type Entity = "farmer" | "plan" | "harvest" | "collection" | "listing";
type Account = {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  role: Role;
  organization?: string;
  address?: string;
  farmerId?: string;
  cooperativeId?: string;
};
type CartItem = { listingId: string; quantity: number };
type Order = {
  id: string;
  buyerId: string;
  buyerName: string;
  date: string;
  deliveryAddress: string;
  paymentMethod: string;
  total: number;
  status: string;
  groups: {
    cooperative: string;
    status: string;
    items: { listingId: string; crop: string; quantity: number; price: number }[];
  }[];
  history: { status: string; at: string }[];
};

const today = new Date();
const dateLabel = today.toLocaleDateString("en-RW", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const cooperatives = [
  {
    id: "COOP-VG",
    name: "Virunga Growers Co-op",
    initials: "VG",
    location: "Musanze & Rubavu",
    products: "Potatoes, maize, beans",
    members: 428,
  },
  {
    id: "COOP-NH",
    name: "Northern Hills Co-op",
    initials: "NH",
    location: "Gicumbi",
    products: "Cabbage, carrots, onions",
    members: 186,
  },
  {
    id: "COOP-IF",
    name: "Imbaraga Farmers Co-op",
    initials: "IF",
    location: "Rulindo",
    products: "Tomatoes, peppers, fruit",
    members: 243,
  },
];

const cooperativeName = (id: unknown) =>
  cooperatives.find((cooperative) => cooperative.id === id)?.name || "No Cooperative";
const roleLabel = (role: Role) => (role === "Collection Officer" ? "Officer" : role);

const seedFarmers: RecordItem[] = [
  {
    id: "FRM-001",
    name: "Aline Mukamana",
    phone: "+250 788 214 630",
    email: "aline@demo.rw",
    district: "Musanze",
    sector: "Muhoza",
    village: "Ruhengeri",
    farmSize: "2.8 ha",
    crop: "Irish Potato",
    membership: "Active",
    cooperativeId: "COOP-VG",
  },
  {
    id: "FRM-002",
    name: "Jean Nshimiyimana",
    phone: "+250 783 886 192",
    email: "jean@demo.rw",
    district: "Rubavu",
    sector: "Gisenyi",
    village: "Mbugangari",
    farmSize: "4.2 ha",
    crop: "Maize",
    membership: "Active",
    cooperativeId: "COOP-VG",
  },
  {
    id: "FRM-003",
    name: "Vestine Uwase",
    phone: "+250 722 504 871",
    email: "vestine@demo.rw",
    district: "Burera",
    sector: "Cyanika",
    village: "Kagitega",
    farmSize: "1.9 ha",
    crop: "Beans",
    membership: "Active",
    cooperativeId: "COOP-VG",
  },
  {
    id: "FRM-004",
    name: "Emmanuel Habimana",
    phone: "+250 785 671 320",
    email: "emmanuel@demo.rw",
    district: "Musanze",
    sector: "Kinigi",
    village: "Nyonirima",
    farmSize: "3.5 ha",
    crop: "Cabbage",
    membership: "Pending",
    cooperativeId: "COOP-NH",
  },
  {
    id: "FRM-005",
    name: "Diane Nyiransabimana",
    phone: "+250 788 910 453",
    email: "diane@demo.rw",
    district: "Gicumbi",
    sector: "Byumba",
    village: "Gacurabwenge",
    farmSize: "2.3 ha",
    crop: "Tomato",
    membership: "Active",
    cooperativeId: "COOP-IF",
  },
];

const seedPlans: RecordItem[] = [
  {
    id: "PLN-104",
    crop: "Irish Potato",
    farmer: "Aline Mukamana",
    location: "Musanze · Muhoza",
    plantingDate: "2025-02-12",
    harvestDate: "2025-06-18",
    farmSize: "2.8 ha",
    quantity: "8,400 kg",
    status: "Growing",
    progress: 68,
    farmerId: "FRM-001",
  },
  {
    id: "PLN-105",
    crop: "Maize",
    farmer: "Jean Nshimiyimana",
    location: "Rubavu · Gisenyi",
    plantingDate: "2025-03-04",
    harvestDate: "2025-07-22",
    farmSize: "4.2 ha",
    quantity: "12,600 kg",
    status: "Growing",
    progress: 45,
    farmerId: "FRM-002",
  },
  {
    id: "PLN-106",
    crop: "Beans",
    farmer: "Vestine Uwase",
    location: "Burera · Cyanika",
    plantingDate: "2025-04-01",
    harvestDate: "2025-07-02",
    farmSize: "1.9 ha",
    quantity: "4,100 kg",
    status: "Germinating",
    progress: 26,
    farmerId: "FRM-003",
  },
  {
    id: "PLN-107",
    crop: "Cabbage",
    farmer: "Emmanuel Habimana",
    location: "Musanze · Kinigi",
    plantingDate: "2025-04-18",
    harvestDate: "2025-08-06",
    farmSize: "3.5 ha",
    quantity: "9,800 kg",
    status: "Planned",
    progress: 8,
    farmerId: "FRM-004",
  },
];

const seedHarvests: RecordItem[] = [
  {
    id: "HRV-208",
    farmer: "Aline Mukamana",
    crop: "Irish Potato",
    date: "2025-06-18",
    quantity: "8,400 kg",
    location: "Muhoza Field A",
    team: "Team Kivu",
    status: "Scheduled",
    farmerId: "FRM-001",
  },
  {
    id: "HRV-209",
    farmer: "Vestine Uwase",
    crop: "Beans",
    date: "2025-07-02",
    quantity: "4,100 kg",
    location: "Cyanika North",
    team: "Team Virunga",
    status: "Pending",
    farmerId: "FRM-003",
  },
  {
    id: "HRV-210",
    farmer: "Jean Nshimiyimana",
    crop: "Maize",
    date: "2025-05-12",
    quantity: "11,900 kg",
    location: "Gisenyi Valley",
    team: "Team Kivu",
    status: "Completed",
    farmerId: "FRM-002",
  },
  {
    id: "HRV-211",
    farmer: "Diane Nyiransabimana",
    crop: "Tomato",
    date: "2025-06-24",
    quantity: "5,300 kg",
    location: "Byumba Plot 3",
    team: "Team Akagera",
    status: "Scheduled",
    farmerId: "FRM-005",
  },
];

const seedCollections: RecordItem[] = [
  {
    id: "COL-301",
    center: "Musanze Hub",
    farmer: "Jean Nshimiyimana",
    crop: "Maize",
    quantity: 11900,
    unit: "kg",
    date: "2025-05-12",
    grade: "Grade A",
    status: "Received",
    farmerId: "FRM-002",
    assignedOfficerId: "USR-OFF",
  },
  {
    id: "COL-302",
    center: "Burera Center",
    farmer: "Vestine Uwase",
    crop: "Beans",
    quantity: 3400,
    unit: "kg",
    date: "2025-05-20",
    grade: "Grade A",
    status: "Quality Check",
    farmerId: "FRM-003",
    assignedOfficerId: "USR-OFF",
  },
  {
    id: "COL-303",
    center: "Musanze Hub",
    farmer: "Emmanuel Habimana",
    crop: "Cabbage",
    quantity: 2750,
    unit: "kg",
    date: "2025-05-21",
    grade: "Grade B",
    status: "Received",
    farmerId: "FRM-004",
    assignedOfficerId: "USR-OFF",
  },
];

const seedListings: RecordItem[] = [
  {
    id: "LST-401",
    crop: "Irish Potato",
    category: "Tubers",
    location: "Musanze",
    description: "Fresh Kinigi potatoes, carefully graded and packed for wholesale delivery.",
    quantity: 8400,
    min: 10,
    max: 2000,
    price: 480,
    grade: "Grade A",
    seller: "Virunga Growers Co-op",
    buyer: "—",
    status: "Available",
  },
  {
    id: "LST-402",
    crop: "Maize",
    category: "Grains",
    location: "Rubavu",
    description: "Sun-dried yellow maize with consistent moisture levels.",
    quantity: 11900,
    min: 25,
    max: 4000,
    price: 420,
    grade: "Grade A",
    seller: "Virunga Growers Co-op",
    buyer: "—",
    status: "Available",
  },
  {
    id: "LST-403",
    crop: "Cabbage",
    category: "Vegetables",
    location: "Gicumbi",
    description: "Firm green cabbages harvested to order from Northern Hills.",
    quantity: 2750,
    min: 5,
    max: 500,
    price: 350,
    grade: "Grade B",
    seller: "Northern Hills Co-op",
    buyer: "—",
    status: "Available",
  },
  {
    id: "LST-404",
    crop: "Beans",
    category: "Legumes",
    location: "Burera",
    description: "Premium dry beans, sorted and ready for institutional buyers.",
    quantity: 3400,
    min: 10,
    max: 800,
    price: 950,
    grade: "Grade A",
    seller: "Virunga Growers Co-op",
    buyer: "—",
    status: "Available",
  },
  {
    id: "LST-405",
    crop: "Tomatoes",
    category: "Vegetables",
    location: "Rulindo",
    description: "Bright, market-ready tomatoes packed in reusable crates.",
    quantity: 1250,
    min: 5,
    max: 250,
    price: 700,
    grade: "Grade A",
    seller: "Imbaraga Farmers Co-op",
    buyer: "—",
    status: "Available",
  },
];

const seedAccounts: Account[] = [
  {
    id: "USR-MGR",
    name: "Stanton Mugisha",
    email: "manager@harvestlink.rw",
    phone: "+250 788 260 116",
    password: "harvest2025",
    role: "Manager",
    cooperativeId: "COOP-VG",
  },
  {
    id: "USR-FRM",
    name: "Aline Mukamana",
    email: "farmer@harvestlink.rw",
    phone: "+250 788 214 630",
    password: "harvest2025",
    role: "Farmer",
    farmerId: "FRM-001",
    cooperativeId: "COOP-VG",
  },
  {
    id: "USR-OFF",
    name: "Eric Ndayisaba",
    email: "officer@harvestlink.rw",
    phone: "+250 788 360 210",
    password: "harvest2025",
    role: "Collection Officer",
    cooperativeId: "COOP-VG",
  },
  {
    id: "USR-BUY",
    name: "Claudine Uwera",
    email: "buyer@harvestlink.rw",
    phone: "+250 788 441 920",
    password: "harvest2025",
    role: "Buyer",
    organization: "Kigali Community Markets",
    address: "KN 5 Road, Kigali",
  },
];

const seedNotifications: RecordItem[] = [
  {
    id: "NTF-1",
    type: "Harvest",
    title: "Harvest begins in 2 days",
    message: "Aline Mukamana’s potato harvest is scheduled at Muhoza Field A.",
    time: "18 min ago",
    read: false,
    page: "harvest",
  },
  {
    id: "NTF-2",
    type: "Order",
    title: "New bulk order received",
    message: "Rwanda Grain Ltd requested 8,000 kg of Grade A maize.",
    time: "1 hour ago",
    read: false,
    page: "marketplace",
  },
  {
    id: "NTF-3",
    type: "Collection",
    title: "Quality check completed",
    message: "COL-302 beans received a Grade A quality score.",
    time: "Yesterday",
    read: false,
    page: "collection",
  },
  {
    id: "NTF-4",
    type: "Announcement",
    title: "Cooperative field training",
    message: "Sustainable irrigation training is on Friday at Musanze Hub.",
    time: "2 days ago",
    read: true,
    page: "dashboard",
  },
];

type FieldOption = string | { value: string; label: string };
const fields: Record<
  Entity,
  { key: string; label: string; type?: string; options?: FieldOption[]; required?: boolean }[]
> = {
  farmer: [
    { key: "name", label: "Full name", required: true },
    { key: "phone", label: "Phone number", required: true },
    { key: "email", label: "Email", type: "email" },
    { key: "district", label: "District", required: true },
    { key: "sector", label: "Sector" },
    { key: "village", label: "Village" },
    { key: "farmSize", label: "Farm size", required: true },
    { key: "crop", label: "Main crop", required: true },
    {
      key: "cooperativeId",
      label: "Cooperative",
      options: [
        { value: "", label: "No Cooperative" },
        ...cooperatives.map(({ id, name }) => ({ value: id, label: name })),
      ],
    },
    {
      key: "membership",
      label: "Cooperative membership",
      options: ["Active", "Pending", "Inactive"],
    },
  ],
  plan: [
    { key: "crop", label: "Crop", required: true },
    { key: "farmer", label: "Farmer", required: true },
    { key: "location", label: "Planting location", required: true },
    { key: "plantingDate", label: "Planting date", type: "date", required: true },
    { key: "harvestDate", label: "Expected harvest date", type: "date", required: true },
    { key: "farmSize", label: "Farm size" },
    { key: "quantity", label: "Expected quantity" },
    { key: "status", label: "Status", options: ["Planned", "Germinating", "Growing", "Ready"] },
    { key: "progress", label: "Growth progress (%)", type: "number" },
  ],
  harvest: [
    { key: "farmer", label: "Farmer", required: true },
    { key: "crop", label: "Crop", required: true },
    { key: "date", label: "Harvest date", type: "date", required: true },
    { key: "quantity", label: "Estimated quantity", required: true },
    { key: "location", label: "Harvest location" },
    { key: "team", label: "Harvesting team" },
    { key: "status", label: "Status", options: ["Pending", "Scheduled", "Completed"] },
  ],
  collection: [
    { key: "center", label: "Collection center", required: true },
    { key: "farmer", label: "Farmer", required: true },
    { key: "crop", label: "Crop", required: true },
    { key: "quantity", label: "Quantity", type: "number", required: true },
    { key: "unit", label: "Unit", options: ["kg", "tonnes", "crates"] },
    { key: "date", label: "Collection date", type: "date" },
    { key: "grade", label: "Quality grade", options: ["Grade A", "Grade B", "Grade C"] },
    {
      key: "status",
      label: "Status",
      options: ["Expected", "Quality Check", "Accepted", "Rejected", "Received"],
    },
    { key: "rejectionReason", label: "Rejection reason" },
  ],
  listing: [
    { key: "crop", label: "Crop", required: true },
    { key: "quantity", label: "Available quantity (kg)", type: "number", required: true },
    { key: "price", label: "Price per kg (RWF)", type: "number", required: true },
    { key: "grade", label: "Quality grade", options: ["Grade A", "Grade B", "Grade C"] },
    { key: "seller", label: "Seller / cooperative" },
    { key: "buyer", label: "Buyer" },
    {
      key: "status",
      label: "Status",
      options: ["Available", "Order pending", "Accepted", "Sold", "Rejected"],
    },
  ],
};

function useStored<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => localStorage.setItem(key, JSON.stringify(value)), [key, value]);
  return [value, setValue] as const;
}

const paths: Record<string, ReactNode> = {
  dashboard: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="2" />
      <rect x="14" y="3" width="7" height="7" rx="2" />
      <rect x="3" y="14" width="7" height="7" rx="2" />
      <rect x="14" y="14" width="7" height="7" rx="2" />
    </>
  ),
  farmers: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
  accounts: (
    <>
      <circle cx="9" cy="8" r="4" />
      <path d="M3 21v-2a6 6 0 0 1 12 0v2M17 11h4M19 9v4" />
    </>
  ),
  planting: (
    <>
      <path d="M12 22V9" />
      <path d="M12 13C7 13 4 10 4 5c5 0 8 3 8 8Z" />
      <path d="M12 17c5 0 8-3 8-8-5 0-8 3-8 8Z" />
    </>
  ),
  harvest: (
    <>
      <path d="M6 2v6M18 2v6M3 10h18" />
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="m8 15 2 2 5-5" />
    </>
  ),
  collection: (
    <>
      <path d="M4 7h16l-2 14H6L4 7Z" />
      <path d="M9 7a3 3 0 0 1 6 0M9 12h6" />
    </>
  ),
  marketplace: (
    <>
      <circle cx="9" cy="20" r="1" />
      <circle cx="19" cy="20" r="1" />
      <path d="M3 4h2l2.7 11.2a2 2 0 0 0 2 1.5h7.7a2 2 0 0 0 2-1.6L21 8H6" />
    </>
  ),
  analytics: (
    <>
      <path d="M4 19V9M10 19V5M16 19v-7M22 19V2" />
    </>
  ),
  notifications: (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1a1.7 1.7 0 0 0 1.9.3A1.7 1.7 0 0 0 10 3V2.8h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  edit: (
    <>
      <path d="m4 16-1 5 5-1L19 9l-4-4L4 16Z" />
      <path d="m13 7 4 4" />
    </>
  ),
  trash: (
    <>
      <path d="M3 6h18M8 6V4h8v2M19 6l-1 15H6L5 6M10 11v6M14 11v6" />
    </>
  ),
  eye: (
    <>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  chevron: <path d="m9 18 6-6-6-6" />,
  download: (
    <>
      <path d="M12 3v12m0 0 4-4m-4 4-4-4M4 19h16" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  cloud: (
    <>
      <path d="M17.5 19H6a4 4 0 0 1-.5-8A7 7 0 0 1 19 9a5 5 0 0 1-1.5 10Z" />
      <path d="M8 22v-1M12 22v-1M16 22v-1" />
    </>
  ),
  cooperatives: (
    <>
      <path d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6" />
    </>
  ),
  cart: (
    <>
      <circle cx="9" cy="20" r="1" />
      <circle cx="19" cy="20" r="1" />
      <path d="M3 4h2l2.7 11.2a2 2 0 0 0 2 1.5h7.7a2 2 0 0 0 2-1.6L21 8H6" />
    </>
  ),
  orders: (
    <>
      <path d="M6 3h12l2 4-8 4-8-4 2-4Z" />
      <path d="M4 7v10l8 4 8-4V7M12 11v10" />
    </>
  ),
};

function Icon({
  name,
  size = 20,
  className = "",
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name] || paths.dashboard}
    </svg>
  );
}

function Logo({ light = false }: { light?: boolean }) {
  return (
    <div className="logo">
      <span className="logo-mark">
        <svg viewBox="0 0 32 32">
          <path d="M25.8 5.3C15 5.8 8.1 10.6 7 20.9c3.4-4.2 7.4-7 12-8.5-4.4 2.6-7.8 6.2-10.1 10.7 5.2 1.4 10.1.1 13.2-3.9 2.7-3.5 3.4-8.2 3.7-13.9Z" />
          <path
            d="M7.8 22.4c-2.1-2.7-3.3-5.8-3.5-9.4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
        </svg>
      </span>
      <span className={light ? "text-white" : ""}>
        Harvest<span>Link</span>
      </span>
    </div>
  );
}

function Badge({
  children,
  tone = "green",
}: {
  children: ReactNode;
  tone?: "green" | "yellow" | "red" | "gray";
}) {
  return <span className={`badge ${tone}`}>{children}</span>;
}

function Button({
  children,
  variant = "primary",
  icon,
  onClick,
  type = "button",
  disabled = false,
}: {
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  icon?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  return (
    <button type={type} className={`btn ${variant}`} onClick={onClick} disabled={disabled}>
      {icon && <Icon name={icon} size={17} />} {children}
    </button>
  );
}

function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`card ${className}`}>{children}</section>;
}

function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-header">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}

function Empty({ label }: { label: string }) {
  return (
    <div className="empty">
      <span>
        <Icon name="planting" size={26} />
      </span>
      <h3>No {label} found</h3>
      <p>Try changing your search or add a new record.</p>
    </div>
  );
}

function tone(status: unknown) {
  const s = String(status).toLowerCase();
  if (
    s.includes("pending") ||
    s.includes("check") ||
    s.includes("scheduled") ||
    s.includes("germinating")
  )
    return "yellow";
  if (s.includes("inactive") || s.includes("reject")) return "red";
  if (
    s.includes("active") ||
    s.includes("complete") ||
    s.includes("received") ||
    s.includes("accepted") ||
    s.includes("available") ||
    s.includes("growing") ||
    s.includes("ready")
  )
    return "green";
  return "gray";
}

function Modal({
  state,
  onClose,
  onSave,
}: {
  state: NonNullable<ModalState>;
  onClose: () => void;
  onSave: (data: RecordItem) => void;
}) {
  const config = fields[state.entity];
  const [data, setData] = useState<RecordItem>(state.item || {});
  const labels: Record<Entity, string> = {
    farmer: "Farmer",
    plan: "Planting Plan",
    harvest: "Harvest Schedule",
    collection: "Produce Collection",
    listing: "Produce Listing",
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSave(data);
  };
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true">
        <div className="modal-head">
          <div>
            <p className="eyebrow">
              {state.mode === "view"
                ? "Record details"
                : state.mode === "edit"
                  ? "Update record"
                  : "Create new"}
            </p>
            <h2>{state.mode === "add" ? `Add ${labels[state.entity]}` : labels[state.entity]}</h2>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <Icon name="close" />
          </button>
        </div>
        <form onSubmit={submit}>
          <div className="form-grid">
            {config.map((field) => (
              <label key={field.key}>
                {field.label}
                {field.required && <b> *</b>}
                {field.options ? (
                  <select
                    value={String(
                      data[field.key] ??
                        (typeof field.options[0] === "string"
                          ? field.options[0]
                          : field.options[0].value),
                    )}
                    disabled={state.mode === "view"}
                    onChange={(e) => setData({ ...data, [field.key]: e.target.value })}
                  >
                    {field.options.map((option) => {
                      const value = typeof option === "string" ? option : option.value;
                      const label = typeof option === "string" ? option : option.label;
                      return (
                      <option key={value} value={value}>
                        {label}
                      </option>
                      );
                    })}
                  </select>
                ) : (
                  <input
                    type={field.type || "text"}
                    value={String(data[field.key] ?? "")}
                    required={field.required}
                    disabled={state.mode === "view"}
                    onChange={(e) =>
                      setData({
                        ...data,
                        [field.key]:
                          field.type === "number" ? Number(e.target.value) : e.target.value,
                      })
                    }
                  />
                )}
              </label>
            ))}
          </div>
          <div className="modal-actions">
            <Button variant="secondary" onClick={onClose}>
              {state.mode === "view" ? "Close" : "Cancel"}
            </Button>
            {state.mode !== "view" && (
              <Button type="submit" icon="check">
                Save {labels[state.entity]}
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

function Login({
  accounts,
  onLogin,
  onRegister,
  onBrowse,
}: {
  accounts: Account[];
  onLogin: (account: Account) => void;
  onRegister: (account: Account) => void;
  onBrowse: () => void;
}) {
  const [email, setEmail] = useState("manager@harvestlink.rw");
  const [password, setPassword] = useState("harvest2025");
  const [show, setShow] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [registration, setRegistration] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    organization: "",
    address: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const account = accounts.find(
      (item) => item.email.toLowerCase() === email.toLowerCase() && item.password === password,
    );
    if (!account)
      return setError("Email or password is incorrect. Try one of the demo accounts below.");
    setError("");
    setLoading(true);
    setTimeout(() => onLogin(account), 450);
  };
  const register = (e: FormEvent) => {
    e.preventDefault();
    if (
      !registration.name ||
      !registration.email.includes("@") ||
      !registration.phone ||
      registration.password.length < 6 ||
      !registration.address
    )
      return setError("Complete all required fields. Passwords need at least 6 characters.");
    if (accounts.some((item) => item.email.toLowerCase() === registration.email.toLowerCase()))
      return setError("An account already exists for this email.");
    onRegister({ ...registration, id: `USR-${Date.now()}`, role: "Buyer" });
  };
  if (registering)
    return (
      <main className="login-page">
        <div className="login-panel buyer-register">
          <Logo />
          <div className="login-copy">
            <p className="eyebrow">Buyer registration</p>
            <h1>Join the marketplace</h1>
            <p>Create a verified buyer account to order directly from Rwandan cooperatives.</p>
          </div>
          <form onSubmit={register} className="login-form">
            {error && <div className="form-error">{error}</div>}
            <label>
              Full name *
              <input
                value={registration.name}
                onChange={(e) => setRegistration({ ...registration, name: e.target.value })}
              />
            </label>
            <label>
              Email address *
              <input
                type="email"
                value={registration.email}
                onChange={(e) => setRegistration({ ...registration, email: e.target.value })}
              />
            </label>
            <label>
              Phone number *
              <input
                value={registration.phone}
                onChange={(e) => setRegistration({ ...registration, phone: e.target.value })}
              />
            </label>
            <label>
              Business or organization
              <input
                value={registration.organization}
                onChange={(e) => setRegistration({ ...registration, organization: e.target.value })}
              />
            </label>
            <label>
              Delivery address *
              <input
                value={registration.address}
                onChange={(e) => setRegistration({ ...registration, address: e.target.value })}
              />
            </label>
            <label>
              Password *
              <input
                type="password"
                value={registration.password}
                onChange={(e) => setRegistration({ ...registration, password: e.target.value })}
              />
            </label>
            <Button type="submit">Create buyer account</Button>
          </form>
          <p className="register-link">
            Already registered?{" "}
            <button
              onClick={() => {
                setRegistering(false);
                setError("");
              }}
            >
              Return to sign in
            </button>
          </p>
        </div>
        <div className="login-visual">
          <img src="/harvest-fields.jpg" alt="Terraced Rwandan farmland" />
          <div className="visual-overlay" />
          <div className="visual-copy">
            <span className="live-pill">Direct cooperative trade</span>
            <h2>Source fresh produce with confidence.</h2>
            <p>One checkout, trusted cooperatives, transparent fulfillment.</p>
          </div>
        </div>
      </main>
    );
  return (
    <main className="login-page">
      <div className="login-panel">
        <Logo />
        <div className="login-copy">
          <p className="eyebrow">Cooperative workspace</p>
          <h1>Welcome back</h1>
          <p>Coordinate every field, farmer and harvest from one connected workspace.</p>
        </div>
        <form onSubmit={submit} className="login-form">
          {error && <div className="form-error">{error}</div>}
          <label>
            Email address
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@cooperative.rw"
            />
          </label>
          <label>
            Password
            <div className="password">
              <input
                type={show ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button type="button" onClick={() => setShow(!show)}>
                {show ? "Hide" : "Show"}
              </button>
            </div>
          </label>
          <div className="login-meta">
            <label className="check">
              <input type="checkbox" defaultChecked /> Remember me
            </label>
            <button
              type="button"
              onClick={() => alert("Demo mode: use any valid email and a 6+ character password.")}
            >
              Forgot password?
            </button>
          </div>
          <Button type="submit" disabled={loading}>
            {loading ? "Signing in…" : "Sign in to HarvestLink"} <Icon name="chevron" size={17} />
          </Button>
          <Button variant="secondary" onClick={onBrowse}>
            Browse marketplace without signing in
          </Button>
          <div className="demo-accounts">
            <b>Demo accounts · password: harvest2025</b>
            <span>manager@harvestlink.rw</span>
            <span>farmer@harvestlink.rw</span>
            <span>officer@harvestlink.rw</span>
            <span>buyer@harvestlink.rw</span>
          </div>
        </form>
        <p className="register-link">
          Purchasing for a business or household?{" "}
          <button
            onClick={() => {
              setRegistering(true);
              setError("");
            }}
          >
            Create a buyer account
          </button>
        </p>
      </div>
      <div className="login-visual">
        <img src="/harvest-fields.jpg" alt="Farmers working in green terraced fields" />
        <div className="visual-overlay"></div>
        <div className="visual-copy">
          <span className="live-pill">● Connected farming</span>
          <h2>Better harvests begin with better coordination.</h2>
          <p>One shared view from planting to collective sale.</p>
          <div className="visual-stats">
            <span>
              <b>428</b> farmers
            </span>
            <span>
              <b>12</b> sectors
            </span>
            <span>
              <b>94%</b> on-time collections
            </span>
          </div>
        </div>
      </div>
    </main>
  );
}

const nav: { page: Page; label: string; roles?: Role[] }[] = [
  { page: "dashboard", label: "Overview" },
  { page: "accounts", label: "Accounts & roles", roles: ["Manager"] },
  { page: "farmers", label: "Farmers", roles: ["Manager"] },
  { page: "planting", label: "Planting plans", roles: ["Manager", "Farmer"] },
  { page: "harvest", label: "Harvest management", roles: ["Manager", "Farmer"] },
  {
    page: "collection",
    label: "Produce collection",
    roles: ["Manager", "Farmer", "Collection Officer"],
  },
  { page: "cooperatives", label: "Cooperatives", roles: ["Buyer"] },
  { page: "marketplace", label: "Marketplace", roles: ["Manager", "Buyer"] },
  { page: "cart", label: "Shopping cart", roles: ["Buyer"] },
  { page: "orders", label: "Orders", roles: ["Manager", "Buyer"] },
  { page: "analytics", label: "Analytics & reports", roles: ["Manager"] },
  {
    page: "notifications",
    label: "Notifications",
    roles: ["Manager", "Farmer", "Collection Officer"],
  },
  { page: "settings", label: "Settings" },
];

function Sidebar({
  page,
  role,
  unread,
  open,
  setPage,
  close,
  logout,
}: {
  page: Page;
  role: Role;
  unread: number;
  open: boolean;
  setPage: (p: Page) => void;
  close: () => void;
  logout: () => void;
}) {
  return (
    <>
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="side-logo">
          <div>
            <Logo light />
            <small className="student-id">26RP01816</small>
          </div>
          <button className="mobile-close" onClick={close}>
            <Icon name="close" />
          </button>
        </div>
        <div className="co-op-chip">
          <span>{role === "Buyer" ? "MK" : "VG"}</span>
          <div>
            <b>{role === "Buyer" ? "HarvestLink Market" : "Virunga Growers"}</b>
            <small>{role === "Buyer" ? "Buyer marketplace" : "Agricultural Cooperative"}</small>
          </div>
        </div>
        <nav>
          {nav
            .filter((n) => !n.roles || n.roles.includes(role))
            .map((n) => (
              <button
                key={n.page}
                className={page === n.page ? "active" : ""}
                onClick={() => {
                  setPage(n.page);
                  close();
                }}
              >
                <Icon name={n.page} />
                <span>{n.label}</span>
                {n.page === "notifications" && unread > 0 && <em>{unread}</em>}
              </button>
            ))}
        </nav>
        <div className="side-footer">
          <button className="logout" onClick={logout}>
            <Icon name="chevron" />
            <span>Log out</span>
          </button>
        </div>
      </aside>
      {open && <div className="side-scrim" onClick={close} />}
    </>
  );
}

function Topbar({
  role,
  profile,
  unread,
  search,
  setSearch,
  toggle,
  setPage,
  cartCount,
}: {
  role: Role;
  profile: RecordItem;
  unread: number;
  search: string;
  setSearch: (s: string) => void;
  toggle: () => void;
  setPage: (p: Page) => void;
  cartCount: number;
}) {
  const [drop, setDrop] = useState(false);
  return (
    <header className="topbar">
      <button className="menu-btn" onClick={toggle}>
        <Icon name="menu" />
      </button>
      <div className="top-search">
        <Icon name="search" size={18} />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search this page…"
        />
      </div>
      <div className="top-actions">
        {role === "Buyer" ? (
          <button className="round-btn cart-shortcut" onClick={() => setPage("cart")}>
            <Icon name="cart" size={19} />
            {cartCount > 0 && <em>{cartCount}</em>}
          </button>
        ) : (
          <button className="round-btn" onClick={() => setPage("notifications")}>
            <Icon name="notifications" size={19} />
            {unread > 0 && <i />}
          </button>
        )}
        <button className="profile-button" onClick={() => setDrop(!drop)}>
          <span className="avatar">
            {String(profile.name || "Stanton")
              .split(" ")
              .map((x) => x[0])
              .join("")
              .slice(0, 2)}
          </span>
          <span>
            <b>{String(profile.name || "Stanton")}</b>
            <small>{roleLabel(role)}</small>
          </span>
          <span className="drop-arrow">⌄</span>
        </button>
        {drop && (
          <div className="profile-menu">
            <button
              onClick={() => {
                setPage("settings");
                setDrop(false);
              }}
            >
              View profile
            </button>
            <button onClick={() => setDrop(false)}>Close menu</button>
          </div>
        )}
      </div>
    </header>
  );
}

function Stat({
  icon,
  label,
  value,
  change,
  color,
}: {
  icon: string;
  label: string;
  value: string;
  change: string;
  color: string;
}) {
  return (
    <Card className="stat">
      <div className={`stat-icon ${color}`}>
        <Icon name={icon} />
      </div>
      <div>
        <p>{label}</p>
        <h3>{value}</h3>
        <small>
          <b>↑ {change}</b> vs last month
        </small>
      </div>
    </Card>
  );
}

function BarChart({ compact = false }: { compact?: boolean }) {
  const current = [28, 35, 44, 49, 58, 66, 62, 84, 78, 69, 55, 72];
  const previous = [20, 26, 31, 35, 43, 49, 47, 64, 59, 50, 42, 53];
  const months = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
  return (
    <div className={`bar-chart ${compact ? "compact" : ""}`}>
      {current.map((v, i) => (
        <div className="bar-col" key={i}>
          <div className="bars">
            <span className="bar previous" style={{ height: `${previous[i]}%` }} />
            <span
              className="bar current"
              style={{ height: `${v}%` }}
              title={`${months[i]}: ${Math.round(v * 185)} kg`}
            />
          </div>
          <small>{months[i]}</small>
        </div>
      ))}
    </div>
  );
}

function Dashboard({
  farmers,
  plans,
  harvests,
  collections,
  listings,
  setPage,
  openModal,
}: {
  farmers: RecordItem[];
  plans: RecordItem[];
  harvests: RecordItem[];
  collections: RecordItem[];
  listings: RecordItem[];
  setPage: (p: Page) => void;
  openModal: (m: ModalState) => void;
}) {
  const totalKg = collections.reduce((n, x) => n + Number(x.quantity || 0), 0);
  return (
    <div>
      <div className="welcome">
        <div>
          <p>{dateLabel}</p>
          <h1>Good morning, Stanton.</h1>
          <span>Here’s what’s growing across Virunga Growers Cooperative.</span>
        </div>
        <Button icon="plus" onClick={() => openModal({ entity: "farmer", mode: "add" })}>
          Register farmer
        </Button>
      </div>
      <div className="stats-grid">
        <Stat
          icon="farmers"
          label="Registered farmers"
          value={String(farmers.length + 423)}
          change="8.4%"
          color="mint"
        />
        <Stat
          icon="planting"
          label="Active planting plans"
          value={String(plans.length + 14)}
          change="5.1%"
          color="lime"
        />
        <Stat
          icon="harvest"
          label="Scheduled harvests"
          value={String(harvests.filter((h) => h.status !== "Completed").length + 6)}
          change="12.0%"
          color="amber"
        />
        <Stat
          icon="collection"
          label="Produce collected"
          value={`${(totalKg / 1000).toFixed(1)}t`}
          change="9.7%"
          color="blue"
        />
        <Stat
          icon="marketplace"
          label="Pending orders"
          value={String(listings.filter((l) => String(l.status).includes("pending")).length + 3)}
          change="2.4%"
          color="purple"
        />
      </div>
      <div className="dashboard-grid">
        <div className="dash-main">
          <div className="split-cards">
            <Card className="weather-card">
              <div className="card-title">
                <div>
                  <p className="eyebrow">Field conditions</p>
                  <h2>Weather today</h2>
                </div>
                <Icon name="cloud" size={30} />
              </div>
              <div className="weather-main">
                <strong>24°</strong>
                <div>
                  <b>Light rain</b>
                  <span>Musanze, Rwanda</span>
                </div>
              </div>
              <div className="weather-meta">
                <span>
                  <small>Humidity</small>
                  <b>82%</b>
                </span>
                <span>
                  <small>Rainfall</small>
                  <b>12 mm</b>
                </span>
                <span>
                  <small>Wind</small>
                  <b>8 km/h</b>
                </span>
              </div>
              <div className="recommendation">
                <span>Field note</span> Delay spraying until tomorrow morning. Soil moisture is
                excellent for young maize.
              </div>
            </Card>
            <Card className="growth-card">
              <div className="card-title">
                <div>
                  <p className="eyebrow">Season progress</p>
                  <h2>Crop growth</h2>
                </div>
                <Badge>On track</Badge>
              </div>
              <div className="growth-line">
                <div className="growth-progress" />
                {[
                  ["01", "Seed planting"],
                  ["02", "Germination"],
                  ["03", "Crop growth"],
                  ["04", "Harvest ready"],
                ].map((x, i) => (
                  <div className={`growth-step ${i < 3 ? "done" : ""}`} key={x[0]}>
                    <span>{i < 3 ? "✓" : x[0]}</span>
                    <b>{x[1]}</b>
                    <small>
                      {i === 0 ? "Feb 12" : i === 1 ? "Mar 02" : i === 2 ? "May 18" : "Jun 18"}
                    </small>
                  </div>
                ))}
              </div>
              <p className="growth-note">
                <b>68% complete</b> · Irish Potato · Aline Mukamana
              </p>
            </Card>
          </div>
          <Card className="production-card">
            <div className="card-title">
              <div>
                <p className="eyebrow">January — December</p>
                <h2>Production overview</h2>
              </div>
              <div className="legend">
                <span>
                  <i className="lime-dot" />
                  2025 production
                </span>
                <span>
                  <i className="dark-dot" />
                  2024 production
                </span>
              </div>
            </div>
            <div className="chart-summary">
              <div>
                <strong>168.4t</strong>
                <span>Total production</span>
              </div>
              <Badge>↑ 14.2% this year</Badge>
            </div>
            <BarChart />
          </Card>
        </div>
        <div className="dash-rail">
          <Card className="farm-feature">
            <img src="/harvest-fields.jpg" alt="Terraced cooperative farmland" />
            <div className="farm-feature-copy">
              <small>FIELD STORY · MUSANZE</small>
              <h3>Collective planning is raising yields.</h3>
              <p>Members are synchronizing potato cycles to meet a new bulk order.</p>
              <button onClick={() => setPage("planting")}>
                View planting plans <Icon name="chevron" size={16} />
              </button>
            </div>
          </Card>
          <Card>
            <div className="card-title">
              <div>
                <p className="eyebrow">Next 14 days</p>
                <h2>Upcoming harvests</h2>
              </div>
              <button className="text-link" onClick={() => setPage("harvest")}>
                View all
              </button>
            </div>
            <div className="activity-list">
              {harvests.slice(0, 3).map((h) => (
                <button key={String(h.id)} onClick={() => setPage("harvest")}>
                  <span className="date-tile">
                    <b>{new Date(String(h.date)).getDate()}</b>
                    <small>
                      {new Date(String(h.date)).toLocaleDateString("en", { month: "short" })}
                    </small>
                  </span>
                  <span>
                    <b>{String(h.crop)}</b>
                    <small>
                      {String(h.farmer)} · {String(h.quantity)}
                    </small>
                  </span>
                  <Icon name="chevron" size={16} />
                </button>
              ))}
            </div>
          </Card>
          <Card className="tip-card">
            <span className="tip-icon">
              <Icon name="planting" />
            </span>
            <div>
              <p className="eyebrow">Agricultural tip</p>
              <h3>Protect soil after heavy rain</h3>
              <p>Add mulch around young crops to limit erosion and preserve moisture.</p>
            </div>
          </Card>
        </div>
      </div>
      <Card className="quick-card">
        <div>
          <p className="eyebrow">Common workflows</p>
          <h2>Quick actions</h2>
        </div>
        <div className="quick-actions">
          <button onClick={() => openModal({ entity: "farmer", mode: "add" })}>
            <Icon name="farmers" />
            Register farmer
          </button>
          <button onClick={() => openModal({ entity: "plan", mode: "add" })}>
            <Icon name="planting" />
            Create planting plan
          </button>
          <button onClick={() => openModal({ entity: "harvest", mode: "add" })}>
            <Icon name="harvest" />
            Schedule harvest
          </button>
          <button onClick={() => openModal({ entity: "collection", mode: "add" })}>
            <Icon name="collection" />
            Record collection
          </button>
        </div>
      </Card>
    </div>
  );
}

function FarmerDashboard({
  account,
  farmer,
  plans,
  harvests,
  collections,
  setPage,
}: {
  account: Account;
  farmer?: RecordItem;
  plans: RecordItem[];
  harvests: RecordItem[];
  collections: RecordItem[];
  setPage: (page: Page) => void;
}) {
  const mine = (item: RecordItem) => String(item.farmer) === account.name;
  const myPlans = plans.filter(mine);
  const myHarvests = harvests.filter(mine);
  const myCollections = collections.filter(mine);
  return (
    <div>
      <div className="welcome">
        <div>
          <p>{dateLabel}</p>
          <h1>Welcome back, {account.name.split(" ")[0]}.</h1>
          <span>Your farm, harvest, quality and payment information in one place.</span>
        </div>
        <Button icon="planting" onClick={() => setPage("planting")}>
          Update crop progress
        </Button>
      </div>
      <div className="stats-grid farmer-stats">
        <Stat
          icon="planting"
          label="Active crop plans"
          value={String(myPlans.length)}
          change="Current season"
          color="lime"
        />
        <Stat
          icon="harvest"
          label="Next harvest"
          value={
            myHarvests[0]
              ? new Date(String(myHarvests[0].date)).toLocaleDateString("en", {
                  day: "numeric",
                  month: "short",
                })
              : "Not set"
          }
          change="Schedule"
          color="amber"
        />
        <Stat
          icon="collection"
          label="Produce collected"
          value={`${(myCollections.reduce((sum, item) => sum + Number(item.quantity), 0) / 1000).toFixed(1)}t`}
          change="Recorded"
          color="blue"
        />
        <Stat
          icon="marketplace"
          label="Season earnings"
          value="RWF 3.8M"
          change="12.4%"
          color="mint"
        />
      </div>
      <div className="farmer-home-grid">
        <Card className="growth-card">
          <div className="card-title">
            <div>
              <p className="eyebrow">My crop progress</p>
              <h2>{String(myPlans[0]?.crop || "No active crop")}</h2>
            </div>
            <Badge>{String(myPlans[0]?.status || "Pending")}</Badge>
          </div>
          <div className="personal-progress">
            <strong>{String(myPlans[0]?.progress || 0)}%</strong>
            <div className="progress">
              <i style={{ width: `${Number(myPlans[0]?.progress || 0)}%` }} />
            </div>
            <p>
              Expected yield: <b>{String(myPlans[0]?.quantity || "Not submitted")}</b>
            </p>
          </div>
          <Button variant="secondary" onClick={() => setPage("planting")}>
            View planting plan
          </Button>
        </Card>
        <Card className="personal-card">
          <div className="card-title">
            <div>
              <p className="eyebrow">Farm profile</p>
              <h2>Muhoza Field A</h2>
            </div>
            <Icon name="planting" />
          </div>
          <dl>
            <div>
              <dt>Farm size</dt>
              <dd>2.8 hectares</dd>
            </div>
            <div>
              <dt>Primary crop</dt>
              <dd>Irish Potato</dd>
            </div>
            <div>
              <dt>Cooperative</dt>
              <dd>{cooperativeName(farmer?.cooperativeId)}</dd>
            </div>
            <div>
              <dt>Membership</dt>
              <dd>
                <Badge>Active</Badge>
              </dd>
            </div>
          </dl>
        </Card>
        <Card className="personal-card">
          <div className="card-title">
            <div>
              <p className="eyebrow">Latest quality assessment</p>
              <h2>{String(myCollections[0]?.crop || "No delivery")}</h2>
            </div>
            <Badge>{String(myCollections[0]?.grade || "Pending")}</Badge>
          </div>
          <p className="personal-note">
            {myCollections[0]
              ? `${Number(myCollections[0].quantity).toLocaleString()} kg received at ${String(myCollections[0].center)}.`
              : "Your assessment will appear after collection."}
          </p>
          <Button variant="secondary" onClick={() => setPage("harvest")}>
            View production history
          </Button>
        </Card>
      </div>
    </div>
  );
}

function OfficerDashboard({
  collections,
  update,
  setPage,
}: {
  collections: RecordItem[];
  update: (id: unknown, patch: RecordItem) => void;
  setPage: (page: Page) => void;
}) {
  const assigned = collections.filter((item) => item.status !== "Received");
  return (
    <div>
      <div className="welcome">
        <div>
          <p>{dateLabel}</p>
          <h1>Today’s collection route.</h1>
          <span>Review assigned farmers, verify quantities and record quality at each stop.</span>
        </div>
        <Button icon="collection" onClick={() => setPage("collection")}>
          Open collection register
        </Button>
      </div>
      <div className="stats-grid officer-stats">
        <Stat
          icon="farmers"
          label="Assigned farmers"
          value={String(assigned.length + 4)}
          change="Today's route"
          color="mint"
        />
        <Stat
          icon="collection"
          label="Expected volume"
          value="10.6t"
          change="3 locations"
          color="blue"
        />
        <Stat icon="check" label="Completed stops" value="3 / 7" change="43%" color="lime" />
      </div>
      <Card className="route-card">
        <div className="card-title">
          <div>
            <p className="eyebrow">Assigned schedule</p>
            <h2>Collection stops</h2>
          </div>
          <Badge tone="yellow">{assigned.length} awaiting action</Badge>
        </div>
        <div className="route-list">
          {collections.map((item, index) => (
            <article key={String(item.id)}>
              <span className="route-number">{String(index + 1).padStart(2, "0")}</span>
              <div>
                <h3>{String(item.farmer)}</h3>
                <p>
                  {String(item.center)} · {String(item.crop)} ·{" "}
                  {Number(item.quantity).toLocaleString()} {String(item.unit)}
                </p>
              </div>
              <Badge tone={tone(item.status) as any}>{String(item.status)}</Badge>
              {item.status !== "Received" && (
                <Button variant="secondary" onClick={() => update(item.id, { status: "Received" })}>
                  Mark received
                </Button>
              )}
            </article>
          ))}
        </div>
      </Card>
    </div>
  );
}

function BuyerDashboard({
  account,
  listings,
  orders,
  setPage,
}: {
  account: Account;
  listings: RecordItem[];
  orders: Order[];
  setPage: (page: Page) => void;
}) {
  const mine = orders.filter((order) => order.buyerId === account.id);
  return (
    <div>
      <div className="buyer-welcome">
        <div>
          <p className="eyebrow">HarvestLink cooperative market</p>
          <h1>Fresh produce. Direct from growers.</h1>
          <p>
            Browse verified cooperatives across Rwanda and manage every delivery from one account.
          </p>
          <div>
            <Button onClick={() => setPage("marketplace")}>Browse produce</Button>
            <Button variant="secondary" onClick={() => setPage("cooperatives")}>
              Explore cooperatives
            </Button>
          </div>
        </div>
        <div className="buyer-hero-art">
          <Icon name="planting" size={76} />
          <span>
            {listings.filter((item) => item.status === "Available").length} products available
          </span>
        </div>
      </div>
      <div className="stats-grid buyer-stats">
        <Stat
          icon="orders"
          label="Orders placed"
          value={String(mine.length)}
          change="All time"
          color="mint"
        />
        <Stat
          icon="marketplace"
          label="Order value"
          value={`RWF ${(mine.reduce((sum, item) => sum + item.total, 0) / 1000).toFixed(0)}K`}
          change="Purchases"
          color="lime"
        />
        <Stat
          icon="cooperatives"
          label="Cooperatives"
          value={String(cooperatives.length)}
          change="Verified sellers"
          color="blue"
        />
      </div>
      <div className="section-heading">
        <div>
          <p className="eyebrow">Available now</p>
          <h2>Popular produce</h2>
        </div>
        <button className="text-link" onClick={() => setPage("marketplace")}>
          View marketplace
        </button>
      </div>
      <div className="featured-products">
        {listings
          .filter((item) => item.status === "Available")
          .slice(0, 3)
          .map((item) => (
            <Card className="featured-product" key={String(item.id)}>
              <div className="product-visual">
                <Icon name="planting" size={30} />
                <Badge>{String(item.grade)}</Badge>
              </div>
              <small>
                {String(item.category)} · {String(item.location)}
              </small>
              <h3>{String(item.crop)}</h3>
              <p>{String(item.seller)}</p>
              <strong>
                RWF {Number(item.price).toLocaleString()} <span>/ kg</span>
              </strong>
            </Card>
          ))}
      </div>
    </div>
  );
}

function DataTable({
  columns,
  data,
  entity,
  onEdit,
  onView,
  onDelete,
  extraAction,
  readOnly = false,
}: {
  columns: { key: string; label: string; render?: (v: unknown, row: RecordItem) => ReactNode }[];
  data: RecordItem[];
  entity: Entity;
  onEdit: (entity: Entity, item: RecordItem) => void;
  onView: (entity: Entity, item: RecordItem) => void;
  onDelete: (entity: Entity, item: RecordItem) => void;
  extraAction?: (item: RecordItem) => ReactNode;
  readOnly?: boolean;
}) {
  if (!data.length) return <Empty label={`${entity} records`} />;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key}>{c.label}</th>
            ))}
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={String(row.id)}>
              {columns.map((c) => (
                <td key={c.key}>
                  {c.render ? c.render(row[c.key], row) : String(row[c.key] ?? "—")}
                </td>
              ))}
              <td>
                <div className="row-actions">
                  <button title="View" onClick={() => onView(entity, row)}>
                    <Icon name="eye" size={17} />
                  </button>
                  {!readOnly && (
                    <>
                      <button title="Edit" onClick={() => onEdit(entity, row)}>
                        <Icon name="edit" size={17} />
                      </button>
                      <button
                        title="Delete"
                        className="delete"
                        onClick={() => onDelete(entity, row)}
                      >
                        <Icon name="trash" size={17} />
                      </button>
                    </>
                  )}
                  {extraAction?.(row)}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function FilterBar({
  search,
  setSearch,
  children,
}: {
  search: string;
  setSearch: (s: string) => void;
  children?: ReactNode;
}) {
  return (
    <div className="filter-bar">
      <div className="filter-search">
        <Icon name="search" size={17} />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search records…"
        />
      </div>
      {children}
    </div>
  );
}

function FarmersPage({ data, search, setSearch, open, edit, view, remove, role }: any) {
  const [district, setDistrict] = useState("All");
  const [status, setStatus] = useState("All");
  const filtered = data.filter(
    (x: RecordItem) =>
      [x.name, x.id, x.phone, x.crop].join(" ").toLowerCase().includes(search.toLowerCase()) &&
      (district === "All" || x.district === district) &&
      (status === "All" || x.membership === status),
  );
  return (
    <>
      <PageHeader
        eyebrow="Member directory"
        title="Farmer management"
        description="Register members and maintain a reliable cooperative farmer directory."
        action={
          <Button icon="plus" onClick={() => open({ entity: "farmer", mode: "add" })}>
            Add new farmer
          </Button>
        }
      />
      <div className="mini-stats">
        <Card>
          <span>Total registered</span>
          <b>{data.length + 423}</b>
          <small>Across 12 sectors</small>
        </Card>
        <Card>
          <span>Active farmers</span>
          <b>{data.filter((x: RecordItem) => x.membership === "Active").length + 396}</b>
          <small>94% participation</small>
        </Card>
        <Card>
          <span>Total farm area</span>
          <b>1,284 ha</b>
          <small>+36 ha this season</small>
        </Card>
      </div>
      <Card className="data-card">
        <FilterBar search={search} setSearch={setSearch}>
          <select value={district} onChange={(e) => setDistrict(e.target.value)}>
            <option>All</option>
            <option>Musanze</option>
            <option>Rubavu</option>
            <option>Burera</option>
            <option>Gicumbi</option>
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option>All</option>
            <option>Active</option>
            <option>Pending</option>
            <option>Inactive</option>
          </select>
        </FilterBar>
        <DataTable
          entity="farmer"
          data={filtered}
          onEdit={edit}
          onView={view}
          onDelete={remove}
          readOnly={role !== "Manager"}
          columns={[
            { key: "id", label: "Farmer ID" },
            {
              key: "name",
              label: "Full name",
              render: (v) => (
                <span className="person-cell">
                  <span>
                    {String(v)
                      .split(" ")
                      .map((x) => x[0])
                      .join("")
                      .slice(0, 2)}
                  </span>
                  <b>{String(v)}</b>
                </span>
              ),
            },
            { key: "phone", label: "Phone" },
            { key: "district", label: "District" },
            { key: "farmSize", label: "Farm size" },
            { key: "crop", label: "Main crop" },
            {
              key: "cooperativeId",
              label: "Cooperative",
              render: (value) => cooperativeName(value),
            },
            {
              key: "membership",
              label: "Status",
              render: (v) => <Badge tone={tone(v) as any}>{String(v)}</Badge>,
            },
          ]}
        />
      </Card>
    </>
  );
}

function AccountsPage({
  accounts,
  setAccounts,
  farmers,
  currentAccount,
  toast,
}: {
  accounts: Account[];
  setAccounts: (accounts: Account[]) => void;
  farmers: RecordItem[];
  currentAccount: Account;
  toast: (message: string) => void;
}) {
  const emptyForm = {
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "Farmer" as Role,
    farmerId: "",
    cooperativeId: "",
  };
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const roles: { value: Role; label: string }[] = [
    { value: "Farmer", label: "Farmer" },
    { value: "Manager", label: "Manager" },
    { value: "Buyer", label: "Buyer" },
    { value: "Collection Officer", label: "Officer" },
  ];
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!form.name || !form.email.includes("@") || !form.phone || (!editingId && form.password.length < 6)) {
      toast("Complete all required fields. New passwords need at least 6 characters.");
      return;
    }
    if (
      accounts.some(
        (item) => item.id !== editingId && item.email.toLowerCase() === form.email.toLowerCase(),
      )
    ) {
      toast("An account already exists for this email.");
      return;
    }
    const selectedFarmer = farmers.find((farmer) => farmer.id === form.farmerId);
    const normalized = {
      ...form,
      farmerId: form.role === "Farmer" ? form.farmerId || undefined : undefined,
      cooperativeId:
        form.role === "Farmer"
          ? String(selectedFarmer?.cooperativeId || "")
          : form.cooperativeId || undefined,
    };
    if (editingId) {
      setAccounts(
        accounts.map((item) =>
          item.id === editingId
            ? {
                ...item,
                ...normalized,
                password: normalized.password || item.password,
              }
            : item,
        ),
      );
      toast("Account role and details updated.");
    } else {
      setAccounts([...accounts, { ...normalized, id: `USR-${Date.now()}` }]);
      toast("Account created.");
    }
    setEditingId(null);
    setForm(emptyForm);
  };
  const startEdit = (account: Account) => {
    setEditingId(account.id);
    setForm({
      name: account.name,
      email: account.email,
      phone: account.phone,
      password: "",
      role: account.role,
      farmerId: account.farmerId || "",
      cooperativeId: account.cooperativeId || "",
    });
  };
  return (
    <>
      <PageHeader
        eyebrow="Authorized account administration"
        title="Accounts & roles"
        description="Create accounts and assign the dashboard and permissions each person needs."
      />
      <div className="account-layout">
        <Card className="settings-form">
          <div className="card-title">
            <div>
              <p className="eyebrow">{editingId ? "Update access" : "Create account"}</p>
              <h2>{editingId ? "Edit account" : "New account"}</h2>
            </div>
          </div>
          <form className="form-grid" onSubmit={submit}>
            <label>
              Full name *
              <input
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                required
              />
            </label>
            <label>
              Email address *
              <input
                type="email"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                required
              />
            </label>
            <label>
              Phone number *
              <input
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
                required
              />
            </label>
            <label>
              Role *
              <select
                value={form.role}
                onChange={(event) => setForm({ ...form, role: event.target.value as Role })}
              >
                {roles.map((role) => (
                  <option key={role.value} value={role.value}>
                    {role.label}
                  </option>
                ))}
              </select>
            </label>
            {form.role === "Farmer" && (
              <label>
                Farmer profile
                <select
                  value={form.farmerId}
                  onChange={(event) => setForm({ ...form, farmerId: event.target.value })}
                >
                  <option value="">No linked farmer profile</option>
                  {farmers.map((farmer) => (
                    <option key={String(farmer.id)} value={String(farmer.id)}>
                      {String(farmer.name)} · {cooperativeName(farmer.cooperativeId)}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {form.role !== "Farmer" && form.role !== "Buyer" && (
              <label>
                Cooperative
                <select
                  value={form.cooperativeId}
                  onChange={(event) => setForm({ ...form, cooperativeId: event.target.value })}
                >
                  <option value="">No Cooperative</option>
                  {cooperatives.map((cooperative) => (
                    <option key={cooperative.id} value={cooperative.id}>
                      {cooperative.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label className="full">
              {editingId ? "New password (leave blank to keep current)" : "Password *"}
              <input
                type="password"
                value={form.password}
                onChange={(event) => setForm({ ...form, password: event.target.value })}
                required={!editingId}
              />
            </label>
            <div className="full account-form-actions">
              {editingId && (
                <Button
                  variant="secondary"
                  onClick={() => {
                    setEditingId(null);
                    setForm(emptyForm);
                  }}
                >
                  Cancel
                </Button>
              )}
              <Button type="submit" icon="check">
                {editingId ? "Save account" : "Create account"}
              </Button>
            </div>
          </form>
        </Card>
        <Card className="data-card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Cooperative</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((item) => {
                  const farmer = farmers.find((record) => record.id === item.farmerId);
                  return (
                    <tr key={item.id}>
                      <td>
                        <b>{item.name}</b>
                        <br />
                        {item.email}
                      </td>
                      <td>{item.role === "Collection Officer" ? "Officer" : item.role}</td>
                      <td>{cooperativeName(farmer?.cooperativeId || item.cooperativeId)}</td>
                      <td>
                        <div className="row-actions">
                          <button title="Edit account" onClick={() => startEdit(item)}>
                            <Icon name="edit" size={15} />
                          </button>
                          {item.id !== currentAccount.id && (
                            <button
                              className="delete"
                              title="Delete account"
                              onClick={() => {
                                if (confirm(`Delete the account for ${item.name}?`)) {
                                  setAccounts(accounts.filter((account) => account.id !== item.id));
                                  toast("Account deleted.");
                                }
                              }}
                            >
                              <Icon name="trash" size={15} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </>
  );
}

function PlansPage({ data, search, setSearch, open, edit, view, remove, role }: any) {
  const [filter, setFilter] = useState("All");
  const filtered = data.filter(
    (x: RecordItem) =>
      [x.crop, x.farmer, x.location].join(" ").toLowerCase().includes(search.toLowerCase()) &&
      (filter === "All" || x.status === filter),
  );
  return (
    <>
      <PageHeader
        eyebrow="Crop calendar"
        title="Planting plans"
        description="Coordinate crop cycles and monitor growth from seed to harvest."
        action={
          role === "Manager" || role === "Farmer" ? (
            <Button icon="plus" onClick={() => open({ entity: "plan", mode: "add" })}>
              {role === "Farmer" ? "Submit planting plan" : "Create planting plan"}
            </Button>
          ) : undefined
        }
      />
      <Card className="data-card">
        <FilterBar search={search} setSearch={setSearch}>
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option>All</option>
            <option>Planned</option>
            <option>Germinating</option>
            <option>Growing</option>
            <option>Ready</option>
          </select>
        </FilterBar>
        <div className="plan-grid">
          {filtered.length ? (
            filtered.map((p: RecordItem) => (
              <article className="plan-card" key={String(p.id)}>
                <div className="plan-top">
                  <span className="crop-icon">
                    <Icon name="planting" />
                  </span>
                  <div>
                    <small>{String(p.id)}</small>
                    <h3>{String(p.crop)}</h3>
                  </div>
                  <Badge tone={tone(p.status) as any}>{String(p.status)}</Badge>
                </div>
                <dl>
                  <div>
                    <dt>Farmer</dt>
                    <dd>{String(p.farmer)}</dd>
                  </div>
                  <div>
                    <dt>Farm area</dt>
                    <dd>{String(p.farmSize)}</dd>
                  </div>
                  <div>
                    <dt>Expected harvest</dt>
                    <dd>
                      {new Date(String(p.harvestDate)).toLocaleDateString("en", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </dd>
                  </div>
                  <div>
                    <dt>Expected yield</dt>
                    <dd>{String(p.quantity)}</dd>
                  </div>
                </dl>
                <div className="progress-label">
                  <span>Growth progress</span>
                  <b>{String(p.progress)}%</b>
                </div>
                <div className="progress">
                  <i style={{ width: `${Number(p.progress)}%` }} />
                </div>
                <div className="plan-actions">
                  <Button variant="secondary" onClick={() => view("plan", p)}>
                    View details
                  </Button>
                  {(role === "Manager" || role === "Farmer") && (
                    <button onClick={() => edit("plan", p)}>
                      <Icon name="edit" size={17} />
                    </button>
                  )}
                  {role === "Manager" && (
                    <button className="delete" onClick={() => remove("plan", p)}>
                      <Icon name="trash" size={17} />
                    </button>
                  )}
                </div>
              </article>
            ))
          ) : (
            <Empty label="planting plans" />
          )}
        </div>
      </Card>
    </>
  );
}

function HarvestPage({ data, search, setSearch, open, edit, view, remove, role, update }: any) {
  const [viewMode, setViewMode] = useState("table");
  const filtered = data.filter((x: RecordItem) =>
    [x.crop, x.farmer, x.team, x.location].join(" ").toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <>
      <PageHeader
        eyebrow="Field operations"
        title="Harvest management"
        description="Align farmers, field teams and collection capacity around every harvest."
        action={
          role === "Manager" ? (
            <Button icon="plus" onClick={() => open({ entity: "harvest", mode: "add" })}>
              Schedule harvest
            </Button>
          ) : undefined
        }
      />
      <div className="mini-stats">
        <Card>
          <span>Upcoming</span>
          <b>{data.filter((x: RecordItem) => x.status === "Scheduled").length}</b>
          <small>Next 30 days</small>
        </Card>
        <Card>
          <span>Pending assignment</span>
          <b>{data.filter((x: RecordItem) => x.status === "Pending").length}</b>
          <small>Needs attention</small>
        </Card>
        <Card>
          <span>Completed</span>
          <b>{data.filter((x: RecordItem) => x.status === "Completed").length + 24}</b>
          <small>This season</small>
        </Card>
      </div>
      <Card className="data-card">
        <FilterBar search={search} setSearch={setSearch}>
          <div className="segmented">
            <button
              className={viewMode === "table" ? "active" : ""}
              onClick={() => setViewMode("table")}
            >
              Table
            </button>
            <button
              className={viewMode === "calendar" ? "active" : ""}
              onClick={() => setViewMode("calendar")}
            >
              Calendar
            </button>
          </div>
        </FilterBar>
        {viewMode === "table" ? (
          <DataTable
            entity="harvest"
            data={filtered}
            onEdit={edit}
            onView={view}
            onDelete={remove}
            readOnly={role !== "Manager"}
            extraAction={(row) =>
              role === "Manager" && row.status !== "Completed" ? (
                <button
                  className="complete-action"
                  title="Mark completed"
                  onClick={() => update(row.id, { status: "Completed" })}
                >
                  <Icon name="check" size={16} />
                </button>
              ) : null
            }
            columns={[
              {
                key: "date",
                label: "Harvest date",
                render: (v) =>
                  new Date(String(v)).toLocaleDateString("en", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  }),
              },
              { key: "farmer", label: "Farmer" },
              { key: "crop", label: "Crop" },
              { key: "quantity", label: "Estimated quantity" },
              { key: "location", label: "Location" },
              { key: "team", label: "Team" },
              {
                key: "status",
                label: "Status",
                render: (v) => <Badge tone={tone(v) as any}>{String(v)}</Badge>,
              },
            ]}
          />
        ) : (
          <div className="calendar-grid">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
              <b key={d}>{d}</b>
            ))}
            {Array.from({ length: 35 }, (_, i) => (
              <div className={i === 17 || i === 22 || i === 29 ? "has-event" : ""} key={i}>
                <span>{i < 3 ? "" : i - 2}</span>
                {i === 17 && <small>Potato · 8.4t</small>}
                {i === 22 && <small>Tomato · 5.3t</small>}
                {i === 29 && <small>Beans · 4.1t</small>}
              </div>
            ))}
          </div>
        )}
      </Card>
    </>
  );
}

function CollectionPage({ data, search, setSearch, open, edit, view, remove, role, update }: any) {
  const filtered = data.filter((x: RecordItem) =>
    [x.center, x.farmer, x.crop, x.grade].join(" ").toLowerCase().includes(search.toLowerCase()),
  );
  const canEdit = role !== "Farmer";
  return (
    <>
      <PageHeader
        eyebrow="Collection network"
        title="Produce collection"
        description="Record deliveries, verify quality and track produce through collection hubs."
        action={
          canEdit ? (
            <Button icon="plus" onClick={() => open({ entity: "collection", mode: "add" })}>
              Record collection
            </Button>
          ) : undefined
        }
      />
      <div className="collection-banner">
        <div>
          <p className="eyebrow">Season total</p>
          <h2>
            {(data.reduce((n: number, x: RecordItem) => n + Number(x.quantity), 0) / 1000).toFixed(
              1,
            )}{" "}
            tonnes collected
          </h2>
          <p>Across 4 active collection centers</p>
        </div>
        <div className="quality-ring">
          <b>92%</b>
          <span>Grade A/B</span>
        </div>
      </div>
      <Card className="data-card">
        <FilterBar search={search} setSearch={setSearch} />
        <DataTable
          entity="collection"
          data={filtered}
          onEdit={edit}
          onView={view}
          onDelete={remove}
          readOnly={!canEdit}
          extraAction={(row) =>
            canEdit && row.status !== "Received" ? (
              <button
                className="complete-action"
                title="Mark received"
                onClick={() => update(row.id, { status: "Received" })}
              >
                <Icon name="check" size={16} />
              </button>
            ) : null
          }
          columns={[
            { key: "id", label: "Reference" },
            { key: "center", label: "Collection center" },
            { key: "farmer", label: "Farmer" },
            { key: "crop", label: "Crop" },
            {
              key: "quantity",
              label: "Quantity",
              render: (v, r) => (
                <b>
                  {Number(v).toLocaleString()} {String(r.unit)}
                </b>
              ),
            },
            { key: "date", label: "Date" },
            { key: "grade", label: "Quality" },
            {
              key: "status",
              label: "Status",
              render: (v) => <Badge tone={tone(v) as any}>{String(v)}</Badge>,
            },
          ]}
        />
      </Card>
    </>
  );
}

function MarketplacePage({
  data,
  search,
  setSearch,
  open,
  edit,
  view,
  remove,
  role,
  update,
  toast,
}: any) {
  const [tab, setTab] = useState("produce");
  const filtered = data.filter(
    (x: RecordItem) =>
      [x.crop, x.seller, x.buyer, x.status]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase()) && (tab === "produce" ? true : x.status !== "Available"),
  );
  const place = (row: RecordItem) => {
    update(row.id, { status: "Order pending", buyer: "Kigali Community Markets" });
    toast("Demo bulk order placed successfully.");
  };
  return (
    <>
      <PageHeader
        eyebrow="Cooperative commerce"
        title="Marketplace & bulk sales"
        description="Aggregate quality produce and connect cooperative supply with reliable buyers."
        action={
          role === "Manager" ? (
            <Button icon="plus" onClick={() => open({ entity: "listing", mode: "add" })}>
              Create listing
            </Button>
          ) : undefined
        }
      />
      <div className="market-hero">
        <div>
          <span>LIVE COOPERATIVE MARKET</span>
          <h2>Sell more, together.</h2>
          <p>
            Current listed inventory is worth an estimated{" "}
            <b>
              RWF{" "}
              {data
                .reduce((n: number, x: RecordItem) => n + Number(x.quantity) * Number(x.price), 0)
                .toLocaleString()}
            </b>
            .
          </p>
        </div>
        <Icon name="marketplace" size={64} />
      </div>
      <Card className="data-card">
        <div className="market-tabs">
          <button className={tab === "produce" ? "active" : ""} onClick={() => setTab("produce")}>
            Available produce
          </button>
          <button className={tab === "orders" ? "active" : ""} onClick={() => setTab("orders")}>
            Bulk orders
          </button>
        </div>
        <FilterBar search={search} setSearch={setSearch} />
        <DataTable
          entity="listing"
          data={filtered}
          onEdit={edit}
          onView={view}
          onDelete={remove}
          readOnly={role !== "Manager"}
          extraAction={(row) =>
            tab === "produce" && row.status === "Available" ? (
              <button className="order-btn" onClick={() => place(row)}>
                Place order
              </button>
            ) : tab === "orders" && row.status === "Order pending" ? (
              <>
                <button
                  className="accept-btn"
                  onClick={() => {
                    update(row.id, { status: "Accepted" });
                    toast("Order accepted.");
                  }}
                >
                  Accept
                </button>
                <button
                  className="reject-btn"
                  onClick={() => update(row.id, { status: "Rejected" })}
                >
                  Reject
                </button>
              </>
            ) : null
          }
          columns={[
            {
              key: "crop",
              label: "Produce",
              render: (v) => (
                <span className="produce-cell">
                  <span>
                    <Icon name="planting" size={18} />
                  </span>
                  <b>{String(v)}</b>
                </span>
              ),
            },
            {
              key: "quantity",
              label: "Available",
              render: (v) => <b>{Number(v).toLocaleString()} kg</b>,
            },
            {
              key: "price",
              label: "Price / kg",
              render: (v) => <b>RWF {Number(v).toLocaleString()}</b>,
            },
            { key: "grade", label: "Quality" },
            { key: "seller", label: "Cooperative" },
            { key: "buyer", label: "Buyer" },
            {
              key: "status",
              label: "Status",
              render: (v) => <Badge tone={tone(v) as any}>{String(v)}</Badge>,
            },
          ]}
        />
      </Card>
    </>
  );
}

function BuyerMarketplace({
  data,
  search,
  setSearch,
  addToCart,
}: {
  data: RecordItem[];
  search: string;
  setSearch: (value: string) => void;
  addToCart: (item: RecordItem, quantity: number) => void;
}) {
  const [category, setCategory] = useState("All");
  const [location, setLocation] = useState("All");
  const [maxPrice, setMaxPrice] = useState(1000);
  const filtered = data.filter(
    (item) =>
      item.status === "Available" &&
      Number(item.quantity) > 0 &&
      [item.crop, item.seller, item.description]
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase()) &&
      (category === "All" || item.category === category) &&
      (location === "All" || item.location === location) &&
      Number(item.price) <= maxPrice,
  );
  return (
    <>
      <PageHeader
        eyebrow="Direct cooperative trade"
        title="Marketplace"
        description="Search quality-assessed produce from verified Rwandan cooperatives."
      />
      <Card className="market-filter">
        <FilterBar search={search} setSearch={setSearch}>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option>All</option>
            <option>Vegetables</option>
            <option>Grains</option>
            <option>Legumes</option>
            <option>Tubers</option>
          </select>
          <select value={location} onChange={(e) => setLocation(e.target.value)}>
            <option>All</option>
            <option>Musanze</option>
            <option>Rubavu</option>
            <option>Burera</option>
            <option>Gicumbi</option>
            <option>Rulindo</option>
          </select>
          <label className="price-filter">
            Up to RWF {maxPrice}
            <input
              type="range"
              min="350"
              max="1000"
              step="50"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
            />
          </label>
        </FilterBar>
      </Card>
      <div className="product-grid">
        {filtered.map((item) => (
          <ProductCard key={String(item.id)} item={item} addToCart={addToCart} />
        ))}
      </div>
      {!filtered.length && (
        <Card>
          <Empty label="matching products" />
        </Card>
      )}
    </>
  );
}

function PublicMarketplace({
  listings,
  onSignIn,
}: {
  listings: RecordItem[];
  onSignIn: () => void;
}) {
  const [search, setSearch] = useState("");
  return (
    <div className="public-marketplace">
      <header className="public-marketplace-header">
        <Logo />
        <Button onClick={onSignIn}>Register or sign in to order</Button>
      </header>
      <main className="content">
        <BuyerMarketplace
          data={listings}
          search={search}
          setSearch={setSearch}
          addToCart={() => onSignIn()}
        />
      </main>
    </div>
  );
}

function ProductCard({
  item,
  addToCart,
}: {
  item: RecordItem;
  addToCart: (item: RecordItem, quantity: number) => void;
}) {
  const minimum = Number(item.min || 1);
  const [quantity, setQuantity] = useState(minimum);
  const maximum = Math.min(Number(item.max || item.quantity), Number(item.quantity));
  return (
    <Card className="product-card">
      <div className="product-image">
        <span>
          <Icon name="planting" size={42} />
        </span>
        <Badge>{String(item.grade)}</Badge>
      </div>
      <div className="product-body">
        <small>
          {String(item.category)} · {String(item.location)}
        </small>
        <h2>{String(item.crop)}</h2>
        <p>{String(item.description)}</p>
        <div className="seller-line">
          <span>{String(item.seller).slice(0, 2).toUpperCase()}</span>
          <div>
            <b>{String(item.seller)}</b>
            <small>{Number(item.quantity).toLocaleString()} kg available</small>
          </div>
        </div>
        <div className="product-buy">
          <strong>
            RWF {Number(item.price).toLocaleString()}
            <small>/kg</small>
          </strong>
          <div className="quantity-control">
            <button onClick={() => setQuantity(Math.max(minimum, quantity - minimum))}>−</button>
            <input
              type="number"
              min={minimum}
              max={maximum}
              value={quantity}
              onChange={(e) =>
                setQuantity(Math.max(minimum, Math.min(maximum, Number(e.target.value))))
              }
            />
            <button onClick={() => setQuantity(Math.min(maximum, quantity + minimum))}>+</button>
          </div>
        </div>
        <small className="order-limit">
          Order {minimum}–{maximum.toLocaleString()} kg
        </small>
        <Button onClick={() => addToCart(item, quantity)} icon="cart">
          Add to cart · RWF {(quantity * Number(item.price)).toLocaleString()}
        </Button>
      </div>
    </Card>
  );
}

function CooperativesPage({ setPage }: { setPage: (page: Page) => void }) {
  return (
    <>
      <PageHeader
        eyebrow="Verified producer network"
        title="Registered cooperatives"
        description="Meet the grower organizations supplying HarvestLink’s marketplace."
      />
      <div className="cooperative-grid">
        {cooperatives.map((cooperative) => (
          <Card className="cooperative-card" key={cooperative.name}>
            <div className="coop-cover">
              <span>{cooperative.initials}</span>
            </div>
            <div>
              <Badge>Verified cooperative</Badge>
              <h2>{cooperative.name}</h2>
              <p>
                <Icon name="cooperatives" size={15} />
                {cooperative.location}
              </p>
              <dl>
                <div>
                  <dt>Specialties</dt>
                  <dd>{cooperative.products}</dd>
                </div>
                <div>
                  <dt>Members</dt>
                  <dd>{cooperative.members} farmers</dd>
                </div>
              </dl>
              <Button variant="secondary" onClick={() => setPage("marketplace")}>
                View products
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}

function CartPage({
  cart,
  listings,
  setCart,
  checkout,
}: {
  cart: CartItem[];
  listings: RecordItem[];
  setCart: (items: CartItem[]) => void;
  checkout: (details: { address: string; payment: string }) => void;
}) {
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState("Mobile Money");
  const rows = cart
    .map((item) => ({
      ...item,
      listing: listings.find((listing) => listing.id === item.listingId),
    }))
    .filter((item) => item.listing);
  const total = rows.reduce((sum, item) => sum + item.quantity * Number(item.listing?.price), 0);
  const change = (listingId: string, quantity: number) => {
    const listing = listings.find((item) => item.id === listingId);
    if (!listing) return;
    const min = Number(listing.min || 1);
    const max = Math.min(Number(listing.max || listing.quantity), Number(listing.quantity));
    setCart(
      cart.map((item) =>
        item.listingId === listingId
          ? { ...item, quantity: Math.max(min, Math.min(max, quantity)) }
          : item,
      ),
    );
  };
  return (
    <>
      <PageHeader
        eyebrow="Secure checkout"
        title="Shopping cart"
        description="Review quantities and delivery details before placing your order."
      />
      <div className="cart-layout">
        <Card className="cart-card">
          <div className="cart-title">
            <h2>Your produce</h2>
            <span>{cart.length} items</span>
          </div>
          {rows.length ? (
            rows.map((row) => (
              <article className="cart-row" key={row.listingId}>
                <span className="cart-product-icon">
                  <Icon name="planting" />
                </span>
                <div>
                  <h3>{String(row.listing?.crop)}</h3>
                  <p>
                    {String(row.listing?.seller)} · RWF{" "}
                    {Number(row.listing?.price).toLocaleString()}/kg
                  </p>
                </div>
                <div className="quantity-control">
                  <button
                    onClick={() =>
                      change(row.listingId, row.quantity - Number(row.listing?.min || 1))
                    }
                  >
                    −
                  </button>
                  <input
                    value={row.quantity}
                    onChange={(e) => change(row.listingId, Number(e.target.value))}
                  />
                  <button
                    onClick={() =>
                      change(row.listingId, row.quantity + Number(row.listing?.min || 1))
                    }
                  >
                    +
                  </button>
                </div>
                <strong>RWF {(row.quantity * Number(row.listing?.price)).toLocaleString()}</strong>
                <button
                  className="remove-cart"
                  onClick={() => setCart(cart.filter((item) => item.listingId !== row.listingId))}
                >
                  <Icon name="trash" size={17} />
                </button>
              </article>
            ))
          ) : (
            <Empty label="cart items" />
          )}
        </Card>
        <Card className="checkout-card">
          <p className="eyebrow">Order summary</p>
          <h2>Delivery & payment</h2>
          <label>
            Delivery address
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Street, sector, district"
              rows={3}
            />
          </label>
          <label>
            Payment method
            <select value={payment} onChange={(e) => setPayment(e.target.value)}>
              <option>Mobile Money</option>
              <option>Bank transfer</option>
              <option>Pay on delivery</option>
            </select>
          </label>
          <div className="totals">
            <span>
              Subtotal <b>RWF {total.toLocaleString()}</b>
            </span>
            <span>
              Delivery <b>Calculated after acceptance</b>
            </span>
            <strong>
              Total <b>RWF {total.toLocaleString()}</b>
            </strong>
          </div>
          <Button
            disabled={!cart.length || !address.trim()}
            onClick={() => checkout({ address, payment })}
          >
            Place order
          </Button>
          <small>Stock is checked again when your order is submitted.</small>
        </Card>
      </div>
    </>
  );
}

function OrdersPage({
  orders,
  account,
  role,
  updateOrder,
}: {
  orders: Order[];
  account: Account;
  role: Role;
  updateOrder: (orderId: string, cooperative: string, status: string) => void;
}) {
  const visible =
    role === "Buyer"
      ? orders.filter((order) => order.buyerId === account.id)
      : orders.filter((order) =>
          order.groups.some((group) => group.cooperative === "Virunga Growers Co-op"),
        );
  const statuses = [
    "Pending",
    "Accepted",
    "Processing",
    "Ready for Collection",
    "Dispatched",
    "Delivered",
    "Cancelled",
  ];
  return (
    <>
      <PageHeader
        eyebrow="Fulfillment center"
        title={role === "Buyer" ? "My orders" : "Marketplace orders"}
        description={
          role === "Buyer"
            ? "Track each cooperative’s progress and review previous purchases."
            : "Accept orders and keep buyers informed through every fulfillment stage."
        }
      />
      <div className="order-list">
        {visible.length ? (
          visible.map((order) => (
            <Card className="order-card" key={order.id}>
              <div className="order-head">
                <div>
                  <small>
                    {order.id} · {new Date(order.date).toLocaleDateString()}
                  </small>
                  <h2>{order.buyerName}</h2>
                </div>
                <div>
                  <Badge tone={tone(order.status) as any}>{order.status}</Badge>
                  <strong>RWF {order.total.toLocaleString()}</strong>
                </div>
              </div>
              {order.groups.map((group) => (
                <div className="fulfillment" key={group.cooperative}>
                  <div>
                    <span className="coop-avatar">
                      {group.cooperative.slice(0, 2).toUpperCase()}
                    </span>
                    <div>
                      <b>{group.cooperative}</b>
                      <small>
                        {group.items
                          .map((item) => `${item.crop} · ${item.quantity} kg`)
                          .join(" / ")}
                      </small>
                    </div>
                  </div>
                  {role === "Manager" ? (
                    <select
                      value={group.status}
                      onChange={(e) => updateOrder(order.id, group.cooperative, e.target.value)}
                    >
                      {statuses.map((status) => (
                        <option key={status}>{status}</option>
                      ))}
                    </select>
                  ) : (
                    <Badge tone={tone(group.status) as any}>{group.status}</Badge>
                  )}
                </div>
              ))}
              <div className="order-foot">
                <span>
                  <b>Delivery:</b> {order.deliveryAddress}
                </span>
                <span>
                  <b>Payment:</b> {order.paymentMethod}
                </span>
              </div>
            </Card>
          ))
        ) : (
          <Card>
            <Empty label="orders" />
          </Card>
        )}
      </div>
    </>
  );
}

function Donut() {
  return (
    <div className="donut-wrap">
      <div className="donut">
        <span>
          <b>168.4t</b>
          <small>Total</small>
        </span>
      </div>
      <div className="donut-legend">
        {[
          ["Irish Potato", "38%", "a"],
          ["Maize", "27%", "b"],
          ["Beans", "19%", "c"],
          ["Other", "16%", "d"],
        ].map((x) => (
          <div key={x[0]}>
            <i className={x[2]} />
            <span>{x[0]}</span>
            <b>{x[1]}</b>
          </div>
        ))}
      </div>
    </div>
  );
}

function LineChart() {
  return (
    <div className="line-chart">
      <svg viewBox="0 0 700 220" preserveAspectRatio="none">
        <defs>
          <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#74aa63" stopOpacity=".28" />
            <stop offset="1" stopColor="#74aa63" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          className="area"
          d="M0 184 C60 172 80 130 135 145 S210 120 260 125 S330 60 390 82 S480 35 520 58 S625 36 700 12 L700 220 L0 220Z"
        />
        <path
          className="line"
          d="M0 184 C60 172 80 130 135 145 S210 120 260 125 S330 60 390 82 S480 35 520 58 S625 36 700 12"
        />
        {[
          [0, 184],
          [135, 145],
          [260, 125],
          [390, 82],
          [520, 58],
          [700, 12],
        ].map((p, i) => (
          <circle key={i} cx={p[0]} cy={p[1]} r="5" />
        ))}
      </svg>
      <div>
        {["Jan", "Mar", "May", "Jul", "Sep", "Nov"].map((m) => (
          <span key={m}>{m}</span>
        ))}
      </div>
    </div>
  );
}

function AnalyticsPage({ toast }: { toast: (s: string) => void }) {
  const [crop, setCrop] = useState("All crops");
  const [period, setPeriod] = useState("This year");
  const exportReport = () => {
    const csv =
      "HarvestLink Production Report\nPeriod,This year\nTotal Production,168.4 tonnes\nSales,RWF 74,820,000\nCollection Performance,94%\nTop Crop,Irish Potato";
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    link.download = "harvestlink-report.csv";
    link.click();
    URL.revokeObjectURL(link.href);
    toast("Report downloaded successfully.");
  };
  return (
    <>
      <PageHeader
        eyebrow="Cooperative intelligence"
        title="Analytics & reports"
        description="Measure production, collection and sales performance across the cooperative."
        action={
          <Button icon="download" onClick={exportReport}>
            Export report
          </Button>
        }
      />
      <div className="analytics-filters">
        <select value={period} onChange={(e) => setPeriod(e.target.value)}>
          <option>This year</option>
          <option>Last 6 months</option>
          <option>This quarter</option>
        </select>
        <select value={crop} onChange={(e) => setCrop(e.target.value)}>
          <option>All crops</option>
          <option>Irish Potato</option>
          <option>Maize</option>
          <option>Beans</option>
        </select>
        <span>
          Showing: <b>{crop}</b> · <b>{period}</b>
        </span>
      </div>
      <div className="analytics-kpis">
        <Card>
          <span>Total production</span>
          <b>168.4t</b>
          <small className="up">↑ 14.2% vs last year</small>
        </Card>
        <Card>
          <span>Gross sales</span>
          <b>RWF 74.8M</b>
          <small className="up">↑ 18.6% vs last year</small>
        </Card>
        <Card>
          <span>Collection rate</span>
          <b>94.1%</b>
          <small className="up">↑ 3.8% vs last year</small>
        </Card>
        <Card>
          <span>Avg. price / kg</span>
          <b>RWF 612</b>
          <small>Across all crops</small>
        </Card>
      </div>
      <div className="analytics-grid">
        <Card className="analytics-wide">
          <div className="card-title">
            <div>
              <p className="eyebrow">Production trend</p>
              <h2>Monthly harvest volume</h2>
            </div>
            <Badge>+14.2%</Badge>
          </div>
          <LineChart />
        </Card>
        <Card>
          <div className="card-title">
            <div>
              <p className="eyebrow">Crop mix</p>
              <h2>Production by crop</h2>
            </div>
          </div>
          <Donut />
        </Card>
        <Card>
          <div className="card-title">
            <div>
              <p className="eyebrow">Year comparison</p>
              <h2>Production volume</h2>
            </div>
          </div>
          <BarChart compact />
        </Card>
        <Card className="ranking">
          <div className="card-title">
            <div>
              <p className="eyebrow">Top performers</p>
              <h2>Production by farmer</h2>
            </div>
          </div>
          {[
            ["Jean Nshimiyimana", "19.8t", 92],
            ["Aline Mukamana", "16.4t", 78],
            ["Diane Nyiransabimana", "13.1t", 63],
            ["Vestine Uwase", "10.7t", 51],
          ].map((x, i) => (
            <div className="rank" key={x[0]}>
              <span>{i + 1}</span>
              <div>
                <b>{x[0]}</b>
                <i>
                  <em style={{ width: `${x[2]}%` }} />
                </i>
              </div>
              <strong>{x[1]}</strong>
            </div>
          ))}
        </Card>
      </div>
    </>
  );
}

function NotificationsPage({ data, setData, setPage, toast }: any) {
  const markAll = () => {
    setData(data.map((n: RecordItem) => ({ ...n, read: true })));
    toast("All notifications marked as read.");
  };
  return (
    <>
      <PageHeader
        eyebrow="Communication center"
        title="Notifications"
        description="Stay ahead of field activities, collections, orders and announcements."
        action={
          <Button variant="secondary" icon="check" onClick={markAll}>
            Mark all as read
          </Button>
        }
      />
      <Card className="notifications-card">
        {data.length ? (
          data.map((n: RecordItem) => (
            <article
              className={`notification ${n.read ? "" : "unread"}`}
              key={String(n.id)}
              onClick={() => {
                setData(data.map((x: RecordItem) => (x.id === n.id ? { ...x, read: true } : x)));
                setPage(n.page as Page);
              }}
            >
              <span className={`notif-icon ${String(n.type).toLowerCase()}`}>
                <Icon
                  name={
                    n.type === "Order"
                      ? "marketplace"
                      : n.type === "Collection"
                        ? "collection"
                        : n.type === "Harvest"
                          ? "harvest"
                          : "notifications"
                  }
                />
              </span>
              <div>
                <div>
                  <Badge tone={n.read ? "gray" : "green"}>{String(n.type)}</Badge>
                  <small>{String(n.time)}</small>
                </div>
                <h3>{String(n.title)}</h3>
                <p>{String(n.message)}</p>
              </div>
              {!n.read && <i />}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (confirm("Delete this notification?"))
                    setData(data.filter((x: RecordItem) => x.id !== n.id));
                }}
              >
                <Icon name="trash" size={17} />
              </button>
            </article>
          ))
        ) : (
          <Empty label="notifications" />
        )}
      </Card>
    </>
  );
}

function SettingsPage({ profile, setProfile, prefs, setPrefs, role, logout, toast }: any) {
  const [form, setForm] = useState(profile);
  const [passwords, setPasswords] = useState({ current: "", next: "", confirm: "" });
  const save = (e: FormEvent) => {
    e.preventDefault();
    setProfile(form);
    toast("Profile changes saved.");
  };
  const changePassword = (e: FormEvent) => {
    e.preventDefault();
    if (passwords.next.length < 6 || passwords.next !== passwords.confirm)
      return toast("Passwords must match and contain at least 6 characters.");
    setPasswords({ current: "", next: "", confirm: "" });
    toast("Demo password updated.");
  };
  return (
    <>
      <PageHeader
        eyebrow="Account preferences"
        title="Settings & profile"
        description="Manage your personal details, cooperative context and notification preferences."
      />
      <div className="settings-grid">
        <div>
          <Card className="profile-cover">
            <div className="cover" />
            <div className="profile-summary">
              <span className="large-avatar">
                {String(form.name)
                  .split(" ")
                  .map((x: string) => x[0])
                  .join("")
                  .slice(0, 2)}
              </span>
              <div>
                <h2>{String(form.name)}</h2>
                <p>{roleLabel(role)} · {String(form.cooperative)}</p>
              </div>
            </div>
            <div className="profile-reg">
              <span>Registration number</span>
              <b>26RP01816</b>
            </div>
          </Card>
          <Card className="preferences">
            <div className="card-title">
              <div>
                <p className="eyebrow">Communication</p>
                <h2>Notification preferences</h2>
              </div>
            </div>
            {Object.entries(prefs).map(([key, val]) => (
              <label className="toggle-row" key={key}>
                <span>
                  <b>{key}</b>
                  <small>Receive {key.toLowerCase()} updates in the app</small>
                </span>
                <input
                  type="checkbox"
                  checked={Boolean(val)}
                  onChange={() => setPrefs({ ...prefs, [key]: !val })}
                />
              </label>
            ))}
          </Card>
        </div>
        <div>
          <Card className="settings-form">
            <div className="card-title">
              <div>
                <p className="eyebrow">Personal information</p>
                <h2>Edit profile</h2>
              </div>
            </div>
            <form onSubmit={save} className="form-grid">
              <label>
                Full name
                <input
                  value={String(form.name)}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </label>
              <label>
                Email address
                <input
                  type="email"
                  value={String(form.email)}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </label>
              <label>
                Phone number
                <input
                  value={String(form.phone)}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </label>
              <label>
                Cooperative
                <input
                  value={String(form.cooperative)}
                  disabled
                />
              </label>
              <div className="full">
                <Button type="submit" icon="check">
                  Save changes
                </Button>
              </div>
            </form>
          </Card>
          <Card className="settings-form">
            <div className="card-title">
              <div>
                <p className="eyebrow">Security</p>
                <h2>Change password</h2>
              </div>
            </div>
            <form onSubmit={changePassword} className="form-grid">
              <label>
                Current password
                <input
                  type="password"
                  value={passwords.current}
                  onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                  required
                />
              </label>
              <label>
                New password
                <input
                  type="password"
                  value={passwords.next}
                  onChange={(e) => setPasswords({ ...passwords, next: e.target.value })}
                  required
                />
              </label>
              <label>
                Confirm password
                <input
                  type="password"
                  value={passwords.confirm}
                  onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                  required
                />
              </label>
              <div className="full">
                <Button variant="secondary" type="submit">
                  Update password
                </Button>
              </div>
            </form>
          </Card>
          <button className="logout-card" onClick={logout}>
            <span>
              <b>Log out of HarvestLink</b>
              <small>Return to the secure sign-in screen</small>
            </span>
            <Icon name="chevron" />
          </button>
        </div>
      </div>
    </>
  );
}

export default function App() {
  const [accounts, setAccounts] = useStored<Account[]>("harvestlink-accounts-v2", seedAccounts);
  const [sessionId, setSessionId] = useStored<string | null>("harvestlink-session", null);
  const account = accounts.find((item) => item.id === sessionId) || null;
  const role: Role = account?.role || "Manager";
  const [page, setPage] = useState<Page>("dashboard");
  const [browsingPublic, setBrowsingPublic] = useState(false);
  const [search, setSearch] = useState("");
  const [sidebar, setSidebar] = useState(false);
  const [modal, setModal] = useState<ModalState>(null);
  const [toast, setToast] = useState("");
  const [farmers, setFarmers] = useStored("harvestlink-farmers", seedFarmers);
  const [plans, setPlans] = useStored("harvestlink-plans", seedPlans);
  const [harvests, setHarvests] = useStored("harvestlink-harvests", seedHarvests);
  const [collections, setCollections] = useStored("harvestlink-collections", seedCollections);
  const [listings, setListings] = useStored("harvestlink-listings", seedListings);
  const [notifications, setNotifications] = useStored(
    "harvestlink-notifications",
    seedNotifications,
  );
  const [profile, setProfile] = useStored<RecordItem>("harvestlink-profile", {
    name: "Stanton Mugisha",
    email: "stanton@harvestlink.rw",
    phone: "+250 788 260 116",
    cooperative: "Virunga Growers Cooperative",
  });
  const [prefs, setPrefs] = useStored("harvestlink-prefs", {
    "Harvest reminders": true,
    "Collection updates": true,
    "Marketplace orders": true,
    "Cooperative announcements": true,
  });
  const [cart, setCart] = useStored<CartItem[]>("harvestlink-cart", []);
  const [orders, setOrders] = useStored<Order[]>("harvestlink-orders", []);

  useEffect(() => {
    if (farmers.some((item) => item.cooperativeId === undefined)) {
      setFarmers(
        farmers.map((item) => ({
          ...item,
          cooperativeId:
            item.cooperativeId ??
            (item.district === "Gicumbi"
              ? "COOP-NH"
              : item.district === "Rulindo"
                ? "COOP-IF"
                : "COOP-VG"),
        })),
      );
    }
    const farmerIdByName = new Map(farmers.map((item) => [item.name, item.id]));
    if (plans.some((item) => item.farmerId === undefined)) {
      setPlans(
        plans.map((item) => ({
          ...item,
          farmerId: item.farmerId ?? farmerIdByName.get(item.farmer) ?? "",
        })),
      );
    }
    if (harvests.some((item) => item.farmerId === undefined)) {
      setHarvests(
        harvests.map((item) => ({
          ...item,
          farmerId: item.farmerId ?? farmerIdByName.get(item.farmer) ?? "",
        })),
      );
    }
    if (
      collections.some(
        (item) => item.farmerId === undefined || item.assignedOfficerId === undefined,
      )
    ) {
      setCollections(
        collections.map((item) => ({
          ...item,
          farmerId: item.farmerId ?? farmerIdByName.get(item.farmer) ?? "",
          assignedOfficerId: item.assignedOfficerId ?? "USR-OFF",
        })),
      );
    }
  }, [collections, farmers, harvests, plans, setCollections, setFarmers, setHarvests, setPlans]);

  useEffect(() => {
    setSearch("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [page]);
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(""), 3200);
      return () => clearTimeout(t);
    }
  }, [toast]);
  useEffect(() => {
    if (!account) return;
    const target = nav.find((item) => item.page === page);
    if (target?.roles && !target.roles.includes(role)) {
      setPage("dashboard");
      setToast("Your dashboard was updated for your assigned role.");
    }
  }, [account, page, role]);

  const datasets: Record<Entity, [RecordItem[], (v: RecordItem[]) => void]> = {
    farmer: [farmers, setFarmers],
    plan: [plans, setPlans],
    harvest: [harvests, setHarvests],
    collection: [collections, setCollections],
    listing: [listings, setListings],
  };
  const canMutate = (entity: Entity, item?: RecordItem) => {
    if (role === "Manager") return true;
    if (role === "Farmer")
      return (
        entity === "plan" &&
        (!item ||
          item.farmerId === account?.farmerId ||
          (!item.farmerId && item.farmer === account?.name))
      );
    if (role === "Collection Officer")
      return (
        entity === "collection" &&
        Boolean(item) &&
        (!item?.assignedOfficerId || item.assignedOfficerId === account?.id)
      );
    return false;
  };
  const openModal = (next: ModalState) => {
    if (!next) return setModal(null);
    if (next.mode !== "view" && !canMutate(next.entity, next.item)) {
      setToast("Your role cannot change that record.");
      return;
    }
    setModal(next);
  };
  const saveModal = (data: RecordItem) => {
    if (!modal) return;
    if (!canMutate(modal.entity, modal.item)) {
      setModal(null);
      setToast("Your role cannot change that record.");
      return;
    }
    const [items, setter] = datasets[modal.entity];
    const prefix = {
      farmer: "FRM",
      plan: "PLN",
      harvest: "HRV",
      collection: "COL",
      listing: "LST",
    }[modal.entity];
    const defaults: Record<Entity, RecordItem> = {
      farmer: { membership: "Active", cooperativeId: "" },
      plan: { status: "Planned", progress: 0 },
      harvest: { status: "Scheduled" },
      collection: {
        status: "Quality Check",
        grade: "Grade A",
        unit: "kg",
        date: new Date().toISOString().slice(0, 10),
      },
      listing: {
        status: "Available",
        grade: "Grade A",
        seller: "Virunga Growers Co-op",
        buyer: "—",
      },
    };
    const securedData =
      role === "Farmer" && modal.entity === "plan"
        ? { ...data, farmer: account.name, farmerId: account.farmerId || "" }
        : data;
    if (modal.mode === "edit" && modal.item)
      setter(items.map((x) => (x.id === modal.item?.id ? { ...x, ...securedData } : x)));
    else
      setter([
        {
          ...defaults[modal.entity],
          ...securedData,
          id: `${prefix}-${Math.floor(100 + Math.random() * 899)}`,
        },
        ...items,
      ]);
    setModal(null);
    setToast(`${modal.mode === "edit" ? "Record updated" : "New record saved"} successfully.`);
  };
  const edit = (entity: Entity, item: RecordItem) => openModal({ entity, item, mode: "edit" });
  const view = (entity: Entity, item: RecordItem) => setModal({ entity, item, mode: "view" });
  const remove = (entity: Entity, item: RecordItem) => {
    if (role !== "Manager") {
      setToast("Only managers can delete records.");
      return;
    }
    if (!confirm(`Delete ${String(item.id)}? This cannot be undone.`)) return;
    const [items, setter] = datasets[entity];
    setter(items.filter((x) => x.id !== item.id));
    setToast("Record deleted.");
  };
  const update = (entity: Entity, id: unknown, patch: RecordItem) => {
    const [items, setter] = datasets[entity];
    const item = items.find((record) => record.id === id);
    if (!canMutate(entity, item)) {
      setToast("Your role cannot change that record.");
      return;
    }
    setter(items.map((x) => (x.id === id ? { ...x, ...patch } : x)));
    setToast("Status updated successfully.");
  };
  const unread = notifications.filter((n) => !n.read).length;

  if (!account && browsingPublic)
    return (
      <PublicMarketplace
        listings={listings}
        onSignIn={() => {
          setBrowsingPublic(false);
          setToast("Sign in or create a buyer account to add products to your cart.");
        }}
      />
    );

  if (!account)
    return (
      <Login
        accounts={accounts}
        onLogin={(selected) => {
          setSessionId(selected.id);
          setPage("dashboard");
          setToast("Welcome to HarvestLink.");
        }}
        onRegister={(created) => {
          setAccounts([...accounts, created]);
          setSessionId(created.id);
          setPage("dashboard");
        }}
        onBrowse={() => setBrowsingPublic(true)}
      />
    );

  const farmerRecord = farmers.find((farmer) => farmer.id === account.farmerId);
  const ownsFarmerRecord = (item: RecordItem) =>
    item.farmerId === account.farmerId ||
    (!item.farmerId && String(item.farmer) === account.name);
  const farmerPlans =
    role === "Farmer" ? plans.filter(ownsFarmerRecord) : plans;
  const farmerHarvests =
    role === "Farmer" ? harvests.filter(ownsFarmerRecord) : harvests;
  const farmerCollections =
    role === "Farmer"
      ? collections.filter(ownsFarmerRecord)
      : role === "Collection Officer"
        ? collections.filter(
            (item) => !item.assignedOfficerId || item.assignedOfficerId === account.id,
          )
        : collections;
  const safeSetPage = (next: Page) => {
    const target = nav.find((item) => item.page === next);
    if (!target || (target.roles && !target.roles.includes(role))) {
      setPage("dashboard");
      setToast("That area is not available for your account role.");
      return;
    }
    setPage(next);
  };
  const addToCart = (listing: RecordItem, quantity: number) => {
    if (role !== "Buyer") {
      setToast("Only buyer accounts can add marketplace products to a cart.");
      return;
    }
    const min = Number(listing.min || 1);
    const max = Math.min(Number(listing.max || listing.quantity), Number(listing.quantity));
    if (quantity < min || quantity > max)
      return setToast(`Choose between ${min} and ${max.toLocaleString()} kg.`);
    const existing = cart.find((item) => item.listingId === listing.id);
    const nextQuantity = (existing?.quantity || 0) + quantity;
    if (nextQuantity > max)
      return setToast(`Cart quantity cannot exceed ${max.toLocaleString()} kg.`);
    setCart(
      existing
        ? cart.map((item) =>
            item.listingId === listing.id ? { ...item, quantity: nextQuantity } : item,
          )
        : [...cart, { listingId: String(listing.id), quantity }],
    );
    setToast(`${String(listing.crop)} added to cart.`);
  };
  const checkout = ({ address, payment }: { address: string; payment: string }) => {
    if (role !== "Buyer") {
      setToast("Only buyer accounts can place orders.");
      return;
    }
    const resolved = cart.map((item) => ({
      ...item,
      listing: listings.find((listing) => listing.id === item.listingId),
    }));
    const invalid = resolved.find(
      (item) =>
        !item.listing ||
        item.quantity > Number(item.listing.quantity) ||
        item.quantity < Number(item.listing.min || 1) ||
        item.quantity > Number(item.listing.max || item.listing.quantity),
    );
    if (invalid)
      return setToast(
        "Stock changed or a quantity is outside its allowed range. Please review your cart.",
      );
    const grouped = new Map<string, Order["groups"][number]>();
    resolved.forEach(({ listing, quantity }) => {
      if (!listing) return;
      const cooperative = String(listing.seller);
      const group = grouped.get(cooperative) || { cooperative, status: "Pending", items: [] };
      group.items.push({
        listingId: String(listing.id),
        crop: String(listing.crop),
        quantity,
        price: Number(listing.price),
      });
      grouped.set(cooperative, group);
    });
    const now = new Date().toISOString();
    const order: Order = {
      id: `ORD-${Date.now().toString().slice(-7)}`,
      buyerId: account.id,
      buyerName: account.name,
      date: now,
      deliveryAddress: address,
      paymentMethod: payment,
      total: resolved.reduce(
        (sum, item) => sum + item.quantity * Number(item.listing?.price || 0),
        0,
      ),
      status: "Pending",
      groups: [...grouped.values()],
      history: [{ status: "Order placed", at: now }],
    };
    setListings(
      listings.map((listing) => {
        const item = cart.find((entry) => entry.listingId === listing.id);
        return item ? { ...listing, quantity: Number(listing.quantity) - item.quantity } : listing;
      }),
    );
    setOrders([order, ...orders]);
    setNotifications([
      {
        id: `NTF-${Date.now()}`,
        type: "Order",
        title: "New marketplace order",
        message: `${account.name} placed order ${order.id} worth RWF ${order.total.toLocaleString()}.`,
        time: "Just now",
        read: false,
        page: "orders",
      },
      ...notifications,
    ]);
    setCart([]);
    setPage("orders");
    setToast(`Order ${order.id} placed successfully.`);
  };
  const updateOrder = (orderId: string, cooperative: string, status: string) => {
    if (role !== "Manager") {
      setToast("Only managers can update fulfillment status.");
      return;
    }
    setOrders(
      orders.map((order) => {
        if (order.id !== orderId) return order;
        const groups = order.groups.map((group) =>
          group.cooperative === cooperative ? { ...group, status } : group,
        );
        const overall = groups.every((group) => group.status === "Delivered")
          ? "Delivered"
          : groups.some((group) => group.status === "Cancelled") &&
              groups.every((group) => ["Delivered", "Cancelled"].includes(group.status))
            ? "Completed"
            : "In progress";
        return {
          ...order,
          groups,
          status: overall,
          history: [
            ...order.history,
            { status: `${cooperative}: ${status}`, at: new Date().toISOString() },
          ],
        };
      }),
    );
    setToast("Order status updated and shared with the buyer.");
  };

  const pageProps = { search, setSearch, open: openModal, edit, view, remove, role };
  const dashboard =
    role === "Manager" ? (
      <Dashboard
        farmers={farmers}
        plans={plans}
        harvests={harvests}
        collections={collections}
        listings={listings}
        setPage={safeSetPage}
        openModal={openModal}
      />
    ) : role === "Farmer" ? (
      <FarmerDashboard
        account={account}
        farmer={farmerRecord}
        plans={farmerPlans}
        harvests={farmerHarvests}
        collections={farmerCollections}
        setPage={safeSetPage}
      />
    ) : role === "Collection Officer" ? (
      <OfficerDashboard
        collections={farmerCollections}
        update={(id, patch) => update("collection", id, patch)}
        setPage={safeSetPage}
      />
    ) : (
      <BuyerDashboard account={account} listings={listings} orders={orders} setPage={safeSetPage} />
    );
  const content = {
    dashboard,
    accounts: (
      <AccountsPage
        accounts={accounts}
        setAccounts={setAccounts}
        farmers={farmers}
        currentAccount={account}
        toast={setToast}
      />
    ),
    farmers: <FarmersPage {...pageProps} data={farmers} />,
    planting: <PlansPage {...pageProps} data={farmerPlans} />,
    harvest: (
      <HarvestPage
        {...pageProps}
        data={farmerHarvests}
        update={(id: unknown, p: RecordItem) => update("harvest", id, p)}
      />
    ),
    collection: (
      <CollectionPage
        {...pageProps}
        data={farmerCollections}
        update={(id: unknown, p: RecordItem) => update("collection", id, p)}
      />
    ),
    cooperatives: <CooperativesPage setPage={safeSetPage} />,
    marketplace:
      role === "Buyer" ? (
        <BuyerMarketplace
          data={listings}
          search={search}
          setSearch={setSearch}
          addToCart={addToCart}
        />
      ) : (
        <MarketplacePage
          {...pageProps}
          data={listings}
          update={(id: unknown, p: RecordItem) => update("listing", id, p)}
          toast={setToast}
        />
      ),
    cart: <CartPage cart={cart} listings={listings} setCart={setCart} checkout={checkout} />,
    orders: <OrdersPage orders={orders} account={account} role={role} updateOrder={updateOrder} />,
    analytics: <AnalyticsPage toast={setToast} />,
    notifications: (
      <NotificationsPage
        data={notifications}
        setData={setNotifications}
        setPage={safeSetPage}
        toast={setToast}
      />
    ),
    settings: (
      <SettingsPage
        profile={{
          ...profile,
          name: account.name,
          email: account.email,
          phone: account.phone,
          cooperative:
            role === "Buyer"
              ? account.organization || "Independent buyer"
              : role === "Farmer"
                ? cooperativeName(farmerRecord?.cooperativeId)
                : cooperativeName(account.cooperativeId),
        }}
        setProfile={(updated: RecordItem) => {
          setProfile(updated);
          setAccounts(
            accounts.map((item) =>
              item.id === account.id
                ? {
                    ...item,
                    name: String(updated.name),
                    email: String(updated.email),
                    phone: String(updated.phone),
                  }
                : item,
            ),
          );
        }}
        prefs={prefs}
        setPrefs={setPrefs}
        role={role}
        logout={() => setSessionId(null)}
        toast={setToast}
      />
    ),
  }[page];

  return (
    <div className="app-shell">
      <Sidebar
        page={page}
        role={role}
        unread={unread}
        open={sidebar}
        setPage={safeSetPage}
        close={() => setSidebar(false)}
        logout={() => {
          setSessionId(null);
          setPage("dashboard");
        }}
      />
      <div className="workspace">
        <Topbar
          role={role}
          profile={{ name: account.name }}
          unread={unread}
          search={search}
          setSearch={setSearch}
          toggle={() => setSidebar(true)}
          setPage={safeSetPage}
          cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)}
        />
        <main className="content">{content}</main>
      </div>
      {modal && <Modal state={modal} onClose={() => setModal(null)} onSave={saveModal} />}
      {toast && (
        <div className="toast">
          <span>
            <Icon name="check" size={16} />
          </span>
          {toast}
        </div>
      )}
    </div>
  );
}
