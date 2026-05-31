#target illustrator

/* MITRAPHIX MOVE TOOL - ARCHITECT EDITION (V15 - Clean History)
   
   RECOMMENDED LAUNCHER: Mitraphix Script Launcher (For instant, one-click access)
   
   FEATURES:
   - PRISTINE UNDO/REDO: Uses native app.undo() to prevent history pollution.
   - UI: Clean vertical flow with a Position panel and bottom-anchored buttons.
   - NATIVE WIREFRAME: Uses 0% opacity trick for source edge.
   - NATIVE SHIFT SNAP: Shift+Up/Down snaps to 10.
   - DIAGONAL MOVE: Moves strictly along calculated angle.
   - EXPAND PROOF: Uses "Longest Edge Detection".
   - BULLETPROOF SHORTCUTS: Cross-platform Return/Enter support.
 */

function mitraphixMoveTool() {

    // --- 1. INITIAL CHECKS ---
    if (app.documents.length === 0) {
        alert("No document open. Please open a document first.");
        return;
    }

    var doc = app.activeDocument;
    var sel = doc.selection;

    if (!sel || sel.length === 0) {
        alert("Please select an object.");
        return;
    }

    var item = sel[0];
    if (item.typename === "PathPoint") item = item.parent;

    // We no longer track variables for manual deletion. 
    // We only track if an undo state needs to be rolled back.
    var isPreviewActive = false;

    // --- 2. MATH & EXTRACTION HELPERS ---
    function getFirstPathItem(obj) {
        if (obj.typename === "PathItem") return obj;
        if (obj.typename === "GroupItem" || obj.typename === "CompoundPathItem") {
            var items = obj.typename === "GroupItem" ? obj.pageItems : obj.pathItems;
            for (var i = 0; i < items.length; i++) {
                var found = getFirstPathItem(items[i]);
                if (found) return found;
            }
        }
        return null;
    }

    function getLongestSegmentAngle(pathItem) {
        var pts = pathItem.pathPoints;
        var maxDistSq = -1;
        var bestAngle = 0;
        var len = pts.length;

        if (len < 2) return 0;

        for (var i = 0; i < len; i++) {
            var p1 = pts[i].anchor;
            var p2 = pts[(i + 1) % len].anchor;

            var dx = p1[0] - p2[0];
            var dy = p1[1] - p2[1];
            var distSq = (dx * dx) + (dy * dy);

            if (distSq > maxDistSq) {
                maxDistSq = distSq;
                bestAngle = Math.atan2(dy, dx) * (180 / Math.PI);
            }
        }
        return bestAngle;
    }

    function getObjectAngle(obj) {
        var finalAngle = 0;
        try {
            if (obj.matrix) {
                var m = obj.matrix;
                var rads = Math.atan2(m.mValueB, m.mValueA);
                var degs = rads * (180 / Math.PI);
                if (Math.abs(degs) > 0.05) finalAngle = degs;
            }

            if (Math.abs(finalAngle) < 0.05) {
                var basePath = getFirstPathItem(obj);
                if (basePath) {
                    finalAngle = getLongestSegmentAngle(basePath);
                }
            }
        } catch (e) { }

        if (finalAngle < 0) finalAngle += 360;
        return finalAngle;
    }

    function calculateShift(hGap, vGap, angle) {
        var shifts = { x: 0, y: 0, error: null };

        if (hGap !== 0) {
            var diffH = Math.abs(angle - 0);
            var radH = diffH * (Math.PI / 180);
            if (Math.abs(Math.sin(radH)) > 0.001) {
                shifts.x += hGap / Math.sin(radH);
            } else {
                shifts.error = "Horizontal move impossible: Object is parallel to horizon.";
            }
        }

        if (vGap !== 0) {
            var diffV = Math.abs(angle - 90);
            var radV = diffV * (Math.PI / 180);
            if (Math.abs(Math.sin(radV)) > 0.001) {
                shifts.y += vGap / Math.sin(radV);
            } else {
                shifts.error = "Vertical move impossible: Object is parallel to vertical.";
            }
        }
        return shifts;
    }

    var cachedAngle = getObjectAngle(item);

    // --- 3. TIME MACHINE PREVIEW LOGIC ---
    // Cache last values to avoid unnecessary preview updates
    var lastH = null;
    var lastV = null;
    var lastCopies = null;

    function updatePreview(forceReset) {
        // TIME MACHINE: If a preview exists, natively undo it.
        // This instantly wipes the history clean.
        if (isPreviewActive) {
            try { app.undo(); } catch (e) { }
            isPreviewActive = false;
        }

        if (forceReset || !chkPreview.value) {
            app.redraw();
            return;
        }

        var h = parseFloat(inpHoriz.text);
        var v = parseFloat(inpVert.text);
        var copies = parseInt(inpCopies.text);
        if (isNaN(h)) h = 0;
        if (isNaN(v)) v = 0;
        if (isNaN(copies) || copies < 1) copies = 1;

        // Skip if values haven't changed
        if (h === lastH && v === lastV && copies === lastCopies) {
            return;
        }

        lastH = h;
        lastV = v;
        lastCopies = copies;

        if (h === 0 && v === 0) {
            app.redraw();
            return;
        }

        var result = calculateShift(h, v, cachedAngle);

        if (!result.error) {
            // Draw the new preview
            if (copies > 1) {
                for (var i = 0; i < copies; i++) {
                    var tempGhost = item.duplicate();
                    tempGhost.translate(result.x * (i + 1), result.y * (i + 1));
                }
            } else {
                var tempGhost = item.duplicate();
                item.opacity = 0;
                tempGhost.translate(result.x, result.y);
            }

            doc.selection = [item];
            isPreviewActive = true;

            // Only redraw if necessary
            app.redraw();
        }
    }

    // --- 4. UI BUILDER ---
    var win = new Window("dialog", "Mitraphix Move Tool");
    win.orientation = "column";
    win.alignChildren = ["fill", "top"];
    win.spacing = 15;
    win.margins = 20;

    // --- TOP: Position Panel ---
    var pnlPosition = win.add("panel", undefined, "Position");
    pnlPosition.orientation = "column";
    pnlPosition.alignChildren = ["right", "top"];
    pnlPosition.spacing = 10;
    pnlPosition.margins = [15, 20, 15, 15];

    function createInput(label, savedVal) {
        var grp = pnlPosition.add("group");
        grp.orientation = "row";

        var lbl = grp.add("statictext", undefined, label);
        lbl.preferredSize = [65, -1];
        lbl.justify = "right";

        var inp = grp.add("edittext", undefined, savedVal);
        inp.preferredSize = [70, 22];

        inp.addEventListener("keydown", function (k) {
            if (k.keyName === "Up" || k.keyName === "Down") {
                var val = parseFloat(this.text);
                if (isNaN(val)) val = 0;

                val = Math.round(val * 100) / 100;

                if (k.shiftKey) {
                    if (k.keyName === "Up") {
                        val = Math.floor(val / 10) * 10 + 10;
                    } else {
                        val = Math.ceil(val / 10) * 10 - 10;
                    }
                } else {
                    var step = k.altKey ? 0.5 : 1;
                    if (k.keyName === "Up") val += step;
                    else val -= step;
                }

                this.text = Math.round(val * 10) / 10;
                k.preventDefault();
                updatePreview(false);
            }
        });

        inp.onChanging = function () {
            updatePreview(false);
        };

        return inp;
    }

    var inpHoriz = createInput("Horizontal:", "0");
    inpHoriz.active = true;
    var inpVert = createInput("Vertical:", "0");

    var grpCopies = pnlPosition.add("group");
    grpCopies.orientation = "row";
    var lblCopies = grpCopies.add("statictext", undefined, "Copies:");
    lblCopies.preferredSize = [65, -1];
    lblCopies.justify = "right";
    var inpCopies = grpCopies.add("edittext", undefined, "1");
    inpCopies.preferredSize = [70, 22];

    // Ensure value is never under 1 when the user finishes editing
    inpCopies.onChange = function () {
        var val = parseInt(this.text);
        if (isNaN(val) || val < 1) {
            this.text = "1";
        } else {
            this.text = Math.round(val).toString();
        }
        updatePreview(false);
    };

    inpCopies.addEventListener("keydown", function (k) {
        if (k.keyName === "Up" || k.keyName === "Down") {
            var val = parseFloat(this.text);
            if (isNaN(val)) val = 1;

            val = Math.round(val * 100) / 100;

            if (k.shiftKey) {
                if (k.keyName === "Up") {
                    val = Math.floor(val / 10) * 10 + 10;
                } else {
                    val = Math.ceil(val / 10) * 10 - 10;
                }
            } else {
                var step = k.altKey ? 0.5 : 1;
                if (k.keyName === "Up") val += step;
                else val -= step;
            }

            if (val < 1) val = 1;

            this.text = Math.round(val).toString();
            k.preventDefault();
            updatePreview(false);
        }
    });

    inpCopies.onChanging = function () {
        updatePreview(false);
    };

    var grpPreview = pnlPosition.add("group");
    grpPreview.orientation = "row";
    var spacer = grpPreview.add("statictext", undefined, "");
    spacer.preferredSize = [65, -1];
    var chkPreview = grpPreview.add("checkbox", undefined, "Preview");
    chkPreview.value = true;
    chkPreview.onClick = function () {
        updatePreview(false);
    };

    // --- MIDDLE: Info Text ---
    var infoStr = "Arrows=1  |  Alt=0.5  |  Shift=Snap 10";
    var infoText = win.add("statictext", undefined, infoStr);
    infoText.graphics.font = ScriptUI.newFont(infoText.graphics.font.name, ScriptUI.FontStyle.ITALIC, 10);
    infoText.graphics.foregroundColor = infoText.graphics.newPen(infoText.graphics.PenType.SOLID_COLOR, [0.5, 0.5, 0.5], 1);
    infoText.justify = "center";

    // --- BOTTOM: Buttons ---
    var grpBtns = win.add("group");
    grpBtns.orientation = "row";
    grpBtns.alignChildren = ["center", "center"];
    grpBtns.spacing = 10;

    var btnCopy = grpBtns.add("button", undefined, "Copy");
    btnCopy.preferredSize = [75, 25];

    var btnOK = grpBtns.add("button", undefined, "Ok");
    btnOK.preferredSize = [75, 25];

    var btnCancel = grpBtns.add("button", undefined, "Cancel", { name: "cancel" });
    btnCancel.preferredSize = [75, 25];

    // --- 5. EXECUTION LOGIC ---
    function runFinal(mode) {
        // Roll back the history to the absolute pristine state before finalizing
        updatePreview(true);

        var hGap = parseFloat(inpHoriz.text);
        var vGap = parseFloat(inpVert.text);
        var copies = parseInt(inpCopies.text);
        if (isNaN(hGap)) hGap = 0;
        if (isNaN(vGap)) vGap = 0;
        if (isNaN(copies) || copies < 1) copies = 1;

        if (hGap === 0 && vGap === 0) {
            if (mode === "move") {
                alert("Please enter a move value.");
                return false;
            }
        }

        try {
            var result = calculateShift(hGap, vGap, cachedAngle);

            if (result.error) {
                alert(result.error);
                return false;
            }

            // SAFETY UX: If the user has set copies > 1 but clicks the "Ok" button (move) by mistake,
            // we intelligently treat it as a "copy" action because their intent is clearly to make copies.
            var finalMode = mode;
            if (copies > 1 && mode === "move") {
                finalMode = "copy";
            }

            if (finalMode === "copy") {
                var newItems = [];
                for (var i = 0; i < copies; i++) {
                    var newItem = item.duplicate();
                    newItem.translate(result.x * (i + 1), result.y * (i + 1));
                    newItems.push(newItem);
                }
                doc.selection = newItems;
            } else if (finalMode === "move") {
                item.translate(result.x, result.y);
                doc.selection = [item];
            }
            return true;

        } catch (e) {
            alert("Error: " + e.message);
            return false;
        }
    }

    win.addEventListener("keydown", function (e) {
        var isEnter = (e.keyName === "Enter" || e.keyName === "Return");

        if (isEnter && !e.shiftKey) {
            e.preventDefault();
            btnCopy.notify("onClick");
        } else if (isEnter && e.shiftKey) {
            e.preventDefault();
            btnOK.notify("onClick");
        }
    });

    btnCopy.onClick = function () {
        if (runFinal("copy")) win.close();
    };

    btnOK.onClick = function () {
        if (runFinal("move")) win.close();
    };

    btnCancel.onClick = function () {
        runFinal("cancel");
        win.close();
    };

    win.onClose = function () {
        // Safety net: Wipes the preview if the user hits the 'X' button on the window
        updatePreview(true);
    };

    win.center();
    win.show();
}

mitraphixMoveTool();