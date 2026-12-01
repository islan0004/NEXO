import { useState, type FormEvent } from 'react'
import { usePerfil } from '../lib/perfil'
import { useStore } from '../lib/store'
import { abrirWhatsApp } from '../lib/mensagens'
import { traduzErro } from '../lib/supabase'
import { Alert, Button, Field } from './ui'

/** Novidade avisada uma vez por usuário (guardada em profiles.tour.news). */
export const NOVIDADE_SUPORTE = 'suporte-whatsapp-2026-11'

export function useSuporte() {
  const { current, assinatura } = useStore()
  const numero = assinatura?.support_whatsapp ?? null
  const link = numero ? abrirWhatsApp(`Olá! Aqui é da ${current?.name ?? 'minha loja'}. Preciso de ajuda com o Komando.`, numero) : null
  return { link }
}

function IconeWhatsApp({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 2s.8 2.3.9 2.5c.1.2 1.6 2.5 4 3.5 1.5.6 2.1.7 2.8.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
    </svg>
  )
}

/** Balão "Novidade": aponta para o botão de suporte. */
function Balao({ onOk, lado }: { onOk: () => void; lado: 'baixo' | 'direita' }) {
  const pos = lado === 'baixo' ? 'right-0 top-full mt-3' : 'left-full top-1/2 ml-3 -translate-y-1/2'
  const seta = lado === 'baixo' ? 'right-4 -top-1.5' : '-left-1.5 top-1/2 -translate-y-1/2'
  return (
    <div role="dialog" className={`absolute z-50 w-64 rounded-2xl bg-brand-800 p-4 text-left text-white shadow-2xl ${pos}`}>
      <span className={`absolute h-3 w-3 rotate-45 bg-brand-800 ${seta}`} />
      <div className="text-xs font-semibold uppercase tracking-wide text-brand-200">Novidade</div>
      <div className="mt-1 text-sm font-medium">Agora tem botão de suporte! 💬</div>
      <p className="mt-1 text-sm text-brand-100">Toque aqui para falar direto comigo no WhatsApp quando tiver dúvida ou precisar de ajuda.</p>
      <button onClick={onOk} className="mt-3 rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-brand-800 hover:bg-brand-50">Entendi</button>
    </div>
  )
}

function useNovidade() {
  const { perfil, setTour } = usePerfil()
  const vista = !!perfil?.tour?.news?.includes(NOVIDADE_SUPORTE)
  const mostrar = !!perfil && !!perfil.onboarding_completed_at && !!perfil.whatsapp && !vista
  const marcar = () => perfil && setTour({ ...perfil.tour, news: [...(perfil.tour?.news ?? []), NOVIDADE_SUPORTE] })
  return { mostrar, marcar }
}

/** Botão do topo (celular): ícone verde do WhatsApp. */
export function SuporteTopo() {
  const { link } = useSuporte()
  const { mostrar, marcar } = useNovidade()
  if (!link) return null
  return (
    <span className="relative md:hidden">
      <a href={link} target="_blank" rel="noreferrer" onClick={() => mostrar && marcar()} aria-label="Suporte no WhatsApp"
        className={`grid h-9 w-9 place-items-center rounded-full bg-[#25D366] text-white shadow-sm active:scale-95 ${mostrar ? 'ring-4 ring-[#25D366]/30' : ''}`}>
        <IconeWhatsApp />
      </a>
      {mostrar && <Balao lado="baixo" onOk={marcar} />}
    </span>
  )
}

/** Item do menu lateral. */
export function SuporteMenu({ desktop }: { desktop?: boolean }) {
  const { link } = useSuporte()
  const { mostrar, marcar } = useNovidade()
  if (!link) return null
  return (
    <span className="relative block">
      <a href={link} target="_blank" rel="noreferrer" onClick={() => mostrar && marcar()}
        className="flex items-center gap-2 rounded-xl bg-[#25D366]/10 px-3 py-2.5 text-sm font-semibold text-[#128C4B] hover:bg-[#25D366]/20">
        <IconeWhatsApp className="h-5 w-5 text-[#25D366]" /> Suporte no WhatsApp
      </a>
      {desktop && mostrar && <span className="hidden md:block"><Balao lado="direita" onOk={marcar} /></span>}
    </span>
  )
}

/** Tela obrigatória: dono da loja informa o WhatsApp. */
export function WhatsAppObrigatorio() {
  const { perfil, setWhatsapp } = usePerfil()
  const { current, isAdmin } = useStore()
  const [num, setNum] = useState('')
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)
  if (!perfil || perfil.whatsapp || isAdmin || current?.role !== 'owner') return null

  async function salvar(e: FormEvent) {
    e.preventDefault(); setErro('')
    let d = num.replace(/\D/g, '')
    if (d.startsWith('55') && d.length >= 12) d = d.slice(2)
    if (d.length !== 10 && d.length !== 11) return setErro('Digite o número com DDD. Ex.: (82) 99999-9999')
    setSalvando(true)
    const { error } = await setWhatsapp(d)
    setSalvando(false)
    if (error) setErro(traduzErro(error))
  }

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-ink/50 p-4">
      <form onSubmit={salvar} className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-6 shadow-2xl">
        <div className="grid h-12 w-12 place-items-center rounded-full bg-[#25D366] text-white"><IconeWhatsApp className="h-7 w-7" /></div>
        <div>
          <h2 className="text-xl font-semibold">Qual é o seu WhatsApp?</h2>
          <p className="mt-1 text-sm text-muted">Para a gente te ajudar quando precisar e avisar sobre novidades do Komando. Não mandamos propaganda.</p>
        </div>
        {erro && <Alert>{erro}</Alert>}
        <Field label="WhatsApp com DDD" type="tel" inputMode="tel" autoComplete="tel" required autoFocus value={num}
          onChange={(e) => setNum(e.target.value)} placeholder="(82) 99999-9999" />
        <Button type="submit" loading={salvando} className="w-full py-3 text-base">Salvar e continuar</Button>
      </form>
    </div>
  )
}
