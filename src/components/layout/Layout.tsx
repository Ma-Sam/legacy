import { Outlet } from 'react-router-dom';
import { RouteExperience } from '../../experience/RouteExperience';
import Navbar from './Navbar';
import Footer from './Footer';

export default function Layout() {
  return <div className="legacy-layout min-h-screen flex flex-col bg-white">
    <a className="skip-link" href="#main-content">Skip to content</a>
    <Navbar />
    <RouteExperience><Outlet /></RouteExperience>
    <Footer />
  </div>;
}
