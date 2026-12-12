function startGame() {
  myGameArea.start();
  updateGameArea();
}

// broj redova i stupaca cigli te boje za svaki red
const BRICKS_R = 5;
const BRICKS_C = 10;
const colors = ["rgb(153, 51, 0)", "rgb(255, 0, 0)", "rgb(255, 153, 204)", "rgb(0, 255, 0)", "rgb(255, 255, 153)"];

// prvo napraviti objekt sa ciglama da se spreme njihove pozicije
const bricks = [];
function createBricks() {
    bricks.length = 0
    for (let i = 0; i < BRICKS_R; i++) {
        for (let j = 0; j < BRICKS_C; j++) {
            bricks.push({ 
                x: (j + 1) * 60,
                y: (i + 1)* 50, 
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
        ctx.fillStyle = "white";
        ctx.shadowBlur = 15;
        ctx.shadowColor = "gray";  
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

    }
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
        // sada se tu crta svaka cigla koja jos nije pogodena, na pocetku su to svih 50 
        for (const b of bricks) {
            if (!b.broken) {
                ctx.fillStyle = b.color;
                ctx.shadowBlur = 15;
                ctx.shadowColor = "gray";
                ctx.fillRect(b.x, b.y, 30, 15);
            }
        }

        paddle.draw();
    }

}

document.addEventListener("keydown", function(event) {
    // kad se stisne space mijenja se gamestate u started, tj da je igra zapocela
    if (event.code === "Space" && myGameArea.gameState === "start") {
        myGameArea.gameState = "started";
        createBricks();
    }
    
    // kad se pritisne tipka za lijevo postavlja se u objektu keys na true
    if (event.code === "ArrowLeft" && myGameArea.gameState === "started" ) {
        keys[event.code] = true;
    }

    if (event.code === "ArrowRight" && myGameArea.gameState === "started") {
        keys[event.code] = true;
    }   
});

document.addEventListener("keyup", function(event) {
    // kad se puste tipke za lijevo/desno postavlja se u objektu keys na false
    if (event.code === "ArrowLeft" && myGameArea.gameState === "started" ) {
        keys[event.code] = false;
    }

    if (event.code === "ArrowRight" && myGameArea.gameState === "started") {
        keys[event.code] = false;
    }   
});

// poziv funkcije za pokretanje igre
startGame();