import axios from "axios";
import type { UserDto } from "../model/UserDto";

const USER_API_URL = "http://localhost:8080/api/users";

/**
 * Tactical Uplink: Retrieves the full user profile including 
 * identity, calculated status, and all linked missions/logs.
 */
export const getUserProfile = (userId: number) => 
    axios.get<UserDto>(`${USER_API_URL}/${userId}`);

