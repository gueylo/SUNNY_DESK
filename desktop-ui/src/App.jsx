import React from 'react';
import { BrowserRouter as Router, Routes, Route, HashRouter } from 'react-router-dom';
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
import GenreProfile from './pages/GenreProfile';
import Library from './pages/Library';
import Downloads from './pages/Downloads';
import Settings from './pages/Settings';
import LyricsView from './pages/LyricsView';
import Queue from './pages/Queue';
import MiniPlayer from './pages/MiniPlayer';
import { PlayerProvider } from './context/PlayerContext';
import { ThemeProvider } from './context/ThemeContext';

function App() {
  const isMini = window.location.hash.includes('/mini') || window.location.pathname.includes('/mini');

  if (isMini) {
    return (
      <ThemeProvider>
        <MiniPlayer />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <PlayerProvider>
        <HashRouter>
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
                  <Route path="/genre/:name" element={<GenreProfile />} />
                  <Route path="/recent" element={<Library />} />
                  <Route path="/downloads" element={<Downloads />} />
                  <Route path="/search" element={<Search />} />
                  <Route path="/settings" element={<Settings />} />
                  <Route path="/lyrics" element={<LyricsView />} />
                  <Route path="/queue" element={<Queue />} />
                  <Route path="*" element={<Home />} />
                </Routes>
              </div>
              <div className="content-right">
                <FollowingSidebar />
              </div>
            </div>
            <Player />
          </div>
        </HashRouter>
      </PlayerProvider>
    </ThemeProvider>
  );
}

export default App;
