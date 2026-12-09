export const naira = (n: number) => '₦' + n.toLocaleString('en-US');

export type Activity = { id: string | number; title: string; date: string; amount: number };
