let stars = [];
let rotSpeed = 0.01;
let zoom = 1.0;

let isCollapsing = false;
let hueStart = 200;
let hueRange = 60;

function setup() {
  createCanvas(600, 600);
  colorMode(HSB, 360, 100, 100, 100);
  blendMode(ADD); //빛 겹침
  
  for (let i = 0; i < 500; i++) {
    stars.push(new Star());
  }
}

function draw() {
  clear();
  background(0);
  translate(width/2, height/2);
  drawGalaxyCore();
  for (let s of stars) {
    s.update();
    s.display();
  }
}

function mouseMoved() {
  rotSpeed = map(mouseX, 0, width, -0.1, 0.1);
  zoom = map(mouseY, 0, height, 0.5, 2.0);
}

function mouseDragged() {
  isCollapsing = true;
}

function mouseReleased() {
  isCollapsing = false;
}

function mouseClicked() {
  changePalette();
}

function drawGalaxyCore() {
  noStroke();
  let coreZoom = isCollapsing ? zoom * 0.5 : zoom;
  let coreSize = 60 * coreZoom;
  
  for (let r = coreSize; r > 0; r -= 5) {
    let alpha = map(r, 0, coreSize, 100, 0);
    fill(hueStart, 50, 100, alpha);
    ellipse(0, 0, r, r);
  }
}

function changePalette() {
  hueStart = (hueStart + 60) % 360;
  for (let s of stars) {
    s.setNewColor();
  }
}

class Star {
  constructor() {
    this.angle = random(TWO_PI);
    this.baseDist = random(50, 250);
    this.currentDist = this.baseDist;
    this.size = random(2, 5);
    this.brightness = random(50, 100);
    this.setNewColor();
  }
  
  setNewColor() {
    this.hue = random(hueStart, hueStart + hueRange) % 360;
  }
  update() {
    this.angle += rotSpeed;
    
    if (isCollapsing) {
      this.currentDist = lerp(this.currentDist, 0, 0.1);
    } else {
      this. currentDist = lerp(this.currentDist, this.baseDist, 0.05);
    }
  }
  display() {
    let r = this.currentDist * zoom;
    let x = cos(this.angle) * r;
    let y = sin(this.angle) * r;
    
    noStroke();
    let alpha = map(r, 0, 400, 100, 20);
    fill(this.hue, 80, this.brightness, alpha);
    ellipse(x, y, this.size, this.size);
  }
}

