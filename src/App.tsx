import { useMemo, useState } from 'react';
import { GROUPS, OPCODES, type Opcode, type OpcodeGroup } from './data/opcodes';
import { C } from './data/constants';
import { calculate, type CalcInputs } from './gas';
import { OpcodeList } from './components/OpcodeList';
import { OpcodePanel } from './components/OpcodePanel';

type InputsMap = Record<string, CalcInputs>;

function defaultInputs(op: Opcode): CalcInputs {
  return {
    indirect: 0,
    relative: 0,
    dynMul: op.dyn?.multiplier.defaultValue ?? 0,
  };
}

export function App() {
  const [selectedName, setSelectedName] = useState<string>(OPCODES[0].name);
  const [filter, setFilter] = useState('');
  const [inputsMap, setInputsMap] = useState<InputsMap>(() =>
    Object.fromEntries(OPCODES.map(o => [o.name, defaultInputs(o)])),
  );

  const selected = OPCODES.find(o => o.name === selectedName)!;
  const inputs = inputsMap[selected.name];
  const result = useMemo(() => calculate(selected, inputs), [selected, inputs]);

  const grouped = useMemo(() => {
    const q = filter.trim().toLowerCase();
    const groups = new Map<OpcodeGroup, Opcode[]>();
    for (const op of OPCODES) {
      if (q && !op.name.toLowerCase().includes(q) && !op.group.toLowerCase().includes(q)) continue;
      if (!groups.has(op.group)) groups.set(op.group, []);
      groups.get(op.group)!.push(op);
    }
    return GROUPS.map(g => ({ group: g, ops: groups.get(g) ?? [] })).filter(g => g.ops.length > 0);
  }, [filter]);

  const updateInputs = (name: string, partial: Partial<CalcInputs>) => {
    setInputsMap(prev => ({
      ...prev,
      [name]: { ...prev[name], ...partial },
    }));
  };

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <h1>AVM Gas Calculator</h1>
          <p>
            Calculate L2 and DA gas for any AVM opcode. Adjust addressing modes and dynamic multipliers
            to see how each contributes to the total.
          </p>
        </div>
        <div className="formula-box">
          <code>total_l2 = base + addressing(indirect, relative) + dyn * multiplier</code>
          <code>total_da = base_da + dyn_da * multiplier</code>
        </div>
      </header>

      <main className="app-main">
        <aside className="sidebar">
          <div className="search">
            <input
              type="text"
              placeholder="Filter opcodes…"
              value={filter}
              onChange={e => setFilter(e.target.value)}
              autoComplete="off"
            />
          </div>
          <OpcodeList groups={grouped} selected={selectedName} onSelect={setSelectedName} />
        </aside>

        <section className="detail">
          <OpcodePanel
            opcode={selected}
            inputs={inputs}
            result={result}
            addressingConstants={{
              base: C.AVM_ADDRESSING_BASE_RESOLUTION_L2_GAS,
              indirect: C.AVM_ADDRESSING_INDIRECT_L2_GAS,
              relative: C.AVM_ADDRESSING_RELATIVE_L2_GAS,
            }}
            onChange={partial => updateInputs(selected.name, partial)}
          />
        </section>
      </main>
    </div>
  );
}
