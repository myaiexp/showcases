// d3 example: fsum and Adder: exact floating-point sums
import { defineMeta } from '@/types.ts';

export default defineMeta({
  title: "fsum and Adder: exact floating-point sums",
  summary: "Adding 0.1 ten thousand times with + drifts away from 1000 because every step rounds. d3.fsum keeps the lost low-order bits and d3.Adder lets you accumulate them incrementally, so the error stays at zero. The chart plots the running error of a plain sum, fsum and cumsum as terms are added.",
  section: "d3-array",
  tags: ["fsum","Adder","adder.add","adder.valueOf","cumsum","fcumsum","sum"],
  docs: ["repo/docs/d3-array/add.md","repo/docs/d3-array/summarize.md"],
  provenance: 'pure',
  added: '2026-11-28',
});
