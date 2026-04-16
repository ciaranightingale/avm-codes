import type { Opcode } from '../data/opcodes';
import type { CalcInputs, GasBreakdown } from '../gas';

type AddressingConstants = {
  base: number;
  indirect: number;
  relative: number;
};

type Props = {
  opcode: Opcode;
  inputs: CalcInputs;
  result: GasBreakdown;
  addressingConstants: AddressingConstants;
  onChange: (partial: Partial<CalcInputs>) => void;
};

export function OpcodePanel({ opcode, inputs, result, addressingConstants, onChange }: Props) {
  const maxOperands = Math.max(opcode.operands, 0);

  return (
    <div className="panel">
      <div className="panel-header">
        <h2>{opcode.name}</h2>
        <p className="subtitle">
          {opcode.group} · {opcode.operands} operand{opcode.operands === 1 ? '' : 's'}
        </p>
      </div>

      <section className="card">
        <h3>Base cost</h3>
        <div className="kv-grid">
          <KV label="L2 gas" value={opcode.baseL2} />
          <KV label="DA gas" value={opcode.baseDa ?? 0} />
        </div>
      </section>

      <section className="card">
        <h3>Addressing mode</h3>
        <p className="desc">
          Each operand can be <code>direct</code>, <code>indirect</code> (dereferenced once), or{' '}
          <code>relative</code> (offset from the base memory pointer). Every indirect or relative
          flag adds <code>{addressingConstants.indirect}</code> L2 gas; using <em>any</em> relative
          operand triggers a one-off <code>{addressingConstants.base}</code> gas resolution cost.
        </p>
        <NumberField
          label="Indirect operands"
          help={`Operands loaded by pointer dereference. Max: ${maxOperands}.`}
          value={inputs.indirect}
          min={0}
          max={maxOperands}
          disabled={maxOperands === 0}
          onChange={v => onChange({ indirect: v })}
        />
        <NumberField
          label="Relative operands"
          help={`Operands addressed relative to the base memory pointer. Max: ${maxOperands}.`}
          value={inputs.relative}
          min={0}
          max={maxOperands}
          disabled={maxOperands === 0}
          onChange={v => onChange({ relative: v })}
        />
        <Formula>
          {`addressing = (relative != 0 ? ${addressingConstants.base} : 0)\n`}
          {`           + indirect * ${addressingConstants.indirect}\n`}
          {`           + relative * ${addressingConstants.relative}\n`}
          {`         = ${result.addressing}`}
        </Formula>
      </section>

      {opcode.dyn && (
        <section className="card">
          <h3>Dynamic cost</h3>
          <div className="kv-grid">
            <KV label="L2 per unit" value={opcode.dyn.l2} />
            <KV label="DA per unit" value={opcode.dyn.da} />
          </div>
          {opcode.dyn.multiplier.kind === 'select' ? (
            <SelectField
              label={opcode.dyn.multiplier.label}
              help={opcode.dyn.multiplier.help}
              value={inputs.dynMul}
              options={opcode.dyn.multiplier.options ?? []}
              onChange={v => onChange({ dynMul: v })}
            />
          ) : (
            <NumberField
              label={opcode.dyn.multiplier.label}
              help={opcode.dyn.multiplier.help}
              value={inputs.dynMul}
              min={0}
              onChange={v => onChange({ dynMul: v })}
            />
          )}
          <Formula>
            {`dyn_l2 = ${opcode.dyn.l2} * ${inputs.dynMul} = ${result.dynL2}\n`}
            {`dyn_da = ${opcode.dyn.da} * ${inputs.dynMul} = ${result.dynDa}`}
          </Formula>
        </section>
      )}

      <section className="card total-card">
        <h3>Total</h3>
        <div className="total">
          <div className="total-cell l2">
            <div className="total-label">L2 gas</div>
            <div className="total-value">{result.totalL2.toLocaleString()}</div>
          </div>
          <div className="total-cell da">
            <div className="total-label">DA gas</div>
            <div className="total-value">{result.totalDa.toLocaleString()}</div>
          </div>
        </div>
        <Formula>
          {`l2 = base + addressing + dyn_l2 = ${result.baseL2} + ${result.addressing} + ${result.dynL2} = ${result.totalL2}\n`}
          {`da = base_da + dyn_da        = ${result.baseDa} + ${result.dynDa} = ${result.totalDa}`}
        </Formula>
        {opcode.name === 'SSTORE' && (
          <p className="note">
            Note: the DA cost applies per slot whose value actually changed in this call.
          </p>
        )}
        {(opcode.name === 'CALL' || opcode.name === 'STATICCALL') && (
          <p className="note">
            Note: gas consumed by the callee's own bytecode is not shown here.
          </p>
        )}
      </section>
    </div>
  );
}

function KV({ label, value }: { label: string; value: number }) {
  return (
    <div className="kv">
      <div className="kv-label">{label}</div>
      <div className="kv-value">{value.toLocaleString()}</div>
    </div>
  );
}

function Formula({ children }: { children: React.ReactNode }) {
  return <pre className="formula">{children}</pre>;
}

type NumberFieldProps = {
  label: string;
  help: string;
  value: number;
  min?: number;
  max?: number;
  disabled?: boolean;
  onChange: (v: number) => void;
};

function NumberField({ label, help, value, min, max, disabled, onChange }: NumberFieldProps) {
  return (
    <div className="input-row">
      <label>
        <span className="input-label">{label}</span>
        <span className="input-help">{help}</span>
      </label>
      <input
        type="number"
        min={min}
        max={max}
        value={value}
        disabled={disabled}
        onChange={e => {
          const raw = parseInt(e.target.value, 10);
          const n = Number.isFinite(raw) ? raw : 0;
          const clamped = Math.max(min ?? 0, max != null ? Math.min(max, n) : n);
          onChange(clamped);
        }}
      />
    </div>
  );
}

type SelectFieldProps = {
  label: string;
  help: string;
  value: number;
  options: { value: number; label: string }[];
  onChange: (v: number) => void;
};

function SelectField({ label, help, value, options, onChange }: SelectFieldProps) {
  return (
    <div className="input-row">
      <label>
        <span className="input-label">{label}</span>
        <span className="input-help">{help}</span>
      </label>
      <select value={value} onChange={e => onChange(parseInt(e.target.value, 10))}>
        {options.map(o => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
