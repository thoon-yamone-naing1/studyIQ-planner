import axios from "axios";
import type { StudyTaskDto } from "../model/StudyTaskDto";
import { getToken } from "./AuthService";

axios.interceptors.request.use(
  function (config) {
    config.headers['Authorization'] =  getToken();
    return config;
  },
  function (error) {
    // Do something with request error
    return Promise.reject(error);
  }
);

const STUDY_LIST_BACKEND_URL = "http://localhost:8080/api/study-tasks";

export const getAllStudyLists = () => 
    axios.get<StudyTaskDto[]>(STUDY_LIST_BACKEND_URL);

export const changeCompleted = (id : number) =>
    axios.post<StudyTaskDto>(`${STUDY_LIST_BACKEND_URL}/completed/${id}`);

export const changeInProgress = (id : number) =>
    axios.post<StudyTaskDto>(`${STUDY_LIST_BACKEND_URL}/in-progress/${id}`);

export const createStudyTask = (studyTask: FormData) =>
    axios.post<string>(`${STUDY_LIST_BACKEND_URL}`, studyTask);

export const saveStudyTask = (studyTask: any, userId: number) =>
    axios.post<StudyTaskDto>(`${STUDY_LIST_BACKEND_URL}/user/${userId}`, studyTask);


export const updateStudyTask = (taskId: number, taskPayload: any) => {
    return axios.put(`${STUDY_LIST_BACKEND_URL}/${taskId}`, taskPayload);
};

export const deleteStudyTask = async (id: number) =>{
    return await axios.delete(`${STUDY_LIST_BACKEND_URL}/${id}`);
}
    
// Add this to your existing StudyListService.ts
export const getUserTasks = (userId: number) => 
    axios.get<StudyTaskDto[]>(`${STUDY_LIST_BACKEND_URL}/user/${userId}`);