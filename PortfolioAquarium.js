/**
 * 數位生態水族箱 - 作品集特效
 * 進階演化邏輯：
 * Level 1-2: 迴圈基礎、靜態幾何
 * Level 3-4: 互動偵測、函式封裝、正弦律動
 * Level 5: 物件導向、複雜行為
 */

let seaweedCollection = [];
let bubbleSwarm = [];
let fishSwarm = [];
let currentLevel = 1; // 1 to 5
let bgGraphics; // 用於緩存背景漸層

function setup() {
  let canvas = createCanvas(windowWidth, windowHeight);
  canvas.style('position', 'fixed');
  canvas.style('top', '0');
  canvas.style('left', '0');
  canvas.style('z-index', '-1');

  // 效能優化：預先繪製背景漸層
  bgGraphics = createGraphics(width, height);
  drawGradientBuffer(bgGraphics, color(5, 15, 30), color(10, 30, 60));

  initializeEcosystem(currentLevel);

  // 演化機制全域函式
  window.evolveEcosystem = (level) => {
    currentLevel = level;
    initializeEcosystem(level);
    // 切換等級時觸發大量演化氣泡
    for (let i = 0; i < 20; i++) bubbleSwarm.push(new Bubble(random(width), height));
  };
}

function initializeEcosystem(level) {
  seaweedCollection = [];
  fishSwarm = [];
  
  // 根據等級決定物件數量
  let seaweedCount = 5 + level * 3;
  for (let i = 0; i < seaweedCount; i++) {
    seaweedCollection.push(new Seaweed(random(width), height));
  }

  // 第三週以後才出現魚群
  if (level >= 3) {
    let fishCount = (level - 2) * 4;
    for (let i = 0; i < fishCount; i++) {
      fishSwarm.push(new Fish());
    }
  }
}

function draw() {
  // 使用緩存的背景圖，大幅提升效能
  image(bgGraphics, 0, 0);
  
  // 第一週就有氣泡，但隨週次增加頻率
  if (currentLevel >= 2 && frameCount % 20 === 0) {
    bubbleSwarm.push(new Bubble());
  }

  for (let i = bubbleSwarm.length - 1; i >= 0; i--) {
    bubbleSwarm[i].update();
    bubbleSwarm[i].display();
    if (bubbleSwarm[i].y < -20) bubbleSwarm.splice(i, 1);
  }

  for (let fish of fishSwarm) {
    fish.update();
    fish.display();
  }

  for (let s of seaweedCollection) {
    s.display();
  }
}

function drawGradientBuffer(pg, c1, c2) {
  pg.noFill();
  for (let y = 0; y <= pg.height; y++) {
    let inter = map(y, 0, pg.height, 0, 1);
    let c = lerpColor(c1, c2, inter);
    pg.stroke(c);
    pg.line(0, y, pg.width, y);
  }
}

function mousePressed() {
  // 點擊產生氣泡
  for (let i = 0; i < 10; i++) {
    bubbleSwarm.push(new Bubble(mouseX, mouseY));
  }
}

function windowResized() { 
  resizeCanvas(windowWidth, windowHeight);
  bgGraphics = createGraphics(width, height);
  drawGradientBuffer(bgGraphics, color(5, 15, 30), color(10, 30, 60));
}

class Seaweed {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.baseH = random(80, 120);
    this.offset = random(TWO_PI);
  }

  display() {
    // 演化邏輯：Level 1-2 高度固定且短，Level 3 以上長高
    let hScale = (currentLevel >= 3) ? 70 : 30;
    let targetH = this.baseH + (currentLevel - 1) * hScale;
    
    // 筆記要求：使用 lerpColor 處理色彩演進
    let startColor = color(20, 50, 40, 180);
    let endColor = color(80, 255, 180, 200);
    let c = lerpColor(startColor, endColor, map(currentLevel, 1, 5, 0, 1));
    
    fill(c); 
    noStroke();
    
    beginShape();
    for (let i = 0; i <= 8; i++) {
      let yPos = map(i, 0, 8, this.y, this.y - targetH);
      // 演化邏輯：Level 1-2 是靜態的 (sway 為 0)，Level 3+ 啟動 sin() 律動
      let swayMultiplier = (currentLevel >= 3) ? (i * map(currentLevel, 3, 5, 4, 8)) : 0;
      let sway = sin(frameCount * 0.02 + this.offset + i * 0.2) * swayMultiplier;
      
      let w = map(i, 0, 8, 12, 1); // 頂端收窄
      vertex(this.x + sway + w, yPos);
    }
    for (let i = 8; i >= 0; i--) {
      let yPos = map(i, 0, 8, this.y, this.y - targetH);
      let swayMultiplier = (currentLevel >= 3) ? (i * map(currentLevel, 3, 5, 4, 8)) : 0;
      let sway = sin(frameCount * 0.02 + this.offset + i * 0.2) * swayMultiplier;
      
      let w = map(i, 0, 8, 12, 1);
      vertex(this.x + sway - w, yPos);
    }
    endShape(CLOSE);
  }
}

class Fish {
  constructor() {
    this.pos = createVector(random(width), random(height * 0.2, height * 0.8));
    this.vel = createVector(random(-2, 2), random(-0.5, 0.5));
    this.size = random(15, 30);
  }

  update() {
    let mouse = createVector(mouseX, mouseY);
    let d = p5.Vector.dist(this.pos, mouse);
    
    // 演化邏輯：Level 3-4 簡單靠近/跟隨，Level 5 啟動避障(避開滑鼠)
    if (currentLevel == 5 && d < 150) {
      let avoidForce = p5.Vector.sub(this.pos, mouse);
      avoidForce.setMag(0.5);
      this.vel.add(avoidForce);
    } else if (currentLevel >= 3 && d < 300) {
      let followForce = p5.Vector.sub(mouse, this.pos);
      followForce.setMag(0.1);
      this.vel.add(followForce);
    }

    this.vel.limit(3);
    this.pos.add(this.vel);
    
    if (this.pos.x > width + 50) this.pos.x = -50; else if (this.pos.x < -50) this.pos.x = width + 50;
    if (this.pos.y > height) this.pos.y = 0; else if (this.pos.y < 0) this.pos.y = height;
  }

  display() {
    push();
    translate(this.pos.x, this.pos.y);
    rotate(this.vel.heading());
    
    // 隨週次演化顏色與透明度
    let fColor = lerpColor(color(100, 200, 255, 120), color(255, 150, 50, 200), map(currentLevel, 3, 5, 0, 1));
    fill(fColor);
    noStroke();

    // 筆記要求：使用 vertex() 繪製幾何魚形
    beginShape();
    vertex(this.size, 0); 
    vertex(-this.size, -this.size / 2);
    vertex(-this.size / 2, 0);
    vertex(-this.size, this.size / 2);
    endShape(CLOSE);
    pop();
  }
}

class Bubble {
  constructor(x, y) { 
    this.x = x || random(width); 
    this.y = y || height + 20; 
    this.r = random(4, 12); 
    this.speed = random(0.5, 2.5);
    // 使用 lerpColor 處理氣泡顏色與透明度
    this.col = lerpColor(color(255, 255, 255, 30), color(150, 220, 255, 150), random());
  }
  update() {
    this.y -= this.speed;
    this.x += sin(frameCount * 0.05) * 0.5;
  }
  display() {
    stroke(this.col); strokeWeight(1); noFill(); circle(this.x, this.y, this.r);
  }
}
