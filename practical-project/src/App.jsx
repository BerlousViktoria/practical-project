import Navbar from "./components/Navbar";
import {Routes, Route} from 'react-router-dom';
import ReportsPage from './pages/ReportsPage';
import ProfilePage from './pages/ProfilePage';
import Dashboard from './pages/Dashboard';
import AddEmployee from './pages/AddEmployee';

export default function App() {
  return (
    <>
     <div className="screen-wrap">
        <Navbar/>
        <Routes>
          <Route path='/' element={<ProfilePage/>}></Route>
          <Route path='/reports' element={<ReportsPage/>}></Route>
          <Route path='/add' element={<AddEmployee/>}></Route>
          <Route path='/dashboard' element={<Dashboard/>}></Route>
        </Routes>
     </div>
    </>
  );
}