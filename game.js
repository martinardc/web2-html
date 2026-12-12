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
    drawGameState();
    requestAnimationFrame(updateGameArea);
}


function drawGameState() {
    const ctx = myGameArea.context;

    // ovo je kao neki homepage igre tj prije nego sto bas zapocne igra 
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
                ctx.fillRect(b.x, b.y, 30, 15);
            }
        }
    }

}

// kad se stisne space mijenja se gamestate u started, tj da je igra zapocela
document.addEventListener("keydown", function(event) {
    if (event.code === "Space" && myGameArea.gameState === "start") {
        myGameArea.gameState = "started";
        createBricks();
    }

});

// objekt za igraca
var myGamePiece = {

    update: function() {

    }
}

// poziv funkcije za pokretanje igre
startGame();