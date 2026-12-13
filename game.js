function startGame() {
  myGameArea.start();
  updateGameArea();
}

let score = 0;
let highScore = Number(localStorage.getItem('high score')) || 0;

// broj redova i stupaca cigli 
const BRICKS_R = 5;
const BRICKS_C = 10;
// sirina i debljina svake cigle
const BRICK_W = 30;
const BRICK_H = 15;
// popis boja cigli
const colors = ["rgb(153, 51, 0)", "rgb(255, 0, 0)", "rgb(255, 153, 204)", "rgb(0, 255, 0)", "rgb(255, 255, 153)"];

// prvo napraviti objekt sa ciglama da se spreme njihove pozicije
const bricks = [];
function createBricks() {
    // konstante potrebne za pravilan raspored cigli
    const gapX = 35;
    const gapY = 20;
    const offsetY = 100;
    const totalWidth = BRICKS_C * BRICK_W + (BRICKS_C - 1) * gapX;
    const offsetX = (myGameArea.canvas.width - totalWidth) / 2;
    bricks.length = 0 // mora se svaki put resetirat
    for (let i = 0; i < BRICKS_R; i++) {
        for (let j = 0; j < BRICKS_C; j++) {
            bricks.push({ // tu se kreira po 5 redaka s 10 cigli
                x: offsetX + j * (BRICK_W + gapX),
                y: offsetY + i * (BRICK_H + gapY), 
                color: colors[i], 
                broken: false
            })             
        }
    }        
}

// kreiranje objekta za palicu
const keys = {"ArrowLeft": false, "ArrowRight": false};
const paddle = {
    x: 320, y: 600,
    width: 60, height: 10,
    speed: 7,
    draw: function() {
        const ctx = myGameArea.context;
        const grd = ctx.createLinearGradient(this.x, this.y, this.x, this.y + this.height);
        grd.addColorStop(0, "white");
        grd.addColorStop(1, "rgb(85, 85, 85)");
        ctx.fillStyle = grd;
        ctx.shadowBlur = 0;
        ctx.shadowColor = "gray";  
        ctx.fillRect(this.x, this.y, this.width, this.height);      
    }
}

// kreiranje objekta za lopticu
const BALL_SPEED = 4;
const angleRad = 45*(Math.PI/180);
const ball = {
    x: paddle.x + paddle.width/2 - 18/2,
    y: paddle.y - 18,
    width: 18,
    height: 18,
    speed: BALL_SPEED,
    side: Math.random() < 0.5 ? -1 : 1, // -1 lijevo, 1 desno
    direction: -1, // -1 gore, 1 dolje,
    dx: BALL_SPEED * Math.cos(angleRad),
    dy: BALL_SPEED * Math.sin(angleRad),
    draw: function() {
        const ctx = myGameArea.context;
        const grd = ctx.createLinearGradient(this.x, this.y, this.x, this.y + this.height);
        grd.addColorStop(0, "white");
        grd.addColorStop(1, "darkgray");
        ctx.fillStyle = grd;
        ctx.shadowBlur = 0;
        ctx.fillRect(this.x, this.y, this.width, this.height);          
    }

}

// objekt koji upravlja canvasom
var myGameArea = {
  canvas : document.createElement("canvas"),
  gameState: "start",
  // kreiranje canvas elementa
  start : function() {
    // visina sirina canvasa
    this.canvas.width = 700;
    this.canvas.height = 700;

    // dodijeljivanje id-a
    this.canvas.id = "canvas"

    // dohvacanje 2d konteksta da bi mogla crtat na canvasu
    this.context = this.canvas.getContext("2d");
    document.body.insertBefore(this.canvas, document.body.childNodes[0]);

  }

}


// kreira se game loop
function updateGameArea() {
    myGameArea.context.clearRect(
        0, 0, myGameArea.canvas.width, myGameArea.canvas.height
    );
    update();
    drawGameState();
    requestAnimationFrame(updateGameArea);
}

// funkcija koja updatea polozaje palice i onda poziva funkciju za update loptice
function update() {
    if(myGameArea.gameState === "started") {
        // kad je arrowLeft pritisnuta pomice se za zadani speed u lijevo, obrnuto za arrowRight
        if(keys["ArrowLeft"]) {
            paddle.x -= paddle.speed
        }
        if(keys["ArrowRight"]) {
            paddle.x += paddle.speed
        }

        // provjeriti rubove pa postaviti na min odnosno max moguci x
        if(paddle.x < 0) paddle.x = 0;
        if(paddle.x > myGameArea.canvas.width - paddle.width) paddle.x = myGameArea.canvas.width - paddle.width

        // poziva se funkcija za update pozicije loptice
        updateBall();
    }
}

function updateBall() {

    //pomak za dx i dy
    ball.x += ball.side * ball.dx;
    ball.y += ball.direction * ball.dy;

    // mijenjanje lijevo desno ako udari u zidove
    if(ball.x <= 0) {
        ball.side = 1;
        ball.x = 0;
    }
    if(ball.x + ball.width >= myGameArea.canvas.width) {
        ball.side = -1; 
        ball.x = myGameArea.canvas.width - ball.width;
    }

    // mijenjanje smjera ako udari u gornji zid
    if(ball.y <= 0) {
        ball.direction = 1;
        ball.y = 0;
    }

    // ako udari u paddle
    if(ball.y +  ball.height >= paddle.y &&
     ball.x + ball.width >= paddle.x &&
     ball.x <= paddle.x + paddle.width &&
     ball.y <= paddle.y + paddle.height &&
        ball.direction == 1) {
        ball.direction = -1 ;
        ball.y = paddle.y - ball.height;
    }

    // udarac u ciglu
    for (const b of bricks) {
        if (!b.broken) {
            if(ball.x < b.x + BRICK_W &&
                ball.x + ball.width > b.x &&
                ball.y < b.y + BRICK_H &&
                ball.y + ball.height > b.y) {

                // gleda je li preklapanje vece po x osi ili y osi da se zna treba li promijeniti smjer gore dolje ili lijevo desno
                const collisionX = Math.min(ball.x + ball.width - b.x, b.x + BRICK_W - ball.x);
                const collisionY = Math.min(ball.y + ball.height - b.y, b.y + BRICK_H - ball.y);

                if(collisionX < collisionY) ball.side = -1 * ball.side;
                else ball.direction = -1 * ball.direction;

                b.broken = true; // postavlja se broken na true pa se time brise cigla
                score += 1; // povecavaju se bodovi i ak je vece od trenutni highscore postavlja se kao highscore
                if(score > highScore) {
                    highScore = score;
                    localStorage.setItem('high score', highScore);
                }
                break; // izlazak iz petlje 

            }
        }
    }    
    // game over kad je otisla ispod donjeg ruba ekrana
    if(ball.y >= myGameArea.canvas.height) {
        myGameArea.gameState = "over";
    }

    // prolazi kroz cigle i ako je bar jedna jos uvijek "ziva", igrac jos nije pobijedio, a ako su sve broken onda se mijenja game state u won
    let allBroken = true;
    for(const b of bricks) {
        if(!b.broken) {
            allBroken = false;
            break; 
        }
    }
    if(allBroken) myGameArea.gameState = "won";

}

// ova funkcija prikazuje trenutnu igru, poziva se u drawGameState kad igra zapocne ali i kad zavrsi (gameState je started ili over)
function drawGame() {
    // tu se ispisuju broj bodova i high score
    const ctx = myGameArea.context;
    var txt = "Current Score: " + score;
    ctx.font = "13px Helvetica";
    ctx.textAlign = "left";
    ctx.fillStyle = "white";
    ctx.shadowBlur = 0;
    ctx.fillText(txt, 20, 20);

    txt = "High Score: " + highScore;
    ctx.font = "13px Helvetica";
    ctx.textAlign = "right";
    ctx.fillStyle = "white";
    ctx.fillText(txt, myGameArea.canvas.width - 100, 20);        

    // sada se tu crta svaka cigla koja jos nije pogodena, na pocetku su to svih 50 
    for (const b of bricks) {
        if (!b.broken) {
            const grd = ctx.createLinearGradient(b.x, b.y, b.x, b.y + BRICK_H);
            grd.addColorStop(0, "white");
            grd.addColorStop(1, b.color);
            ctx.fillStyle = grd;
            ctx.shadowBlur = 10;
            ctx.shadowColor = "rgb(94, 91, 91)";
            ctx.fillRect(b.x, b.y, BRICK_W, BRICK_H);
        }
    }

    paddle.draw();
    ball.draw();
}

function drawGameEnd(txt, color) {
    const ctx = myGameArea.context;
    ctx.font = "bold 40px Helvetica";
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = color;
    ctx.shadowBlur = 0;
    ctx.fillText(txt, myGameArea.canvas.width/2, myGameArea.canvas.height/2);
}

function drawGameState() {
    const ctx = myGameArea.context;

    // ovo je neki homepage igre tj prije nego sto bas zapocne igra 
    if(myGameArea.gameState === "start") {
        // dodavanje teksta breakout + stil + centriranje
        ctx.font = "bold 36px Helvetica";
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillStyle = "white";
        ctx.fillText("BREAKOUT", myGameArea.canvas.width/2, myGameArea.canvas.height/2);

        // dodavanje press space to begin
        ctx.font = "bold italic 18px Helvetica";
        ctx.textBaseline = 'top'

        // ovdje se racuna na kojoj se poziciji nalazi donji dio teksta breakout kako bi se izračunala vertikalna udaljenost od 10 pixela 
        const breakoutDim = ctx.measureText("BREAKOUT");
        const breakoutBottom = myGameArea.canvas.height / 2 + breakoutDim.actualBoundingBoxDescent;

        ctx.fillStyle = "white";
        ctx.fillText("Press SPACE to begin", myGameArea.canvas.width/2, 10 + breakoutBottom); 
    }

    else if (myGameArea.gameState === "started") {
        drawGame();
    }

    else if(myGameArea.gameState === "over") {
        drawGame();
        drawGameEnd("GAME OVER", "yellow");
    }

    else if(myGameArea.gameState === "won") {
        drawGame();
        drawGameEnd("YOU WON", "green");   
    }

}

document.addEventListener("keydown", function(event) {
    // kad se stisne space mijenja se gamestate u started, tj da je igra zapocela
    if (event.code === "Space" && myGameArea.gameState === "start") {
        myGameArea.gameState = "started";
        createBricks();
    }
    
    // kad se pritisne tipka za lijevo postavlja se u objektu keys na true
    if (event.code === "ArrowLeft") {
        keys[event.code] = true;
    }

    if (event.code === "ArrowRight") {
        keys[event.code] = true;
    }   
});

document.addEventListener("keyup", function(event) {
    // kad se puste tipke za lijevo/desno postavlja se u objektu keys na false
    if (event.code === "ArrowLeft") {
        keys[event.code] = false;
    }

    if (event.code === "ArrowRight") {
        keys[event.code] = false;
    }   
});

// poziv funkcije za pokretanje igre
startGame();