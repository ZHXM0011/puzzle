
// Select webpage elements

const pieces = document.querySelectorAll(".piece");
const gameArea = document.getElementById("game-area");
const puzzleBase = document.getElementById("puzzle-base");
const resetButton = document.getElementById("reset-button");
const rotateButton = document.getElementById("rotate-button");
const completionMessage = document.getElementById("completion-message");

let selectedPiece = null;
let draggingPiece = null;

let offsetX = 0;
let offsetY = 0;
let zIndex = 1;

const initialPositions = [];

// Initialize puzzle pieces

pieces.forEach(function(piece) {

    initialPositions.push({
        left: piece.offsetLeft,
        top: piece.offsetTop
    });

    piece.dataset.rotation = 0;

    piece.addEventListener("mousedown", function(event) {

        if (event.button !== 0) return;

        event.preventDefault();

        pieces.forEach(function(item) {
            item.classList.remove("selected");
        });

        selectedPiece = piece;
        draggingPiece = piece;

        piece.classList.add("selected");

        offsetX = event.clientX - piece.offsetLeft;
        offsetY = event.clientY - piece.offsetTop;

        zIndex++;
        piece.style.zIndex = zIndex;
    });
});

// Dragging interaction

document.addEventListener("mousemove", function(event) {

    if (draggingPiece === null) return;

    let x = event.clientX - offsetX;
    let y = event.clientY - offsetY;

    x = Math.max(0, Math.min(
        x,
        gameArea.clientWidth - draggingPiece.offsetWidth
    ));

    y = Math.max(0, Math.min(
        y,
        gameArea.clientHeight - draggingPiece.offsetHeight
    ));

    draggingPiece.style.left = x + "px";
    draggingPiece.style.top = y + "px";

    completionMessage.hidden = true;
});

document.addEventListener("mouseup", function() {

    if (draggingPiece !== null) {
        draggingPiece = null;
        checkCompletion();
    }
});

// Rotation interaction

function rotatePiece() {

    if (selectedPiece === null) return;

    let rotation = Number(selectedPiece.dataset.rotation);

    rotation = (rotation + 45) % 360;

    selectedPiece.dataset.rotation = rotation;

    selectedPiece.style.transform =
        "rotate(" + rotation + "deg)";

    checkCompletion();
}

// Rotate by pressing R

document.addEventListener("keydown", function(event) {

    if (event.key.toLowerCase() === "r" && !event.repeat) {
        rotatePiece();
    }
});

// Rotate by clicking the button

rotateButton.addEventListener("click", rotatePiece);

// Define the geometric outline of each piece

function getPolygon(piece) {

    const w = parseFloat(getComputedStyle(piece).width);
    const h = parseFloat(getComputedStyle(piece).height);

    if (piece.classList.contains("square")) {

        return [
            [0, 0],
            [w, 0],
            [w, h],
            [0, h]
        ];

    } else if (piece.classList.contains("parallelogram")) {

        return [
            [w / 3, 0],
            [w, 0],
            [w * 2 / 3, h],
            [0, h]
        ];

    } else {

        return [
            [0, 0],
            [w, 0],
            [0, h]
        ];
    }
}

// Check whether the puzzle is completed

function checkCompletion() {

    const width = puzzleBase.clientWidth;
    const height = puzzleBase.clientHeight;

    const canvas = document.createElement("canvas");

    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d", {
        willReadFrequently: true
    });

    const coverage = new Uint8Array(width * height);

    let totalArea = 0;

    pieces.forEach(function(piece) {

        ctx.clearRect(0, 0, width, height);

        const w = parseFloat(getComputedStyle(piece).width);
        const h = parseFloat(getComputedStyle(piece).height);

        const x = piece.offsetLeft - puzzleBase.offsetLeft;
        const y = piece.offsetTop - puzzleBase.offsetTop;

        const rotation =
            Number(piece.dataset.rotation) * Math.PI / 180;

        const polygon = getPolygon(piece);

        ctx.save();

        ctx.translate(x + w / 2, y + h / 2);
        ctx.rotate(rotation);
        ctx.translate(-w / 2, -h / 2);

        ctx.beginPath();

        polygon.forEach(function(point, index) {

            if (index === 0) {
                ctx.moveTo(point[0], point[1]);
            } else {
                ctx.lineTo(point[0], point[1]);
            }
        });

        ctx.closePath();
        ctx.fillStyle = "black";
        ctx.fill();

        ctx.restore();

        const pixels = ctx.getImageData(
            0, 0, width, height
        ).data;

        for (let i = 0; i < coverage.length; i++) {

            if (pixels[i * 4 + 3] > 127) {
                coverage[i]++;
            }
        }

        // Calculate the area of the polygon

        let area = 0;

        for (let i = 0; i < polygon.length; i++) {

            const next = (i + 1) % polygon.length;

            area += polygon[i][0] * polygon[next][1]
                  - polygon[next][0] * polygon[i][1];
        }

        totalArea += Math.abs(area) / 2;
    });

    let coveredPixels = 0;
    let overlappingPixels = 0;
    let insidePixels = 0;

    for (let i = 0; i < coverage.length; i++) {

        if (coverage[i] > 0) {
            coveredPixels++;
        }

        if (coverage[i] > 1) {
            overlappingPixels++;
        }

        insidePixels += coverage[i];
    }

    const boardArea = width * height;

    const coverageRatio = coveredPixels / boardArea;
    const overlapRatio = overlappingPixels / boardArea;

    const outsideRatio =
        Math.max(0, totalArea - insidePixels) / boardArea;

    // Allow a small margin of error

  const completed =
    coverageRatio >= 0.97 &&
    overlapRatio <= 0.03 &&
    outsideRatio <= 0.03;

    completionMessage.hidden = !completed;

    console.log("Coverage:", coverageRatio);
    console.log("Overlap:", overlapRatio);
    console.log("Outside:", outsideRatio);
}

// Reset puzzle

resetButton.addEventListener("click", function() {

    selectedPiece = null;
    draggingPiece = null;
    zIndex = 1;

    pieces.forEach(function(piece, index) {

        piece.style.left =
            initialPositions[index].left + "px";

        piece.style.top =
            initialPositions[index].top + "px";

        piece.style.transform = "rotate(0deg)";
        piece.style.zIndex = 1;

        piece.dataset.rotation = 0;
        piece.classList.remove("selected");
    });

    completionMessage.hidden = true;
});

