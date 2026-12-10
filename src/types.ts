export interface Row {
  id: string;
  title: string; // 書名
  loc: string; // 地點
  sn: string; // 索書號
}
export type Field =
  | "title"
  | "sn"
