export const UFS = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA',
  'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
];

export const enderecoVazio = () => ({ cep: '', rua: '', numero: '', bairro: '', cidade: '', estado: '' });

/**
 * Auditorias antigas guardavam o endereço como texto livre.
 * Nesse caso o texto vai para "rua", para não perder a informação.
 */
export function normalizarEndereco(e) {
  if (e && typeof e === 'object') return { ...enderecoVazio(), ...e };
  if (typeof e === 'string' && e.trim()) return { ...enderecoVazio(), rua: e };
  return enderecoVazio();
}

export function mascaraCep(v) {
  const d = String(v).replace(/\D/g, '').slice(0, 8);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
}

/** "Rua X, 123 - Bairro, Cidade - UF, CEP 00000-000" (omite as partes vazias). */
export function formatarEndereco(e) {
  const { cep, rua, numero, bairro, cidade, estado } = normalizarEndereco(e);
  const ruaNum = [rua, numero].filter(Boolean).join(', ');
  const ruaBairro = [ruaNum, bairro].filter(Boolean).join(' - ');
  const cidadeUf = [cidade, estado].filter(Boolean).join(' - ');
  return [ruaBairro, cidadeUf, cep && `CEP ${cep}`].filter(Boolean).join(', ');
}

async function viaCep(digitos) {
  const r = await fetch(`https://viacep.com.br/ws/${digitos}/json/`);
  if (!r.ok) throw new Error('falha');
  const j = await r.json();
  if (j.erro) return null;
  return { rua: j.logradouro || '', bairro: j.bairro || '', cidade: j.localidade || '', estado: j.uf || '' };
}

async function brasilApi(digitos) {
  const r = await fetch(`https://brasilapi.com.br/api/cep/v1/${digitos}`);
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('falha');
  const j = await r.json();
  return { rua: j.street || '', bairro: j.neighborhood || '', cidade: j.city || '', estado: j.state || '' };
}

/**
 * Busca o CEP (ViaCEP, com BrasilAPI como reserva).
 * Retorna os campos encontrados, null se o CEP não existe, ou lança erro se nenhum serviço respondeu.
 */
export async function buscarCep(cep) {
  const digitos = String(cep).replace(/\D/g, '');
  if (digitos.length !== 8) return null;
  try {
    return await viaCep(digitos);
  } catch {
    return await brasilApi(digitos);
  }
}
