export class History {
  stack = [];
  pointer = -1;

  constructor(restoreItem) {
    this.restoreItem = restoreItem;
  }

  store(item) {
    if (this.stack.length && this.currentItem() === item) return;
    if (this.hasItemsAfterPointer()) this.deleteItemsAfterPointer();
    this.stack.push(item);
    this.pointer ++;
  }
  
  back() { if (this.hasItemsBeforePointer()) this.restoreItem(this.stack[--this.pointer]); }
  
  forward() { if (this.hasItemsAfterPointer()) this.restoreItem(this.stack[++this.pointer]); }

  currentItem() { return this.stack[this.pointer]; }

  hasItemsBeforePointer() { return this.pointer > 0; }

  hasItemsAfterPointer() { return this.pointer < this.stack.length - 1; }

  deleteItemsAfterPointer() { this.stack.splice(this.pointer + 1); }
}