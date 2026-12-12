import Navbar from "./components/Navbar";
import {Routes, Route} from 'react-router-dom';
import {useState, useEffect } from 'react';

import ReportsPage from './pages/ReportsPage';
import ProfilePage from './pages/ProfilePage';
import Dashboard from './pages/Dashboard';
import AddEmployee from './pages/AddEmployee';

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('currentUser') || '';
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('currentUser', JSON.stringify(currentUser));
    } else{
      localStorage.removeItem('currentUser');
    }
  }, [currentUser]);

  return (
    <>
     <div className="screen-wrap">
        <Navbar currentUser={currentUser}/>
        <Routes>
          <Route path='/' element={<ProfilePage currentUser={currentUser} setCurrentUser={setCurrentUser} />}></Route>
          <Route path='/reports' element={<ReportsPage currentUser={currentUser} setCurrentUser={setCurrentUser} />}></Route>
          <Route path='/add' element={<AddEmployee currentUser={currentUser} setCurrentUser={setCurrentUser} />}></Route>
          <Route path='/dashboard' element={<Dashboard currentUser={currentUser} setCurrentUser={setCurrentUser} />}></Route>
        </Routes>
     </div>
    </>
  );
}