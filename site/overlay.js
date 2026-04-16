// Overlay functionality – corrected version
var OPENVGAL_NUDGE_CM_LIMIT = 10289;

// ========== CUSTOM CALLBACKS ==========
function openvgalOnArtworkResizeSlider(el) {
    if (!el || typeof window.openvgalApplyArtworkResize !== "function") return;
    var v = Number(el.value);
    if (!isFinite(v)) return;
    var pct = document.getElementById("artworkSizeValue");
    if (pct) pct.textContent = v + "%";
    window.openvgalApplyArtworkResize(v / 100);
}

function openvgalOnWallColorInput(el) {
    if (!el) return;
    var hex = el.value;
    var hallId = (typeof window.current_gallery !== "undefined") ? window.current_gallery : "";
    if (hallId && typeof window.openVgalSetHallWallColor === "function") {
        window.openVgalSetHallWallColor(hallId, hex);
    }
}

function openvgalToggleScreenGrid(checkbox) {
    var g = document.getElementById("openvgal-screen-grid");
    if (!g) return;
    var on = !!(checkbox && checkbox.checked);
    g.classList.toggle("openvgal-screen-grid-visible", on);
    g.setAttribute("aria-hidden", on ? "false" : "true");
}

function openvgalOnArtworkReplaceFile(input) {
    var f = input.files && input.files[0];
    if (!f || typeof window.openvgalReplaceSelectedArtworkImageFromFile !== "function") return;
    window.openvgalReplaceSelectedArtworkImageFromFile(f);
    input.value = "";
}

function openvgalOnNudgeSliderInput() {
    var aEl = document.getElementById("artworkNudgeAlong");
    var uEl = document.getElementById("artworkNudgeUp");
    var aVal = document.getElementById("artworkNudgeAlongVal");
    var uVal = document.getElementById("artworkNudgeUpVal");
    if (!aEl || !uEl) return;
    var acm = Number(aEl.value);
    var ucm = Number(uEl.value);
    if (aVal) aVal.textContent = String(acm);
    if (uVal) uVal.textContent = String(ucm);
    if (typeof window.openvgalApplyArtworkNudgeCm === "function") {
        window.openvgalApplyArtworkNudgeCm(acm, ucm);
    }
}

function openvgalResetNudgeAlong() {
    var aEl = document.getElementById("artworkNudgeAlong");
    if (!aEl || aEl.disabled) return;
    aEl.value = "0";
    openvgalOnNudgeSliderInput();
}

function openvgalResetNudgeUp() {
    var uEl = document.getElementById("artworkNudgeUp");
    if (!uEl || uEl.disabled) return;
    uEl.value = "0";
    openvgalOnNudgeSliderInput();
}

function CB_toggleLike() {
    var likeButton = document.querySelector(".like-button");
    if (likeButton) likeButton.classList.toggle("liked");
}

function CB_artwork_picked(index) {
    return function() {
        manual_navigation_idx = index;
        var gallery = config_file_content[current_gallery];
        var dict_items = Object.keys(gallery).filter(function(key) {
            return gallery[key]["resource_type"] === "image";
        });
        if (dict_items.length === 0) return;
        showInfoBox("Title:  " + gallery[dict_items[manual_navigation_idx]]["metadata"]);
    };
}

function openvgalOnOmegaFramingClick() {
    if (typeof window.openvgalApplyOmegaFraming === "function") {
        window.openvgalApplyOmegaFraming();
    }
}

function openvgalOnToggleArtworkHiddenClick() {
    if (typeof window.openvgalToggleSelectedArtworkHidden !== "function") return;
    window.openvgalToggleSelectedArtworkHidden();
    if (typeof manual_navigation_idx !== "number" || manual_navigation_idx < 0) return;
    if (typeof config_file_content === "undefined" || !config_file_content) return;
    var gk = typeof window.current_gallery !== "undefined" && window.current_gallery ? window.current_gallery : (typeof current_gallery !== "undefined" ? current_gallery : "");
    if (!gk || !config_file_content[gk]) return;
    var gallery = config_file_content[gk];
    var dict_items = Object.keys(gallery).filter(function(key) {
        return gallery[key]["resource_type"] === "image";
    });
    if (!dict_items.length || manual_navigation_idx >= dict_items.length) return;
    showInfoBox("Title:  " + gallery[dict_items[manual_navigation_idx]]["metadata"]);
}

// ========== MANUAL NAVIGATION ==========
function manual_move() {
    var gallery = config_file_content[current_gallery];
    var dict_items = Object.keys(gallery).filter(key => gallery[key]["resource_type"] == "image");
    if (dict_items.length == 0) return;
    var n_items = dict_items.length;
    if (manual_navigation_idx < 0) {
        manual_navigation_idx = n_items - 1;
    } else if (manual_navigation_idx >= n_items) {
        manual_navigation_idx = 0;
    }
    if (typeof window.openvgalZoomToSelectedArtwork === "function") {
        window.openvgalZoomToSelectedArtwork();
    }
    showInfoBox("Title:  " + gallery[dict_items[manual_navigation_idx]]["metadata"]);
}

function manual_move_backward() {
    var gallery = config_file_content[current_gallery];
    var dict_items = Object.keys(gallery).filter(function(key) {
        return gallery[key]["resource_type"] === "image";
    });
    var n_items = dict_items.length;
    if (n_items === 0) return;
    if (manual_navigation_idx == null || typeof manual_navigation_idx !== "number") {
        manual_navigation_idx = 0;
    }
    manual_navigation_idx--;
    manual_move();
}

function manual_move_forward() {
    if (manual_navigation_idx == null || typeof manual_navigation_idx !== "number") {
        manual_navigation_idx = -1;
    }
    manual_navigation_idx++;
    manual_move();
}

// ========== INFO BOX ==========
function showInfoBox(title) {
    var el = document.getElementById("artwork-info");
    if (el) el.innerText = title;
    document.querySelectorAll('.action-button').forEach(function(btn) {
        btn.disabled = false;
    });
    var slider = document.getElementById("artworkSizeSlider");
    var valEl = document.getElementById("artworkSizeValue");
    if (slider) {
        var f = 1;
        if (typeof manual_navigation_idx === "number" && manual_navigation_idx >= 0 &&
            typeof gallery_artworks !== "undefined" && gallery_artworks && gallery_artworks.length &&
            typeof scene !== "undefined" && scene) {
            var meshName = gallery_artworks[manual_navigation_idx];
            var root = meshName && scene.getNodeByName ? scene.getNodeByName("artgrp_" + meshName) : null;
            if (root && root.metadata && root.metadata.openvgalResizeFactor != null && root.metadata.openvgalResizeFactor > 0) {
                f = root.metadata.openvgalResizeFactor;
            } else {
                var mesh = meshName ? scene.getMeshByName(meshName) : null;
                if (mesh && mesh.metadata && mesh.metadata.openvgalResizeFactor != null && mesh.metadata.openvgalResizeFactor > 0) {
                    f = mesh.metadata.openvgalResizeFactor;
                }
            }
        }
        var pct = Math.round(f * 100);
        var clamped = Math.min(300, Math.max(25, pct));
        slider.value = String(clamped);
        slider.disabled = false;
        if (valEl) valEl.textContent = clamped + "%";
    }
    var omegaBtn = document.getElementById("artworkOmegaBtn");
    if (omegaBtn) {
        var omegaOk = typeof manual_navigation_idx === "number" && manual_navigation_idx >= 0 &&
            typeof gallery_artworks !== "undefined" && gallery_artworks && gallery_artworks.length &&
            typeof scene !== "undefined" && scene &&
            gallery_artworks[manual_navigation_idx] &&
            scene.getMeshByName(gallery_artworks[manual_navigation_idx]);
        omegaBtn.disabled = !omegaOk;
    }
    var na = document.getElementById("artworkNudgeAlong");
    var nu = document.getElementById("artworkNudgeUp");
    var naV = document.getElementById("artworkNudgeAlongVal");
    var nuV = document.getElementById("artworkNudgeUpVal");
    if (na && nu && typeof manual_navigation_idx === "number" && manual_navigation_idx >= 0 &&
        typeof gallery_artworks !== "undefined" && gallery_artworks && gallery_artworks.length &&
        typeof scene !== "undefined" && scene) {
        var mName = gallery_artworks[manual_navigation_idx];
        var root = mName && scene.getNodeByName ? scene.getNodeByName("artgrp_" + mName) : null;
        var canNudge = root && root.getClassName && root.getClassName() === "TransformNode";
        if (canNudge) {
            var alongCm = Math.round((root.metadata.openvgalNudgeAlong || 0) * 100);
            var upCm = Math.round((root.metadata.openvgalNudgeUp || 0) * 100);
            alongCm = Math.min(OPENVGAL_NUDGE_CM_LIMIT, Math.max(-OPENVGAL_NUDGE_CM_LIMIT, alongCm));
            upCm = Math.min(OPENVGAL_NUDGE_CM_LIMIT, Math.max(-OPENVGAL_NUDGE_CM_LIMIT, upCm));
            na.value = String(alongCm);
            nu.value = String(upCm);
            na.disabled = false;
            nu.disabled = false;
            if (naV) naV.textContent = String(alongCm);
            if (nuV) nuV.textContent = String(upCm);
            document.querySelectorAll(".artwork-nudge-reset").forEach(function(b) { b.disabled = false; });
        } else {
            na.value = "0";
            nu.value = "0";
            na.disabled = true;
            nu.disabled = true;
            if (naV) naV.textContent = "0";
            if (nuV) nuV.textContent = "0";
            document.querySelectorAll(".artwork-nudge-reset").forEach(function(b) { b.disabled = true; });
        }
    } else {
        if (na) { na.disabled = true; na.value = "0"; }
        if (nu) { nu.disabled = true; nu.value = "0"; }
        if (naV) naV.textContent = "0";
        if (nuV) nuV.textContent = "0";
        document.querySelectorAll(".artwork-nudge-reset").forEach(function(b) { b.disabled = true; });
        var omegaBtnOff = document.getElementById("artworkOmegaBtn");
        if (omegaBtnOff) omegaBtnOff.disabled = true;
    }
    document.querySelectorAll(".artwork-edit-control").forEach(function(el) { el.disabled = false; });
    var rm = document.getElementById("artworkRemoveBtn");
    if (rm) {
        if (typeof manual_navigation_idx === "number" && manual_navigation_idx >= 0 &&
            typeof gallery_artworks !== "undefined" && gallery_artworks && gallery_artworks.length &&
            typeof scene !== "undefined" && scene) {
            var mNameRm = gallery_artworks[manual_navigation_idx];
            var rootRm = mNameRm && scene.getNodeByName ? scene.getNodeByName("artgrp_" + mNameRm) : null;
            if (rootRm && rootRm.metadata && rootRm.getClassName && rootRm.getClassName() === "TransformNode") {
                rm.disabled = false;
                rm.textContent = rootRm.metadata.openvgalArtworkHidden ? "Show on wall" : "Hide from wall";
            } else {
                rm.disabled = true;
                rm.textContent = "Hide from wall";
            }
        } else {
            rm.disabled = true;
            rm.textContent = "Hide from wall";
        }
    }
    var picker = document.getElementById("wallColorPicker");
    if (picker && typeof window.openVgalGetStoredHallWallColor === "function") {
        var hallId = (typeof window.current_gallery !== "undefined") ? window.current_gallery : "";
        var storedColor = window.openVgalGetStoredHallWallColor(hallId);
        picker.value = storedColor || "#ffffff";
    }
}

function hideInfoBox() {
    var el = document.getElementById("artwork-info");
    if (el) el.innerText = "";
    document.querySelectorAll('.action-button').forEach(function(btn) { btn.disabled = true; });
    var slider = document.getElementById("artworkSizeSlider");
    if (slider) { slider.disabled = true; slider.value = "100"; }
    var valEl = document.getElementById("artworkSizeValue");
    if (valEl) valEl.textContent = "100%";
    var na = document.getElementById("artworkNudgeAlong");
    var nu = document.getElementById("artworkNudgeUp");
    if (na) { na.disabled = true; na.value = "0"; }
    if (nu) { nu.disabled = true; nu.value = "0"; }
    var naV = document.getElementById("artworkNudgeAlongVal");
    var nuV = document.getElementById("artworkNudgeUpVal");
    if (naV) naV.textContent = "0";
    if (nuV) nuV.textContent = "0";
    document.querySelectorAll(".artwork-edit-control").forEach(function(el) { el.disabled = true; });
    document.querySelectorAll(".artwork-nudge-reset").forEach(function(b) { b.disabled = true; });
    var omegaBtnH = document.getElementById("artworkOmegaBtn");
    if (omegaBtnH) omegaBtnH.disabled = true;
}

// ========== OVERLAY COLLAPSE ==========
function openvgalToggleOverlayCollapse() {
    var shell = document.getElementById("permanent-overlay");
    var body = document.getElementById("overlayBarBody");
    var btn = document.getElementById("overlayMinMaxBtn");
    if (!shell || !btn) return;
    var isCollapsed = shell.classList.toggle("overlay-collapsed");
    if (isCollapsed) {
        if (body) body.style.display = "none";
        btn.textContent = "+";
    } else {
        if (body) body.style.display = "flex";
        btn.textContent = "—";
    }
}

// ========== SYNC CHECKBOXES ==========
function syncCheckboxes(el, mainId) {
    var mainCb = document.getElementById(mainId);
    if (mainCb) {
        mainCb.checked = el.checked;
        if (typeof mainCb.onchange === "function") mainCb.onchange();
    }
}

// ========== LOAD OVERLAY HTML ==========
function loadOverlay() {
    const initOverlay = (html) => {
        document.body.insertAdjacentHTML('beforeend', html);
        var shell = document.getElementById("permanent-overlay");
        var body = document.getElementById("overlayBarBody");
        var btn = document.getElementById("overlayMinMaxBtn");
        if (shell) shell.classList.add("overlay-collapsed");
        if (body) body.style.display = "none";
        if (btn) btn.textContent = "+";
        hideInfoBox();
    };
    fetch('overlay.html')
        .then(response => response.text())
        .then(initOverlay)
        .catch(err => console.warn("Failed to load overlay.html", err));
}

// ========== START ==========
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadOverlay);
} else {
    loadOverlay();
}