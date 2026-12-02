// Cliente HTTP usado por todas as telas para falar com a API
import axios from "axios";

// Em desenvolvimento, "/api" passa pelo proxy do Vite até a porta 3333
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  headers: {
    "Content-Type": "application/json",
  },
});
