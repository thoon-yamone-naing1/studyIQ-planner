import { BrowserRouter, Route, Routes } from "react-router-dom";
import MainComponent from "./component/MainComponent";
import StudyListComponent from "./component/studyTaskComponent/StudyListComponent";
import LoginComponent from "./component/LoginComponent";
import type { ReactNode } from "react";
import { isAdmin, isLoggedIn, isUser } from "./service/AuthService";
import ReactionClickGame from "./component/gameComponent/ReactionClickGame";
import CreateStudyTaskComponent from "./component/studyTaskComponent/CreateStudyTaskComponent";
import RegisterComponent from "./component/RegisterComponent";
import GameDashboardComponent from "./component/gameComponent/GameDashboardComponent";
import MemoryMatchGame from "./component/gameComponent/MemoryMatchGame";
import StroopTestGame from "./component/gameComponent/StroopTestGame";
import SequenceGame from "./component/gameComponent/SequenceGame";
import PathFinderGame from "./component/gameComponent/PathFinderGame";
import CatchingMoneyGame from "./component/gameComponent/CatchingMoneyGame";
import ProgressComponent from "./component/ProgressComponent";
import ScheduleComponent from "./component/ScheduleComponent";
import SudokuGame from "./component/gameComponent/SudokuGame";

const AuthGuard = ({children} : {children: ReactNode}) => {
    if(!isLoggedIn())
    {
      return <LoginComponent/>
    }
    else if(isUser() || isAdmin())
    {
      return <>{children}</>;
    }

  }

export default function App() {

  
  return (
    <BrowserRouter>
      
      <Routes>
  
        {/* Layout Route */}
        <Route path="/" element={
          <AuthGuard>
            <MainComponent />
          </AuthGuard>
        }>
          <Route path="/study-tasks" element={<StudyListComponent />} />
          <Route path="/create-task" element={<CreateStudyTaskComponent />} />

          <Route path="/progress" element={<ProgressComponent />} />
          <Route path="/schedule" element={<ScheduleComponent />} />
          

          // {/* Games */}
          <Route path="/games" element={<GameDashboardComponent />} />
          
          <Route path="games/reaction-click" element={<ReactionClickGame />} />
          <Route path="games/memory-match" element={<MemoryMatchGame />} />
          <Route path="games/stroop-test" element={<StroopTestGame />} />
          <Route path="games/sequence-game" element={<SequenceGame />} />
          <Route path="games/catching-game" element={<CatchingMoneyGame />} />
          <Route path="games/path-finder" element={<PathFinderGame />} />
          <Route path="games/sudoku" element={<SudokuGame />} />
          
          
        </Route>

        <Route path="/register" element={<RegisterComponent />} />
        <Route path="/login" element={<LoginComponent />} />

      </Routes>

      
    </BrowserRouter>
  );
}