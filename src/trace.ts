export class Trace {
  draw: boolean;
  color: string;
  width: number;

  constructor(data: Partial<ReturnType<Trace['toJSON']>> = {}) {
    this.draw = data.draw ?? true;
    this.color = data.color ?? '#444444ff';
    this.width = data.width ?? 1;    
  }

  static fromJSON(data: Partial<ReturnType<Trace['toJSON']>>) {
    return new Trace(data);
  }

  toJSON() {
    return {...(this as Trace)};
  }
}