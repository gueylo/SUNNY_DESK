import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './App.css';
import Sidebar from './components/Sidebar';
import TopNav from './components/TopNav';
import Player from './components/Player';
import FollowingSidebar from './components/FollowingSidebar';
import Home from './pages/Home';
import Search from './pages/Search';
import Favorites from './pages/Favorites';
import Artists from './pages/Artists';
import ArtistProfile from './pages/ArtistProfile';
import AlbumProfile from './pages/AlbumProfile';
import Genres from './pages/Genres';
import Library from './pages/Library';
import Settings from './pages/Settings';
import { PlayerProvider } from './context/PlayerContext';
import { ThemeProvider } from './context/ThemeContext';

function App() {
  return (
    <ThemeProvider>
      <PlayerProvider>
        <BrowserRouter>
          <div className="app-container">
            <div className="main-layout-top">
              <Sidebar />
              <div className="main-content">
                <TopNav />
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/favorites" element={<Favorites />} />
                  <Route path="/artists" element={<Artists />} />
                  <Route path="/artist/:id" element={<ArtistProfile />} />
                  <Route path="/album/:id" element={<AlbumProfile />} />
                  <Route path="/genres" element={<Genres />} />
                  <Route path="/recent" element={<Library />} />
                  <Route path="/search" element={<Search />} />
                  <Route path="/settings" element={<Settings />} />
                  <Route path="*" element={<Home />} />
                </Routes>
              </div>
              <div className="content-right">
                <FollowingSidebar />
              </div>
            </div>
            <Player />
          </div>
        </BrowserRouter>
      </PlayerProvider>
    </ThemeProvider>
  );
}

export default App;
