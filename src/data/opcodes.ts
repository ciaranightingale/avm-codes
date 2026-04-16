import { C } from './constants';

export type DynMultiplierKind = 'number' | 'select';

export type DynMultiplier = {
  label: string;
  help: string;
  defaultValue: number;
  kind: DynMultiplierKind;
  options?: { value: number; label: string }[];
};

export type Opcode = {
  name: string;
  group: OpcodeGroup;
  baseL2: number;
  baseDa?: number;
  operands: number; // max operand slots the user can mark indirect/relative
  dyn?: {
    l2: number;
    da: number;
    multiplier: DynMultiplier;
  };
};

export const GROUPS = [
  'Compute',
  'Execution Environment',
  'Control Flow',
  'Memory',
  'World State',
  'External Calls',
  'Misc',
  'Gadgets',
  'Conversion',
] as const;

export type OpcodeGroup = (typeof GROUPS)[number];

const bitwiseMul: DynMultiplier = {
  label: 'operand type',
  help: 'Bitwise ops scale linearly with the byte-width of the operand type.',
  defaultValue: 4,
  kind: 'select',
  options: [
    { value: 1, label: 'u1 / u8 (×1)' },
    { value: 2, label: 'u16 (×2)' },
    { value: 4, label: 'u32 (×4)' },
    { value: 8, label: 'u64 (×8)' },
    { value: 16, label: 'u128 (×16)' },
  ],
};

export const OPCODES: Opcode[] = [
  // Compute
  { name: 'ADD', group: 'Compute', baseL2: C.AVM_ADD_BASE_L2_GAS, operands: 3 },
  { name: 'SUB', group: 'Compute', baseL2: C.AVM_SUB_BASE_L2_GAS, operands: 3 },
  { name: 'MUL', group: 'Compute', baseL2: C.AVM_MUL_BASE_L2_GAS, operands: 3 },
  { name: 'DIV', group: 'Compute', baseL2: C.AVM_DIV_BASE_L2_GAS, operands: 3 },
  { name: 'FDIV', group: 'Compute', baseL2: C.AVM_FDIV_BASE_L2_GAS, operands: 3 },
  { name: 'EQ', group: 'Compute', baseL2: C.AVM_EQ_BASE_L2_GAS, operands: 3 },
  { name: 'LT', group: 'Compute', baseL2: C.AVM_LT_BASE_L2_GAS, operands: 3 },
  { name: 'LTE', group: 'Compute', baseL2: C.AVM_LTE_BASE_L2_GAS, operands: 3 },
  {
    name: 'AND', group: 'Compute', baseL2: C.AVM_AND_BASE_L2_GAS, operands: 3,
    dyn: { l2: C.AVM_BITWISE_DYN_L2_GAS, da: 0, multiplier: bitwiseMul },
  },
  {
    name: 'OR', group: 'Compute', baseL2: C.AVM_OR_BASE_L2_GAS, operands: 3,
    dyn: { l2: C.AVM_BITWISE_DYN_L2_GAS, da: 0, multiplier: bitwiseMul },
  },
  {
    name: 'XOR', group: 'Compute', baseL2: C.AVM_XOR_BASE_L2_GAS, operands: 3,
    dyn: { l2: C.AVM_BITWISE_DYN_L2_GAS, da: 0, multiplier: bitwiseMul },
  },
  { name: 'NOT', group: 'Compute', baseL2: C.AVM_NOT_BASE_L2_GAS, operands: 2 },
  { name: 'SHL', group: 'Compute', baseL2: C.AVM_SHL_BASE_L2_GAS, operands: 3 },
  { name: 'SHR', group: 'Compute', baseL2: C.AVM_SHR_BASE_L2_GAS, operands: 3 },
  { name: 'CAST', group: 'Compute', baseL2: C.AVM_CAST_BASE_L2_GAS, operands: 2 },

  // Execution Environment
  { name: 'GETENVVAR', group: 'Execution Environment', baseL2: C.AVM_GETENVVAR_BASE_L2_GAS, operands: 1 },
  {
    name: 'CALLDATACOPY', group: 'Execution Environment', baseL2: C.AVM_CALLDATACOPY_BASE_L2_GAS, operands: 3,
    dyn: {
      l2: C.AVM_CALLDATACOPY_DYN_L2_GAS, da: 0,
      multiplier: { label: 'copy_size (fields)', help: 'Number of fields copied from calldata.', defaultValue: 0, kind: 'number' },
    },
  },
  { name: 'SUCCESSCOPY', group: 'Execution Environment', baseL2: C.AVM_SUCCESSCOPY_BASE_L2_GAS, operands: 1 },
  { name: 'RETURNDATASIZE', group: 'Execution Environment', baseL2: C.AVM_RETURNDATASIZE_BASE_L2_GAS, operands: 1 },
  {
    name: 'RETURNDATACOPY', group: 'Execution Environment', baseL2: C.AVM_RETURNDATACOPY_BASE_L2_GAS, operands: 3,
    dyn: {
      l2: C.AVM_RETURNDATACOPY_DYN_L2_GAS, da: 0,
      multiplier: { label: 'copy_size (fields)', help: 'Number of fields copied from returndata.', defaultValue: 0, kind: 'number' },
    },
  },

  // Control Flow
  { name: 'JUMP', group: 'Control Flow', baseL2: C.AVM_JUMP_BASE_L2_GAS, operands: 0 },
  { name: 'JUMPI', group: 'Control Flow', baseL2: C.AVM_JUMPI_BASE_L2_GAS, operands: 1 },
  { name: 'INTERNALCALL', group: 'Control Flow', baseL2: C.AVM_INTERNALCALL_BASE_L2_GAS, operands: 0 },
  { name: 'INTERNALRETURN', group: 'Control Flow', baseL2: C.AVM_INTERNALRETURN_BASE_L2_GAS, operands: 0 },

  // Memory
  { name: 'SET', group: 'Memory', baseL2: C.AVM_SET_BASE_L2_GAS, operands: 1 },
  { name: 'MOV', group: 'Memory', baseL2: C.AVM_MOV_BASE_L2_GAS, operands: 2 },

  // World State
  { name: 'SLOAD', group: 'World State', baseL2: C.AVM_SLOAD_BASE_L2_GAS, operands: 2 },
  {
    name: 'SSTORE', group: 'World State', baseL2: C.AVM_SSTORE_BASE_L2_GAS, operands: 2,
    dyn: {
      l2: 0, da: C.AVM_SSTORE_DYN_DA_GAS,
      multiplier: { label: 'slots written', help: 'Number of slots whose value actually changed.', defaultValue: 1, kind: 'number' },
    },
  },
  { name: 'NOTEHASHEXISTS', group: 'World State', baseL2: C.AVM_NOTEHASHEXISTS_BASE_L2_GAS, operands: 3 },
  {
    name: 'EMITNOTEHASH', group: 'World State',
    baseL2: C.AVM_EMITNOTEHASH_BASE_L2_GAS, baseDa: C.AVM_EMITNOTEHASH_BASE_DA_GAS, operands: 1,
  },
  { name: 'NULLIFIEREXISTS', group: 'World State', baseL2: C.AVM_NULLIFIEREXISTS_BASE_L2_GAS, operands: 2 },
  {
    name: 'EMITNULLIFIER', group: 'World State',
    baseL2: C.AVM_EMITNULLIFIER_BASE_L2_GAS, baseDa: C.AVM_EMITNULLIFIER_BASE_DA_GAS, operands: 1,
  },
  { name: 'L1TOL2MSGEXISTS', group: 'World State', baseL2: C.AVM_L1TOL2MSGEXISTS_BASE_L2_GAS, operands: 3 },
  { name: 'GETCONTRACTINSTANCE', group: 'World State', baseL2: C.AVM_GETCONTRACTINSTANCE_BASE_L2_GAS, operands: 3 },
  {
    name: 'EMITPUBLICLOG', group: 'World State',
    baseL2: C.AVM_EMITPUBLICLOG_BASE_L2_GAS, baseDa: C.AVM_EMITPUBLICLOG_BASE_DA_GAS, operands: 1,
    dyn: {
      l2: C.AVM_EMITPUBLICLOG_DYN_L2_GAS, da: C.AVM_EMITPUBLICLOG_DYN_DA_GAS,
      multiplier: { label: 'log size (fields)', help: 'Number of fields in the emitted log payload.', defaultValue: 1, kind: 'number' },
    },
  },
  {
    name: 'SENDL2TOL1MSG', group: 'World State',
    baseL2: C.AVM_SENDL2TOL1MSG_BASE_L2_GAS, baseDa: C.AVM_SENDL2TOL1MSG_BASE_DA_GAS, operands: 2,
  },

  // External Calls
  { name: 'CALL', group: 'External Calls', baseL2: C.AVM_CALL_BASE_L2_GAS, operands: 4 },
  { name: 'STATICCALL', group: 'External Calls', baseL2: C.AVM_STATICCALL_BASE_L2_GAS, operands: 4 },
  { name: 'RETURN', group: 'External Calls', baseL2: C.AVM_RETURN_BASE_L2_GAS, operands: 2 },
  { name: 'REVERT', group: 'External Calls', baseL2: C.AVM_REVERT_BASE_L2_GAS, operands: 2 },

  // Misc
  { name: 'DEBUGLOG', group: 'Misc', baseL2: C.AVM_DEBUGLOG_BASE_L2_GAS, operands: 4 },

  // Gadgets
  { name: 'POSEIDON2', group: 'Gadgets', baseL2: C.AVM_POSEIDON2_BASE_L2_GAS, operands: 2 },
  { name: 'SHA256COMPRESSION', group: 'Gadgets', baseL2: C.AVM_SHA256COMPRESSION_BASE_L2_GAS, operands: 3 },
  { name: 'KECCAKF1600', group: 'Gadgets', baseL2: C.AVM_KECCAKF1600_BASE_L2_GAS, operands: 2 },
  { name: 'ECADD', group: 'Gadgets', baseL2: C.AVM_ECADD_BASE_L2_GAS, operands: 7 },

  // Conversion
  {
    name: 'TORADIXBE', group: 'Conversion', baseL2: C.AVM_TORADIXBE_BASE_L2_GAS, operands: 4,
    dyn: {
      l2: C.AVM_TORADIXBE_DYN_L2_GAS, da: 0,
      multiplier: { label: 'num_limbs', help: 'Number of output limbs produced.', defaultValue: 1, kind: 'number' },
    },
  },
];
