import axios from "axios";
import { getToken } from "./AuthService"; 
import type { UserStatusDto } from "../model/UserStatusDto";
import type { GameStatsDto } from "../model/GameStatsDto";

const GAME_BACKEND_URL = "http://localhost:8080/api/games";

const getAuthConfig = () => ({
    headers: {
        Authorization: getToken() 
    }
});

// GET: Fetches the dashboard status
export const getUserStatus = (userId: string | number) =>
    axios.get<UserStatusDto>(`${GAME_BACKEND_URL}/status/${userId}`, getAuthConfig());  

// POST: Sends a full DTO (JSON body)
export const saveGameStats = (stats: GameStatsDto) =>
    axios.post(`${GAME_BACKEND_URL}`, stats, getAuthConfig());

// POST: Uses RequestParams (query string) - Added AuthConfig here!
export const recordGameResult = (userId: number | string, gameType: string, points: number, stars: number) => {
    return axios.post(`${GAME_BACKEND_URL}/record`, null, {
        ...getAuthConfig(), // Merging the headers
        params: { userId, gameType, points, stars }
    });
};