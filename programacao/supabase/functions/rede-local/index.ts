// A "MESMA REDE" das salas do multiplayer (Parte 45): devolve um resumo (hash) do endereço público de internet de quem
// pergunta, para listar as salas abertas na mesma casa, como a LAN do Minecraft. Nunca devolve nem guarda o IP.
// - O resumo é um HMAC-SHA256 com uma chave que só existe no servidor (a chave de serviço do próprio Supabase, que nunca
//   vai para o jogo) e com o dia: não dá para descobrir o IP a partir dele, e ele muda todo dia.
// - IPv6: conta só o começo do endereço (/64), que é o mesmo para todos os aparelhos de uma casa.
// - Só para quem está logado (verify_jwt): a partida online é só com conta.
import 'jsr:@supabase/functions-js/edge-runtime.d.ts'

const cabecalhos = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
  'Content-Type': 'application/json',
}

const responder = (corpo: unknown) => new Response(JSON.stringify(corpo), { headers: cabecalhos })

function ipDaRequisicao(req: Request): string {
  const direto = req.headers.get('cf-connecting-ip') ?? req.headers.get('x-real-ip')
  if (direto) return direto.trim()
  return (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim()
}

async function resumo(chave: string, texto: string): Promise<string> {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(chave), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const assinatura = new Uint8Array(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(texto)))
  return [...assinatura.slice(0, 10)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cabecalhos })
  const chave = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  const ip = ipDaRequisicao(req)
  if (!ip || !chave) return responder({ rede: null })
  const base = ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip
  const dia = new Date().toISOString().slice(0, 10)
  return responder({ rede: await resumo(chave, `${dia}|${base}`) })
})
