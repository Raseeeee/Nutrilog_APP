import LoginForm from './LoginForm'
import { mailTo } from './HelpPanel'

export default function LoginScreen({ hasLocalData, onGuest }) {
  return (
    <div className="absolute inset-0 scroller fade-in">
      <div className="min-h-full flex flex-col px-6 pt-[calc(env(safe-area-inset-top)+24px)] pb-[calc(env(safe-area-inset-bottom)+16px)]">
        <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
          <img src="/icon.svg" alt="" width="96" height="96" className="rounded-[22px] mb-6" />
          <h1 className="text-[36px] leading-none font-bold tracking-tight">Kiloplato</h1>
          <p className="text-[18px] text-muted mt-3 max-w-[17rem]">Apunta lo que comes con una foto, un código o el buscador.</p>
        </div>

        {hasLocalData && (
          <p className="text-[14px] text-brandink bg-brandsoft rounded-2xl px-4 py-3 mb-4 text-center">Lo que ya tienes apuntado en este dispositivo se añadirá a tu cuenta.</p>
        )}
        <LoginForm />

        <button onClick={onGuest} className="mt-3 min-h-[44px] text-[16px] font-medium text-brand active:opacity-50">Continuar como invitado</button>
        <p className="text-[13px] text-muted text-center">Sin cuenta, tus datos se quedan solo en este dispositivo y no podrás analizar fotos con IA.</p>
        <p className="text-[13px] text-muted text-center mt-4">
          <a href="/privacidad.html" target="_blank" rel="noreferrer" className="underline p-2">Privacidad</a>·
          <a href={mailTo('No puedo entrar en Kiloplato')} className="underline p-2">¿Problemas para entrar?</a>
        </p>
      </div>
    </div>
  )
}
