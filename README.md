# AVM Gas Calculator

An evm.codes-style calculator for the Aztec AVM. Browse opcodes, adjust addressing modes and dynamic-gas multipliers, and see the resulting L2 and DA gas costs.

## Formula

```
total_l2 = base_l2 + addressing(indirect, relative) + dyn_l2 * multiplier
total_da = base_da + dyn_da * multiplier

addressing(i, r) = (r != 0 ? AVM_ADDRESSING_BASE_RESOLUTION_L2_GAS : 0)
                 + i * AVM_ADDRESSING_INDIRECT_L2_GAS
                 + r * AVM_ADDRESSING_RELATIVE_L2_GAS
```

- **base** – fixed cost per opcode.
- **addressing** – extra cost when operands use indirect/relative addressing.
- **dyn** (dynamic) – only for opcodes whose cost scales with a runtime value (e.g. `CALLDATACOPY` copy size, `AND`/`OR`/`XOR` operand byte-width, `SSTORE` slots written, `EMITPUBLICLOG` log size).

## Data source

All gas constants are mirrored from
`aztec-packages/noir-projects/noir-protocol-circuits/crates/types/src/constants.nr`
(same values as `yarn-project/constants/src/constants.gen.ts`). See `src/data/constants.ts`.

If the Noir constants change, re-sync the values in `src/data/constants.ts`.

## Project layout

```
src/
  App.tsx                 # top-level layout + state
  main.tsx                # React entrypoint
  gas.ts                  # addressing + total-cost calculation
  styles.css              # global styles
  components/
    OpcodeList.tsx        # sidebar: grouped + filterable opcode list
    OpcodePanel.tsx       # detail view: base, addressing, dyn, total
  data/
    constants.ts          # gas constants mirrored from constants.nr
    opcodes.ts            # opcode catalog (group, base, dyn, operand count)
```

## Scripts

```bash
npm install      # install dependencies
npm run dev      # start the Vite dev server
npm run build    # typecheck + production build to dist/
npm run preview  # preview the production build
```

## Tech

- Vite 5
- React 18 + TypeScript
- No UI framework; plain CSS with design tokens in `:root`.
