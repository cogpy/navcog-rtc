export interface Atom {
  type: string;
  name: string;
  value?: unknown;
  truthValue?: TruthValue;
  attentionValue?: AttentionValue;
}

export interface TruthValue {
  strength: number;
  confidence: number;
}

export interface AttentionValue {
  sti: number;  // Short-Term Importance
  lti: number;  // Long-Term Importance
  vlti: boolean; // Very Long-Term Importance
}

export interface AtomQuery {
  type?: string;
  pattern?: string[];
  minConfidence?: number;
}

export class AtomSpace {
  private atoms: Map<string, Atom> = new Map();
  private links: Map<string, Set<string>> = new Map();
  
  async initialize(): Promise<void> {
    await this.add({ type: 'ConceptNode', name: 'prolog' });
    await this.add({ type: 'ConceptNode', name: 'cognitive' });
    await this.add({ type: 'ConceptNode', name: 'reasoning' });
  }
  
  async add(atom: Atom): Promise<string> {
    const id = this.generateId(atom);
    
    if (!atom.truthValue) {
      atom.truthValue = { strength: 1.0, confidence: 0.9 };
    }
    
    if (!atom.attentionValue) {
      atom.attentionValue = { sti: 0, lti: 0, vlti: false };
    }
    
    this.atoms.set(id, atom);
    return id;
  }
  
  async query(query: AtomQuery): Promise<Atom[]> {
    const results: Atom[] = [];
    
    for (const atom of this.atoms.values()) {
      if (this.matchesQuery(atom, query)) {
        results.push(atom);
      }
    }
    
    return results;
  }
  
  async link(sourceId: string, targetId: string, linkType: string): Promise<void> {
    const linkId = `${linkType}:${sourceId}:${targetId}`;
    
    if (!this.links.has(sourceId)) {
      this.links.set(sourceId, new Set());
    }
    
    this.links.get(sourceId)!.add(linkId);
  }
  
  private generateId(atom: Atom): string {
    return `${atom.type}:${atom.name}`;
  }
  
  private matchesQuery(atom: Atom, query: AtomQuery): boolean {
    if (query.type && atom.type !== query.type) {
      return false;
    }
    
    if (query.pattern) {
      const nameWords = atom.name.toLowerCase().split(/\s+/);
      const hasMatch = query.pattern.some(p => 
        nameWords.some(w => w.includes(p))
      );
      if (!hasMatch) return false;
    }
    
    if (query.minConfidence && atom.truthValue) {
      if (atom.truthValue.confidence < query.minConfidence) {
        return false;
      }
    }
    
    return true;
  }
}
