import { apiFetch } from "./client";
import { PlacedBuilding } from "../types";

export const cityApi = {
  getCityData: () =>
    apiFetch<{ buildings: PlacedBuilding[]; meId: string; meLogin: string | null }>("/city/data"),
};
