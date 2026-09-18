let images = [];
let numImages = 6; 
let introProgress = 0;
let hoveredIndex = -1;

function toggleInfo() {
  const panel = document.getElementById('info-panel');
  if (panel) panel.classList.toggle('open');
}

function preload() {
  for (let i = 0; i < numImages; i++) {
    images[i] = loadImage(`images/${i + 1}.jpg`, 
      () => console.log(`Loaded: images/${i+1}.jpg`),
      () => console.error(`FAILED: images/${i+1}.jpg`)
    );
  }
}

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  angleMode(DEGREES);
  setAttributes('antialias', true);
}

function draw() {
  background(5, 10, 12);
  
  // orbitControl allows you to manually rotate, pan, and zoom
  orbitControl(1, 1, 1); 

  // Handles the "fly-out" timing
  if (introProgress < 1) {
    introProgress += 0.007; 
  }

  rotateX(-40);
  rotateY(30); 
  rotateZ(15); 

  let finalRadius = 350;
  let currentRadius = lerp(0, finalRadius, introProgress);
  let latStep = 20; 
  let equatorCount = 20; 
  let imgIndex = 0;
  
  let currentHover = -1; 

  noStroke();

  for (let lat = -90; lat <= 90; lat += latStep) {
    let imagesOnThisRow = max(1, floor(equatorCount * cos(lat)));
    
    for (let i = 0; i < imagesOnThisRow; i++) {
      let lon = i * (360 / imagesOnThisRow); 

      push();
      // The images still "weave" into place during introProgress
      rotateY(lon * (introProgress < 1 ? introProgress : 1));
      rotateX(lat * (introProgress < 1 ? introProgress : 1));
      translate(0, 0, currentRadius);
      
      let pos = getProjectedPosition();
      let d = dist(mouseX - width/2, mouseY - height/2, pos.x, pos.y);
      
      if (d < 45 && introProgress >= 1) {
        currentHover = imgIndex;
      }

      let opacity = map(introProgress, 0, 1, 0, 255);
      
      if (currentHover === imgIndex) {
        tint(255, 255); 
        scale(1.1); 
        cursor(HAND);
      } else {
        tint(255, opacity);
      }
      
      let imgSize = map(introProgress, 0, 1, 0, 90);
      
      if (images.length > 0) {
        texture(images[imgIndex % images.length]);
        plane(imgSize, imgSize);
      }
      pop();
      imgIndex++;
    }
  }

  if (currentHover === -1) cursor(ARROW);
  hoveredIndex = currentHover;
}

function getProjectedPosition() {
  let m = _renderer.uMVMatrix.copy();
  let p = _renderer.uPMatrix.copy();
  m.mult(p);
  let x = m.mat4[12] / m.mat4[15] * (width / 2);
  let y = m.mat4[13] / m.mat4[15] * (height / 2);
  return { x: x, y: y };
}

function mouseClicked() {
  if (hoveredIndex !== -1) {
    let textureIdx = (hoveredIndex % images.length) + 1;
    window.location.href = `sketchbooks/sketchbook${textureIdx}.html`;
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}