const toolbar = <HTMLDivElement>document.getElementById('toolbar');


function addSeparation() {
  const separator = document.createElement('span');
  separator.style.height = '16px';
  toolbar.appendChild(separator);
}


export class Icon {
  icon: HTMLSpanElement;
  constructor(id: string) {
    this.icon = document.createElement('span');
    toolbar.appendChild(this.icon); 
    this.icon.innerText = id;
    this.icon.className = 'material-symbols-outlined icon';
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
  static play = new Icon('play_arrow');
  static pause = new Icon('pause');

  static speed_gravity = addSeparation();
  
  static speed = new Icon('acute');
  static gravity = new Icon('fitness_center');
  
  static _open_close = addSeparation();

  static open = new Icon('folder_open');
  static save = new Icon('save');

  static _sound = addSeparation();
  
  static sound = new Icon('volume_up');
  static grid = new Icon('apps');

  // static restart = new Icon('undo');
  // static fullscreen = new Icon('fullscreen');
  // static windowed = new Icon('fullscreen_exit');

  static _mode = addSeparation();

  static manipulate = new Icon('arrow_selector_tool');
  static move = new Icon('drag_pan');
  static source = new Icon('circle_circle');
  static line = new Icon('diagonal_line');
  // static polyline = new Icon('polyline');
  // static curve = new Icon('gesture');
  static magnetPlus = new Icon('add_circle');
  static magnetMinus = new Icon('do_not_disturb_on');
  static delete = new Icon('delete');

  static {
    this.pause.visible = false;
  }
} 