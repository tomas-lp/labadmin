import { LoginForm } from "@/components/login-form"

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold">Gestión de Laboratorio de Computación</h1>
          <p className="text-gray-500 mt-2">Sistema de administración de equipos y programas</p>
        </div>
        <LoginForm />
      </div>
    </div>
  )
}
