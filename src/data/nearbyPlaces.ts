export type NearbyPlace = {
  name: string;
  type: string;
  address: string;
  category: "Coffee" | "Food" | "Parks" | "Work spots" | "Health";
};

export const NEARBY_PLACES: NearbyPlace[] = [
  { name: "Maestro Coffee House", type: "Coffee shop", address: "2069 Arena Blvd", category: "Coffee" },
  { name: "68th Street Cafe", type: "Vietnamese cafe", address: "4261 Truxel Rd", category: "Coffee" },
  { name: "Bella Bru Cafe", type: "Cafe and breakfast", address: "4680 Natomas Blvd", category: "Coffee" },
  { name: "Fukumi Ramen", type: "Ramen", address: "4630 Natomas Blvd", category: "Food" },
  { name: "El Tito Modern Kitchen", type: "Mexican", address: "2960 Del Paso Rd", category: "Food" },
  { name: "charQterie", type: "Wine bar and charcuterie", address: "4112 E Commerce Way", category: "Food" },
  { name: "North Natomas Regional Park", type: "Park and trails", address: "4989 Natomas Blvd", category: "Parks" },
  { name: "Valley Oak Park", type: "Park and dog park", address: "2780 Mabry Dr", category: "Parks" },
  { name: "Northborough Park", type: "Neighborhood park", address: "2300 Club Center Dr", category: "Parks" },
  { name: "North Natomas Library", type: "Library with quiet rooms", address: "4660 Via Ingoglia St", category: "Work spots" },
  { name: "Maestro Coffee House", type: "Cafe with fast wifi", address: "2069 Arena Blvd", category: "Work spots" },
  { name: "Sutter Walk In Care", type: "Walk in clinic", address: "2860 Del Paso Rd", category: "Health" },
  { name: "Carbon Health Urgent Care Natomas", type: "Urgent care", address: "4112 E Commerce Way", category: "Health" },
  { name: "Natomas Pharmacy", type: "Pharmacy", address: "4321 Truxel Rd", category: "Health" },
];
