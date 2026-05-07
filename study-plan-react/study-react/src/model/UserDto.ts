/*
private Long id;
    private String username;
    private String email;
    private UserStatusDto status;
    private List<StudyTaskDto> tasks; 
    private List<GameStatsDto> gameHistory;

*/

import type { GameStatsDto } from "./GameStatsDto";
import type { StudyTaskDto } from "./StudyTaskDto";
import type { UserStatusDto } from "./UserStatusDto";

export interface UserDto
{
    id: number;
    username: string;
    email: string;
    status: UserStatusDto;
    tasks: StudyTaskDto[];
    gameHistory: GameStatsDto[];

}