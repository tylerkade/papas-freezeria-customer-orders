export interface Customer {
  gender: "male" | "female";
  headwear: boolean;
  skin_colour: "light" | "dark";
  glasses: boolean;
  facial_hair: boolean;
}

export type FilterKey = keyof Customer;
export type FilterValue = Customer[FilterKey];

export interface CustomerCardProps {
  name: string;
  onSelect: (name: string) => void;
}
