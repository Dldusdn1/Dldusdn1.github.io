// p5.js vector tree with wind force
// firefly particle system

let trees = [];
let fireflies = [];

// 바람(입력)과 실제 적용되는 바람(부드럽게 변화)
let windAngleDeg = 0;
let windForce = null;

function setup() {
  createCanvas(600, 600);
  blendMode(ADD);
  colorMode(HSB, 360, 100, 100, 100);

  windForce = createVector(0, 0);

  // 처음 중앙에 나무 하나
  trees.push(new VectorTree(width / 2, height, 120, 200));
}

function draw() {
  clear();
  background(0);

  // 1) 바람 벡터 업데이트 (각도 -> 힘 벡터)
  updateWind();

  // 2) 나무 그리기
  for (let t of trees) {
    t.display();
  }

  // 3) 반딧불 업데이트/그리기
  for (let i = fireflies.length - 1; i >= 0; i--) {
    const f = fireflies[i];
    f.update();
    f.display();
    if (f.isDead()) fireflies.splice(i, 1);
  }
}

// ----------------------
// 인터랙션
// ----------------------
function mouseMoved() {
  // -20 ~ 20도
  windAngleDeg = map(mouseX, 0, width, -30, 30);
}

function mouseClicked() {
  const randomHue = random(360);
  const size = random(80, 150);
  trees.push(new VectorTree(mouseX, height, size, randomHue));
}

function mouseDragged() {
  fireflies.push(new Firefly(mouseX, mouseY));
}

// ----------------------
// 바람(벡터) 업데이트
// ----------------------
function updateWind() {
  // 바람은 좌우로만 작용시키는 게 “흔들림”에 자연스러움
  // angleDeg를 힘으로 바꿔: -20도면 왼쪽, +20도면 오른쪽
  const targetX = map(windAngleDeg, -20, 20, -0.6, 0.6);

  // 목표 바람 벡터 (x축 힘)
  const targetWind = createVector(targetX, 0);

  // 급변하지 않게 부드럽게 따라가기
  windForce.lerp(targetWind, 0.12);
}

// ======================================================
// VectorTree: 벡터 기반 재귀 나무
// ======================================================
class VectorTree {
  constructor(x, y, len, hue) {
    this.root = createVector(x, y);
    this.len = len;
    this.hue = hue;
  }

  display() {
    // 시작 방향: 위쪽 (0, -1)
    const dir = createVector(0, -1);

    // 재귀 가지치기 시작
    this.branch(this.root, dir, this.len);
  }

  branch(start, dir, len) {
    // 선 스타일 (끝으로 갈수록 얇게)
    strokeWeight(map(len, 10, 120, 1, 5));
    stroke(this.hue, 80, 100, 70);

    // 끝점 계산: end = start + dir * len
    const end = p5.Vector.add(start, p5.Vector.mult(dir, len));

    // 가지 그리기
    line(start.x, start.y, end.x, end.y);

    // Base case: 충분히 짧으면 꽃/열매
    if (len <= 10) {
      noStroke();
      fill((this.hue + 180) % 360, 80, 100, 80);
      ellipse(end.x, end.y, 5, 5);
      return;
    }

    // ----------------------
    // 바람을 "힘 벡터"로 방향에 섞기
    // ----------------------
    // 가지가 짧을수록 바람 영향이 좀 더 커 보이도록(잎/끝이 더 흔들림)
    const windInfluence = map(len, 10, 120, 0.35, 0.05);
    const wind = windForce.copy().mult(windInfluence);

    // 오른쪽/왼쪽 가지 방향 벡터
    const rightDir = dir.copy().rotate(radians(25)).add(wind).normalize();
    const leftDir  = dir.copy().rotate(radians(-25)).add(wind).normalize();

    // 길이 줄여서 재귀 호출
    const nextLen = len * 0.7;
    this.branch(end, rightDir, nextLen);
    this.branch(end, leftDir, nextLen);
  }
}

// ======================================================
// Firefly: 기존 벡터 기반 파티클 유지
// ======================================================
class Firefly {
  constructor(x, y) {
    this.pos = createVector(x, y);
    this.vel = p5.Vector.random2D().mult(random(1, 3));
    this.life = 255;
    this.hue = random(360);
  }

  update() {
    this.pos.add(this.vel);
    this.life -= 5;
  }

  display() {
    noStroke();
    fill(this.hue, 50, 100, this.life / 2.55);
    ellipse(this.pos.x, this.pos.y, random(5, 10));
  }

  isDead() {
    return this.life < 0;
  }
}

