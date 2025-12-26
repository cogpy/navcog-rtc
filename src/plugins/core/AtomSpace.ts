import { Atom, AtomQuery } from "../../core/RoleTailoredClient";

export class AtomSpace {
  private atoms: Map<string, Atom> = new Map();

  async add(atom: Atom): Promise<string> {
    const id = `${atom.type}:${atom.name}`;
    this.atoms.set(id, atom);
    return id;
  }

  async query(query: AtomQuery): Promise<Atom[]> {
    // Simplified query for demonstration
    const results: Atom[] = [];
    for (const atom of this.atoms.values()) {
      if (query.type && atom.type === query.type) {
        results.push(atom);
      }
    }
    return results;
  }

  async remove(atomId: string): Promise<boolean> {
    return this.atoms.delete(atomId);
  }

  async update(atom: Atom): Promise<string> {
    return this.add(atom);
  }
}
