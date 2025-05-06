import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { ComputerManagement } from '@/components/computer-management';
import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';

export default function Home() {
  const { user, session, logout } = useAuth();
  const navigate = useNavigate();


  useEffect(() => {
    // Redirigir al login si no está autenticado
    if (!session) {
      navigate('/login');
    }
  }, [session, navigate]);

  // No mostrar nada mientras se verifica la autenticación
  if (!session) {
    return null;
  }

  return (
    <main className='container mx-auto py-6 px-4'>
      <div className='flex justify-between items-center mb-6'>
        <div className='px-4 py-1 bg-slate-500 rounded-md bg-gradient-to-r from-cyan-200 to-blue-200'>
          <h1 className='text-2xl font-bold w-fit'>labadmin</h1>
        </div>
        <div className='flex space-x-2 items-center font-medium'>
          <span>Hola, {user?.name.split(" ")[0]}</span>
          <Button variant='outline' size='sm' onClick={logout}>
            <LogOut className='h-4 w-4 mr-2' />
            Salir
          </Button>
        </div>
      </div>
      <ComputerManagement />
    </main>
  );
}