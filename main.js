const socket = new WebSocket('https://wittiest-declinable-castiel.ngrok-free.dev');

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const CANVAS_WIDTH = 1000;
const CANVAS_HEIGHT = 500;
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;
let board = {};
var rect = canvas.getBoundingClientRect();
let color = 'blue';
let mode = 'write';
let pointcount = 0;
ctx.fillStyle = color;

let isDrawing = false;
const buttons = document.querySelectorAll('.btn');
buttons.forEach(b => {
    b.addEventListener('click', (e) => {
        if (e.target.id == 'erase') {
            mode = e.target.id;
        }
        else if (e.target.id == 'save') {
            saveBoard(board)
        }
        else if (e.target.id == 'drawboard') {
            drawBoard();
        }
        else if (e.target.id == 'download') {
            downloadBoard(canvas,ctx);
        }
        else if (e.target.id == 'customColor') {
            setCustomColor(ctx);
        }
        else {
            if (mode == 'erase') mode = 'write';

            color = e.target.id;
            ctx.fillStyle = e.target.id;
        }

    })
})
document.addEventListener('mousedown', (e) => {
    if (mode == 'write') {
        isDrawing = true;

        ctx.beginPath();
        ctx.moveTo(e.offsetX,e.offsetY);
    }

});

document.addEventListener('mouseup', (e) => {
    isDrawing = false;
    ctx.beginPath();
});


ctx.lineWidth = 5;
ctx.lineCap='round';
ctx.lineJoin='round';

canvas.addEventListener('mousemove', (e) => {
        if (mode == 'erase') {
            ctx.clearRect(e.clientX - rect.left, e.clientY - rect.top, 50, 50);
        }
        if (mode == 'write') {
            // board[pointcount] = { x: e.clientX - rect.left, y: e.clientY - rect.top, color };
            // console.log(board);
            // ctx.fillRect(e.clientX - rect.left, e.clientY - rect.top, 5, 5);
            // pointcount++;
            if(!isDrawing) return;
            ctx.strokeStyle = color;
            ctx.lineTo(e.offsetX,e.offsetY);
            boardCast(e.offsetX,e.offsetY);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(e.offsetX,e.offsetY);
            boardCast(e.offsetX,e.offsetY);
        }

    

})


document.addEventListener('keydown', (e) => {
    if (e.key == 'w') {
        mode = 'write';

    }
})

function saveBoard(points) {
    let storingdata = JSON.stringify(points);
    localStorage.setItem('board', storingdata);
    board = {};
    clearBoard(ctx);
}

function drawBoard() {
    const points = JSON.parse(localStorage.getItem('board'));
    console.log(points);
    Object.entries(points).forEach(([key, value]) => {
        ctx.fillStyle = value.color;
        ctx.fillRect(value.x, value.y, 5, 5);
    })
    board = points;
}


function clearBoard(ctx) {
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
}

function downloadBoard(canvas,ctx) {
    ctx.save();
    ctx.globalCompositeOperation = 'destination-over';
    ctx.fillStyle = 'white';
    ctx.fillRect(0,0,CANVAS_WIDTH,CANVAS_HEIGHT);
    ctx.restore();
    var canvasUrl = canvas.toDataURL('image/jpg');
    const creatEl = document.createElement('a');
    creatEl.href = canvasUrl;
    creatEl.download = "my-canvas-image";
    creatEl.click();
    creatEl.remove();
}

function setCustomColor(ctx){
    let customColor = document.getElementById('colorField').value;
    console.log(color);
    color = customColor;
}

function boardCast(x,y){
    let offsetValue = {}
    offsetValue['x']=x;
    offsetValue['y']=y;
    socket.send(JSON.stringify(offsetValue));
}

socket.onmessage = (event)=>{
    console.log(event.data)
    const jsonData = JSON.parse(event.data);
    console.log(jsonData);
    ctx.beginPath();
    ctx.moveTo(jsonData.x,jsonData.y);
    ctx.lineTo(jsonData.x,jsonData.y);
    ctx.stroke();
}