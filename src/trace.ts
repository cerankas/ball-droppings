export class Trace {
  draw: boolean;
  color: string;
  width: number;

  constructor(data: Partial<ReturnType<Trace['toJSON']>> = {}) {
    this.draw = data.draw ?? true;
    this.color = data.color ?? '#444444ff';
    this.width = data.width ?? 1;    
  }

  setFromJSON(data: Partial<ReturnType<Trace['toJSON']>>) {
    const trace = new Trace(data);
    Object.assign(this, trace);
  }

  toJSON() {
    return {...(this as Trace)};
  }
}