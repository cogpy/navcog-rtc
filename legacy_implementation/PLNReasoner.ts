import { AtomSpace, Atom, TruthValue } from './AtomSpace';

export interface Inference {
  type: string;
  premises: Atom[];
  conclusion: Atom;
  confidence: number;
}

export class PLNReasoner {
  private atomSpace: AtomSpace;
  
  constructor(atomSpace: AtomSpace) {
    this.atomSpace = atomSpace;
  }
  
  async infer(atoms: Atom[]): Promise<Inference[]> {
    const inferences: Inference[] = [];
    const deductions = await this.applyDeduction(atoms);
    inferences.push(...deductions);
    return inferences;
  }
  
  private async applyDeduction(atoms: Atom[]): Promise<Inference[]> {
    const inferences: Inference[] = [];
    for (const atomAB of atoms) {
      if (atomAB.type === 'InheritanceLink') {
        const [a, b] = this.parseLink(atomAB);
        for (const atomBC of atoms) {
          if (atomBC.type === 'InheritanceLink') {
            const [b2, c] = this.parseLink(atomBC);
            if (b === b2) {
              const tv = this.deductionFormula(
                atomAB.truthValue!,
                atomBC.truthValue!
              );
              inferences.push({
                type: 'deduction',
                premises: [atomAB, atomBC],
                conclusion: {
                  type: 'InheritanceLink',
                  name: `${a}->${c}`,
                  truthValue: tv,
                },
                confidence: tv.confidence,
              });
            }
          }
        }
      }
    }
    return inferences;
  }
  
  private parseLink(atom: Atom): [string, string] {
    const parts = atom.name.split('->');
    return [parts[0], parts[1]];
  }
  
  private deductionFormula(tv1: TruthValue, tv2: TruthValue): TruthValue {
    const s1 = tv1.strength;
    const s2 = tv2.strength;
    const c1 = tv1.confidence;
    const c2 = tv2.confidence;
    const strength = s1 * s2;
    const confidence = c1 * c2 * 0.9; // Discount factor
    return { strength, confidence };
  }
}
