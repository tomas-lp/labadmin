import { LoginForm } from "./components/LoginForm";

export default function Login() {
    return (
      <div className='min-h-screen flex items-center justify-center bg-gray-50 p-4'>
        <div className='w-full max-w-md'>
          <div className='flex flex-col items-center mb-8'>
            <div className='px-4 py-1 bg-slate-500 rounded-md bg-gradient-to-r from-cyan-200 to-blue-200'>
              <h1 className='text-3xl font-bold w-fit'>labadmin</h1>
            </div>
            <p className='text-gray-500 mt-2 text-center'>
              Sistema de administración de equipos y programas
            </p>
          </div>
          <LoginForm />
        </div>
      </div>
    );
  }