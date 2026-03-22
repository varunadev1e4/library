import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header  from './Header';
export default function AppLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <div className="app-layout">
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen}/>
      <div className="app-content">
        <Header onMenuClick={()=>setMobileOpen(true)}/>
        <main className="page-main animate-fade-in"><Outlet/></main>
      </div>
    </div>
  );
}
