
import { createRoot } from 'react-dom/client'
import { Route, createBrowserRouter, createRoutesFromElements } from 'react-router';
import './index.css'

import { RouterProvider } from 'react-router/dom';


import About from './body/About.tsx';
import { AuthProvider } from './context/AuthContext.tsx'
import AuthPage from './Auth/Auth.tsx';
import History from './body/History.tsx';
import Home from './body/Home.tsx';
import How from './body/How.tsx';
import Navbar from './header/navbar.tsx';
import GuestRoute from './components/GuestRoute.tsx';
import ProtectedRoute from './components/ProtectedRoute.tsx';
import App from './App.tsx';
import { QueryClientProvider , QueryClient } from '@tanstack/react-query';
import Result from './body/result.tsx';

const queryclient = new QueryClient();
const router = createBrowserRouter(
  createRoutesFromElements(
    <>
    <Route path='/' element={<App></App>}>
    <Route path='/' element={<Home></Home>}></Route>
    <Route path="how" element={<How />} />
    <Route path='/about' element={<About></About>} />
    <Route element={<GuestRoute />}>
        <Route path="signin" element={<AuthPage mode="signin" />} />
        <Route path="signup" element={<AuthPage mode="signup" />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="result" element={<Result />} />
      <Route path="history" element={<History />} />
      </Route>
      

    </Route>
  

    
    </>
  )
)
createRoot(document.getElementById('root')!).render(


  <QueryClientProvider client={queryclient}>
    <AuthProvider>
    <RouterProvider router={router}></RouterProvider>
    </AuthProvider>
  </QueryClientProvider>
  
    
)
