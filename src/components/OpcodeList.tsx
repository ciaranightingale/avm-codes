import type { Opcode, OpcodeGroup } from '../data/opcodes';

type Props = {
  groups: { group: OpcodeGroup; ops: Opcode[] }[];
  selected: string;
  onSelect: (name: string) => void;
};

export function OpcodeList({ groups, selected, onSelect }: Props) {
  if (groups.length === 0) {
    return <div className="no-results">No opcodes match.</div>;
  }

  return (
    <div className="opcode-list">
      {groups.map(({ group, ops }) => (
        <div key={group}>
          <div className="group-header">{group}</div>
          {ops.map(op => (
            <button
              key={op.name}
              type="button"
              className={`opcode-item ${op.name === selected ? 'active' : ''}`}
              onClick={() => onSelect(op.name)}
            >
              <span className="opcode-name">{op.name}</span>
              <span className="opcode-tags">
                {op.dyn ? <span className="tag tag-dyn">DYN</span> : null}
                {op.baseDa ? <span className="tag tag-da">DA</span> : null}
              </span>
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
