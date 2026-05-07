/*
{
"completed": false,
"createdAt": "2026-03-26T22:46:56.665644",
"deadline": "2026-03-30T06:30:00",
"description": "I have to study N1 Kanji.",
"id": 1,
"startDate": "2026-03-26T03:30:00",
"subject": "Japanese",
"title": "N1"
}
*/

export interface StudyTaskDto
{
    id: number;
    title: string;
    subject: string;
    description: string;
    startDate: string;
    deadline: string;
    completed: boolean;
    totalTasksCompleted: number;
}