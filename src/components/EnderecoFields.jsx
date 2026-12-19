import { useRef, useState } from 'react';
import { Loader2, Search } from 'lucide-react';
import { Field, TextField, SelectField } from './Fields.jsx';
import { UFS, buscarCep, mascaraCep, normalizarEndereco } from '../utils/endereco.js';

const MENSAGENS = {
  buscando: 'Buscando CEP...',
  'nao-encontrado': 'CEP não encontrado. Preencha os campos manualmente.',
  erro: 'Não foi possível consultar o CEP agora. Preencha os campos manualmente.',
};

/** Campos de endereço (CEP, rua, número, bairro, cidade, estado) com busca automática pelo CEP. */
export default function EnderecoFields({ label = 'Endereço', value, onChange }) {
  const end = normalizarEndereco(value);
  const [status, setStatus] = useState('');
  const ultimaBusca = useRef('');
  const numeroRef = useRef(null);

  const set = (campo) => (v) => onChange({ [campo]: v });

  const pesquisar = async (cep) => {
    const digitos = cep.replace(/\D/g, '');
    if (digitos.length !== 8) return;
    ultimaBusca.current = digitos;
    setStatus('buscando');
    try {
      const achado = await buscarCep(digitos);
      if (ultimaBusca.current !== digitos) return; // o CEP mudou durante a busca
      if (!achado) {
        setStatus('nao-encontrado');
        return;
      }
      // Só sobrescreve com o que o serviço devolveu (CEPs gerais de cidade não trazem rua/bairro).
      const patch = Object.fromEntries(Object.entries(achado).filter(([, v]) => v));
      onChange(patch);
      setStatus('');
      numeroRef.current?.focus();
    } catch {
      if (ultimaBusca.current === digitos) setStatus('erro');
    }
  };

  const alterarCep = (v) => {
    const cep = mascaraCep(v);
    onChange({ cep });
    if (cep.replace(/\D/g, '').length === 8) pesquisar(cep);
    else {
      ultimaBusca.current = '';
      setStatus('');
    }
  };

  return (
    <div className="address-group">
      <span className="address-title">{label}</span>
      <div className="grid grid-endereco nested">
        <Field label="CEP">
          <div className="input-group">
            <input
              className="input"
              type="text"
              inputMode="numeric"
              placeholder="00000-000"
              value={end.cep}
              onChange={(e) => alterarCep(e.target.value)}
            />
            <button
              type="button"
              className="icon-btn"
              title="Buscar CEP"
              disabled={status === 'buscando'}
              onClick={() => pesquisar(end.cep)}
            >
              {status === 'buscando' ? <Loader2 size={18} className="spin" /> : <Search size={18} />}
            </button>
          </div>
        </Field>
        <TextField label="Rua" value={end.rua} onChange={set('rua')} placeholder="Logradouro" />
        <Field label="Número">
          <input
            ref={numeroRef}
            className="input"
            type="text"
            value={end.numero}
            placeholder="Nº"
            onChange={(e) => set('numero')(e.target.value)}
          />
        </Field>
      </div>
      {status && <p className={`field-msg ${status === 'buscando' ? '' : 'is-warning'}`}>{MENSAGENS[status]}</p>}
      <div className="grid grid-3 nested">
        <TextField label="Bairro" value={end.bairro} onChange={set('bairro')} />
        <TextField label="Cidade" value={end.cidade} onChange={set('cidade')} />
        <SelectField label="Estado" value={end.estado} onChange={set('estado')} options={UFS} />
      </div>
    </div>
  );
}
