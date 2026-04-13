const toolbar = <HTMLDivElement>document.getElementById('toolbar');


function addSeparation() {
  const separator = document.createElement('span');
  separator.style.width = '32px';
  separator.style.height = '32px';
  toolbar.appendChild(separator);
}


export class Icon {
  icon: HTMLSpanElement;
  constructor(id: string, hint: string) {
    this.icon = document.createElement('span');
    toolbar.appendChild(this.icon); 
    this.icon.innerText = id;
    this.icon.className = 'material-symbols-outlined icon';
    this.icon.dataset.hint = hint;
  }

  set visible(state: boolean) {
    this.icon.style.display = state ? 'inline' : 'none';
  }

  set enabled(state: boolean) {
    this.icon.style.color = state ? 'white' : 'gray';
  }

  set value(value: number) {
    this.icon.dataset.value = value.toString();
  }
}


export class Icons {
  static play = new Icon('play_arrow', 'Play [Space]');
  static pause = new Icon('pause', 'Pause [Space]');

  static speed_gravity = addSeparation();
  
  static speed = new Icon('acute', 'Simulation speed, adjust: scroll or left/right arrow, fine-tune: Shift, reset: right-click');
  static gravity = new Icon('fitness_center', 'Gravity, adjust: scroll or up/down arrow, fine-tune: Shift, reset: right-click');
  
  static _open_close = addSeparation();

  static open = new Icon('folder_open', 'Open scene [O]');
  static save = new Icon('save', 'Save scene');

  static _sound = addSeparation();
  
  static sound = new Icon('volume_up', 'Sound on/off');
  static grid = new Icon('apps', 'Grid on/off [G], adjust: scroll');

  // static restart = new Icon('undo');
  // static fullscreen = new Icon('fullscreen');
  // static windowed = new Icon('fullscreen_exit');

  static _undo_redo = addSeparation();

  static undo = new Icon('undo', 'Undo [Z]');
  static redo = new Icon('redo', 'Redo [Y]');

  static _mode = addSeparation();

  static manipulate = new Icon('arrow_selector_tool', 'Move / line [Esc]');
  // static move = new Icon('drag_pan', 'Move [M]');
  static source = new Icon('circle_circle', 'Source [S]');
  static line = new Icon('diagonal_line', 'Line [L]');
  // static polyline = new Icon('polyline');
  // static curve = new Icon('gesture');
  static magnetPlus = new Icon('add_circle', 'Attracting magnet [+]');
  static magnetMinus = new Icon('do_not_disturb_on', 'Repelling magnet [-]');
  static delete = new Icon('delete', 'Delete [D]');

  static {
    this.pause.visible = false;
  }
} 