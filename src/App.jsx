import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Queue from './pages/Queue';
import Simulation from './pages/Simulation';
import MG1 from './components/MG1';
import MGS from './components/MGS';
import MM1 from './components/MM1';
import MMS from './components/MMS';
import GG1 from './components/GG1';
import GGS from './components/GGS';
import MGSimulate from './simulate/MGSimulate'
import MMS_without from './simulate/MMS_without'
import MG_Exp_uni from './simulate/MG_Exp_uni'
import MG_Exp_norm from './simulate/MG_Exp_norm'
import GGS_without from './simulate/GGS_without';
import GG_uni_uni from './simulate/GG_uni_uni'
import GG_uni_norm from './simulate/GG_uni_norm'
import GG_norm_norm from './simulate/GG_norm_norm'
import GG_norm_uni from './simulate/GG_norm_uni'
import MMS_without_poisson_exp from './simulate/MMS_without_poisson_exp'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/queue" element={<Queue />} />
        <Route path="/simulation" element={<Simulation />} />
        <Route path='/mm1' element={<MM1 />} />
        <Route path='/mms' element={<MMS />} />
        <Route path='/mg1' element={<MG1 />} />
        <Route path='/mgs' element={<MGS />} />
        <Route path='/gg1' element={<GG1 />} />
        <Route path='/ggs' element={<GGS />} />
        <Route path='/mmSimulate' element={<MMS_without />} />
        <Route path="/mgSimulate" element={<MGSimulate />} />
        <Route path="/MMS_without" element={<MMS_without />} />
        <Route path="/MG" element={<MGSimulate />} />
        <Route path="/MG_Exp_uni" element={<MG_Exp_uni />} />
        <Route path="/MG_Exp_norm" element={<MG_Exp_norm />} />
        <Route path="/GG" element={<GGS_without />} />
        <Route path="/GGS_without" element={<GGS_without />} />
        <Route path="/GG_uni_uni" element={<GG_uni_uni />} />
        <Route path="/GG_uni_norm" element={<GG_uni_norm />} />
        <Route path="/GG_norm_norm" element={<GG_norm_norm />} />
        <Route path="/GG_norm_uni" element={<GG_norm_uni />} />
        <Route path="/MMS_without_poisson_exp" element={<MMS_without_poisson_exp />} />

      </Routes>
    </Router>
  );
}

export default App;



// // home -> proj heading name and seatno. user option quwuing ye simulation
// // route to queue = user option which queue => route to new 
// // route to simualtion
