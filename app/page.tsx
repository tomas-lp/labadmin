'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ComputerManagement } from '@/components/computer-management';
import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';

export default function Home() {
  const { isAuthenticated, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Redirigir al login si no está autenticado
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  // No mostrar nada mientras se verifica la autenticación
  if (!isAuthenticated) {
    return null;
  }

  return (
    <main className='container mx-auto py-6 px-4'>
      <div className='flex justify-between items-center mb-6'>
        <div className='px-4 py-1 bg-slate-500 rounded-md bg-gradient-to-r from-cyan-200 to-blue-200'>
          <h1 className='text-2xl font-bold w-fit'>labadmin</h1>
        </div>
        <Button variant='outline' size='sm' onClick={logout}>
          <LogOut className='h-4 w-4 mr-2' />
          Cerrar Sesión
        </Button>
      </div>
      <ComputerManagement />
    </main>
  );
}
