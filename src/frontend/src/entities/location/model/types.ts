export interface ILocationResponse {
  id: number;
  address: string;
  is_active: boolean;
  room: number;
}

export interface ICreateLocationData {
  address: string;
  is_active: boolean;
  room: number;
}

export type IUpdateLocationData = Partial<ICreateLocationData>;
