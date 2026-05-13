export type Product = {
  id: string;
  name: string;
  description: string;
  priceEth: string;
  image: string;
  tag: string;
  trust: string;
};

export const products: Product[] = [
  {
    id: "escrow-001",
    name: "Premium Hardware Wallet",
    description: "Secure crypto storage with certified supply chain",
    priceEth: "0.38",
    image: "https://images.unsplash.com/photo-1639762681033-6461e9254ff0?w=800&h=800&fit=crop",
    tag: "Secure",
    trust: "Verified"
  },
  {
    id: "escrow-002",
    name: "Mesh WiFi Router",
    description: "Enterprise-grade connectivity with proof of delivery",
    priceEth: "1.12",
    image: "https://images.unsplash.com/photo-1621632878183-79fbb6b2e28f?w=800&h=800&fit=crop",
    tag: "Fast",
    trust: "Verified"
  },
  {
    id: "escrow-003",
    name: "Network Storage (NAS)",
    description: "Reliable backup solution with tracking",
    priceEth: "0.84",
    image: "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=800&h=800&fit=crop",
    tag: "Storage",
    trust: "Verified"
  },
  {
    id: "escrow-004",
    name: "Wireless Headphones",
    description: "Premium audio with instant delivery",
    priceEth: "0.12",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&h=800&fit=crop",
    tag: "Audio",
    trust: "Verified"
  },
  {
    id: "escrow-005",
    name: "USB-C Hub",
    description: "Multi-port connectivity with same-day shipping",
    priceEth: "0.05",
    image: "https://images.unsplash.com/photo-1625948515291-69613efd103f?w=800&h=800&fit=crop",
    tag: "Accessories",
    trust: "Verified"
  },
  {
    id: "escrow-006",
    name: "Mechanical Keyboard",
    description: "Professional typing experience, tracked delivery",
    priceEth: "0.15",
    image: "https://images.unsplash.com/photo-1587829191301-41cecfc60368?w=800&h=800&fit=crop",
    tag: "Peripherals",
    trust: "Verified"
  },
  {
    id: "escrow-007",
    name: "4K Webcam",
    description: "Crystal clear video for professionals",
    priceEth: "0.22",
    image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=800&h=800&fit=crop",
    tag: "Video",
    trust: "Verified"
  },
  {
    id: "escrow-008",
    name: "Portable SSD",
    description: "Fast storage that goes anywhere",
    priceEth: "0.28",
    image: "https://images.unsplash.com/photo-1527430253228-e93688616381?w=800&h=800&fit=crop",
    tag: "Storage",
    trust: "Verified"
  }
];

export function getProductById(id: string) {
  return products.find((product) => product.id === id);
}
