import { draw9slice, trimCanvas } from "./util";
import fuzzysort from "fuzzysort";
import { fontNames } from "./langinit.js"

if (localStorage.getItem("fontLanguage") === null) {
    localStorage.setItem("fontLanguage", fontNames["en"]);
}

const colorFetch = await fetch("https://nkas.pages.dev/nk_data/colors.json");
let colorData = await colorFetch.json();

const myFont = new FontFace('PEB', "url('/nikke-font-generator/fonts/" + localStorage.getItem("fontLanguage").replace("*", "ExtraBold") + "')");
await myFont.load();
document.fonts.add(myFont);

const myFont2 = new FontFace('PB', "url('/nikke-font-generator/fonts/" + localStorage.getItem("fontLanguage").replace("*", "Bold") + "')");
await myFont2.load();
document.fonts.add(myFont2);

const myFont3 = new FontFace('PSB', "url('/nikke-font-generator/fonts/Pretendard-SemiBold.ttf')");
await myFont3.load();
document.fonts.add(myFont3);

//

const bubble = new Image();
bubble.crossOrigin = "anonymous"
bubble.src = `/nikke-font-generator/images/bubble/bubble.png`;

const randomBubble = [
    "Into the fire, to the flames...",
    "I'm caught in your whisper...",
    "Blazing fire within my veins!",
    "Uh, feelin' like I'm ready for the limelight, waitin' for the right time to unleash...",
    "Mind over matter, coming straight from underground...",
    "Where do we go from here? I really can't see the way...",
    "Dancing... under the moonlight... Moving apart... the life of the stars tonight...",
    "Can this be the end?",
    "Forward march!",
    "Hurricane, rain, the entrance to my reign...",
    "I may be a weap; my heart is alive and cries...",
    "Steel in stillness...",
    "Rêve d'ordinarie, vis d'espérance...",
    "Heart is racing here now... Never wanna wake out...",
    "La tristesse est futile\nLes promesses sont galvanisées\nAinsi l'espoir se répare\nPour que s'éveille l'aube rêvée\nNon.....",
    "I'm so hypnotized, by the sound of your heartbeat...",
    "Free my mind, no longer blind...",
    "You can never judge my ways...",
    "My oath, a soldier and protector...",
    "A light of hope and through justice...",
    "This one is real fire!",
    "It's time to slay them, to claim our names back...",
    "Hear the storm awaken me!",
    "Conquer and claim everything that shines bright, for I will give it a new life, perfection...",
    "Stepping on the gas, no brake light...",
    "Get up! Daybreak! Look at the light!",
    "Woah oh... you call me by my name... like you always knew... on my way to you...!",
    "We have no idea the damage we have done...",

    "All eyes on me...",
    "Made for TV, I know they whisper when they walk by...",
    "24/7 I'm in the spotlight, twinkle, twinkle!",
    "Shining head to toe, I don't know, but I'm just glowing everywhere...",
    "Funny how I'm so feeling sweet, by just walking down the street...",

    "Count on me like one, two three...",
    "Spell on you like ABC...",
    "Twinkle, twinkle, shining stars...",
    "Sometimes I, cannot find, what's in front of me because of blurry vision...",
    "Sometimes I, don't know why, but it doesn't matter finally I'm free, to follow my instinct!",

    "I'm chasing your heart!",
    "I'm sentimental, microromantic...",
    "When you need a hand, promise I'll be there for you...",
    "Peep peep peep, Perseid's comet, the danger's getting deeper...",
    "Cosmic gals, we're here to solve it, dare you to chase your dream...",

    "Click me, double tap, fill up my heart...",
    "I'll be your, clickbait, clickbait, 마치 팝업처럼...",
    "I can't get enough 'til you click, click, click, click!",
    "Scroll... all the way down, and it's still me!",
    "Popping on your every single feed...",
    "We the headline, not the ending...",

    "The cosmos graphed a plane to make the stars align...",
    "Not just pixels on Discord!",
    "I just, wanna, fly me, to the moon..."
];

//

const bubbleCanvas = document.getElementById("bubble-canvas");
const bubbleCtx = bubbleCanvas.getContext("2d", { willReadFrequently: true });

const inputName = document.getElementById("name");
const inputDialog = document.getElementById("dialog");
const inputColor = document.getElementById("color");

inputName.addEventListener("input", draw);
inputDialog.addEventListener("input", draw);
inputColor.addEventListener("input", draw);

const buttonDraw = document.getElementById("generate");
const buttonDownload = document.getElementById("download");
const buttonAutoColor = document.getElementById("autocolor-toggle");
const buttonAutoScale = document.getElementById("autoscale-toggle");

buttonDraw.addEventListener("click", draw);
buttonDownload.addEventListener("click", downloadImage);

buttonAutoColor.addEventListener("click", () => {
    autocolor = !autocolor;
    buttonAutoColor.innerHTML = `<span>Automatically change Color Bar: ${autocolor ? "ON" : "OFF"}</span>`;
});

let bubbleScale = 1.2;
let autoscale = true;

buttonAutoScale.addEventListener("click", () => {
    autoscale = !autoscale;
    buttonAutoScale.innerHTML = `<span>Automatically scale down: ${autoscale ? "ON" : "OFF"}</span>`;
    draw();
});

const selectScale = document.getElementById("quality-scale");
selectScale.addEventListener("input", () => {
    bubbleScale = parseFloat(selectScale.value);
    draw();
});

function draw() {
    if (!loaded) return;

    const bubbleShadowPadding = 22;
    const bubble9SliceSquare = [
        bubbleShadowPadding,
        bubbleShadowPadding,
        468,
        115
    ];
    const bubbleMaxWidth = bubbleShadowPadding * 2 + 388 * bubbleScale;

    bubbleCtx.clearRect(0, 0, bubbleCanvas.width * bubbleScale, bubbleCanvas.height * bubbleScale);
    bubbleCanvas.width = 1000 * bubbleScale;
    bubbleCanvas.height = 2000 * bubbleScale;

    bubbleCtx.shadowColor = inputColor.value + "80";
    bubbleCtx.shadowBlur = 3;

    const colorBarPos = bubbleShadowPadding + 16 * bubbleScale;
    bubbleCtx.fillStyle = inputColor.value;
    bubbleCtx.fillRect(colorBarPos, colorBarPos, 4 * bubbleScale, 20 * bubbleScale)

    bubbleCtx.shadowColor = "#ffffff00";
    bubbleCtx.shadowBlur = 0;

    const nameX = bubbleShadowPadding + (16 + 4 + 8 + 2) * bubbleScale;
    const nameY = bubbleShadowPadding + (16 + 11) * bubbleScale;

    bubbleCtx.font = `${18 * bubbleScale}px PEB`;
    bubbleCtx.letterSpacing = `${0.4 * bubbleScale}px`;
    bubbleCtx.fillStyle = "#fff";
    bubbleCtx.textBaseline = "middle";
    bubbleCtx.fillText(inputName.value, nameX, nameY);

    const nameWidth = bubbleCtx.measureText(inputName.value).width;

    bubbleCtx.font = `${17 * bubbleScale}px PB`;
    bubbleCtx.letterSpacing = `${0.2 * bubbleScale}px`;
    bubbleCtx.fillStyle = "#ddd";
    bubbleCtx.textBaseline = "top";

    const dialogMaxWidth = bubbleMaxWidth - bubbleShadowPadding * 2 - 16 * 4 * bubbleScale;

    // bubbleCtx.fillRect(bubbleShadowPadding + 16 + 4 + 8 + 2, bubbleShadowPadding + 16 + 32, dialogMaxWidth, 100);

    const dialogX = bubbleShadowPadding + (16 + 4 + 8 + 2) * bubbleScale;
    const dialogY = bubbleShadowPadding + (16 + 36) * bubbleScale;

    let lines = getLinesForParagraphs(bubbleCtx, inputDialog.value, dialogMaxWidth);
    let yoffset = 26 * bubbleScale;

    let maxWidth = 0;
    let lastY = 0;

    for (let i = 0; i < lines.length; i++) {
        bubbleCtx.fillText(lines[i] || "", dialogX, dialogY + i * yoffset, dialogMaxWidth);

        const metrics = bubbleCtx.measureText(lines[i]);

        if (metrics.width > maxWidth) {
            maxWidth = metrics.width;
        }

        lastY = dialogY + i * yoffset;
    }

    bubbleCtx.globalCompositeOperation = "destination-over";
    const calcBubbleWidth = Math.min(bubbleMaxWidth, maxWidth + dialogX * 2);
    const calcBubbleHeight = lastY + yoffset + 16 * bubbleScale + 20;
    draw9slice(bubbleCtx, bubble, bubble9SliceSquare, 0, 0, Math.max(calcBubbleWidth, 300 * bubbleScale, nameWidth + nameX * 2), calcBubbleHeight);
    bubbleCtx.globalCompositeOperation = "source-over";

    const newCanvas = trimCanvas(bubbleCanvas);

    const invS = 1 / bubbleScale;
    const scaledX = newCanvas.width * (autoscale ? invS : 1);
    const scaledY = newCanvas.height * (autoscale ? invS : 1);

    bubbleCanvas.width = scaledX;
    bubbleCanvas.height = scaledY;
    bubbleCtx.drawImage(newCanvas, 0, 0, scaledX, scaledY);
}

function getLines(ctx, text, maxWidth) {
    const separator = text.includes(" ") ? " " : "";
    var words = text.split(separator);
    var lines = [];
    var currentLine = words[0];

    for (var i = 1; i < words.length; i++) {
        var word = words[i];
        var width = ctx.measureText(currentLine + separator + word).width;
        if (width < maxWidth) {
            currentLine += separator + word;
        } else {
            lines.push(currentLine);
            currentLine = word;
        }
    }
    lines.push(currentLine);
    return lines;
}

function getLinesForParagraphs(ctx, text, maxWidth) {
    let ass = text.split("\n").map(para => getLines(ctx, para, maxWidth))
    let res = []

    for (let i = 0; i < ass.length; i++) {
        for (let j = 0; j < ass[i].length; j++) {
            res.push(ass[i][j]);
        }
    }

    return res;
}

function downloadImage() {
    var link = document.createElement('a');
    var canvas = document.getElementById('bubble-canvas')
    link.download = 'nikke-speech-bubble.png';
    link.href = canvas.toDataURL();
    link.click();
    link.remove();
}

let autocolor = true;

function autogent() {
    var text = inputName.value;

    if (autocolor) {
        for (const i of Object.keys(colorData)) {
            if (i.toLowerCase().trim() === text.toLowerCase().trim()) {
                inputColor.value = colorData[i];
                color = colorData[i];
            }
        }
    }

    draw();
}

inputName.addEventListener("input", autogent);
inputDialog.addEventListener("input", autogent);

let loaded = false;

setTimeout(() => {
    inputName.value = "Anis";
    // inputDialog.value = randomBubble[Math.floor(Math.random() * (randomBubble.length - 1))];
    inputDialog.value = "The quick brown fox jumps over the lazy dog.";
    inputColor.value = "#f3b935";

    loaded = true;
    draw();

    inputName.value = "";
    inputDialog.value = "";
    inputColor.value = "#fff";
}, 3000)

//

const colorsMain = document.getElementById("colors-main");
const colorsSearch = document.getElementById("colors-search");
const colorsOpen = document.getElementById("colors-open");
const colorsClose = document.getElementById("colors-close");
const colorsList = document.getElementById("colors-list");
const colorsAdd = document.getElementById("colors-add");

colorsOpen.addEventListener("click", () => {
    colorsMain.style.display = null;
});

colorsClose.addEventListener("click", () => {
    colorsMain.style.display = "none";
});

colorsSearch.addEventListener("input", () => {
    updateColorsList();
});

colorsAdd.addEventListener("click", () => {
    colorData["New Color Definition"] = "#ffffff";
    updateColorsList();
})

// let colorKeyElements = [];

function updateColorsList() {
    colorsList.innerHTML = "";
    // colorKeyElements = [];
    const results = fuzzysort.go(colorsSearch.value, Object.keys(colorData), { all: true });

    for (const i of results) {
        const div = document.createElement("div");
        div.classList.add("input-option");
        div.classList.add("option-no-hover");

        const colorKey = document.createElement("input");
        colorKey.classList.add("fullwidth");
        colorKey.type = "text";
        colorKey.value = i.target;
        colorKey.onchange = () => {
            // recreate the entire dict to accomodate for position changes
            let ass = {};
            for (const j of Object.keys(colorData)) {
                if (j === i.target) {
                    ass[colorKey.value] = colorData[i.target];
                } else {
                    ass[j] = colorData[j];
                }
            }
            colorData = ass;

            updateColorsList();
            // colorKeyElements[Object.keys(colorData).indexOf(colorKey.value)].focus()
            draw();
        }
        // colorKeyElements.push(colorKey);

        const buttonTray = document.createElement("div");
        buttonTray.classList.add("button-tray");

        const removeColor = document.createElement("div");
        removeColor.classList.add("input-button");
        removeColor.classList.add("square");
        removeColor.innerHTML = `<i class="bx bx-trash"></i>`
        removeColor.onclick = () => {
            delete colorData[i.target];
            updateColorsList();
            draw()
        }
        buttonTray.appendChild(removeColor);

        const setColor = document.createElement("input");
        setColor.classList.add("input-button");
        setColor.classList.add("square");
        setColor.type = "color";
        setColor.value = colorData[i.target];
        setColor.oninput = () => {
            colorData[i.target] = setColor.value;
            draw()
        }
        buttonTray.appendChild(setColor);

        const applyColor = document.createElement("div");
        applyColor.classList.add("input-button");
        applyColor.classList.add("square");
        applyColor.innerHTML = `<i class="bx bxs-paint"></i>`
        applyColor.onclick = () => {
            document.getElementById('color').value = colorData[i.target];
            color = colorData[i.target];

            draw();

            colorsClose.dispatchEvent(new Event("click"));
        }
        buttonTray.appendChild(applyColor);

        div.appendChild(colorKey);
        div.appendChild(buttonTray);

        colorsList.appendChild(div);
    }
}

updateColorsList();

document.promptText = "You might have changes in the current Speech Bubble. Are you sure you want to change your font?";