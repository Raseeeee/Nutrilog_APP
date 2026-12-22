import LoginForm from './LoginForm'
import { mailTo } from './HelpPanel'

export default function LoginScreen({ hasLocalData, onGuest }) {
  return (
    <div className="min-h-screen bg-[#F7F5F0] flex items-center justify-center px-5 py-10">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🥗</div>
          <h1 className="font-serif text-4xl text-[#1C1C1A] tracking-tight">NutriLog</h1>
          <p className="text-sm text-[#888780] mt-2">Entra o crea tu cuenta para guardar tu diario y tenerlo en todos tus dispositivos.</p>
        </div>

        {hasLocalData && (
          <p className="text-xs text-[#3B6D11] bg-[#EAF3DE] rounded-xl px-4 py-2.5 mb-4 text-center">
            Lo que ya tienes apuntado en este dispositivo se añadirá a tu cuenta.
          </p>
        )}

        <LoginForm />

        <div className="text-center mt-8">
          <button onClick={onGuest} className="text-xs text-[#888780] underline hover:text-[#1C1C1A] p-2">
            Continuar como invitado
          </button>
          <p className="text-[11px] text-[#888780]">
            Sin cuenta, tus datos se quedan solo en este dispositivo y no podrás analizar fotos con IA.
          </p>
          <a href={mailTo('No puedo entrar en NutriLog')} className="inline-block text-[11px] text-[#888780] underline mt-4 p-2">
            ¿Problemas para entrar? Escríbenos
          </a>
        </div>
      </div>
    </div>
  )
}
