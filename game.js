function startGame() {
  myGameArea.start();
  updateGameArea();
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
        ctx.fillText("BREAKOUT", this.canvas.width/2, this.canvas.height/2);

        // dodavanje press space to begin
        ctx.font = "bold italic 18px Helvetica";
        ctx.textBaseline = 'top'

        // ovdje se racuna na kojoj se poziciji nalazi donji dio teksta breakout kako bi se izračunala vertikalna udaljenost od 10 pixela 
        const breakoutDim = ctx.measureText("BREAKOUT");
        const breakoutBottom = this.canvas.height / 2 + breakoutDim.actualBoundingBoxDescent;

        ctx.fillStyle = "white";
        ctx.fillText("Press SPACE to begin", this.canvas.width/2, 10 + breakoutBottom);    
    }

    else if (myGameArea.gameState === "started") {

    }

}

document.addEventListener("keydown", function(event) {

    if (event.code === "Space" && myGameArea.gameState === "start") {
        myGameArea.gameState = "started";
    }

});

// objekt za igraca
var myGamePiece = {
    width: 30,
    height: 30,
    x: 10,
    y: 120,

    update: function() {
        var ctx = myGameArea.context;
        ctx.fillStyle = "blue";
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }
}

// poziv funkcije za pokretanje igre
startGame();