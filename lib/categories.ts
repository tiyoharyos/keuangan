export const CATEGORIES = {
  expense: ["Makan", "Transportasi", "Belanja", "Tagihan", "Hiburan", "Kesehatan", "Lainnya"],
  income: ["Gaji", "Proyek", "Bonus", "Lainnya"],
};

export type Draft = {
  id?: number;
  client_id?: string;
  type: "income" | "expense";
  amount: number;
  category: string;
  note: string;
  date: string;
};
