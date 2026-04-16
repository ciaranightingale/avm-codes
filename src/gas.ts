import { C } from './data/constants';
import type { Opcode } from './data/opcodes';

export type GasBreakdown = {
  baseL2: number;
  baseDa: number;
  addressing: number;
  dynL2: number;
  dynDa: number;
  totalL2: number;
  totalDa: number;
};

export type CalcInputs = {
  indirect: number;
  relative: number;
  dynMul: number;
};

export function addressingCost(indirect: number, relative: number): number {
  const baseResolution = relative !== 0 ? C.AVM_ADDRESSING_BASE_RESOLUTION_L2_GAS : 0;
  return (
    baseResolution +
    indirect * C.AVM_ADDRESSING_INDIRECT_L2_GAS +
    relative * C.AVM_ADDRESSING_RELATIVE_L2_GAS
  );
}

export function calculate(op: Opcode, { indirect, relative, dynMul }: CalcInputs): GasBreakdown {
  const addressing = addressingCost(indirect, relative);
  const dynL2 = (op.dyn?.l2 ?? 0) * (dynMul ?? 0);
  const dynDa = (op.dyn?.da ?? 0) * (dynMul ?? 0);
  const baseL2 = op.baseL2;
  const baseDa = op.baseDa ?? 0;
  return {
    baseL2,
    baseDa,
    addressing,
    dynL2,
    dynDa,
    totalL2: baseL2 + addressing + dynL2,
    totalDa: baseDa + dynDa,
  };
}
