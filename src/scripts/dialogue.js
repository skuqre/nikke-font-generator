import { draw9slice, eyeOn, eyeOff, translateCoordinates } from "./util.js";
import { fontNames } from "./langinit.js"
import fuzzysort from "fuzzysort";

const colorFetch = await fetch("https://nkas.pages.dev/nk_data/colors.json");
let colorData = await colorFetch.json();

if (localStorage.getItem("fontLanguage") === null) {
    localStorage.setItem("fontLanguage", fontNames["en"]);
}

const canvas = document.getElementById("dialogue-canvas");
const ctx = canvas.getContext("2d", { willReadFrequently: true });

const choices = document.getElementById("choices");
const actionBox = document.getElementById("actionbox");

const myFont = new FontFace('PEB', "url('/nikke-font-generator/fonts/" + localStorage.getItem("fontLanguage").replace("*", "ExtraBold") + "')");
await myFont.load();
document.fonts.add(myFont);

const myFont2 = new FontFace('PB', "url('/nikke-font-generator/fonts/" + localStorage.getItem("fontLanguage").replace("*", "Bold") + "')");
await myFont2.load();
document.fonts.add(myFont2);

const myFont3 = new FontFace('PSB', "url('/nikke-font-generator/fonts/Pretendard-SemiBold.ttf')");
await myFont3.load();
document.fonts.add(myFont3);

let text2 = '';
let subtext2 = '';
let size = 100;
let color = '#f5ba36';
let scalebg = 120;
let bgpos = [540, 540];

let arrowOn = true;
let controlsOn = true;
let uiOn = true;
let uiOnly = false;
let drawfil = true;
let gsnum = 0;
let blnum = 0;
let brnum = 100;

const xPosBG = document.getElementById("xposbg");
const yPosBG = document.getElementById("yposbg");
const scaleBg = document.getElementById("scalebg");

const xPosNa = document.getElementById("xposna");
const yPosNa = document.getElementById("yposna");

const camX = document.getElementById("camx");
const camY = document.getElementById("camy");
const camZoom = document.getElementById("camzoom");

const xPosCN = document.getElementById("xposcn");
const yPosCN = document.getElementById("yposcn");
const xPosDT = document.getElementById("xposdt");
const yPosDT = document.getElementById("yposdt");
const xPosDC = document.getElementById("xposdc");
const yPosDC = document.getElementById("yposdc");
const xPosCB = document.getElementById("xposcb");
const yPosCB = document.getElementById("yposcb");
const xPosAR = document.getElementById("xposar");
const yPosAR = document.getElementById("yposar");

let canvassize = [1080, 1080];
let padding = true;
let autocolor = true;

let wmrk = new Image();
wmrk.crossOrigin = "anonymous"
wmrk.src = `/nikke-font-generator/favicon.png`;

let arrow = new Image();
arrow.crossOrigin = "anonymous"
arrow.src = `/nikke-font-generator/images/dialogue/arrow.png`;

let controls = new Image();
controls.crossOrigin = "anonymous"
controls.src = `/nikke-font-generator/images/dialogue/controls/hideskip.png`;

let choicepng = new Image();
choicepng.crossOrigin = "anonymous"
choicepng.src = `/nikke-font-generator/images/dialogue/choice_9slice.png`;

let chars = [
    {
        x: 1080 / 2,
        y: 1080 / 2,
        scale: 1.0,
        visible: true,
        linkIndex: 0,
        id: "NFG_ANIS"
    }
]

var anis = new Image();
anis.src = `/nikke-font-generator/images/dialogue/anis.png`;
anis.onload = (_) => {
    generateText(text2, subtext2);
}

let loadedImages = {
    "NFG_ANIS": anis
}

let bg = new Image();
bg.crossOrigin = "anonymous"
bg.src = `/nikke-font-generator/images/dialogue/bgs/CommanderRoom.png`;

let lmesh = new Image();
lmesh.crossOrigin = "anonymous"
lmesh.src = `/nikke-font-generator/images/dialogue/choice_mesh.png`;

let rmesh = new Image();
rmesh.crossOrigin = "anonymous"
rmesh.src = `/nikke-font-generator/images/dialogue/choice_mesh_f.png`;

let ltri = new Image();
ltri.crossOrigin = "anonymous"
ltri.src = `/nikke-font-generator/images/dialogue/choice_tri_glow.png`;

let rtri = new Image();
rtri.crossOrigin = "anonymous"
rtri.src = `/nikke-font-generator/images/dialogue/choice_tri_glow_f.png`;

// choice canvas (for mesh design and other things)
const choiceCanvas = document.createElement("canvas");
const choiceCanvasCtx = choiceCanvas.getContext("2d");

let rng = [
    "This feels... different.",
    "Something's wrong. I can feel it.",
    "I don't feel right...",
    "You look different today."
]

setTimeout(() => {
    generateText("Anis", rng[Math.round(Math.random() * (rng.length - 1))]);
    updateCharList();
}, 2000);

let tpos = [126, 883 + 12];
let dpos = [125, 929];
let cpos = [110, 883];
let copos = [677, 13];
let arpos = [953, 1027];

let coposoffset = [-102, -11];

let campos = [540, 540];
let camzoom = 0.0;

let tsize = 23;
let dsize = 22;
let scaledc = 100;
let scalecb = 100;
let scalear = 100;

let scalena = 100;

let dvig = new Image();
dvig.crossOrigin = "anonymous"
dvig.src = `/nikke-font-generator/images/dialogue/newgradient/gradientD_S.png`;

let lvig = new Image();
lvig.crossOrigin = "anonymous"
lvig.src = `/nikke-font-generator/images/dialogue/newgradient/gradientL.png`;

let rvig = new Image();
rvig.crossOrigin = "anonymous"
rvig.src = `/nikke-font-generator/images/dialogue/newgradient/gradientR.png`;

let uvig = new Image();
uvig.crossOrigin = "anonymous"
uvig.src = `/nikke-font-generator/images/dialogue/newgradient/gradientU.png`;

let bvig = new Image();
bvig.crossOrigin = "anonymous"
bvig.src = `/nikke-font-generator/images/dialogue/newgradient/gradientD_C.png`;

let mesh = new Image();
mesh.crossOrigin = "anonymous"
mesh.src = `/nikke-font-generator/images/dialogue/mesh.png`;

let action = new Image();
action.crossOrigin = "anonymous"
action.src = `/nikke-font-generator/images/dialogue/actionbox.png`;

function drawGradients(haschoices) {
    if (uiOnly) {
        return;
    }
    ctx.globalCompositeOperation = "multiply";
    ctx.drawImage(uvig, 0, 0, canvassize[0], uvig.height);

    if (!padding) {
        ctx.drawImage(lvig, 0, 0, lvig.width, canvassize[1]);
        ctx.drawImage(rvig, canvassize[0] - rvig.width, 0, rvig.width, canvassize[1]);
    } else {
        ctx.fillStyle = "#000000";
        ctx.fillRect(0, 0, (canvassize[0] - canvassize[1]) / 2, canvassize[1]);
        ctx.fillRect(canvassize[0] - (canvassize[0] - canvassize[1]) / 2, 0, (canvassize[0] - canvassize[1]) / 2, canvassize[1]);

        ctx.drawImage(lvig, (canvassize[0] - canvassize[1]) / 2, 0, lvig.width, canvassize[1]);
        ctx.drawImage(rvig, canvassize[0] - (canvassize[0] - canvassize[1]) / 2 - rvig.width, 0, rvig.width, canvassize[1]);
    }

    if (haschoices) {
        ctx.drawImage(bvig, 0, canvassize[1] - bvig.height, canvassize[0], bvig.height);
        ctx.globalCompositeOperation = "source-over";
    } else {
        ctx.font = dsize + "px PB";
        ctx.letterSpacing = "0.2px";
        ctx.fillStyle = "#dcdcdc";
        ctx.textBaseline = "top";

        let lines = getLinesForParagraphs(ctx, subtext2, canvassize[0] - 250)
        ctx.letterSpacing = "0px";
        var downVigHeight = Math.max(322 + 39 * (lines.length - 2), 322);

        draw9slice(ctx, dvig, [0, 111, 1080, 211], 0, canvassize[1] - downVigHeight, canvassize[0], downVigHeight);
        ctx.globalCompositeOperation = "source-over";

        // create temp canvas to put the weird mesh thing
        if (mesh.complete) {
            const meshCanvas = meshMap.get(color);
            const meshX = canvassize[0] - mesh.naturalWidth;
            const meshY = canvassize[1] - mesh.naturalHeight;

            if (meshCanvas) {
                ctx.drawImage(meshCanvas, meshX, meshY);
            } else {
                const canvasTemp = document.createElement("canvas");
                canvasTemp.width = mesh.naturalWidth;
                canvasTemp.height = mesh.naturalHeight;

                const ctxTemp = canvasTemp.getContext("2d");
                ctxTemp.drawImage(mesh, 0, 0);
                ctxTemp.globalCompositeOperation = "multiply";
                ctxTemp.fillStyle = color;
                ctxTemp.fillRect(0, 0, canvasTemp.width, canvasTemp.height);
                ctxTemp.globalCompositeOperation = "destination-in";
                ctxTemp.drawImage(mesh, 0, 0);

                meshMap.set(color, canvasTemp);

                ctx.drawImage(canvasTemp, meshX, meshY);
            }
        }
    }
}


const meshMap = new Map();

const generate = document.getElementById("generate");
const character = document.getElementById("character");
const dialog = document.getElementById("dialog");

generate.addEventListener('click', () => {
    var text = document.getElementById('character').value;
    var subtext = document.getElementById('dialog').value;

    generateText(text, subtext);
});

let autogen = true;

generate.oncontextmenu = (e) => {
    e.preventDefault();

    autogen = !autogen;

    generate.innerHTML = autogen ? 'Refresh' : 'Generate';
    generate.disabled = autogen;
}

function autogent() {
    if (autogen) {
        var text = character.value;

        if (autocolor) {
            for (const i of Object.keys(colorData)) {
                if (i.toLowerCase().trim() === text.toLowerCase().trim()) {
                    document.getElementById('color').value = colorData[i];
                    color = colorData[i];
                }
            }
        }

        var subtext = document.getElementById('dialog').value;
        generateText(text, subtext)
    }
}

character.oninput = autogent;
dialog.oninput = autogent;

const clearBg = document.getElementById("clear-bg");
const imgSize = document.getElementById("size");
const cotype = document.getElementById("cotype");
const colorBar = document.getElementById("color");

clearBg.addEventListener('click', () => {
    bg.src = '/nikke-font-generator/images/transparent.png';
    bg.onload = function () {
        generateText(text2, subtext2);
    }
});

imgSize.addEventListener('change', () => {
    size = parseInt(document.getElementById('size').value);
    generateText(text2, subtext2)
});

cotype.addEventListener('change', () => {
    let n = cotype.value;

    let prev = [coposoffset[0], coposoffset[1]];

    let add = n.endsWith("cancel") ? -33 : 0;
    if (n.startsWith('auto')) {
        coposoffset = [-6 + add, -6];
    } else if (n.startsWith('hide')) {
        coposoffset = [-102 + add, -11];
    }

    copos[0] += (coposoffset[0] - prev[0]) * (scaledc / 100);
    copos[1] += (coposoffset[1] - prev[1]) * (scaledc / 100);

    controls.src = `/nikke-font-generator/images/dialogue/controls/${n}.png`;
    controls.onload = () => {
        generateText(text2, subtext2)
    }
});

colorBar.addEventListener('change', () => {
    color = colorBar.value;
    generateText(text2, subtext2)
});

const backgroundsData = await (await fetch("https://nkas.pages.dev/nk_data/backgrounds.json")).json();
const backgrounds = Object.keys(backgroundsData).map(e => ({ name: backgroundsData[e], file: e }));

const bgSearch = document.getElementById("bg-search");
bgSearch.addEventListener("change", () => {
    const result = fuzzysort.go(bgSearch.value.trim(), backgrounds, {limit: 1, keys: ["file", "name"]});

    if (result[0]) {
        bg.src = `https://backgrounds.einkk.moe/${result[0].obj.file}.png`;
        console.log(bg.src);
        bg.onload = () => {
            if (bg.width > bg.height) {
                if (bgautofit) {
                    scalebg = (canvassize[1] / bg.height) * 100;
                    document.getElementById('scalebg').value = parseInt(scalebg);
                }
                bgpos = [(canvassize[0] - 1080 * (bg.width / bg.height)) / 2, 0];
            } else {
                if (bgautofit) {
                    scalebg = (canvassize[0] / bg.width) * 100;
                    document.getElementById('scalebg').value = parseInt(scalebg);
                }
                bgpos = [540, 540];
            }
            generateText(text2, subtext2)
        }
    }
});

const bgImgUp = document.getElementById("bg-img-up");
const chImgUp = document.getElementById("ch-img-up");

bgImgUp.addEventListener('change', () => {
    const fileList = bgImgUp.files;
    const filer = new FileReader();
    filer.onload = (e) => {
        bg.src = e.target.result;
        bg.onload = () => {
            if (bg.width > bg.height) {
                if (bgautofit) {
                    scalebg = (canvassize[1] / bg.height) * 100;
                    document.getElementById('scalebg').value = parseInt(scalebg);
                }
                bgpos = [(canvassize[0] - 1080 * (bg.width / bg.height)) / 2, 0];
            } else {
                if (bgautofit) {
                    scalebg = (canvassize[0] / bg.width) * 100;
                    document.getElementById('scalebg').value = parseInt(scalebg);
                }
                bgpos = [540, 540];
            }
            generateText(text2, subtext2)
        }
    };
    if (fileList.length > 0) {
        filer.readAsDataURL(fileList[0]);
    }
});

chImgUp.addEventListener('change', () => {
    const fileList = chImgUp.files;
    const filer = new FileReader();
    filer.onload = (e) => {
        let ch = new Image();
        ch.src = e.target.result;
        ch.onload = () => {
            generateText(text2, subtext2)
        }

        loadedImages[fileList[0].name] = ch;

        chars.push({
            x: 1080 / 2,
            y: 1080 / 2,
            scale: 1.0,
            visible: true,
            linkIndex: 0,
            id: fileList[0].name
        });

        curSelected = chars.length - 1;
        updateCharList();
        updateToolFields();
    };
    if (fileList.length > 0) {
        filer.readAsDataURL(fileList[0]);
    }
});

xPosBG.addEventListener('input', () => {
    bgpos[0] = parseInt(xPosBG.value);
    generateText(text2, subtext2)
});

yPosBG.addEventListener('input', () => {
    bgpos[1] = parseInt(yPosBG.value);
    generateText(text2, subtext2)
});

scaleBg.addEventListener('input', () => {
    scalebg = parseInt(scaleBg.value);
    generateText(text2, subtext2)
});

const scaleDc = document.getElementById("scaledc");
const scaleCb = document.getElementById("scalecb");
const scaleAr = document.getElementById("scalear");
const scaleNa = document.getElementById("scalena");


scaleDc.addEventListener('input', () => {
    let prev = scaledc / 100;
    scaledc = parseInt(scaleDc.value);
    copos[0] += controls.width * prev - controls.width * scaledc / 100;
    copos[1] -= controls.height * prev - controls.height * scaledc / 100;

    generateText(text2, subtext2)
});

scaleCb.addEventListener('input', () => {
    scalecb = parseInt(scaleCb.value);

    generateText(text2, subtext2)
});

scaleAr.addEventListener('input', () => {
    let prev = scalear / 100;
    scalear = parseInt(scaleAr.value);
    arpos[0] += arrow.width * prev - arrow.width * scalear / 100;
    arpos[1] += arrow.height * prev - arrow.height * scalear / 100;

    generateText(text2, subtext2)
});

scaleNa.addEventListener('input', () => {
    scalena = parseInt(scaleNa.value);
    generateText(text2, subtext2)
});

xPosNa.addEventListener('input', generateText.bind(text2, subtext2));
yPosNa.addEventListener('input', generateText.bind(text2, subtext2));

camX.addEventListener('input', () => {
    campos[0] = parseInt(camX.value);
    generateText(text2, subtext2)
});

camY.addEventListener('input', () => {
    campos[1] = parseInt(camY.value);
    generateText(text2, subtext2)
});

camZoom.addEventListener('input', () => {
    camzoom = parseFloat(camZoom.value) - 1.0;
    generateText(text2, subtext2)
});

document.querySelectorAll('#wca')[0].addEventListener('input', () => {
    let prevwidth = canvassize[0];
    canvassize[0] = parseInt(document.getElementById('wca').value);
    let diff = canvassize[0] - prevwidth;

    copos[0] += diff;
    arpos[0] += diff;

    xPosDC.value = copos[0];
    xPosAR.value = arpos[0];

    bgpos[0] += diff / 2;
    xPosBG.value = bgpos[0];

    campos[0] += diff / 2;

    for (const i of chars) {
        i.x += diff / 2;
    }

    if (canvassize[0] < canvassize[1]) {
        tpos[0] += diff / -2;
        dpos[0] += diff / -2;
        cpos[0] += diff / -2;
        arpos[0] += diff / 2;
    }

    yPosCN.value = tpos[0];
    yPosDT.value = dpos[0];
    yPosCB.value = cpos[0];
    yPosAR.value = arpos[0];

    generateText(text2, subtext2)
});

document.querySelectorAll('#hca')[0].addEventListener('input', () => {
    let prevheight = canvassize[1];
    canvassize[1] = parseInt(document.getElementById('hca').value);
    let diff = canvassize[1] - prevheight;

    tpos[1] += diff;
    dpos[1] += diff;
    cpos[1] += diff;
    arpos[1] += diff;

    yPosCN.value = tpos[1];
    yPosDT.value = dpos[1];
    yPosCB.value = cpos[1];
    yPosAR.value = arpos[1];

    bgpos[1] += diff / 2;
    yPosBG.value = bgpos[1];

    campos[1] += diff / 2;

    for (const i of chars) {
        i.y += diff / 2;
    }

    generateText(text2, subtext2)
});

xPosCN.addEventListener('input', () => {
    tpos[0] = parseInt(xPosCN.value);

    generateText(text2, subtext2)
});
yPosCN.addEventListener('input', () => {
    tpos[1] = parseInt(yPosCN.value);

    generateText(text2, subtext2)
});

xPosDT.addEventListener('input', () => {
    dpos[0] = parseInt(xPosDT.value);

    generateText(text2, subtext2)
});
yPosDT.addEventListener('input', () => {
    dpos[1] = parseInt(yPosDT.value);

    generateText(text2, subtext2)
});

xPosDC.addEventListener('input', () => {
    copos[0] = parseInt(xPosDC.value);

    generateText(text2, subtext2)
});
yPosDC.addEventListener('input', () => {
    copos[1] = parseInt(yPosDC.value);

    generateText(text2, subtext2)
});

xPosCB.addEventListener('input', () => {
    cpos[0] = parseInt(xPosCB.value);

    generateText(text2, subtext2)
});
yPosCB.addEventListener('input', () => {
    cpos[1] = parseInt(yPosCB.value);

    generateText(text2, subtext2)
});

xPosAR.addEventListener('input', () => {
    arpos[0] = parseInt(xPosAR.value);

    generateText(text2, subtext2)
});
yPosAR.addEventListener('input', () => {
    arpos[1] = parseInt(yPosAR.value);

    generateText(text2, subtext2)
});

bg.onload = () => {
    if (bg.width > bg.height) {
        bgpos = [(canvassize[0] - 1080 * (bg.width / bg.height)) / 2, 0];
    } else {
        bgpos = [540, 540];
    }
}

let sizetools = false;

document.getElementById('sizing-tool').style['display'] = "none";
document.querySelectorAll('#enable-sizing')[0].addEventListener('click', () => {
    sizetools = !sizetools
    document.getElementById('sizing-tool').style['display'] = sizetools ? "flex" : "none";
});

let dragbg = false;
let dragcam = false;

let dragcn = false;
let dragdt = false;
let dragdc = false;
let dragcb = false;
let dragar = false;
let dragna = false

let mousecapture = [0, 0];
let previousbg = [0, 0];
let previouscam = [0, 0];
let dragging = false;

let bgautofit = true;

let previouscn = [0, 0];
let previousdt = [0, 0];
let previousdc = [0, 0];
let previouscb = [0, 0];
let previousar = [0, 0];
let previousna = [0, 0];

canvas.addEventListener('pointerdown', (e) => {
    const uiBools = dragbg || dragcam || dragcn || dragdt || dragdc || dragcb || dragar || dragna;

    if (!uiBools) return;
    if (dragging) return;
    dragging = true;

    var coords = translateCoordinates(e, canvas);

    if (dragbg) {
        previousbg[0] = bgpos[0];
        previousbg[1] = bgpos[1];
    }
    if (dragcam) {
        previouscam[0] = campos[0];
        previouscam[1] = campos[1];
    }

    if (dragcn) {
        previouscn[0] = tpos[0];
        previouscn[1] = tpos[1];
    }
    if (dragdt) {
        previousdt[0] = dpos[0];
        previousdt[1] = dpos[1];
    }
    if (dragdc) {
        previousdc[0] = copos[0];
        previousdc[1] = copos[1];
    }
    if (dragcb) {
        previouscb[0] = cpos[0];
        previouscb[1] = cpos[1];
    }
    if (dragar) {
        previousar[0] = arpos[0];
        previousar[1] = arpos[1];
    }
    if (dragna) {
        previousna[0] = parseInt(xPosNa.value);
        previousna[1] = parseInt(yPosNa.value);
    }

    mousecapture[0] = coords[0];
    mousecapture[1] = coords[1];

    if (uiBools) {
        disableScroll();
    }
});

document.addEventListener('pointermove', (e) => {
    const uiBools = dragbg || dragcam || dragcn || dragdt || dragdc || dragcb || dragar || dragna;

    if (!uiBools) return;
    if (!dragging) return;

    var coords = translateCoordinates(e, canvas);
    const deltaX = coords[0] - mousecapture[0];
    const deltaY = coords[1] - mousecapture[1];

    if (dragbg) {
        bgpos[0] = Math.round(previousbg[0] + deltaX);
        bgpos[1] = Math.round(previousbg[1] + deltaY);
    }
    if (dragcam) {
        campos[0] = Math.round(previouscam[0] + deltaX);
        campos[1] = Math.round(previouscam[1] + deltaY);
    }

    if (dragcn) {
        tpos[0] = Math.round(previouscn[0] + deltaX);
        tpos[1] = Math.round(previouscn[1] + deltaY);
    }
    if (dragdt) {
        dpos[0] = Math.round(previousdt[0] + deltaX);
        dpos[1] = Math.round(previousdt[1] + deltaY);
    }
    if (dragdc) {
        copos[0] = Math.round(previousdc[0] + deltaX);
        copos[1] = Math.round(previousdc[1] + deltaY);
    }
    if (dragcb) {
        cpos[0] = Math.round(previouscb[0] + deltaX);
        cpos[1] = Math.round(previouscb[1] + deltaY);
    }
    if (dragar) {
        arpos[0] = Math.round(previousar[0] + deltaX);
        arpos[1] = Math.round(previousar[1] + deltaY);
    }
    if (dragna) {
        xPosNa.value = Math.round(previousna[0] + deltaX);
        yPosNa.value = Math.round(previousna[1] + deltaY);
    }

    generateText(text2, subtext2);
});

// not using this yet
// var prevd = 0;
// var scalepre = 0;
// var curscaling = '';

// canvas.addEventListener('touchstart', (e) => {
// 	if (!dragging) return;
// 	if (e.touches.length === 2) {
// 		prevd = Math.hypot(e.touches[0].pageX - e.touches[1].pageX, e.touches[0].pageY - e.touches[1].pageY);
// 		scalepre = scalebg;
// 	}
// });

// canvas.addEventListener('touchmove', (e) => {
// 	if (!dragging) return;
// 	if (e.touches.length === 2) {
// 		var dist = Math.hypot(e.touches[0].pageX - e.touches[1].pageX, e.touches[0].pageY - e.touches[1].pageY);

// 		scalebg = scalepre * dist/prevd;
// 		document.getElementById('scalebg').value = scalebg;
// 	}
// });

canvas.addEventListener('pointerup', () => {
    if (!dragging) return;
    dragging = false;

    enableScroll();
});

canvas.addEventListener('pointerleave', () => {
    dragging = false;

    enableScroll();
});

const dragBg = document.getElementById("dbg");
const dragCam = document.getElementById("dcam");
const dragCn = document.getElementById("dcn");
const dragDt = document.getElementById("ddt");
const dragDc = document.getElementById("ddc");
const dragCb = document.getElementById("dcb");
const dragAr = document.getElementById("dar");
const dragNa = document.getElementById("dna");

dragBg.addEventListener('click', () => {
    let cap = !dragbg;
    disableAllDrag();
    dragbg = cap;
    updateDragButtons();
});

dragCam.addEventListener('click', () => {
    let cap = !dragcam;
    disableAllDrag();
    dragcam = cap;
    updateDragButtons();
});


dragCn.addEventListener('click', () => {
    let cap = !dragcn;
    disableAllDrag();
    dragcn = cap;
    updateDragButtons();
});
dragDt.addEventListener('click', () => {
    let cap = !dragdt;
    disableAllDrag();
    dragdt = cap;
    updateDragButtons();
});
dragDc.addEventListener('click', () => {
    let cap = !dragdc;
    disableAllDrag();
    dragdc = cap;
    updateDragButtons();
});
dragCb.addEventListener('click', () => {
    let cap = !dragcb;
    disableAllDrag();
    dragcb = cap;
    updateDragButtons();
});
dragAr.addEventListener('click', () => {
    let cap = !dragar;
    disableAllDrag();
    dragar = cap;
    updateDragButtons();
});
dragNa.addEventListener('click', () => {
    let cap = !dragna;
    disableAllDrag();
    dragna = cap;
    updateDragButtons();
});

const bgToCan = document.getElementById("bgtocan");
const bgAutofit = document.getElementById("bgautofit");

bgToCan.addEventListener('click', () => {
    let bgs = scalebg / 100;
    document.getElementById('wca').value = bg.width * bgs;
    document.getElementById('hca').value = bg.height * bgs;
    // canvassize = [bg.width * bgs, bg.height * bgs];
    bgpos = [540, 540];

    document.getElementById('wca').dispatchEvent(new Event('input'));
    document.getElementById('hca').dispatchEvent(new Event('input'));
    generateText(text2, subtext2)
});

bgAutofit.addEventListener('click', () => {
    bgautofit = !bgautofit;

    bgAutofit.innerHTML = "Auto Fit: " + (bgautofit ? "ON" : "OFF");
});

document.querySelectorAll('#export-png')[0].addEventListener('click', downloadImage);

function updateDragButtons() {
    dragBg.innerHTML = dragbg ? "ON" : "OFF";
    dragCam.innerHTML = dragcam ? "ON" : "OFF";

    dragCn.innerHTML = dragcn ? "ON" : "OFF";
    dragDt.innerHTML = dragdt ? "ON" : "OFF";
    dragDc.innerHTML = dragdc ? "ON" : "OFF";
    dragCb.innerHTML = dragcb ? "ON" : "OFF";
    dragAr.innerHTML = dragar ? "ON" : "OFF";
    dragNa.innerHTML = dragna ? "ON" : "OFF";
}

function disableAllDrag() {
    dragbg = false;
    dragcam = false;

    dragcn = false;
    dragdt = false;
    dragdc = false;
    dragcb = false;
    dragar = false;
    dragna = false;

    curSelected = null;
    updateCharList();
    updateToolFields();
}

const dF = document.getElementById("df");
dF.addEventListener('click', () => {
    drawfil = !drawfil;

    dF.innerHTML = drawfil ? "ON" : "OFF";
    generateText(text2, subtext2)
});

const arrowToggle = document.getElementById("arrow-toggle");
const controlsToggle = document.getElementById("controls-toggle");
const uiToggle = document.getElementById("ui-toggle");
const uiOnlyToggle = document.getElementById("ui-only-toggle");
const paddingToggle = document.getElementById("padding-toggle");
const autocolorToggle = document.getElementById("autocolor-toggle");

arrowToggle.addEventListener('click', () => {
    arrowOn = !arrowOn;

    arrowToggle.innerHTML = "<span>" + "Bottom right pointer: " + (arrowOn ? "Shown" : "Hidden") + "</span>";
    generateText(text2, subtext2)
});

controlsToggle.addEventListener('click', () => {
    controlsOn = !controlsOn;

    controlsToggle.innerHTML = controlsOn ? eyeOn : eyeOff;
    generateText(text2, subtext2)
});

uiToggle.addEventListener('click', () => {
    uiOn = !uiOn;

    uiToggle.innerHTML = "<span>" + "UI: " + (uiOn ? "Shown" : "Hidden") + "</span>";
    generateText(text2, subtext2)
});

uiOnlyToggle.addEventListener('click', () => {
    uiOnly = !uiOnly;

    uiOnlyToggle.innerHTML = "<span>" + "UI Only: " + (uiOnly ? "ON" : "OFF") + "</span>";
    generateText(text2, subtext2)
});

paddingToggle.addEventListener('click', () => {
    padding = !padding;

    paddingToggle.innerHTML = "<span>" + "Landscape Padding: " + (padding ? "ON" : "OFF") + "</span>";
    generateText(text2, subtext2)
});

autocolorToggle.addEventListener('click', () => {
    autocolor = !autocolor;

    autocolorToggle.innerHTML = "<span>" + "Automatically change Color Bar: " + (autocolor ? "ON" : "OFF") + "</span>";
    generateText(text2, subtext2)
});

document.querySelectorAll('#customfil')[0].addEventListener('input', () => {
    generateText(text2, subtext2)
});

const gsNum = document.getElementById("gsnum");
const blNum = document.getElementById("blnum");
const brNum = document.getElementById("brnum");


gsNum.addEventListener('input', () => {
    gsnum = parseInt(gsNum.value);
    generateText(text2, subtext2)
});

blNum.addEventListener('input', () => {
    blnum = parseInt(blNum.value);
    generateText(text2, subtext2)
});

brNum.addEventListener('input', () => {
    brnum = parseInt(brNum.value);
    generateText(text2, subtext2)
});

choices.addEventListener('input', () => {
    generateText(text2, subtext2)
});

actionBox.addEventListener('input', () => {
    generateText(text2, subtext2)
});

const scaleCn = document.getElementById("scalecn");
const scaleDt = document.getElementById("scaledt");

scaleCn.addEventListener('input', () => {
    tsize = parseInt(scaleCn.value);
    generateText(text2, subtext2)
});

scaleDt.addEventListener('input', () => {
    dsize = parseInt(scaleDt.value);
    generateText(text2, subtext2)
});

function disableScroll() {
    let scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    let scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;

    window.onscroll = function () {
        window.scrollTo(scrollLeft, scrollTop, "instant");
    };

    window.onwheel = (e) => {
        if (dragbg) {
            scalebg += (e.deltaY / -100);
        }
        if (dragcam) {
            camzoom += (e.deltaY / -1000);
        }

        if (dragcn) {
            tsize += (e.deltaY / -100);
        }
        if (dragdt) {
            dsize += (e.deltaY / -100);
        }
        if (dragdc) {
            scaledc += (e.deltaY / -100);
        }
        if (dragcb) {
            scalecb += (e.deltaY / -100);
        }
        if (dragar) {
            scalear += (e.deltaY / -100);
        }
        if (dragna) {
            scalena += (e.deltaY / -100);
        }

        scaleBg.value = scalebg;

        scaleCn.value = tsize;
        scaleDt.value = dsize;
        scaleDc.value = scaledc;
        scaleCb.value = scalecb;
        scaleAr.value = scalear;
        scaleNa.value = scalena;
        generateText(text2, subtext2)
    }
}

function enableScroll() {
    window.onscroll = function () { };
    window.onwheel = () => { }
}

document.getElementById("align-bg-top").onclick = () => {
    bgpos[1] = ((scalebg / 100) * bg.height) / 2;
    generateText(text2, subtext2);
}

document.getElementById("align-bg-ymid").onclick = () => {
    bgpos[1] = canvassize[1] / 2;
    generateText(text2, subtext2);
}

document.getElementById("align-bg-bot").onclick = () => {
    bgpos[1] = canvassize[1] - ((scalebg / 100) * bg.height) / 2;
    generateText(text2, subtext2);
}

document.getElementById("align-bg-left").onclick = () => {
    bgpos[0] = ((scalebg / 100) * bg.width) / 2;
    generateText(text2, subtext2);
}

document.getElementById("align-bg-xmid").onclick = () => {
    bgpos[0] = canvassize[0] / 2;
    generateText(text2, subtext2);
}

document.getElementById("align-bg-right").onclick = () => {
    bgpos[0] = canvassize[0] - ((scalebg / 100) * bg.width) / 2;
    generateText(text2, subtext2);
}

///

function generateText(text, subtext) {
    ctx.globalAlpha = 1;
    text2 = text;
    subtext2 = subtext;
    ctx.globalCompositeOperation = "source-over";

    canvas.width = canvassize[0] * size / 100;
    canvas.height = canvassize[1] * size / 100;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.scale(size / 100, size / 100);

    if (!uiOnly) {
        ctx.fillStyle = "#000000";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    let bgs = scalebg / 100;

    if (drawfil) {
        let custom = document.getElementById('customfil').value + '';
        ctx.filter = `grayscale(${gsnum}%) blur(${blnum}px) brightness(${brnum}%) ` + custom;
    }

    let bgWidth = bg.width * bgs * (camzoom * 0.1 + 1);
    let bgHeight = bg.height * bgs * (camzoom * 0.1 + 1);

    var dx = bgpos[0] - campos[0];
    var dy = bgpos[1] - campos[1];
    var canvasX = bgpos[0] + (dx * camzoom) * (camzoom >= 0 ? 1 : -1) + ((canvassize[0] / 2) - campos[0]) * 0.1;
    var canvasY = bgpos[1] + (dy * camzoom) * (camzoom >= 0 ? 1 : -1) + ((canvassize[1] / 2) - campos[1]) * 0.1;

    if (!uiOnly) {
        ctx.drawImage(bg, canvasX - bgWidth / 2, canvasY - bgHeight / 2, bgWidth, bgHeight);
    }

    xPosBG.value = bgpos[0];
    yPosBG.value = bgpos[1];

    camX.value = campos[0];
    camY.value = campos[1];

    xPosCN.value = tpos[0];
    yPosCN.value = tpos[1];

    xPosDT.value = dpos[0];
    yPosDT.value = dpos[1];

    xPosDC.value = copos[0];
    yPosDC.value = copos[1];

    xPosCB.value = cpos[0];
    yPosCB.value = cpos[1];

    xPosAR.value = arpos[0];
    yPosAR.value = arpos[1];

    // char
    for (let i of chars) {
        if (!i.visible)
            continue;
        if (uiOnly)
            continue;

        let img = loadedImages[i.id];

        let imgWidth = img.width * i.scale * (camzoom + 1);
        let imgHeight = img.height * i.scale * (camzoom + 1);

        var dx = (i.x - campos[0]);
        var dy = (i.y - campos[1]);
        var canvasX = i.x + (dx * camzoom) + ((canvassize[0] / 2) - campos[0]);
        var canvasY = i.y + (dy * camzoom) + ((canvassize[1] / 2) - campos[1]);

        ctx.drawImage(img, canvasX - imgWidth / 2, canvasY - imgHeight / 2, imgWidth, imgHeight);
    }

    ctx.filter = "none";

    let dsc = dsize / 23;

    if (uiOn) {
        if (choices.value.trim().length > 0) {
            let shit = choices.value;
            shit = shit.replaceAll('\\n', String.fromCharCode(13, 10));

            let split = shit.trim().split('\n').reverse();
            if (split.length > 1 && !uiOnly) {
                ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
                ctx.fillRect(0, 0, canvassize[0], canvassize[1]);
            }

            drawGradients(true);

            let startY = (canvassize[1] * (844 / 1080));

            let curY = startY;
            for (let i = 0; i < split.length; i++) {
                let item = split[i];

                ctx.globalAlpha = 1;

                ctx.font = "21px PB";
                ctx.fillStyle = "#ffffff";
                ctx.letterSpacing = "0.3px";
                ctx.textBaseline = "top";
                ctx.textAlign = "center";

                let lines = getLinesForParagraphs(ctx, item.trim(), 508 - 64);
                let height = 70 + (lines.length - 1) * 34;

                draw9slice(ctx, choicepng, [31, 29, 1, 2], 286, curY - height + 7, 508, height);

                // draw mesh design
                choiceCanvasCtx.clearRect(0, 0, choiceCanvas.width, choiceCanvas.height);
                choiceCanvas.width = 508 - 12;
                choiceCanvas.height = height - 7 - 4;
                choiceCanvasCtx.clearRect(0, 0, choiceCanvas.width, choiceCanvas.height);

                choiceCanvasCtx.drawImage(lmesh, 0, (choiceCanvas.height - lmesh.height) / 2);
                choiceCanvasCtx.drawImage(ltri, 2, (choiceCanvas.height - ltri.height) / 2);
                choiceCanvasCtx.drawImage(rmesh, choiceCanvas.width - rmesh.width, (choiceCanvas.height - lmesh.height) / 2);
                choiceCanvasCtx.drawImage(rtri, choiceCanvas.width - rtri.width - 2, (choiceCanvas.height - rtri.height) / 2);

                ctx.drawImage(choiceCanvas, 292, curY - height + 11)

                let textHeight = (lines.length * 32) - 5;

                for (let j = 0; j < lines.length; j++) {
                    ctx.fillText(lines[j], canvassize[0] / 2, (curY - height) + ((height - textHeight) / 2) + 32 * j + 12);
                }

                curY -= height + 3;

                ctx.globalAlpha = 1;
                ctx.letterSpacing = "0px";
            }

        } else if (actionBox.value.trim().length > 0) {
            drawGradients(true);

            let ay = canvassize[1] * (1023 / 1080);
            let result = canvassize[0] - 203 * 2 > 674 ? canvassize[0] - 203 * 2 : 674;

            let xoff = parseInt(xPosNa.value);
            let yoff = parseInt(yPosNa.value);

            ctx.globalAlpha = 0.865;
            ctx.font = dsize + "px PB";
            ctx.fillStyle = "#ffffff";
            ctx.textBaseline = "top";
            ctx.textAlign = "left";

            let cw = ((result * scalena / 100) - 54 - (action.width - (54 + 566)));
            let ch = (248 * scalena / 100 - 54 - (action.height - (54 + 140)))
            let lines = getLinesForParagraphs(ctx, actionBox.value.trim(), cw - 32 * 2);

            const bn = 39 * dsc; // bumfuck number

            let actionBoxMoreYOffset = (bn) * Math.max(lines.length - 2, 0) - (lines.length > 2 ? 5 : 0);
            let actionBoxHeight = (248 + actionBoxMoreYOffset) * (scalena / 100)
            let textHeight = (lines.length * (bn)) - 5;

            draw9slice(ctx, action, [54, 54, 566, 140], (canvassize[0] - result * (scalena / 100)) / 2 + xoff, ay - actionBoxHeight + 53 + yoff, result * (scalena / 100), actionBoxHeight);

            for (let i = 0; i < lines.length; i++) {
                ctx.fillText(lines[i], (canvassize[0] - ctx.measureText(lines[i]).width) / 2 + xoff, ay - actionBoxHeight + 53 + 8 + ((actionBoxHeight - textHeight) / 2) + (bn * i) + yoff, cw - 32 * 2);
            }

            ctx.globalAlpha = 1;

            ctx.letterSpacing = "0px";

            if (arrowOn) {
                ctx.drawImage(arrow, (canvassize[0] + cw) / 2 - 27 + xoff + (xPosAR.value - 953) / scalena / 100, canvassize[1] * (952 / 1080) + (ch / 2) - 29 + yoff + (document.getElementById('yposar').value - 1027) / scalena / 100, arrow.width * scalear / 100, arrow.height * scalear / 100);
            }
        } else {
            // ctx.drawImage(img, 0, 0)
            drawGradients(false);

            ctx.font = dsize + "px " + (localStorage.getItem("fontLanguage") === "Pretendard-*.ttf" ? "PSB" : "PB");
            ctx.letterSpacing = "0.2px";
            ctx.fillStyle = "#dcdcdc";
            ctx.textBaseline = "top";

            let lines = getLinesForParagraphs(ctx, subtext, canvassize[0] - 250)
            let yoffset = (39 * Math.max(lines.length - 2, 0));

            for (let i = 0; i < lines.length; i++) {
                ctx.fillText(lines[i], dpos[0] + (padding ? (canvassize[0] - canvassize[1]) / 2 : 0), dpos[1] + (7 * dsc) + ((39 * dsc) * i) - yoffset, canvassize[0] - 250);
            }

            ctx.shadowColor = color + "80";
            ctx.shadowBlur = 3;

            ctx.fillStyle = color;
            ctx.fillRect(cpos[0] + (padding ? (canvassize[0] - canvassize[1]) / 2 : 0), cpos[1] - yoffset, 5 * scalecb / 100, 24 * scalecb / 100);

            ctx.shadowColor = "#ffffff00";
            ctx.shadowBlur = 0;

            ctx.font = tsize + "px PEB";
            ctx.letterSpacing = "0.4px";
            ctx.fillStyle = "#ffffff";
            ctx.textBaseline = "middle";
            ctx.fillText(text, tpos[0] + (padding ? (canvassize[0] - canvassize[1]) / 2 : 0), tpos[1] + 2 - yoffset, canvassize[0] - 250);

            ctx.letterSpacing = "0px";

            if (arrowOn) {
                ctx.drawImage(arrow, arpos[0] - (padding ? (canvassize[0] - canvassize[1]) / 2 : 0), arpos[1], arrow.width * scalear / 100, arrow.height * scalear / 100);
            }
        }

        if (controlsOn) {
            ctx.drawImage(controls, copos[0], copos[1], controls.width * scaledc / 100, controls.height * scaledc / 100);
        }

        if (!uiOnly) {
            ctx.globalAlpha = 0.1;
            ctx.drawImage(wmrk, 16 + (padding ? (canvassize[0] - canvassize[1]) / 2 : 0), -16, 128, 128);
        }
    } else {
        drawGradients(true);
    }
}

var curSelected = null;

var charDragCapture = [0, 0];
var charCapture = [0, 0];
var charDragging = false;

canvas.addEventListener("pointerdown", (e) => {
    if (curSelected == null) return;
    if (charDragging) return;

    const coords = translateCoordinates(e, canvas);

    charDragging = true;
    charDragCapture[0] = coords[0];
    charDragCapture[1] = coords[1];

    charCapture[0] = chars[curSelected].x;
    charCapture[1] = chars[curSelected].y;
});

document.addEventListener("pointermove", (e) => {
    if (curSelected == null) return;
    if (!charDragging) return;

    const coords = translateCoordinates(e, canvas);

    const char = chars[curSelected];

    const deltaX = (coords[0] - charDragCapture[0]) * (1 / (camzoom + 1));
    const deltaY = (coords[1] - charDragCapture[1]) * (1 / (camzoom + 1));

    const prevX = char.x;
    const prevY = char.y;

    char.x = Math.round(charCapture[0] + deltaX);
    char.y = Math.round(charCapture[1] + deltaY);

    if (char.linkIndex !== 0) {
        const sameIndex = chars.filter(e => e.linkIndex === char.linkIndex);
        for (const i of sameIndex) {
            if (i === char) continue;
            i.x += char.x - prevX;
            i.y += char.y - prevY;
        }
    }

    updateToolFields();
});

document.addEventListener("pointerup", () => {
    if (curSelected == null) return;
    if (!charDragging) return;

    charDragging = false;
});

// to do:

function updateCharList() {
    // document.getElementById("dialogue-tool-main").style.display = curSelected === null ? "none" : "flex";
    for (let i of document.getElementsByClassName("charedit")) {
        i.style.opacity = curSelected === null ? "0.5" : "1";
        i.style.pointerEvents = curSelected === null ? "none" : null;
    }
    deselect.innerHTML = curSelected === null ? "<span>No character selected.</span>" : "<span>Deselect</span>";
    document.getElementById("character-selector").innerHTML = '';

    for (let i of chars) {
        const object = i;
        const objectIndex = chars.indexOf(object);

        const div2 = document.createElement("div");

        const div = document.createElement("div");
        div.classList.add("input-option");
        div.classList.add("option-no-hover");
        div.style.justifyContent = "spacing-between";
        div.onclick = () => {
            if (!div2.matches(":hover")) return;

            disableAllDrag();

            curSelected = objectIndex;
            updateCharList();
            updateToolFields();
            updateDragButtons();
        }

        const divHighlight = document.createElement("div");
        divHighlight.classList.add("layer-select-highlight")
        divHighlight.style.display = objectIndex === curSelected ? "block" : "none";
        div.append(divHighlight);

        const image = document.createElement("img");
        image.src = loadedImages[i.id].src;
        image.style.maxWidth = "48px";
        image.style.maxHeight = "48px";
        div.append(image);
        div2.classList.add("button-tray")

        const linkIndex = document.createElement("input");
        linkIndex.type = "number";
        linkIndex.min = "0";
        linkIndex.value = i.linkIndex;
        linkIndex.style.maxWidth = "64px";
        linkIndex.oninput = () => {
            chars[objectIndex].linkIndex = parseInt(linkIndex.value);

            updateToolFields();
            updateCharList();
            generateText(text2, subtext2);
        }
        linkIndex.onclick = (e) => {
            e.stopImmediatePropagation();
        }

        const visible = document.createElement("div");
        visible.classList.add("input-button");
        visible.classList.add("square");
        visible.innerHTML = chars[objectIndex].visible ? eyeOn : eyeOff;
        visible.id = "visible-" + object.id;
        visible.onclick = () => {
            chars[objectIndex].visible = !chars[objectIndex].visible;

            updateToolFields();
            updateCharList();
            generateText(text2, subtext2);
        }

        const layerUp = document.createElement("div");
        layerUp.classList.add("input-button");
        layerUp.classList.add("square");
        layerUp.innerHTML = "<span><i class='bx bx-chevron-up'></i></span>";
        layerUp.id = "layer-up-" + object.id;
        layerUp.onclick = () => {
            let newIndex = objectIndex + 1;
            if (newIndex > chars.length - 1) {
                newIndex = chars.length - 1;
            }
            if (newIndex < 0) {
                newIndex = 0;
            }
            chars.swap(objectIndex, newIndex);
            disableAllDrag();
            curSelected = newIndex;

            updateToolFields();
            updateCharList();
            updateDragButtons();
            generateText(text2, subtext2);
        }

        const layerDown = document.createElement("div");
        layerDown.classList.add("input-button");
        layerDown.classList.add("square");
        layerDown.innerHTML = "<span><i class='bx bx-chevron-down'></i></span>";
        layerDown.id = "layer-down-" + object.id;
        layerDown.onclick = () => {
            let newIndex = objectIndex - 1;
            if (newIndex > chars.length - 1) {
                newIndex = chars.length - 1;
            }
            if (newIndex < 0) {
                newIndex = 0;
            }
            chars.swap(objectIndex, newIndex);

            disableAllDrag();
            curSelected = newIndex;

            updateToolFields();
            updateCharList();
            updateDragButtons()
            generateText(text2, subtext2);
        }

        const trash = document.createElement("div");
        trash.classList.add("input-button");
        trash.classList.add("square");
        trash.innerHTML = "<span><i class='bx bx-trash'></i></span>";
        trash.id = "trash-" + object.id;
        trash.onclick = () => {
            chars.splice(objectIndex, 1);
            disableAllDrag();
            curSelected = null;

            updateToolFields();
            updateCharList();
            updateDragButtons()
            generateText(text2, subtext2);
        }

        div2.append(linkIndex);
        div2.append(visible);
        div2.append(layerUp);
        div2.append(layerDown);
        div2.append(trash);

        div.append(div2);

        document.getElementById("character-selector").appendChild(div);
    }
}

const xPosCh = document.getElementById("xposch");
const yPosCh = document.getElementById("yposch");
const scaleCh = document.getElementById("scalech");
const visibilityCh = document.getElementById("visibility-ch")
const delCh = document.getElementById("del-ch")
const deselect = document.getElementById("deselect");

function updateToolFields() {
    if (curSelected === null) return;

    xPosCh.value = chars[curSelected].x;
    yPosCh.value = chars[curSelected].y;
    scaleCh.value = parseInt(chars[curSelected].scale * 100);
    visibilityCh.innerHTML = chars[curSelected].visible ? eyeOn : eyeOff;

    generateText(text2, subtext2);
}

xPosCh.addEventListener("input", () => {
    if (curSelected === null) return;

    const char = chars[curSelected];
    const prev = char.x;
    char.x = parseInt(xPosCh.value);

    if (char.linkIndex !== 0) {
        const sameIndex = chars.filter(e => e.linkIndex === char.linkIndex);

        for (const i of sameIndex) {
            if (i === char) continue;
            i.x += char.x - prev;
        }
    }

    updateToolFields();
});

yPosCh.addEventListener("input", () => {
    if (curSelected === null) return;

    const char = chars[curSelected];
    const prev = char.y;
    char.y = parseInt(yPosCh.value);

    if (char.linkIndex !== 0) {
        const sameIndex = chars.filter(e => e.linkIndex === char.linkIndex);

        for (const i of sameIndex) {
            if (i === char) continue;
            i.y += char.y - prev;
        }
    }

    updateToolFields();
});

scaleCh.addEventListener("input", () => {
    if (curSelected === null) return;
    chars[curSelected].scale = parseInt(scaleCh.value) / 100;
    updateToolFields();
});

visibilityCh.addEventListener("click", () => {
    if (curSelected === null) return;
    chars[curSelected].visible = !chars[curSelected].visible;

    updateToolFields();
    updateCharList();
    generateText(text2, subtext2);
});

delCh.addEventListener("click", () => {
    chars.splice(curSelected, 1);
    disableAllDrag();
    curSelected = null;

    updateToolFields();
    updateCharList();
    updateDragButtons();
    generateText(text2, subtext2);
});

deselect.addEventListener("click", () => {
    if (curSelected === null) return;
    disableAllDrag();
    curSelected = null;
    updateCharList();

    updateDragButtons();
    updateToolFields();
});

document.getElementById("recenter-cam").addEventListener("click", () => {
    campos[0] = canvassize[0] / 2;
    campos[1] = canvassize[1] / 2;

    generateText(text2, subtext2);
});

const chTop = document.getElementById("align-ch-top");
const chYMid = document.getElementById("align-ch-ymid");
const chBot = document.getElementById("align-ch-bot");

const chLeft = document.getElementById("align-ch-left");
const chXMid = document.getElementById("align-ch-xmid");
const chRight = document.getElementById("align-ch-right");

chTop.addEventListener("click", (_) => {
    if (curSelected === null) return;
    const image = loadedImages[chars[curSelected].id];
    chars[curSelected].y = image.height * chars[curSelected].scale / 2;
    updateToolFields();
    generateText(text2, subtext2);
});

chYMid.addEventListener("click", (_) => {
    if (curSelected === null) return;
    chars[curSelected].y = canvassize[1] / 2;
    updateToolFields();
    generateText(text2, subtext2);
});

chBot.addEventListener("click", (_) => {
    if (curSelected === null) return;
    const image = loadedImages[chars[curSelected].id];
    chars[curSelected].y = canvassize[1] - (image.height * chars[curSelected].scale / 2);
    updateToolFields();
    generateText(text2, subtext2);
});

chLeft.addEventListener("click", (_) => {
    if (curSelected === null) return;
    const image = loadedImages[chars[curSelected].id];
    chars[curSelected].x = image.width * chars[curSelected].scale / 2;
    updateToolFields();
    generateText(text2, subtext2);
});

chXMid.addEventListener("click", (_) => {
    if (curSelected === null) return;
    chars[curSelected].x = canvassize[0] / 2;
    updateToolFields();
    generateText(text2, subtext2);
});

chRight.addEventListener("click", (_) => {
    if (curSelected === null) return;
    const image = loadedImages[chars[curSelected].id];
    chars[curSelected].x = canvassize[0] - (image.width * chars[curSelected].scale / 2);
    updateToolFields();
    generateText(text2, subtext2);
});

// https://stackoverflow.com/questions/2936112/text-wrap-in-a-canvas-element
// im fucking stupid -skuqre
function getLines(ctx, text, maxWidth) {
    var words = text.split(" ");
    var lines = [];
    var currentLine = words[0];

    for (var i = 1; i < words.length; i++) {
        var word = words[i];
        var width = ctx.measureText(currentLine + " " + word).width;
        if (width < maxWidth) {
            currentLine += " " + word;
        } else {
            lines.push(currentLine);
            currentLine = word;
        }
    }
    lines.push(currentLine);
    return lines;
}

function downloadImage() {
    var link = document.createElement('a');
    link.download = 'nikke-dialogue.png';
    link.href = canvas.toDataURL();
    link.click();
    link.remove();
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

Array.prototype.swap = function (x, y) {
    var b = this[x];
    this[x] = this[y];
    this[y] = b;
    return this;
}

document.promptText = "You might have changes in the current Dialogue. Are you sure you want to change your font?";

// color list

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
            generateText(text2, subtext2);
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
            generateText(text2, subtext2);
        }
        buttonTray.appendChild(removeColor);

        const setColor = document.createElement("input");
        setColor.classList.add("input-button");
        setColor.classList.add("square");
        setColor.type = "color";
        setColor.value = colorData[i.target];
        setColor.oninput = () => {
            colorData[i.target] = setColor.value;
            generateText(text2, subtext2);
        }
        buttonTray.appendChild(setColor);

        const applyColor = document.createElement("div");
        applyColor.classList.add("input-button");
        applyColor.classList.add("square");
        applyColor.innerHTML = `<i class="bx bxs-paint"></i>`
        applyColor.onclick = () => {
            document.getElementById('color').value = colorData[i.target];
            color = colorData[i.target];

            generateText(text2, subtext2);

            colorsClose.dispatchEvent(new Event("click"));
        }
        buttonTray.appendChild(applyColor);

        div.appendChild(colorKey);
        div.appendChild(buttonTray);

        colorsList.appendChild(div);
    }
}

updateColorsList();