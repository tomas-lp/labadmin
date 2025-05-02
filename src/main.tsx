import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import Home from './Home.tsx'
import Login from './Login.tsx'
import { BrowserRouter, Routes, Route } from "react-router";
import { AuthProvider } from "./contexts/authContext";
import { Toaster } from "@/components/ui/sonner"

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
          </Routes>
        </AuthProvider>
      <Toaster richColors/>
    </BrowserRouter>
  </StrictMode>
)
