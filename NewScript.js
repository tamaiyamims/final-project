// Get HTML elements
var videoElement = document.getElementById('webcam');
var canvasElement = document.getElementById('canvas');
var canvasCtx = canvasElement.getContext('2d');
var resultText = document.getElementById('result');
var checkbox = document.getElementById("myCheckbox");

// Store calculator state
var leftValue = 0;
var rightValue = 0;
var operator = "+";

// Function to count the number of extended fingers
function countFingers(landmarks, handLabel) {
    var count = 0;
    var tips = [8, 12, 16, 20];
    var base = [6, 10, 14, 18];

    // Thumb logic
    if (handLabel === "Right") {
        if (landmarks[4].x < landmarks[3].x) {
            count++;
        }
    } else {
        if (landmarks[4].x > landmarks[3].x) {
            count++;
        }
    }

    for (var i = 0; i < tips.length; i++) {
        if (landmarks[tips[i]].y < landmarks[base[i]].y) {
            count++;
        }
    }

    return count;
}

// Configure MediaPipe Hands model
var hands = new Hands({
    locateFile: function (file) {
        return "https://cdn.jsdelivr.net/npm/@mediapipe/hands/" + file;
    }
});

hands.setOptions({
    maxNumHands: 2,
    modelComplexity: 1,
    minDetectionConfidence: 0.7,
    minTrackingConfidence: 0.7
});

// UPDATED CALCULATION ENGINE
function calculate(a, b, op) {
    switch (op) {
        case "+":
            return a + b;
        case "-":
            return a - b;
        case "*":
            return a * b;
        case "/":
            return b !== 0 ? a / b : "Error";
        case "^":
            return Math.pow(a, b);
        case "%":
            return a % b;
        default:
            return 0;
    }
}

// Reset function (new feature)
function resetCalculator() {
    leftValue = 0;
    rightValue = 0;
    operator = "+";
}

// Process results from hand tracking
hands.onResults(function (results) {
    canvasCtx.save();
    canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);
    canvasCtx.drawImage(results.image, 0, 0, canvasElement.width, canvasElement.height);

    var outputText = "";

    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {

        for (var i = 0; i < results.multiHandLandmarks.length; i++) {

            var landmarks = results.multiHandLandmarks[i];
            var handedness = results.multiHandedness[i].label;

            var fingerCount = countFingers(landmarks, handedness);

            // Assign values
            if (handedness === "Left") {
                leftValue = fingerCount;
            } else {
                rightValue = fingerCount;
            }

            outputText += handedness + " hand: " + fingerCount + "\n";
        }

        // NEW: detect operator from checkbox or default logic
        if (checkbox && checkbox.checked) {
            operator = "*";
        }

        var result = calculate(leftValue, rightValue, operator);

        outputText += "\nOperation: " + leftValue + " " + operator + " " + rightValue;
        outputText += "\nResult: " + result;

    } else {
        outputText = "No hand detected";
        resetCalculator();
    }

    resultText.innerText = outputText;
    canvasCtx.restore();
});

// Camera setup
var camera = new Camera(videoElement, {
    onFrame: async function () {
        await hands.send({ image: videoElement });
    },
    width: 640,
    height: 480
});

camera.start();