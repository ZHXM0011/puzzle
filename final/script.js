console.log("JavaScript is connected!");

// Select all puzzle pieces
const pieces = document.querySelectorAll(".piece");
const gameArea = document.getElementById("game-area");
const resetButton = document.getElementById("reset-button");

// Store the selected piece
let selectedPiece = null;

// Store the distance between the mouse and the piece
let offsetX = 0;
let offsetY = 0;

let zIndex = 1;

// Store the initial positions
const initialPositions = [];

pieces.forEach(function(piece) {

    initialPositions.push({
        left: piece.offsetLeft,
        top: piece.offsetTop
    });

    // Select a piece when the mouse is pressed
    piece.addEventListener("mousedown", function(event) {

        event.preventDefault();

        selectedPiece = piece;

        const rect = piece.getBoundingClientRect();

        offsetX = event.clientX - rect.left;
        offsetY = event.clientY - rect.top;

        // Bring the selected piece to the front
        zIndex++;
        piece.style.zIndex = zIndex;
    });
});

// Move the selected piece with the mouse
document.addEventListener("mousemove", function(event) {

    if (selectedPiece !== null) {

        const gameRect = gameArea.getBoundingClientRect();

        let x = event.clientX - gameRect.left - offsetX;
        let y = event.clientY - gameRect.top - offsetY;

        // Keep the piece inside the game area
        x = Math.max(0, Math.min(
            x,
            gameArea.clientWidth - selectedPiece.offsetWidth
        ));

        y = Math.max(0, Math.min(
            y,
            gameArea.clientHeight - selectedPiece.offsetHeight
        ));

        selectedPiece.style.left = x + "px";
        selectedPiece.style.top = y + "px";
    }
});

// Release the piece when the mouse is released
document.addEventListener("mouseup", function() {

    selectedPiece = null;

});

// Reset all pieces to their initial positions
resetButton.addEventListener("click", function() {

    selectedPiece = null;
    zIndex = 1;

    pieces.forEach(function(piece, index) {

        piece.style.left = initialPositions[index].left + "px";
        piece.style.top = initialPositions[index].top + "px";
        piece.style.zIndex = 1;

    });

});
