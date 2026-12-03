import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import Home from './Pages/Home/Home.jsx'
import Register from './Pages/Register/Register.jsx';
import Show from './Pages/Show/show.jsx';
import Update from './Pages/Update/update.jsx';
import Delete from './Pages/Delete/Delete.jsx';


createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
    <Route path='/' element={<App />} />
    <Route path='/home' element={<Home />} />
    <Route path='/Register' element={<Register />} />
    <Route path='/Show' element={<Show />}/>
    <Route path='/Update' element={<Update />}/>
    <Route path='/Delete' element={<Delete />}/>
    </Routes>
  </BrowserRouter>
)
