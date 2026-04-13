import { Source } from "./source";
import { Magnet } from "./magnet";
import { Line } from "./line";
import { Pane } from "tweakpane";

export class Properties {
  container = document.getElementById('properties');
  object: Source|Magnet|Line|null = null;
  pane: Pane;
  
  constructor() {
    this.pane = new Pane();
    this.hide();
  }

  show(object: Source|Magnet|Line) {  
    this.hide();
    this.pane.hidden = false;
    
    if (object instanceof Source) {
      const folder = this.pane.addFolder({title: 'Source'});
      folder.addBinding(object, 'paused');
      folder.addBinding(object, 'frequency', {step: .1, min: .1, max: 10});
    }
    
    if (object instanceof Magnet) {
      const folder = this.pane.addFolder({title: 'Magnet'});
      folder.addBinding(object, 'force', {step: 10000, min: -1000000, max: 1000000});
    }
    
    if (object instanceof Line) {
    }
  }

  hide() {
    for (const child of this.pane.children) this.pane.remove(child);
    this.pane.hidden = true;
  }
}